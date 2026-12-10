import type { Server as HttpServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import { createMultiplayerCore } from '../shared/multiplayerCore.ts';

interface HttpSession {
  id: string;
  queue: string[];
  lastSeenAt: number;
}

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

export function attachMultiplayerServer(httpServer: HttpServer) {
  const clientSockets = new Map<string, WebSocket>();
  const socketToClientId = new Map<WebSocket, string>();
  const httpSessions = new Map<string, HttpSession>();

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  function queueHttpRaw(session: HttpSession, raw: string, isSnapshot: boolean) {
    if (isSnapshot && session.queue.length > 0) {
      const lastIdx = session.queue.length - 1;
      if (session.queue[lastIdx].startsWith('{"type":"snapshot"')) {
        session.queue[lastIdx] = raw;
        return;
      }
    }
    if (session.queue.length >= 120) {
      session.queue.shift();
    }
    session.queue.push(raw);
  }

  const core = createMultiplayerCore({
    sendToClient: (clientId, rawJson, isSnapshot) => {
      const ws = clientSockets.get(clientId);
      if (ws) {
        if (ws.readyState === WebSocket.OPEN) ws.send(rawJson);
        return;
      }
      const hs = httpSessions.get(clientId);
      if (hs) {
        queueHttpRaw(hs, rawJson, isSnapshot);
      }
    },
  });

  wss.on('connection', (ws: WebSocket) => {
    const clientId = makeId('ws');
    clientSockets.set(clientId, ws);
    socketToClientId.set(ws, clientId);

    ws.on('message', (rawBuf) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawBuf.toString('utf8'));
      } catch {
        return;
      }
      if (typeof msg === 'object' && msg !== null) {
        core.handleMessage(clientId, msg);
      }
    });

    ws.on('close', () => {
      const cid = socketToClientId.get(ws);
      socketToClientId.delete(ws);
      if (cid) {
        clientSockets.delete(cid);
        core.disconnectClient(cid);
      }
    });
  });

  setInterval(() => {
    const now = Date.now();
    for (const [sid, hs] of httpSessions.entries()) {
      if (now - hs.lastSeenAt > 12000) {
        httpSessions.delete(sid);
        core.disconnectClient(sid);
      }
    }
    core.tick(0.05);
  }, 50);

  return {
    createHttpSession: () => {
      const sid = makeId('http');
      httpSessions.set(sid, { id: sid, queue: [], lastSeenAt: Date.now() });
      return sid;
    },
    handleHttpSend: (sessionId: string, body: unknown) => {
      let hs = httpSessions.get(sessionId);
      if (!hs) {
        hs = { id: sessionId || makeId('http'), queue: [], lastSeenAt: Date.now() };
        httpSessions.set(hs.id, hs);
      }
      hs.lastSeenAt = Date.now();
      const b = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
      const list = Array.isArray(b.msgs) ? b.msgs : b.msg ? [b.msg] : [];
      for (const item of list) {
        if (typeof item === 'object' && item !== null) {
          core.handleMessage(hs.id, item as Record<string, unknown>);
        }
      }
      const messages = hs.queue.splice(0, hs.queue.length).map((raw) => JSON.parse(raw));
      return { sessionId: hs.id, messages };
    },
    handleHttpPoll: (sessionId: string) => {
      const hs = httpSessions.get(sessionId);
      if (!hs) return { expired: true, messages: [] };
      hs.lastSeenAt = Date.now();
      const messages = hs.queue.splice(0, hs.queue.length).map((raw) => JSON.parse(raw));
      return { expired: false, messages };
    },
    getStats: () => core.getStats(),
  };
}
