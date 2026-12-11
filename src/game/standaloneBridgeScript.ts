import firebaseConfig from '../../firebase-applet-config.json';
import { STANDALONE_HOST_CORE_JS } from './standaloneHostCore.ts';

export function buildStandaloneBridgeScript(mapsJs: string, rosterJs: string): string {
  const safeCfg = JSON.stringify(firebaseConfig).replace(/<\/script/gi, '<\\/script');
  const safeMaps = JSON.stringify(mapsJs).replace(/<\/script/gi, '<\\/script');
  const safeRoster = JSON.stringify(rosterJs).replace(/<\/script/gi, '<\\/script');

  return `
<script>
globalThis.__forsakenSharedBlocks = { mapsJs: ${safeMaps}, rosterJs: ${safeRoster} };
${STANDALONE_HOST_CORE_JS}
</script>
<script type="module">
(function() {
  var CFG = ${safeCfg};
  var PEER_PREFIX = "fsknmp26-";
  var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  var ICE_CONFIG = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }, { urls: "stun:stun1.l.google.com:19302" }] };
  var STALE_MS = 95000;
  var clientKey = "cli_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

  var fsModPromise = null;
  var peerCtorPromise = null;
  var gen = 0;
  var activeCode = "";
  var isHost = false;
  var activeMode = "firebase";
  var hostCore = null;
  var tickTimer = null;
  var hbTimer = null;
  var sigUnsub = null;
  var relayUnsub = null;
  var relayOutQueue = [];
  var relayOutTimer = null;
  var relayOutSeq = 0;
  var hostPeers = new Map();
  var processedSigs = new Set();

  var guestRtc = null;
  var guestDc = null;
  var guestUseRelay = false;
  var guestFbTimer = null;
  var guestToTimer = null;
  var guestInSeq = -1;
  var guestOutSeq = 0;
  var guestJoinMsg = null;
  var guestSentJoin = false;
  var guestQueue = [];
  var guestFlushTimer = null;

  var p2pPeer = null;
  var p2pConn = null;
  var p2pToTimer = null;
  var p2pConns = new Map();
  var p2pSeq = 0;
  var hostMeta = { hostName: "Player", phase: "lobby", isPublic: true, playerCount: 1, mapId: "random", transportMode: "firebase" };

  function emit(msg) {
    if (typeof window.__forsakenOnStandaloneEvent === "function") {
      window.__forsakenOnStandaloneEvent(msg);
    }
  }

  var fsCtx = null;
  function loadFs() {
    if (fsModPromise) return fsModPromise;
    fsModPromise = Promise.all([
      import("https://www.gstatic.com/firebasejs/11.4.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/11.4.0/firebase-firestore.js")
    ]).then(function(mods) {
      var appMod = mods[0], fs = mods[1];
      var app = appMod.getApps().length ? appMod.getApp() : appMod.initializeApp(CFG);
      var db = fs.getFirestore(app, CFG.firestoreDatabaseId);
      fsCtx = { db: db, fs: fs };
      return fsCtx;
    });
    return fsModPromise;
  }

  function loadPeerCtor() {
    if (peerCtorPromise) return peerCtorPromise;
    peerCtorPromise = import("https://esm.sh/peerjs@1.5.5?bundle").then(function(m) {
      return m.Peer || m.default;
    });
    return peerCtorPromise;
  }

  function randCode() {
    var c = "";
    for (var i = 0; i < 4; i++) c += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    return c;
  }
  function randId(p) { return p + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function cleanCode(s) { return String(s || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4); }
  function cleanName(s) { return String(s || "").trim().slice(0, 24) || "Player"; }
  function cleanMap(s) { return String(s || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 24) || "random"; }

  function closeHostDoc(code) {
    if (!code) return;
    loadFs().then(function(ctx) {
      var ref = ctx.fs.doc(ctx.db, "rooms", code);
      ctx.fs.deleteDoc(ref).catch(function() {
        ctx.fs.updateDoc(ref, { phase: "closed", lastHeartbeatMs: Math.floor(Date.now()), updatedAt: ctx.fs.serverTimestamp() }).catch(function(){});
      });
    }).catch(function(){});
  }

  function cleanup() {
    gen++;
    var prev = activeCode, wasHost = isHost;
    activeCode = ""; isHost = false;
    if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
    if (hbTimer) { clearInterval(hbTimer); hbTimer = null; }
    if (relayOutTimer) { clearTimeout(relayOutTimer); relayOutTimer = null; }
    if (guestFbTimer) { clearTimeout(guestFbTimer); guestFbTimer = null; }
    if (guestToTimer) { clearTimeout(guestToTimer); guestToTimer = null; }
    if (guestFlushTimer) { clearTimeout(guestFlushTimer); guestFlushTimer = null; }
    if (p2pToTimer) { clearTimeout(p2pToTimer); p2pToTimer = null; }
    if (sigUnsub) { try { sigUnsub(); } catch(e){} sigUnsub = null; }
    if (relayUnsub) { try { relayUnsub(); } catch(e){} relayUnsub = null; }
    p2pConns.forEach(function(c) { try { c.close(); } catch(e){} }); p2pConns.clear();
    if (p2pConn) { try { p2pConn.close(); } catch(e){} p2pConn = null; }
    if (p2pPeer) { try { p2pPeer.destroy(); } catch(e){} p2pPeer = null; }
    hostPeers.forEach(function(s) { try { if (s.dc) s.dc.close(); } catch(e){} try { if (s.rtc) s.rtc.close(); } catch(e){} });
    hostPeers.clear();
    relayOutQueue = []; relayOutSeq = 0;
    try { if (guestDc) guestDc.close(); } catch(e){} guestDc = null;
    try { if (guestRtc) guestRtc.close(); } catch(e){} guestRtc = null;
    guestUseRelay = false; guestInSeq = -1; guestOutSeq = 0; guestJoinMsg = null; guestSentJoin = false; guestQueue = [];
    processedSigs.clear();
    hostCore = null;
    if (wasHost && prev) closeHostDoc(prev);
  }

  function trackMeta(rawJson) {
    if (!isHost || !activeCode) return;
    try {
      var p = JSON.parse(rawJson);
      if (p.type !== "room_state") return;
      var np = (p.phase === "playing" || p.phase === "ended") ? p.phase : "lobby";
      var nc = Array.isArray(p.players) ? Math.max(1, Math.min(5, p.players.length)) : hostMeta.playerCount;
      var nm = cleanMap((p.settings && p.settings.mapId) || hostMeta.mapId);
      var ch = np !== hostMeta.phase || nc !== hostMeta.playerCount || nm !== hostMeta.mapId;
      hostMeta.phase = np; hostMeta.playerCount = nc; hostMeta.mapId = nm;
      if (ch) syncRoomDoc(activeCode);
    } catch(e) {}
  }

  function syncRoomDoc(code) {
    if (!isHost || activeCode !== code) return;
    loadFs().then(function(ctx) {
      ctx.fs.updateDoc(ctx.fs.doc(ctx.db, "rooms", code), {
        hostName: hostMeta.hostName,
        phase: hostMeta.phase,
        isPublic: hostMeta.isPublic,
        playerCount: hostMeta.playerCount,
        mapId: hostMeta.mapId,
        transportMode: hostMeta.transportMode,
        lastHeartbeatMs: Math.floor(Date.now()),
        updatedAt: ctx.fs.serverTimestamp()
      }).catch(function(){});
    }).catch(function(){});
  }

  async function listRooms() {
    try {
      var ctx = await loadFs();
      var q = ctx.fs.query(ctx.fs.collection(ctx.db, "rooms"), ctx.fs.where("isPublic", "==", true), ctx.fs.where("maxPlayers", "==", 5), ctx.fs.limit(25));
      var snap = await ctx.fs.getDocs(q);
      var now = Date.now(), rooms = [];
      snap.forEach(function(ds) {
        var d = ds.data();
        var hb = Number(d.lastHeartbeatMs || 0);
        if (d.phase === "closed" || (now - hb) > STALE_MS) return;
        rooms.push({ code: String(d.code || ds.id), hostName: String(d.hostName || "Player"), phase: String(d.phase || "lobby"), playerCount: Math.max(1, Math.min(5, Number(d.playerCount || 1))), maxPlayers: 5, mapId: String(d.mapId || "random"), transportMode: String(d.transportMode || "firebase"), lastHeartbeatMs: hb });
      });
      rooms.sort(function(a, b) { return b.lastHeartbeatMs - a.lastHeartbeatMs; });
      emit({ type: "rooms_list", rooms: rooms });
    } catch(e) {
      emit({ type: "rooms_list_error", message: "Could not load public lobbies right now. Join with 4-letter code or retry." });
    }
  }

  function sendSignal(ctx, code, fromId, toId, kind, payload) {
    ctx.fs.setDoc(ctx.fs.doc(ctx.db, "rooms", code, "signals", randId("sig")), {
      roomCode: code, fromId: fromId, toId: toId, kind: kind, payload: String(payload || "").slice(0, 15900), createdAt: ctx.fs.serverTimestamp()
    }).catch(function(){});
  }

  function flushHostRelay(ctx, code, myGen, immediate) {
    if (myGen !== gen || !isHost || activeCode !== code || relayOutQueue.length === 0) return;
    function go() {
      relayOutTimer = null;
      if (myGen !== gen || !isHost || activeCode !== code || relayOutQueue.length === 0) return;
      var packets = relayOutQueue.splice(0, relayOutQueue.length);
      var seq = ++relayOutSeq;
      var payload = JSON.stringify({ batch: packets });
      if (payload.length > 23500) payload = JSON.stringify({ batch: packets.slice(-3) });
      ctx.fs.setDoc(ctx.fs.doc(ctx.db, "rooms", code, "relay", "host_local"), {
        roomCode: code, fromId: "host_local", toId: "all", seq: seq, payload: payload, updatedAt: ctx.fs.serverTimestamp()
      }).catch(function(){});
    }
    if (immediate) { if (relayOutTimer) { clearTimeout(relayOutTimer); relayOutTimer = null; } go(); return; }
    if (!relayOutTimer) relayOutTimer = setTimeout(go, 150);
  }

  function flushGuestRelay(ctx, code, myGen, immediate) {
    if (myGen !== gen || activeCode !== code || isHost || guestQueue.length === 0) return;
    function go() {
      guestFlushTimer = null;
      if (myGen !== gen || activeCode !== code || isHost || guestQueue.length === 0) return;
      var msgs = guestQueue.splice(0, guestQueue.length).map(function(s) { return JSON.parse(s); });
      var seq = ++guestOutSeq;
      ctx.fs.setDoc(ctx.fs.doc(ctx.db, "rooms", code, "relay", clientKey), {
        roomCode: code, fromId: clientKey, toId: "host", seq: seq, payload: JSON.stringify({ msgs: msgs }).slice(0, 23500), updatedAt: ctx.fs.serverTimestamp()
      }).catch(function(){});
    }
    if (immediate) { if (guestFlushTimer) { clearTimeout(guestFlushTimer); guestFlushTimer = null; } go(); return; }
    if (!guestFlushTimer) guestFlushTimer = setTimeout(go, 150);
  }

  function sendGuestFb(msg) {
    if (!activeCode) return;
    var raw = JSON.stringify(msg);
    if (!guestUseRelay && guestDc && guestDc.readyState === "open") {
      try { guestDc.send(raw); return; } catch(e) { guestUseRelay = true; }
    }
    var isSt = msg.type === "state_update";
    if (isSt) guestQueue = guestQueue.filter(function(item) { try { return JSON.parse(item).type !== "state_update"; } catch(e) { return true; } });
    guestQueue.push(raw);
    if (fsCtx) {
      flushGuestRelay(fsCtx, activeCode, gen, !isSt);
    } else {
      var codeSnap = activeCode, genSnap = gen;
      loadFs().then(function(ctx) { flushGuestRelay(ctx, codeSnap, genSnap, !isSt); }).catch(function(){});
    }
  }

  async function startFirebaseHost(msg) {
    cleanup();
    var myGen = gen;
    var hostName = cleanName(msg.nickname), isPublic = msg.isPublic !== false;
    emit({ type: "bridge_status", status: "creating", message: "Allocating room code..." });
    try {
      var ctx = await loadFs();
      var code = "";
      for (var att = 0; att < 6; att++) {
        var c = randCode(), ref = ctx.fs.doc(ctx.db, "rooms", c);
        var snap = await ctx.fs.getDoc(ref);
        if (snap.exists()) {
          var d = snap.data();
          if (d.phase !== "closed" && (Date.now() - Number(d.lastHeartbeatMs || 0)) < STALE_MS) continue;
          await ctx.fs.deleteDoc(ref).catch(function(){});
          await ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, "rooms", c, "relay", "host_local")).catch(function(){});
          var oldSigs = await ctx.fs.getDocs(ctx.fs.query(ctx.fs.collection(ctx.db, "rooms", c, "signals"), ctx.fs.limit(40))).catch(function(){ return null; });
          if (oldSigs) {
            for (var si = 0; si < oldSigs.docs.length; si++) {
              await ctx.fs.deleteDoc(oldSigs.docs[si].ref).catch(function(){});
            }
          }
        }
        await ctx.fs.setDoc(ref, {
          code: c, hostName: hostName, hostClientKey: clientKey, phase: "lobby", isPublic: isPublic,
          playerCount: 1, maxPlayers: 5, mapId: "random", transportMode: "firebase",
          lastHeartbeatMs: Math.floor(Date.now()), createdAt: ctx.fs.serverTimestamp(), updatedAt: ctx.fs.serverTimestamp()
        });
        code = c; break;
      }
      if (!code || myGen !== gen) { if (code) closeHostDoc(code); return; }
      activeCode = code; isHost = true;
      relayOutSeq = Math.floor((Date.now() % 86400000) * 100);
      await ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, "rooms", code, "relay", "host_local")).catch(function(){});
      hostMeta = { hostName: hostName, phase: "lobby", isPublic: isPublic, playerCount: 1, mapId: "random", transportMode: "firebase" };
      var core = globalThis.__ForsakenHostCoreMod.createMultiplayerCore({
        sendToClient: function(targetId, rawJson) {
          if (myGen !== gen) return;
          if (targetId === "host_local") { trackMeta(rawJson); try { emit(JSON.parse(rawJson)); } catch(e){} return; }
          var slot = hostPeers.get(targetId);
          if (slot && !slot.useRelay && slot.dc && slot.dc.readyState === "open") {
            try { slot.dc.send(rawJson); return; } catch(e) { slot.useRelay = true; }
          }
          var obj = JSON.parse(rawJson), isSnap = obj.type === "snapshot";
          if (isSnap) relayOutQueue = relayOutQueue.filter(function(it) { try { var p = JSON.parse(it); return !(p.targetId === targetId && p.msg && p.msg.type === "snapshot"); } catch(e) { return true; } });
          relayOutQueue.push(JSON.stringify({ targetId: targetId, msg: obj }));
          flushHostRelay(ctx, code, myGen, !isSnap);
        }
      });
      hostCore = core;
      tickTimer = setInterval(function() { if (myGen === gen && hostCore) hostCore.tick(0.05); }, 50);
      hbTimer = setInterval(function() { if (myGen === gen && isHost && activeCode === code) syncRoomDoc(code); }, 15000);
      sigUnsub = ctx.fs.onSnapshot(ctx.fs.query(ctx.fs.collection(ctx.db, "rooms", code, "signals"), ctx.fs.limit(80)), function(snap) {
        if (myGen !== gen || !hostCore) return;
        snap.docChanges().forEach(function(ch) {
          if (ch.type !== "added") return;
          var sid = ch.doc.id; if (processedSigs.has(sid)) return;
          var sd = ch.doc.data(); if (sd.toId !== "host" || !sd.fromId || !sd.kind) return;
          processedSigs.add(sid);
          ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, "rooms", code, "signals", sid)).catch(function(){});
          var pid = sd.fromId, slot = hostPeers.get(pid);
          if (!slot) { slot = { rtc: null, dc: null, useRelay: false, lastSeq: -1 }; hostPeers.set(pid, slot); }
          if (sd.kind === "hello") {
            var rtc = new RTCPeerConnection(ICE_CONFIG); slot.rtc = rtc; slot.useRelay = false;
            var dc = rtc.createDataChannel("mp", { ordered: true }); slot.dc = dc;
            dc.onopen = function() { if (myGen === gen) slot.useRelay = false; };
            dc.onmessage = function(ev) { if (myGen === gen && hostCore) try { hostCore.handleMessage(pid, JSON.parse(ev.data)); } catch(e){} };
            dc.onclose = function() { if (myGen === gen && hostCore && !slot.useRelay) { hostPeers.delete(pid); hostCore.disconnectClient(pid); } };
            rtc.onicecandidate = function(ev) { if (myGen === gen && ev.candidate) sendSignal(ctx, code, "host", pid, "ice", JSON.stringify(ev.candidate.toJSON())); };
            rtc.createOffer().then(function(o) { return rtc.setLocalDescription(o).then(function() { return o; }); }).then(function(o) {
              if (myGen === gen) sendSignal(ctx, code, "host", pid, "offer", JSON.stringify(o));
            }).catch(function() { slot.useRelay = true; });
          } else if (sd.kind === "answer" && slot.rtc && sd.payload) {
            try { slot.rtc.setRemoteDescription(new RTCSessionDescription(JSON.parse(sd.payload))).catch(function(){}); } catch(e){}
          } else if (sd.kind === "ice" && slot.rtc && sd.payload) {
            try { slot.rtc.addIceCandidate(new RTCIceCandidate(JSON.parse(sd.payload))).catch(function(){}); } catch(e){}
          } else if (sd.kind === "relay_up") { slot.useRelay = true; }
          else if (sd.kind === "bye") { hostPeers.delete(pid); hostCore.disconnectClient(pid); }
        });
      });
      relayUnsub = ctx.fs.onSnapshot(ctx.fs.query(ctx.fs.collection(ctx.db, "rooms", code, "relay"), ctx.fs.limit(12)), function(snap) {
        if (myGen !== gen || !hostCore) return;
        snap.docChanges().forEach(function(ch) {
          if (ch.type !== "added" && ch.type !== "modified") return;
          var d = ch.doc.data(); if (!d.fromId || d.fromId === "host_local" || d.toId !== "host") return;
          var pid = d.fromId, slot = hostPeers.get(pid);
          if (!slot) { slot = { rtc: null, dc: null, useRelay: true, lastSeq: -1 }; hostPeers.set(pid, slot); }
          slot.useRelay = true;
          var seq = Number(d.seq || 0); if (seq <= slot.lastSeq) return; slot.lastSeq = seq;
          try { var p = JSON.parse(d.payload); var list = Array.isArray(p.msgs) ? p.msgs : [p]; list.forEach(function(m) { if (m) hostCore.handleMessage(pid, m); }); } catch(e){}
        });
      });
      core.handleMessage("host_local", Object.assign({}, msg, { forceCode: code }));
    } catch(e) {
      if (myGen === gen) emit({ type: "error", message: "Firebase room creation failed. Check internet connection or switch server mode." });
    }
  }

  async function startFirebaseGuest(rawCode, joinMsg) {
    cleanup();
    var myGen = gen, code = cleanCode(rawCode);
    if (code.length < 4) { emit({ type: "error", message: "Enter a 4-letter room code." }); return; }
    emit({ type: "bridge_status", status: "joining", message: "Looking up room " + code + "..." });
    try {
      var ctx = await loadFs();
      var snap = await ctx.fs.getDoc(ctx.fs.doc(ctx.db, "rooms", code));
      if (!snap.exists()) { if (myGen === gen) emit({ type: "error", message: 'Room "' + code + '" not found.' }); return; }
      var rd = snap.data();
      if (rd.phase === "closed" || (Date.now() - Number(rd.lastHeartbeatMs || 0)) > STALE_MS * 1.4) { emit({ type: "error", message: 'Room "' + code + '" expired or closed.' }); return; }
      if (Number(rd.playerCount || 1) >= 5) { emit({ type: "error", message: 'Room "' + code + '" is full (5/5).' }); return; }
      if (rd.transportMode === "p2p") { startP2PGuest(code, joinMsg); return; }
      activeCode = code; isHost = false; guestOutSeq = Math.floor((Date.now() % 86400000) * 100);
      guestJoinMsg = joinMsg; guestSentJoin = false; guestUseRelay = false;
      var rtc = new RTCPeerConnection(ICE_CONFIG); guestRtc = rtc;
      function toRelay() {
        if (myGen !== gen || (guestSentJoin && !guestUseRelay)) return;
        guestUseRelay = true; sendSignal(ctx, code, clientKey, "host", "relay_up", "{}");
        if (!guestSentJoin && guestJoinMsg) { guestSentJoin = true; sendGuestFb(guestJoinMsg); }
      }
      rtc.ondatachannel = function(ev) {
        if (myGen !== gen) return;
        var dc = ev.channel; guestDc = dc;
        dc.onopen = function() {
          if (myGen !== gen) return;
          if (guestFbTimer) { clearTimeout(guestFbTimer); guestFbTimer = null; }
          guestUseRelay = false;
          if (!guestSentJoin && guestJoinMsg) { guestSentJoin = true; dc.send(JSON.stringify(guestJoinMsg)); }
        };
        dc.onmessage = function(mev) {
          if (myGen !== gen) return;
          if (guestToTimer) { clearTimeout(guestToTimer); guestToTimer = null; }
          try { emit(JSON.parse(mev.data)); } catch(e){}
        };
        dc.onclose = function() { if (myGen === gen && !guestUseRelay) { cleanup(); emit({ type: "error", message: "Disconnected from room host." }); } };
      };
      rtc.onicecandidate = function(ev) { if (myGen === gen && ev.candidate) sendSignal(ctx, code, clientKey, "host", "ice", JSON.stringify(ev.candidate.toJSON())); };
      sigUnsub = ctx.fs.onSnapshot(ctx.fs.query(ctx.fs.collection(ctx.db, "rooms", code, "signals"), ctx.fs.limit(80)), function(s) {
        if (myGen !== gen) return;
        s.docChanges().forEach(function(ch) {
          if (ch.type !== "added") return;
          var sid = ch.doc.id; if (processedSigs.has(sid)) return;
          var sd = ch.doc.data(); if (sd.toId !== clientKey || !sd.kind || !sd.payload) return;
          processedSigs.add(sid); ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, "rooms", code, "signals", sid)).catch(function(){});
          if (sd.kind === "offer") {
            rtc.setRemoteDescription(new RTCSessionDescription(JSON.parse(sd.payload))).then(function() { return rtc.createAnswer(); }).then(function(a) { return rtc.setLocalDescription(a).then(function() { return a; }); }).then(function(a) {
              if (myGen === gen) sendSignal(ctx, code, clientKey, "host", "answer", JSON.stringify(a));
            }).catch(toRelay);
          } else if (sd.kind === "ice") { rtc.addIceCandidate(new RTCIceCandidate(JSON.parse(sd.payload))).catch(function(){}); }
        });
      }, toRelay);
      relayUnsub = ctx.fs.onSnapshot(ctx.fs.doc(ctx.db, "rooms", code, "relay", "host_local"), function(ds) {
        if (myGen !== gen || !ds.exists()) return;
        var d = ds.data(), seq = Number(d.seq || 0);
        if (seq <= guestInSeq || !d.payload) return; guestInSeq = seq;
        if (guestToTimer) { clearTimeout(guestToTimer); guestToTimer = null; }
        try { var b = JSON.parse(d.payload).batch || []; b.forEach(function(it) { if (it && it.targetId === clientKey && it.msg) emit(it.msg); }); } catch(e){}
      });
      guestFbTimer = setTimeout(function() { if (myGen === gen && (!guestDc || guestDc.readyState !== "open")) toRelay(); }, 2800);
      guestToTimer = setTimeout(function() { if (myGen === gen) { cleanup(); emit({ type: "error", message: 'Host of "' + code + '" did not respond.' }); } }, 10500);
      sendSignal(ctx, code, clientKey, "host", "hello", "{}");
    } catch(e) {
      if (myGen === gen) emit({ type: "error", message: "Could not join room via Firebase." });
    }
  }

  async function startP2PHost(msg, attempt) {
    if (!attempt) cleanup();
    var myGen = gen, code = randCode(), PeerCtor;
    try { PeerCtor = await loadPeerCtor(); } catch(e) { emit({ type: "error", message: "Could not load Browser P2P library. Use Firebase Cloud." }); return; }
    if (myGen !== gen) return;
    var peer = new PeerCtor(PEER_PREFIX + code, { debug: 0, secure: location.protocol === "https:", config: ICE_CONFIG });
    p2pPeer = peer;
    var opened = false;
    var to = setTimeout(function() { if (myGen === gen && !opened) { cleanup(); emit({ type: "error", message: "Browser P2P timed out. Try Firebase Cloud mode." }); } }, 8000);
    peer.on("open", function() {
      if (myGen !== gen) return; opened = true; clearTimeout(to);
      activeCode = code; isHost = true;
      hostMeta = { hostName: cleanName(msg.nickname), phase: "lobby", isPublic: msg.isPublic !== false, playerCount: 1, mapId: "random", transportMode: "p2p" };
      if (hostMeta.isPublic) {
        loadFs().then(function(ctx) {
          ctx.fs.setDoc(ctx.fs.doc(ctx.db, "rooms", code), { code: code, hostName: hostMeta.hostName, hostClientKey: clientKey, phase: "lobby", isPublic: true, playerCount: 1, maxPlayers: 5, mapId: "random", transportMode: "p2p", lastHeartbeatMs: Math.floor(Date.now()), createdAt: ctx.fs.serverTimestamp(), updatedAt: ctx.fs.serverTimestamp() }).catch(function(){});
        }).catch(function(){});
        hbTimer = setInterval(function() { if (myGen === gen && isHost && activeCode === code) syncRoomDoc(code); }, 15000);
      }
      var core = globalThis.__ForsakenHostCoreMod.createMultiplayerCore({
        sendToClient: function(tid, raw) {
          if (myGen !== gen) return;
          if (tid === "host_local") { if (hostMeta.isPublic) trackMeta(raw); try { emit(JSON.parse(raw)); } catch(e){} return; }
          var c = p2pConns.get(tid); if (c && c.open) c.send(raw);
        }
      });
      hostCore = core;
      tickTimer = setInterval(function() { if (myGen === gen && hostCore) hostCore.tick(0.05); }, 50);
      peer.on("connection", function(conn) {
        if (myGen !== gen) { conn.close(); return; }
        var cid = "p2p_" + (++p2pSeq); p2pConns.set(cid, conn);
        conn.on("data", function(r) { if (myGen === gen && hostCore) try { hostCore.handleMessage(cid, typeof r === "string" ? JSON.parse(r) : r); } catch(e){} });
        function drop() { if (p2pConns.has(cid)) { p2pConns.delete(cid); if (hostCore) hostCore.disconnectClient(cid); } }
        conn.on("close", drop); conn.on("error", drop);
      });
      core.handleMessage("host_local", Object.assign({}, msg, { forceCode: code }));
    });
    peer.on("error", function(err) {
      if (myGen !== gen) return; clearTimeout(to);
      if (err && err.type === "unavailable-id" && (attempt || 0) < 5 && !hostCore) { try { peer.destroy(); } catch(e){} startP2PHost(msg, (attempt || 0) + 1); return; }
      if (!hostCore) { cleanup(); emit({ type: "error", message: "Browser P2P error. Try Firebase Cloud mode." }); }
    });
  }

  async function startP2PGuest(rawCode, joinMsg) {
    cleanup();
    var myGen = gen, code = cleanCode(rawCode), PeerCtor;
    if (code.length < 4) { emit({ type: "error", message: "Enter a 4-letter room code." }); return; }
    try { PeerCtor = await loadPeerCtor(); } catch(e) { emit({ type: "error", message: "Could not load Browser P2P library. Use Firebase Cloud." }); return; }
    if (myGen !== gen) return;
    var peer = new PeerCtor({ debug: 0, secure: location.protocol === "https:", config: ICE_CONFIG });
    p2pPeer = peer;
    var ok = false;
    p2pToTimer = setTimeout(function() { if (myGen === gen && !ok) { cleanup(); emit({ type: "error", message: 'Timed out connecting to P2P room "' + code + '".' }); } }, 9000);
    peer.on("open", function() {
      if (myGen !== gen) return;
      var conn = peer.connect(PEER_PREFIX + code, { reliable: true }); p2pConn = conn;
      conn.on("open", function() { if (myGen === gen) { ok = true; clearTimeout(p2pToTimer); p2pToTimer = null; conn.send(JSON.stringify(joinMsg)); } });
      conn.on("data", function(r) { if (myGen === gen) try { emit(typeof r === "string" ? JSON.parse(r) : r); } catch(e){} });
      conn.on("close", function() { if (myGen === gen) { cleanup(); emit({ type: "error", message: "Disconnected from host." }); } });
      conn.on("error", function() { if (myGen === gen) { cleanup(); emit({ type: "error", message: "P2P connection failed." }); } });
    });
    peer.on("error", function(err) {
      if (myGen !== gen) return; cleanup();
      emit({ type: "error", message: err && err.type === "peer-unavailable" ? 'P2P room "' + code + '" not found.' : "Browser P2P error." });
    });
  }

  window.__forsakenStandaloneBridge = {
    listRooms: listRooms,
    createRoom: function(mode, msg) { activeMode = mode === "p2p" ? "p2p" : "firebase"; if (activeMode === "p2p") startP2PHost(msg, 0); else startFirebaseHost(msg); },
    joinRoom: function(mode, code, msg) { activeMode = mode === "p2p" ? "p2p" : "firebase"; if (activeMode === "p2p") startP2PGuest(code, msg); else startFirebaseGuest(code, msg); },
    send: function(msg) {
      if (msg && msg.type === "leave_room") {
        if (hostCore) hostCore.handleMessage("host_local", msg);
        else if (activeMode === "p2p" && p2pConn && p2pConn.open) p2pConn.send(JSON.stringify(msg));
        else if (activeCode && !isHost) sendGuestFb(msg);
        cleanup(); return;
      }
      if (hostCore) hostCore.handleMessage("host_local", msg);
      else if (p2pConn && p2pConn.open) p2pConn.send(JSON.stringify(msg));
      else if (activeCode && !isHost) sendGuestFb(msg);
    },
    leave: cleanup
  };
  emit({ type: "standalone_bridge_ready" });
})();
</script>`;
}
