import Peer from 'peerjs';
import type { DataConnection } from 'peerjs';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { createMultiplayerCore, ROOM_CODE_ALPHABET } from '../shared/multiplayerCore';
import { db, handleFirestoreError, OperationType } from './firebaseClient';

export type BridgeServerMode = 'firebase' | 'p2p';

const PEER_PREFIX = 'fsknmp26-';
const ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

const STALE_ROOM_MS = 95_000;

interface PublicRoomSummary {
  code: string;
  hostName: string;
  phase: string;
  playerCount: number;
  maxPlayers: number;
  mapId: string;
  transportMode: string;
  lastHeartbeatMs: number;
}

interface HostPeerSlot {
  rtc: RTCPeerConnection | null;
  dc: RTCDataChannel | null;
  useRelay: boolean;
  lastSeq: number;
}

function randomCode4(): string {
  let c = '';
  for (let i = 0; i < 4; i++) {
    c += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return c;
}

function randomId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function sanitizeRoomCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
}

function sanitizeHostName(raw: unknown): string {
  if (typeof raw !== 'string') return 'Player';
  const trimmed = raw.trim().slice(0, 24);
  return trimmed || 'Player';
}

function sanitizeMapId(raw: unknown): string {
  if (typeof raw !== 'string') return 'random';
  const clean = raw.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return clean || 'random';
}

