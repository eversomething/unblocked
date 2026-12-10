export function buildSkywardObbySingleFileHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>SKYWARD OBBY</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #0b101b;
    color: #f8fafc;
    font-family: "Trebuchet MS", "Segoe UI", system-ui, -apple-system, sans-serif;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  .game-shell {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 8px;
    gap: 8px;
  }
  .stage-box {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    flex: 1 1 auto;
    min-height: 0;
  }
  canvas {
    display: block;
    max-width: 100%;
    max-height: 100%;
    aspect-ratio: 480 / 640;
    background: #0f172a;
    border-radius: 10px;
    border: 2px solid #1e293b;
    outline: none;
  }
  .controls-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 480px;
    padding: 2px 4px;
    gap: 8px;
    flex-shrink: 0;
  }
  .btn-row {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .ui-btn {
    background: #172033;
    color: #e2e8f0;
    border: 1px solid #2d3b59;
    border-radius: 6px;
    padding: 6px 10px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    white-space: nowrap;
  }
  .ui-btn:hover { background: #22304d; border-color: #4b6190; }
  .ui-btn:active { transform: translateY(1px); }
  .hint-text {
    font-size: 11px;
    color: #94a3b8;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .touch-pad {
    display: none;
    width: 100%;
    max-width: 480px;
    justify-content: space-between;
    align-items: center;
    padding: 2px 6px;
    flex-shrink: 0;
  }
  .touch-pad.visible { display: flex; }
  .pad-group { display: flex; gap: 8px; }
  .pad-btn {
    width: 58px;
    height: 48px;
    background: #172033;
    color: #fbbf24;
    border: 1px solid #334155;
    border-radius: 10px;
    font-size: 18px;
    font-weight: 800;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    touch-action: manipulation;
  }
  .pad-btn.jump-btn {
    width: 92px;
    background: #1e293b;
    color: #38bdf8;
    font-size: 13px;
    letter-spacing: 0.04em;
  }
  .pad-btn:active { background: #2c3c5c; }
  @media (pointer: coarse) {
    .touch-pad { display: flex; }
    .hint-text { display: none; }
  }
</style>
</head>
<body>
<div class="game-shell">
  <div class="stage-box">
    <canvas id="game" width="480" height="640" tabindex="0" aria-label="Skyward Obby Tower Game"></canvas>
  </div>
  <div class="touch-pad" id="touch-pad">
    <div class="pad-group">
      <button type="button" class="pad-btn" id="btn-left" aria-label="Move Left">&#9664;</button>
      <button type="button" class="pad-btn" id="btn-right" aria-label="Move Right">&#9654;</button>
    </div>
    <button type="button" class="pad-btn jump-btn" id="btn-jump" aria-label="Jump">JUMP</button>
  </div>
  <div class="controls-bar">
    <span class="hint-text">A/D OR ARROWS MOVE · SPACE JUMP · R RESET</span>
    <div class="btn-row">
      <button type="button" class="ui-btn" id="btn-pad">PAD</button>
      <button type="button" class="ui-btn" id="btn-sound">SOUND: ON</button>
      <button type="button" class="ui-btn" id="btn-menu">MENU</button>
    </div>
  </div>
</div>

<script>
(function() {
  "use strict";

  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var btnSound = document.getElementById("btn-sound");
  var btnMenu = document.getElementById("btn-menu");
  var btnPad = document.getElementById("btn-pad");
  var touchPad = document.getElementById("touch-pad");
  var btnLeft = document.getElementById("btn-left");
  var btnRight = document.getElementById("btn-right");
  var btnJump = document.getElementById("btn-jump");

  var W = 480;
  var H = 640;

  function safeGet(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) {}
  }

  // ---- Synthesized Web Audio SFX ----
  var SFX = (function() {
    var actx = null;
    var muted = false;

    function ctxReady() {
      if (muted) return null;
      if (!actx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (C) actx = new C();
      }
      if (actx && actx.state === "suspended") {
        actx.resume().catch(function(){});
      }
      return actx;
    }

    function beep(f1, f2, dur, type, vol, delay) {
      var c = ctxReady();
      if (!c) return;
      var t0 = c.currentTime + (delay || 0);
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || "triangle";
      osc.frequency.setValueAtTime(f1, t0);
      if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t0 + dur);
      g.gain.setValueAtTime(vol || 0.08, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    }

    return {
      unlock: ctxReady,
      toggleMute: function() {
        muted = !muted;
        btnSound.textContent = "SOUND: " + (muted ? "OFF" : "ON");
      },
      jump: function() { beep(260, 520, 0.11, "sine", 0.09); },
      bounce: function() { beep(220, 840, 0.22, "triangle", 0.11); },
      coin: function() { beep(987, 1318, 0.09, "square", 0.06); beep(1318, 1567, 0.11, "square", 0.05, 0.06); },
      checkpoint: function() { beep(523, 659, 0.09, "triangle", 0.09); beep(784, 1046, 0.16, "triangle", 0.09, 0.08); },
      oof: function() { beep(240, 75, 0.22, "sawtooth", 0.09); },
      win: function() {
        var notes = [523, 659, 784, 1046, 1318];
        for (var i = 0; i < notes.length; i++) {
          beep(notes[i], notes[i] * 1.02, 0.14, "triangle", 0.09, i * 0.08);
        }
      }
    };
  })();

  // ---- Blocky Character Skins (Roblox-Inspired) ----
  var SKINS = [
    { id: "classic", name: "Builder",  cost: 0,  head: "#FACC15", torso: "#2563EB", legs: "#22C55E", trim: "#FFFFFF" },
    { id: "crimson", name: "Blaze",    cost: 15, head: "#FDE047", torso: "#DC2626", legs: "#1E293B", trim: "#F97316" },
    { id: "cyber",   name: "Cyber",    cost: 30, head: "#E2E8F0", torso: "#0EA5E9", legs: "#0F172A", trim: "#38BDF8" },
    { id: "emerald", name: "Emerald",  cost: 45, head: "#FEF08A", torso: "#059669", legs: "#064E3B", trim: "#34D399" },
    { id: "royal",   name: "Monarch",  cost: 70, head: "#FBBF24", torso: "#7C3AED", legs: "#312E81", trim: "#FDE047" }
  ];

  // ---- Persistent Player Profile ----
  var coins = parseInt(safeGet("skyward_coins") || "0", 10) || 0;
  var bestTime = parseFloat(safeGet("skyward_best_time") || "0") || 0;
  var bestHeight = parseInt(safeGet("skyward_best_height") || "0", 10) || 0;
  var totalWins = parseInt(safeGet("skyward_wins") || "0", 10) || 0;
  var unlockedSkins = {};
  try {
    var rawSkins = JSON.parse(safeGet("skyward_skins") || '{"classic":true}');
    if (rawSkins && typeof rawSkins === "object") unlockedSkins = rawSkins;
  } catch (e) { unlockedSkins = { classic: true }; }
  unlockedSkins.classic = true;
  var activeSkinId = safeGet("skyward_active_skin") || "classic";
  if (!unlockedSkins[activeSkinId]) activeSkinId = "classic";

  function saveProfile() {
    safeSet("skyward_coins", String(coins));
    safeSet("skyward_best_time", String(bestTime));
    safeSet("skyward_best_height", String(bestHeight));
    safeSet("skyward_wins", String(totalWins));
    safeSet("skyward_skins", JSON.stringify(unlockedSkins));
    safeSet("skyward_active_skin", activeSkinId);
  }

  function getSkin() {
    for (var i = 0; i < SKINS.length; i++) {
      if (SKINS[i].id === activeSkinId) return SKINS[i];
    }
    return SKINS[0];
  }

  // ---- Tower Stage Palettes ----
  var SECTION_THEMES = [
    { name: "Sky Plaza",      fill: "#38BDF8", top: "#BAE6FD", accent: "#0284C7" },
    { name: "Coral Steps",    fill: "#FB7185", top: "#FECDD3", accent: "#E11D48" },
    { name: "Emerald Spire",  fill: "#34D399", top: "#A7F3D0", accent: "#059669" },
    { name: "Amber Foundry",  fill: "#FBBF24", top: "#FDE68A", accent: "#D97706" },
    { name: "Violet Vault",   fill: "#A78BFA", top: "#DDD6FE", accent: "#7C3AED" },
    { name: "Summit Crown",   fill: "#F472B6", top: "#FBCFE8", accent: "#DB2777" }
  ];

  // ---- Game State ----
  // MENU | PLAYING | VICTORY | GAME_OVER
  var state = "MENU";
  var mode = "TOWER"; // TOWER | ENDLESS
  var clock = 0;

  var platforms = [];
  var hazards = [];   // static kill-bricks & rotating laser sweepers
  var coinItems = [];
  var checkpoints = [];
  var particles = [];
  var portal = null;

  var towerTopY = 0;
  var groundY = 580;
  var generatedUpToY = 580;
  var nextSectionIdx = 0;
  var lavaY = 760;
  var towerTimer = 120;
  var runTime = 0;
  var currentHeightM = 0;
  var respawnPos = { x: 240, y: 530 };
  var cameraY = 0;
  var screenShake = 0;

  // Player Physics
  var player = {
    x: 226,
    y: 532,
    w: 24,
    h: 34,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: false,
    coyoteTimer: 0,
    jumpBuffer: 0,
    onPlatform: null,
    walkCycle: 0,
    squashX: 1,
    squashY: 1,
    deadTimer: 0
  };

  var keys = { left: false, right: false, jumpHeld: false };

  // ---- Procedural Obby Generator ----
  // Generates crisp, guaranteed-reachable Roblox-style obstacle stages stacked vertically!
  function addStudPlatform(x, y, w, h, theme, opts) {
    opts = opts || {};
    platforms.push({
      x: x,
      y: y,
      w: w,
      h: h,
      baseX: x,
      baseY: y,
      theme: theme,
      type: opts.type || "solid", // solid | moving | conveyor | crumble | bounce
      moveAxis: opts.moveAxis || "x",
      moveRange: opts.moveRange || 0,
      moveSpeed: opts.moveSpeed || 1.6,
      phase: opts.phase || 0,
      conveyorSpeed: opts.conveyorSpeed || 0,
      crumbleState: "IDLE", // IDLE | SHAKING | GONE
      crumbleTimer: 0,
      dx: 0,
      dy: 0
    });
  }

  function addCoin(x, y) {
    coinItems.push({ x: x, y: y, r: 8, collected: false, bobOffset: Math.random() * Math.PI * 2 });
  }

  function generateSection(startY, sectionIndex) {
    var theme = SECTION_THEMES[sectionIndex % SECTION_THEMES.length];
    var y = startY;
    var side = sectionIndex % 2 === 0 ? 1 : -1;

    // Checkpoint floor at start of every section (except base floor)
    if (sectionIndex > 0) {
      var cpX = sectionIndex % 2 === 0 ? 40 : 300;
      addStudPlatform(cpX, y, 140, 20, theme, { type: "solid" });
      checkpoints.push({
        x: cpX + 54,
        y: y - 34,
        w: 32,
        h: 34,
        activated: false,
        stageNum: sectionIndex + 1,
        theme: theme
      });
      y -= 74;
    }

    // Choose one of 6 distinct Obby pattern archetypes for variety
    var pattern = (sectionIndex === 0) ? 0 : Math.floor(Math.random() * 6);

    if (pattern === 0) {
      // Staircase + Neon Kill-Brick Jump
      var steps = [
        { x: 50,  w: 115 },
        { x: 205, w: 115 },
        { x: 320, w: 115 },
        { x: 165, w: 140, killBar: true },
        { x: 35,  w: 110 }
      ];
      for (var i = 0; i < steps.length; i++) {
        var st = steps[i];
        addStudPlatform(st.x, y, st.w, 18, theme);
        if (st.killBar) {
          hazards.push({ type: "bar", x: st.x + 56, y: y - 10, w: 28, h: 10 });
        }
        if (i % 2 === 1) addCoin(st.x + st.w / 2, y - 28);
        y -= 72;
      }
    } else if (pattern === 1) {
      // Conveyor Rush
      addStudPlatform(40, y, 170, 18, theme, { type: "conveyor", conveyorSpeed: 105 });
      addCoin(125, y - 28);
      y -= 72;
      addStudPlatform(250, y, 185, 18, theme, { type: "conveyor", conveyorSpeed: -115 });
      hazards.push({ type: "bar", x: 332, y: y - 10, w: 24, h: 10 });
      y -= 72;
      addStudPlatform(60, y, 165, 18, theme, { type: "conveyor", conveyorSpeed: 120 });
      addCoin(140, y - 28);
      y -= 74;
      addStudPlatform(240, y, 120, 18, theme);
      y -= 72;
    } else if (pattern === 2) {
      // Crumbling Glass Pads
      addStudPlatform(60, y, 90, 16, theme, { type: "crumble" });
      addCoin(105, y - 26);
      y -= 68;
      addStudPlatform(195, y, 90, 16, theme, { type: "crumble" });
      y -= 68;
      addStudPlatform(330, y, 90, 16, theme, { type: "crumble" });
      addCoin(375, y - 26);
      y -= 68;
      addStudPlatform(190, y, 100, 16, theme, { type: "crumble" });
      y -= 72;
      addStudPlatform(60, y, 115, 18, theme);
      y -= 70;
    } else if (pattern === 3) {
      // Bounce Pad Spire
      addStudPlatform(45, y, 105, 18, theme, { type: "bounce" });
      addCoin(97, y - 62);
      addCoin(97, y - 104);
      y -= 136;
      addStudPlatform(210, y, 120, 18, theme);
      hazards.push({ type: "bar", x: 258, y: y - 10, w: 24, h: 10 });
      y -= 72;
      addStudPlatform(330, y, 100, 18, theme, { type: "bounce" });
      addCoin(380, y - 70);
      y -= 132;
      addStudPlatform(165, y, 125, 18, theme);
      y -= 72;
    } else if (pattern === 4) {
      // Moving Platform Crossing
      addStudPlatform(140, y, 105, 18, theme, { type: "moving", moveAxis: "x", moveRange: 105, moveSpeed: 1.7, phase: 0 });
      addCoin(240, y - 30);
      y -= 74;
      addStudPlatform(210, y, 100, 18, theme, { type: "moving", moveAxis: "x", moveRange: 115, moveSpeed: 2.0, phase: 1.8 });
      y -= 74;
      addStudPlatform(75, y, 115, 18, theme, { type: "moving", moveAxis: "y", moveRange: 26, moveSpeed: 2.1, phase: 0.7 });
      addCoin(132, y - 42);
      y -= 76;
      addStudPlatform(240, y, 120, 18, theme);
      y -= 72;
    } else {
      // Sweeper Laser Gauntlet
      addStudPlatform(60, y, 360, 18, theme);
      hazards.push({ type: "sweeper", cx: 240, cy: y - 22, len: 52, angle: 0, speed: 2.4 * side });
      addCoin(160, y - 34);
      addCoin(320, y - 34);
      y -= 74;
      addStudPlatform(45, y, 110, 18, theme);
      addStudPlatform(325, y, 110, 18, theme);
      y -= 72;
      addStudPlatform(155, y, 170, 18, theme);
      hazards.push({ type: "sweeper", cx: 240, cy: y - 22, len: 46, angle: 1.5, speed: -2.7 * side });
      y -= 74;
    }

    return y;
  }

  function buildWorld(selectedMode) {
    mode = selectedMode;
    platforms = [];
    hazards = [];
    coinItems = [];
    checkpoints = [];
    particles = [];
    portal = null;

    groundY = 580;
    addStudPlatform(0, groundY, W, 60, SECTION_THEMES[0], { type: "solid" });

    var y = groundY - 76;
    nextSectionIdx = 0;

    if (mode === "TOWER") {
      for (var s = 0; s < 6; s++) {
        y = generateSection(y, s);
        nextSectionIdx = s + 1;
      }
      // Summit Victory Platform
      var sumTheme = SECTION_THEMES[5];
      addStudPlatform(120, y, 240, 22, sumTheme, { type: "solid" });
      portal = { x: 240, y: y - 48, r: 28 };
      towerTopY = y;
      generatedUpToY = y;
      towerTimer = 120;
    } else {
      for (var e = 0; e < 4; e++) {
        y = generateSection(y, e);
        nextSectionIdx = e + 1;
      }
      generatedUpToY = y;
      towerTopY = -999999;
      lavaY = groundY + 180;
    }

    respawnPos = { x: 228, y: groundY - player.h - 4 };
    spawnPlayerAtCheckpoint();
    runTime = 0;
    currentHeightM = 0;
    cameraY = Math.max(-999999, player.y - H * 0.62);
  }

  function spawnPlayerAtCheckpoint() {
    player.x = respawnPos.x;
    player.y = respawnPos.y;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.coyoteTimer = 0;
    player.jumpBuffer = 0;
    player.onPlatform = null;
    player.squashX = 1;
    player.squashY = 1;
    player.deadTimer = 0;
  }

  function emitParticles(x, y, color, count, speed) {
    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = (0.3 + Math.random() * 0.7) * (speed || 150);
      particles.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 40,
        size: 3 + Math.random() * 4,
        color: color,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75
      });
    }
  }

  function killPlayer() {
    if (player.deadTimer > 0) return;
    SFX.oof();
    screenShake = 0.25;
    var sk = getSkin();
    emitParticles(player.x + player.w / 2, player.y + player.h / 2, sk.torso, 14, 210);
    emitParticles(player.x + player.w / 2, player.y + player.h / 2, sk.head, 8, 180);

    if (mode === "ENDLESS") {
      state = "GAME_OVER";
      if (currentHeightM > bestHeight) {
        bestHeight = currentHeightM;
        saveProfile();
      }
    } else {
      player.deadTimer = 0.45;
    }
  }

  // ---- Update Loop ----
  function update(dt) {
    clock += dt;
    if (screenShake > 0) screenShake = Math.max(0, screenShake - dt);

    // Update particles
    for (var p = particles.length - 1; p >= 0; p--) {
      var pt = particles[p];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(p, 1);
    }

    if (state !== "PLAYING") return;

    runTime += dt;

    if (mode === "TOWER") {
      towerTimer -= dt;
      if (towerTimer <= 0) {
        towerTimer = 0;
        state = "GAME_OVER";
        return;
      }
    } else {
      // Endless mode: generate more tower above & raise lava
      while (generatedUpToY > player.y - 900) {
        generatedUpToY = generateSection(generatedUpToY, nextSectionIdx);
        nextSectionIdx++;
      }
      var lavaSpeed = Math.min(82, 34 + currentHeightM * 0.28);
      lavaY -= lavaSpeed * dt;
      // Keep lava within reasonable chase distance so falling behind is tense
      if (lavaY > player.y + 430) {
        lavaY = player.y + 430;
      }
    }

    // Update Platforms (moving + crumbling)
    for (var i = 0; i < platforms.length; i++) {
      var pl = platforms[i];
      var prevX = pl.x;
      var prevY = pl.y;
      if (pl.type === "moving") {
        var offset = Math.sin(clock * pl.moveSpeed + pl.phase) * pl.moveRange;
        if (pl.moveAxis === "x") {
          pl.x = Math.max(8, Math.min(W - pl.w - 8, pl.baseX + offset));
        } else {
          pl.y = pl.baseY + offset;
        }
      } else if (pl.type === "crumble") {
        if (pl.crumbleState === "SHAKING") {
          pl.crumbleTimer -= dt;
          if (pl.crumbleTimer <= 0) {
            pl.crumbleState = "GONE";
            pl.crumbleTimer = 2.0;
            emitParticles(pl.x + pl.w / 2, pl.y + 8, pl.theme.fill, 8, 90);
          }
        } else if (pl.crumbleState === "GONE") {
          pl.crumbleTimer -= dt;
          if (pl.crumbleTimer <= 0) {
            pl.crumbleState = "IDLE";
          }
        }
      }
      pl.dx = pl.x - prevX;
      pl.dy = pl.y - prevY;
    }

    // Update Sweeper Hazards
    for (var h = 0; h < hazards.length; h++) {
      if (hazards[h].type === "sweeper") {
        hazards[h].angle += hazards[h].speed * dt;
      }
    }

    // Respawn delay in Tower mode
    if (player.deadTimer > 0) {
      player.deadTimer -= dt;
      if (player.deadTimer <= 0) {
        spawnPlayerAtCheckpoint();
      }
      return;
    }

    // Carry player with moving/conveyor platform
    if (player.grounded && player.onPlatform) {
      if (player.onPlatform.crumbleState !== "GONE") {
        player.x += player.onPlatform.dx;
        player.y += player.onPlatform.dy;
        if (player.onPlatform.type === "conveyor") {
          player.x += player.onPlatform.conveyorSpeed * dt;
        }
      }
    }

    // Horizontal input
    var moveDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    var targetVx = moveDir * 245;
    var accel = player.grounded ? 1900 : 1350;
    if (player.vx < targetVx) player.vx = Math.min(targetVx, player.vx + accel * dt);
    else if (player.vx > targetVx) player.vx = Math.max(targetVx, player.vx - accel * dt);

    if (moveDir !== 0) {
      player.facing = moveDir;
      if (player.grounded) player.walkCycle += dt * 13;
    } else {
      player.walkCycle = 0;
    }

    // Coyote time & Jump buffer
    if (player.grounded) player.coyoteTimer = 0.10;
    else player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);

    if (player.jumpBuffer > 0) player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.vy = -515;
      player.grounded = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
      player.onPlatform = null;
      player.squashX = 0.80;
      player.squashY = 1.22;
      SFX.jump();
      emitParticles(player.x + player.w / 2, player.y + player.h, "#E2E8F0", 5, 70);
    }

    // Variable jump height
    if (!keys.jumpHeld && player.vy < -210) {
      player.vy += 1800 * dt;
    }

    // Gravity
    player.vy = Math.min(760, player.vy + 1320 * dt);

    // Move X
    player.x += player.vx * dt;
    if (player.x < 4) { player.x = 4; player.vx = 0; }
    if (player.x + player.w > W - 4) { player.x = W - 4 - player.w; player.vx = 0; }

    // Move Y & Platform Landing (one-way top-landing for clean vertical obby climbing!)
    var prevBottom = player.y + player.h;
    player.y += player.vy * dt;
    var newBottom = player.y + player.h;
    var wasGrounded = player.grounded;
    player.grounded = false;
    player.onPlatform = null;

    if (player.vy >= 0) {
      for (var j = 0; j < platforms.length; j++) {
        var plat = platforms[j];
        if (plat.crumbleState === "GONE") continue;
        var overlapX = (player.x + player.w - 3 > plat.x) && (player.x + 3 < plat.x + plat.w);
        if (overlapX && prevBottom <= plat.y + 8 && newBottom >= plat.y) {
          player.y = plat.y - player.h;
          player.vy = 0;
          player.grounded = true;
          player.onPlatform = plat;
          if (!wasGrounded) {
            player.squashX = 1.18;
            player.squashY = 0.84;
          }
          if (plat.type === "bounce") {
            player.vy = -730;
            player.grounded = false;
            player.onPlatform = null;
            player.squashX = 0.76;
            player.squashY = 1.28;
            SFX.bounce();
            emitParticles(player.x + player.w / 2, plat.y, "#4ADE80", 9, 130);
          } else if (plat.type === "crumble" && plat.crumbleState === "IDLE") {
            plat.crumbleState = "SHAKING";
            plat.crumbleTimer = 0.55;
          }
          break;
        }
      }
    }

    // Recover squash/stretch smoothly
    player.squashX += (1 - player.squashX) * Math.min(1, dt * 14);
    player.squashY += (1 - player.squashY) * Math.min(1, dt * 14);

    // Track Altitude
    var altM = Math.max(0, Math.floor((groundY - (player.y + player.h)) / 24));
    if (altM > currentHeightM) currentHeightM = altM;

    // Check Lava in Endless Mode
    if (mode === "ENDLESS" && player.y + player.h > lavaY + 6) {
      killPlayer();
      return;
    }

    // Fall safety reset in Tower mode
    if (mode === "TOWER" && player.y > groundY + 120) {
      killPlayer();
      return;
    }

    // Check Hazards
    var px = player.x + 4;
    var py = player.y + 4;
    var pw = player.w - 8;
    var ph = player.h - 6;

    for (var hz = 0; hz < hazards.length; hz++) {
      var haz = hazards[hz];
      if (haz.type === "bar") {
        if (px < haz.x + haz.w && px + pw > haz.x && py < haz.y + haz.h && py + ph > haz.y) {
          killPlayer();
          return;
        }
      } else if (haz.type === "sweeper") {
        // Sample 5 points along rotating laser arm
        var hit = false;
        for (var seg = -1; seg <= 1; seg += 0.25) {
          var sx = haz.cx + Math.cos(haz.angle) * haz.len * seg;
          var sy = haz.cy + Math.sin(haz.angle) * haz.len * seg;
          if (sx >= px && sx <= px + pw && sy >= py && sy <= py + ph) {
            hit = true;
            break;
          }
        }
        if (hit) {
          killPlayer();
          return;
        }
      }
    }

    // Check Coins
    var pcx = player.x + player.w / 2;
    var pcy = player.y + player.h / 2;
    for (var c = 0; c < coinItems.length; c++) {
      var cn = coinItems[c];
      if (cn.collected) continue;
      var dx = pcx - cn.x;
      var dy = pcy - cn.y;
      if (dx * dx + dy * dy < 440) {
        cn.collected = true;
        coins++;
        saveProfile();
        SFX.coin();
        emitParticles(cn.x, cn.y, "#FACC15", 8, 120);
      }
    }

    // Check Checkpoints
    for (var cp = 0; cp < checkpoints.length; cp++) {
      var chk = checkpoints[cp];
      if (!chk.activated &&
          player.x + player.w > chk.x && player.x < chk.x + chk.w &&
          player.y + player.h > chk.y && player.y < chk.y + chk.h) {
        chk.activated = true;
        respawnPos = { x: chk.x + 4, y: chk.y + chk.h - player.h - 2 };
        SFX.checkpoint();
        emitParticles(chk.x + 16, chk.y + 10, "#34D399", 14, 150);
      }
    }

    // Check Summit Portal (Tower Victory)
    if (mode === "TOWER" && portal) {
      var pdx = pcx - portal.x;
      var pdy = pcy - portal.y;
      if (pdx * pdx + pdy * pdy < 1100) {
        state = "VICTORY";
        totalWins++;
        coins += 25;
        if (bestTime === 0 || runTime < bestTime) bestTime = runTime;
        saveProfile();
        SFX.win();
        emitParticles(portal.x, portal.y, "#FACC15", 28, 260);
        emitParticles(portal.x, portal.y, "#38BDF8", 22, 240);
      }
    }

    // Smooth vertical camera
    var targetCamY = player.y - H * 0.58;
    if (mode === "TOWER") {
      targetCamY = Math.min(groundY - H + 60, Math.max(towerTopY - 190, targetCamY));
    } else {
      targetCamY = Math.min(groundY - H + 60, targetCamY);
    }
    cameraY += (targetCamY - cameraY) * Math.min(1, dt * 8);
  }

  // ---- Rendering ----
  function drawStudPlatform(pl) {
    if (pl.crumbleState === "GONE") {
      // Faint ghost outline so player knows where pad respawns
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(pl.x, pl.y, pl.w, pl.h);
      ctx.setLineDash([]);
      return;
    }

    var drawX = pl.x + (pl.crumbleState === "SHAKING" ? (Math.random() - 0.5) * 4 : 0);
    var drawY = pl.y;

    var mainCol = pl.theme.fill;
    var topCol = pl.theme.top;
    if (pl.type === "bounce") { mainCol = "#22C55E"; topCol = "#BBF7D0"; }
    else if (pl.type === "conveyor") { mainCol = "#334155"; topCol = "#64748B"; }
    else if (pl.type === "crumble") { mainCol = "#94A3B8"; topCol = "#E2E8F0"; }

    // Block body
    ctx.fillStyle = mainCol;
    ctx.fillRect(drawX, drawY, pl.w, pl.h);

    // Top bevel highlight
    ctx.fillStyle = topCol;
    ctx.fillRect(drawX, drawY, pl.w, 4);

    // Roblox-style stud bumps along top
    if (pl.type !== "conveyor") {
      ctx.fillStyle = topCol;
      for (var sx = drawX + 6; sx < drawX + pl.w - 8; sx += 16) {
        ctx.fillRect(sx, drawY - 3, 8, 3);
      }
    } else {
      // Animated conveyor chevrons
      var dir = pl.conveyorSpeed > 0 ? 1 : -1;
      var shift = ((clock * 55 * dir) % 18 + 18) % 18;
      ctx.fillStyle = "#FACC15";
      for (var cx = drawX + 6 + shift; cx < drawX + pl.w - 8; cx += 18) {
        ctx.fillRect(cx, drawY + 6, 6, 5);
      }
    }

    // Bounce spring coils
    if (pl.type === "bounce") {
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(drawX + 12, drawY - 5, pl.w - 24, 3);
    }

    // Bottom shadow edge
    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(drawX, drawY + pl.h - 4, pl.w, 4);
  }

  function drawPlayer() {
    if (player.deadTimer > 0) return;
    var sk = getSkin();
    var cx = player.x + player.w / 2;
    var by = player.y + player.h;

    ctx.save();
    ctx.translate(cx, by);
    ctx.scale(player.squashX, player.squashY);

    var swing = Math.sin(player.walkCycle) * 4;

    // Legs (two blocky legs)
    ctx.fillStyle = sk.legs;
    ctx.fillRect(-8, -11 + swing * 0.4, 7, 11 - swing * 0.4);
    ctx.fillRect(1, -11 - swing * 0.4, 7, 11 + swing * 0.4);

    // Torso
    ctx.fillStyle = sk.torso;
    ctx.fillRect(-9, -23, 18, 13);
    // Chest stripe accent
    ctx.fillStyle = sk.trim;
    ctx.fillRect(-9, -18, 18, 3);

    // Arms
    ctx.fillStyle = sk.head;
    ctx.fillRect(-13, -23 - swing * 0.5, 4, 11);
    ctx.fillRect(9, -23 + swing * 0.5, 4, 11);

    // Blocky Head
    ctx.fillStyle = sk.head;
    ctx.fillRect(-7, -34, 14, 11);

    // Eyes facing direction
    var eyeOff = player.facing * 2;
    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-3 + eyeOff, -31, 2.5, 3);
    ctx.fillRect(2 + eyeOff, -31, 2.5, 3);

    ctx.restore();
  }

  function renderBackground() {
    var grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#0B132B");
    grad.addColorStop(0.55, "#162447");
    grad.addColorStop(1, "#1F335E");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle parallax stars/lights
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    for (var i = 0; i < 24; i++) {
      var sx = (i * 73 + 29) % W;
      var sy = ((i * 119 - cameraY * 0.18) % H + H) % H;
      ctx.fillRect(sx, sy, (i % 3) + 1, (i % 3) + 1);
    }

    // Tower side guide rails
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.fillRect(0, 0, 6, H);
    ctx.fillRect(W - 6, 0, 6, H);
  }

  // Clickable UI zones for Canvas Menu / Shop / Victory
  var hitRegions = [];

  function drawButton(id, x, y, w, h, label, bg, fg) {
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.fillStyle = fg;
    ctx.font = "bold 15px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, x + w / 2, y + h / 2);
    hitRegions.push({ id: id, x: x, y: y, w: w, h: h });
  }

  function render() {
    hitRegions = [];
    renderBackground();

    ctx.save();
    var shakeX = screenShake > 0 ? (Math.random() - 0.5) * 6 : 0;
    var shakeY = screenShake > 0 ? (Math.random() - 0.5) * 6 : 0;
    ctx.translate(shakeX, -cameraY + shakeY);

    // Platforms
    for (var i = 0; i < platforms.length; i++) {
      var pl = platforms[i];
      if (pl.y + pl.h < cameraY - 60 || pl.y > cameraY + H + 60) continue;
      drawStudPlatform(pl);
    }

    // Checkpoints
    for (var cp = 0; cp < checkpoints.length; cp++) {
      var chk = checkpoints[cp];
      ctx.fillStyle = "#475569";
      ctx.fillRect(chk.x + 14, chk.y + 4, 4, 30);
      ctx.fillStyle = chk.activated ? "#22C55E" : "#F59E0B";
      ctx.beginPath();
      ctx.moveTo(chk.x + 18, chk.y + 4);
      ctx.lineTo(chk.x + 36, chk.y + 11);
      ctx.lineTo(chk.x + 18, chk.y + 18);
      ctx.closePath();
      ctx.fill();
    }

    // Summit Portal
    if (portal) {
      var pulse = 4 * Math.sin(clock * 5);
      ctx.fillStyle = "rgba(56, 189, 248, 0.25)";
      ctx.beginPath();
      ctx.arc(portal.x, portal.y, portal.r + 10 + pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(portal.x, portal.y, portal.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 12px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("GOAL", portal.x, portal.y + 4);
    }

    // Hazards
    for (var hz = 0; hz < hazards.length; hz++) {
      var haz = hazards[hz];
      if (haz.type === "bar") {
        ctx.fillStyle = "#EF4444";
        ctx.fillRect(haz.x, haz.y, haz.w, haz.h);
        ctx.fillStyle = "#FCA5A5";
        ctx.fillRect(haz.x + 2, haz.y + 2, haz.w - 4, 3);
      } else if (haz.type === "sweeper") {
        var ex = haz.cx + Math.cos(haz.angle) * haz.len;
        var ey = haz.cy + Math.sin(haz.angle) * haz.len;
        var sx = haz.cx - Math.cos(haz.angle) * haz.len;
        var sy = haz.cy - Math.sin(haz.angle) * haz.len;
        ctx.strokeStyle = "#EF4444";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.strokeStyle = "#FECACA";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
        ctx.fillStyle = "#1E293B";
        ctx.beginPath();
        ctx.arc(haz.cx, haz.cy, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Coins
    for (var c = 0; c < coinItems.length; c++) {
      var cn = coinItems[c];
      if (cn.collected) continue;
      var cy = cn.y + Math.sin(clock * 4 + cn.bobOffset) * 3;
      ctx.fillStyle = "#FACC15";
      ctx.beginPath();
      ctx.arc(cn.x, cy, cn.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FEF08A";
      ctx.fillRect(cn.x - 2, cy - 4, 4, 8);
    }

    // Player
    if (state !== "MENU") {
      drawPlayer();
    }

    // Particles
    for (var p = 0; p < particles.length; p++) {
      var pt = particles[p];
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    // Rising Lava in Endless Mode
    if (mode === "ENDLESS" && state !== "MENU") {
      ctx.fillStyle = "rgba(239, 68, 68, 0.85)";
      ctx.fillRect(0, lavaY, W, 900);
      ctx.fillStyle = "#FACC15";
      ctx.fillRect(0, lavaY, W, 6);
    }

    ctx.restore();

    // ---- Top HUD (during active play) ----
    if (state === "PLAYING") {
      ctx.fillStyle = "rgba(15, 23, 42, 0.82)";
      ctx.fillRect(10, 10, W - 20, 40);
      ctx.strokeStyle = "rgba(51, 65, 85, 0.8)";
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, W - 20, 40);

      ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
      ctx.textBaseline = "middle";

      // Left: Coins
      ctx.textAlign = "left";
      ctx.fillStyle = "#FACC15";
      ctx.fillText("COINS: " + coins, 24, 30);

      // Center: Timer or Height
      ctx.textAlign = "center";
      if (mode === "TOWER") {
        ctx.fillStyle = towerTimer < 20 ? "#F87171" : "#FFFFFF";
        ctx.fillText("TIME " + towerTimer.toFixed(1) + "s", W / 2, 30);
      } else {
        ctx.fillStyle = "#38BDF8";
        ctx.fillText("HEIGHT: " + currentHeightM + "m", W / 2, 30);
      }

      // Right: Progress % or Best
      ctx.textAlign = "right";
      if (mode === "TOWER") {
        var totalClimb = Math.max(1, groundY - towerTopY);
        var pct = Math.max(0, Math.min(100, Math.round(((groundY - (player.y + player.h)) / totalClimb) * 100)));
        ctx.fillStyle = "#34D399";
        ctx.fillText(pct + "% CLIMB", W - 24, 30);
      } else {
        ctx.fillStyle = "#94A3B8";
        ctx.fillText("BEST: " + bestHeight + "m", W - 24, 30);
      }
    }

    // ---- Title Menu & Skin Locker ----
    if (state === "MENU") {
      ctx.fillStyle = "rgba(11, 16, 27, 0.84)";
      ctx.fillRect(0, 0, W, H);

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillStyle = "#FACC15";
      ctx.font = "900 38px 'Trebuchet MS', sans-serif";
      ctx.fillText("SKYWARD OBBY", W / 2, 46);

      ctx.fillStyle = "#94A3B8";
      ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
      ctx.fillText("WINS: " + totalWins + "   ·   COINS: " + coins + (bestTime > 0 ? "   ·   PB: " + bestTime.toFixed(1) + "s" : ""), W / 2, 98);

      // Mode buttons
      drawButton("start_tower", 60, 142, 360, 54, "TOWER CLIMB (6 STAGES + PORTAL)", "#FACC15", "#0F172A");
      drawButton("start_endless", 60, 210, 360, 50, "ENDLESS LAVA ASCENT (BEST: " + bestHeight + "m)", "#38BDF8", "#0F172A");

      // Skin Locker
      ctx.fillStyle = "#E2E8F0";
      ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("CHARACTER SKINS (CLICK TO EQUIP / UNLOCK)", W / 2, 294);

      var cardW = 72;
      var gap = 10;
      var startX = (W - (SKINS.length * cardW + (SKINS.length - 1) * gap)) / 2;
      for (var s = 0; s < SKINS.length; s++) {
        var sk = SKINS[s];
        var sx = startX + s * (cardW + gap);
        var sy = 326;
        var owned = !!unlockedSkins[sk.id];
        var equipped = activeSkinId === sk.id;

        ctx.fillStyle = equipped ? "#1E293B" : "#111827";
        ctx.beginPath();
        ctx.roundRect(sx, sy, cardW, 96, 8);
        ctx.fill();
        ctx.strokeStyle = equipped ? "#FACC15" : "#334155";
        ctx.lineWidth = equipped ? 2.5 : 1;
        ctx.stroke();

        // Mini avatar preview
        ctx.fillStyle = sk.head;  ctx.fillRect(sx + 29, sy + 16, 14, 11);
        ctx.fillStyle = sk.torso; ctx.fillRect(sx + 27, sy + 28, 18, 13);
        ctx.fillStyle = sk.legs;  ctx.fillRect(sx + 28, sy + 42, 16, 10);

        ctx.fillStyle = "#F8FAFC";
        ctx.font = "bold 11px 'Trebuchet MS', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(sk.name, sx + cardW / 2, sy + 60);

        ctx.fillStyle = equipped ? "#FACC15" : (owned ? "#34D399" : (coins >= sk.cost ? "#38BDF8" : "#64748B"));
        ctx.font = "bold 10px 'Trebuchet MS', sans-serif";
        ctx.fillText(equipped ? "EQUIPPED" : (owned ? "OWNED" : sk.cost + " COINS"), sx + cardW / 2, sy + 77);

        hitRegions.push({ id: "skin:" + sk.id, x: sx, y: sy, w: cardW, h: 96 });
      }

      // Legend Footer
      ctx.fillStyle = "#64748B";
      ctx.font = "12px 'Trebuchet MS', sans-serif";
      ctx.fillText("DODGE RED LASERS · RIDE CONVEYORS · HIT GREEN BOUNCE PADS", W / 2, 464);
    }

    // ---- Victory Modal ----
    if (state === "VICTORY") {
      ctx.fillStyle = "rgba(11, 16, 27, 0.80)";
      ctx.fillRect(40, 150, W - 80, 300);
      ctx.strokeStyle = "#FACC15";
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 150, W - 80, 300);

      ctx.textAlign = "center";
      ctx.fillStyle = "#FACC15";
      ctx.font = "900 32px 'Trebuchet MS', sans-serif";
      ctx.fillText("TOWER CONQUERED!", W / 2, 186);

      ctx.fillStyle = "#E2E8F0";
      ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
      ctx.fillText("TIME: " + runTime.toFixed(2) + "s   ·   +25 COINS", W / 2, 240);
      ctx.fillStyle = "#34D399";
      ctx.font = "bold 14px 'Trebuchet MS', sans-serif";
      ctx.fillText("BEST TIME: " + bestTime.toFixed(2) + "s", W / 2, 272);

      drawButton("start_tower", 100, 318, 280, 46, "NEXT RANDOM TOWER", "#FACC15", "#0F172A");
      drawButton("open_menu", 100, 378, 280, 42, "MAIN MENU", "#1E293B", "#E2E8F0");
    }

    // ---- Game Over Modal (Timer Expired or Lava) ----
    if (state === "GAME_OVER") {
      ctx.fillStyle = "rgba(11, 16, 27, 0.84)";
      ctx.fillRect(40, 160, W - 80, 280);
      ctx.strokeStyle = "#EF4444";
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 160, W - 80, 280);

      ctx.textAlign = "center";
      ctx.fillStyle = "#F87171";
      ctx.font = "900 30px 'Trebuchet MS', sans-serif";
      ctx.fillText(mode === "ENDLESS" ? "MELTED IN LAVA!" : "TIME EXPIRED!", W / 2, 196);

      ctx.fillStyle = "#E2E8F0";
      ctx.font = "bold 16px 'Trebuchet MS', sans-serif";
      ctx.fillText(mode === "ENDLESS" ? ("CLIMBED: " + currentHeightM + "m   ·   BEST: " + bestHeight + "m") : ("COINS COLLECTED: " + coins), W / 2, 248);

      drawButton("retry_mode", 100, 304, 280, 46, "PLAY AGAIN", "#38BDF8", "#0F172A");
      drawButton("open_menu", 100, 364, 280, 42, "MAIN MENU", "#1E293B", "#E2E8F0");
    }
  }

  function loop(now) {
    var dt = Math.min(0.04, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  var lastTime = performance.now();

  // ---- Input Handling ----
  function triggerJump() {
    SFX.unlock();
    keys.jumpHeld = true;
    player.jumpBuffer = 0.13;
  }

  window.addEventListener("keydown", function(e) {
    var k = e.key;
    if (k === "ArrowUp" || k === "ArrowDown" || k === "ArrowLeft" || k === "ArrowRight" || k === " ") {
      e.preventDefault();
    }
    if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = true;
    if (k === "ArrowRight" || k === "d" || k === "D") keys.right = true;
    if (k === "ArrowUp" || k === "w" || k === "W" || k === " ") {
      if (state === "MENU") {
        SFX.unlock();
        buildWorld("TOWER");
        state = "PLAYING";
      } else if (state === "VICTORY" || state === "GAME_OVER") {
        SFX.unlock();
        buildWorld(mode);
        state = "PLAYING";
      } else {
        triggerJump();
      }
    }
    if ((k === "r" || k === "R") && state === "PLAYING") {
      buildWorld(mode);
    }
    if (k === "m" || k === "M") {
      SFX.toggleMute();
    }
  }, { passive: false });

  window.addEventListener("keyup", function(e) {
    var k = e.key;
    if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = false;
    if (k === "ArrowRight" || k === "d" || k === "D") keys.right = false;
    if (k === "ArrowUp" || k === "w" || k === "W" || k === " ") keys.jumpHeld = false;
  });

  canvas.addEventListener("click", function(e) {
    canvas.focus();
    SFX.unlock();
    var rect = canvas.getBoundingClientRect();
    var x = ((e.clientX - rect.left) / rect.width) * W;
    var y = ((e.clientY - rect.top) / rect.height) * H;

    for (var i = 0; i < hitRegions.length; i++) {
      var r = hitRegions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        if (r.id === "start_tower") {
          buildWorld("TOWER");
          state = "PLAYING";
        } else if (r.id === "start_endless") {
          buildWorld("ENDLESS");
          state = "PLAYING";
        } else if (r.id === "retry_mode") {
          buildWorld(mode);
          state = "PLAYING";
        } else if (r.id === "open_menu") {
          state = "MENU";
        } else if (r.id.indexOf("skin:") === 0) {
          var sid = r.id.slice(5);
          for (var s = 0; s < SKINS.length; s++) {
            if (SKINS[s].id === sid) {
              if (unlockedSkins[sid]) {
                activeSkinId = sid;
                SFX.coin();
                saveProfile();
              } else if (coins >= SKINS[s].cost) {
                coins -= SKINS[s].cost;
                unlockedSkins[sid] = true;
                activeSkinId = sid;
                SFX.checkpoint();
                saveProfile();
              }
            }
          }
        }
        return;
      }
    }
  });

  // Touch buttons
  function bindHold(el, prop) {
    el.addEventListener("pointerdown", function(e) {
      e.preventDefault();
      SFX.unlock();
      keys[prop] = true;
    });
    el.addEventListener("pointerup", function() { keys[prop] = false; });
    el.addEventListener("pointercancel", function() { keys[prop] = false; });
    el.addEventListener("pointerleave", function() { keys[prop] = false; });
  }
  bindHold(btnLeft, "left");
  bindHold(btnRight, "right");

  btnJump.addEventListener("pointerdown", function(e) {
    e.preventDefault();
    triggerJump();
  });
  btnJump.addEventListener("pointerup", function() { keys.jumpHeld = false; });
  btnJump.addEventListener("pointercancel", function() { keys.jumpHeld = false; });

  btnSound.addEventListener("click", function() { SFX.toggleMute(); canvas.focus(); });
  btnMenu.addEventListener("click", function() { state = "MENU"; canvas.focus(); });
  btnPad.addEventListener("click", function() { touchPad.classList.toggle("visible"); canvas.focus(); });

  buildWorld("TOWER");
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
}
