import { getForsakenSharedBlocks } from '../game/forsaken3dSingleFileHtml.ts';

export interface ColliderBox {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  h: number;
  isDeck?: boolean;
}

export interface RampBox {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  yLow: number;
  yHigh: number;
  dir: 'n' | 's' | 'e' | 'w';
}

export interface PlatformBox {
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  yTop: number;
}

export interface MapDef {
  id: string;
  name: string;
  limit: number;
  desc: string;
  fog: number[];
  moon: number[];
  firePos: number[];
  fireCol: number[];
  lampCol: number[];
  playerSpawn: [number, number];
  killerSpawn: [number, number];
  genSpots: Array<[number, number]>;
}

export interface SurvivorDef {
  id: string;
  name: string;
  m1: string;
  m2: string;
  maxHp: number;
  desc: string;
}

export interface KillerDef {
  id: string;
  name: string;
  desc: string;
  move1Name: string;
  move2Name: string;
  move3Name: string;
  visor: number[];
  dmg: number;
  sprintSpeed: number;
  walkSpeed: number;
  skillCd: number;
  skill2Cd: number;
  skill3Cd: number;
}

export interface BuilderWallObj {
  id: number;
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
}

export interface BuilderTurretObj {
  id: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  radius: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  fireCd: number;
  activeGlow: number;
}

export interface SmokeCloudObj {
  x: number;
  y: number;
  z: number;
  r: number;
  life: number;
}

export interface GeneratorObj {
  x: number;
  z: number;
  progress: number;
  done: boolean;
}

export interface CollisionResult {
  x: number;
  z: number;
  hitWall: boolean;
  hitNx: number;
  hitNz: number;
}

export interface MapPhysicsWorld {
  activeMapId: string;
  activeMapDef: MapDef;
  activeLimit: number;
  exitGates: Array<{ x: number; z: number }>;
  generators: GeneratorObj[];
  colliders: ColliderBox[];
  ramps: RampBox[];
  platforms: PlatformBox[];
  builderWalls: BuilderWallObj[];
  builderTurrets: BuilderTurretObj[];
  smokeClouds: SmokeCloudObj[];
  getFloorY: (x: number, z: number, curY: number) => number;
  resolveCircleCollisions: (x: number, z: number, radius: number, footY?: number) => CollisionResult;
  hasLineOfSight: (x1: number, z1: number, x2: number, z2: number) => boolean;
  hasNavClearance: (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    pad: number,
    ignoreWall: BuilderWallObj | null,
    startY?: number,
    endY?: number
  ) => boolean;
  findBlockingBuilderWall: (x1: number, z1: number, x2: number, z2: number) => BuilderWallObj | null;
  findPath: (
    sx: number,
    sz: number,
    tx: number,
    tz: number,
    ignoreWall?: BuilderWallObj | null,
    startY?: number,
    targetY?: number
  ) => Array<{ x: number; z: number }>;
  pickRandomWanderPoint: (curX: number, curZ: number) => { x: number; z: number };
  rebuildWallNavGrid: () => void;
  placeBuilderWall: (px: number, pz: number, rotY: number, py: number, wallId: number) => BuilderWallObj;
}

const blocks = getForsakenSharedBlocks();

const rosterFactory = new Function(
  `
  ${blocks.rosterJs}
  return {
    SURVIVOR_DEFS: SURVIVOR_DEFS,
    SURVIVOR_MOVES: SURVIVOR_MOVES,
    SURVIVOR_MAP: SURVIVOR_MAP,
    KILLERS: KILLERS,
    KILLER_ORDER: KILLER_ORDER
  };
  `
);

const rosterData = rosterFactory() as {
  SURVIVOR_DEFS: SurvivorDef[];
  SURVIVOR_MOVES: Record<string, SurvivorDef>;
  SURVIVOR_MAP: Record<string, SurvivorDef>;
  KILLERS: Record<string, KillerDef>;
  KILLER_ORDER: string[];
};

