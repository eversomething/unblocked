import {
  createMapWorld,
  KILLER_ORDER,
  KILLERS,
  MAP_DEFS,
  MAP_ORDER,
  SURVIVOR_DEFS,
  SURVIVOR_MAP,
} from '../server/forsakenMapPhysics.ts';
import type { KillerDef, MapPhysicsWorld } from '../server/forsakenMapPhysics.ts';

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
  playerId: string;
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
  activeMoveIdx: number;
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
  voidRushAiDur: number;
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
  lungeKind: string;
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
  entangle?: boolean;
  burn?: number;
  bleed?: number;
  slow?: number;
  helpless?: number;
  reveal?: number;
  halluc?: number;
  homing?: boolean;
  passWalls?: boolean;
  pullToKiller?: boolean;
  pullRadius?: number;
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
  clientId: string | null;
  connected: boolean;
  ready: boolean;
  survivorRole: string;
  killerRole: string;
  spectating: boolean;
  disconnectedAt: number;
}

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
  isPublic: boolean;
  phase: RoomPhase;
  settings: {
    mapId: string;
    fillBots: boolean;
    killerMode: KillerMode;
    assignedKillerId: string;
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

export interface MultiplayerCoreOptions {
  sendToClient: (clientId: string, rawJson: string, isSnapshot: boolean) => void;
}

export const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const MAX_ROOM_PLAYERS = 5;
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

export function createMultiplayerCore(options: MultiplayerCoreOptions) {
  const { sendToClient } = options;
  const rooms = new Map<string, RoomState>();
  const clientToSession = new Map<string, { roomCode: string; playerId: string }>();

  function generateRoomCode(): string {
    for (let t = 0; t < 40; t++) {
      let c = '';
      for (let i = 0; i < 4; i++) {
        c += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
      }
      if (!rooms.has(c)) return c;
    }
    return `R${Math.floor(100 + Math.random() * 899)}`;
  }

  function sendRawObj(clientId: string, data: unknown) {
    sendToClient(clientId, JSON.stringify(data), false);
  }

  function broadcastRoom(room: RoomState, data: unknown) {
    const raw = JSON.stringify(data);
    const isSnap = typeof data === 'object' && data !== null && (data as { type?: string }).type === 'snapshot';
    for (const p of room.players) {
      if (p.connected && p.clientId) {
        sendToClient(p.clientId, raw, isSnap);
      }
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
      activeMoveIdx: 0,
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
      voidRushAiDur: 1.8,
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
      lungeKind: '',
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
      killerName: killer.name,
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
      tgt.bleedTimer = Math.max(tgt.bleedTimer, 4.0);
    }
    if (k.killerId === 'corruptor' || k.killerId === '1x1x1x1') {
      tgt.bleedTimer = Math.max(tgt.bleedTimer, 4.0);
      tgt.slowTimer = Math.max(tgt.slowTimer, 0.9);
    }
    if (k.killerId === 'johndoe') {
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

  function finishVoidRush(match: MatchRuntime) {
    const k = match.killer;
    if (!k.voidRushActive) return;
    const usedFrac = Math.min(1, k.voidRushElapsed / Math.max(0.5, k.voidRushMax));
    k.voidRushActive = false;
    k.voidRushHeld = false;
    k.skill2Timer = Math.max(k.skill2Timer, Number((3.8 + usedFrac * 6.7).toFixed(1)));
  }

  function handleKillerAction(match: MatchRuntime, action: string, aimAng?: number) {
    const k = match.killer;
    const ang = typeof aimAng === 'number' && Number.isFinite(aimAng) ? aimAng : k.rotY;
    const isCorruptor = k.killerId === 'corruptor' || k.killerId === '1x1x1x1';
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
      k.activeMoveIdx = 1;
      k.activeMoveFlash = 1.0;

      if (k.killerId === 'slasher') {
        k.lungeTimer = 0.34;
        k.lungeAng = ang;
        k.lungeDmg = 26;
        k.lungeKind = 'behead';
        addEvent(match, 'sfx', { sound: 'slash' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.4,
          y: k.y + 1.5,
          z: k.z + Math.cos(ang) * 1.4,
          rotY: ang,
          roll: 0.04,
          color: [1.0, 0.14, 0.14],
          scale: 1.75,
        });
      } else if (k.killerId === 'rascal') {
        addEvent(match, 'sfx', { sound: 'proj' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.0,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.0,
          rotY: ang,
          roll: -0.4,
          color: [1.0, 0.25, 0.12],
          scale: 1.0,
        });
        match.projectiles.push({
          kind: 'brick',
          x: k.x + Math.sin(ang) * 1.0,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 1.0,
          vx: Math.sin(ang) * 18.5,
          vy: 0,
          vz: Math.cos(ang) * 18.5,
          rotY: ang,
          roll: 0,
          color: [1.0, 0.18, 0.12],
          coreColor: [1.0, 0.75, 0.25],
          life: 2.3,
          dmg: 20,
          hitRadius: 1.15,
          slow: 2.2,
          reveal: 5.0,
          passWalls: true,
        });
      } else if (k.killerId === 'johndoe') {
        addEvent(match, 'sfx', { sound: 'slash' });
        k.corruptSpikeRemaining = 7;
        k.corruptSpikeTimer = 0.02;
        k.corruptSpikeX = k.x + Math.sin(ang) * 2.1;
        k.corruptSpikeZ = k.z + Math.cos(ang) * 2.1;
        k.corruptSpikeAng = ang;
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.3,
          y: k.y + 1.44,
          z: k.z + Math.cos(ang) * 1.3,
          rotY: ang,
          roll: 0.25,
          color: [1.0, 0.28, 0.14],
          scale: 1.45,
        });
      } else if (isCorruptor) {
        addEvent(match, 'sfx', { sound: 'slash' });
        const slant = Math.random() < 0.5 ? 0.54 : -0.54;
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.3,
          y: k.y + 1.42,
          z: k.z + Math.cos(ang) * 1.3,
          rotY: ang,
          roll: slant,
          color: [0.22, 1.0, 0.35],
          scale: 1.4,
        });
        match.projectiles.push({
          kind: 'slashLine',
          x: k.x + Math.sin(ang) * 0.9,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 0.9,
          vx: Math.sin(ang) * 17.8,
          vy: 0,
          vz: Math.cos(ang) * 17.8,
          rotY: ang,
          roll: slant,
          color: [0.22, 1.0, 0.35],
          coreColor: [0.85, 1.0, 0.85],
          life: 2.5,
          dmg: 20,
          hitRadius: 1.45,
          slow: 2.0,
          entangle: true,
          pullToKiller: true,
          passWalls: true,
        });
      } else if (k.killerId === 'noli') {
        addEvent(match, 'sfx', { sound: 'proj' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.0,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.0,
          rotY: ang,
          roll: 0.4,
          color: [0.78, 0.32, 1.0],
          scale: 1.05,
        });
        match.projectiles.push({
          kind: 'nova',
          x: k.x + Math.sin(ang) * 1.0,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.0,
          vx: Math.sin(ang) * 18.5,
          vy: 0,
          vz: Math.cos(ang) * 18.5,
          rotY: ang,
          roll: 0,
          color: [0.72, 0.26, 1.0],
          coreColor: [0.95, 0.85, 1.0],
          life: 1.5,
          dmg: 22,
          hitRadius: 1.35,
          slow: 2.0,
          halluc: 0.45,
          pullRadius: 7.5,
        });
      } else if (k.killerId === 'guest666') {
        addEvent(match, 'sfx', { sound: 'slash' });
        k.bloodMeter = Math.min(100, k.bloodMeter + 15);
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 2.5);
        const slant = Math.random() < 0.5 ? 0.5 : -0.5;
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.3,
          y: k.y + 1.42,
          z: k.z + Math.cos(ang) * 1.3,
          rotY: ang,
          roll: slant,
          color: [1.0, 0.14, 0.18],
          scale: 1.45,
        });
        match.projectiles.push({
          kind: 'slashLine',
          x: k.x + Math.sin(ang) * 0.9,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 0.9,
          vx: Math.sin(ang) * 19.2,
          vy: 0,
          vz: Math.cos(ang) * 19.2,
          rotY: ang,
          roll: slant,
          color: [1.0, 0.14, 0.18],
          coreColor: [1.0, 0.72, 0.72],
          life: 2.2,
          dmg: 20,
          hitRadius: 1.45,
          slow: 1.8,
          bleed: 4.0,
          reveal: 6.0,
          passWalls: true,
        });
      } else if (k.killerId === 'nosferatu') {
        addEvent(match, 'sfx', { sound: 'skill' });
        const batOff = [-0.28, 0, 0.28];
        for (let b = 0; b < batOff.length; b++) {
          const ba = ang + batOff[b];
          const bx0 = k.x + Math.sin(ba) * 1.05;
          const bz0 = k.z + Math.cos(ba) * 1.05;
          spawnParticles(match, bx0, k.y + 1.45, bz0, 3.5, 1.5, [0.95, 0.14, 0.32], 0.16, 5);
          match.projectiles.push({
            kind: 'bloodBat',
            x: bx0,
            y: k.y + 1.42,
            z: bz0,
            vx: Math.sin(ba) * 15.8,
            vy: 0,
            vz: Math.cos(ba) * 15.8,
            rotY: ba,
            roll: (b - 1) * 0.25,
            color: [0.95, 0.14, 0.32],
            coreColor: [1.0, 0.72, 0.84],
            life: 2.8,
            dmg: 16,
            hitRadius: 1.15,
            bleed: 3.5,
            reveal: 5.0,
            homing: true,
            flapSeed: b * 2.1,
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
      if (k.skill2Timer > 0 || k.voidRushActive || k.pursuitCharging || k.ascensionTimer > 0) return;
      k.rotY = ang;
      k.activeMoveIdx = 2;
      k.activeMoveFlash = 1.0;

      if (k.killerId === 'noli') {
        k.voidRushActive = true;
        k.voidRushElapsed = 0;
        k.voidRushMax = 5.0;
        k.voidRushHeld = true;
        k.voidRushAiDur = 1.8;
        addEvent(match, 'sfx', { sound: 'slash' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.3,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.3,
          rotY: ang,
          roll: -0.3,
          color: [0.78, 0.32, 1.0],
          scale: 1.45,
        });
        return;
      }
      if (k.killerId === 'guest666') {
        k.pursuitCharging = true;
        k.pursuitChargeElapsed = 0;
        k.pursuitChargeHeld = true;
        addEvent(match, 'sfx', { sound: 'skill' });
        return;
      }

      k.skill2Timer = k.def.skill2Cd;

      if (k.killerId === 'slasher') {
        k.animState = 'MELEE_SLASH';
        k.animTimer = 0.55;
        k.lungeTimer = 0.58;
        k.lungeAng = ang;
        k.lungeDmg = k.rageTimer > 0 ? 46 : 36;
        k.lungeKind = 'gashing';
        addEvent(match, 'sfx', { sound: 'slash' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.4,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.4,
          rotY: ang,
          roll: 0.35,
          color: [1.0, 0.15, 0.15],
          scale: 1.55,
        });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.4,
          y: k.y + 1.5,
          z: k.z + Math.cos(ang) * 1.4,
          rotY: ang,
          roll: -0.35,
          color: [1.0, 0.72, 0.72],
          scale: 1.45,
        });
      } else if (k.killerId === 'rascal') {
        k.animState = 'LUNGE';
        k.animTimer = 0.85;
        k.lungeTimer = 0.74;
        k.lungeAng = ang;
        k.lungeDmg = 34;
        k.lungeKind = 'walkspeed';
        addEvent(match, 'sfx', { sound: 'slash' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.3,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.3,
          rotY: ang,
          roll: -0.35,
          color: [1.0, 0.45, 0.1],
          scale: 1.55,
        });
      } else if (k.killerId === 'johndoe') {
        addEvent(match, 'sfx', { sound: 'genDone' });
        const dfPos = match.world.resolveCircleCollisions(k.x + Math.sin(ang) * 1.6, k.z + Math.cos(ang) * 1.6, 0.45, k.y);
        let fpCount = 0;
        for (const hz of match.killerHazards) {
          if (hz.kind === 'footprint') fpCount++;
        }
        if (fpCount >= 3) {
          const oldIdx = match.killerHazards.findIndex((hz) => hz.kind === 'footprint');
          if (oldIdx !== -1) match.killerHazards.splice(oldIdx, 1);
        }
        const fy = match.world.getFloorY(dfPos.x, dfPos.z, k.y);
        match.killerHazards.push({
          kind: 'footprint',
          x: dfPos.x,
          y: fy,
          z: dfPos.z,
          r: 2.6,
          life: 32.0,
          tickCd: 0,
        });
        spawnParticles(match, dfPos.x, fy + 0.4, dfPos.z, 4, 1.8, [1.0, 0.22, 0.14], 0.2, 10);
      } else if (isCorruptor) {
        k.animState = 'SKILL_CAST';
        k.animTimer = 0.45;
        addEvent(match, 'sfx', { sound: 'slash' });
        const fanOffsets = [-0.24, 0, 0.24];
        for (let fi = 0; fi < fanOffsets.length; fi++) {
          const fa = ang + fanOffsets[fi];
          const slantF = fi === 0 ? -0.52 : fi === 2 ? 0.52 : 0.28;
          addEvent(match, 'slashArc', {
            x: k.x + Math.sin(fa) * 1.3,
            y: k.y + 1.44,
            z: k.z + Math.cos(fa) * 1.3,
            rotY: fa,
            roll: slantF,
            color: [0.22, 1.0, 0.35],
            scale: 1.25,
          });
          match.projectiles.push({
            kind: 'slashLine',
            x: k.x + Math.sin(fa) * 0.9,
            y: k.y + 1.35,
            z: k.z + Math.cos(fa) * 0.9,
            vx: Math.sin(fa) * 16.8,
            vy: 0,
            vz: Math.cos(fa) * 16.8,
            rotY: fa,
            roll: slantF,
            color: [0.22, 1.0, 0.35],
            coreColor: [0.85, 1.0, 0.85],
            life: 2.3,
            dmg: 22,
            hitRadius: 1.45,
            bleed: 3.5,
            passWalls: true,
          });
        }
      } else if (k.killerId === 'nosferatu') {
        addEvent(match, 'sfx', { sound: 'skill' });
        k.ascensionTimer = 2.6;
        k.y += 2.2;
        addEvent(match, 'slashArc', {
          x: k.x,
          y: k.y + 0.4,
          z: k.z,
          rotY: ang,
          roll: 0,
          color: [0.95, 0.14, 0.32],
          scale: 1.5,
        });
      }
    } else if (action === 'skill3') {
      if (k.skill3Timer > 0 || k.voidRushActive || k.pursuitCharging || k.ascensionTimer > 0) return;
      k.skill3Timer = k.def.skill3Cd;
      k.rotY = ang;
      k.animState = 'SKILL_CAST';
      k.animTimer = 0.45;
      k.activeMoveIdx = 3;
      k.activeMoveFlash = 1.05;

      if (k.killerId === 'slasher') {
        addEvent(match, 'sfx', { sound: 'skill' });
        k.rageTimer = 6.5;
        k.unstoppableTimer = 6.5;
        k.stunTimer = 0;
        k.stamina = 100;
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) s.revealTimer = Math.max(s.revealTimer, 6.0);
        }
        spawnParticles(match, k.x, k.y + 1.3, k.z, 6, 2.5, [1.0, 0.14, 0.14], 0.24, 14);
      } else if (k.killerId === 'rascal') {
        addEvent(match, 'sfx', { sound: 'genDone' });
        for (let pd = 0; pd < 2; pd++) {
          const pAng = ang + (pd === 0 ? -0.55 : 0.55);
          const mp = match.world.resolveCircleCollisions(k.x + Math.sin(pAng) * 2.0, k.z + Math.cos(pAng) * 2.0, 0.55, k.y);
          if (match.killerMinions.length >= 4) match.killerMinions.shift();
          const my = match.world.getFloorY(mp.x, mp.z, k.y);
          match.killerMinions.push({
            kind: 'pizzaClone',
            x: mp.x,
            y: my,
            z: mp.z,
            rotY: pAng,
            life: 15.0,
            dmg: 15,
            speed: 7.6,
            walkPhase: 0,
            hitCd: 0.4,
          });
          spawnParticles(match, mp.x, my + 1.0, mp.z, 4, 2, [1.0, 0.28, 0.12], 0.2, 8);
        }
      } else if (k.killerId === 'johndoe') {
        addEvent(match, 'sfx', { sound: 'skill' });
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) s.revealTimer = Math.max(s.revealTimer, 6.5);
        }
        k.unstoppableTimer = Math.max(k.unstoppableTimer, 4.0);
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 3.0);
        spawnParticles(match, k.x, k.y + 1.4, k.z, 6, 2, [1.0, 0.22, 0.16], 0.22, 14);
      } else if (isCorruptor) {
        addEvent(match, 'sfx', { sound: 'skill' });
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) s.revealTimer = Math.max(s.revealTimer, 6.0);
        }
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 4.5);
        for (let r = 0; r < 2; r++) {
          const ra = ang + (r === 0 ? -0.7 : 0.7);
          const rp = match.world.resolveCircleCollisions(k.x + Math.sin(ra) * 2.4, k.z + Math.cos(ra) * 2.4, 0.55, k.y);
          if (match.killerMinions.length >= 4) match.killerMinions.shift();
          const ry = match.world.getFloorY(rp.x, rp.z, k.y);
          match.killerMinions.push({
            kind: 'rotten',
            x: rp.x,
            y: ry,
            z: rp.z,
            rotY: ra,
            life: 16.0,
            dmg: 15,
            speed: 6.9,
            walkPhase: r,
            hitCd: 0.4,
          });
          spawnParticles(match, rp.x, ry + 1.0, rp.z, 4, 2, [0.22, 1.0, 0.35], 0.2, 8);
        }
      } else if (k.killerId === 'noli') {
        addEvent(match, 'sfx', { sound: 'skill' });
        let obsSpot: { x: number; z: number } | null = null;
        let obsBestD = -1;
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) {
            const sd = Math.hypot(s.x - k.x, s.z - k.z);
            if (sd > obsBestD) {
              obsBestD = sd;
              obsSpot = { x: s.x, z: s.z };
            }
          }
        }
        if (!obsSpot && match.world.generators.length > 0) {
          const g = match.world.generators.find((gen) => !gen.done) || match.world.generators[0];
          obsSpot = { x: g.x, z: g.z };
        }
        if (obsSpot) {
          const obsAng = Math.atan2(k.x - obsSpot.x, k.z - obsSpot.z);
          const tp = match.world.resolveCircleCollisions(
            obsSpot.x + Math.sin(obsAng) * 7.5,
            obsSpot.z + Math.cos(obsAng) * 7.5,
            0.65,
            0
          );
          k.x = tp.x;
          k.z = tp.z;
          k.y = match.world.getFloorY(tp.x, tp.z, 0);
          k.rotY = Math.atan2(obsSpot.x - k.x, obsSpot.z - k.z);
        }
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) {
            s.revealTimer = Math.max(s.revealTimer, 5.5);
            s.hallucination = Math.min(1, s.hallucination + 0.55);
          }
        }
        spawnParticles(match, k.x, k.y + 1.3, k.z, 7, 2.5, [0.78, 0.32, 1.0], 0.25, 16);
      } else if (k.killerId === 'guest666') {
        addEvent(match, 'sfx', { sound: 'skill' });
        k.bloodHuntTimer = 8.5;
        k.bloodMeter = Math.max(0, k.bloodMeter - 35);
        k.speedBoostTimer = Math.max(k.speedBoostTimer, 8.5);
        for (const s of match.survivors) {
          if (s.alive && !s.escaped) s.revealTimer = Math.max(s.revealTimer, 8.5);
        }
        spawnParticles(match, k.x, k.y + 1.4, k.z, 7, 2.5, [1.0, 0.12, 0.16], 0.26, 16);
      } else if (k.killerId === 'nosferatu') {
        addEvent(match, 'sfx', { sound: 'slash' });
        for (let ct = 0; ct < 3; ct++) {
          const ctPos = match.world.resolveCircleCollisions(
            k.x + Math.sin(ang) * (2.5 + ct * 2.6),
            k.z + Math.cos(ang) * (2.5 + ct * 2.6),
            0.35,
            k.y
          );
          if (match.killerHazards.length >= 18) match.killerHazards.shift();
          match.killerHazards.push({
            kind: 'cataclysm',
            x: ctPos.x,
            y: match.world.getFloorY(ctPos.x, ctPos.z, k.y),
            z: ctPos.z,
            r: 2.2,
            life: 10.0,
            tickCd: 0,
          });
        }
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(ang) * 1.2,
          y: k.y + 1.38,
          z: k.z + Math.cos(ang) * 1.2,
          rotY: ang,
          roll: 0.1,
          color: [0.95, 0.16, 0.34],
          scale: 1.3,
        });
        match.projectiles.push({
          kind: 'bloodhook',
          x: k.x + Math.sin(ang) * 0.9,
          y: k.y + 1.35,
          z: k.z + Math.cos(ang) * 0.9,
          vx: Math.sin(ang) * 23.0,
          vy: 0,
          vz: Math.cos(ang) * 23.0,
          rotY: ang,
          roll: 0,
          color: [0.95, 0.12, 0.28],
          coreColor: [1.0, 0.85, 0.9],
          life: 1.5,
          dmg: 22,
          hitRadius: 1.2,
          slow: 2.0,
          helpless: 3.5,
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

    if (k.stunTimer > 0) {
      k.stunTimer = Math.max(0, k.stunTimer - dt);
      if (k.stunTimer <= 0) {
        k.stunImmunityTimer = 3.0;
      }
    } else if (k.stunImmunityTimer > 0) {
      k.stunImmunityTimer = Math.max(0, k.stunImmunityTimer - dt);
    }
    if (k.slowTimer > 0) k.slowTimer = Math.max(0, k.slowTimer - dt);
    if (k.lungeTimer > 0) k.lungeTimer = Math.max(0, k.lungeTimer - dt);
    if (k.activeMoveFlash > 0) {
      k.activeMoveFlash = Math.max(0, k.activeMoveFlash - dt);
      if (k.activeMoveFlash <= 0) k.activeMoveIdx = 0;
    }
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

    if (k.corruptSpikeRemaining > 0) {
      k.corruptSpikeTimer -= dt;
      if (k.corruptSpikeTimer <= 0) {
        k.corruptSpikeRemaining--;
        k.corruptSpikeTimer = 0.095;
        k.corruptSpikeAng += Math.max(-0.35, Math.min(0.35, angleDiff(k.corruptSpikeAng, k.rotY)));
        const lim = w.activeLimit - 3;
        const spX = Math.max(-lim, Math.min(lim, k.corruptSpikeX));
        const spZ = Math.max(-lim, Math.min(lim, k.corruptSpikeZ));
        const sy = w.getFloorY(spX, spZ, k.y);
        if (match.killerHazards.length >= 22) match.killerHazards.shift();
        match.killerHazards.push({
          kind: 'spike',
          x: spX,
          y: sy,
          z: spZ,
          r: 1.5,
          life: 9.0,
          tickCd: 0,
        });
        addEvent(match, 'sfx', { sound: 'hit' });
        spawnParticles(match, spX, sy + 1.2, spZ, 4, 2.5, [1.0, 0.22, 0.14], 0.22, 6);
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && Math.hypot(s.x - spX, s.z - spZ) < 1.95) {
            damageSurvivor(match, s, 16, true);
            s.slowTimer = Math.max(s.slowTimer, 1.8);
          }
        }
        k.corruptSpikeX += Math.sin(k.corruptSpikeAng) * 2.45;
        k.corruptSpikeZ += Math.cos(k.corruptSpikeAng) * 2.45;
      }
    }

    if (k.voidRushActive) {
      k.voidRushElapsed += dt;
      const rushPos = w.resolveCircleCollisions(
        k.x + Math.sin(k.rotY) * 16.5 * dt,
        k.z + Math.cos(k.rotY) * 16.5 * dt,
        0.65,
        k.y
      );
      k.x = rushPos.x;
      k.z = rushPos.z;
      k.y = w.getFloorY(k.x, k.z, k.y);
      k.walkPhase += 16.5 * dt * 1.4;
      for (const s of match.survivors) {
        if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 2.25 && Math.abs(s.y - k.y) < 2.4) {
          applyKillerMeleeEffects(match, s, s.hallucination > 0 ? 38 : 28);
          addEvent(match, 'sfx', { sound: 'slash' });
          addEvent(match, 'slashArc', {
            x: k.x + Math.sin(k.rotY) * 1.1,
            y: k.y + 1.35,
            z: k.z + Math.cos(k.rotY) * 1.1,
            rotY: k.rotY,
            roll: 0.45,
            color: [0.78, 0.32, 1.0],
            scale: 1.4,
          });
          finishVoidRush(match);
          break;
        }
      }
      const maxWait = k.playerId === 'ai' ? k.voidRushAiDur : k.voidRushMax;
      if (k.voidRushActive && (k.voidRushElapsed >= maxWait || (!k.voidRushHeld && k.voidRushElapsed > 0.25))) {
        finishVoidRush(match);
      }
    } else if (k.pursuitCharging) {
      k.pursuitChargeElapsed += dt;
      if (!k.pursuitChargeHeld || k.pursuitChargeElapsed >= 1.4) {
        const clampedEl = Math.min(1.4, k.pursuitChargeElapsed);
        k.pursuitCharging = false;
        k.pursuitChargeHeld = false;
        k.skill2Timer = k.def.skill2Cd;
        k.lungeTimer = 0.45 + clampedEl * 0.28;
        k.lungeAng = k.rotY;
        k.lungeDmg = Math.round(24 + clampedEl * 14);
        k.lungeKind = 'pursuit';
        addEvent(match, 'sfx', { sound: 'slash' });
        addEvent(match, 'slashArc', {
          x: k.x + Math.sin(k.rotY) * 1.4,
          y: k.y + 1.38,
          z: k.z + Math.cos(k.rotY) * 1.4,
          rotY: k.rotY,
          roll: 0.42,
          color: [1.0, 0.12, 0.16],
          scale: 1.55,
        });
      }
    } else if (k.ascensionTimer > 0) {
      k.ascensionTimer = Math.max(0, k.ascensionTimer - dt);
      const diveStep = w.resolveCircleCollisions(
        k.x + Math.sin(k.rotY) * 15.0 * dt,
        k.z + Math.cos(k.rotY) * 15.0 * dt,
        0.65,
        k.y
      );
      k.x = diveStep.x;
      k.z = diveStep.z;
      const fy = w.getFloorY(k.x, k.z, 0);
      k.y = k.ascensionTimer > 0.2 ? fy + 2.2 : fy;
      if (k.ascensionTimer <= 0.02) {
        k.ascensionTimer = 0;
        k.y = fy;
        addEvent(match, 'sfx', { sound: 'slash' });
        addEvent(match, 'slashArc', {
          x: k.x,
          y: k.y + 1.0,
          z: k.z,
          rotY: k.rotY,
          roll: 0.2,
          color: [1.0, 0.16, 0.34],
          scale: 1.7,
        });
        spawnParticles(match, k.x, k.y + 0.6, k.z, 7, 3.5, [0.95, 0.12, 0.32], 0.24, 14);
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 3.6 && Math.abs(s.y - k.y) < 3.2) {
            damageSurvivor(match, s, 28, true);
            s.bleedTimer = Math.max(s.bleedTimer, 4.0);
          }
        }
        if (match.killerHazards.length >= 18) match.killerHazards.shift();
        match.killerHazards.push({
          kind: 'cataclysm',
          x: k.x,
          y: k.y,
          z: k.z,
          r: 2.5,
          life: 9.0,
          tickCd: 0,
        });
      }
    } else if (k.lungeTimer > 0) {
      const lSpd = k.killerId === 'rascal' ? 15.4 : k.killerId === 'guest666' || k.killerId === 'nosferatu' || k.killerId === 'noli' ? 15.0 : 14.4;
      const prevX = k.x;
      const prevZ = k.z;
      const lp = w.resolveCircleCollisions(
        k.x + Math.sin(k.lungeAng) * lSpd * dt,
        k.z + Math.cos(k.lungeAng) * lSpd * dt,
        0.65,
        k.y
      );
      k.x = lp.x;
      k.z = lp.z;
      k.y = w.getFloorY(k.x, k.z, k.y);
      k.rotY = k.lungeAng;
      k.walkPhase += lSpd * dt * 1.3;

      for (const bw of w.builderWalls) {
        const bwx = Math.max(bw.x0, Math.min(k.x, bw.x1));
        const bwz = Math.max(bw.z0, Math.min(k.z, bw.z1));
        if (Math.hypot(k.x - bwx, k.z - bwz) < 1.35) {
          damageBuilderWall(match, bw.id, 1);
          k.lungeTimer = 0;
          break;
        }
      }
      if (k.lungeTimer > 0) {
        for (const bt of w.builderTurrets) {
          if (Math.hypot(k.x - bt.x, k.z - bt.z) < 1.5) {
            damageBuilderTurret(match, bt.id, 1);
            k.lungeTimer = 0;
            break;
          }
        }
      }
      if (k.lungeTimer > 0 && k.lungeKind === 'walkspeed' && Math.hypot(k.x - prevX, k.z - prevZ) < lSpd * dt * 0.22) {
        k.lungeTimer = 0;
        k.lungeKind = '';
        applyKillerStun(match, 1.0, true);
        addEvent(match, 'sfx', { sound: 'hit' });
      }
      if (k.lungeTimer > 0) {
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && Math.hypot(s.x - k.x, s.z - k.z) < 2.25 && Math.abs(s.y - k.y) < 2.35) {
            k.animState = 'MELEE_SLASH';
            k.animTimer = 0.36;
            k.attackCd = 1.25;
            addEvent(match, 'sfx', { sound: 'slash' });
            addEvent(match, 'slashArc', {
              x: k.x + Math.sin(k.lungeAng) * 1.0,
              y: k.y + 1.35,
              z: k.z + Math.cos(k.lungeAng) * 1.0,
              rotY: k.lungeAng,
              roll: 0.45,
              color: k.def.visor,
              scale: 1.2,
            });
            damageSurvivor(match, s, k.lungeDmg || k.def.dmg, true);
            if (k.lungeKind === 'behead') s.helplessTimer = Math.max(s.helplessTimer, 5.0);
            else if (k.lungeKind === 'walkspeed') s.burnTimer = Math.max(s.burnTimer, 4.5);
            else if (k.lungeKind === 'gashing') s.bleedTimer = Math.max(s.bleedTimer, 5.0);
            else if (k.lungeKind === 'pursuit') s.bleedTimer = Math.max(s.bleedTimer, 3.5);
            k.lungeTimer = 0;
            k.lungeKind = '';
            break;
          }
        }
      }
      if (k.lungeTimer <= 0 && k.lungeKind === 'behead') {
        k.slowTimer = Math.max(k.slowTimer, 1.25);
        k.lungeKind = '';
      } else if (k.lungeTimer <= 0) {
        k.lungeKind = '';
      }
    } else if (k.playerId === 'ai' && k.stunTimer <= 0) {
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
      if (k.rageTimer > 0) spd *= 1.12;
      if (k.speedBoostTimer > 0) spd *= 1.16;
      if (k.bloodHuntTimer > 0) spd *= 1.14;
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

    for (let hi = match.killerHazards.length - 1; hi >= 0; hi--) {
      const hz = match.killerHazards[hi];
      hz.life -= dt;
      if (hz.tickCd > 0) hz.tickCd -= dt;
      if (hz.kind === 'bloodorb' && (k.killerId === 'guest666' || Math.hypot(k.x - hz.x, k.z - hz.z) < 0) && Math.hypot(k.x - hz.x, k.z - hz.z) < hz.r + 0.7) {
        k.bloodMeter = Math.min(100, k.bloodMeter + 22);
        k.skillTimer = Math.max(0, k.skillTimer - 1.4);
        k.skill2Timer = Math.max(0, k.skill2Timer - 1.4);
        k.skill3Timer = Math.max(0, k.skill3Timer - 1.4);
        addEvent(match, 'sfx', { sound: 'genDone' });
        match.killerHazards.splice(hi, 1);
        continue;
      }
      if ((hz.kind === 'spike' || hz.kind === 'footprint' || hz.kind === 'cataclysm')) {
        for (const s of match.survivors) {
          if (!s.alive || s.escaped) continue;
          if (Math.hypot(s.x - hz.x, s.z - hz.z) < hz.r && Math.abs(s.y - hz.y) < 2.2) {
            if (hz.kind === 'spike') {
              const pushAng = Math.atan2(s.x - hz.x, s.z - hz.z);
              const pushed = w.resolveCircleCollisions(
                hz.x + Math.sin(pushAng) * (hz.r + 0.25),
                hz.z + Math.cos(pushAng) * (hz.r + 0.25),
                0.55,
                s.y
              );
              s.x = pushed.x;
              s.z = pushed.z;
              s.slowTimer = Math.max(s.slowTimer, 1.2);
              if (hz.tickCd <= 0) {
                hz.tickCd = 0.85;
                damageSurvivor(match, s, 12, true);
              }
            } else if (hz.kind === 'footprint') {
              s.slowTimer = Math.max(s.slowTimer, 2.8);
              s.revealTimer = Math.max(s.revealTimer, 4.5);
              k.speedBoostTimer = Math.max(k.speedBoostTimer, 3.0);
              if (hz.tickCd <= 0) {
                hz.tickCd = 1.6;
                damageSurvivor(match, s, 10, true);
              }
            } else if (hz.kind === 'cataclysm') {
              s.slowTimer = Math.max(s.slowTimer, 1.5);
              s.bleedTimer = Math.max(s.bleedTimer, 2.5);
            }
          }
        }
      }
      if (hz.life <= 0) match.killerHazards.splice(hi, 1);
    }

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
        if (bestD < 1.75 && mn.hitCd <= 0) {
          mn.hitCd = 1.5;
          addEvent(match, 'sfx', { sound: 'slash' });
          target.revealTimer = Math.max(target.revealTimer, 4.0);
          if (mn.kind === 'pizzaClone') target.burnTimer = Math.max(target.burnTimer, 3.5);
          else {
            target.bleedTimer = Math.max(target.bleedTimer, 3.5);
            target.slowTimer = Math.max(target.slowTimer, 1.2);
          }
          damageSurvivor(match, target, mn.dmg, true);
          if (mn.kind === 'pizzaClone') mn.life = 0;
        }
      }
      if (mn.life <= 0) match.killerMinions.splice(mi, 1);
    }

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

    for (let pri = match.projectiles.length - 1; pri >= 0; pri--) {
      const pj = match.projectiles[pri];
      if (pj.homing) {
        let bestS: SurvivorEntity | null = null;
        let bestSD = 26;
        for (const s of match.survivors) {
          if (s.alive && !s.escaped && s.invisTimer <= 0) {
            const d = Math.hypot(s.x - pj.x, s.z - pj.z);
            if (d < bestSD) {
              bestSD = d;
              bestS = s;
            }
          }
        }
        if (bestS) {
          const aim = Math.atan2(bestS.x - pj.x, bestS.z - pj.z);
          pj.rotY += Math.max(-2.6 * dt, Math.min(2.6 * dt, angleDiff(pj.rotY, aim)));
          const sp = Math.hypot(pj.vx, pj.vz) || 15.8;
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
        if (pj.x >= bw.x0 - 0.3 && pj.x <= bw.x1 + 0.3 && pj.z >= bw.z0 - 0.3 && pj.z <= bw.z1 + 0.3) {
          hitWall = true;
          damageBuilderWall(match, bw.id, 1);
          break;
        }
      }
      if (!hitWall) {
        for (const bt of w.builderTurrets) {
          if (Math.hypot(pj.x - bt.x, pj.z - bt.z) < 0.95) {
            hitWall = true;
            damageBuilderTurret(match, bt.id, 1);
            break;
          }
        }
      }
      if (!hitWall && !pj.passWalls && pj.kind !== 'slashLine') {
        for (const c of w.colliders) {
          if (c.h > 1.3 && pj.y < c.h + 0.25 && pj.x >= c.x0 && pj.x <= c.x1 && pj.z >= c.z0 && pj.z <= c.z1) {
            hitWall = true;
            break;
          }
        }
      }

      let hitTarget = false;
      if (!hitWall) {
        for (const s of match.survivors) {
          if (!s.alive || s.escaped) continue;
          if (Math.hypot(s.x - pj.x, s.z - pj.z) < pj.hitRadius && Math.abs(s.y + 1.0 - pj.y) < 1.65) {
            damageSurvivor(match, s, pj.dmg, true);
            if (pj.burn) s.burnTimer = Math.max(s.burnTimer, pj.burn);
            if (pj.bleed) s.bleedTimer = Math.max(s.bleedTimer, pj.bleed);
            if (pj.slow) s.slowTimer = Math.max(s.slowTimer, pj.slow);
            if (pj.helpless) s.helplessTimer = Math.max(s.helplessTimer, pj.helpless);
            if (pj.reveal) s.revealTimer = Math.max(s.revealTimer, pj.reveal);
            if (pj.halluc) s.hallucination = Math.min(1, s.hallucination + pj.halluc);
            if (pj.stunPlayer) s.entangleStunTimer = Math.max(s.entangleStunTimer, pj.stunPlayer);
            if (pj.entangle) {
              s.entangleStunTimer = Math.max(s.entangleStunTimer, 1.0 + Math.random() * 2.0);
              s.chargeTimer = 0;
              s.dashTimer = 0;
              s.sk8Timer = 0;
            }
            if (pj.pullToKiller) {
              const pDistK = Math.hypot(k.x - s.x, k.z - s.z);
              if (pDistK > 2.2) {
                const pStep = Math.min(8.5, pDistK - 1.8);
                const pDir = Math.atan2(k.x - s.x, k.z - s.z);
                const pulled = w.resolveCircleCollisions(s.x + Math.sin(pDir) * pStep, s.z + Math.cos(pDir) * pStep, 0.55, s.y);
                s.x = pulled.x;
                s.z = pulled.z;
              }
            }
            if (pj.homing && k.killerId === 'nosferatu') {
              k.speedBoostTimer = Math.max(k.speedBoostTimer, 2.5);
            }
            hitTarget = true;
            pj.life = 0;
            break;
          }
        }
      }
      if (!hitWall && !hitTarget) {
        for (let cli = match.clones.length - 1; cli >= 0; cli--) {
          const cl = match.clones[cli];
          if (Math.hypot(pj.x - cl.x, pj.z - cl.z) < pj.hitRadius && pj.y <= cl.y + 2.1) {
            spawnParticles(match, cl.x, cl.y + 1.2, cl.z, 4, 2, [0.35, 0.9, 1.0], 0.18, 8);
            match.clones.splice(cli, 1);
            hitTarget = true;
            pj.life = 0;
            break;
          }
        }
      }
      if (hitWall || hitTarget || pj.life <= 0) {
        if (pj.kind === 'nova' && pj.pullRadius) {
          addEvent(match, 'sfx', { sound: 'slash' });
          spawnParticles(match, pj.x, pj.y, pj.z, 7, 3, [0.78, 0.32, 1.0], 0.24, 14);
          for (const s of match.survivors) {
            if (!s.alive || s.escaped) continue;
            const nvDist = Math.hypot(s.x - pj.x, s.z - pj.z);
            if (nvDist < pj.pullRadius) {
              const nvAng = Math.atan2(pj.x - s.x, pj.z - s.z);
              const nvPull = Math.min(3.5, Math.max(0.5, nvDist - 0.8));
              const nvPos = w.resolveCircleCollisions(s.x + Math.sin(nvAng) * nvPull, s.z + Math.cos(nvAng) * nvPull, 0.55, s.y);
              s.x = nvPos.x;
              s.z = nvPos.z;
              s.slowTimer = Math.max(s.slowTimer, 2.0);
              s.hallucination = Math.min(1, s.hallucination + 0.45);
              if (!hitTarget) damageSurvivor(match, s, 14, true);
            }
          }
        }
        match.projectiles.splice(pri, 1);
      }
    }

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
          const bGen = w.generators.find((g, gi) => !g.done && gi % 2 === si % 2) || w.generators.find((g) => !g.done);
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

      if (match.gatesUnlocked && Math.abs(s.z) >= w.activeLimit - 4.4 && Math.abs(s.x) <= 4.4) {
        s.escaped = true;
        s.repairActive = false;
        addEvent(match, 'sfx', { sound: 'escape' });
      }
    }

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
        slowTimer: Number(m.killer.slowTimer.toFixed(2)),
        unstoppableTimer: Number(m.killer.unstoppableTimer.toFixed(2)),
        speedBoostTimer: Number(m.killer.speedBoostTimer.toFixed(2)),
        rageTimer: Number(m.killer.rageTimer.toFixed(2)),
        bloodMeter: Math.round(m.killer.bloodMeter),
        bloodHuntTimer: Number(m.killer.bloodHuntTimer.toFixed(2)),
        voidRushActive: m.killer.voidRushActive,
        voidRushElapsed: Number(m.killer.voidRushElapsed.toFixed(2)),
        ascensionTimer: Number(m.killer.ascensionTimer.toFixed(2)),
        pursuitCharging: m.killer.pursuitCharging,
        pursuitChargeElapsed: Number(m.killer.pursuitChargeElapsed.toFixed(2)),
        activeMoveIdx: m.killer.activeMoveIdx,
        activeMoveFlash: Number(m.killer.activeMoveFlash.toFixed(2)),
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
        slowTimer: Number(s.slowTimer.toFixed(2)),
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

  function disconnectPlayer(roomCode: string, playerId: string) {
    const room = rooms.get(roomCode);
    if (!room) return;
    const slot = room.players.find((p) => p.id === playerId);
    if (!slot) return;
    slot.connected = false;
    slot.clientId = null;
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

  function handleMessage(clientId: string, msg: Record<string, unknown>) {
    const type = msg.type;
    if (type === 'ping') {
      sendRawObj(clientId, { type: 'pong', t: msg.t });
      return;
    }

    if (type === 'list_rooms') {
      const publicRooms = [];
      for (const rm of rooms.values()) {
        if (!rm.isPublic) continue;
        const connectedCount = rm.players.filter((p) => p.connected).length;
        if (connectedCount <= 0) continue;
        const host = rm.players.find((p) => p.id === rm.hostId) || rm.players[0];
        publicRooms.push({
          code: rm.code,
          hostName: host ? host.nickname : 'Host',
          phase: rm.phase,
          playerCount: rm.players.length,
          maxPlayers: MAX_ROOM_PLAYERS,
          mapId: rm.settings.mapId,
          transportMode: 'custom',
          lastHeartbeatMs: Date.now(),
        });
      }
      sendRawObj(clientId, { type: 'rooms_list', rooms: publicRooms });
      return;
    }

    if (type === 'create_room') {
      const nickname = sanitizeNick(msg.nickname);
      const requestedCode =
        typeof msg.forceCode === 'string'
          ? msg.forceCode.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4)
          : '';
      const code = requestedCode.length === 4 && !rooms.has(requestedCode) ? requestedCode : generateRoomCode();
      const playerId = makeId('p');
      const token = makeId('tok');
      const slot: PlayerSlot = {
        id: playerId,
        token,
        nickname,
        clientId,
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
        isPublic: msg.isPublic !== false,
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
      clientToSession.set(clientId, { roomCode: code, playerId });
      sendRawObj(clientId, { type: 'joined', code, playerId, token });
      broadcastRoom(room, serializeLobby(room));
      return;
    }

    if (type === 'join_room') {
      const code = typeof msg.code === 'string' ? msg.code.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4) : '';
      const room = rooms.get(code);
      if (!room) {
        sendRawObj(clientId, { type: 'error', message: `Room "${code || '????'}" not found.` });
        return;
      }
      const reqToken = typeof msg.token === 'string' ? msg.token : '';
      let slot = reqToken ? room.players.find((p) => p.token === reqToken) : undefined;
      if (slot) {
        slot.clientId = clientId;
        slot.connected = true;
        slot.disconnectedAt = 0;
        slot.nickname = sanitizeNick(msg.nickname || slot.nickname);
      } else {
        if (room.players.length >= MAX_ROOM_PLAYERS) {
          sendRawObj(clientId, { type: 'error', message: 'Room is full (max 5 players).' });
          return;
        }
        const playerId = makeId('p');
        const token = makeId('tok');
        slot = {
          id: playerId,
          token,
          nickname: sanitizeNick(msg.nickname),
          clientId,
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
      clientToSession.set(clientId, { roomCode: code, playerId: slot.id });
      sendRawObj(clientId, { type: 'joined', code, playerId: slot.id, token: slot.token });
      broadcastRoom(room, serializeLobby(room));
      if (room.phase === 'playing' && room.match) {
        sendRawObj(clientId, {
          type: 'match_start',
          roundNumber: room.roundNumber,
          mapId: room.match.mapId,
          killerPlayerId: room.match.killer.playerId,
          killerId: room.match.killer.killerId,
          killerName: room.match.killer.name,
          survivors: room.match.survivors.map((s) => ({ id: s.id, isBot: s.isBot, name: s.name, role: s.role })),
        });
      }
      return;
    }

    const sess = clientToSession.get(clientId);
    if (!sess) return;
    const room = rooms.get(sess.roomCode);
    if (!room) return;
    const slot = room.players.find((p) => p.id === sess.playerId);
    if (!slot) return;

    if (type === 'leave_room') {
      clientToSession.delete(clientId);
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
          } else if (k.stunTimer <= 0 && (k.voidRushActive || k.pursuitCharging || k.ascensionTimer > 0)) {
            if (Number.isFinite(Number(msg.rotY))) k.rotY = Number(msg.rotY);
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

  function disconnectClient(clientId: string) {
    const sess = clientToSession.get(clientId);
    clientToSession.delete(clientId);
    if (!sess) return;
    disconnectPlayer(sess.roomCode, sess.playerId);
  }

  function tick(dt: number) {
    const now = Date.now();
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
        tickMatch(room, dt);
        if (room.match) broadcastSnapshot(room);
      }
    }
  }

  function getStats() {
    return {
      rooms: rooms.size,
      players: Array.from(rooms.values()).reduce((sum, r) => sum + r.players.filter((p) => p.connected).length, 0),
    };
  }

  return {
    handleMessage,
    disconnectClient,
    tick,
    getStats,
  };
}
