import type { Server as HttpServer } from 'node:http';
import { WebSocketServer, WebSocket } from 'ws';
import {
  createMapWorld,
  KILLER_ORDER,
  KILLERS,
  MAP_DEFS,
  MAP_ORDER,
  SURVIVOR_DEFS,
  SURVIVOR_MAP,
} from './forsakenMapPhysics.ts';
import type { KillerDef, MapPhysicsWorld } from './forsakenMapPhysics.ts';

type KillerMode = 'random_rotation' | 'host_picks' | 'host_always';
type RoomPhase = 'lobby' | 'playing' | 'ended';

interface SurvivorEntity {
  id: string;
  isBot: boolean;
  name: string;
  role: string;
  x: number;
  y: number;
  z: number;
  vy: number;
  rotY: number;
  crouching: boolean;
  hp: number;
  maxHp: number;
  stamina: number;
  invuln: number;
  hitBoost: number;
  dashTimer: number;
  slateskinTimer: number;
  shieldTimer: number;
  invisTimer: number;
  stealthTimer: number;
  sk8Timer: number;
  sk8BounceCd: number;
  sk8BounceTimer: number;
  sk8BounceVx: number;
  sk8BounceVz: number;
  sk8BounceCount: number;
  chargeTimer: number;
  chargeAng: number;
  chanceCharges: number;
  weaknessStacks: number;
  slowTimer: number;
  entangleStunTimer: number;
  bleedTimer: number;
  burnTimer: number;
  helplessTimer: number;
  hallucination: number;
  revealTimer: number;
  dotTick: number;
  warpTimer: number;
  pulseTimer: number;
  oblation: number;
  secondLifeUsed: boolean;
  skillCd: number;
  skill2Cd: number;
  walkPhase: number;
  alive: boolean;
  escaped: boolean;
  repairActive: boolean;
  flashlight: boolean;
  path: Array<{ x: number; z: number }>;
  repathTimer: number;
  fleeTarget: { x: number; z: number } | null;
  stuckTimer: number;
  lastX: number;
  lastZ: number;
}

interface KillerEntity {
  playerId: string; // 'ai' or human player id
  killerId: string;
  name: string;
  def: KillerDef;
  x: number;
  y: number;
  z: number;
  vy: number;
  rotY: number;
  onGround: boolean;
  stamina: number;
  sprinting: boolean;
  exhaustTimer: number;
  stunTimer: number;
  stunImmunityTimer: number;
  slowTimer: number;
  lungeTimer: number;
  lungeAng: number;
  lungeDmg: number;
  skillTimer: number;
  skill2Timer: number;
  skill3Timer: number;
  activeMoveFlash: number;
  rageTimer: number;
  unstoppableTimer: number;
  speedBoostTimer: number;
  bloodMeter: number;
  bloodHuntTimer: number;
  voidRushActive: boolean;
  voidRushElapsed: number;
  voidRushMax: number;
  voidRushHeld: boolean;
  ascensionTimer: number;
  pursuitCharging: boolean;
  pursuitChargeElapsed: number;
  pursuitChargeHeld: boolean;
  corruptSpikeRemaining: number;
  corruptSpikeTimer: number;
  corruptSpikeX: number;
  corruptSpikeZ: number;
  corruptSpikeAng: number;
  chasing: boolean;
  chaseSeeing: boolean;
  lostSightTimer: number;
  chaseTargetId: string | null;
  lastSeenX: number;
  lastSeenZ: number;
  wanderTarget: { x: number; z: number } | null;
  path: Array<{ x: number; z: number }>;
  repathTimer: number;
  stuckCheckTimer: number;
  lastCheckX: number;
  lastCheckZ: number;
  walkPhase: number;
  attackCd: number;
  animState: string;
  animTimer: number;
  flashlight: boolean;
}

interface ProjectileObj {
  kind: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rotY: number;
  roll: number;
  color: number[];
  coreColor?: number[];
  life: number;
  dmg: number;
  hitRadius: number;
  stunPlayer?: number;
  burn?: number;
  bleed?: number;
  slow?: number;
  halluc?: number;
  homing?: boolean;
  pullToKiller?: boolean;
  flapSeed?: number;
}

interface SurvivorBoltObj {
  x: number;
  y: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
  color: number[];
  stun: number;
  slow: number;
  fromTurretId?: number;
}

interface TrapObj {
  kind: 'wire' | 'mine';
  x: number;
  y: number;
  z: number;
  rotY: number;
  r: number;
}

interface CloneObj {
  x: number;
  y: number;
  z: number;
  rotY: number;
  life: number;
  walkPhase: number;
}

interface PizzaObj {
  x: number;
  y: number;
  z: number;
  pickupDelay: number;
}

interface MinionObj {
  kind: 'pizzaClone' | 'rotten';
  x: number;
  y: number;
  z: number;
  rotY: number;
  life: number;
  dmg: number;
  speed: number;
  walkPhase: number;
  hitCd: number;
}

interface HazardObj {
  kind: 'spike' | 'footprint' | 'cataclysm' | 'bloodorb';
  x: number;
  y: number;
  z: number;
  r: number;
  life: number;
  tickCd: number;
}

interface MatchEvent {
  kind: 'sfx' | 'particles' | 'slashArc';
  payload: Record<string, unknown>;
}

interface PlayerSlot {
  id: string;
  token: string;
  nickname: string;
  ws: WebSocket | null;
  httpSessionId: string | null;
  connected: boolean;
  ready: boolean;
  survivorRole: string;
  killerRole: string;
  spectating: boolean;
  disconnectedAt: number;
}

interface HttpSession {
  id: string;
  queue: string[];
  lastSeenAt: number;
}

type IncomingChannel =
  | { kind: 'ws'; ws: WebSocket }
  | { kind: 'http'; session: HttpSession };

interface MatchRuntime {
  mapId: string;
  world: MapPhysicsWorld;
  killer: KillerEntity;
  survivors: SurvivorEntity[];
  projectiles: ProjectileObj[];
  survivorBolts: SurvivorBoltObj[];
  traps: TrapObj[];
  clones: CloneObj[];
  pizzas: PizzaObj[];
  killerMinions: MinionObj[];
  killerHazards: HazardObj[];
  pendingEvents: MatchEvent[];
  fixedCount: number;
  gatesUnlocked: boolean;
  runTime: number;
  nextWallId: number;
  nextTurretId: number;
  endDelayTimer: number;
  lastSummary: {
    winner: 'survivors' | 'killer' | 'draw';
    title: string;
    subtitle: string;
    fixedCount: number;
    escapedCount: number;
    eliminatedCount: number;
    duration: number;
    killerName: string;
  } | null;
}

interface RoomState {
  code: string;
  hostId: string;
  phase: RoomPhase;
  settings: {
    mapId: string;
    fillBots: boolean;
    killerMode: KillerMode;
    assignedKillerId: string; // human player id or 'ai'
  };
  roundNumber: number;
  killerRotationCursor: number;
  lastKillerPlayerId: string;
  lastRandomMap: string;
  lastRandomKiller: string;
  players: PlayerSlot[];
  match: MatchRuntime | null;
  emptySince: number;
}

const MAX_ROOM_PLAYERS = 5;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const SURVIVOR_IDS = SURVIVOR_DEFS.map((s) => s.id);
const PLAYABLE_MAP_IDS = MAP_ORDER.slice(1);
const PLAYABLE_KILLER_IDS = KILLER_ORDER.slice(1);

function angleDiff(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function makeId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
}

function sanitizeNick(raw: unknown): string {
  const s = typeof raw === 'string' ? raw.replace(/[^\w\s-]/g, '').trim().slice(0, 16) : '';
  return s || `Player${Math.floor(100 + Math.random() * 900)}`;
}

function validSurvivorRole(r: unknown): string {
  return typeof r === 'string' && SURVIVOR_MAP[r] ? r : 'noob';
}

function validKillerRole(r: unknown): string {
  return typeof r === 'string' && (r === 'random' || KILLERS[r]) ? r : 'random';
}

function pickRandomAvoid(pool: string[], lastVal: string): string {
  const filtered = pool.length > 1 ? pool.filter((x) => x !== lastVal) : pool;
  return filtered[Math.floor(Math.random() * filtered.length)] || pool[0];
}