export const SURVIVOR_DEFS = rosterData.SURVIVOR_DEFS;
export const SURVIVOR_MAP = rosterData.SURVIVOR_MAP;
export const KILLERS = rosterData.KILLERS;
export const KILLER_ORDER = rosterData.KILLER_ORDER;

const mapWorldFactory = new Function(
  'mapId',
  `
  var gl = { deleteBuffer: function() {} };
  var activeMapId = "camp";
  var activeMapDef = null;
  var exitGates = [];
  var generators = [];
  var smokeClouds = [];
  function pushBox() {}
  function pushCylinder() {}
  function pushSphere() {}
  function pushDome() {}
  function pushPyramid() {}
  function pushPumpkin() {}
  function pushTiltedBox() {}
  function createBufferMesh() { return null; }

  ${blocks.mapsJs}

  loadMap(mapId || "camp");

  function getRampHeightAtFn(rm, x, z) { return getRampHeightAt(rm, x, z); }

  function resolveCircleCollisions(x, z, radius, footY) {
    var fy = footY || 0;
    var nx = x, nz = z;
    var hitWall = false;
    var hitNx = 0, hitNz = 0;
    for (var iter = 0; iter < 2; iter++) {
      for (var pass = 0; pass < 3; pass++) {
        var list = pass === 0 ? colliders : (pass === 1 ? builderWalls : builderTurrets);
        for (var i = 0; i < list.length; i++) {
          var c = list[i];
          if (pass === 0 && fy >= c.h - (c.isDeck ? 0.45 : 0.28)) continue;
          var x0 = pass === 2 ? c.x - 0.52 : c.x0;
          var x1 = pass === 2 ? c.x + 0.52 : c.x1;
          var z0 = pass === 2 ? c.z - 0.52 : c.z0;
          var z1 = pass === 2 ? c.z + 0.52 : c.z1;
          var closestX = Math.max(x0, Math.min(nx, x1));
          var closestZ = Math.max(z0, Math.min(nz, z1));
          var dx = nx - closestX;
          var dz = nz - closestZ;
          var distSq = dx * dx + dz * dz;
          if (distSq < radius * radius) {
            var dist = Math.sqrt(distSq);
            hitWall = true;
            if (dist > 0.0001) {
              var push = radius - dist;
              var unx = dx / dist, unz = dz / dist;
              nx += unx * push;
              nz += unz * push;
              hitNx += unx;
              hitNz += unz;
            } else {
              var dl = Math.abs(nx - x0), dr = Math.abs(x1 - nx);
              var dt = Math.abs(nz - z0), db = Math.abs(z1 - nz);
              var m = Math.min(dl, dr, dt, db);
              if (m === dl) { nx = x0 - radius; hitNx -= 1; }
              else if (m === dr) { nx = x1 + radius; hitNx += 1; }
              else if (m === dt) { nz = z0 - radius; hitNz -= 1; }
              else { nz = z1 + radius; hitNz += 1; }
            }
          }
        }
      }
      for (var ri = 0; ri < ramps.length; ri++) {
        var rm = ramps[ri];
        var rcx = Math.max(rm.x0, Math.min(nx, rm.x1));
        var rcz = Math.max(rm.z0, Math.min(nz, rm.z1));
        var rdx = nx - rcx;
        var rdz = nz - rcz;
        var rDistSq = rdx * rdx + rdz * rdz;
        if (rDistSq < radius * radius) {
          var rSurfY = getRampHeightAtFn(rm, rcx, rcz);
          if (fy < rSurfY - 0.52) {
            var rDist = Math.sqrt(rDistSq);
            hitWall = true;
            if (rDist > 0.0001) {
              var rPush = radius - rDist;
              var runx = rdx / rDist, runz = rdz / rDist;
              nx += runx * rPush;
              nz += runz * rPush;
              hitNx += runx;
              hitNz += runz;
            } else {
              var rdl = Math.abs(nx - rm.x0), rdr = Math.abs(rm.x1 - nx);
              var rdt = Math.abs(nz - rm.z0), rdb = Math.abs(rm.z1 - nz);
              var rmin = Math.min(rdl, rdr, rdt, rdb);
              if (rmin === rdl) { nx = rm.x0 - radius; hitNx -= 1; }
              else if (rmin === rdr) { nx = rm.x1 + radius; hitNx += 1; }
              else if (rmin === rdt) { nz = rm.z0 - radius; hitNz -= 1; }
              else { nz = rm.z1 + radius; hitNz += 1; }
            }
          }
        }
      }
    }
    var hnLen = Math.hypot(hitNx, hitNz);
    if (hnLen > 0.0001) { hitNx /= hnLen; hitNz /= hnLen; }
    return { x: nx, z: nz, hitWall: hitWall, hitNx: hitNx, hitNz: hitNz };
  }

  function hasLineOfSight(x1, z1, x2, z2) {
    var steps = 14;
    for (var s = 1; s < steps; s++) {
      var t = s / steps;
      var px = x1 + (x2 - x1) * t;
      var pz = z1 + (z2 - z1) * t;
      for (var i = 0; i < colliders.length; i++) {
        var c = colliders[i];
        if (c.h > 1.8 && px >= c.x0 && px <= c.x1 && pz >= c.z0 && pz <= c.z1) return false;
      }
      for (var si = 0; si < smokeClouds.length; si++) {
        var sc = smokeClouds[si];
        if (Math.hypot(px - sc.x, pz - sc.z) < sc.r) return false;
      }
    }
    return true;
  }

  function placeBuilderWall(px, pz, rotY, py, wallId) {
    var dist = 2.25;
    var bLim = (activeLimit || 62) - 5;
    var wx = Math.max(-bLim, Math.min(bLim, px + Math.sin(rotY) * dist));
    var wz = Math.max(-bLim, Math.min(bLim, pz + Math.cos(rotY) * dist));
    var verticalWall = Math.abs(Math.sin(rotY)) > Math.abs(Math.cos(rotY));
    var ww = verticalWall ? 0.95 : 4.6;
    var wd = verticalWall ? 4.6 : 0.95;
    var wy = getFloorY(wx, wz, py || 0);
    if (builderWalls.length >= 3) builderWalls.shift();
    var wObj = {
      id: wallId,
      x: wx, y: wy, z: wz,
      w: ww, d: wd, h: 1.65,
      x0: wx - ww / 2, x1: wx + ww / 2,
      z0: wz - wd / 2, z1: wz + wd / 2,
      hp: 2, maxHp: 2,
      hitFlash: 0
    };
    builderWalls.push(wObj);
    rebuildWallNavGrid();
    return wObj;
  }

  return {
    MAP_DEFS: MAP_DEFS,
    MAP_ORDER: MAP_ORDER,
    activeMapId: activeMapId,
    activeMapDef: activeMapDef,
    activeLimit: activeLimit,
    exitGates: exitGates,
    generators: generators,
    colliders: colliders,
    ramps: ramps,
    platforms: platforms,
    builderWalls: builderWalls,
    builderTurrets: builderTurrets,
    smokeClouds: smokeClouds,
    getFloorY: getFloorY,
    resolveCircleCollisions: resolveCircleCollisions,
    hasLineOfSight: hasLineOfSight,
    hasNavClearance: hasNavClearance,
    findBlockingBuilderWall: findBlockingBuilderWall,
    findPath: findPath,
    pickRandomWanderPoint: pickRandomWanderPoint,
    rebuildWallNavGrid: rebuildWallNavGrid,
    placeBuilderWall: placeBuilderWall
  };
  `
);

const staticMapMeta = mapWorldFactory('camp') as {
  MAP_DEFS: Record<string, MapDef>;
  MAP_ORDER: string[];
};

export const MAP_DEFS = staticMapMeta.MAP_DEFS;
export const MAP_ORDER = staticMapMeta.MAP_ORDER;

export function createMapWorld(mapId: string): MapPhysicsWorld {
  return mapWorldFactory(mapId) as MapPhysicsWorld;
}
