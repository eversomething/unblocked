import Peer from 'peerjs';
import type { DataConnection } from 'peerjs';
import { createMultiplayerCore, ROOM_CODE_ALPHABET } from '../shared/multiplayerCore';

const PEER_PREFIX = 'fsknmp26-';
const ICE_CONFIG: RTCConfiguration = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function randomCode4(): string {
  let c = '';
  for (let i = 0; i < 4; i++) {
    c += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return c;
}

export function attachP2PBridge(getIframeWindow: () => Window | null | undefined): () => void {
  let activePeer: Peer | null = null;
  let hostCore: ReturnType<typeof createMultiplayerCore> | null = null;
  let hostTickTimer: number | null = null;
  let clientConn: DataConnection | null = null;
  let clientTimeout: number | null = null;
  let connSeq = 0;
  let sessionGen = 0;

  const remoteConns = new Map<string, DataConnection>();

  function postToIframe(msg: Record<string, unknown>) {
    const win = getIframeWindow();
    if (!win) return;
    win.postMessage({ channel: 'forsaken_p2p_event', msg }, '*');
  }

  function cleanup() {
    sessionGen++;
    if (hostTickTimer !== null) {
      window.clearInterval(hostTickTimer);
      hostTickTimer = null;
    }
    if (clientTimeout !== null) {
      window.clearTimeout(clientTimeout);
      clientTimeout = null;
    }
    for (const c of remoteConns.values()) {
      try {
        c.close();
      } catch {
        // ignore
      }
    }
    remoteConns.clear();
    if (clientConn) {
      try {
        clientConn.close();
      } catch {
        // ignore
      }
      clientConn = null;
    }
    if (activePeer) {
      try {
        activePeer.destroy();
      } catch {
        // ignore
      }
      activePeer = null;
    }
    hostCore = null;
  }

  function startHost(initialMsg: Record<string, unknown>, attempt = 0) {
    if (attempt === 0) cleanup();
    const myGen = sessionGen;
    const code = randomCode4();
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
        message: 'P2P signaling timed out (0.peerjs.com unreachable or blocked). Check your connection and try again.',
      });
    }, 8000);

    peer.on('open', () => {
      if (myGen !== sessionGen) return;
      opened = true;
      window.clearTimeout(hostTimeout);
      const core = createMultiplayerCore({
        sendToClient: (clientId, rawJson) => {
          if (myGen !== sessionGen) return;
          if (clientId === 'host_local') {
            try {
              postToIframe(JSON.parse(rawJson) as Record<string, unknown>);
            } catch {
              // ignore
            }
            return;
          }
          const conn = remoteConns.get(clientId);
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
        remoteConns.set(cid, conn);

        conn.on('data', (raw) => {
          if (myGen !== sessionGen || !hostCore) return;
          try {
            const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
            if (typeof parsed === 'object' && parsed !== null) {
              hostCore.handleMessage(cid, parsed as Record<string, unknown>);
            }
          } catch {
            // ignore invalid packet
          }
        });

        const dropRemote = () => {
          if (remoteConns.has(cid)) {
            remoteConns.delete(cid);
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
        startHost(initialMsg, attempt + 1);
        return;
      }
      if (!hostCore) {
        cleanup();
        postToIframe({
          type: 'error',
          message: 'Could not open P2P room on signaling server. Please retry or check your network.',
        });
      }
    });
  }

  function startClient(rawCode: string, joinMsg: Record<string, unknown>) {
    cleanup();
    const myGen = sessionGen;
    const code = rawCode.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    if (code.length < 4) {
      postToIframe({ type: 'error', message: 'Enter a 4-letter room code.' });
      return;
    }

    const peer = new Peer({
      debug: 0,
      secure: window.location.protocol === 'https:',
      config: ICE_CONFIG,
    });
    activePeer = peer;

    let connected = false;
    clientTimeout = window.setTimeout(() => {
      if (myGen !== sessionGen || connected) return;
      cleanup();
      postToIframe({
        type: 'error',
        message: `Timed out connecting to room "${code}". Make sure the host has the room open.`,
      });
    }, 10000);

    peer.on('open', () => {
      if (myGen !== sessionGen) return;
      const conn = peer.connect(`${PEER_PREFIX}${code}`, { reliable: true });
      clientConn = conn;

      conn.on('open', () => {
        if (myGen !== sessionGen) return;
        connected = true;
        if (clientTimeout !== null) {
          window.clearTimeout(clientTimeout);
          clientTimeout = null;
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
        postToIframe({
          type: 'error',
          message: 'Disconnected from room host.',
        });
      });

      conn.on('error', () => {
        if (myGen !== sessionGen) return;
        cleanup();
        postToIframe({
          type: 'error',
          message: `Connection to room "${code}" failed.`,
        });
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
            ? `Room "${code}" not found. Make sure the host created it in P2P mode and kept their tab open.`
            : 'P2P connection error. Check your network or try again.',
      });
    });
  }

  function onWindowMessage(ev: MessageEvent) {
    const iframeWin = getIframeWindow();
    if (!iframeWin || ev.source !== iframeWin) return;
    const d = ev.data as { channel?: string; action?: string; code?: string; msg?: Record<string, unknown> } | null;
    if (!d || d.channel !== 'forsaken_p2p') return;

    if (d.action === 'ping') {
      postToIframe({ type: 'p2p_bridge_ready' });
      return;
    }
    if (d.action === 'create_room' && d.msg) {
      startHost(d.msg);
      return;
    }
    if (d.action === 'join_room' && d.msg) {
      startClient(String(d.code || d.msg.code || ''), d.msg);
      return;
    }
    if (d.action === 'send' && d.msg) {
      if (d.msg.type === 'leave_room') {
        if (hostCore) hostCore.handleMessage('host_local', d.msg);
        else if (clientConn && clientConn.open) clientConn.send(JSON.stringify(d.msg));
        cleanup();
        return;
      }
      if (hostCore) {
        hostCore.handleMessage('host_local', d.msg);
      } else if (clientConn && clientConn.open) {
        clientConn.send(JSON.stringify(d.msg));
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