export function attachMultiplayerServer(httpServer: HttpServer) {
  const rooms = new Map<string, RoomState>();
  const socketToSession = new Map<WebSocket, { roomCode: string; playerId: string }>();
  const httpSessions = new Map<string, HttpSession>();
  const httpToRoom = new Map<string, { roomCode: string; playerId: string }>();

  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  function generateRoomCode(): string {
    for (let t = 0; t < 40; t++) {
      let c = '';
      for (let i = 0; i < 4; i++) {
        c += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
      }
      if (!rooms.has(c)) return c;
    }
    return `R${Math.floor(100 + Math.random() * 899)}`;
  }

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

  function sendChannelRaw(ch: IncomingChannel, data: unknown) {
    const raw = JSON.stringify(data);
    if (ch.kind === 'ws') {
      if (ch.ws.readyState === WebSocket.OPEN) ch.ws.send(raw);
    } else {
      queueHttpRaw(ch.session, raw, false);
    }
  }

  function sendSlotRaw(slot: PlayerSlot, raw: string, isSnapshot: boolean) {
    if (slot.ws && slot.ws.readyState === WebSocket.OPEN) {
      slot.ws.send(raw);
    } else if (slot.httpSessionId) {
      const hs = httpSessions.get(slot.httpSessionId);
      if (hs) queueHttpRaw(hs, raw, isSnapshot);
    }
  }

  function broadcastRoom(room: RoomState, data: unknown) {
    const raw = JSON.stringify(data);
    const isSnap = typeof data === 'object' && data !== null && (data as { type?: string }).type === 'snapshot';
    for (const p of room.players) {
      sendSlotRaw(p, raw, isSnap);
    }
  }

  function serializeLobby(room: RoomState) {
    return {
      type: 'room_state',
      code: room.code,
      hostId: room.hostId,
      phase: room.phase,
      roundNumber: room.roundNumber,
      settings: room.settings,
      lastSummary: room.match?.lastSummary || null,
      players: room.players.map((p) => ({
        id: p.id,
        nickname: p.nickname,
        connected: p.connected,
        ready: p.ready,
        survivorRole: p.survivorRole,
        killerRole: p.killerRole,
        spectating: p.spectating,
      })),
    };
  }

  function addEvent(match: MatchRuntime, kind: MatchEvent['kind'], payload: Record<string, unknown>) {
    if (match.pendingEvents.length < 48) {
      match.pendingEvents.push({ kind, payload });
    }
  }

  function spawnParticles(
    match: MatchRuntime,
    x: number,
    y: number,
    z: number,
    spread: number,
    vyBase: number,
    color: number[],
    size: number,
    count: number
  ) {
    addEvent(match, 'particles', { x, y, z, spread, vyBase, color, size, count });
  }

  function createSurvivorEntity(
    id: string,
    isBot: boolean,
    name: string,
    roleId: string,
    world: MapPhysicsWorld,
    offsetIdx: number
  ): SurvivorEntity {
    const rDef = SURVIVOR_MAP[roleId] || SURVIVOR_DEFS[0];
    const offsets: Array<[number, number]> = [
      [0, 0],
      [-2.6, 1.8],
      [2.6, 1.8],
      [0, 3.6],
      [0, -2.4],
    ];
    const off = offsets[offsetIdx % offsets.length];
    const sp = world.resolveCircleCollisions(
      world.activeMapDef.playerSpawn[0] + off[0],
      world.activeMapDef.playerSpawn[1] + off[1],
      0.55,
      0
    );
    const maxHp = roleId === 'chance' ? 85 + Math.floor(Math.random() * 36) : rDef.maxHp;
    return {
      id,
      isBot,
      name,
      role: roleId,
      x: sp.x,
      y: world.getFloorY(sp.x, sp.z, 0),
      z: sp.z,
      vy: 0,
      rotY: Math.PI,
      crouching: false,
      hp: maxHp,
      maxHp,
      stamina: 100,
      invuln: 0,
      hitBoost: 0,
      dashTimer: 0,
      slateskinTimer: 0,
      shieldTimer: 0,
      invisTimer: 0,
      stealthTimer: 0,
      sk8Timer: 0,
      sk8BounceCd: 0,
      sk8BounceTimer: 0,
      sk8BounceVx: 0,
      sk8BounceVz: 0,
      sk8BounceCount: 0,
      chargeTimer: 0,
      chargeAng: 0,
      chanceCharges: 0,
      weaknessStacks: 0,
      slowTimer: 0,
      entangleStunTimer: 0,
      bleedTimer: 0,
      burnTimer: 0,
      helplessTimer: 0,
      hallucination: 0,
      revealTimer: 0,
      dotTick: 0,
      warpTimer: 0,
      pulseTimer: 0,
      oblation: 0,
      secondLifeUsed: false,
      skillCd: isBot ? 3.5 + offsetIdx * 2.0 : 0,
      skill2Cd: isBot ? 5.5 + offsetIdx * 2.5 : 0,
      walkPhase: 0,
      alive: true,
      escaped: false,
      repairActive: false,
      flashlight: true,
      path: [],
      repathTimer: 0,
      fleeTarget: null,
      stuckTimer: 0,
      lastX: sp.x,
      lastZ: sp.z,
    };
  }

  function startMatch(room: RoomState) {
    const connectedPlayers = room.players.filter((p) => p.connected);
    if (connectedPlayers.length === 0) return;

    for (const p of room.players) {
      p.spectating = !p.connected;
    }

    let killerPlayer: PlayerSlot | null = null;
    if (room.settings.killerMode === 'host_always') {
      killerPlayer = connectedPlayers.find((p) => p.id === room.hostId) || connectedPlayers[0];
    } else if (room.settings.killerMode === 'host_picks') {
      if (room.settings.assignedKillerId === 'ai') {
        killerPlayer = null;
      } else {
        killerPlayer =
          connectedPlayers.find((p) => p.id === room.settings.assignedKillerId) ||
          connectedPlayers.find((p) => p.id === room.hostId) ||
          connectedPlayers[0];
      }
    } else {
      // random_rotation across connected players
      if (connectedPlayers.length === 1 && room.settings.assignedKillerId === 'ai') {
        killerPlayer = null;
      } else {
        const candidates =
          connectedPlayers.length > 1
            ? connectedPlayers.filter((p) => p.id !== room.lastKillerPlayerId)
            : connectedPlayers;
        killerPlayer = candidates[Math.floor(Math.random() * candidates.length)] || connectedPlayers[0];
      }
    }

    if (killerPlayer) {
      room.lastKillerPlayerId = killerPlayer.id;
    }

    const resolvedMapId =
      room.settings.mapId === 'random' || !MAP_DEFS[room.settings.mapId]
        ? pickRandomAvoid(PLAYABLE_MAP_IDS, room.lastRandomMap)
        : room.settings.mapId;
    room.lastRandomMap = resolvedMapId;

    const killerPickRaw = killerPlayer ? killerPlayer.killerRole : 'random';
    const resolvedKillerId =
      killerPickRaw === 'random' || !KILLERS[killerPickRaw]
        ? pickRandomAvoid(PLAYABLE_KILLER_IDS, room.lastRandomKiller)
        : killerPickRaw;
    room.lastRandomKiller = resolvedKillerId;
    const kDef = KILLERS[resolvedKillerId] || KILLERS.slasher;

    const world = createMapWorld(resolvedMapId);
    const humanSurvivors = connectedPlayers.filter((p) => !killerPlayer || p.id !== killerPlayer.id);
    const survivors: SurvivorEntity[] = [];

    humanSurvivors.forEach((p, idx) => {
      survivors.push(createSurvivorEntity(p.id, false, p.nickname, p.survivorRole, world, idx));
    });

    if (room.settings.fillBots) {
      const botTarget = Math.max(0, 4 - humanSurvivors.length);
      const usedRoles = new Set(humanSurvivors.map((s) => s.survivorRole));
      const pool = SURVIVOR_IDS.filter((id) => !usedRoles.has(id));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = pool[i];
        pool[i] = pool[j];
        pool[j] = t;
      }
      const purePool = ['noob', 'medic', 'n7', 'veeronica'];
      const botRoles: string[] = [];
      for (let b = 0; b < botTarget; b++) {
        botRoles.push(pool[b % pool.length] || SURVIVOR_IDS[b % SURVIVOR_IDS.length]);
      }
      if (botTarget >= 2 || (botTarget === 1 && humanSurvivors.length <= 1)) {
        const hasPure = botRoles.some((r) => purePool.includes(r));
        if (!hasPure && botRoles.length > 0) {
          botRoles[0] = purePool[Math.floor(Math.random() * purePool.length)];
        }
      }
      botRoles.forEach((br, bi) => {
        const sDef = SURVIVOR_MAP[br] || SURVIVOR_DEFS[0];
        survivors.push(
          createSurvivorEntity(
            `bot_${bi + 1}`,
            true,
            `${sDef.name} [Bot]`,
            br,
            world,
            humanSurvivors.length + bi
          )
        );
      });
    }

    const kx = world.activeMapDef.killerSpawn[0];
    const kz = world.activeMapDef.killerSpawn[1];
    const isAiKiller = !killerPlayer;
    const killer: KillerEntity = {
      playerId: killerPlayer ? killerPlayer.id : 'ai',
      killerId: resolvedKillerId,
      name: killerPlayer ? `${killerPlayer.nickname} (${kDef.name})` : `${kDef.name} [AI]`,
      def: kDef,
      x: kx,
      y: world.getFloorY(kx, kz, 0),
      z: kz,
      vy: 0,
      rotY: 0,
      onGround: true,
      stamina: 100,
      sprinting: false,
      exhaustTimer: 0,
      stunTimer: 0,
      stunImmunityTimer: 0,
      slowTimer: 0,
      lungeTimer: 0,
      lungeAng: 0,
      lungeDmg: kDef.dmg,
      skillTimer: isAiKiller ? 4.5 : 0,
      skill2Timer: isAiKiller ? 7.0 : 0,
      skill3Timer: isAiKiller ? 9.0 : 0,
      activeMoveFlash: 0,
      rageTimer: 0,
      unstoppableTimer: 0,
      speedBoostTimer: 0,
      bloodMeter: 0,
      bloodHuntTimer: 0,
      voidRushActive: false,
      voidRushElapsed: 0,
      voidRushMax: 5.0,
      voidRushHeld: false,
      ascensionTimer: 0,
      pursuitCharging: false,
      pursuitChargeElapsed: 0,
      pursuitChargeHeld: false,
      corruptSpikeRemaining: 0,
      corruptSpikeTimer: 0,
      corruptSpikeX: kx,
      corruptSpikeZ: kz,
      corruptSpikeAng: 0,
      chasing: false,
      chaseSeeing: false,
      lostSightTimer: 0,
      chaseTargetId: null,
      lastSeenX: kx,
      lastSeenZ: kz,
      wanderTarget: null,
      path: [],
      repathTimer: 0,
      stuckCheckTimer: 0,
      lastCheckX: kx,
      lastCheckZ: kz,
      walkPhase: 0,
      attackCd: 0,
      animState: 'NONE',
      animTimer: 0,
      flashlight: true,
    };

    room.roundNumber += 1;
    room.phase = 'playing';
    room.match = {
      mapId: resolvedMapId,
      world,
      killer,
      survivors,
      projectiles: [],
      survivorBolts: [],
      traps: [],
      clones: [],
      pizzas: [],
      killerMinions: [],
      killerHazards: [],
      pendingEvents: [],
      fixedCount: 0,
      gatesUnlocked: false,
      runTime: 0,
      nextWallId: 1,
      nextTurretId: 1,
      endDelayTimer: 0,
      lastSummary: null,
    };

    broadcastRoom(room, {
      type: 'match_start',
      roundNumber: room.roundNumber,
      mapId: resolvedMapId,
      killerPlayerId: killer.playerId,
      killerId: resolvedKillerId,
      survivors: survivors.map((s) => ({ id: s.id, isBot: s.isBot, name: s.name, role: s.role })),
    });
  }

  function applyKillerStun(match: MatchRuntime, dur: number, bypassImmunity: boolean): boolean {
    const k = match.killer;
    if (!bypassImmunity) {
      if (k.rageTimer > 0 || k.unstoppableTimer > 0) return false;
      if (k.stunTimer > 0 || k.stunImmunityTimer > 0) return false;
    }
    k.stunTimer = Math.max(k.stunTimer, dur);
    k.sprinting = false;
    k.animState = 'NONE';
    k.animTimer = 0;
    k.lungeTimer = 0;
    k.voidRushActive = false;
    k.voidRushHeld = false;
    k.pursuitCharging = false;
    k.pursuitChargeHeld = false;
    k.ascensionTimer = 0;
    return true;
  }

  function damageSurvivor(match: MatchRuntime, tgt: SurvivorEntity, amount: number, byKillerHit: boolean) {
    if (!tgt.alive || tgt.escaped) return;
    if (byKillerHit && tgt.invuln > 0) return;
    let dmg = amount;
    if (tgt.shieldTimer > 0) dmg *= 0.28;
    if (tgt.slateskinTimer > 0) dmg *= 0.30;
    if (tgt.weaknessStacks > 0) dmg *= 1 + Math.min(3, tgt.weaknessStacks) * 0.22;
    tgt.hp = Math.max(0, tgt.hp - Math.round(dmg));
    if (byKillerHit) {
      tgt.invuln = 1.45;
      tgt.hitBoost = 1.5;
      addEvent(match, 'sfx', { sound: 'hit' });
      spawnParticles(match, tgt.x, tgt.y + 1.2, tgt.z, 5.0, 2.0, [0.95, 0.14, 0.14], 0.22, 10);
    }
    if (tgt.hp <= 0) {
      if (tgt.role === 'twotime' && tgt.oblation >= 100 && !tgt.secondLifeUsed) {
        tgt.secondLifeUsed = true;
        tgt.oblation = 0;
        tgt.hp = Math.round(tgt.maxHp * 0.55);
        tgt.invuln = 2.6;
        tgt.hitBoost = 2.0;
        addEvent(match, 'sfx', { sound: 'genDone' });
        spawnParticles(match, tgt.x, tgt.y + 1.2, tgt.z, 6.0, 3.0, [0.75, 0.35, 1.0], 0.25, 14);
        return;
      }
      tgt.alive = false;
      tgt.repairActive = false;
      if (match.killer.killerId === 'guest666') {
        match.killer.bloodMeter = Math.min(100, match.killer.bloodMeter + 40);
        match.killerHazards.push({
          kind: 'bloodorb',
          x: tgt.x,
          y: tgt.y,
          z: tgt.z,
          r: 1.8,
          life: 24,
          tickCd: 0,
        });
      }
    }
  }

  function applyKillerMeleeEffects(match: MatchRuntime, tgt: SurvivorEntity, baseDmg?: number) {
    const k = match.killer;
    let dmgAmt = baseDmg || k.def.dmg;
    if (k.killerId === 'slasher' && k.rageTimer > 0) dmgAmt += 6;
    if (k.killerId === 'noli' && tgt.hallucination > 0) {
      dmgAmt += 10;
      tgt.hallucination = 0;
    }
    damageSurvivor(match, tgt, dmgAmt, true);
    if (k.killerId === 'slasher' || k.killerId === 'nosferatu') {
      tgt.bleedTimer = Math.max(tgt.bleedTimer, 3.8);
    }
    if (k.killerId === 'johndoe' || k.killerId === '1x1x1x1') {
      tgt.burnTimer = Math.max(tgt.burnTimer, 3.5);
    }
    if (k.killerId === 'guest666') {
      k.bloodMeter = Math.min(100, k.bloodMeter + 26);
      if (match.killerHazards.length < 18) {
        match.killerHazards.push({
          kind: 'bloodorb',
          x: tgt.x + (Math.random() - 0.5) * 2.2,
          y: tgt.y,
          z: tgt.z + (Math.random() - 0.5) * 2.2,
          r: 1.7,
          life: 18,
          tickCd: 0,
        });
      }
    }
  }

  function handleSurvivorAction(match: MatchRuntime, s: SurvivorEntity, action: string, aimAng?: number) {
    if (!s.alive || s.escaped || s.helplessTimer > 0) return;
    const k = match.killer;
    const w = match.world;
    const rot = typeof aimAng === 'number' && Number.isFinite(aimAng) ? aimAng : s.rotY;

    if (action === 'skill1') {
      if (s.skillCd > 0) return;
      if (s.role === 'noob') {
        s.skillCd = 14;
        s.dashTimer = 2.4;
        s.stamina = Math.min(100, s.stamina + 35);
      } else if (s.role === 'guest') {
        s.skillCd = 18;
        s.rotY = rot;
        if (Math.hypot(s.x - k.x, s.z - k.z) < 4.4 && Math.abs(s.y - k.y) < 2.4) {
          if (applyKillerStun(match, 2.0, false)) {
            const kPush = w.resolveCircleCollisions(k.x + Math.sin(rot) * 1.4, k.z + Math.cos(rot) * 1.4, 0.65, k.y);
            k.x = kPush.x;
            k.z = kPush.z;
          }
          addEvent(match, 'sfx', { sound: 'genDone' });
          spawnParticles(match, k.x, k.y + 1.4, k.z, 5, 2.5, [0.45, 0.72, 1.0], 0.22, 10);
        }
      } else if (s.role === 'medic') {
        s.skillCd = 16;
        const drop = w.resolveCircleCollisions(s.x + Math.sin(rot) * 1.1, s.z + Math.cos(rot) * 1.1, 0.35, s.y);
        if (match.pizzas.length >= 4) match.pizzas.shift();
        match.pizzas.push({ x: drop.x, y: w.getFloorY(drop.x, drop.z, s.y), z: drop.z, pickupDelay: 0.4 });
      } else if (s.role === 'builder') {
        s.skillCd = 18;
        const wObj = w.placeBuilderWall(s.x, s.z, rot, s.y, match.nextWallId++);
        spawnParticles(match, wObj.x, wObj.y + 0.9, wObj.z, 3, 2, [0.95, 0.72, 0.16], 0.18, 10);
        addEvent(match, 'sfx', { sound: 'genDone' });
      } else if (s.role === 'shedletsky') {
        s.skillCd = 16;
        s.rotY = rot;
        addEvent(match, 'slashArc', {
          x: s.x + Math.sin(rot) * 1.2,
          y: s.y + 1.3,
          z: s.z + Math.cos(rot) * 1.2,
          rotY: rot,
          roll: 0.4,
          color: [1.0, 0.85, 0.22],
          scale: 1.15,
        });
        addEvent(match, 'sfx', { sound: 'slash' });
        if (Math.hypot(s.x - k.x, s.z - k.z) < 4.7 && Math.abs(s.y - k.y) < 2.4) {
          applyKillerStun(match, 3.0, false);
          addEvent(match, 'sfx', { sound: 'genDone' });
          spawnParticles(match, k.x, k.y + 1.4, k.z, 5, 2.5, [1.0, 0.86, 0.22], 0.22, 10);
        }
      } else if (s.role === 'twotime') {
        s.skillCd = 14;
        s.rotY = rot;
        addEvent(match, 'slashArc', {
          x: s.x + Math.sin(rot) * 1.1,
          y: s.y + 1.15,
          z: s.z + Math.cos(rot) * 1.1,
          rotY: rot,
          roll: -0.45,
          color: [0.72, 0.35, 1.0],
          scale: 1.0,
        });
        addEvent(match, 'sfx', { sound: 'slash' });
        if (Math.hypot(s.x - k.x, s.z - k.z) < 4.3 && Math.abs(s.y - k.y) < 2.4) {
          applyKillerStun(match, 2.4, false);
          s.oblation = Math.min(100, s.oblation + 50);
          addEvent(match, 'sfx', { sound: 'genDone' });
          spawnParticles(match, k.x, k.y + 1.3, k.z, 5, 2.5, [0.72, 0.35, 1.0], 0.22, 10);
        }
      } else if (s.role === 'chance') {
        s.skillCd = 8;
        if (Math.random() < 0.56) s.chanceCharges = Math.min(3, s.chanceCharges + 1);
        else s.weaknessStacks = Math.min(3, s.weaknessStacks + 1);
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'n7') {
        s.skillCd = 18;
        s.invisTimer = 3.2;
        match.clones.push({ x: s.x, y: s.y, z: s.z, rotY: s.rotY, life: 6.5, walkPhase: 0 });
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'dusekkar') {
        s.skillCd = 18;
        s.shieldTimer = 4.0;
        for (const ally of match.survivors) {
          if (ally.alive && !ally.escaped && Math.hypot(ally.x - s.x, ally.z - s.z) < 16) {
            ally.shieldTimer = Math.max(ally.shieldTimer, 4.0);
          }
        }
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'taph') {
        s.skillCd = 14;
        const pos = w.resolveCircleCollisions(s.x + Math.sin(rot) * 1.4, s.z + Math.cos(rot) * 1.4, 0.35, s.y);
        if (match.traps.length >= 4) match.traps.shift();
        match.traps.push({ kind: 'wire', x: pos.x, y: w.getFloorY(pos.x, pos.z, s.y), z: pos.z, rotY: rot, r: 2.3 });
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'veeronica') {
        s.skillCd = 14;
        s.sk8Timer = 2.8;
        s.sk8BounceCd = 0;
        s.sk8BounceTimer = 0;
        s.sk8BounceVx = 0;
        s.sk8BounceVz = 0;
        s.sk8BounceCount = 0;
        s.stamina = Math.min(100, s.stamina + 25);
        spawnParticles(match, s.x, s.y + 0.3, s.z, 4, 1.8, [1.0, 0.28, 0.72], 0.18, 10);
        addEvent(match, 'sfx', { sound: 'skill' });
      }
    } else if (action === 'skill2') {
      if (s.skill2Cd > 0) return;
      if (s.role === 'noob') {
        s.skill2Cd = 20;
        s.slateskinTimer = 4.0;
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'guest') {
        s.skill2Cd = 16;
        s.chargeTimer = 0.55;
        s.chargeAng = rot;
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'medic') {
        s.skill2Cd = 16;
        s.dashTimer = 2.2;
        s.stamina = Math.min(100, s.stamina + 25);
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'builder') {
        s.skill2Cd = 22;
        const tp = w.resolveCircleCollisions(s.x + Math.sin(rot) * 1.8, s.z + Math.cos(rot) * 1.8, 0.65, s.y);
        if (w.builderTurrets.length >= 2) w.builderTurrets.shift();
        w.builderTurrets.push({
          id: match.nextTurretId++,
          x: tp.x,
          y: w.getFloorY(tp.x, tp.z, s.y),
          z: tp.z,
          rotY: rot,
          radius: 10.5,
          hp: 2,
          maxHp: 2,
          hitFlash: 0,
          fireCd: 0.4,
          activeGlow: 0,
        });
        addEvent(match, 'sfx', { sound: 'genDone' });
      } else if (s.role === 'shedletsky') {
        s.skill2Cd = 20;
        s.hp = Math.min(s.maxHp, s.hp + 35);
        spawnParticles(match, s.x, s.y + 1.2, s.z, 3.5, 2, [0.22, 0.95, 0.48], 0.18, 8);
        addEvent(match, 'sfx', { sound: 'genDone' });
      } else if (s.role === 'twotime') {
        s.skill2Cd = 17;
        s.stealthTimer = 4.5;
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'chance') {
        s.skill2Cd = 18;
        const hadCh = s.chanceCharges > 0;
        if (hadCh) s.chanceCharges--;
        if (Math.random() < 0.14 && !hadCh) {
          damageSurvivor(match, s, 12, false);
          spawnParticles(match, s.x, s.y + 1.3, s.z, 4, 2, [1.0, 0.3, 0.1], 0.2, 8);
        } else {
          match.survivorBolts.push({
            x: s.x + Math.sin(rot) * 0.9,
            y: s.y + 1.35,
            z: s.z + Math.cos(rot) * 0.9,
            vx: Math.sin(rot) * 26,
            vz: Math.cos(rot) * 26,
            life: 0.95,
            color: [1.0, 0.86, 0.24],
            stun: hadCh ? 3.2 : 2.3,
            slow: 1.5,
          });
          addEvent(match, 'sfx', { sound: 'slash' });
        }
      } else if (s.role === 'n7') {
        s.skill2Cd = 24;
        s.warpTimer = 3.0;
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'dusekkar') {
        s.skill2Cd = 15;
        match.survivorBolts.push({
          x: s.x + Math.sin(rot) * 0.9,
          y: s.y + 1.35,
          z: s.z + Math.cos(rot) * 0.9,
          vx: Math.sin(rot) * 25,
          vz: Math.cos(rot) * 25,
          life: 1.0,
          color: [0.32, 0.85, 1.0],
          stun: 0,
          slow: 2.5,
        });
        addEvent(match, 'sfx', { sound: 'proj' });
      } else if (s.role === 'taph') {
        s.skill2Cd = 20;
        const mp = w.resolveCircleCollisions(s.x + Math.sin(rot) * 1.4, s.z + Math.cos(rot) * 1.4, 0.35, s.y);
        if (match.traps.length >= 4) match.traps.shift();
        match.traps.push({ kind: 'mine', x: mp.x, y: w.getFloorY(mp.x, mp.z, s.y), z: mp.z, rotY: rot, r: 3.1 });
        addEvent(match, 'sfx', { sound: 'skill' });
      } else if (s.role === 'veeronica') {
        s.skill2Cd = 16;
        s.dashTimer = 1.6;
        w.smokeClouds.push({ x: s.x, y: s.y + 1.2, z: s.z, r: 3.4, life: 5.5 });
        addEvent(match, 'sfx', { sound: 'skill' });
      }
    }
  }

  function damageBuilderWall(match: MatchRuntime, wallId: number, amt: number) {
    const walls = match.world.builderWalls;
    const idx = walls.findIndex((w) => w.id === wallId);
    if (idx === -1) return;
    const wObj = walls[idx];
    wObj.hp -= amt;
    wObj.hitFlash = 0.25;
    addEvent(match, 'sfx', { sound: 'hit' });
    spawnParticles(match, wObj.x, wObj.y + 0.9, wObj.z, 4, 2.5, [0.96, 0.68, 0.16], 0.2, 8);
    if (wObj.hp <= 0) {
      walls.splice(idx, 1);
      match.world.rebuildWallNavGrid();
    }
  }

  function damageBuilderTurret(match: MatchRuntime, turretId: number, amt: number) {
    const turrets = match.world.builderTurrets;
    const idx = turrets.findIndex((t) => t.id === turretId);
    if (idx === -1) return;
    const tObj = turrets[idx];
    tObj.hp -= amt;
    tObj.hitFlash = 0.25;
    addEvent(match, 'sfx', { sound: 'hit' });
    spawnParticles(match, tObj.x, tObj.y + 0.8, tObj.z, 4, 2.5, [1.0, 0.48, 0.14], 0.22, 8);
    if (tObj.hp <= 0) {
      turrets.splice(idx, 1);
    }
  }

  function performKillerMelee(match: MatchRuntime, aimAng?: number) {
    const k = match.killer;
    if (k.ascensionTimer > 0) {
      k.ascensionTimer = 0.01;
      return;
    }
    if (k.stunTimer > 0 || k.attackCd > 0 || k.lungeTimer > 0 || k.voidRushActive || k.pursuitCharging) return;
    const ang = typeof aimAng === 'number' && Number.isFinite(aimAng) ? aimAng : k.rotY;
    k.rotY = ang;
    k.animState = 'MELEE_SLASH';
    k.animTimer = 0.36;
    k.attackCd = k.bloodHuntTimer > 0 ? 0.95 : 1.3;
    if (k.killerId === 'slasher' && k.rageTimer > 0) {
      const step = match.world.resolveCircleCollisions(k.x + Math.sin(ang) * 0.95, k.z + Math.cos(ang) * 0.95, 0.65, k.y);
      k.x = step.x;
      k.z = step.z;
    }
    addEvent(match, 'sfx', { sound: 'slash' });
    addEvent(match, 'slashArc', {
      x: k.x + Math.sin(ang) * 1.15,
      y: k.y + 1.35,
      z: k.z + Math.cos(ang) * 1.15,
      rotY: ang,
      roll: 0.45,
      color: k.def.visor,
      scale: 1.15,
    });

    for (const wObj of match.world.builderWalls) {
      const cx = Math.max(wObj.x0, Math.min(k.x, wObj.x1));
      const cz = Math.max(wObj.z0, Math.min(k.z, wObj.z1));
      if (Math.hypot(k.x - cx, k.z - cz) < 2.25) {
        damageBuilderWall(match, wObj.id, 1);
        return;
      }
    }
    for (const tObj of match.world.builderTurrets) {
      if (Math.hypot(k.x - tObj.x, k.z - tObj.z) < 2.1) {
        damageBuilderTurret(match, tObj.id, 1);
        return;
      }
    }
    for (let ci = match.clones.length - 1; ci >= 0; ci--) {
      const cl = match.clones[ci];
      if (Math.hypot(cl.x - k.x, cl.z - k.z) < 2.2 && Math.abs(cl.y - k.y) < 2.4) {
        addEvent(match, 'sfx', { sound: 'hit' });
        spawnParticles(match, cl.x, cl.y + 1.2, cl.z, 5, 2, [0.35, 0.9, 1.0], 0.2, 10);
        match.clones.splice(ci, 1);
        return;
      }
    }

    const kFx = Math.sin(ang);
    const kFz = Math.cos(ang);
    for (const s of match.survivors) {
      if (!s.alive || s.escaped) continue;
      const dx = s.x - k.x;
      const dz = s.z - k.z;
      const d = Math.hypot(dx, dz);
      if (d < 3.05 && Math.abs(s.y - k.y) < 2.35 && ((dx / (d || 1)) * kFx + (dz / (d || 1)) * kFz > -0.15 || d < 1.35)) {
        applyKillerMeleeEffects(match, s, k.def.dmg);
        return;
      }
    }
  }

  function handleKillerAction(match: MatchRuntime, action: string, aimAng?: number) {
    const k = match.killer;
    const ang = typeof aimAng === 'number' && Number.isFinite(aimAng) ? aimAng : k.rotY;
    if (action === 'melee') {
      performKillerMelee(match, ang);
      return;
    }
    if (action === 'skill2_release') {
      if (k.killerId === 'noli' && k.voidRushActive) k.voidRushHeld = false;
      if (k.killerId === 'guest666' && k.pursuitCharging) k.pursuitChargeHeld = false;
      return;
    }
    if (k.stunTimer > 0 || k.lungeTimer > 0) return;

    if (action === 'skill1') {
      if (k.skillTimer > 0 || k.voidRushActive || k.pursuitCharging || k.ascensionTimer > 0) return;
      k.skillTimer = k.def.skillCd;
      k.rotY = ang;
      k.animState = 'SKILL_CAST';
      k.animTimer = 0.45;
      k.activeMoveFlash = 0.55;
      addEvent(match, 'sfx', { sound: 'proj' });

      if (k.killerId === 'slasher') {
        k.lungeTimer = 0.24;
        k.lungeAng = ang;
        k.lungeDmg = 20;
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 3.6 && Math.abs(s.y - k.y) < 2.2) {
            s.helplessTimer = Math.max(s.helplessTimer, 4.0);
            damageSurvivor(match, s, 20, true);
          }
        }
      } else if (k.killerId === 'rascal') {
        match.projectiles.push({
          kind: 'brick',
          x: k.x + Math.sin(ang) * 1.1,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 1.1,
          vx: Math.sin(ang) * 18,
          vy: 0,
          vz: Math.cos(ang) * 18,
          rotY: ang,
          roll: 0,
          color: [1.0, 0.25, 0.2],
          life: 1.8,
          dmg: 16,
          hitRadius: 1.05,
          slow: 3.5,
        });
      } else if (k.killerId === 'johndoe') {
        k.corruptSpikeRemaining = 11;
        k.corruptSpikeTimer = 0.05;
        k.corruptSpikeX = k.x + Math.sin(ang) * 1.6;
        k.corruptSpikeZ = k.z + Math.cos(ang) * 1.6;
        k.corruptSpikeAng = ang;
      } else if (k.killerId === '1x1x1x1') {
        for (let d = -1; d <= 1; d += 2) {
          const sa = ang + d * 0.09;
          match.projectiles.push({
            kind: 'slashLine',
            x: k.x + Math.sin(sa) * 1.1,
            y: k.y + 1.28,
            z: k.z + Math.cos(sa) * 1.1,
            vx: Math.sin(sa) * 17.5,
            vy: 0,
            vz: Math.cos(sa) * 17.5,
            rotY: sa,
            roll: d * 0.35,
            color: [0.16, 1.0, 0.32],
            coreColor: [0.9, 1.0, 0.92],
            life: 1.65,
            dmg: 22,
            hitRadius: 1.15,
            burn: 4.0,
          });
        }
      } else if (k.killerId === 'noli') {
        let bestDist = 1e9;
        let tgtGen = match.world.generators[0];
        for (const g of match.world.generators) {
          const gd = Math.hypot(g.x - k.x, g.z - k.z);
          if (!g.done && gd < bestDist) {
            bestDist = gd;
            tgtGen = g;
          }
        }
        if (tgtGen) {
          for (const s of match.survivors) {
            if (s.alive && !s.escaped && Math.hypot(s.x - tgtGen.x, s.z - tgtGen.z) < 16) {
              s.revealTimer = Math.max(s.revealTimer, 5.5);
              s.hallucination = Math.min(1, s.hallucination + 0.65);
            }
          }
          spawnParticles(match, tgtGen.x, 1.5, tgtGen.z, 6, 3, [0.78, 0.32, 1.0], 0.24, 12);
        }
      } else if (k.killerId === 'guest666') {
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 3.8);
        match.projectiles.push({
          kind: 'slashLine',
          x: k.x + Math.sin(ang) * 1.2,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 1.2,
          vx: Math.sin(ang) * 20,
          vy: 0,
          vz: Math.cos(ang) * 20,
          rotY: ang,
          roll: 0,
          color: [1.0, 0.16, 0.2],
          coreColor: [1.0, 0.72, 0.72],
          life: 1.35,
          dmg: 14,
          hitRadius: 1.2,
          bleed: 4.0,
        });
      } else if (k.killerId === 'nosferatu') {
        for (let b = -1; b <= 1; b++) {
          const ba = ang + b * 0.22;
          match.projectiles.push({
            kind: 'bloodBat',
            x: k.x + Math.sin(ba) * 1.15,
            y: k.y + 1.45,
            z: k.z + Math.cos(ba) * 1.15,
            vx: Math.sin(ba) * 16.5,
            vy: 0,
            vz: Math.cos(ba) * 16.5,
            rotY: ba,
            roll: b * 0.25,
            color: [0.95, 0.12, 0.30],
            coreColor: [1.0, 0.78, 0.85],
            life: 2.35,
            dmg: 16,
            hitRadius: 1.15,
            bleed: 3.5,
            homing: true,
            flapSeed: b * 1.9,
          });
        }
      }
    } else if (action === 'skill2') {
      if (k.killerId === 'nosferatu' && k.ascensionTimer > 0) {
        k.ascensionTimer = 0.01;
        return;
      }
      if (k.killerId === 'noli' && k.voidRushActive) {
        k.voidRushHeld = true;
        return;
      }
      if (k.skill2Timer > 0 || k.voidRushActive || k.pursuitCharging) return;
      k.skill2Timer = k.def.skill2Cd;
      k.rotY = ang;
      k.activeMoveFlash = 0.55;
      addEvent(match, 'sfx', { sound: 'skill' });

      if (k.killerId === 'slasher') {
        k.animState = 'MELEE_SLASH';
        k.animTimer = 0.55;
        k.lungeTimer = 0.36;
        k.lungeAng = ang;
        k.lungeDmg = 34;
      } else if (k.killerId === 'rascal') {
        k.animState = 'LUNGE';
        k.animTimer = 0.85;
        k.lungeTimer = 0.72;
        k.lungeAng = ang;
        k.lungeDmg = 28;
      } else if (k.killerId === 'johndoe') {
        if (match.killerHazards.length >= 16) match.killerHazards.shift();
        match.killerHazards.push({
          kind: 'footprint',
          x: k.x + Math.sin(ang) * 1.5,
          y: k.y,
          z: k.z + Math.cos(ang) * 1.5,
          r: 2.6,
          life: 26,
          tickCd: 0,
        });
      } else if (k.killerId === '1x1x1x1') {
        match.projectiles.push({
          kind: 'nova',
          x: k.x + Math.sin(ang) * 1.1,
          y: k.y + 1.25,
          z: k.z + Math.cos(ang) * 1.1,
          vx: Math.sin(ang) * 18.5,
          vy: 0,
          vz: Math.cos(ang) * 18.5,
          rotY: ang,
          roll: 0,
          color: [0.2, 1.0, 0.38],
          life: 1.55,
          dmg: 14,
          hitRadius: 1.1,
          stunPlayer: 1.9,
        });
      } else if (k.killerId === 'noli') {
        k.voidRushActive = true;
        k.voidRushElapsed = 0;
        k.voidRushMax = 5.0;
        k.voidRushHeld = true;
      } else if (k.killerId === 'guest666') {
        k.pursuitCharging = true;
        k.pursuitChargeElapsed = 0;
        k.pursuitChargeHeld = true;
      } else if (k.killerId === 'nosferatu') {
        k.ascensionTimer = 2.6;
        k.y += 4.2;
      }
    } else if (action === 'skill3') {
      if (k.skill3Timer > 0 || k.voidRushActive || k.pursuitCharging || k.ascensionTimer > 0) return;
      k.skill3Timer = k.def.skill3Cd;
      k.rotY = ang;
      k.animState = 'SKILL_CAST';
      k.animTimer = 0.45;
      k.activeMoveFlash = 0.65;
      addEvent(match, 'sfx', { sound: 'skill' });

      if (k.killerId === 'slasher') {
        k.rageTimer = 6.5;
        k.unstoppableTimer = 6.5;
        k.stunTimer = 0;
      } else if (k.killerId === 'rascal') {
        for (let m = -1; m <= 1; m += 2) {
          const mp = match.world.resolveCircleCollisions(k.x + m * 2.0, k.z + 1.4, 0.45, k.y);
          match.killerMinions.push({
            kind: 'pizzaClone',
            x: mp.x,
            y: match.world.getFloorY(mp.x, mp.z, k.y),
            z: mp.z,
            rotY: ang,
            life: 14,
            dmg: 15,
            speed: 7.8,
            walkPhase: 0,
            hitCd: 0.4,
          });
        }
      } else if (k.killerId === 'johndoe') {
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) s.revealTimer = Math.max(s.revealTimer, 5.5);
        }
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 3.0);
      } else if (k.killerId === '1x1x1x1') {
        for (let r = 0; r < 3; r++) {
          const ra = ang + (r - 1) * 1.4;
          const rp = match.world.resolveCircleCollisions(k.x + Math.sin(ra) * 2.6, k.z + Math.cos(ra) * 2.6, 0.45, k.y);
          match.killerMinions.push({
            kind: 'rotten',
            x: rp.x,
            y: match.world.getFloorY(rp.x, rp.z, k.y),
            z: rp.z,
            rotY: ra,
            life: 16,
            dmg: 14,
            speed: 6.4,
            walkPhase: r,
            hitCd: 0.4,
          });
        }
      } else if (k.killerId === 'noli') {
        match.projectiles.push({
          kind: 'nova',
          x: k.x + Math.sin(ang) * 1.1,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 1.1,
          vx: Math.sin(ang) * 16.5,
          vy: 0,
          vz: Math.cos(ang) * 16.5,
          rotY: ang,
          roll: 0,
          color: [0.76, 0.30, 1.0],
          life: 1.8,
          dmg: 18,
          hitRadius: 1.5,
          halluc: 0.65,
        });
      } else if (k.killerId === 'guest666') {
        k.bloodHuntTimer = 9.0;
        k.bloodMeter = Math.max(0, k.bloodMeter - 35);
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 9.0);
      } else if (k.killerId === 'nosferatu') {
        match.projectiles.push({
          kind: 'bloodhook',
          x: k.x + Math.sin(ang) * 1.2,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 1.2,
          vx: Math.sin(ang) * 24,
          vy: 0,
          vz: Math.cos(ang) * 24,
          rotY: ang,
          roll: 0,
          color: [0.95, 0.14, 0.32],
          life: 1.1,
          dmg: 15,
          hitRadius: 1.15,
          pullToKiller: true,
        });
      }
    }
  }

  function tickMatch(room: RoomState, dt: number) {
    const match = room.match;
    if (!match) return;
    const w = match.world;
    const k = match.killer;

    if (room.phase === 'ended') {
      match.endDelayTimer -= dt;
      if (match.endDelayTimer <= 0) {
        room.phase = 'lobby';
        room.match = null;
        for (const p of room.players) {
          p.ready = false;
          p.spectating = false;
        }
        broadcastRoom(room, serializeLobby(room));
      }
      return;
    }

    match.runTime += dt;

    // Timers for killer
    if (k.stunTimer > 0) {
      k.stunTimer = Math.max(0, k.stunTimer - dt);
      if (k.stunTimer <= 0) {
        k.stunImmunityTimer = 3.0; // 3-second post-stun recovery immunity
      }
    } else if (k.stunImmunityTimer > 0) {
      k.stunImmunityTimer = Math.max(0, k.stunImmunityTimer - dt);
    }
    if (k.slowTimer > 0) k.slowTimer = Math.max(0, k.slowTimer - dt);
    if (k.lungeTimer > 0) k.lungeTimer = Math.max(0, k.lungeTimer - dt);
    if (k.activeMoveFlash > 0) k.activeMoveFlash = Math.max(0, k.activeMoveFlash - dt);
    if (k.attackCd > 0) k.attackCd = Math.max(0, k.attackCd - dt);
    if (k.rageTimer > 0) k.rageTimer = Math.max(0, k.rageTimer - dt);
    if (k.unstoppableTimer > 0) k.unstoppableTimer = Math.max(0, k.unstoppableTimer - dt);
    if (k.speedBoostTimer > 0) k.speedBoostTimer = Math.max(0, k.speedBoostTimer - dt);
    if (k.bloodHuntTimer > 0) k.bloodHuntTimer = Math.max(0, k.bloodHuntTimer - dt);
    if (k.skillTimer > 0) k.skillTimer = Math.max(0, k.skillTimer - dt);
    if (k.skill2Timer > 0) k.skill2Timer = Math.max(0, k.skill2Timer - dt);
    if (k.skill3Timer > 0) k.skill3Timer = Math.max(0, k.skill3Timer - dt);
    if (k.animTimer > 0) {
      k.animTimer = Math.max(0, k.animTimer - dt);
      if (k.animTimer <= 0) k.animState = 'NONE';
    }

    // John Doe Corrupt Spike Wave
    if (k.corruptSpikeRemaining > 0) {
      k.corruptSpikeTimer -= dt;
      if (k.corruptSpikeTimer <= 0) {
        k.corruptSpikeRemaining--;
        k.corruptSpikeTimer = 0.085;
        k.corruptSpikeX += Math.sin(k.corruptSpikeAng) * 2.2;
        k.corruptSpikeZ += Math.cos(k.corruptSpikeAng) * 2.2;
        const lim = w.activeLimit - 2;
        if (Math.abs(k.corruptSpikeX) < lim && Math.abs(k.corruptSpikeZ) < lim) {
          const sy = w.getFloorY(k.corruptSpikeX, k.corruptSpikeZ, 0);
          if (match.killerHazards.length >= 22) match.killerHazards.shift();
          match.killerHazards.push({
            kind: 'spike',
            x: k.corruptSpikeX,
            y: sy,
            z: k.corruptSpikeZ,
            r: 1.55,
            life: 7.5,
            tickCd: 0,
          });
          for (const s of match.survivors) {
            if (s.alive && !s.escaped && Math.hypot(s.x - k.corruptSpikeX, s.z - k.corruptSpikeZ) < 1.95) {
              damageSurvivor(match, s, 14, true);
              s.slowTimer = Math.max(s.slowTimer, 2.2);
            }
          }
        }
      }
    }

    // Special Killer Active Moves (Void Rush, Demonic Pursuit, Ascension, Lunge)
    if (k.voidRushActive) {
      k.voidRushElapsed += dt;
      const rushPos = w.resolveCircleCollisions(
        k.x + Math.sin(k.rotY) * 17.5 * dt,
        k.z + Math.cos(k.rotY) * 17.5 * dt,
        0.65,
        k.y
      );
      k.x = rushPos.x;
      k.z = rushPos.z;
      k.y = w.getFloorY(k.x, k.z, k.y);
      k.walkPhase += 17.5 * dt * 1.4;
      for (const s of match.survivors) {
        if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 2.25 && Math.abs(s.y - k.y) < 2.4) {
          applyKillerMeleeEffects(match, s, s.hallucination > 0 ? 38 : 26);
          k.voidRushActive = false;
          break;
        }
      }
      if (k.voidRushElapsed >= k.voidRushMax || (!k.voidRushHeld && k.voidRushElapsed > 0.35)) {
        k.voidRushActive = false;
      }
    } else if (k.pursuitCharging) {
      k.pursuitChargeElapsed += dt;
      if (!k.pursuitChargeHeld || k.pursuitChargeElapsed >= 1.3) {
        k.pursuitCharging = false;
        k.lungeTimer = 0.45 + k.pursuitChargeElapsed * 0.25;
        k.lungeAng = k.rotY;
        k.lungeDmg = Math.round(24 + k.pursuitChargeElapsed * 14);
      }
    } else if (k.ascensionTimer > 0) {
      k.ascensionTimer = Math.max(0, k.ascensionTimer - dt);
      const diveStep = w.resolveCircleCollisions(
        k.x + Math.sin(k.rotY) * 16.5 * dt,
        k.z + Math.cos(k.rotY) * 16.5 * dt,
        0.65,
        k.y
      );
      k.x = diveStep.x;
      k.z = diveStep.z;
      const fy = w.getFloorY(k.x, k.z, 0);
      k.y = k.ascensionTimer > 0.25 ? fy + 4.2 : fy;
      if (k.ascensionTimer <= 0.02) {
        k.ascensionTimer = 0;
        k.y = fy;
        spawnParticles(match, k.x, k.y + 0.6, k.z, 7, 3.5, [0.95, 0.12, 0.32], 0.24, 14);
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 3.8) {
            applyKillerMeleeEffects(match, s, 28);
          }
        }
      }
    } else if (k.lungeTimer > 0) {
      const lp = w.resolveCircleCollisions(
        k.x + Math.sin(k.lungeAng) * 16.2 * dt,
        k.z + Math.cos(k.lungeAng) * 16.2 * dt,
        0.65,
        k.y
      );
      k.x = lp.x;
      k.z = lp.z;
      k.y = w.getFloorY(k.x, k.z, k.y);
      k.walkPhase += 16.2 * dt * 1.3;
      for (const s of match.survivors) {
        if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 2.25 && Math.abs(s.y - k.y) < 2.35) {
          applyKillerMeleeEffects(match, s, k.lungeDmg || k.def.dmg);
          k.lungeTimer = 0;
          break;
        }
      }
    } else if (k.playerId === 'ai' && k.stunTimer <= 0) {
      // Server AI Killer brain
      let nearest: SurvivorEntity | null = null;
      let nDist = 1e9;
      for (const s of match.survivors) {
        if (!s.alive || s.escaped || s.invisTimer > 0) continue;
        const d = Math.hypot(s.x - k.x, s.z - k.z);
        const effD = s.stealthTimer > 0 ? d * 1.8 : d;
        if (effD < nDist) {
          nDist = effD;
          nearest = s;
        }
      }
      if (nearest && nDist < 34) {
        k.chasing = true;
        k.chaseSeeing = w.hasLineOfSight(k.x, k.z, nearest.x, nearest.z);
        k.lastSeenX = nearest.x;
        k.lastSeenZ = nearest.z;
      } else {
        k.chasing = false;
      }
      let tx = k.x;
      let tz = k.z;
      if (k.chasing && nearest) {
        tx = nearest.x;
        tz = nearest.z;
      } else {
        if (!k.wanderTarget || Math.hypot(k.wanderTarget.x - k.x, k.wanderTarget.z - k.z) < 3.5) {
          k.wanderTarget = w.pickRandomWanderPoint(k.x, k.z);
        }
        tx = k.wanderTarget.x;
        tz = k.wanderTarget.z;
      }
      k.repathTimer -= dt;
      if (k.repathTimer <= 0 || k.path.length === 0) {
        k.path = w.hasNavClearance(k.x, k.z, tx, tz, 0.72, null, k.y, w.getFloorY(tx, tz, 20))
          ? [{ x: tx, z: tz }]
          : w.findPath(k.x, k.z, tx, tz, null, k.y, w.getFloorY(tx, tz, 20));
        k.repathTimer = k.chasing ? 0.35 : 0.75;
      }
      while (k.path.length > 1 && Math.hypot(k.path[0].x - k.x, k.path[0].z - k.z) < 1.25) {
        k.path.shift();
      }
      const wp = k.path[0] || { x: tx, z: tz };
      const ang = Math.atan2(wp.x - k.x, wp.z - k.z);
      k.sprinting = k.chasing && k.stamina > 2;
      if (k.sprinting) k.stamina = Math.max(0, k.stamina - 15 * dt);
      else k.stamina = Math.min(100, k.stamina + 20 * dt);
      let spd = k.sprinting ? k.def.sprintSpeed : k.def.walkSpeed;
      if (k.rageTimer > 0 || k.speedBoostTimer > 0) spd *= 1.15;
      if (k.slowTimer > 0) spd *= 0.65;

      const prevX = k.x;
      const prevZ = k.z;
      const nextP = w.resolveCircleCollisions(k.x + Math.sin(ang) * spd * dt, k.z + Math.cos(ang) * spd * dt, 0.65, k.y);
      k.x = nextP.x;
      k.z = nextP.z;
      k.y = w.getFloorY(k.x, k.z, k.y);
      k.rotY += angleDiff(k.rotY, ang) * Math.min(1, dt * 10);
      k.walkPhase += Math.hypot(k.x - prevX, k.z - prevZ) * 1.3;

      if (nearest && Math.hypot(nearest.x - k.x, nearest.z - k.z) < 2.65 && k.attackCd <= 0) {
        performKillerMelee(match, Math.atan2(nearest.x - k.x, nearest.z - k.z));
      } else if (nearest && k.chaseSeeing && k.skillTimer <= 0 && nDist < 18) {
        handleKillerAction(match, 'skill1', Math.atan2(nearest.x - k.x, nearest.z - k.z));
      } else if (nearest && k.chaseSeeing && k.skill2Timer <= 0 && nDist < 14) {
        handleKillerAction(match, 'skill2', Math.atan2(nearest.x - k.x, nearest.z - k.z));
      } else if (nearest && k.skill3Timer <= 0 && nDist < 24) {
        handleKillerAction(match, 'skill3', Math.atan2(nearest.x - k.x, nearest.z - k.z));
      }
    }

    // Smoke clouds, pizzas, walls, turrets flash timers
    for (let sm = w.smokeClouds.length - 1; sm >= 0; sm--) {
      w.smokeClouds[sm].life -= dt;
      if (w.smokeClouds[sm].life <= 0) w.smokeClouds.splice(sm, 1);
    }
    for (const bw of w.builderWalls) {
      if (bw.hitFlash > 0) bw.hitFlash = Math.max(0, bw.hitFlash - dt);
    }
    for (const bt of w.builderTurrets) {
      if (bt.hitFlash > 0) bt.hitFlash = Math.max(0, bt.hitFlash - dt);
      if (bt.activeGlow > 0) bt.activeGlow = Math.max(0, bt.activeGlow - dt);
      bt.fireCd -= dt;
      const dTK = Math.hypot(k.x - bt.x, k.z - bt.z);
      if (dTK < bt.radius && w.hasLineOfSight(bt.x, bt.z, k.x, k.z)) {
        bt.rotY = Math.atan2(k.x - bt.x, k.z - bt.z);
        bt.activeGlow = 0.35;
        k.slowTimer = Math.max(k.slowTimer, 0.35);
        if (bt.fireCd <= 0) {
          bt.fireCd = 0.85;
          match.survivorBolts.push({
            x: bt.x + Math.sin(bt.rotY) * 0.7,
            y: bt.y + 0.95,
            z: bt.z + Math.cos(bt.rotY) * 0.7,
            vx: Math.sin(bt.rotY) * 20,
            vz: Math.cos(bt.rotY) * 20,
            life: 0.75,
            color: [0.24, 0.88, 1.0],
            stun: 0,
            slow: 1.4,
            fromTurretId: bt.id,
          });
        }
      }
    }

    // Traps
    for (let tri = match.traps.length - 1; tri >= 0; tri--) {
      const tr = match.traps[tri];
      if (Math.hypot(k.x - tr.x, k.z - tr.z) < tr.r) {
        if (tr.kind === 'wire') {
          k.slowTimer = Math.max(k.slowTimer, 2.8);
          addEvent(match, 'sfx', { sound: 'hit' });
        } else {
          k.slowTimer = Math.max(k.slowTimer, 3.0);
          applyKillerStun(match, 2.0, false);
          addEvent(match, 'sfx', { sound: 'slash' });
        }
        match.traps.splice(tri, 1);
      }
    }

    // Pizzas pickup
    for (let pi = match.pizzas.length - 1; pi >= 0; pi--) {
      const pz = match.pizzas[pi];
      if (pz.pickupDelay > 0) {
        pz.pickupDelay -= dt;
        continue;
      }
      for (const s of match.survivors) {
        if (s.alive && !s.escaped && s.hp < s.maxHp && Math.hypot(s.x - pz.x, s.z - pz.z) < 1.9) {
          s.hp = Math.min(s.maxHp, s.hp + 35);
          addEvent(match, 'sfx', { sound: 'genDone' });
          match.pizzas.splice(pi, 1);
          break;
        }
      }
    }

    // Killer hazards
    for (let hi = match.killerHazards.length - 1; hi >= 0; hi--) {
      const hz = match.killerHazards[hi];
      hz.life -= dt;
      if (hz.tickCd > 0) hz.tickCd -= dt;
      if (hz.kind === 'bloodorb' && Math.hypot(k.x - hz.x, k.z - hz.z) < hz.r + 0.6) {
        k.bloodMeter = Math.min(100, k.bloodMeter + 24);
        match.killerHazards.splice(hi, 1);
        continue;
      }
      if ((hz.kind === 'footprint' || hz.kind === 'cataclysm') && hz.tickCd <= 0) {
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && Math.hypot(s.x - hz.x, s.z - hz.z) < hz.r) {
            hz.tickCd = 0.9;
            s.slowTimer = Math.max(s.slowTimer, 1.5);
            s.revealTimer = Math.max(s.revealTimer, 3.5);
            damageSurvivor(match, s, 6, true);
          }
        }
      }
      if (hz.life <= 0) match.killerHazards.splice(hi, 1);
    }

    // Killer Minions
    for (let mi = match.killerMinions.length - 1; mi >= 0; mi--) {
      const mn = match.killerMinions[mi];
      mn.life -= dt;
      if (mn.hitCd > 0) mn.hitCd -= dt;
      let target: SurvivorEntity | null = null;
      let bestD = 1e9;
      for (const s of match.survivors) {
        if (s.alive && !s.escaped && s.invisTimer <= 0) {
          const d = Math.hypot(s.x - mn.x, s.z - mn.z);
          if (d < bestD) {
            bestD = d;
            target = s;
          }
        }
      }
      if (target) {
        const ma = Math.atan2(target.x - mn.x, target.z - mn.z);
        const mp = w.resolveCircleCollisions(
          mn.x + Math.sin(ma) * mn.speed * dt,
          mn.z + Math.cos(ma) * mn.speed * dt,
          0.45,
          mn.y
        );
        mn.x = mp.x;
        mn.z = mp.z;
        mn.y = w.getFloorY(mn.x, mn.z, mn.y);
        mn.rotY = ma;
        mn.walkPhase += mn.speed * dt * 1.4;
        if (bestD < 1.45 && mn.hitCd <= 0) {
          mn.hitCd = 1.1;
          damageSurvivor(match, target, mn.dmg, true);
          if (mn.kind === 'pizzaClone') mn.life = 0;
        }
      }
      if (mn.life <= 0) match.killerMinions.splice(mi, 1);
    }

    // Clones
    for (let cli = match.clones.length - 1; cli >= 0; cli--) {
      const cl = match.clones[cli];
      cl.life -= dt;
      const cp = w.resolveCircleCollisions(cl.x + Math.sin(cl.rotY) * 6.5 * dt, cl.z + Math.cos(cl.rotY) * 6.5 * dt, 0.5, cl.y);
      cl.x = cp.x;
      cl.z = cp.z;
      cl.y = w.getFloorY(cl.x, cl.z, cl.y);
      cl.walkPhase += 6.5 * dt * 1.45;
      if (cl.life <= 0) match.clones.splice(cli, 1);
    }

    // Projectiles (including homing Blood Bats)
    for (let pri = match.projectiles.length - 1; pri >= 0; pri--) {
      const pj = match.projectiles[pri];
      if (pj.homing) {
        let bestS: SurvivorEntity | null = null;
        let bestSD = 1e9;
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && s.invisTimer <= 0) {
            const d = Math.hypot(s.x - pj.x, s.z - pj.z);
            if (d < 22 && d < bestSD) {
              bestSD = d;
              bestS = s;
            }
          }
        }
        if (bestS) {
          const aim = Math.atan2(bestS.x - pj.x, bestS.z - pj.z);
          pj.rotY += angleDiff(pj.rotY, aim) * Math.min(1, dt * 3.8);
          const sp = Math.hypot(pj.vx, pj.vz) || 16.5;
          pj.vx = Math.sin(pj.rotY) * sp;
          pj.vz = Math.cos(pj.rotY) * sp;
        }
      }
      pj.x += pj.vx * dt;
      pj.y += pj.vy * dt;
      pj.z += pj.vz * dt;
      pj.life -= dt;

      let hitWall = false;
      for (const bw of w.builderWalls) {
        if (pj.x >= bw.x0 && pj.x <= bw.x1 && pj.z >= bw.z0 && pj.z <= bw.z1) {
          hitWall = true;
          damageBuilderWall(match, bw.id, 1);
          break;
        }
      }
      if (!hitWall && pj.kind !== 'slashLine') {
        for (const c of w.colliders) {
          if (c.h > 1.3 && pj.y < c.h + 0.25 && pj.x >= c.x0 && pj.x <= c.x1 && pj.z >= c.z0 && pj.z <= c.z1) {
            hitWall = true;
            break;
          }
        }
      }

      if (!hitWall) {
        for (const s of match.survivors) {
          if (!s.alive || s.escaped) continue;
          if (Math.hypot(s.x - pj.x, s.z - pj.z) < pj.hitRadius && Math.abs(s.y + 1.1 - pj.y) < 1.6) {
            damageSurvivor(match, s, pj.dmg, true);
            if (pj.burn) s.burnTimer = Math.max(s.burnTimer, pj.burn);
            if (pj.bleed) s.bleedTimer = Math.max(s.bleedTimer, pj.bleed);
            if (pj.slow) s.slowTimer = Math.max(s.slowTimer, pj.slow);
            if (pj.halluc) s.hallucination = Math.min(1, s.hallucination + pj.halluc);
            if (pj.stunPlayer) s.entangleStunTimer = Math.max(s.entangleStunTimer, pj.stunPlayer);
            if (pj.pullToKiller) {
              const pDir = Math.atan2(k.x - s.x, k.z - s.z);
              const pulled = w.resolveCircleCollisions(s.x + Math.sin(pDir) * 5.0, s.z + Math.cos(pDir) * 5.0, 0.55, s.y);
              s.x = pulled.x;
              s.z = pulled.z;
            }
            pj.life = 0;
            break;
          }
        }
      }
      if (hitWall || pj.life <= 0) match.projectiles.splice(pri, 1);
    }

    // Survivor Bolts
    for (let sbi = match.survivorBolts.length - 1; sbi >= 0; sbi--) {
      const sb = match.survivorBolts[sbi];
      sb.x += sb.vx * dt;
      sb.z += sb.vz * dt;
      sb.life -= dt;
      let sbHit = false;
      for (const c of w.colliders) {
        if (c.h > 1.3 && sb.y < c.h + 0.2 && sb.x >= c.x0 && sb.x <= c.x1 && sb.z >= c.z0 && sb.z <= c.z1) {
          sbHit = true;
          break;
        }
      }
      if (!sbHit && Math.hypot(sb.x - k.x, sb.z - k.z) < 1.25 && Math.abs(sb.y - (k.y + 1.2)) < 1.6) {
        if (sb.stun > 0 && applyKillerStun(match, sb.stun, false)) {
          addEvent(match, 'sfx', { sound: 'genDone' });
        } else {
          addEvent(match, 'sfx', { sound: 'hit' });
        }
        if (sb.slow > 0) k.slowTimer = Math.max(k.slowTimer, sb.slow);
        match.survivorBolts.splice(sbi, 1);
        continue;
      }
      if (sbHit || sb.life <= 0) match.survivorBolts.splice(sbi, 1);
    }

    // Update Survivors & AI Bots
    const killerCanBeStunned = k.stunTimer <= 0 && k.stunImmunityTimer <= 0;
    for (let si = 0; si < match.survivors.length; si++) {
      const s = match.survivors[si];
      if (!s.alive || s.escaped) continue;

      if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);
      if (s.hitBoost > 0) s.hitBoost = Math.max(0, s.hitBoost - dt);
      if (s.dashTimer > 0) s.dashTimer = Math.max(0, s.dashTimer - dt);
      if (s.slateskinTimer > 0) s.slateskinTimer = Math.max(0, s.slateskinTimer - dt);
      if (s.shieldTimer > 0) s.shieldTimer = Math.max(0, s.shieldTimer - dt);
      if (s.invisTimer > 0) s.invisTimer = Math.max(0, s.invisTimer - dt);
      if (s.stealthTimer > 0) s.stealthTimer = Math.max(0, s.stealthTimer - dt);
      if (s.sk8Timer > 0) {
        s.sk8Timer = Math.max(0, s.sk8Timer - dt);
        if (s.sk8Timer <= 0) {
          s.sk8BounceTimer = 0;
          s.sk8BounceCount = 0;
        }
      }
      if (s.sk8BounceCd > 0) s.sk8BounceCd = Math.max(0, s.sk8BounceCd - dt);
      if (s.sk8BounceTimer > 0) s.sk8BounceTimer = Math.max(0, s.sk8BounceTimer - dt);
      if (s.chargeTimer > 0) s.chargeTimer = Math.max(0, s.chargeTimer - dt);
      if (s.slowTimer > 0) s.slowTimer = Math.max(0, s.slowTimer - dt);
      if (s.entangleStunTimer > 0) s.entangleStunTimer = Math.max(0, s.entangleStunTimer - dt);
      if (s.bleedTimer > 0) s.bleedTimer = Math.max(0, s.bleedTimer - dt);
      if (s.burnTimer > 0) s.burnTimer = Math.max(0, s.burnTimer - dt);
      if (s.helplessTimer > 0) s.helplessTimer = Math.max(0, s.helplessTimer - dt);
      if (s.revealTimer > 0) s.revealTimer = Math.max(0, s.revealTimer - dt);
      if (s.hallucination > 0) s.hallucination = Math.max(0, s.hallucination - dt * 0.12);
      if (s.skillCd > 0) s.skillCd = Math.max(0, s.skillCd - dt);
      if (s.skill2Cd > 0) s.skill2Cd = Math.max(0, s.skill2Cd - dt);

      if (s.bleedTimer > 0 || s.burnTimer > 0) {
        s.dotTick += dt;
        if (s.dotTick >= 0.9) {
          s.dotTick = 0;
          const pDot = (s.bleedTimer > 0 ? 3 : 0) + (s.burnTimer > 0 ? 3 : 0);
          if (s.bleedTimer > 0) {
            damageSurvivor(match, s, pDot, false);
            if (!s.alive) continue;
          } else {
            s.hp = Math.max(1, s.hp - pDot);
          }
        }
      } else {
        s.dotTick = 0;
      }

      if (s.warpTimer > 0) {
        s.warpTimer -= dt;
        if (s.warpTimer <= 0) {
          s.warpTimer = 0;
          let bestSpot: [number, number] = w.activeMapDef.playerSpawn;
          let bestDist = Math.hypot(bestSpot[0] - k.x, bestSpot[1] - k.z);
          for (const gs of w.activeMapDef.genSpots) {
            const dk = Math.hypot(gs[0] - k.x, gs[1] - k.z);
            if (dk > bestDist) {
              bestDist = dk;
              bestSpot = gs;
            }
          }
          const safe = w.resolveCircleCollisions(bestSpot[0] + 2.2, bestSpot[1] + 2.2, 0.55, 0);
          s.x = safe.x;
          s.z = safe.z;
          s.y = w.getFloorY(s.x, s.z, 0);
          addEvent(match, 'sfx', { sound: 'genDone' });
        }
      }

      // Guest Charge collision
      if (s.chargeTimer > 0) {
        const ch = w.resolveCircleCollisions(
          s.x + Math.sin(s.chargeAng) * 15.2 * dt,
          s.z + Math.cos(s.chargeAng) * 15.2 * dt,
          0.55,
          s.y
        );
        s.x = ch.x;
        s.z = ch.z;
        s.rotY = s.chargeAng;
        if (Math.hypot(s.x - k.x, s.z - k.z) < 2.0 && Math.abs(s.y - k.y) < 2.2) {
          if (applyKillerStun(match, 1.0 + Math.random() * 1.5, false)) {
            k.slowTimer = 1.8;
          }
          s.chargeTimer = 0;
          addEvent(match, 'sfx', { sound: 'genDone' });
        }
      }

      // Human Survivor generator repair
      if (!s.isBot && s.repairActive && s.entangleStunTimer <= 0 && !s.crouching) {
        for (const g of w.generators) {
          if (!g.done && Math.hypot(s.x - g.x, s.z - g.z) < 3.4) {
            const rate = s.role === 'builder' ? 11.2 : 8.0;
            g.progress = Math.min(100, g.progress + rate * dt);
            if (g.progress >= 100 && !g.done) {
              g.done = true;
              match.fixedCount++;
              addEvent(match, 'sfx', { sound: 'genDone' });
              if (match.fixedCount >= 4 && !match.gatesUnlocked) {
                match.gatesUnlocked = true;
                addEvent(match, 'sfx', { sound: 'gatesOpen' });
              }
            }
            break;
          }
        }
      }

      // AI Bot decision & movement
      if (s.isBot && s.entangleStunTimer <= 0 && s.chargeTimer <= 0) {
        const dBotK = Math.hypot(s.x - k.x, s.z - k.z);
        const hasStun = s.role === 'guest' || s.role === 'shedletsky' || s.role === 'twotime' || s.role === 'chance';
        const stunReady =
          s.helplessTimer <= 0 &&
          ((s.role === 'guest' && (s.skillCd <= 0 || s.skill2Cd <= 0)) ||
            ((s.role === 'shedletsky' || s.role === 'twotime') && s.skillCd <= 0) ||
            (s.role === 'chance' && s.skill2Cd <= 0));
        const attacking = hasStun && stunReady && killerCanBeStunned && s.hp > s.maxHp * 0.28 && dBotK < 32;
        const fleeing = !attacking && dBotK < 20;

        if (s.helplessTimer <= 0 && s.skillCd <= 0) {
          if ((s.role === 'guest' || s.role === 'shedletsky' || s.role === 'twotime') && dBotK < 4.5 && killerCanBeStunned) {
            handleSurvivorAction(match, s, 'skill1', Math.atan2(k.x - s.x, k.z - s.z));
            s.skillCd = 24;
          } else if (s.role === 'medic' && s.hp < s.maxHp * 0.85) {
            handleSurvivorAction(match, s, 'skill1', s.rotY);
            s.skillCd = 26;
          } else if (s.role === 'veeronica' && fleeing && dBotK < 16) {
            handleSurvivorAction(match, s, 'skill1', s.rotY);
            s.skillCd = 24;
          } else if (s.role === 'builder' && fleeing && dBotK < 16) {
            handleSurvivorAction(match, s, 'skill1', Math.atan2(k.x - s.x, k.z - s.z));
            s.skillCd = 26;
          } else if (s.role === 'noob' && fleeing && dBotK < 14) {
            handleSurvivorAction(match, s, 'skill1', s.rotY);
            s.skillCd = 24;
          }
        }
        if (s.helplessTimer <= 0 && s.skill2Cd <= 0 && (attacking || fleeing)) {
          if (s.role === 'chance' && dBotK < 20 && killerCanBeStunned && w.hasLineOfSight(s.x, s.z, k.x, k.z)) {
            handleSurvivorAction(match, s, 'skill2', Math.atan2(k.x - s.x, k.z - s.z));
            s.skill2Cd = 24;
          } else if (s.role === 'guest' && dBotK < 10 && dBotK > 3.2 && killerCanBeStunned && w.hasLineOfSight(s.x, s.z, k.x, k.z)) {
            handleSurvivorAction(match, s, 'skill2', Math.atan2(k.x - s.x, k.z - s.z));
            s.skill2Cd = 25;
          }
        }

        let bTargetX = s.x;
        let bTargetZ = s.z;
        let repairingHere = false;

        if (attacking) {
          bTargetX = k.x;
          bTargetZ = k.z;
        } else if (fleeing) {
          const awayAng = Math.atan2(s.x - k.x, s.z - k.z);
          if (!s.fleeTarget || Math.hypot(s.fleeTarget.x - s.x, s.fleeTarget.z - s.z) < 3.0) {
            const lim = w.activeLimit - 6;
            s.fleeTarget = {
              x: Math.max(-lim, Math.min(lim, s.x + Math.sin(awayAng) * 22)),
              z: Math.max(-lim, Math.min(lim, s.z + Math.cos(awayAng) * 22)),
            };
          }
          bTargetX = s.fleeTarget.x;
          bTargetZ = s.fleeTarget.z;
        } else if (match.gatesUnlocked) {
          const g0 = w.exitGates[0];
          const g1 = w.exitGates[1];
          const bestG = Math.hypot(s.x - g0.x, s.z - g0.z) < Math.hypot(s.x - g1.x, s.z - g1.z) ? g0 : g1;
          bTargetX = bestG.x;
          bTargetZ = bestG.z;
        } else {
          let bGen = w.generators.find((g, gi) => !g.done && gi % 2 === si % 2) || w.generators.find((g) => !g.done);
          if (bGen) {
            bTargetX = bGen.x;
            bTargetZ = bGen.z;
            if (Math.hypot(s.x - bGen.x, s.z - bGen.z) < 2.8) {
              repairingHere = true;
              const rate = s.role === 'builder' ? 5.6 : 4.0;
              bGen.progress = Math.min(100, bGen.progress + rate * dt);
              if (bGen.progress >= 100 && !bGen.done) {
                bGen.done = true;
                match.fixedCount++;
                addEvent(match, 'sfx', { sound: 'genDone' });
                if (match.fixedCount >= 4 && !match.gatesUnlocked) {
                  match.gatesUnlocked = true;
                  addEvent(match, 'sfx', { sound: 'gatesOpen' });
                }
              }
            }
          }
        }

        if (!repairingHere) {
          s.repathTimer -= dt;
          if (s.repathTimer <= 0 || s.path.length === 0) {
            s.path = w.hasNavClearance(s.x, s.z, bTargetX, bTargetZ, 0.65, null, s.y, w.getFloorY(bTargetX, bTargetZ, 20))
              ? [{ x: bTargetX, z: bTargetZ }]
              : w.findPath(s.x, s.z, bTargetX, bTargetZ, null, s.y, w.getFloorY(bTargetX, bTargetZ, 20));
            s.repathTimer = fleeing || attacking ? 0.35 : 0.65;
          }
          while (s.path.length > 1 && Math.hypot(s.path[0].x - s.x, s.path[0].z - s.z) < 1.15) {
            s.path.shift();
          }
          const wp = s.path[0] || { x: bTargetX, z: bTargetZ };
          const bAng = Math.atan2(wp.x - s.x, wp.z - s.z);
          const sprint = (fleeing || attacking) && s.stamina > 1;
          if (sprint) s.stamina = Math.max(0, s.stamina - 18 * dt);
          else s.stamina = Math.min(100, s.stamina + 20 * dt);
          let bSpd = sprint ? 9.6 : 6.2;
          if (s.sk8Timer > 0) bSpd = 13.4;
          else if (s.dashTimer > 0) bSpd = 12.6;
          if (s.hitBoost > 0) bSpd = Math.max(bSpd, 11.4);
          if (s.slowTimer > 0) bSpd *= 0.68;

          let bVx = Math.sin(bAng) * bSpd;
          let bVz = Math.cos(bAng) * bSpd;
          if (s.sk8Timer > 0 && s.sk8BounceTimer > 0) {
            const blend = Math.min(1, s.sk8BounceTimer / 0.28);
            bVx = bVx * (1 - blend * 0.78) + s.sk8BounceVx * blend;
            bVz = bVz * (1 - blend * 0.78) + s.sk8BounceVz * blend;
          }
          const prevX = s.x;
          const prevZ = s.z;
          const nextB = w.resolveCircleCollisions(s.x + bVx * dt, s.z + bVz * dt, 0.55, s.y);
          s.x = nextB.x;
          s.z = nextB.z;
          s.y = w.getFloorY(s.x, s.z, s.y);
          if (nextB.hitWall && s.sk8Timer > 0 && s.sk8BounceCd <= 0 && s.sk8BounceCount < 5) {
            const mag = Math.hypot(bVx, bVz) || 1;
            const ix = bVx / mag;
            const iz = bVz / mag;
            const dot = ix * nextB.hitNx + iz * nextB.hitNz;
            let rx = dot < -0.05 ? ix - 2 * dot * nextB.hitNx : nextB.hitNx;
            let rz = dot < -0.05 ? iz - 2 * dot * nextB.hitNz : nextB.hitNz;
            const rl = Math.hypot(rx, rz) || 1;
            rx /= rl;
            rz /= rl;
            s.sk8BounceVx = rx * 15.2;
            s.sk8BounceVz = rz * 15.2;
            s.sk8BounceTimer = 0.28;
            s.sk8BounceCd = 0.34;
            s.sk8BounceCount++;
            s.sk8Timer = Math.min(4.8, s.sk8Timer + 1.15);
            s.rotY = Math.atan2(rx, rz);
            addEvent(match, 'sfx', { sound: 'bounce' });
            spawnParticles(match, s.x, s.y + 0.35, s.z, 4, 2, [1.0, 0.28, 0.72], 0.16, 8);
          } else {
            s.rotY += angleDiff(s.rotY, Math.atan2(bVx, bVz)) * Math.min(1, dt * 12);
          }
          const distM = Math.hypot(s.x - prevX, s.z - prevZ);
          if (!s.sk8Timer && distM > 0.001) s.walkPhase += distM * 1.45;
        }
      }

      // Check exit gate escape
      if (match.gatesUnlocked && Math.abs(s.z) >= w.activeLimit - 4.4 && Math.abs(s.x) <= 4.4) {
        s.escaped = true;
        s.repairActive = false;
        addEvent(match, 'sfx', { sound: 'escape' });
      }
    }

    // Check match end conditions
    const aliveActive = match.survivors.filter((s) => s.alive && !s.escaped);
    const escapedCount = match.survivors.filter((s) => s.escaped).length;
    const eliminatedCount = match.survivors.filter((s) => !s.alive).length;

    if (aliveActive.length === 0 || match.runTime >= 360) {
      room.phase = 'ended';
      match.endDelayTimer = 8.0;
      const winner = escapedCount > 0 ? 'survivors' : 'killer';
      match.lastSummary = {
        winner,
        title: winner === 'survivors' ? `${escapedCount} SURVIVOR${escapedCount > 1 ? 'S' : ''} ESCAPED` : `${k.def.name} WIPED THE LOBBY`,
        subtitle:
          winner === 'survivors'
            ? `Finished ${match.fixedCount} generators in ${match.runTime.toFixed(1)}s.`
            : `${eliminatedCount} eliminated before escaping.`,
        fixedCount: match.fixedCount,
        escapedCount,
        eliminatedCount,
        duration: match.runTime,
        killerName: k.name,
      };
      broadcastRoom(room, { type: 'match_ended', summary: match.lastSummary });
    }
  }

  function broadcastSnapshot(room: RoomState) {
    const m = room.match;
    if (!m) return;
    const events = m.pendingEvents.splice(0, m.pendingEvents.length);
    const snap = {
      type: 'snapshot',
      t: Number(m.runTime.toFixed(2)),
      phase: room.phase,
      fixedCount: m.fixedCount,
      gatesUnlocked: m.gatesUnlocked,
      killer: {
        playerId: m.killer.playerId,
        killerId: m.killer.killerId,
        name: m.killer.name,
        x: Number(m.killer.x.toFixed(2)),
        y: Number(m.killer.y.toFixed(2)),
        z: Number(m.killer.z.toFixed(2)),
        rotY: Number(m.killer.rotY.toFixed(3)),
        walkPhase: Number(m.killer.walkPhase.toFixed(2)),
        stamina: Math.round(m.killer.stamina),
        sprinting: m.killer.sprinting,
        stunTimer: Number(m.killer.stunTimer.toFixed(2)),
        stunImmunityTimer: Number(m.killer.stunImmunityTimer.toFixed(2)),
        rageTimer: Number(m.killer.rageTimer.toFixed(2)),
        bloodMeter: Math.round(m.killer.bloodMeter),
        bloodHuntTimer: Number(m.killer.bloodHuntTimer.toFixed(2)),
        voidRushActive: m.killer.voidRushActive,
        voidRushElapsed: Number(m.killer.voidRushElapsed.toFixed(2)),
        ascensionTimer: Number(m.killer.ascensionTimer.toFixed(2)),
        pursuitCharging: m.killer.pursuitCharging,
        pursuitChargeElapsed: Number(m.killer.pursuitChargeElapsed.toFixed(2)),
        animState: m.killer.animState,
        animTimer: Number(m.killer.animTimer.toFixed(2)),
        skillTimer: Number(m.killer.skillTimer.toFixed(1)),
        skill2Timer: Number(m.killer.skill2Timer.toFixed(1)),
        skill3Timer: Number(m.killer.skill3Timer.toFixed(1)),
        attackCd: Number(m.killer.attackCd.toFixed(1)),
        flashlight: m.killer.flashlight,
      },
      survivors: m.survivors.map((s) => ({
        id: s.id,
        isBot: s.isBot,
        name: s.name,
        role: s.role,
        x: Number(s.x.toFixed(2)),
        y: Number(s.y.toFixed(2)),
        z: Number(s.z.toFixed(2)),
        rotY: Number(s.rotY.toFixed(3)),
        crouching: s.crouching,
        hp: Math.ceil(s.hp),
        maxHp: s.maxHp,
        stamina: Math.round(s.stamina),
        walkPhase: Number(s.walkPhase.toFixed(2)),
        alive: s.alive,
        escaped: s.escaped,
        invuln: Number(s.invuln.toFixed(2)),
        slateskinTimer: Number(s.slateskinTimer.toFixed(2)),
        shieldTimer: Number(s.shieldTimer.toFixed(2)),
        invisTimer: Number(s.invisTimer.toFixed(2)),
        stealthTimer: Number(s.stealthTimer.toFixed(2)),
        sk8Timer: Number(s.sk8Timer.toFixed(2)),
        entangleStunTimer: Number(s.entangleStunTimer.toFixed(2)),
        bleedTimer: Number(s.bleedTimer.toFixed(2)),
        burnTimer: Number(s.burnTimer.toFixed(2)),
        helplessTimer: Number(s.helplessTimer.toFixed(2)),
        revealTimer: Number(s.revealTimer.toFixed(2)),
        warpTimer: Number(s.warpTimer.toFixed(2)),
        chanceCharges: s.chanceCharges,
        weaknessStacks: s.weaknessStacks,
        oblation: s.oblation,
        secondLifeUsed: s.secondLifeUsed,
        skillCd: Number(s.skillCd.toFixed(1)),
        skill2Cd: Number(s.skill2Cd.toFixed(1)),
        flashlight: s.flashlight,
      })),
      gens: m.world.generators.map((g) => ({
        progress: Math.round(g.progress),
        done: g.done,
      })),
      projectiles: m.projectiles.map((p) => ({
        kind: p.kind,
        x: Number(p.x.toFixed(2)),
        y: Number(p.y.toFixed(2)),
        z: Number(p.z.toFixed(2)),
        rotY: Number(p.rotY.toFixed(2)),
        roll: Number(p.roll.toFixed(2)),
        color: p.color,
        coreColor: p.coreColor,
        flapSeed: p.flapSeed || 0,
      })),
      survivorBolts: m.survivorBolts.map((b) => ({
        x: Number(b.x.toFixed(2)),
        y: Number(b.y.toFixed(2)),
        z: Number(b.z.toFixed(2)),
        color: b.color,
      })),
      traps: m.traps,
      pizzas: m.pizzas,
      builderWalls: m.world.builderWalls,
      builderTurrets: m.world.builderTurrets,
      clones: m.clones,
      smokeClouds: m.world.smokeClouds,
      killerMinions: m.killerMinions,
      killerHazards: m.killerHazards,
      events,
    };
    broadcastRoom(room, snap);
  }

  function getChannelSession(ch: IncomingChannel) {
    return ch.kind === 'ws' ? socketToSession.get(ch.ws) : httpToRoom.get(ch.session.id);
  }

  function setChannelSession(ch: IncomingChannel, val: { roomCode: string; playerId: string }) {
    if (ch.kind === 'ws') socketToSession.set(ch.ws, val);
    else httpToRoom.set(ch.session.id, val);
  }

  function clearChannelSession(ch: IncomingChannel) {
    if (ch.kind === 'ws') socketToSession.delete(ch.ws);
    else httpToRoom.delete(ch.session.id);
  }

  function disconnectPlayer(roomCode: string, playerId: string) {
    const room = rooms.get(roomCode);
    if (!room) return;
    const slot = room.players.find((p) => p.id === playerId);
    if (!slot) return;
    slot.connected = false;
    slot.ws = null;
    slot.httpSessionId = null;
    slot.disconnectedAt = Date.now();

    const remaining = room.players.filter((p) => p.connected);
    if (remaining.length === 0) {
      room.emptySince = Date.now();
    } else {
      if (room.hostId === slot.id) {
        room.hostId = remaining[0].id;
      }
      if (room.phase === 'playing' && room.match && room.match.killer.playerId === slot.id) {
        room.match.killer.playerId = 'ai';
        room.match.killer.name = `${room.match.killer.def.name} [AI]`;
      }
      broadcastRoom(room, serializeLobby(room));
    }
  }

  function handleIncomingMessage(ch: IncomingChannel, msg: Record<string, unknown>) {
    const type = msg.type;
    if (type === 'ping') {
      sendChannelRaw(ch, { type: 'pong', t: msg.t });
      return;
    }

    if (type === 'create_room') {
      const nickname = sanitizeNick(msg.nickname);
      const code = generateRoomCode();
      const playerId = makeId('p');
      const token = makeId('tok');
      const slot: PlayerSlot = {
        id: playerId,
        token,
        nickname,
        ws: ch.kind === 'ws' ? ch.ws : null,
        httpSessionId: ch.kind === 'http' ? ch.session.id : null,
        connected: true,
        ready: false,
        survivorRole: validSurvivorRole(msg.survivorRole),
        killerRole: validKillerRole(msg.killerRole),
        spectating: false,
        disconnectedAt: 0,
      };
      const room: RoomState = {
        code,
        hostId: playerId,
        phase: 'lobby',
        settings: {
          mapId: 'random',
          fillBots: true,
          killerMode: 'random_rotation',
          assignedKillerId: playerId,
        },
        roundNumber: 0,
        killerRotationCursor: 0,
        lastKillerPlayerId: '',
        lastRandomMap: '',
        lastRandomKiller: '',
        players: [slot],
        match: null,
        emptySince: 0,
      };
      rooms.set(code, room);
      setChannelSession(ch, { roomCode: code, playerId });
      sendChannelRaw(ch, { type: 'joined', code, playerId, token });
      broadcastRoom(room, serializeLobby(room));
      return;
    }

    if (type === 'join_room') {
      const code = typeof msg.code === 'string' ? msg.code.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) : '';
      const room = rooms.get(code);
      if (!room) {
        sendChannelRaw(ch, { type: 'error', message: `Room "${code || '????'}" not found.` });
        return;
      }
      const reqToken = typeof msg.token === 'string' ? msg.token : '';
      let slot = reqToken ? room.players.find((p) => p.token === reqToken) : undefined;
      if (slot) {
        slot.ws = ch.kind === 'ws' ? ch.ws : null;
        slot.httpSessionId = ch.kind === 'http' ? ch.session.id : null;
        slot.connected = true;
        slot.disconnectedAt = 0;
        slot.nickname = sanitizeNick(msg.nickname || slot.nickname);
      } else {
        if (room.players.length >= MAX_ROOM_PLAYERS) {
          sendChannelRaw(ch, { type: 'error', message: 'Room is full (max 5 players).' });
          return;
        }
        const playerId = makeId('p');
        const token = makeId('tok');
        slot = {
          id: playerId,
          token,
          nickname: sanitizeNick(msg.nickname),
          ws: ch.kind === 'ws' ? ch.ws : null,
          httpSessionId: ch.kind === 'http' ? ch.session.id : null,
          connected: true,
          ready: false,
          survivorRole: validSurvivorRole(msg.survivorRole),
          killerRole: validKillerRole(msg.killerRole),
          spectating: room.phase === 'playing',
          disconnectedAt: 0,
        };
        room.players.push(slot);
      }

      room.emptySince = 0;
      setChannelSession(ch, { roomCode: code, playerId: slot.id });
      sendChannelRaw(ch, { type: 'joined', code, playerId: slot.id, token: slot.token });
      broadcastRoom(room, serializeLobby(room));
      if (room.phase === 'playing' && room.match) {
        sendChannelRaw(ch, {
          type: 'match_start',
          roundNumber: room.roundNumber,
          mapId: room.match.mapId,
          killerPlayerId: mKillerId(room.match),
          killerId: room.match.killer.killerId,
          survivors: room.match.survivors.map((s) => ({ id: s.id, isBot: s.isBot, name: s.name, role: s.role })),
        });
      }
      return;
    }

    const sess = getChannelSession(ch);
    if (!sess) return;
    const room = rooms.get(sess.roomCode);
    if (!room) return;
    const slot = room.players.find((p) => p.id === sess.playerId);
    if (!slot) return;

    if (type === 'leave_room') {
      clearChannelSession(ch);
      room.players = room.players.filter((p) => p.id !== slot.id);
      if (room.players.length === 0) {
        rooms.delete(room.code);
      } else {
        if (room.hostId === slot.id) {
          const nextHost = room.players.find((p) => p.connected) || room.players[0];
          room.hostId = nextHost.id;
        }
        broadcastRoom(room, serializeLobby(room));
      }
      return;
    }

    if (type === 'lobby_update') {
      if (msg.nickname !== undefined) slot.nickname = sanitizeNick(msg.nickname);
      if (msg.survivorRole !== undefined) slot.survivorRole = validSurvivorRole(msg.survivorRole);
      if (msg.killerRole !== undefined) slot.killerRole = validKillerRole(msg.killerRole);
      if (typeof msg.ready === 'boolean') slot.ready = msg.ready;

      if (slot.id === room.hostId && typeof msg.settings === 'object' && msg.settings !== null) {
        const st = msg.settings as Record<string, unknown>;
        if (typeof st.mapId === 'string' && (st.mapId === 'random' || MAP_DEFS[st.mapId])) {
          room.settings.mapId = st.mapId;
        }
        if (typeof st.fillBots === 'boolean') {
          room.settings.fillBots = st.fillBots;
        }
        if (st.killerMode === 'random_rotation' || st.killerMode === 'host_picks' || st.killerMode === 'host_always') {
          room.settings.killerMode = st.killerMode;
        }
        if (typeof st.assignedKillerId === 'string') {
          if (st.assignedKillerId === 'ai' || room.players.some((p) => p.id === st.assignedKillerId)) {
            room.settings.assignedKillerId = st.assignedKillerId;
          }
        }
      }
      broadcastRoom(room, serializeLobby(room));
      return;
    }

    if (type === 'start_match') {
      if (slot.id !== room.hostId) return;
      startMatch(room);
      return;
    }

    if (type === 'return_lobby') {
      if (slot.id !== room.hostId) return;
      room.phase = 'lobby';
      room.match = null;
      for (const p of room.players) {
        p.ready = false;
        p.spectating = false;
      }
      broadcastRoom(room, serializeLobby(room));
      return;
    }

    if (room.phase === 'playing' && room.match) {
      const match = room.match;
      if (type === 'state_update') {
        if (match.killer.playerId === slot.id) {
          const k = match.killer;
          if (k.stunTimer <= 0 && k.lungeTimer <= 0 && !k.voidRushActive && !k.pursuitCharging && k.ascensionTimer <= 0) {
            const nx = Number(msg.x);
            const ny = Number(msg.y);
            const nz = Number(msg.z);
            if (Number.isFinite(nx) && Number.isFinite(nz)) {
              const d = Math.hypot(nx - k.x, nz - k.z);
              if (d < 4.5) {
                const res = match.world.resolveCircleCollisions(nx, nz, 0.65, Number.isFinite(ny) ? ny : k.y);
                k.x = res.x;
                k.z = res.z;
                k.y = Number.isFinite(ny) ? Math.max(match.world.getFloorY(k.x, k.z, ny), Math.min(ny, 8)) : match.world.getFloorY(k.x, k.z, k.y);
              }
            }
            if (Number.isFinite(Number(msg.rotY))) k.rotY = Number(msg.rotY);
            if (Number.isFinite(Number(msg.walkPhase))) k.walkPhase = Number(msg.walkPhase);
            k.sprinting = Boolean(msg.sprinting);
            if (Number.isFinite(Number(msg.stamina))) k.stamina = Math.max(0, Math.min(100, Number(msg.stamina)));
            if (typeof msg.flashlight === 'boolean') k.flashlight = msg.flashlight;
          }
        } else {
          const s = match.survivors.find((sv) => sv.id === slot.id);
          if (s && s.alive && !s.escaped && s.entangleStunTimer <= 0 && s.chargeTimer <= 0) {
            const nx = Number(msg.x);
            const ny = Number(msg.y);
            const nz = Number(msg.z);
            if (Number.isFinite(nx) && Number.isFinite(nz)) {
              const d = Math.hypot(nx - s.x, nz - s.z);
              if (d < 4.5) {
                const res = match.world.resolveCircleCollisions(nx, nz, 0.55, Number.isFinite(ny) ? ny : s.y);
                s.x = res.x;
                s.z = res.z;
                s.y = Number.isFinite(ny) ? Math.max(match.world.getFloorY(s.x, s.z, ny), Math.min(ny, 8)) : match.world.getFloorY(s.x, s.z, s.y);
              }
            }
            if (Number.isFinite(Number(msg.rotY))) s.rotY = Number(msg.rotY);
            if (Number.isFinite(Number(msg.walkPhase))) s.walkPhase = Number(msg.walkPhase);
            s.crouching = Boolean(msg.crouching);
            if (Number.isFinite(Number(msg.stamina))) s.stamina = Math.max(0, Math.min(100, Number(msg.stamina)));
            if (typeof msg.flashlight === 'boolean') s.flashlight = msg.flashlight;
            s.repairActive = Boolean(msg.repairActive);
            if (Number.isFinite(Number(msg.sk8Timer)) && Number(msg.sk8Timer) > s.sk8Timer && Number(msg.sk8Timer) <= 4.8 && s.role === 'veeronica') {
              s.sk8Timer = Number(msg.sk8Timer);
            }
          }
        }
      } else if (type === 'action' && typeof msg.action === 'string') {
        const aimAng = Number.isFinite(Number(msg.aimAng)) ? Number(msg.aimAng) : undefined;
        if (match.killer.playerId === slot.id) {
          handleKillerAction(match, msg.action, aimAng);
        } else {
          const s = match.survivors.find((sv) => sv.id === slot.id);
          if (s) {
            if (msg.action === 'sk8_bounce' && s.role === 'veeronica' && s.sk8Timer > 0 && s.sk8BounceCount < 5) {
              s.sk8BounceCount++;
              s.sk8Timer = Math.min(4.8, s.sk8Timer + 1.15);
              addEvent(match, 'sfx', { sound: 'bounce' });
              spawnParticles(match, s.x, s.y + 0.35, s.z, 4, 2, [1.0, 0.28, 0.72], 0.16, 8);
            } else {
              handleSurvivorAction(match, s, msg.action, aimAng);
            }
          }
        }
      }
    }
  }

  wss.on('connection', (ws: WebSocket) => {
    const ch: IncomingChannel = { kind: 'ws', ws };
    ws.on('message', (rawBuf) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(rawBuf.toString('utf8'));
      } catch {
        return;
      }
      handleIncomingMessage(ch, msg);
    });

    ws.on('close', () => {
      const sess = socketToSession.get(ws);
      socketToSession.delete(ws);
      if (!sess) return;
      disconnectPlayer(sess.roomCode, sess.playerId);
    });
  });

  // 20 Hz simulation + snapshot loop
  setInterval(() => {
    const now = Date.now();
    // Expire stale HTTP polling sessions after 12s inactivity
    for (const [sid, hs] of httpSessions.entries()) {
      if (now - hs.lastSeenAt > 12000) {
        httpSessions.delete(sid);
        const mapping = httpToRoom.get(sid);
        httpToRoom.delete(sid);
        if (mapping) disconnectPlayer(mapping.roomCode, mapping.playerId);
      }
    }

    for (const [code, room] of rooms.entries()) {
      if (room.emptySince > 0 && now - room.emptySince > 45000) {
        rooms.delete(code);
        continue;
      }
      if (room.phase === 'lobby') {
        const before = room.players.length;
        room.players = room.players.filter((p) => p.connected || now - p.disconnectedAt < 20000);
        if (room.players.length !== before) {
          if (room.players.length === 0) {
            rooms.delete(code);
            continue;
          }
          if (!room.players.some((p) => p.id === room.hostId)) {
            room.hostId = room.players[0].id;
          }
          broadcastRoom(room, serializeLobby(room));
        }
      }
      if (room.phase === 'playing' || room.phase === 'ended') {
        tickMatch(room, 0.05);
        if (room.match) broadcastSnapshot(room);
      }
    }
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
      const ch: IncomingChannel = { kind: 'http', session: hs };
      const b = (typeof body === 'object' && body !== null ? body : {}) as Record<string, unknown>;
      const list = Array.isArray(b.msgs) ? b.msgs : (b.msg ? [b.msg] : []);
      for (const item of list) {
        if (typeof item === 'object' && item !== null) {
          handleIncomingMessage(ch, item as Record<string, unknown>);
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
    getStats: () => ({
      rooms: rooms.size,
      players: Array.from(rooms.values()).reduce((sum, r) => sum + r.players.filter((p) => p.connected).length, 0),
    }),
  };
}

function mKillerId(m: MatchRuntime): string {
  return m.killer.playerId;
}