export function attachMultiplayerBridge(
  getIframeWindow: () => Window | null | undefined
): () => void {
  const clientKey = randomId('cli');

  // Shared active session state
  let sessionGen = 0;
  let activeMode: BridgeServerMode = 'firebase';
  let activeRoomCode = '';
  let isHostSession = false;

  // Host simulation core
  let hostCore: ReturnType<typeof createMultiplayerCore> | null = null;
  let hostTickTimer: number | null = null;
  let hostHeartbeatTimer: number | null = null;
  let hostMeta = {
    hostName: 'Player',
    phase: 'lobby' as 'lobby' | 'playing' | 'ended',
    isPublic: true,
    playerCount: 1,
    mapId: 'random',
    transportMode: 'firebase' as BridgeServerMode,
  };

  // PeerJS P2P state
  let activePeer: Peer | null = null;
  let p2pClientConn: DataConnection | null = null;
  let p2pClientTimeout: number | null = null;
  let connSeq = 0;
  const p2pRemoteConns = new Map<string, DataConnection>();

  // Firebase WebRTC + Relay state
  let fbSignalsUnsub: (() => void) | null = null;
  let fbRelayUnsub: (() => void) | null = null;
  const fbHostPeers = new Map<string, HostPeerSlot>();
  let fbRelayOutQueue: string[] = [];
  let fbRelayFlushTimer: number | null = null;
  let fbRelayOutSeq = 0;

  let fbGuestRtc: RTCPeerConnection | null = null;
  let fbGuestDc: RTCDataChannel | null = null;
  let fbGuestUseRelay = false;
  let fbGuestFallbackTimer: number | null = null;
  let fbGuestTimeoutTimer: number | null = null;
  let fbGuestInSeq = -1;
  let fbGuestOutSeq = 0;
  let fbGuestPendingJoinMsg: Record<string, unknown> | null = null;
  let fbGuestSentJoin = false;
  let fbGuestQueue: string[] = [];
  let fbGuestFlushTimer: number | null = null;
  const processedSignalIds = new Set<string>();

  function postToIframe(msg: Record<string, unknown>) {
    const win = getIframeWindow();
    if (!win) return;
    win.postMessage({ channel: 'forsaken_mp_event', msg }, '*');
  }

  function closeHostRoomDoc(code: string) {
    if (!code) return;
    const roomRef = doc(db, 'rooms', code);
    void deleteDoc(roomRef).catch(() => {
      void updateDoc(roomRef, {
        phase: 'closed',
        lastHeartbeatMs: Math.floor(Date.now()),
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // ignore cleanup failure
      });
    });
  }

  function cleanup() {
    sessionGen++;
    const prevCode = activeRoomCode;
    const wasHost = isHostSession;
    activeRoomCode = '';
    isHostSession = false;

    if (hostTickTimer !== null) {
      window.clearInterval(hostTickTimer);
      hostTickTimer = null;
    }
    if (hostHeartbeatTimer !== null) {
      window.clearInterval(hostHeartbeatTimer);
      hostHeartbeatTimer = null;
    }
    if (p2pClientTimeout !== null) {
      window.clearTimeout(p2pClientTimeout);
      p2pClientTimeout = null;
    }
    if (fbRelayFlushTimer !== null) {
      window.clearTimeout(fbRelayFlushTimer);
      fbRelayFlushTimer = null;
    }
    if (fbGuestFallbackTimer !== null) {
      window.clearTimeout(fbGuestFallbackTimer);
      fbGuestFallbackTimer = null;
    }
    if (fbGuestTimeoutTimer !== null) {
      window.clearTimeout(fbGuestTimeoutTimer);
      fbGuestTimeoutTimer = null;
    }
    if (fbGuestFlushTimer !== null) {
      window.clearTimeout(fbGuestFlushTimer);
      fbGuestFlushTimer = null;
    }

    if (fbSignalsUnsub) {
      try {
        fbSignalsUnsub();
      } catch {
        // ignore
      }
      fbSignalsUnsub = null;
    }
    if (fbRelayUnsub) {
      try {
        fbRelayUnsub();
      } catch {
        // ignore
      }
      fbRelayUnsub = null;
    }

    for (const c of p2pRemoteConns.values()) {
      try {
        c.close();
      } catch {
        // ignore
      }
    }
    p2pRemoteConns.clear();

    if (p2pClientConn) {
      try {
        p2pClientConn.close();
      } catch {
        // ignore
      }
      p2pClientConn = null;
    }
    if (activePeer) {
      try {
        activePeer.destroy();
      } catch {
        // ignore
      }
      activePeer = null;
    }

    for (const slot of fbHostPeers.values()) {
      try {
        slot.dc?.close();
      } catch {
        // ignore
      }
      try {
        slot.rtc?.close();
      } catch {
        // ignore
      }
    }
    fbHostPeers.clear();
    fbRelayOutQueue = [];
    fbRelayOutSeq = 0;

    try {
      fbGuestDc?.close();
    } catch {
      // ignore
    }
    fbGuestDc = null;
    try {
      fbGuestRtc?.close();
    } catch {
      // ignore
    }
    fbGuestRtc = null;
    fbGuestUseRelay = false;
    fbGuestInSeq = -1;
    fbGuestOutSeq = 0;
    fbGuestPendingJoinMsg = null;
    fbGuestSentJoin = false;
    fbGuestQueue = [];
    processedSignalIds.clear();

    hostCore = null;
    if (wasHost && prevCode) {
      closeHostRoomDoc(prevCode);
    }
  }

  function trackHostLobbyMetadata(rawJson: string) {
    if (!isHostSession || !activeRoomCode) return;
    try {
      const parsed = JSON.parse(rawJson) as {
        type?: string;
        phase?: string;
        players?: unknown[];
        settings?: { mapId?: string };
      };
      if (parsed.type !== 'room_state') return;
      const nextPhase =
        parsed.phase === 'playing' || parsed.phase === 'ended' ? parsed.phase : 'lobby';
      const nextCount = Array.isArray(parsed.players)
        ? Math.max(1, Math.min(5, parsed.players.length))
        : hostMeta.playerCount;
      const nextMap = sanitizeMapId(parsed.settings?.mapId || hostMeta.mapId);
      const changed =
        nextPhase !== hostMeta.phase ||
        nextCount !== hostMeta.playerCount ||
        nextMap !== hostMeta.mapId;
      hostMeta.phase = nextPhase;
      hostMeta.playerCount = nextCount;
      hostMeta.mapId = nextMap;
      if (changed) {
        void syncHostRoomDoc(activeRoomCode);
      }
    } catch {
      // ignore
    }
  }

  async function syncHostRoomDoc(code: string) {
    if (!isHostSession || activeRoomCode !== code) return;
    try {
      await updateDoc(doc(db, 'rooms', code), {
        hostName: hostMeta.hostName,
        phase: hostMeta.phase,
        isPublic: hostMeta.isPublic,
        playerCount: hostMeta.playerCount,
        mapId: hostMeta.mapId,
        transportMode: hostMeta.transportMode,
        lastHeartbeatMs: Math.floor(Date.now()),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // ignore transient heartbeat failure
    }
  }

  async function allocateFirebaseRoomDoc(
    hostName: string,
    isPublic: boolean,
    transportMode: BridgeServerMode
  ): Promise<string> {
    const nowMs = Date.now();
    for (let attempt = 0; attempt < 6; attempt++) {
      const code = randomCode4();
      const ref = doc(db, 'rooms', code);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data() as { phase?: string; lastHeartbeatMs?: number };
          const age = nowMs - Number(data.lastHeartbeatMs || 0);
          if (data.phase !== 'closed' && age < STALE_ROOM_MS) {
            continue;
          }
          await deleteDoc(ref).catch(() => {});
          await deleteDoc(doc(db, 'rooms', code, 'relay', 'host_local')).catch(() => {});
          const oldSigs = await getDocs(
            query(collection(db, 'rooms', code, 'signals'), limit(40))
          ).catch(() => null);
          if (oldSigs) {
            for (const s of oldSigs.docs) {
              await deleteDoc(s.ref).catch(() => {});
            }
          }
        }
        await setDoc(ref, {
          code,
          hostName,
          hostClientKey: clientKey,
          phase: 'lobby',
          isPublic,
          playerCount: 1,
          maxPlayers: 5,
          mapId: 'random',
          transportMode,
          lastHeartbeatMs: Math.floor(nowMs),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return code;
      } catch (err) {
        if (attempt === 5) {
          handleFirestoreError(err, OperationType.CREATE, `rooms/${code}`);
        }
      }
    }
    throw new Error('Could not allocate an open 4-letter room code.');
  }

  async function listPublicRooms() {
    try {
      const q = query(
        collection(db, 'rooms'),
        where('isPublic', '==', true),
        where('maxPlayers', '==', 5),
        limit(25)
      );
      const snap = await getDocs(q);
      const nowMs = Date.now();
      const rooms: PublicRoomSummary[] = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() as Record<string, unknown>;
        const hb = Number(d.lastHeartbeatMs || 0);
        const phase = typeof d.phase === 'string' ? d.phase : 'lobby';
        if (phase === 'closed' || nowMs - hb > STALE_ROOM_MS) return;
        rooms.push({
          code: String(d.code || docSnap.id),
          hostName: String(d.hostName || 'Player'),
          phase,
          playerCount: Math.max(1, Math.min(5, Number(d.playerCount || 1))),
          maxPlayers: 5,
          mapId: String(d.mapId || 'random'),
          transportMode: String(d.transportMode || 'firebase'),
          lastHeartbeatMs: hb,
        });
      });
      rooms.sort((a, b) => b.lastHeartbeatMs - a.lastHeartbeatMs);
      postToIframe({ type: 'rooms_list', rooms });
    } catch (error) {
      postToIframe({
        type: 'rooms_list_error',
        message: 'Could not load public lobbies right now. You can still join by 4-letter code.',
      });
      try {
        handleFirestoreError(error, OperationType.LIST, 'rooms');
      } catch {
        // already reported to iframe
      }
    }
  }

  function flushFirebaseHostRelay(code: string, myGen: number, immediate: boolean) {
    if (myGen !== sessionGen || !isHostSession || activeRoomCode !== code) return;
    if (fbRelayOutQueue.length === 0) return;

    const sendNow = () => {
      fbRelayFlushTimer = null;
      if (myGen !== sessionGen || !isHostSession || activeRoomCode !== code) return;
      if (fbRelayOutQueue.length === 0) return;
      const packets = fbRelayOutQueue.splice(0, fbRelayOutQueue.length);
      const seq = ++fbRelayOutSeq;
      let payload = JSON.stringify({ batch: packets });
      if (payload.length > 23500) {
        payload = JSON.stringify({ batch: packets.slice(-3) });
      }
      void setDoc(doc(db, 'rooms', code, 'relay', 'host_local'), {
        roomCode: code,
        fromId: 'host_local',
        toId: 'all',
        seq,
        payload,
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // ignore transient relay write error
      });
    };

    if (immediate) {
      if (fbRelayFlushTimer !== null) {
        window.clearTimeout(fbRelayFlushTimer);
        fbRelayFlushTimer = null;
      }
      sendNow();
      return;
    }

    if (fbRelayFlushTimer === null) {
      fbRelayFlushTimer = window.setTimeout(sendNow, 150);
    }
  }

  function sendFirebaseSignal(
    code: string,
    fromId: string,
    toId: string,
    kind: 'hello' | 'offer' | 'answer' | 'ice' | 'relay_up' | 'bye',
    payload: string
  ) {
    const sigId = randomId('sig');
    void setDoc(doc(db, 'rooms', code, 'signals', sigId), {
      roomCode: code,
      fromId,
      toId,
      kind,
      payload: payload.slice(0, 15900),
      createdAt: serverTimestamp(),
    }).catch(() => {
      // ignore transient signaling write error
    });
  }

  async function startFirebaseHost(initialMsg: Record<string, unknown>) {
    cleanup();
    const myGen = sessionGen;
    const hostName = sanitizeHostName(initialMsg.nickname);
    const isPublic = initialMsg.isPublic !== false;

    postToIframe({ type: 'bridge_status', status: 'creating', message: 'Allocating room code...' });

    let code = '';
    try {
      code = await allocateFirebaseRoomDoc(hostName, isPublic, 'firebase');
    } catch {
      if (myGen !== sessionGen) return;
      postToIframe({
        type: 'error',
        message: 'Could not reach Firebase room directory. Check network or switch server mode.',
      });
      return;
    }

    if (myGen !== sessionGen) {
      closeHostRoomDoc(code);
      return;
    }

    activeRoomCode = code;
    isHostSession = true;
    fbRelayOutSeq = Math.floor((Date.now() % 86_400_000) * 100);
    await deleteDoc(doc(db, 'rooms', code, 'relay', 'host_local')).catch(() => {});
    hostMeta = {
      hostName,
      phase: 'lobby',
      isPublic,
      playerCount: 1,
      mapId: 'random',
      transportMode: 'firebase',
    };

    const core = createMultiplayerCore({
      sendToClient: (targetId, rawJson) => {
        if (myGen !== sessionGen) return;
        if (targetId === 'host_local') {
          trackHostLobbyMetadata(rawJson);
          try {
            postToIframe(JSON.parse(rawJson) as Record<string, unknown>);
          } catch {
            // ignore
          }
          return;
        }
        const slot = fbHostPeers.get(targetId);
        if (slot && !slot.useRelay && slot.dc && slot.dc.readyState === 'open') {
          try {
            slot.dc.send(rawJson);
            return;
          } catch {
            slot.useRelay = true;
          }
        }
        // Fallback relay path for firewalled Chromebook clients
        let isSnapshot = false;
        try {
          const obj = JSON.parse(rawJson) as { type?: string };
          isSnapshot = obj.type === 'snapshot';
        } catch {
          // ignore
        }
        if (isSnapshot) {
          fbRelayOutQueue = fbRelayOutQueue.filter((item) => {
            try {
              const parsed = JSON.parse(item) as { targetId?: string; msg?: { type?: string } };
              return !(parsed.targetId === targetId && parsed.msg?.type === 'snapshot');
            } catch {
              return true;
            }
          });
        }
        fbRelayOutQueue.push(JSON.stringify({ targetId, msg: JSON.parse(rawJson) }));
        flushFirebaseHostRelay(code, myGen, !isSnapshot);
      },
    });
    hostCore = core;

    hostTickTimer = window.setInterval(() => {
      if (myGen === sessionGen && hostCore) {
        hostCore.tick(0.05);
      }
    }, 50);

    hostHeartbeatTimer = window.setInterval(() => {
      if (myGen === sessionGen && isHostSession && activeRoomCode === code) {
        void syncHostRoomDoc(code);
      }
    }, 15_000);

    // Subscribe to WebRTC signaling messages targeted to 'host'
    const sigQuery = query(collection(db, 'rooms', code, 'signals'), limit(80));
    fbSignalsUnsub = onSnapshot(
      sigQuery,
      (snap) => {
        if (myGen !== sessionGen || !hostCore) return;
        snap.docChanges().forEach((change) => {
          if (change.type !== 'added') return;
          const sigId = change.doc.id;
          if (processedSignalIds.has(sigId)) return;
          const d = change.doc.data() as {
            fromId?: string;
            toId?: string;
            kind?: string;
            payload?: string;
          };
          if (d.toId !== 'host' || !d.fromId || !d.kind) return;
          processedSignalIds.add(sigId);
          void deleteDoc(doc(db, 'rooms', code, 'signals', sigId)).catch(() => {});

          const peerId = d.fromId;
          let slot = fbHostPeers.get(peerId);
          if (!slot) {
            slot = { rtc: null, dc: null, useRelay: false, lastSeq: -1 };
            fbHostPeers.set(peerId, slot);
          }

          if (d.kind === 'hello') {
            try {
              slot.dc?.close();
            } catch {}
            try {
              slot.rtc?.close();
            } catch {}
            const rtc = new RTCPeerConnection(ICE_CONFIG);
            slot.rtc = rtc;
            slot.useRelay = false;
            const dc = rtc.createDataChannel('mp', { ordered: true });
            slot.dc = dc;

            dc.onopen = () => {
              if (myGen !== sessionGen) return;
              if (slot) slot.useRelay = false;
            };
            dc.onmessage = (ev) => {
              if (myGen !== sessionGen || !hostCore) return;
              try {
                const parsed = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
                if (typeof parsed === 'object' && parsed !== null) {
                  hostCore.handleMessage(peerId, parsed as Record<string, unknown>);
                }
              } catch {
                // ignore
              }
            };
            dc.onclose = () => {
              if (myGen !== sessionGen || !hostCore) return;
              if (!slot?.useRelay) {
                fbHostPeers.delete(peerId);
                hostCore.disconnectClient(peerId);
              }
            };

            rtc.onicecandidate = (ev) => {
              if (myGen !== sessionGen || !ev.candidate) return;
              sendFirebaseSignal(code, 'host', peerId, 'ice', JSON.stringify(ev.candidate.toJSON()));
            };

            void rtc
              .createOffer()
              .then((offer) => rtc.setLocalDescription(offer).then(() => offer))
              .then((offer) => {
                if (myGen !== sessionGen) return;
                sendFirebaseSignal(code, 'host', peerId, 'offer', JSON.stringify(offer));
              })
              .catch(() => {
                if (slot) slot.useRelay = true;
              });
          } else if (d.kind === 'answer' && slot.rtc && d.payload) {
            try {
              const answer = JSON.parse(d.payload) as RTCSessionDescriptionInit;
              void slot.rtc.setRemoteDescription(new RTCSessionDescription(answer)).catch(() => {});
            } catch {
              // ignore
            }
          } else if (d.kind === 'ice' && slot.rtc && d.payload) {
            try {
              const cand = JSON.parse(d.payload) as RTCIceCandidateInit;
              void slot.rtc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
            } catch {
              // ignore
            }
          } else if (d.kind === 'relay_up') {
            slot.useRelay = true;
          } else if (d.kind === 'bye') {
            fbHostPeers.delete(peerId);
            core.disconnectClient(peerId);
          }
        });
      },
      () => {
        // ignore listener warnings
      }
    );

    // Subscribe to Firestore relay fallback packets from firewalled clients
    const relayQuery = query(collection(db, 'rooms', code, 'relay'), limit(12));
    fbRelayUnsub = onSnapshot(
      relayQuery,
      (snap) => {
        if (myGen !== sessionGen || !hostCore) return;
        snap.docChanges().forEach((change) => {
          if (change.type !== 'added' && change.type !== 'modified') return;
          const d = change.doc.data() as {
            fromId?: string;
            toId?: string;
            seq?: number;
            payload?: string;
          };
          if (!d.fromId || d.fromId === 'host_local' || d.toId !== 'host') return;
          const peerId = d.fromId;
          let slot = fbHostPeers.get(peerId);
          if (!slot) {
            slot = { rtc: null, dc: null, useRelay: true, lastSeq: -1 };
            fbHostPeers.set(peerId, slot);
          }
          slot.useRelay = true;
          const seq = Number(d.seq || 0);
          if (seq <= slot.lastSeq) return;
          slot.lastSeq = seq;
          if (!d.payload) return;
          try {
            const parsed = JSON.parse(d.payload) as { msgs?: Array<Record<string, unknown>> };
            const list = Array.isArray(parsed.msgs) ? parsed.msgs : [parsed as Record<string, unknown>];
            for (const m of list) {
              if (m && typeof m === 'object') {
                core.handleMessage(peerId, m);
              }
            }
          } catch {
            // ignore
          }
        });
      },
      () => {
        // ignore
      }
    );

    core.handleMessage('host_local', { ...initialMsg, forceCode: code });
  }

  function flushFirebaseGuestRelay(code: string, myGen: number, immediate: boolean) {
    if (myGen !== sessionGen || activeRoomCode !== code || isHostSession) return;
    if (fbGuestQueue.length === 0) return;

    const sendNow = () => {
      fbGuestFlushTimer = null;
      if (myGen !== sessionGen || activeRoomCode !== code || isHostSession) return;
      if (fbGuestQueue.length === 0) return;
      const msgs = fbGuestQueue.splice(0, fbGuestQueue.length).map((s) => JSON.parse(s));
      const seq = ++fbGuestOutSeq;
      const payload = JSON.stringify({ msgs });
      void setDoc(doc(db, 'rooms', code, 'relay', clientKey), {
        roomCode: code,
        fromId: clientKey,
        toId: 'host',
        seq,
        payload: payload.slice(0, 23500),
        updatedAt: serverTimestamp(),
      }).catch(() => {
        // ignore
      });
    };

    if (immediate) {
      if (fbGuestFlushTimer !== null) {
        window.clearTimeout(fbGuestFlushTimer);
        fbGuestFlushTimer = null;
      }
      sendNow();
      return;
    }
    if (fbGuestFlushTimer === null) {
      fbGuestFlushTimer = window.setTimeout(sendNow, 150);
    }
  }

  function sendViaFirebaseGuest(msg: Record<string, unknown>) {
    if (!activeRoomCode) return;
    const raw = JSON.stringify(msg);
    if (!fbGuestUseRelay && fbGuestDc && fbGuestDc.readyState === 'open') {
      try {
        fbGuestDc.send(raw);
        return;
      } catch {
        fbGuestUseRelay = true;
      }
    }
    const isState = msg.type === 'state_update';
    if (isState) {
      fbGuestQueue = fbGuestQueue.filter((item) => {
        try {
          return (JSON.parse(item) as { type?: string }).type !== 'state_update';
        } catch {
          return true;
        }
      });
    }
    fbGuestQueue.push(raw);
    flushFirebaseGuestRelay(activeRoomCode, sessionGen, !isState);
  }

  async function startFirebaseGuest(rawCode: string, joinMsg: Record<string, unknown>) {
    cleanup();
    const myGen = sessionGen;
    const code = sanitizeRoomCode(rawCode);
    if (code.length < 4) {
      postToIframe({ type: 'error', message: 'Enter a 4-letter room code.' });
      return;
    }

    postToIframe({ type: 'bridge_status', status: 'joining', message: `Looking up room "${code}"...` });

    let roomData: Record<string, unknown> | undefined;
    try {
      const snap = await getDoc(doc(db, 'rooms', code));
      if (!snap.exists()) {
        if (myGen !== sessionGen) return;
        postToIframe({ type: 'error', message: `Room "${code}" not found.` });
        return;
      }
      roomData = snap.data() as Record<string, unknown>;
    } catch {
      if (myGen !== sessionGen) return;
      postToIframe({
        type: 'error',
        message: 'Could not look up room in Firebase. Check connection or try another server mode.',
      });
      return;
    }

    if (myGen !== sessionGen) return;
    const hb = Number(roomData.lastHeartbeatMs || 0);
    if (roomData.phase === 'closed' || Date.now() - hb > STALE_ROOM_MS * 1.4) {
      postToIframe({ type: 'error', message: `Room "${code}" has closed or expired.` });
      return;
    }
    if (Number(roomData.playerCount || 1) >= 5) {
      postToIframe({ type: 'error', message: `Room "${code}" is full (5/5 players).` });
      return;
    }

    // If the public room is hosted via Browser P2P, connect cleanly with PeerJS!
    if (roomData.transportMode === 'p2p') {
      startP2PClient(code, joinMsg);
      return;
    }

    activeRoomCode = code;
    isHostSession = false;
    fbGuestOutSeq = Math.floor((Date.now() % 86_400_000) * 100);
    fbGuestPendingJoinMsg = joinMsg;
    fbGuestSentJoin = false;
    fbGuestUseRelay = false;

    const rtc = new RTCPeerConnection(ICE_CONFIG);
    fbGuestRtc = rtc;

    const switchToRelay = () => {
      if (myGen !== sessionGen || fbGuestSentJoin && !fbGuestUseRelay) return;
      fbGuestUseRelay = true;
      sendFirebaseSignal(code, clientKey, 'host', 'relay_up', '{}');
      if (!fbGuestSentJoin && fbGuestPendingJoinMsg) {
        fbGuestSentJoin = true;
        sendViaFirebaseGuest(fbGuestPendingJoinMsg);
      }
    };

    rtc.ondatachannel = (ev) => {
      if (myGen !== sessionGen) return;
      const dc = ev.channel;
      fbGuestDc = dc;
      dc.onopen = () => {
        if (myGen !== sessionGen) return;
        if (fbGuestFallbackTimer !== null) {
          window.clearTimeout(fbGuestFallbackTimer);
          fbGuestFallbackTimer = null;
        }
        fbGuestUseRelay = false;
        if (!fbGuestSentJoin && fbGuestPendingJoinMsg) {
          fbGuestSentJoin = true;
          dc.send(JSON.stringify(fbGuestPendingJoinMsg));
        }
      };
      dc.onmessage = (msgEv) => {
        if (myGen !== sessionGen) return;
        if (fbGuestTimeoutTimer !== null) {
          window.clearTimeout(fbGuestTimeoutTimer);
          fbGuestTimeoutTimer = null;
        }
        try {
          const parsed = typeof msgEv.data === 'string' ? JSON.parse(msgEv.data) : msgEv.data;
          if (typeof parsed === 'object' && parsed !== null) {
            postToIframe(parsed as Record<string, unknown>);
          }
        } catch {
          // ignore
        }
      };
      dc.onclose = () => {
        if (myGen !== sessionGen || fbGuestUseRelay) return;
        cleanup();
        postToIframe({ type: 'error', message: 'Disconnected from room host.' });
      };
    };

    rtc.onicecandidate = (ev) => {
      if (myGen !== sessionGen || !ev.candidate) return;
      sendFirebaseSignal(code, clientKey, 'host', 'ice', JSON.stringify(ev.candidate.toJSON()));
    };

    // Listen for signaling response from host
    const sigQuery = query(collection(db, 'rooms', code, 'signals'), limit(80));
    fbSignalsUnsub = onSnapshot(
      sigQuery,
      (snap) => {
        if (myGen !== sessionGen) return;
        snap.docChanges().forEach((change) => {
          if (change.type !== 'added') return;
          const sigId = change.doc.id;
          if (processedSignalIds.has(sigId)) return;
          const d = change.doc.data() as {
            fromId?: string;
            toId?: string;
            kind?: string;
            payload?: string;
          };
          if (d.toId !== clientKey || !d.kind || !d.payload) return;
          processedSignalIds.add(sigId);
          void deleteDoc(doc(db, 'rooms', code, 'signals', sigId)).catch(() => {});

          if (d.kind === 'offer') {
            try {
              const offer = JSON.parse(d.payload) as RTCSessionDescriptionInit;
              void rtc
                .setRemoteDescription(new RTCSessionDescription(offer))
                .then(() => rtc.createAnswer())
                .then((ans) => rtc.setLocalDescription(ans).then(() => ans))
                .then((ans) => {
                  if (myGen !== sessionGen) return;
                  sendFirebaseSignal(code, clientKey, 'host', 'answer', JSON.stringify(ans));
                })
                .catch(() => {
                  switchToRelay();
                });
            } catch {
              switchToRelay();
            }
          } else if (d.kind === 'ice') {
            try {
              const cand = JSON.parse(d.payload) as RTCIceCandidateInit;
              void rtc.addIceCandidate(new RTCIceCandidate(cand)).catch(() => {});
            } catch {
              // ignore
            }
          }
        });
      },
      () => {
        switchToRelay();
      }
    );

    // Always listen to host relay slot in case we switch to firewall relay fallback
    fbRelayUnsub = onSnapshot(
      doc(db, 'rooms', code, 'relay', 'host_local'),
      (docSnap) => {
        if (myGen !== sessionGen || !docSnap.exists()) return;
        const d = docSnap.data() as { seq?: number; payload?: string };
        const seq = Number(d.seq || 0);
        if (seq <= fbGuestInSeq || !d.payload) return;
        fbGuestInSeq = seq;
        if (fbGuestTimeoutTimer !== null) {
          window.clearTimeout(fbGuestTimeoutTimer);
          fbGuestTimeoutTimer = null;
        }
        try {
          const parsed = JSON.parse(d.payload) as {
            batch?: Array<{ targetId?: string; msg?: Record<string, unknown> }>;
          };
          const list = Array.isArray(parsed.batch) ? parsed.batch : [];
          for (const item of list) {
            if (item && item.targetId === clientKey && item.msg) {
              postToIframe(item.msg);
            }
          }
        } catch {
          // ignore
        }
      },
      () => {
        // ignore
      }
    );

    fbGuestFallbackTimer = window.setTimeout(() => {
      if (myGen !== sessionGen) return;
      if (!fbGuestDc || fbGuestDc.readyState !== 'open') {
        switchToRelay();
      }
    }, 2800);

    fbGuestTimeoutTimer = window.setTimeout(() => {
      if (myGen !== sessionGen) return;
      cleanup();
      postToIframe({
        type: 'error',
        message: `Host of room "${code}" did not respond. They may have left the lobby.`,
      });
    }, 10500);

    postToIframe({ type: 'bridge_status', status: 'joining', message: `Connecting to room "${code}"...` });
    sendFirebaseSignal(code, clientKey, 'host', 'hello', '{}');
  }

  function startP2PHost(initialMsg: Record<string, unknown>, attempt = 0) {
    if (attempt === 0) cleanup();
    const myGen = sessionGen;
    const code = randomCode4();
    const isPublic = initialMsg.isPublic !== false;
    const hostName = sanitizeHostName(initialMsg.nickname);

    postToIframe({ type: 'bridge_status', status: 'creating', message: 'Opening Browser P2P room...' });

    const peer = new Peer(`${PEER_PREFIX}${code}`, {
      debug: 0,
      secure: window.location.protocol === 'https:',
      config: ICE_CONFIG,
    });
    activePeer = peer;

    let opened = false;
    const hostTimeout = window.setTimeout(() => {
      if (myGen !== sessionGen || opened) return;
      cleanup();
      postToIframe({
        type: 'error',
        message:
          'Browser P2P signaling timed out (0.peerjs.com unreachable). Switch to Firebase Cloud mode instead.',
      });
    }, 8000);

    peer.on('open', () => {
      if (myGen !== sessionGen) return;
      opened = true;
      window.clearTimeout(hostTimeout);
      activeRoomCode = code;
      isHostSession = true;
      hostMeta = {
        hostName,
        phase: 'lobby',
        isPublic,
        playerCount: 1,
        mapId: 'random',
        transportMode: 'p2p',
      };

      if (isPublic) {
        void setDoc(doc(db, 'rooms', code), {
          code,
          hostName,
          hostClientKey: clientKey,
          phase: 'lobby',
          isPublic: true,
          playerCount: 1,
          maxPlayers: 5,
          mapId: 'random',
          transportMode: 'p2p',
          lastHeartbeatMs: Math.floor(Date.now()),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }).catch(() => {});

        hostHeartbeatTimer = window.setInterval(() => {
          if (myGen === sessionGen && isHostSession && activeRoomCode === code) {
            void syncHostRoomDoc(code);
          }
        }, 15_000);
      }

      const core = createMultiplayerCore({
        sendToClient: (targetId, rawJson) => {
          if (myGen !== sessionGen) return;
          if (targetId === 'host_local') {
            if (isPublic) trackHostLobbyMetadata(rawJson);
            try {
              postToIframe(JSON.parse(rawJson) as Record<string, unknown>);
            } catch {
              // ignore
            }
            return;
          }
          const conn = p2pRemoteConns.get(targetId);
          if (conn && conn.open) {
            conn.send(rawJson);
          }
        },
      });
      hostCore = core;
      hostTickTimer = window.setInterval(() => {
        if (myGen === sessionGen && hostCore) {
          hostCore.tick(0.05);
        }
      }, 50);

      peer.on('connection', (conn) => {
        if (myGen !== sessionGen) {
          conn.close();
          return;
        }
        const cid = `p2p_${++connSeq}`;
        p2pRemoteConns.set(cid, conn);

        conn.on('data', (raw) => {
          if (myGen !== sessionGen || !hostCore) return;
          try {
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (typeof parsed === 'object' && parsed !== null) {
              hostCore.handleMessage(cid, parsed as Record<string, unknown>);
            }
          } catch {
            // ignore
          }
        });

        const dropRemote = () => {
          if (p2pRemoteConns.has(cid)) {
            p2pRemoteConns.delete(cid);
            if (hostCore) hostCore.disconnectClient(cid);
          }
        };
        conn.on('close', dropRemote);
        conn.on('error', dropRemote);
      });

      peer.on('disconnected', () => {
        if (myGen === sessionGen && !peer.destroyed) {
          try {
            peer.reconnect();
          } catch {
            // ignore
          }
        }
      });

      core.handleMessage('host_local', { ...initialMsg, forceCode: code });
    });

    peer.on('error', (err) => {
      if (myGen !== sessionGen) return;
      window.clearTimeout(hostTimeout);
      const errType = (err as { type?: string })?.type || '';
      if (errType === 'unavailable-id' && attempt < 5 && !hostCore) {
        try {
          peer.destroy();
        } catch {
          // ignore
        }
        startP2PHost(initialMsg, attempt + 1);
        return;
      }
      if (!hostCore) {
        cleanup();
        postToIframe({
          type: 'error',
          message: 'Browser P2P unavailable on this network. Switch to Firebase Cloud mode.',
        });
      }
    });
  }

  function startP2PClient(rawCode: string, joinMsg: Record<string, unknown>) {
    cleanup();
    const myGen = sessionGen;
    const code = sanitizeRoomCode(rawCode);
    if (code.length < 4) {
      postToIframe({ type: 'error', message: 'Enter a 4-letter room code.' });
      return;
    }

    postToIframe({ type: 'bridge_status', status: 'joining', message: `Connecting via Browser P2P to "${code}"...` });

    const peer = new Peer({
      debug: 0,
      secure: window.location.protocol === 'https:',
      config: ICE_CONFIG,
    });
    activePeer = peer;

    let connected = false;
    p2pClientTimeout = window.setTimeout(() => {
      if (myGen !== sessionGen || connected) return;
      cleanup();
      postToIframe({
        type: 'error',
        message: `Timed out connecting to P2P room "${code}". Verify host is online or try Firebase Cloud.`,
      });
    }, 9000);

    peer.on('open', () => {
      if (myGen !== sessionGen) return;
      const conn = peer.connect(`${PEER_PREFIX}${code}`, { reliable: true });
      p2pClientConn = conn;

      conn.on('open', () => {
        if (myGen !== sessionGen) return;
        connected = true;
        if (p2pClientTimeout !== null) {
          window.clearTimeout(p2pClientTimeout);
          p2pClientTimeout = null;
        }
        conn.send(JSON.stringify(joinMsg));
      });

      conn.on('data', (raw) => {
        if (myGen !== sessionGen) return;
        try {
          const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (typeof parsed === 'object' && parsed !== null) {
            postToIframe(parsed as Record<string, unknown>);
          }
        } catch {
          // ignore
        }
      });

      conn.on('close', () => {
        if (myGen !== sessionGen) return;
        cleanup();
        postToIframe({ type: 'error', message: 'Disconnected from room host.' });
      });

      conn.on('error', () => {
        if (myGen !== sessionGen) return;
        cleanup();
        postToIframe({ type: 'error', message: `Connection to room "${code}" failed.` });
      });
    });

    peer.on('error', (err) => {
      if (myGen !== sessionGen) return;
      const errType = (err as { type?: string })?.type || '';
      cleanup();
      postToIframe({
        type: 'error',
        message:
          errType === 'peer-unavailable'
            ? `P2P room "${code}" not found. Make sure the host kept their lobby open.`
            : 'Browser P2P error. Try Firebase Cloud mode instead.',
      });
    });
  }

  function onWindowMessage(ev: MessageEvent) {
    const iframeWin = getIframeWindow();
    if (!iframeWin || ev.source !== iframeWin) return;
    const d = ev.data as {
      channel?: string;
      action?: string;
      mode?: BridgeServerMode;
      code?: string;
      msg?: Record<string, unknown>;
    } | null;
    if (!d || d.channel !== 'forsaken_mp_bridge') return;

    if (d.action === 'ping') {
      postToIframe({ type: 'mp_bridge_ready', modes: ['firebase', 'p2p'] });
      return;
    }

    if (d.action === 'list_rooms') {
      void listPublicRooms();
      return;
    }

    if (d.action === 'create_room' && d.msg) {
      const mode: BridgeServerMode = d.mode === 'p2p' ? 'p2p' : 'firebase';
      activeMode = mode;
      if (mode === 'p2p') {
        startP2PHost(d.msg);
      } else {
        void startFirebaseHost(d.msg);
      }
      return;
    }

    if (d.action === 'join_room' && d.msg) {
      const mode: BridgeServerMode = d.mode === 'p2p' ? 'p2p' : 'firebase';
      activeMode = mode;
      const code = sanitizeRoomCode(d.code || d.msg.code);
      if (mode === 'p2p') {
        startP2PClient(code, d.msg);
      } else {
        void startFirebaseGuest(code, d.msg);
      }
      return;
    }

    if (d.action === 'send' && d.msg) {
      if (d.msg.type === 'leave_room') {
        if (hostCore) hostCore.handleMessage('host_local', d.msg);
        else if (activeMode === 'p2p' && p2pClientConn && p2pClientConn.open) {
          p2pClientConn.send(JSON.stringify(d.msg));
        } else if (activeRoomCode && !isHostSession) {
          sendViaFirebaseGuest(d.msg);
        }
        cleanup();
        return;
      }
      if (hostCore) {
        hostCore.handleMessage('host_local', d.msg);
      } else if (p2pClientConn && p2pClientConn.open) {
        p2pClientConn.send(JSON.stringify(d.msg));
      } else if (activeRoomCode && !isHostSession) {
        sendViaFirebaseGuest(d.msg);
      }
      return;
    }

    if (d.action === 'leave') {
      cleanup();
    }
  }

  window.addEventListener('message', onWindowMessage);
  return () => {
    window.removeEventListener('message', onWindowMessage);
    cleanup();
  };
}
