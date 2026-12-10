export function buildForsaken3dSingleFileHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>FORSAKEN 3D</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    width: 100%;
    height: 100%;
    background: #050507;
    color: #f4f4f5;
    font-family: "Trebuchet MS", "Segoe UI", system-ui, -apple-system, sans-serif;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
    touch-action: none;
  }
  .viewport {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: hidden;
    background: #050507;
  }
  canvas {
    display: block;
    width: 100%;
    height: 100%;
    outline: none;
    cursor: crosshair;
  }
  .hud-top {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    pointer-events: none;
    z-index: 10;
  }
  .hud-panel {
    background: rgba(8, 8, 10, 0.88);
    border: 1px solid rgba(220, 38, 38, 0.35);
    border-radius: 6px;
    padding: 8px 14px;
    display: flex;
    align-items: center;
    gap: 16px;
    font-size: 13px;
    font-weight: 800;
    pointer-events: auto;
  }
  .stat-item {
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .stat-label { color: #a1a1aa; font-weight: 800; font-size: 11px; letter-spacing: 0.05em; }
  .hud-btn {
    background: rgba(16, 16, 20, 0.94);
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 6px 10px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }
  .hud-btn:hover { background: #27272a; border-color: #ef4444; }
  .hud-bottom-left {
    position: absolute;
    bottom: 14px;
    left: 14px;
    background: rgba(8, 8, 10, 0.90);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 6px;
    padding: 10px 14px;
    display: none;
    flex-direction: column;
    gap: 7px;
    min-width: 220px;
    z-index: 10;
  }
  .bar-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    font-size: 12px;
    font-weight: 900;
  }
  .bar-track {
    flex: 1;
    height: 10px;
    background: #18181b;
    border-radius: 3px;
    overflow: hidden;
    border: 1px solid rgba(255,255,255,0.10);
  }
  .bar-fill {
    height: 100%;
    transition: width 0.06s linear;
  }
  .hp-fill { background: #ef4444; }
  .stam-fill { background: #fafafa; }
  .prompt-center {
    position: absolute;
    bottom: 92px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(8, 8, 10, 0.92);
    border: 1px solid #ef4444;
    border-radius: 6px;
    padding: 8px 16px;
    font-size: 13px;
    font-weight: 800;
    color: #fafafa;
    display: none;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    z-index: 10;
    pointer-events: none;
  }
  .prompt-center.visible { display: flex; }
  .repair-track {
    width: 190px;
    height: 8px;
    background: #18181b;
    border-radius: 3px;
    overflow: hidden;
  }
  .repair-fill {
    height: 100%;
    width: 0%;
    background: #22c55e;
  }
  .hud-bottom-right {
    position: absolute;
    bottom: 14px;
    right: 14px;
    display: none;
    align-items: center;
    gap: 8px;
    z-index: 10;
  }
  .hud-mid-left {
    position: absolute;
    top: 50%;
    left: 14px;
    transform: translateY(-50%);
    display: none;
    flex-direction: column;
    gap: 8px;
    z-index: 10;
    pointer-events: auto;
  }
  .chase-card {
    background: rgba(10, 10, 14, 0.92);
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 7px 12px;
    min-width: 162px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .chase-card.active {
    border-color: #ef4444;
    background: rgba(95, 16, 20, 0.86);
  }
  .chase-card.leaving {
    border-color: #f59e0b;
    background: rgba(92, 52, 12, 0.88);
  }
  .chase-top {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .chase-state {
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: #a1a1aa;
  }
  .chase-card.active .chase-state { color: #fca5a5; }
  .chase-card.leaving .chase-state { color: #fde047; }
  .chase-timer-txt {
    font-size: 11.5px;
    font-weight: 900;
    color: #e4e4e7;
    font-variant-numeric: tabular-nums;
  }
  .chase-card.active .chase-timer-txt { color: #ffffff; }
  .chase-card.leaving .chase-timer-txt { color: #fef08a; }
  .chase-sub {
    font-size: 9.5px;
    font-weight: 800;
    color: #a1a1aa;
  }
  .chase-card.leaving .chase-sub { color: #fcd34d; }
  .chase-track {
    width: 100%;
    height: 5px;
    background: rgba(24, 24, 27, 0.92);
    border-radius: 3px;
    overflow: hidden;
  }
  .chase-fill {
    height: 100%;
    width: 0%;
    background: #ef4444;
    transition: width 0.06s linear;
  }
  .chase-card.leaving .chase-fill { background: #f59e0b; }
  .killer-move-btn {
    background: rgba(10, 10, 14, 0.90);
    color: #f4f4f5;
    border: 1px solid rgba(239, 68, 68, 0.45);
    border-radius: 6px;
    padding: 8px 12px;
    min-width: 162px;
    text-align: left;
    font-family: inherit;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    gap: 2px;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55);
    transition: border-color 0.14s ease, background 0.14s ease, transform 0.12s ease;
  }
  .killer-move-btn:hover { background: rgba(24, 24, 30, 0.95); }
  .killer-move-btn.active {
    border-color: #ff2e2e;
    background: rgba(127, 29, 29, 0.72);
    transform: translateX(3px);
  }
  .killer-move-tag {
    font-size: 9.5px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: #fca5a5;
  }
  .killer-move-name {
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 0.03em;
    color: #ffffff;
  }
  .killer-move-status {
    font-size: 10px;
    font-weight: 800;
    color: #a1a1aa;
  }
  .killer-move-btn.ready .killer-move-status { color: #4ade80; }
  .killer-move-btn.active .killer-move-status { color: #fef08a; }
  .void-gauge-wrap {
    position: absolute;
    bottom: 112px;
    left: 50%;
    transform: translateX(-50%);
    width: 196px;
    height: 114px;
    display: none;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    pointer-events: none;
    z-index: 12;
  }
  .void-gauge-wrap.visible { display: flex; }
  .void-gauge-svg {
    width: 190px;
    height: 108px;
    overflow: visible;
    filter: drop-shadow(0 4px 14px rgba(0, 0, 0, 0.85));
  }
  .void-gauge-bg {
    fill: none;
    stroke: rgba(24, 24, 32, 0.88);
    stroke-width: 12;
    stroke-linecap: round;
  }
  .void-gauge-fill {
    fill: none;
    stroke: #c084fc;
    stroke-width: 10;
    stroke-linecap: round;
    stroke-dasharray: 220;
    stroke-dashoffset: 220;
    transition: stroke 0.12s ease;
  }
  .void-gauge-time {
    position: absolute;
    bottom: 24px;
    font-size: 20px;
    font-weight: 900;
    color: #ffffff;
    text-shadow: 0 2px 8px rgba(0, 0, 0, 0.9);
    font-variant-numeric: tabular-nums;
  }
  .void-gauge-label {
    position: absolute;
    bottom: 8px;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: #e9d5ff;
    text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95);
    white-space: nowrap;
  }
  .skill-slot {
    background: rgba(8, 8, 10, 0.92);
    color: #a1a1aa;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 9px 13px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }
  .skill-slot.ready {
    border-color: #ef4444;
    color: #ffffff;
  }
  .vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(220, 0, 0, 0.65) 100%);
    opacity: 0;
    transition: opacity 0.12s ease;
    z-index: 5;
  }
  .overlay {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 25%, rgba(127, 29, 29, 0.22) 0%, rgba(12, 12, 15, 0.94) 55%, rgba(4, 4, 6, 0.98) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
    z-index: 20;
    overflow-y: auto;
  }
  .overlay.hidden { display: none; }
  .menu-card {
    width: 100%;
    max-width: 740px;
    background: linear-gradient(180deg, #101014 0%, #08080a 100%);
    border: 1px solid #2c2c34;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255,255,255,0.06);
    border-radius: 10px;
    padding: 15px 18px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .logo-banner {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    background: radial-gradient(ellipse at center, rgba(153, 27, 27, 0.25) 0%, rgba(0, 0, 0, 0.78) 68%, transparent 100%);
    padding: 4px 8px 2px;
    border-bottom: 1px solid rgba(220, 38, 38, 0.28);
  }
  .logo-svg {
    width: 100%;
    max-width: 280px;
    height: auto;
    display: block;
  }
  .menu-title-fallback {
    margin: 2px 0 0;
    font-size: 17px;
    font-weight: 900;
    letter-spacing: 0.06em;
    color: #ef4444;
    display: none;
  }
  .menu-sub {
    margin: 4px 0 4px;
    font-size: 11.5px;
    color: #a1a1aa;
    line-height: 1.4;
    max-width: 600px;
  }
  .section-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 5px;
  }
  .section-label {
    font-size: 10.5px;
    font-weight: 900;
    letter-spacing: 0.08em;
    color: #e4e4e7;
    margin: 0;
  }
  .carousel-nav {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .arrow-btn {
    background: #18181f;
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 5px;
    width: 28px;
    height: 24px;
    font-size: 11px;
    font-weight: 900;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .arrow-btn:hover { background: #272730; border-color: #ef4444; }
  .page-ind {
    font-size: 10.5px;
    font-weight: 800;
    color: #a1a1aa;
    min-width: 48px;
    text-align: center;
  }
  .grid-4 {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 7px;
  }
  .grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
  }
  @media (max-width: 640px) {
    .grid-4 { grid-template-columns: repeat(2, 1fr); }
    .hud-bottom-right { display: none !important; }
    .killer-move-btn { min-width: 128px; padding: 6px 9px; }
  }
  .pick-card {
    background: #141418;
    border: 1px solid #27272f;
    border-radius: 6px;
    padding: 8px 9px;
    text-align: left;
    color: #f4f4f5;
    cursor: pointer;
    font-family: inherit;
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .pick-card:hover {
    border-color: #71717a;
    background: #1b1b21;
  }
  .pick-card.selected {
    border-color: #ffffff;
    background: #1e1e24;
    box-shadow: inset 0 0 0 1px rgba(255,255,255,0.25);
  }
  .pick-card.k-selected {
    border-color: #ef4444;
    background: #220b0e;
    box-shadow: inset 0 0 0 1px rgba(239,68,68,0.35);
  }
  .pick-card.m-selected {
    border-color: #38bdf8;
    background: #0c1824;
    box-shadow: inset 0 0 0 1px rgba(56,189,248,0.32);
  }
  .pick-name { font-size: 12.5px; font-weight: 900; color: #ffffff; }
  .pick-card.k-selected .pick-name, .killer-name { color: #ff2e2e; }
  .pick-card.m-selected .pick-name { color: #7dd3fc; }
  .pick-desc { font-size: 10.5px; color: #a1a1aa; margin-top: 3px; line-height: 1.3; }
  .bot-btn {
    background: #141418;
    color: #e4e4e7;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 10px 14px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 0.04em;
    cursor: pointer;
    transition: border-color 0.14s ease, background 0.14s ease;
  }
  .bot-btn:hover { background: #1e1e26; border-color: #71717a; }
  .bot-btn.has-bots { border-color: #ffffff; color: #ffffff; background: #1e1e26; }
  .start-btn {
    background: #dc2626;
    color: #ffffff;
    border: 1px solid #ef4444;
    border-radius: 6px;
    padding: 11px 22px;
    font-family: inherit;
    font-size: 14px;
    font-weight: 900;
    letter-spacing: 0.05em;
    cursor: pointer;
  }
  .start-btn:hover { background: #ef4444; }
  .controls-note {
    font-size: 11px;
    color: #a1a1aa;
    line-height: 1.45;
    border-top: 1px solid #27272a;
    padding-top: 10px;
  }
  .touch-controls {
    position: absolute;
    bottom: 84px;
    left: 14px;
    right: 14px;
    display: none;
    justify-content: space-between;
    align-items: flex-end;
    pointer-events: none;
    z-index: 12;
  }
  @media (pointer: coarse) {
    .touch-controls { display: flex; }
  }
  .dpad-touch {
    display: grid;
    grid-template-columns: repeat(3, 44px);
    grid-template-rows: repeat(2, 42px);
    gap: 5px;
    pointer-events: auto;
  }
  .t-btn {
    background: rgba(12, 12, 16, 0.88);
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    font-weight: 900;
    font-size: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    pointer-events: auto;
  }
  .t-actions { display: flex; gap: 6px; pointer-events: auto; }
  .t-act { padding: 11px 12px; font-size: 11px; }
</style>
</head>
<body>
<div class="viewport" id="viewport">
  <canvas id="glcanvas" tabindex="0"></canvas>
  <div class="vignette" id="vignette"></div>

  <div class="hud-top" id="hud-top" style="display:none;">
    <div class="hud-panel">
      <div class="stat-item">
        <span class="stat-label">GENERATORS</span>
        <span id="hud-gens" style="color:#4ade80;">0 / 4</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">KILLER</span>
        <span id="hud-killer" style="color:#ff2e2e;">SLASHER</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">REALM</span>
        <span id="hud-map" style="color:#e4e4e7;">CAMP CRYSTAL</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">TIME</span>
        <span id="hud-time">00:00</span>
      </div>
    </div>
    <div style="display:flex;gap:6px;pointer-events:auto;">
      <button type="button" class="hud-btn" id="btn-swap-side">SWAP: KILLER</button>
      <button type="button" class="hud-btn" id="btn-cam-mode">CAM: DRAG</button>
      <button type="button" class="hud-btn" id="btn-sound">SOUND: ON</button>
      <button type="button" class="hud-btn" id="btn-menu">MENU</button>
    </div>
  </div>

  <div class="hud-bottom-left" id="hud-bars">
    <div class="bar-row">
      <span style="color:#ef4444;width:58px;">HP <span id="hp-num">100</span></span>
      <div class="bar-track"><div class="bar-fill hp-fill" id="hp-bar" style="width:100%;"></div></div>
    </div>
    <div class="bar-row">
      <span style="color:#ffffff;width:58px;">STAM <span id="stam-num">100</span></span>
      <div class="bar-track"><div class="bar-fill stam-fill" id="stam-bar" style="width:100%;"></div></div>
    </div>
    <div class="bar-row" style="font-size:10.5px;color:#a1a1aa;">
      <span id="hud-stance">STANCE: STAND</span>
      <span id="hud-passive" style="color:#facc15;"></span>
    </div>
  </div>

  <div class="prompt-center" id="prompt-box">
    <span id="prompt-text">HOLD [E] TO REPAIR GENERATOR</span>
    <div class="repair-track" id="repair-track"><div class="repair-fill" id="repair-fill"></div></div>
  </div>

  <div class="hud-mid-left" id="hud-killer-moves">
    <div class="chase-card" id="chase-card">
      <div class="chase-top">
        <span class="chase-state" id="chase-state">NO CHASE</span>
        <span class="chase-timer-txt" id="chase-timer">0.0s</span>
      </div>
      <div class="chase-track"><div class="chase-fill" id="chase-fill"></div></div>
      <span class="chase-sub" id="chase-sub">KILLER PATROLLING</span>
    </div>
    <button type="button" class="killer-move-btn ready" id="killer-move-1">
      <span class="killer-move-tag">KILLER MOVE 1</span>
      <span class="killer-move-name" id="killer-m1-name">CRIMSON SLASH</span>
      <span class="killer-move-status" id="killer-m1-cd">READY</span>
    </button>
    <button type="button" class="killer-move-btn ready" id="killer-move-2">
      <span class="killer-move-tag">KILLER MOVE 2</span>
      <span class="killer-move-name" id="killer-m2-name">GASHING WOUND</span>
      <span class="killer-move-status" id="killer-m2-cd">READY</span>
    </button>
    <button type="button" class="killer-move-btn ready" id="killer-move-3">
      <span class="killer-move-tag">KILLER MOVE 3</span>
      <span class="killer-move-name" id="killer-m3-name">RAGING PACE</span>
      <span class="killer-move-status" id="killer-m3-cd">READY</span>
    </button>
  </div>

  <div class="void-gauge-wrap" id="void-rush-gauge">
    <svg class="void-gauge-svg" viewBox="0 0 180 104" aria-hidden="true">
      <path class="void-gauge-bg" d="M 20 90 A 70 70 0 0 1 160 90" />
      <path class="void-gauge-fill" id="void-rush-arc" d="M 20 90 A 70 70 0 0 1 160 90" />
    </svg>
    <div class="void-gauge-time" id="void-rush-time">5.0s</div>
    <div class="void-gauge-label" id="void-rush-label">VOID RUSH · HOLD [G]</div>
  </div>

  <div class="touch-controls" id="touch-controls">
    <div class="dpad-touch">
      <div></div>
      <button type="button" class="t-btn" data-key="w">&#9650;</button>
      <div></div>
      <button type="button" class="t-btn" data-key="a">&#9664;</button>
      <button type="button" class="t-btn" data-key="s">&#9660;</button>
      <button type="button" class="t-btn" data-key="d">&#9654;</button>
    </div>
    <div class="t-actions" style="flex-wrap:wrap;justify-content:flex-end;max-width:250px;">
      <button type="button" class="t-btn t-act" id="t-jump">JUMP</button>
      <button type="button" class="t-btn t-act" id="t-crouch">CROUCH</button>
      <button type="button" class="t-btn t-act" id="t-sprint">SPRINT</button>
      <button type="button" class="t-btn t-act" id="t-repair">REPAIR</button>
      <button type="button" class="t-btn t-act" id="t-ability">SKILL 1</button>
      <button type="button" class="t-btn t-act" id="t-ability2">SKILL 2</button>
      <button type="button" class="t-btn t-act" id="t-ability3" style="display:none;">SKILL 3</button>
    </div>
  </div>

  <div class="hud-bottom-right" id="hud-actions" style="flex-wrap:wrap;justify-content:flex-end;">
    <button type="button" class="skill-slot" id="btn-jump">[SPACE] JUMP</button>
    <button type="button" class="skill-slot" id="btn-crouch">[C] CROUCH</button>
    <button type="button" class="skill-slot ready" id="btn-ability">[F] SKILL 1 READY</button>
    <button type="button" class="skill-slot ready" id="btn-ability2">[G] SKILL 2 READY</button>
    <button type="button" class="skill-slot ready" id="btn-ability3" style="display:none;">[T] SKILL 3 READY</button>
    <button type="button" class="skill-slot" id="btn-flashlight">[L] LIGHT: ON</button>
  </div>

  <div class="overlay" id="menu-overlay">
    <div class="menu-card">
      <div class="logo-banner">
        <!-- Hand-crafted jagged FORSAKEN emblem matching attachment palette -->
        <svg class="logo-svg" viewBox="0 0 460 118" xmlns="http://www.w3.org/2000/svg" aria-label="FORSAKEN">
          <rect x="18" y="14" width="424" height="90" fill="#050507" opacity="0.92" />
          <path d="M12 36 L44 18 L96 22 L145 10 L215 19 L302 11 L378 21 L442 15 L448 88 L412 106 L330 98 L252 108 L165 96 L88 106 L22 92 Z" fill="#070709" />
          <path d="M24 98 L95 86 L150 96 L225 84 L310 96 L395 82 L440 94" stroke="#7f1d1d" stroke-width="4" fill="none" opacity="0.65" />
          <path d="M18 28 L72 22 L120 34 M340 20 L420 28" stroke="#991b1b" stroke-width="2.5" fill="none" opacity="0.55" />
          <!-- F -->
          <path d="M22 92 L62 28 L102 28 M42 60 L82 54" stroke="#ffffff" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          <!-- O -->
          <path d="M114 54 C96 74 88 94 106 94 C126 94 140 62 126 48 C118 42 106 48 98 62" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" />
          <!-- Slashed Red R -->
          <path d="M142 14 L158 98 L194 24 M136 62 L176 48 L150 40" stroke="#ff1212" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          <!-- S -->
          <path d="M236 32 C214 26 196 36 202 52 C208 66 232 68 226 84 C220 98 194 94 184 82" stroke="#ffffff" stroke-width="6" stroke-linecap="round" fill="none" />
          <!-- A -->
          <path d="M240 94 L276 22 L294 96 M250 66 L298 60 M260 22 L308 82" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          <!-- K -->
          <path d="M314 34 L314 96 M352 34 L316 64 L356 92" stroke="#ffffff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none" />
          <!-- E -->
          <path d="M368 42 L366 94 M366 42 L404 40 M366 66 L398 64 M366 92 L408 92" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" fill="none" />
          <!-- N -->
          <path d="M416 94 L416 38 L442 94 L442 36" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none" />
        </svg>
        <h1 class="menu-title-fallback" id="menu-heading">FORSAKEN 3D</h1>
        <p class="menu-sub" id="menu-sub">
          Repair 4 generators across expanded Forsaken arenas and escape via the Exit Gates. Killers roam randomly until they spot you—break line of sight for 2 seconds to shake a chase.
        </p>
      </div>

      <div>
        <div class="section-bar">
          <div class="section-label">PLAY AS (SWAP TEAM)</div>
        </div>
        <div class="grid-2" id="side-grid">
          <button type="button" class="pick-card selected" id="btn-play-survivor">
            <div class="pick-name">PLAY AS SURVIVOR</div>
            <div class="pick-desc">Repair 4 generators, stun the killer, and escape via Exit Gates.</div>
          </button>
          <button type="button" class="pick-card" id="btn-play-killer">
            <div class="pick-name killer-name">PLAY AS KILLER</div>
            <div class="pick-desc">Hunt AI survivor bots with melee slashes and lethal killer abilities.</div>
          </button>
        </div>
      </div>

      <div>
        <div class="section-bar">
          <div class="section-label" id="role-section-label">CHOOSE SURVIVOR (11 ROSTER)</div>
          <div class="carousel-nav">
            <button type="button" class="arrow-btn" id="role-prev" aria-label="Previous survivors">&#9664;</button>
            <span class="page-ind" id="role-page">1 / 3</span>
            <button type="button" class="arrow-btn" id="role-next" aria-label="Next survivors">&#9654;</button>
          </div>
        </div>
        <div class="grid-4" id="role-grid"></div>
      </div>

      <div>
        <div class="section-bar">
          <div class="section-label" id="killer-section-label">CHOOSE KILLER OPPONENT (7 ROSTER)</div>
          <div class="carousel-nav">
            <button type="button" class="arrow-btn" id="killer-prev" aria-label="Previous killers">&#9664;</button>
            <span class="page-ind" id="killer-page">1 / 2</span>
            <button type="button" class="arrow-btn" id="killer-next" aria-label="Next killers">&#9654;</button>
          </div>
        </div>
        <div class="grid-4" id="killer-grid"></div>
      </div>

      <div>
        <div class="section-bar">
          <div class="section-label">CHOOSE MAP (14 FORSAKEN REALMS)</div>
          <div class="carousel-nav">
            <button type="button" class="arrow-btn" id="map-prev" aria-label="Previous maps">&#9664;</button>
            <span class="page-ind" id="map-page">1 / 4</span>
            <button type="button" class="arrow-btn" id="map-next" aria-label="Next maps">&#9654;</button>
          </div>
        </div>
        <div class="grid-4" id="map-grid"></div>
      </div>

      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span id="stats-line" style="font-size:12px;color:#a1a1aa;font-weight:800;">ESCAPES: 0 · BEST TIME: --</span>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="bot-btn" id="btn-add-bot">+ ADD BOTS: 0 / 3</button>
          <button type="button" class="start-btn" id="btn-start">ENTER THE FOG</button>
        </div>
      </div>

      <div class="controls-note" id="controls-note">
        <strong>WASD / Arrows</strong> move · <strong>Space</strong> jump · <strong>C</strong> crouch (stealth + duck high shots) · <strong>Shift</strong> sprint · <strong>Hold E</strong> repair · <strong>F / G</strong> skills · <strong>Drag / [V]</strong> look · <strong>L</strong> light.
      </div>
    </div>
  </div>
</div>

<script>
(function() {
  "use strict";

  var canvas = document.getElementById("glcanvas");
  var gl = canvas.getContext("webgl", { antialias: true, powerPreference: "high-performance" }) ||
           canvas.getContext("experimental-webgl");

  if (!gl) {
    document.getElementById("menu-sub").textContent = "WebGL is unavailable in this browser. Enable hardware acceleration to play.";
    return;
  }

  canvas.addEventListener("webglcontextlost", function(e) { e.preventDefault(); }, false);

  function safeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  /* @FORSAKEN_SHARED_RENDER_INIT_START */
  // ---- Web Audio Terror, Slash & SFX Synth ----
  var SFX = (function() {
    var actx = null;
    var muted = false;
    var beatTimer = 0;

    function ready() {
      if (muted) return null;
      if (!actx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (C) actx = new C();
      }
      if (actx && actx.state === "suspended") actx.resume().catch(function(){});
      return actx;
    }

    function tone(f1, f2, dur, type, vol, delay) {
      var c = ready();
      if (!c) return;
      var t0 = c.currentTime + (delay || 0);
      var osc = c.createOscillator();
      var g = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(f1, t0);
      if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(25, f2), t0 + dur);
      g.gain.setValueAtTime(vol || 0.08, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(g);
      g.connect(c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
    }

    return {
      unlock: ready,
      toggleMute: function() {
        muted = !muted;
        document.getElementById("btn-sound").textContent = "SOUND: " + (muted ? "OFF" : "ON");
      },
      stepTerror: function(dt, dist, chasing, sprinting) {
        if (muted || dist > 28) return;
        beatTimer -= dt;
        if (beatTimer > 0) return;
        var norm = Math.max(0, Math.min(1, 1 - dist / 28));
        beatTimer = sprinting ? (0.40 - norm * 0.17) : (0.94 - norm * 0.50);
        var vol = 0.03 + norm * 0.14;
        tone(60, 36, 0.12, "sine", vol, 0);
        tone(50, 30, 0.14, "sine", vol * 0.75, 0.12);
        if (chasing && dist < 19) {
          tone(sprinting ? 148 : 112, 80, 0.16, "sawtooth", vol * 0.28, 0.04);
        }
      },
      genTick: function() { tone(210 + Math.random() * 90, 130, 0.05, "triangle", 0.035); },
      genDone: function() {
        tone(330, 440, 0.14, "triangle", 0.10, 0);
        tone(440, 660, 0.22, "triangle", 0.10, 0.12);
      },
      gatesOpen: function() {
        tone(190, 260, 0.35, "sawtooth", 0.09, 0);
        tone(310, 440, 0.45, "sawtooth", 0.09, 0.26);
      },
      hit: function() { tone(180, 42, 0.28, "sawtooth", 0.15); },
      slash: function() {
        tone(760, 140, 0.22, "sawtooth", 0.11, 0);
        tone(340, 95, 0.24, "square", 0.06, 0.04);
      },
      proj: function() { tone(520, 180, 0.18, "sawtooth", 0.09); },
      skill: function() { tone(440, 880, 0.20, "triangle", 0.10); },
      bounce: function() {
        tone(340, 760, 0.13, "triangle", 0.095, 0);
        tone(620, 1020, 0.11, "sine", 0.065, 0.03);
      },
      escape: function() {
        var seq = [523, 659, 784, 1046];
        for (var i = 0; i < seq.length; i++) tone(seq[i], seq[i] * 1.03, 0.18, "triangle", 0.10, i * 0.10);
      }
    };
  })();

  // ---- Matrix Helpers ----
  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat4Perspective(out, fovy, aspect, near, far) {
    var f = 1.0 / Math.tan(fovy / 2);
    var nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = (2 * far * near) * nf;
    return out;
  }
  function mat4LookAt(out, ex, ey, ez, cx, cy, cz) {
    var zx = ex - cx, zy = ey - cy, zz = ez - cz;
    var zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    var xx = zz, xy = 0, xz = -zx;
    var xl = Math.hypot(xx, xz) || 1;
    xx /= xl; xz /= xl;
    var yx = zy * xz - zz * xy;
    var yy = zz * xx - zx * xz;
    var yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2]  = zx; out[3]  = 0;
    out[4] = xy; out[5] = yy; out[6]  = zy; out[7]  = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * ex + xy * ey + xz * ez);
    out[13] = -(yx * ex + yy * ey + yz * ez);
    out[14] = -(zx * ex + zy * ey + zz * ez);
    out[15] = 1;
    return out;
  }
  function mat4Model(out, tx, ty, tz, rotY, rotX, sx, sy, sz) {
    var cy = Math.cos(rotY), syr = Math.sin(rotY);
    var cx = Math.cos(rotX), sxr = Math.sin(rotX);
    out[0] = cy * sx; out[1] = 0; out[2] = -syr * sx; out[3] = 0;
    out[4] = syr * sxr * sy; out[5] = cx * sy; out[6] = cy * sxr * sy; out[7] = 0;
    out[8] = syr * cx * sz; out[9] = -sxr * sz; out[10] = cy * cx * sz; out[11] = 0;
    out[12] = tx; out[13] = ty; out[14] = tz; out[15] = 1;
    return out;
  }
  function mat4ModelSlant(out, tx, ty, tz, rotY, rotZ, sx, sy, sz) {
    var cy = Math.cos(rotY), syr = Math.sin(rotY);
    var cr = Math.cos(rotZ), sr = Math.sin(rotZ);
    out[0] = cy * cr * sx;  out[1] = sr * sx;  out[2]  = -syr * cr * sx; out[3]  = 0;
    out[4] = -cy * sr * sy; out[5] = cr * sy;  out[6]  = syr * sr * sy;  out[7]  = 0;
    out[8] = syr * sz;      out[9] = 0;        out[10] = cy * sz;        out[11] = 0;
    out[12] = tx;           out[13] = ty;      out[14] = tz;             out[15] = 1;
    return out;
  }

  // ---- WebGL1 Shaders (Forsaken Blood-Moon Fog + Dynamic Lights) ----
  var VS = [
    "attribute vec3 aPos;",
    "attribute vec3 aNorm;",
    "attribute vec3 aCol;",
    "uniform mat4 uProj;",
    "uniform mat4 uView;",
    "uniform mat4 uModel;",
    "uniform vec3 uTint;",
    "varying vec3 vWorld;",
    "varying vec3 vNorm;",
    "varying vec3 vCol;",
    "void main() {",
    "  vec4 wp = uModel * vec4(aPos, 1.0);",
    "  vWorld = wp.xyz;",
    "  vNorm = normalize((uModel * vec4(aNorm, 0.0)).xyz);",
    "  vCol = aCol * uTint;",
    "  gl_Position = uProj * uView * wp;",
    "}"
  ].join("\\n");

  var FS = [
    "precision mediump float;",
    "varying vec3 vWorld;",
    "varying vec3 vNorm;",
    "varying vec3 vCol;",
    "uniform vec3 uCamPos;",
    "uniform vec3 uFlashPos;",
    "uniform vec3 uFlashDir;",
    "uniform float uFlashOn;",
    "uniform vec3 uLightPos[8];",
    "uniform vec3 uLightCol[8];",
    "uniform vec3 uFogCol;",
    "uniform float uEmissive;",
    "uniform float uStuds;",
    "void main() {",
    "  vec3 N = normalize(vNorm);",
    "  vec3 moonDir = normalize(vec3(-0.3, 0.85, -0.4));",
    "  float hemi = N.y * 0.5 + 0.5;",
    "  vec3 ambient = mix(vec3(0.03, 0.03, 0.05), vec3(0.11, 0.12, 0.18), hemi);",
    "  float moonDiff = max(dot(N, moonDir), 0.0) * 0.25;",
    "  vec3 light = ambient + vec3(0.65, 0.30, 0.36) * moonDiff;",
    "  if (uFlashOn > 0.5) {",
    "    vec3 toFrag = vWorld - uFlashPos;",
    "    float d = length(toFrag);",
    "    vec3 L = -toFrag / max(d, 0.001);",
    "    float spot = dot(normalize(toFrag), normalize(uFlashDir));",
    "    float cone = smoothstep(0.74, 0.95, spot);",
    "    float atten = 1.0 / (1.0 + 0.032 * d + 0.010 * d * d);",
    "    light += vec3(1.0, 0.94, 0.82) * max(dot(N, L), 0.22) * cone * atten * 2.5;",
    "  }",
    "  for (int i = 0; i < 8; i++) {",
    "    vec3 dVec = uLightPos[i] - vWorld;",
    "    float dist = length(dVec);",
    "    vec3 L = dVec / max(dist, 0.001);",
    "    float atten = 1.0 / (1.0 + 0.09 * dist + 0.025 * dist * dist);",
    "    light += uLightCol[i] * max(dot(N, L), 0.16) * atten;",
    "  }",
    "  float camDist = length(vWorld - uCamPos);",
    "  vec3 lit = vCol * (light + vec3(uEmissive));",
    "  if (uStuds > 0.5) {",
    "    float studFade = 1.0 - smoothstep(28.0, 82.0, camDist);",
    "    if (N.y > 0.58) {",
    "      vec2 suv = fract(vWorld.xz * 1.5) - 0.5;",
    "      float sd = length(suv);",
    "      float edge = max(abs(suv.x), abs(suv.y));",
    "      float seam = smoothstep(0.455, 0.495, edge);",
    "      float studRim = smoothstep(0.285, 0.23, sd) - smoothstep(0.20, 0.145, sd);",
    "      float studCap = smoothstep(0.24, 0.19, sd);",
    "      float studBevel = (suv.x * -0.45 + suv.y * -0.55) * studCap;",
    "      float studShade = 1.0 - seam * 0.24 + studCap * 0.10 + studRim * 0.17 + studBevel * 0.28;",
    "      lit *= mix(1.0, studShade, studFade);",
    "    } else if (abs(N.y) < 0.55) {",
    "      float uAxis = abs(N.x) > abs(N.z) ? vWorld.z : vWorld.x;",
    "      float row = floor(vWorld.y * 1.5);",
    "      vec2 buv = fract(vec2(uAxis * 0.75 + mod(row, 2.0) * 0.5, vWorld.y * 1.5)) - 0.5;",
    "      float bSeam = max(smoothstep(0.455, 0.495, abs(buv.x)), smoothstep(0.455, 0.495, abs(buv.y)));",
    "      float brickShade = 1.0 - bSeam * 0.20;",
    "      lit *= mix(1.0, brickShade, studFade * 0.9);",
    "    }",
    "  } else {",
    "    float grain = 0.95 + 0.05 * sin(vWorld.x * 3.1) * cos(vWorld.z * 3.1);",
    "    lit *= grain;",
    "  }",
    "  float fog = 1.0 - exp(-camDist * 0.021);",
    "  gl_FragColor = vec4(mix(lit, uFogCol, clamp(fog, 0.0, 1.0)), 1.0);",
    "}"
  ].join("\\n");

  function compileShader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }

  var prog = gl.createProgram();
  gl.attachShader(prog, compileShader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, compileShader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  var locPos = gl.getAttribLocation(prog, "aPos");
  var locNorm = gl.getAttribLocation(prog, "aNorm");
  var locCol = gl.getAttribLocation(prog, "aCol");

  var uProj = gl.getUniformLocation(prog, "uProj");
  var uView = gl.getUniformLocation(prog, "uView");
  var uModel = gl.getUniformLocation(prog, "uModel");
  var uTint = gl.getUniformLocation(prog, "uTint");
  var uCamPos = gl.getUniformLocation(prog, "uCamPos");
  var uFlashPos = gl.getUniformLocation(prog, "uFlashPos");
  var uFlashDir = gl.getUniformLocation(prog, "uFlashDir");
  var uFlashOn = gl.getUniformLocation(prog, "uFlashOn");
  var uFogCol = gl.getUniformLocation(prog, "uFogCol");
  var uEmissive = gl.getUniformLocation(prog, "uEmissive");
  var uStuds = gl.getUniformLocation(prog, "uStuds");
  var uLightPosLocs = [];
  var uLightColLocs = [];
  for (var li = 0; li < 8; li++) {
    uLightPosLocs.push(gl.getUniformLocation(prog, "uLightPos[" + li + "]"));
    uLightColLocs.push(gl.getUniformLocation(prog, "uLightCol[" + li + "]"));
  }

  function pushBox(arr, cx, cy, cz, w, h, d, r, g, b) {
    var hw = w / 2, hh = h / 2, hd = d / 2;
    var x0 = cx - hw, x1 = cx + hw;
    var y0 = cy - hh, y1 = cy + hh;
    var z0 = cz - hd, z1 = cz + hd;
    var faces = [
      [x0,y0,z1, x1,y0,z1, x1,y1,z1, x0,y1,z1, 0,0,1],
      [x1,y0,z0, x0,y0,z0, x0,y1,z0, x1,y1,z0, 0,0,-1],
      [x1,y0,z1, x1,y0,z0, x1,y1,z0, x1,y1,z1, 1,0,0],
      [x0,y0,z0, x0,y0,z1, x0,y1,z1, x0,y1,z0, -1,0,0],
      [x0,y1,z1, x1,y1,z1, x1,y1,z0, x0,y1,z0, 0,1,0],
      [x0,y0,z0, x1,y0,z0, x1,y0,z1, x0,y0,z1, 0,-1,0]
    ];
    for (var i = 0; i < 6; i++) {
      var f = faces[i];
      var nx = f[12], ny = f[13], nz = f[14];
      var idx = [0,1,2, 0,2,3];
      for (var t = 0; t < 6; t++) {
        var vi = idx[t] * 3;
        arr.push(f[vi], f[vi+1], f[vi+2], nx, ny, nz, r, g, b);
      }
    }
  }

  function pushCylinder(arr, cx, cy, cz, rTop, rBot, h, segs, r, g, b) {
    var halfH = h * 0.5;
    var y0 = cy - halfH, y1 = cy + halfH;
    var dr = rBot - rTop;
    var slopeLen = Math.hypot(h, dr) || 1;
    var nySide = dr / slopeLen;
    var rScale = h / slopeLen;
    for (var i = 0; i < segs; i++) {
      var a0 = (i / segs) * Math.PI * 2;
      var a1 = ((i + 1) / segs) * Math.PI * 2;
      var c0 = Math.cos(a0), s0 = Math.sin(a0);
      var c1 = Math.cos(a1), s1 = Math.sin(a1);
      var am = (a0 + a1) * 0.5;
      var nmx = Math.cos(am) * rScale, nmz = Math.sin(am) * rScale;
      var x0b = cx + c0 * rBot, z0b = cz + s0 * rBot;
      var x1b = cx + c1 * rBot, z1b = cz + s1 * rBot;
      var x0t = cx + c0 * rTop, z0t = cz + s0 * rTop;
      var x1t = cx + c1 * rTop, z1t = cz + s1 * rTop;
      var nx0 = c0 * rScale, nz0 = s0 * rScale;
      var nx1 = c1 * rScale, nz1 = s1 * rScale;
      arr.push(x0b, y0, z0b, nx0, nySide, nz0, r, g, b);
      arr.push(x1b, y0, z1b, nx1, nySide, nz1, r, g, b);
      arr.push(x1t, y1, z1t, nx1, nySide, nz1, r, g, b);
      arr.push(x0b, y0, z0b, nx0, nySide, nz0, r, g, b);
      arr.push(x1t, y1, z1t, nx1, nySide, nz1, r, g, b);
      arr.push(x0t, y1, z0t, nmx, nySide, nmz, r, g, b);
      if (rTop > 0.003) {
        arr.push(cx, y1, cz, 0, 1, 0, r, g, b);
        arr.push(x0t, y1, z0t, 0, 1, 0, r, g, b);
        arr.push(x1t, y1, z1t, 0, 1, 0, r, g, b);
      }
      if (rBot > 0.003) {
        arr.push(cx, y0, cz, 0, -1, 0, r, g, b);
        arr.push(x1b, y0, z1b, 0, -1, 0, r, g, b);
        arr.push(x0b, y0, z0b, 0, -1, 0, r, g, b);
      }
    }
  }

  function pushSphere(arr, cx, cy, cz, rx, ry, rz, rings, segs, r, g, b) {
    for (var i = 0; i < rings; i++) {
      var t0 = -Math.PI * 0.5 + (i / rings) * Math.PI;
      var t1 = -Math.PI * 0.5 + ((i + 1) / rings) * Math.PI;
      var ct0 = Math.cos(t0), st0 = Math.sin(t0);
      var ct1 = Math.cos(t1), st1 = Math.sin(t1);
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2;
        var p1 = ((j + 1) / segs) * Math.PI * 2;
        var cp0 = Math.cos(p0), sp0 = Math.sin(p0);
        var cp1 = Math.cos(p1), sp1 = Math.sin(p1);
        var pts = [
          [ct0 * cp0, st0, ct0 * sp0],
          [ct0 * cp1, st0, ct0 * sp1],
          [ct1 * cp1, st1, ct1 * sp1],
          [ct1 * cp0, st1, ct1 * sp0]
        ];
        var tri = [0, 2, 1, 0, 3, 2];
        for (var k = 0; k < 6; k++) {
          var v = pts[tri[k]];
          var nl = Math.hypot(v[0] / rx, v[1] / ry, v[2] / rz) || 1;
          arr.push(cx + v[0] * rx, cy + v[1] * ry, cz + v[2] * rz, (v[0] / rx) / nl, (v[1] / ry) / nl, (v[2] / rz) / nl, r, g, b);
        }
      }
    }
  }

  function pushDome(arr, cx, cy, cz, rx, ry, rz, rings, segs, r, g, b) {
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI * 0.5;
      var t1 = ((i + 1) / rings) * Math.PI * 0.5;
      var ct0 = Math.cos(t0), st0 = Math.sin(t0);
      var ct1 = Math.cos(t1), st1 = Math.sin(t1);
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2;
        var p1 = ((j + 1) / segs) * Math.PI * 2;
        var cp0 = Math.cos(p0), sp0 = Math.sin(p0);
        var cp1 = Math.cos(p1), sp1 = Math.sin(p1);
        var pts = [
          [ct0 * cp0, st0, ct0 * sp0],
          [ct0 * cp1, st0, ct0 * sp1],
          [ct1 * cp1, st1, ct1 * sp1],
          [ct1 * cp0, st1, ct1 * sp0]
        ];
        var tri = [0, 2, 1, 0, 3, 2];
        for (var k = 0; k < 6; k++) {
          var v = pts[tri[k]];
          var nl = Math.hypot(v[0] / rx, v[1] / ry, v[2] / rz) || 1;
          arr.push(cx + v[0] * rx, cy + v[1] * ry, cz + v[2] * rz, (v[0] / rx) / nl, (v[1] / ry) / nl, (v[2] / rz) / nl, r, g, b);
        }
      }
    }
    for (var j2 = 0; j2 < segs; j2++) {
      var b0 = (j2 / segs) * Math.PI * 2;
      var b1 = ((j2 + 1) / segs) * Math.PI * 2;
      arr.push(cx, cy, cz, 0, -1, 0, r * 0.85, g * 0.85, b * 0.85);
      arr.push(cx + Math.cos(b0) * rx, cy, cz + Math.sin(b0) * rz, 0, -1, 0, r * 0.85, g * 0.85, b * 0.85);
      arr.push(cx + Math.cos(b1) * rx, cy, cz + Math.sin(b1) * rz, 0, -1, 0, r * 0.85, g * 0.85, b * 0.85);
    }
  }

  function pushPyramid(arr, cx, cy, cz, w, h, d, r, g, b) {
    var hw = w * 0.5, hd = d * 0.5;
    var x0 = cx - hw, x1 = cx + hw, z0 = cz - hd, z1 = cz + hd, topY = cy + h;
    var corners = [[x0, cy, z1], [x1, cy, z1], [x1, cy, z0], [x0, cy, z0]];
    for (var i = 0; i < 4; i++) {
      var cA = corners[i], cB = corners[(i + 1) % 4];
      var ux = cB[0] - cA[0], uy = cB[1] - cA[1], uz = cB[2] - cA[2];
      var vx = cx - cA[0], vy = topY - cA[1], vz = cz - cA[2];
      var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      var nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      arr.push(cA[0], cA[1], cA[2], nx, ny, nz, r, g, b);
      arr.push(cB[0], cB[1], cB[2], nx, ny, nz, r, g, b);
      arr.push(cx, topY, cz, nx, ny, nz, r, g, b);
    }
    arr.push(x0, cy, z0, 0, -1, 0, r * 0.8, g * 0.8, b * 0.8);
    arr.push(x1, cy, z0, 0, -1, 0, r * 0.8, g * 0.8, b * 0.8);
    arr.push(x1, cy, z1, 0, -1, 0, r * 0.8, g * 0.8, b * 0.8);
    arr.push(x0, cy, z0, 0, -1, 0, r * 0.8, g * 0.8, b * 0.8);
    arr.push(x1, cy, z1, 0, -1, 0, r * 0.8, g * 0.8, b * 0.8);
    arr.push(x0, cy, z1, 0, -1, 0, r * 0.8, g * 0.8, b * 0.8);
  }

  function pushPumpkin(arr, cx, cy, cz, rx, ry, rz, lobes, rings, segs, r, g, b) {
    for (var i = 0; i < rings; i++) {
      var t0 = -Math.PI * 0.5 + (i / rings) * Math.PI;
      var t1 = -Math.PI * 0.5 + ((i + 1) / rings) * Math.PI;
      var ct0 = Math.cos(t0), st0 = Math.sin(t0);
      var ct1 = Math.cos(t1), st1 = Math.sin(t1);
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2;
        var p1 = ((j + 1) / segs) * Math.PI * 2;
        var m0 = 1 + 0.14 * Math.cos(lobes * p0);
        var m1 = 1 + 0.14 * Math.cos(lobes * p1);
        var cp0 = Math.cos(p0), sp0 = Math.sin(p0);
        var cp1 = Math.cos(p1), sp1 = Math.sin(p1);
        var pts = [
          [ct0 * cp0 * m0, st0, ct0 * sp0 * m0],
          [ct0 * cp1 * m1, st0, ct0 * sp1 * m1],
          [ct1 * cp1 * m1, st1, ct1 * sp1 * m1],
          [ct1 * cp0 * m0, st1, ct1 * sp0 * m0]
        ];
        var tri = [0, 2, 1, 0, 3, 2];
        for (var k = 0; k < 6; k++) {
          var v = pts[tri[k]];
          var nl = Math.hypot(v[0] / rx, v[1] / ry, v[2] / rz) || 1;
          arr.push(cx + v[0] * rx, cy + v[1] * ry, cz + v[2] * rz, (v[0] / rx) / nl, (v[1] / ry) / nl, (v[2] / rz) / nl, r, g, b);
        }
      }
    }
  }

  function pushTiltedBox(arr, cx, cy, cz, w, h, d, rotY, rotZ, r, g, b) {
    var hw = w * 0.5, hh = h * 0.5, hd = d * 0.5;
    var cyr = Math.cos(rotY), syr = Math.sin(rotY);
    var czr = Math.cos(rotZ), szr = Math.sin(rotZ);
    function xf(lx, ly, lz) {
      var x1 = lx * czr - ly * szr;
      var y1 = lx * szr + ly * czr;
      var z1 = lz;
      return [cx + x1 * cyr + z1 * syr, cy + y1, cz - x1 * syr + z1 * cyr];
    }
    function nf(nx, ny, nz) {
      var x1 = nx * czr - ny * szr;
      var y1 = nx * szr + ny * czr;
      var z1 = nz;
      return [x1 * cyr + z1 * syr, y1, -x1 * syr + z1 * cyr];
    }
    var raw = [
      [[-hw,-hh,hd], [hw,-hh,hd], [hw,hh,hd], [-hw,hh,hd], [0,0,1]],
      [[hw,-hh,-hd], [-hw,-hh,-hd], [-hw,hh,-hd], [hw,hh,-hd], [0,0,-1]],
      [[hw,-hh,hd], [hw,-hh,-hd], [hw,hh,-hd], [hw,hh,hd], [1,0,0]],
      [[-hw,-hh,-hd], [-hw,-hh,hd], [-hw,hh,hd], [-hw,hh,-hd], [-1,0,0]],
      [[-hw,hh,hd], [hw,hh,hd], [hw,hh,-hd], [-hw,hh,-hd], [0,1,0]],
      [[-hw,-hh,-hd], [hw,-hh,-hd], [hw,-hh,hd], [-hw,-hh,hd], [0,-1,0]]
    ];
    var tri = [0,1,2, 0,2,3];
    for (var f = 0; f < 6; f++) {
      var n = nf(raw[f][4][0], raw[f][4][1], raw[f][4][2]);
      for (var t = 0; t < 6; t++) {
        var p = raw[f][tri[t]];
        var wp = xf(p[0], p[1], p[2]);
        arr.push(wp[0], wp[1], wp[2], n[0], n[1], n[2], r, g, b);
      }
    }
  }

  function createBufferMesh(verts) {
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    return { buf: buf, count: verts.length / 9 };
  }

  function drawMesh(mesh, modelMat, tr, tg, tb, emissive, useStuds) {
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.buf);
    var stride = 9 * 4;
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(locNorm);
    gl.vertexAttribPointer(locNorm, 3, gl.FLOAT, false, stride, 3 * 4);
    gl.enableVertexAttribArray(locCol);
    gl.vertexAttribPointer(locCol, 3, gl.FLOAT, false, stride, 6 * 4);
    gl.uniformMatrix4fv(uModel, false, modelMat);
    gl.uniform3f(uTint, tr || 1, tg || 1, tb || 1);
    gl.uniform1f(uEmissive, emissive || 0);
    gl.uniform1f(uStuds, useStuds ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  var unitVerts = [];
  pushBox(unitVerts, 0, 0, 0, 1, 1, 1, 1, 1, 1);
  var unitBox = createBufferMesh(unitVerts);
  var uCylVerts = []; pushCylinder(uCylVerts, 0, 0, 0, 0.5, 0.5, 1.0, 14, 1, 1, 1);
  var unitCyl = createBufferMesh(uCylVerts);
  var uConeVerts = []; pushCylinder(uConeVerts, 0, 0, 0, 0.001, 0.5, 1.0, 14, 1, 1, 1);
  var unitCone = createBufferMesh(uConeVerts);
  var uSphereVerts = []; pushSphere(uSphereVerts, 0, 0, 0, 0.5, 0.5, 0.5, 10, 14, 1, 1, 1);
  var unitSphere = createBufferMesh(uSphereVerts);
  var uDomeVerts = []; pushDome(uDomeVerts, 0, 0, 0, 0.5, 0.5, 0.5, 7, 14, 1, 1, 1);
  var unitDome = createBufferMesh(uDomeVerts);
  var uPumpVerts = []; pushPumpkin(uPumpVerts, 0, 0, 0, 0.5, 0.5, 0.5, 8, 8, 16, 1, 1, 1);
  var unitPumpkin = createBufferMesh(uPumpVerts);
  var uOctVerts = []; pushCylinder(uOctVerts, 0, 0, 0, 0.5, 0.5, 1.0, 8, 1, 1, 1);
  var unitOct = createBufferMesh(uOctVerts);

  function buildCapMesh(opts) {
    var v = [];
    function hatTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var rings = 8, segs = 24;
    var crx = opts.crx || 0.322, cry = opts.cry || 0.270, crz = opts.crz || 0.328;
    var isPatrol = !!opts.patrol;
    function crownPt(theta, phi, rScale) {
      var cFlare = 1.0 + 0.25 * Math.pow(Math.abs(Math.sin(2 * phi)), 1.7) * Math.pow(Math.cos(theta), 1.4);
      var st = isPatrol ? Math.pow(Math.sin(theta), 0.54) : Math.sin(theta);
      if (isPatrol && theta > 1.24) st *= 0.96;
      var ct = Math.cos(theta);
      var rs = (rScale || 1.0) * cFlare;
      return [ct * Math.cos(phi) * crx * rs, st * cry * (rScale || 1.0), ct * Math.sin(phi) * crz * rs];
    }

    // 1. Scalloped 6-panel cap crown with rounded-square brow fit + rear keyhole cutout
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI * 0.5;
      var t1 = ((i + 1) / rings) * Math.PI * 0.5;
      var tMid = (t0 + t1) * 0.5;
      var stMid = isPatrol ? Math.pow(Math.sin(tMid), 0.54) : Math.sin(tMid);
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2;
        var p1 = ((j + 1) / segs) * Math.PI * 2;
        var pm = (p0 + p1) * 0.5;
        if (Math.sin(pm) < -0.78 && stMid < 0.44) continue;
        var col = opts.panelColor(pm, i);
        var pts = [crownPt(t0, p0, 1.0), crownPt(t0, p1, 1.0), crownPt(t1, p1, 1.0), crownPt(t1, p0, 1.0)];
        hatTri(pts[0][0], pts[0][1], pts[0][2], pts[1][0], pts[1][1], pts[1][2], pts[2][0], pts[2][1], pts[2][2], 0, 0.05, 0, col[0], col[1], col[2]);
        hatTri(pts[0][0], pts[0][1], pts[0][2], pts[2][0], pts[2][1], pts[2][2], pts[3][0], pts[3][1], pts[3][2], 0, 0.05, 0, col[0], col[1], col[2]);
        var inPts = [crownPt(t0, p0, 0.955), crownPt(t0, p1, 0.955), crownPt(t1, p1, 0.955), crownPt(t1, p0, 0.955)];
        var ic = opts.linerColor;
        hatTri(inPts[0][0], inPts[0][1], inPts[0][2], inPts[2][0], inPts[2][1], inPts[2][2], inPts[1][0], inPts[1][1], inPts[1][2], 0, 0.05, 0, ic[0], ic[1], ic[2]);
        hatTri(inPts[0][0], inPts[0][1], inPts[0][2], inPts[3][0], inPts[3][1], inPts[3][2], inPts[2][0], inPts[2][1], inPts[2][2], 0, 0.05, 0, ic[0], ic[1], ic[2]);
      }
    }

    // 2. Six raised stitched panel seam ribs converging at crown button
    for (var s = 0; s < 6; s++) {
      var sa = Math.PI * 0.5 + (s / 6) * Math.PI * 2;
      if (Math.sin(sa) < -0.9) continue;
      for (var ri = 0; ri < 6; ri++) {
        var rt0 = 0.06 + (ri / 6) * 1.40;
        var rt1 = 0.06 + ((ri + 1) / 6) * 1.40;
        var qA = crownPt(rt0, sa - 0.030, 1.020);
        var qB = crownPt(rt0, sa + 0.030, 1.020);
        var qC = crownPt(rt1, sa + 0.030, 1.020);
        var qD = crownPt(rt1, sa - 0.030, 1.020);
        var sc = opts.seamColor;
        hatTri(qA[0], qA[1], qA[2], qB[0], qB[1], qB[2], qC[0], qC[1], qC[2], 0, 0.05, 0, sc[0], sc[1], sc[2]);
        hatTri(qA[0], qA[1], qA[2], qC[0], qC[1], qC[2], qD[0], qD[1], qD[2], 0, 0.05, 0, sc[0], sc[1], sc[2]);
      }
    }

    // 3. Lower sweatband trim ring + top button + rear adjustable strap
    for (var bj = 0; bj < segs; bj++) {
      var bp0 = (bj / segs) * Math.PI * 2;
      var bp1 = ((bj + 1) / segs) * Math.PI * 2;
      var bpm = (bp0 + bp1) * 0.5;
      if (Math.sin(bpm) < -0.78) continue;
      var b0 = crownPt(0, bp0, 1.015), b1 = crownPt(0, bp1, 1.015);
      var bc = opts.bandColor;
      hatTri(b0[0], -0.015, b0[2], b1[0], -0.015, b1[2], b1[0], 0.025, b1[2], 0, 0, 0, bc[0], bc[1], bc[2]);
      hatTri(b0[0], -0.015, b0[2], b1[0], 0.025, b1[2], b0[0], 0.025, b0[2], 0, 0, 0, bc[0], bc[1], bc[2]);
    }
    var btnCol = opts.buttonColor;
    pushSphere(v, 0, cry + 0.008, 0, 0.044, 0.024, 0.044, 6, 10, btnCol[0], btnCol[1], btnCol[2]);
    pushCylinder(v, 0, cry + 0.002, 0, 0.052, 0.052, 0.010, 12, opts.seamColor[0], opts.seamColor[1], opts.seamColor[2]);

    if (isPatrol) {
      // Olive fabric velcro strap + brass tactical buckle
      pushBox(v, 0, 0.034, -crz - 0.004, 0.25, 0.040, 0.024, 0.16, 0.20, 0.13);
      pushBox(v, 0.06, 0.034, -crz - 0.012, 0.045, 0.046, 0.018, 0.78, 0.64, 0.22);
    } else {
      // Rear white snapback strap + adjustment studs
      pushBox(v, 0, 0.034, -crz - 0.002, 0.24, 0.040, 0.024, 0.95, 0.95, 0.95);
      for (var sd = -2; sd <= 2; sd++) {
        pushSphere(v, sd * 0.038, 0.034, -crz - 0.015, 0.012, 0.012, 0.012, 4, 6, 0.72, 0.74, 0.78);
      }
    }

    // 4. Curved, contoured visor brim (+Z forward, custom length/width for Elliot vs Guest)
    var uSegs = isPatrol ? 3 : 4, vSegs = 14;
    var brimArc = opts.brimArc || 1.14;
    var brimLen = opts.brimLen || 0.310;
    var archAmt = opts.archAmt || 0.038;
    var tiltAmt = opts.tiltAmt || 0.030;
    function brimPt(uIdx, vIdx, isTop) {
      var u = uIdx / uSegs;
      var th = -brimArc + (vIdx / vSegs) * brimArc * 2;
      var cF = 1.0 + 0.25 * Math.pow(Math.abs(Math.sin(2 * th)), 1.7) * (1.0 - u * 0.65);
      var rad = 0.318 * cF + u * brimLen;
      var px = Math.sin(th) * rad;
      var pz = Math.cos(th) * rad;
      var archDrop = -archAmt * Math.pow(th / brimArc, 2);
      var tiltDrop = -tiltAmt * u;
      var yTop = 0.020 + archDrop + tiltDrop;
      var thick = 0.026 * (1 - 0.16 * u);
      return [px, isTop ? yTop : (yTop - thick), pz];
    }
    for (var ui = 0; ui < uSegs; ui++) {
      for (var vi = 0; vi < vSegs; vi++) {
        var t00 = brimPt(ui, vi, true), t10 = brimPt(ui + 1, vi, true), t11 = brimPt(ui + 1, vi + 1, true), t01 = brimPt(ui, vi + 1, true);
        var b00 = brimPt(ui, vi, false), b10 = brimPt(ui + 1, vi, false), b11 = brimPt(ui + 1, vi + 1, false), b01 = brimPt(ui, vi + 1, false);
        var mx = (t00[0] + t11[0] + b00[0] + b11[0]) * 0.25;
        var my = (t00[1] + t11[1] + b00[1] + b11[1]) * 0.25;
        var mz = (t00[2] + t11[2] + b00[2] + b11[2]) * 0.25;
        var topCol = ui === uSegs - 1 ? opts.brimPiping : opts.brimTop;
        hatTri(t00[0],t00[1],t00[2], t10[0],t10[1],t10[2], t11[0],t11[1],t11[2], mx,my,mz, topCol[0],topCol[1],topCol[2]);
        hatTri(t00[0],t00[1],t00[2], t11[0],t11[1],t11[2], t01[0],t01[1],t01[2], mx,my,mz, topCol[0],topCol[1],topCol[2]);
        var uc = opts.underColor;
        hatTri(b00[0],b00[1],b00[2], b11[0],b11[1],b11[2], b10[0],b10[1],b10[2], mx,my,mz, uc[0],uc[1],uc[2]);
        hatTri(b00[0],b00[1],b00[2], b01[0],b01[1],b01[2], b11[0],b11[1],b11[2], mx,my,mz, uc[0],uc[1],uc[2]);
        if (ui === uSegs - 1) {
          var pc = opts.brimPiping;
          hatTri(t10[0],t10[1],t10[2], b10[0],b10[1],b10[2], b11[0],b11[1],b11[2], mx,my,mz, pc[0],pc[1],pc[2]);
          hatTri(t10[0],t10[1],t10[2], b11[0],b11[1],b11[2], t11[0],t11[1],t11[2], mx,my,mz, pc[0],pc[1],pc[2]);
        }
        if (vi === 0) {
          hatTri(t00[0],t00[1],t00[2], b00[0],b00[1],b00[2], b10[0],b10[1],b10[2], mx,my,mz, opts.brimPiping[0],opts.brimPiping[1],opts.brimPiping[2]);
          hatTri(t00[0],t00[1],t00[2], b10[0],b10[1],b10[2], t10[0],t10[1],t10[2], mx,my,mz, opts.brimPiping[0],opts.brimPiping[1],opts.brimPiping[2]);
        }
        if (vi === vSegs - 1) {
          hatTri(t01[0],t01[1],t01[2], t11[0],t11[1],t11[2], b11[0],b11[1],b11[2], mx,my,mz, opts.brimPiping[0],opts.brimPiping[1],opts.brimPiping[2]);
          hatTri(t01[0],t01[1],t01[2], b11[0],b11[1],b11[2], b01[0],b01[1],b01[2], mx,my,mz, opts.brimPiping[0],opts.brimPiping[1],opts.brimPiping[2]);
        }
      }
    }

    // 5. Front Emblem Crest (Pizza Slice Crest for Elliot OR Gold Star + Chevron Badge for Guest)
    var bz = crz * 0.95, by = isPatrol ? 0.118 : 0.138;
    if (opts.crest === "pizza") {
      for (var ei = 0; ei < 14; ei++) {
        var ea0 = (ei / 14) * Math.PI * 2, ea1 = ((ei + 1) / 14) * Math.PI * 2;
        var erO = 0.092, erI = 0.077;
        var ex0 = Math.cos(ea0) * erO, ey0 = by + Math.sin(ea0) * erO;
        var ex1 = Math.cos(ea1) * erO, ey1 = by + Math.sin(ea1) * erO;
        hatTri(0, by, bz - 0.015, ex0, ey0, bz + 0.010, ex1, ey1, bz + 0.010, 0, by, bz - 0.04, 0.88, 0.12, 0.14);
        hatTri(Math.cos(ea0)*erI, by+Math.sin(ea0)*erI, bz+0.014, ex0, ey0, bz+0.014, ex1, ey1, bz+0.014, 0, by, bz - 0.04, 0.98, 0.82, 0.22);
        hatTri(Math.cos(ea0)*erI, by+Math.sin(ea0)*erI, bz+0.014, ex1, ey1, bz+0.014, Math.cos(ea1)*erI, by+Math.sin(ea1)*erI, bz+0.014, 0, by, bz - 0.04, 0.98, 0.82, 0.22);
      }
      pushBox(v, 0, by + 0.040, bz + 0.018, 0.092, 0.020, 0.022, 0.86, 0.56, 0.18);
      hatTri(-0.040, by + 0.030, bz + 0.020, 0.040, by + 0.030, bz + 0.020, 0, by - 0.050, bz + 0.034, 0, by, bz - 0.02, 1.0, 0.86, 0.20);
      hatTri(-0.040, by + 0.030, bz + 0.008, 0, by - 0.050, bz + 0.008, 0.040, by + 0.030, bz + 0.008, 0, by, bz + 0.04, 0.92, 0.72, 0.14);
      pushSphere(v, -0.016, by + 0.012, bz + 0.026, 0.013, 0.013, 0.008, 4, 6, 0.88, 0.14, 0.14);
      pushSphere(v, 0.018, by + 0.010, bz + 0.026, 0.013, 0.013, 0.008, 4, 6, 0.88, 0.14, 0.14);
      pushSphere(v, 0.001, by - 0.018, bz + 0.030, 0.012, 0.012, 0.008, 4, 6, 0.88, 0.14, 0.14);
    } else if (opts.crest === "army") {
      // Tactical shield backing + dual gold chevrons + raised gold star emblem
      pushBox(v, 0, by, bz + 0.004, 0.16, 0.13, 0.024, 0.12, 0.15, 0.10);
      pushTiltedBox(v, -0.028, by - 0.032, bz + 0.018, 0.068, 0.016, 0.014, 0, 0.42, 0.96, 0.78, 0.20);
      pushTiltedBox(v, 0.028, by - 0.032, bz + 0.018, 0.068, 0.016, 0.014, 0, -0.42, 0.96, 0.78, 0.20);
      pushSphere(v, 0, by + 0.020, bz + 0.020, 0.032, 0.032, 0.018, 5, 6, 0.98, 0.82, 0.24);
      pushTiltedBox(v, 0, by + 0.020, bz + 0.022, 0.066, 0.018, 0.014, 0, 0.78, 0.98, 0.82, 0.24);
      pushTiltedBox(v, 0, by + 0.020, bz + 0.022, 0.066, 0.018, 0.014, 0, -0.78, 0.98, 0.82, 0.24);
    } else if (opts.crest === "guest666") {
      // Classic black-and-crimson Roblox "R" emblem badge on Guest 666's cap
      pushBox(v, 0, by, bz + 0.006, 0.145, 0.145, 0.022, 0.88, 0.10, 0.14);
      pushBox(v, 0, by, bz + 0.014, 0.118, 0.118, 0.016, 0.07, 0.07, 0.09);
      pushBox(v, -0.025, by, bz + 0.022, 0.022, 0.088, 0.014, 0.98, 0.16, 0.20);
      pushBox(v, 0.008, by + 0.024, bz + 0.022, 0.052, 0.038, 0.014, 0.98, 0.16, 0.20);
      pushTiltedBox(v, 0.012, by - 0.022, bz + 0.022, 0.022, 0.055, 0.014, 0, 0.52, 0.98, 0.16, 0.20);
    }

    // 6. Optional Delivery Headset Earpiece & Boom Mic (positioned cleanly outside ear & mouth when hat is raised)
    if (opts.headset) {
      pushSphere(v, -0.295, -0.145, 0.01, 0.036, 0.068, 0.068, 5, 8, 0.16, 0.18, 0.22);
      pushSphere(v, -0.312, -0.145, 0.01, 0.020, 0.042, 0.042, 4, 6, 0.90, 0.14, 0.16);
      pushTiltedBox(v, -0.295, -0.185, 0.13, 0.016, 0.016, 0.24, 0.20, 0, 0.18, 0.20, 0.24);
      pushSphere(v, -0.285, -0.205, 0.25, 0.020, 0.020, 0.020, 4, 6, 0.24, 0.92, 0.45);
    }

    // 7. Optional Piercing Demonic Horns (for Guest 666 cap)
    if (opts.horns) {
      for (var hs = -1; hs <= 1; hs += 2) {
        pushCylinder(v, hs * 0.175, cry * 0.66, 0.05, 0.066, 0.072, 0.045, 10, 0.45, 0.06, 0.08);
        pushTiltedBox(v, hs * 0.205, cry * 0.86, 0.03, 0.085, 0.17, 0.085, 0, hs * -0.28, 0.12, 0.09, 0.11);
        pushTiltedBox(v, hs * 0.265, cry * 1.18, -0.01, 0.062, 0.16, 0.062, 0, hs * -0.45, 0.58, 0.08, 0.12);
        pushTiltedBox(v, hs * 0.315, cry * 1.44, -0.03, 0.036, 0.13, 0.036, 0, hs * -0.22, 0.96, 0.16, 0.20);
      }
    }

    return createBufferMesh(v);
  }

  var elliotHatMesh = buildCapMesh({
    crx: 0.322, cry: 0.270, crz: 0.328, patrol: false,
    panelColor: function(pm) { return Math.sin(pm) > 0.50 ? [0.97, 0.96, 0.94] : [0.88, 0.11, 0.13]; },
    linerColor: [0.36, 0.06, 0.08],
    seamColor: [0.99, 0.99, 0.99],
    bandColor: [0.64, 0.08, 0.10],
    buttonColor: [0.92, 0.14, 0.16],
    brimTop: [0.88, 0.11, 0.13],
    brimPiping: [0.98, 0.97, 0.95],
    underColor: [0.42, 0.07, 0.09],
    brimArc: 1.14, brimLen: 0.310, archAmt: 0.038, tiltAmt: 0.030,
    crest: "pizza", headset: true
  });

  var guestHatMesh = buildCapMesh({
    crx: 0.322, cry: 0.220, crz: 0.328, patrol: true,
    panelColor: function(pm, ringIdx) {
      var patch = Math.sin(pm * 3.0 + ringIdx * 1.1);
      if (patch > 0.35) return [0.32, 0.38, 0.23];
      if (patch < -0.45) return [0.18, 0.23, 0.15];
      return [0.24, 0.30, 0.19];
    },
    linerColor: [0.10, 0.12, 0.09],
    seamColor: [0.36, 0.42, 0.28],
    bandColor: [0.14, 0.18, 0.12],
    buttonColor: [0.22, 0.26, 0.18],
    brimTop: [0.22, 0.28, 0.17],
    brimPiping: [0.15, 0.19, 0.12],
    underColor: [0.12, 0.14, 0.10],
    brimArc: 0.94, brimLen: 0.175, archAmt: 0.026, tiltAmt: 0.020,
    crest: "army", headset: false
  });

  function buildBuilderHatMesh() {
    var v = [];
    function hTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var rings = 8, segs = 24, crx = 0.332, cry = 0.285, crz = 0.340;
    function domePt(theta, phi, rs) {
      var cFlare = 1.0 + 0.24 * Math.pow(Math.abs(Math.sin(2 * phi)), 1.7) * Math.pow(Math.cos(theta), 1.4);
      var s = (rs || 1.0) * cFlare;
      return [Math.cos(theta) * Math.cos(phi) * crx * s, Math.sin(theta) * cry * (rs || 1.0), Math.cos(theta) * Math.sin(phi) * crz * s];
    }
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI * 0.5, t1 = ((i + 1) / rings) * Math.PI * 0.5;
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2, p1 = ((j + 1) / segs) * Math.PI * 2;
        var q = [domePt(t0, p0, 1), domePt(t0, p1, 1), domePt(t1, p1, 1), domePt(t1, p0, 1)];
        hTri(q[0][0],q[0][1],q[0][2], q[1][0],q[1][1],q[1][2], q[2][0],q[2][1],q[2][2], 0, 0.05, 0, 0.98, 0.72, 0.10);
        hTri(q[0][0],q[0][1],q[0][2], q[2][0],q[2][1],q[2][2], q[3][0],q[3][1],q[3][2], 0, 0.05, 0, 0.98, 0.72, 0.10);
        var qi = [domePt(t0, p0, 0.94), domePt(t0, p1, 0.94), domePt(t1, p1, 0.94), domePt(t1, p0, 0.94)];
        hTri(qi[0][0],qi[0][1],qi[0][2], qi[2][0],qi[2][1],qi[2][2], qi[1][0],qi[1][1],qi[1][2], 0, 0.05, 0, 0.24, 0.24, 0.28);
        hTri(qi[0][0],qi[0][1],qi[0][2], qi[3][0],qi[3][1],qi[3][2], qi[2][0],qi[2][1],qi[2][2], 0, 0.05, 0, 0.24, 0.24, 0.28);
      }
    }
    // 360-degree safety hardhat flared rim (wider front peak + upturned side gutters)
    for (var bj = 0; bj < segs; bj++) {
      var bp0 = (bj / segs) * Math.PI * 2, bp1 = ((bj + 1) / segs) * Math.PI * 2;
      var in0 = domePt(0, bp0, 1.0), in1 = domePt(0, bp1, 1.0);
      var f0 = 1.15 + 0.18 * Math.max(0, Math.sin(bp0)), f1 = 1.15 + 0.18 * Math.max(0, Math.sin(bp1));
      var out0 = domePt(0, bp0, f0), out1 = domePt(0, bp1, f1);
      var yUp0 = 0.018 * Math.pow(Math.cos(bp0), 2), yUp1 = 0.018 * Math.pow(Math.cos(bp1), 2);
      hTri(in0[0],0.012,in0[2], out0[0],yUp0,out0[2], out1[0],yUp1,out1[2], 0,-0.2,0, 0.96,0.68,0.08);
      hTri(in0[0],0.012,in0[2], out1[0],yUp1,out1[2], in1[0],0.012,in1[2], 0,-0.2,0, 0.96,0.68,0.08);
      hTri(in0[0],-0.010,in0[2], out1[0],yUp1-0.018,out1[2], out0[0],yUp0-0.018,out0[2], 0,0.2,0, 0.54,0.38,0.06);
      hTri(in0[0],-0.010,in0[2], in1[0],-0.010,in1[2], out1[0],yUp1-0.018,out1[2], 0,0.2,0, 0.54,0.38,0.06);
      hTri(out0[0],yUp0,out0[2], out0[0],yUp0-0.018,out0[2], out1[0],yUp1-0.018,out1[2], 0,0,0, 0.99,0.78,0.16);
      hTri(out0[0],yUp0,out0[2], out1[0],yUp1-0.018,out1[2], out1[0],yUp1,out1[2], 0,0,0, 0.99,0.78,0.16);
    }
    // 3 structural crown ridges + rear ratchet knob + front Builders wrench badge
    pushSphere(v, 0, cry * 0.60, 0, 0.065, cry * 0.44, crz * 0.88, 6, 8, 1.0, 0.80, 0.16);
    pushSphere(v, -0.10, cry * 0.56, -0.02, 0.036, cry * 0.38, crz * 0.72, 5, 6, 0.96, 0.74, 0.12);
    pushSphere(v, 0.10, cry * 0.56, -0.02, 0.036, cry * 0.38, crz * 0.72, 5, 6, 0.96, 0.74, 0.12);
    pushCylinder(v, 0, 0.02, -crz * 0.98, 0.055, 0.055, 0.035, 10, 0.18, 0.20, 0.24);
    pushBox(v, 0, 0.12, crz * 0.95, 0.14, 0.13, 0.03, 0.18, 0.20, 0.24);
    pushCylinder(v, 0, 0.12, crz * 0.97, 0.045, 0.045, 0.022, 10, 0.98, 0.82, 0.20);
    return createBufferMesh(v);
  }
  var builderHatMesh = buildBuilderHatMesh();

  function buildChanceHatMesh() {
    var v = [];
    function fTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var segs = 24, crx = 0.318, cry = 0.265, crz = 0.326;
    function fedPt(u, phi, rs) {
      var cFlare = 1.0 + 0.24 * Math.pow(Math.abs(Math.sin(2 * phi)), 1.7) * (1.0 - u * 0.6);
      var taper = 1.0 - 0.16 * u;
      var pinch = 1.0 - 0.18 * u * Math.pow(Math.cos(phi), 2) * Math.max(0, Math.sin(phi) + 0.6);
      var s = (rs || 1.0) * cFlare * taper * pinch;
      return [Math.cos(phi) * crx * s, u * cry, Math.sin(phi) * crz * s];
    }
    // Tapered pinched fedora crown + top center crease trough
    for (var ui = 0; ui < 5; ui++) {
      var u0 = ui / 5, u1 = (ui + 1) / 5;
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2, p1 = ((j + 1) / segs) * Math.PI * 2;
        var a0 = fedPt(u0, p0, 1), a1 = fedPt(u0, p1, 1), b1 = fedPt(u1, p1, 1), b0 = fedPt(u1, p0, 1);
        var col = ui === 0 ? [0.96, 0.80, 0.22] : [0.15, 0.15, 0.20];
        fTri(a0[0],a0[1],a0[2], a1[0],a1[1],a1[2], b1[0],b1[1],b1[2], 0, 0.05, 0, col[0],col[1],col[2]);
        fTri(a0[0],a0[1],a0[2], b1[0],b1[1],b1[2], b0[0],b0[1],b0[2], 0, 0.05, 0, col[0],col[1],col[2]);
        if (ui === 4) {
          var dip0 = -0.045 * Math.pow(Math.cos(p0), 2), dip1 = -0.045 * Math.pow(Math.cos(p1), 2);
          fTri(b0[0],b0[1],b0[2], b1[0],b1[1],b1[2], 0, cry - 0.045, 0, 0, -0.2, 0, 0.11, 0.11, 0.15);
          fTri(b0[0],b0[1]+dip0*0.2,b0[2], b1[0],b1[1]+dip1*0.2,b1[2], 0, cry - 0.048, 0, 0, -0.2, 0, 0.11, 0.11, 0.15);
        }
      }
    }
    // Swept fedora brim (snapped slightly down in front, curled gently upward on sides)
    for (var bj = 0; bj < segs; bj++) {
      var bp0 = (bj / segs) * Math.PI * 2, bp1 = ((bj + 1) / segs) * Math.PI * 2;
      var i0 = fedPt(0, bp0, 0.99), i1 = fedPt(0, bp1, 0.99);
      var o0 = fedPt(0, bp0, 1.50), o1 = fedPt(0, bp1, 1.50);
      var brY0 = 0.028 * Math.pow(Math.cos(bp0), 2) - 0.022 * Math.max(0, Math.sin(bp0));
      var brY1 = 0.028 * Math.pow(Math.cos(bp1), 2) - 0.022 * Math.max(0, Math.sin(bp1));
      fTri(i0[0],0.008,i0[2], o0[0],brY0,o0[2], o1[0],brY1,o1[2], 0,-0.2,0, 0.14,0.14,0.19);
      fTri(i0[0],0.008,i0[2], o1[0],brY1,o1[2], i1[0],0.008,i1[2], 0,-0.2,0, 0.14,0.14,0.19);
      fTri(i0[0],-0.012,i0[2], o1[0],brY1-0.018,o1[2], o0[0],brY0-0.018,o0[2], 0,0.2,0, 0.08,0.08,0.11);
      fTri(i0[0],-0.012,i0[2], i1[0],-0.012,i1[2], o1[0],brY1-0.018,o1[2], 0,0.2,0, 0.08,0.08,0.11);
      fTri(o0[0],brY0,o0[2], o0[0],brY0-0.018,o0[2], o1[0],brY1-0.018,o1[2], 0,0,0, 0.88,0.72,0.22);
      fTri(o0[0],brY0,o0[2], o1[0],brY1-0.018,o1[2], o1[0],brY1,o1[2], 0,0,0, 0.88,0.72,0.22);
    }
    // Playing card (Ace of Spades) tucked into gold hatband on right side
    pushTiltedBox(v, crx * 0.96, 0.095, 0.06, 0.014, 0.14, 0.10, -0.22, -0.18, 0.97, 0.96, 0.94);
    pushSphere(v, crx * 0.99, 0.105, 0.06, 0.010, 0.022, 0.020, 4, 6, 0.08, 0.08, 0.12);
    return createBufferMesh(v);
  }
  var chanceHatMesh = buildChanceHatMesh();

  function buildN7BurgerMesh() {
    var v = [];
    // Bottom toasted bun (y = 0.00..0.095) sitting flush on top of 007n7's head
    pushCylinder(v, 0, 0.048, 0, 0.305, 0.290, 0.095, 16, 0.88, 0.63, 0.26);
    // Thick seared beef patty with slightly wider radius
    pushCylinder(v, 0, 0.135, 0, 0.320, 0.322, 0.092, 16, 0.38, 0.20, 0.10);
    // Melted golden cheddar slice rotated 22 deg + 4 drooping corner flaps
    pushTiltedBox(v, 0, 0.195, 0, 0.56, 0.042, 0.56, 0, 0, 0.98, 0.82, 0.16);
    var cDirs = [[1, 1], [-1, 1], [1, -1], [-1, -1]];
    for (var ci = 0; ci < 4; ci++) {
      pushTiltedBox(v, cDirs[ci][0] * 0.265, 0.172, cDirs[ci][1] * 0.265, 0.11, 0.07, 0.11, cDirs[ci][1] * 0.35, cDirs[ci][0] * -0.35, 0.98, 0.80, 0.14);
    }
    // Ruffled green lettuce skirt
    pushPumpkin(v, 0, 0.232, 0, 0.342, 0.052, 0.342, 4, 14, 10, 0.22, 0.80, 0.24);
    // Tomato ring
    pushCylinder(v, 0, 0.268, 0, 0.285, 0.285, 0.052, 16, 0.92, 0.16, 0.16);
    // Glossy domed sesame top bun
    pushDome(v, 0, 0.282, 0, 0.312, 0.255, 0.312, 7, 16, 0.91, 0.65, 0.26);
    // 8 3D sesame seeds embedded cleanly along the dome surface
    var seeds = [
      [0.0, 0.15, 0.495], [-0.14, 0.10, 0.482], [0.14, 0.10, 0.482],
      [-0.18, -0.06, 0.472], [0.18, -0.06, 0.472], [0.0, -0.16, 0.485],
      [-0.08, 0.02, 0.520], [0.09, -0.02, 0.518]
    ];
    for (var si = 0; si < seeds.length; si++) {
      pushSphere(v, seeds[si][0], seeds[si][2], seeds[si][1], 0.024, 0.014, 0.017, 4, 6, 0.98, 0.95, 0.80);
    }
    return createBufferMesh(v);
  }
  var n7BurgerMesh = buildN7BurgerMesh();

  function buildShedletskyHairMesh() {
    var v = [];
    function sTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var rings = 7, segs = 24, crx = 0.326, cry = 0.275, crz = 0.334;
    function hairPt(theta, phi, rs) {
      var cFlare = 1.0 + 0.25 * Math.pow(Math.abs(Math.sin(2 * phi)), 1.7) * Math.pow(Math.cos(theta), 1.4);
      var s = (rs || 1.0) * cFlare;
      return [Math.cos(theta) * Math.cos(phi) * crx * s, Math.sin(theta) * cry * (rs || 1.0), Math.cos(theta) * Math.sin(phi) * crz * s];
    }
    // 1. Shaggy sculpted brown hair crown with alternating chestnut strand highlights
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI * 0.5, t1 = ((i + 1) / rings) * Math.PI * 0.5;
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2, p1 = ((j + 1) / segs) * Math.PI * 2;
        var q = [hairPt(t0, p0, 1), hairPt(t0, p1, 1), hairPt(t1, p1, 1), hairPt(t1, p0, 1)];
        var hl = ((j + i) % 3 === 0) ? 0.05 : 0;
        sTri(q[0][0],q[0][1],q[0][2], q[1][0],q[1][1],q[1][2], q[2][0],q[2][1],q[2][2], 0, 0.05, 0, 0.40+hl, 0.22+hl*0.5, 0.11);
        sTri(q[0][0],q[0][1],q[0][2], q[2][0],q[2][1],q[2][2], q[3][0],q[3][1],q[3][2], 0, 0.05, 0, 0.40+hl, 0.22+hl*0.5, 0.11);
      }
    }
    // 2. Draped back & side shaggy hair curtain cleanly outside the 0.26 head box walls
    for (var bj = 0; bj < segs; bj++) {
      var bp0 = (bj / segs) * Math.PI * 2, bp1 = ((bj + 1) / segs) * Math.PI * 2;
      var bpm = (bp0 + bp1) * 0.5;
      if (Math.sin(bpm) > 0.35) continue;
      var top0 = hairPt(0, bp0, 1.0), top1 = hairPt(0, bp1, 1.0);
      var bot0 = hairPt(0, bp0, 1.03), bot1 = hairPt(0, bp1, 1.03);
      var drop0 = Math.sin(bp0) < -0.3 ? -0.22 : -0.14;
      var drop1 = Math.sin(bp1) < -0.3 ? -0.22 : -0.14;
      sTri(top0[0],0.01,top0[2], bot0[0],drop0,bot0[2], bot1[0],drop1,bot1[2], 0,-0.05,0, 0.36,0.19,0.09);
      sTri(top0[0],0.01,top0[2], bot1[0],drop1,bot1[2], top1[0],0.01,top1[2], 0,-0.05,0, 0.36,0.19,0.09);
    }
    // 3. Swept front bangs + spiky top shaggy hair tufts
    for (var fi = -2; fi <= 2; fi++) {
      var fang = Math.PI * 0.5 + fi * 0.32;
      var fb = hairPt(0, fang, 1.07);
      pushTiltedBox(v, fb[0], -0.02, fb[2], 0.11, 0.11, 0.055, 0.25, fi * -0.18, 0.44, 0.25, 0.13);
    }
    var tufts = [[0, 0.29, 0.04, 0.18, -0.25], [-0.14, 0.26, -0.02, -0.28, -0.15], [0.14, 0.26, -0.02, 0.28, -0.15], [0, 0.25, -0.14, 0, -0.55]];
    for (var ti = 0; ti < tufts.length; ti++) {
      pushTiltedBox(v, tufts[ti][0], tufts[ti][1], tufts[ti][2], 0.12, 0.15, 0.11, tufts[ti][4], tufts[ti][3], 0.42, 0.24, 0.12);
    }
    // 4. White & crimson Telamon martial headband wrapping cleanly outside the hair base + tie tails
    for (var hj = 0; hj < segs; hj++) {
      var hp0 = (hj / segs) * Math.PI * 2, hp1 = ((hj + 1) / segs) * Math.PI * 2;
      var h0 = hairPt(0, hp0, 1.045), h1 = hairPt(0, hp1, 1.045);
      sTri(h0[0],-0.025,h0[2], h1[0],-0.025,h1[2], h1[0],0.045,h1[2], 0,0,0, 0.96,0.96,0.98);
      sTri(h0[0],-0.025,h0[2], h1[0],0.045,h1[2], h0[0],0.045,h0[2], 0,0,0, 0.96,0.96,0.98);
    }
    pushBox(v, 0, 0.012, crz * 1.055, 0.10, 0.085, 0.028, 0.96, 0.78, 0.18);
    pushTiltedBox(v, -0.075, -0.08, -crz * 1.08, 0.065, 0.22, 0.024, 0.35, 0.25, 0.90, 0.15, 0.17);
    pushTiltedBox(v, 0.075, -0.08, -crz * 1.08, 0.065, 0.22, 0.024, 0.35, -0.25, 0.90, 0.15, 0.17);
    return createBufferMesh(v);
  }
  var shedletskyHairMesh = buildShedletskyHairMesh();

  function buildTwotimeHairMesh() {
    var v = [];
    function tTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var rings = 7, segs = 24, crx = 0.324, cry = 0.265, crz = 0.332;
    function tPt(theta, phi, rs) {
      var cFlare = 1.0 + 0.25 * Math.pow(Math.abs(Math.sin(2 * phi)), 1.7) * Math.pow(Math.cos(theta), 1.4);
      var s = (rs || 1.0) * cFlare;
      return [Math.cos(theta) * Math.cos(phi) * crx * s, Math.sin(theta) * cry * (rs || 1.0), Math.cos(theta) * Math.sin(phi) * crz * s];
    }
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI * 0.5, t1 = ((i + 1) / rings) * Math.PI * 0.5;
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2, p1 = ((j + 1) / segs) * Math.PI * 2;
        var q = [tPt(t0, p0, 1), tPt(t0, p1, 1), tPt(t1, p1, 1), tPt(t1, p0, 1)];
        tTri(q[0][0],q[0][1],q[0][2], q[1][0],q[1][1],q[1][2], q[2][0],q[2][1],q[2][2], 0, 0.05, 0, 0.11, 0.10, 0.16);
        tTri(q[0][0],q[0][1],q[0][2], q[2][0],q[2][1],q[2][2], q[3][0],q[3][1],q[3][2], 0, 0.05, 0, 0.11, 0.10, 0.16);
      }
    }
    // Draped spiky sideburns & nape curtain outside 0.26 head walls
    for (var bj = 0; bj < segs; bj++) {
      var bp0 = (bj / segs) * Math.PI * 2, bp1 = ((bj + 1) / segs) * Math.PI * 2;
      if (Math.sin((bp0 + bp1) * 0.5) > 0.42) continue;
      var tA = tPt(0, bp0, 1.0), tB = tPt(0, bp1, 1.0);
      var bA = tPt(0, bp0, 1.04), bB = tPt(0, bp1, 1.04);
      var dA = Math.sin(bp0) < -0.2 ? -0.20 : -0.12;
      var dB = Math.sin(bp1) < -0.2 ? -0.20 : -0.12;
      tTri(tA[0],0.01,tA[2], bA[0],dA,bA[2], bB[0],dB,bB[2], 0,-0.05,0, 0.09,0.08,0.14);
      tTri(tA[0],0.01,tA[2], bB[0],dB,bB[2], tB[0],0.01,tB[2], 0,-0.05,0, 0.09,0.08,0.14);
    }
    // Swept front cultist bangs + 7 angled spiky crown tufts
    for (var fi = -2; fi <= 2; fi++) {
      var fang = Math.PI * 0.5 + fi * 0.30;
      var tb = tPt(0, fang, 1.09);
      pushCylinder(v, tb[0], -0.025, tb[2], 0.045, 0.005, 0.13, 6, 0.12, 0.10, 0.17);
    }
    var spikes = [
      [0, 0.28, 0.06, 0, -0.2], [-0.15, 0.25, 0.02, -0.45, -0.15], [0.15, 0.25, 0.02, 0.45, -0.15],
      [-0.12, 0.24, -0.14, -0.35, -0.55], [0.12, 0.24, -0.14, 0.35, -0.55],
      [-0.22, 0.14, -0.08, -0.75, -0.2], [0.22, 0.14, -0.08, 0.75, -0.2]
    ];
    for (var si = 0; si < spikes.length; si++) {
      pushTiltedBox(v, spikes[si][0], spikes[si][1], spikes[si][2], 0.085, 0.18, 0.085, spikes[si][4], spikes[si][3], 0.11, 0.10, 0.16);
    }
    return createBufferMesh(v);
  }
  var twotimeHairMesh = buildTwotimeHairMesh();

  function buildTaphHoodMesh() {
    var v = [];
    function hTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var rings = 10, segs = 24, crx = 0.34, cry = 0.34, crz = 0.35;
    function hoodPt(theta, phi, rs) {
      var y = -0.26 + (theta / Math.PI) * 0.62;
      var rad = Math.sin((theta / Math.PI) * 0.88 + 0.18);
      var cFlare = 1.0 + 0.16 * Math.pow(Math.abs(Math.sin(2 * phi)), 1.6);
      var s = (rs || 1.0) * rad * cFlare;
      var backPull = Math.sin(phi) < -0.2 ? (0.06 * Math.pow(1 - theta / Math.PI, 1.5)) : 0;
      return [Math.cos(phi) * crx * s, y * (rs ? (0.94 + 0.06 * rs) : 1), Math.sin(phi) * crz * s - backPull];
    }
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI, t1 = ((i + 1) / rings) * Math.PI;
      var tm = (t0 + t1) * 0.5;
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2, p1 = ((j + 1) / segs) * Math.PI * 2;
        var pm = (p0 + p1) * 0.5;
        // Arched face opening on +Z front
        var inOpening = Math.sin(pm) > 0.54 && tm > 0.72 && tm < 2.25;
        if (inOpening) continue;
        var q = [hoodPt(t0, p0, 1), hoodPt(t0, p1, 1), hoodPt(t1, p1, 1), hoodPt(t1, p0, 1)];
        var isTrim = Math.sin(pm) > 0.35 && tm > 0.50 && tm < 2.45;
        var col = isTrim ? [0.90, 0.72, 0.24] : [0.35, 0.27, 0.15];
        hTri(q[0][0],q[0][1],q[0][2], q[1][0],q[1][1],q[1][2], q[2][0],q[2][1],q[2][2], 0, 0.02, 0, col[0],col[1],col[2]);
        hTri(q[0][0],q[0][1],q[0][2], q[2][0],q[2][1],q[2][2], q[3][0],q[3][1],q[3][2], 0, 0.02, 0, col[0],col[1],col[2]);
        var qi = [hoodPt(t0, p0, 0.90), hoodPt(t0, p1, 0.90), hoodPt(t1, p1, 0.90), hoodPt(t1, p0, 0.90)];
        hTri(qi[0][0],qi[0][1],qi[0][2], qi[2][0],qi[2][1],qi[2][2], qi[1][0],qi[1][1],qi[1][2], 0, 0.02, 0, 0.07, 0.06, 0.09);
        hTri(qi[0][0],qi[0][1],qi[0][2], qi[3][0],qi[3][1],qi[3][2], qi[2][0],qi[2][1],qi[2][2], 0, 0.02, 0, 0.07, 0.06, 0.09);
      }
    }
    // Dark inner shadow face core + brass-rimmed glowing magenta eyes + back pointed hood tail
    pushSphere(v, 0, 0.02, 0.0, 0.23, 0.23, 0.23, 6, 10, 0.06, 0.05, 0.08);
    pushCylinder(v, -0.105, 0.05, 0.215, 0.058, 0.058, 0.035, 10, 0.78, 0.62, 0.22);
    pushCylinder(v, 0.105, 0.05, 0.215, 0.058, 0.058, 0.035, 10, 0.78, 0.62, 0.22);
    pushSphere(v, -0.105, 0.05, 0.235, 0.042, 0.042, 0.028, 5, 8, 1.0, 0.34, 0.94);
    pushSphere(v, 0.105, 0.05, 0.235, 0.042, 0.042, 0.028, 5, 8, 1.0, 0.34, 0.94);
    pushTiltedBox(v, 0, 0.08, -0.34, 0.18, 0.16, 0.24, -0.55, 0, 0.32, 0.24, 0.13);
    return createBufferMesh(v);
  }
  var taphHoodMesh = buildTaphHoodMesh();

  function buildVeeronicaHeadMesh() {
    var v = [];
    // Stepped CRT monitor casing + pink outer screen bezel + rear cathode neck
    pushBox(v, 0, 0, 0, 0.62, 0.52, 0.44, 0.20, 0.22, 0.30);
    pushBox(v, 0, 0, 0.22, 0.65, 0.55, 0.06, 0.26, 0.28, 0.38);
    pushBox(v, 0, 0, -0.26, 0.38, 0.34, 0.14, 0.15, 0.17, 0.24);
    pushBox(v, 0, 0.27, 0, 0.44, 0.03, 0.28, 0.12, 0.14, 0.20);
    // Glowing neon pink CRT screen + ^ ^ happy visor eyes + pixel w smile
    pushBox(v, 0, 0, 0.245, 0.52, 0.42, 0.04, 1.0, 0.34, 0.86);
    pushTiltedBox(v, -0.11, 0.07, 0.272, 0.10, 0.028, 0.02, 0, 0.45, 1.0, 0.96, 1.0);
    pushTiltedBox(v, -0.11, 0.07, 0.272, 0.10, 0.028, 0.02, 0, -0.45, 1.0, 0.96, 1.0);
    pushTiltedBox(v, 0.11, 0.07, 0.272, 0.10, 0.028, 0.02, 0, 0.45, 1.0, 0.96, 1.0);
    pushTiltedBox(v, 0.11, 0.07, 0.272, 0.10, 0.028, 0.02, 0, -0.45, 1.0, 0.96, 1.0);
    pushBox(v, 0, -0.07, 0.272, 0.16, 0.032, 0.02, 1.0, 0.96, 1.0);
    // Right-side dual rotary channel dials
    pushBox(v, 0.32, 0.08, 0.02, 0.05, 0.09, 0.09, 0.86, 0.86, 0.94);
    pushBox(v, 0.32, -0.07, 0.02, 0.04, 0.07, 0.07, 0.98, 0.36, 0.84);
    // Flush bolted coil bases + continuous angled rabbit-ear antennas + glowing orb tips
    pushCylinder(v, -0.11, 0.295, 0, 0.046, 0.046, 0.06, 10, 0.28, 0.30, 0.38);
    pushCylinder(v, 0.11, 0.295, 0, 0.046, 0.046, 0.06, 10, 0.28, 0.30, 0.38);
    pushTiltedBox(v, -0.18, 0.48, 0, 0.035, 0.38, 0.035, 0, 0.36, 0.84, 0.88, 0.94);
    pushTiltedBox(v, 0.18, 0.48, 0, 0.035, 0.38, 0.035, 0, -0.36, 0.84, 0.88, 0.94);
    pushSphere(v, -0.25, 0.66, 0, 0.058, 0.058, 0.058, 6, 8, 1.0, 0.38, 0.90);
    pushSphere(v, 0.25, 0.66, 0, 0.058, 0.058, 0.058, 6, 8, 1.0, 0.38, 0.90);
    return createBufferMesh(v);
  }
  var veeronicaHeadMesh = buildVeeronicaHeadMesh();

  function buildDusekkarHeadMesh() {
    var v = [];
    // 12-lobe ribbed spectral blue Jack-o'-Lantern pumpkin
    pushPumpkin(v, 0, 0, 0, 0.34, 0.29, 0.34, 8, 12, 16, 0.24, 0.84, 1.0);
    // Glowing carved triangular eyes + jagged teeth flush on front face
    pushTiltedBox(v, -0.11, 0.05, 0.31, 0.095, 0.08, 0.04, 0, 0.15, 1.0, 0.95, 0.35);
    pushTiltedBox(v, 0.11, 0.05, 0.31, 0.095, 0.08, 0.04, 0, -0.15, 1.0, 0.95, 0.35);
    for (var dg = -1.5; dg <= 1.5; dg += 1.0) {
      pushBox(v, dg * 0.072, -0.095 + Math.abs(dg) * 0.010, 0.315 - Math.abs(dg) * 0.015, 0.048, 0.055, 0.035, 1.0, 0.94, 0.32);
    }
    // Twisted green pumpkin stem rooted into top crown
    pushCylinder(v, 0, 0.32, 0, 0.038, 0.068, 0.17, 10, 0.22, 0.62, 0.24);
    pushTiltedBox(v, 0.02, 0.41, -0.02, 0.045, 0.09, 0.045, -0.25, -0.30, 0.20, 0.56, 0.22);
    // Multi-pronged branching stag antlers rooted directly into upper pumpkin lobes
    pushTiltedBox(v, -0.22, 0.33, 0, 0.055, 0.34, 0.055, 0, 0.48, 0.34, 0.24, 0.15);
    pushTiltedBox(v, -0.35, 0.47, 0.02, 0.040, 0.20, 0.040, 0.15, 0.82, 0.38, 0.27, 0.17);
    pushTiltedBox(v, -0.27, 0.46, -0.03, 0.036, 0.18, 0.036, -0.25, 0.18, 0.38, 0.27, 0.17);
    pushTiltedBox(v, 0.22, 0.33, 0, 0.055, 0.34, 0.055, 0, -0.48, 0.34, 0.24, 0.15);
    pushTiltedBox(v, 0.35, 0.47, 0.02, 0.040, 0.20, 0.040, 0.15, -0.82, 0.38, 0.27, 0.17);
    pushTiltedBox(v, 0.27, 0.46, -0.03, 0.036, 0.18, 0.036, -0.25, -0.18, 0.38, 0.27, 0.17);
    return createBufferMesh(v);
  }
  var dusekkarHeadMesh = buildDusekkarHeadMesh();

  // ---- Sculpted Zero-Clipping Headwear Meshes for All 7 Forsaken Killers ----
  function buildSlasherHeadwearMesh() {
    var v = [];
    function kTri(ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b) {
      pushOrientedTri(v, ax, ay, az, bx, by, bz, cx, cy, cz, rx, ry, rz, r, g, b);
    }
    var rings = 7, segs = 22, crx = 0.330, cry = 0.275, crz = 0.338;
    function hdPt(t, p, rs) {
      var cf = 1.0 + 0.24 * Math.pow(Math.abs(Math.sin(2 * p)), 1.7) * Math.pow(Math.cos(t), 1.4);
      var s = (rs || 1.0) * cf;
      return [Math.cos(t) * Math.cos(p) * crx * s, Math.sin(t) * cry * (rs || 1.0), Math.cos(t) * Math.sin(p) * crz * s];
    }
    // Dark tactical hood cap covering top & back cleanly above/around head
    for (var i = 0; i < rings; i++) {
      var t0 = (i / rings) * Math.PI * 0.5, t1 = ((i + 1) / rings) * Math.PI * 0.5;
      for (var j = 0; j < segs; j++) {
        var p0 = (j / segs) * Math.PI * 2, p1 = ((j + 1) / segs) * Math.PI * 2;
        var q = [hdPt(t0, p0, 1), hdPt(t0, p1, 1), hdPt(t1, p1, 1), hdPt(t1, p0, 1)];
        kTri(q[0][0],q[0][1],q[0][2], q[1][0],q[1][1],q[1][2], q[2][0],q[2][1],q[2][2], 0, 0.05, 0, 0.14, 0.16, 0.21);
        kTri(q[0][0],q[0][1],q[0][2], q[2][0],q[2][1],q[2][2], q[3][0],q[3][1],q[3][2], 0, 0.05, 0, 0.14, 0.16, 0.21);
      }
    }
    for (var bj = 0; bj < segs; bj++) {
      var bp0 = (bj / segs) * Math.PI * 2, bp1 = ((bj + 1) / segs) * Math.PI * 2;
      if (Math.sin((bp0 + bp1) * 0.5) > 0.35) continue;
      var a0 = hdPt(0, bp0, 1.02), a1 = hdPt(0, bp1, 1.02);
      kTri(a0[0],0.01,a0[2], a0[0],-0.28,a0[2], a1[0],-0.28,a1[2], 0,-0.05,0, 0.11,0.13,0.18);
      kTri(a0[0],0.01,a0[2], a1[0],-0.28,a1[2], a1[0],0.01,a1[2], 0,-0.05,0, 0.11,0.13,0.18);
    }
    // Contoured Ivory Hockey Mask flush in front (+Z), wrapped with black leather straps
    pushSphere(v, 0, -0.22, 0.245, 0.265, 0.285, 0.095, 8, 14, 0.94, 0.94, 0.96);
    pushBox(v, 0, -0.15, 0.31, 0.42, 0.05, 0.05, 0.86, 0.86, 0.90);
    // Crimson hockey chevrons + nose triangle + side strap buckles
    pushTiltedBox(v, -0.025, -0.06, 0.336, 0.075, 0.022, 0.018, 0, 0.55, 0.90, 0.10, 0.12);
    pushTiltedBox(v, 0.025, -0.06, 0.336, 0.075, 0.022, 0.018, 0, -0.55, 0.90, 0.10, 0.12);
    pushBox(v, -0.145, -0.25, 0.312, 0.085, 0.024, 0.018, 0.88, 0.10, 0.12);
    pushBox(v, 0.145, -0.25, 0.312, 0.085, 0.024, 0.018, 0.88, 0.10, 0.12);
    // Glowing crimson eye sockets + vent holes + leather side straps
    pushSphere(v, -0.10, -0.19, 0.332, 0.052, 0.042, 0.020, 5, 8, 1.0, 0.14, 0.14);
    pushSphere(v, 0.10, -0.19, 0.332, 0.052, 0.042, 0.020, 5, 8, 1.0, 0.14, 0.14);
    for (var vh = -1; vh <= 1; vh++) {
      pushSphere(v, vh * 0.045, -0.32, 0.330, 0.014, 0.014, 0.014, 4, 6, 0.16, 0.16, 0.18);
      pushSphere(v, vh * 0.045, -0.37, 0.318, 0.014, 0.014, 0.014, 4, 6, 0.16, 0.16, 0.18);
    }
    pushBox(v, -0.285, -0.19, 0.02, 0.035, 0.055, 0.56, 0.10, 0.10, 0.12);
    pushBox(v, 0.285, -0.19, 0.02, 0.035, 0.055, 0.56, 0.10, 0.10, 0.12);
    return createBufferMesh(v);
  }
  var slasherHeadwearMesh = buildSlasherHeadwearMesh();

  function buildRascalHornsMesh() {
    var v = [];
    // Dark obsidian spiked collar crown ring seated flush on top of c00lkidd's head
    pushCylinder(v, 0, 0.025, 0, 0.295, 0.315, 0.065, 16, 0.14, 0.06, 0.08);
    for (var st = 0; st < 8; st++) {
      var sa = (st / 8) * Math.PI * 2;
      pushCylinder(v, Math.cos(sa) * 0.29, 0.075, Math.sin(sa) * 0.29, 0.004, 0.032, 0.065, 6, 0.96, 0.26, 0.14);
    }
    // Two multi-segmented curved demonic horns rising outward & curving forward
    for (var s = -1; s <= 1; s += 2) {
      pushCylinder(v, s * 0.18, 0.085, 0.02, 0.056, 0.076, 0.12, 10, 0.16, 0.06, 0.07);
      pushTiltedBox(v, s * 0.24, 0.20, 0.04, 0.095, 0.16, 0.095, 0, s * -0.40, 0.28, 0.07, 0.09);
      pushTiltedBox(v, s * 0.29, 0.35, 0.08, 0.065, 0.16, 0.065, 0.25, s * -0.18, 0.88, 0.18, 0.12);
      pushSphere(v, s * 0.30, 0.44, 0.11, 0.035, 0.055, 0.035, 5, 8, 1.0, 0.72, 0.18);
    }
    // Mischievous fiery brow tufts front & back
    for (var tf = -2; tf <= 2; tf++) {
      pushTiltedBox(v, tf * 0.09, -0.02, 0.28, 0.075, 0.11, 0.05, 0.25, tf * -0.18, 0.78, 0.10, 0.12);
    }
    return createBufferMesh(v);
  }
  var rascalHornsMesh = buildRascalHornsMesh();

  function buildCorruptorCrownMesh() {
    var v = [];
    // Matte obsidian Domino Crown base ring cleanly atop 1x1x1x1's head
    pushCylinder(v, 0, 0.038, 0, 0.29, 0.31, 0.08, 8, 0.07, 0.08, 0.10);
    pushCylinder(v, 0, 0.085, 0, 0.27, 0.29, 0.035, 8, 0.20, 1.0, 0.35);
    // Four iconic vertical black Domino monolith slabs with glowing emerald & ivory pips
    for (var di = 0; di < 4; di++) {
      var da = di * Math.PI * 0.5;
      var cx = Math.sin(da) * 0.23, cz = Math.cos(da) * 0.23;
      pushTiltedBox(v, cx, 0.23, cz, 0.21, 0.29, 0.065, da, 0, 0.06, 0.07, 0.09);
      pushTiltedBox(v, cx, 0.23, cz, 0.225, 0.026, 0.072, da, 0, 0.24, 1.0, 0.38);
      var ox = Math.sin(da) * 0.268, oz = Math.cos(da) * 0.268;
      pushSphere(v, ox, 0.31, oz, 0.022, 0.022, 0.022, 4, 6, 0.92, 1.0, 0.92);
      pushSphere(v, ox, 0.15, oz, 0.022, 0.022, 0.022, 4, 6, 0.25, 1.0, 0.38);
    }
    // Central levitating emerald crystal inside the crown
    pushCylinder(v, 0, 0.28, 0, 0.002, 0.065, 0.14, 6, 0.25, 1.0, 0.38);
    pushCylinder(v, 0, 0.16, 0, 0.065, 0.002, 0.11, 6, 0.20, 0.90, 0.32);
    return createBufferMesh(v);
  }
  var corruptorCrownMesh = buildCorruptorCrownMesh();

  function buildJohndoeCrownMesh() {
    var v = [];
    // Half classic spiky Roblox blonde tufts (left) fused with creeping dark corruption spikes (right)
    pushTiltedBox(v, -0.14, 0.05, 0.04, 0.24, 0.11, 0.42, 0, 0.12, 0.92, 0.76, 0.22);
    pushTiltedBox(v, -0.18, 0.15, 0.02, 0.14, 0.17, 0.16, 0.2, 0.34, 0.96, 0.80, 0.24);
    pushTiltedBox(v, -0.05, 0.17, -0.05, 0.14, 0.19, 0.14, -0.2, 0.18, 0.90, 0.72, 0.20);
    // Asymmetric jagged black & crimson malware corruption crown erupting from right & top
    var shards = [
      [0.14, 0.18, 0.04, 0.0, -0.34, 0.12, 0.36, 0.12, [0.09, 0.08, 0.10]],
      [0.24, 0.24, -0.06, 0.3, -0.58, 0.09, 0.32, 0.09, [0.14, 0.07, 0.09]],
      [0.08, 0.28, -0.14, -0.4, -0.18, 0.10, 0.38, 0.10, [0.85, 0.16, 0.14]],
      [-0.08, 0.22, -0.18, -0.5, 0.22, 0.09, 0.28, 0.09, [0.10, 0.08, 0.11]],
      [0.20, 0.10, 0.18, 0.25, -0.42, 0.08, 0.24, 0.08, [0.95, 0.65, 0.15]]
    ];
    for (var si = 0; si < shards.length; si++) {
      var sh = shards[si];
      pushTiltedBox(v, sh[0], sh[1], sh[2], sh[5], sh[6], sh[7], sh[3], sh[4], sh[8][0], sh[8][1], sh[8][2]);
    }
    // Glowing corrupted red right-eye binary patch on front face
    pushBox(v, 0.12, -0.17, 0.275, 0.21, 0.16, 0.04, 0.09, 0.08, 0.11);
    pushSphere(v, 0.12, -0.17, 0.295, 0.048, 0.048, 0.025, 5, 8, 1.0, 0.18, 0.14);
    pushSphere(v, -0.11, -0.17, 0.275, 0.036, 0.036, 0.020, 4, 6, 0.12, 0.12, 0.14);
    return createBufferMesh(v);
  }
  var johndoeCrownMesh = buildJohndoeCrownMesh();

  function buildNoliMaskCrownMesh() {
    var v = [];
    // Dark void velvet crown cap base
    pushDome(v, 0, 0.0, 0, 0.31, 0.18, 0.31, 6, 14, 0.12, 0.07, 0.20);
    // 3-pointed Void Jester Crown spires tipped with glowing Void Star orbs
    var prongs = [[0, 0.30, 0.14, -0.25, 0], [-0.21, 0.26, -0.06, 0.2, 0.38], [0.21, 0.26, -0.06, 0.2, -0.38]];
    for (var pi = 0; pi < prongs.length; pi++) {
      var pr = prongs[pi];
      pushTiltedBox(v, pr[0], pr[1], pr[2], 0.09, 0.28, 0.09, pr[3], pr[4], 0.20, 0.09, 0.34);
      pushSphere(v, pr[0] * 1.25, pr[1] + 0.15, pr[2], 0.052, 0.052, 0.052, 6, 8, 0.80, 0.35, 1.0);
    }
    // Split Comedy (left ivory) & Tragedy (right void-obsidian) Theater Mask flush in front
    pushBox(v, -0.135, -0.23, 0.275, 0.26, 0.48, 0.06, 0.94, 0.92, 0.96);
    pushBox(v, 0.135, -0.23, 0.275, 0.26, 0.48, 0.06, 0.10, 0.07, 0.16);
    pushBox(v, 0, -0.23, 0.295, 0.022, 0.49, 0.03, 0.68, 0.26, 0.96);
    // Comedy eye & smile / Tragedy hollow eye & violet tear streak
    pushSphere(v, -0.12, -0.17, 0.305, 0.042, 0.036, 0.022, 4, 6, 0.08, 0.06, 0.12);
    pushTiltedBox(v, -0.12, -0.31, 0.305, 0.13, 0.028, 0.02, 0, -0.25, 0.08, 0.06, 0.12);
    pushSphere(v, 0.12, -0.17, 0.305, 0.048, 0.044, 0.024, 5, 8, 0.82, 0.34, 1.0);
    pushBox(v, 0.12, -0.26, 0.305, 0.024, 0.11, 0.02, 0.72, 0.28, 1.0);
    pushTiltedBox(v, 0.12, -0.33, 0.305, 0.13, 0.026, 0.02, 0, 0.28, 0.82, 0.34, 1.0);
    return createBufferMesh(v);
  }
  var noliMaskCrownMesh = buildNoliMaskCrownMesh();

  var guest666HatMesh = buildCapMesh({
    crx: 0.324, cry: 0.255, crz: 0.330, patrol: false,
    panelColor: function(pm, ringIdx) { return (ringIdx === 0 || Math.abs(Math.cos(pm)) > 0.72) ? [0.10, 0.10, 0.13] : [0.06, 0.06, 0.08]; },
    linerColor: [0.22, 0.04, 0.05],
    seamColor: [0.88, 0.12, 0.16],
    bandColor: [0.55, 0.08, 0.10],
    buttonColor: [0.92, 0.14, 0.16],
    brimTop: [0.08, 0.08, 0.10],
    brimPiping: [0.92, 0.12, 0.16],
    underColor: [0.52, 0.07, 0.09],
    brimArc: 1.12, brimLen: 0.295, archAmt: 0.036, tiltAmt: 0.028,
    crest: "guest666", headset: false, horns: true
  });

  function buildNosferatuHatMesh() {
    var v = [];
    // Contoured midnight gothic top-hat brim + slightly flared velvet crown
    pushCylinder(v, 0, 0.015, 0, 0.44, 0.46, 0.032, 18, 0.08, 0.06, 0.09);
    pushCylinder(v, 0, 0.034, 0, 0.46, 0.46, 0.014, 18, 0.72, 0.12, 0.22);
    pushCylinder(v, 0, 0.22, 0, 0.325, 0.285, 0.39, 16, 0.10, 0.07, 0.12);
    // Crimson satin hatband + ornate gold bat-crest clasp
    pushCylinder(v, 0, 0.072, 0, 0.296, 0.290, 0.085, 16, 0.80, 0.10, 0.20);
    pushBox(v, 0, 0.072, 0.298, 0.11, 0.075, 0.024, 0.94, 0.76, 0.24);
    pushBox(v, 0, 0.072, 0.308, 0.055, 0.042, 0.016, 0.90, 0.12, 0.24);
    // Swept silver vampire temple locks tucked cleanly beneath the brim
    pushTiltedBox(v, -0.285, -0.14, -0.04, 0.07, 0.28, 0.26, 0, 0.08, 0.62, 0.64, 0.70);
    pushTiltedBox(v, 0.285, -0.14, -0.04, 0.07, 0.28, 0.26, 0, -0.08, 0.62, 0.64, 0.70);
    // Ornate Bat-Wing Masquerade Mask + glowing ruby eyes + sharp fangs
    pushBox(v, 0, -0.175, 0.274, 0.44, 0.11, 0.045, 0.12, 0.07, 0.14);
    pushTiltedBox(v, -0.23, -0.145, 0.270, 0.18, 0.08, 0.032, 0, -0.45, 0.78, 0.12, 0.24);
    pushTiltedBox(v, 0.23, -0.145, 0.270, 0.18, 0.08, 0.032, 0, 0.45, 0.78, 0.12, 0.24);
    pushSphere(v, -0.10, -0.175, 0.298, 0.042, 0.032, 0.022, 5, 8, 1.0, 0.18, 0.34);
    pushSphere(v, 0.10, -0.175, 0.298, 0.042, 0.032, 0.022, 5, 8, 1.0, 0.18, 0.34);
    pushCylinder(v, -0.055, -0.345, 0.275, 0.002, 0.018, 0.048, 6, 0.98, 0.96, 0.96);
    pushCylinder(v, 0.055, -0.345, 0.275, 0.002, 0.018, 0.048, 6, 0.98, 0.96, 0.96);
    return createBufferMesh(v);
  }
  var nosferatuHatMesh = buildNosferatuHatMesh();
  /* @FORSAKEN_SHARED_RENDER_INIT_END */

  /* @FORSAKEN_SHARED_MAPS_START */
  // ---- Expanded Multi-Map Builder, Ramps, Platforms & Grid Pathfinding ----
  var colliders = [];
  var ramps = [];
  var platforms = [];
  var staticVerts = [];
  var streetLamps = [];
  var staticMesh = null;

  var NAV_MIN = -82;
  var NAV_CELL = 2.0;
  var NAV_N = 82; // covers [-82, +82)
  var activeLimit = 62;
  var navBlocked = new Uint8Array(NAV_N * NAV_N);
  var wallNavBlocked = new Uint8Array(NAV_N * NAV_N);
  var builderWalls = [];
  var builderTurrets = [];
  var nextWallId = 1;
  var walkableCells = [];
  var navG = new Float32Array(NAV_N * NAV_N);
  var navParent = new Int32Array(NAV_N * NAV_N);
  var navClosed = new Uint8Array(NAV_N * NAV_N);
  var navSurfaceY = new Float32Array(NAV_N * NAV_N);
  var navCellKind = new Uint8Array(NAV_N * NAV_N); // 0=ground, 1=ramp, 2=deck
  var navRampId = new Int16Array(NAV_N * NAV_N);

  var MAP_DEFS = {
    camp: {
      id: "camp", name: "CAMP FORSAKEN", limit: 62,
      desc: "Cursed woods, cabin, campfire, watchtower ramps & walls.",
      fog: [0.024, 0.024, 0.042], moon: [0.95, 0.12, 0.14],
      firePos: [-14, 1.2, 12], fireCol: [1.7, 0.65, 0.18], lampCol: [1.2, 0.82, 0.40],
      playerSpawn: [0, 12], killerSpawn: [-44, -44],
      genSpots: [[-30, -14], [30, 16], [-34, 36], [43, -24], [0, -40], [28, 42]]
    },
    yorick: {
      id: "yorick", name: "YORICK'S RESTING PLACE", limit: 62,
      desc: "Grand manor, balcony ramps, skull mausoleum & courtyard walls.",
      fog: [0.032, 0.024, 0.058], moon: [0.84, 0.82, 1.0],
      firePos: [0, 1.8, 0], fireCol: [0.45, 1.35, 1.65], lampCol: [0.75, 0.90, 1.35],
      playerSpawn: [0, 14], killerSpawn: [-46, -46],
      genSpots: [[-26, -24], [34, 8], [-30, 32], [30, -32], [0, -42], [26, 38]]
    },
    glass: {
      id: "glass", name: "GLASS HOUSES", limit: 62,
      desc: "Glass pavilions, steel catwalk ramps, desert cliffs & walls.",
      fog: [0.025, 0.036, 0.055], moon: [0.72, 0.94, 1.0],
      firePos: [0, 2.2, 0], fireCol: [0.25, 1.35, 1.55], lampCol: [0.55, 1.05, 1.30],
      playerSpawn: [0, 14], killerSpawn: [-46, -46],
      genSpots: [[-34, -16], [34, 16], [-24, 28], [26, -38], [0, -42], [24, 32]]
    },
    brandonworks: {
      id: "brandonworks", name: "BRANDONWORKS", limit: 80,
      desc: "Classic red-brick clocktower, Happy Home manor, brick archways & fountain.",
      fog: [0.045, 0.026, 0.038], moon: [0.98, 0.82, 0.62],
      firePos: [0, 2.5, 0], fireCol: [1.5, 0.55, 0.25], lampCol: [1.1, 0.78, 0.45],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-46, -10], [46, 10], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    horrorhotel: {
      id: "horrorhotel", name: "HORROR HOTEL", limit: 80,
      desc: "Haunted hotel lobby, crimson mezzanine, grand ballroom & hedge maze.",
      fog: [0.042, 0.014, 0.026], moon: [0.95, 0.25, 0.30],
      firePos: [0, 2.6, 0], fireCol: [1.55, 0.32, 0.28], lampCol: [1.25, 0.62, 0.42],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-46, -8], [46, 8], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    planetvoss: {
      id: "planetvoss", name: "PLANET VOSS", limit: 80,
      desc: "Crashed starship rocket, alien crater monolith, biodome outpost & crystals.",
      fog: [0.030, 0.018, 0.068], moon: [0.65, 0.45, 1.0],
      firePos: [0, 2.5, 0], fireCol: [0.45, 1.4, 1.8], lampCol: [0.55, 0.85, 1.45],
      playerSpawn: [0, 20], killerSpawn: [-60, -60],
      genSpots: [[-46, -8], [46, 8], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    assassin: {
      id: "assassin", name: "ULTIMATE ASSASSIN GROUNDS", limit: 80,
      desc: "Three-tiered dojo pagoda, twin red Torii gates, toxic moat & training yard.",
      fog: [0.018, 0.038, 0.028], moon: [0.55, 1.0, 0.65],
      firePos: [0, 2.4, 0], fireCol: [0.35, 1.65, 0.55], lampCol: [0.55, 1.25, 0.72],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-42, -10], [42, 10], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    piratebay: {
      id: "piratebay", name: "PIRATE BAY", limit: 80,
      desc: "Beached pirate galleon ship, striped coastal lighthouse, dockyard & barrel coves.",
      fog: [0.018, 0.032, 0.052], moon: [0.85, 0.92, 1.0],
      firePos: [0, 2.0, 18], fireCol: [1.65, 0.72, 0.22], lampCol: [1.15, 0.88, 0.45],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-54, 14], [48, 12], [-20, 48], [22, -46], [0, -60], [0, 60]]
    },
    underground: {
      id: "underground", name: "UNDERGROUND WAR", limit: 80,
      desc: "Twin opposing bunker forts, central trench watchtower & stalagmite caverns.",
      fog: [0.016, 0.018, 0.032], moon: [0.42, 0.52, 0.95],
      firePos: [0, 2.2, 0], fireCol: [1.35, 0.55, 0.25], lampCol: [0.85, 0.92, 1.25],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-46, -10], [46, 10], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    robloxhq: {
      id: "robloxhq", name: "ROBLOX HQ", limit: 80,
      desc: "Slanted crimson Roblox monument, rooftop helipad, server farm & atrium.",
      fog: [0.024, 0.028, 0.045], moon: [0.88, 0.92, 1.0],
      firePos: [0, 2.6, 0], fireCol: [1.6, 0.22, 0.22], lampCol: [0.95, 1.05, 1.25],
      playerSpawn: [0, 20], killerSpawn: [-60, -60],
      genSpots: [[-46, -8], [46, 8], [-20, 46], [20, -46], [0, -60], [0, 60]]
    },
    tempest: {
      id: "tempest", name: "THE TEMPEST", limit: 80,
      desc: "Obsidian storm ritual altar, 8 rune pylons, temple archways & jagged spires.",
      fog: [0.028, 0.018, 0.056], moon: [0.58, 0.78, 1.0],
      firePos: [0, 2.8, 0], fireCol: [0.42, 1.25, 1.85], lampCol: [0.68, 0.92, 1.45],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-46, -10], [46, 10], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    carnival: {
      id: "carnival", name: "C00L CARNIVAL", limit: 80,
      desc: "Striped red-and-white big-top circus tent, Ferris wheel, carousel & prize booths.",
      fog: [0.048, 0.014, 0.022], moon: [1.0, 0.75, 0.25],
      firePos: [0, 2.5, 0], fireCol: [1.85, 0.45, 0.18], lampCol: [1.35, 0.85, 0.32],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-46, -8], [46, 8], [-20, 46], [20, -46], [0, -60], [0, 60]]
    },
    cakefactory: {
      id: "cakefactory", name: "CAKE FACTORY", limit: 80,
      desc: "Giant frosting vats, three-tier cake centerpiece, ovens & conveyor catwalks.",
      fog: [0.045, 0.026, 0.036], moon: [1.0, 0.82, 0.92],
      firePos: [0, 2.5, 0], fireCol: [1.65, 0.65, 0.85], lampCol: [1.25, 0.88, 0.95],
      playerSpawn: [0, 20], killerSpawn: [-60, -58],
      genSpots: [[-46, -8], [46, 8], [-22, 46], [22, -46], [0, -60], [0, 60]]
    },
    bloodfell: {
      id: "bloodfell", name: "BLOODFELL MANOR", limit: 80,
      desc: "Crimson gothic manor, double marble terrace, blood fountain, crypt & hedges.",
      fog: [0.052, 0.012, 0.018], moon: [1.0, 0.14, 0.18],
      firePos: [0, 2.5, 0], fireCol: [1.8, 0.18, 0.22], lampCol: [1.25, 0.48, 0.38],
      playerSpawn: [0, 20], killerSpawn: [-60, -60],
      genSpots: [[-46, -8], [46, 8], [-22, 46], [22, -46], [0, -60], [0, 60]]
    }
  };

  var MAP_ORDER = [
    "random", "camp", "yorick", "glass", "brandonworks", "horrorhotel",
    "planetvoss", "assassin", "piratebay", "underground", "robloxhq",
    "tempest", "carnival", "cakefactory", "bloodfell"
  ];

  var pickedMap = "random";
  var activeMapId = "camp";
  var activeMapDef = MAP_DEFS.camp;
  var exitGates = [{ x: 0, z: -59 }, { x: 0, z: 59 }];
  var generators = [
    { x: -30, z: -14, progress: 0, done: false },
    { x: 30,  z: 16,  progress: 0, done: false },
    { x: -34, z: 36,  progress: 0, done: false },
    { x: 34,  z: -34, progress: 0, done: false },
    { x: 0,   z: -40, progress: 0, done: false },
    { x: 18,  z: 42,  progress: 0, done: false }
  ];

  function pushOrientedTri(arr, ax, ay, az, bx, by, bz, cx, cy, cz, refX, refY, refZ, r, g, b) {
    var ux = bx - ax, uy = by - ay, uz = bz - az;
    var vx = cx - ax, vy = cy - ay, vz = cz - az;
    var nx = uy * vz - uz * vy;
    var ny = uz * vx - ux * vz;
    var nz = ux * vy - uy * vx;
    if (nx * (ax - refX) + ny * (ay - refY) + nz * (az - refZ) < 0) {
      var tx = bx, ty = by, tz = bz;
      bx = cx; by = cy; bz = cz;
      cx = tx; cy = ty; cz = tz;
      nx = -nx; ny = -ny; nz = -nz;
    }
    var nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    arr.push(ax, ay, az, nx, ny, nz, r, g, b);
    arr.push(bx, by, bz, nx, ny, nz, r, g, b);
    arr.push(cx, cy, cz, nx, ny, nz, r, g, b);
  }

  function pushRampVerts(arr, x0, x1, z0, z1, yLow, yHigh, dir, r, g, b) {
    var yn = dir === "n" ? yHigh : yLow;
    var ys = dir === "s" ? yHigh : yLow;
    var ye = dir === "e" ? yHigh : yLow;
    var yw = dir === "w" ? yHigh : yLow;
    var yNW = (dir === "n" || dir === "w") ? yHigh : yLow;
    var yNE = (dir === "n" || dir === "e") ? yHigh : yLow;
    var ySW = (dir === "s" || dir === "w") ? yHigh : yLow;
    var ySE = (dir === "s" || dir === "e") ? yHigh : yLow;
    if (dir === "n") { yNW = yHigh; yNE = yHigh; ySW = yLow; ySE = yLow; }
    else if (dir === "s") { yNW = yLow; yNE = yLow; ySW = yHigh; ySE = yHigh; }
    else if (dir === "e") { yNW = yLow; yNE = yHigh; ySW = yLow; ySE = yHigh; }
    else { yNW = yHigh; yNE = yLow; ySW = yHigh; ySE = yLow; }
    var yb = 0;
    var refX = (x0 + x1) * 0.5, refZ = (z0 + z1) * 0.5, refY = yb + (yHigh - yb) * 0.35;
    // Top slope quad
    pushOrientedTri(arr, x0, ySW, z1, x1, ySE, z1, x1, yNE, z0, refX, refY, refZ, r, g, b);
    pushOrientedTri(arr, x0, ySW, z1, x1, yNE, z0, x0, yNW, z0, refX, refY, refZ, r, g, b);
    // Side walls & high back face (solid down to ground y=0)
    var sr = r * 0.78, sg = g * 0.78, sb = b * 0.78;
    pushOrientedTri(arr, x0, yb, z1, x1, yb, z1, x1, ySE, z1, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x0, yb, z1, x1, ySE, z1, x0, ySW, z1, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x1, yb, z0, x0, yb, z0, x0, yNW, z0, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x1, yb, z0, x0, yNW, z0, x1, yNE, z0, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x1, yb, z1, x1, yb, z0, x1, yNE, z0, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x1, yb, z1, x1, yNE, z0, x1, ySE, z1, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x0, yb, z0, x0, yb, z1, x0, ySW, z1, refX, refY, refZ, sr, sg, sb);
    pushOrientedTri(arr, x0, yb, z0, x0, ySW, z1, x0, yNW, z0, refX, refY, refZ, sr, sg, sb);
  }

  function addRamp(cx, cz, w, d, yLow, yHigh, dir, r, g, b) {
    var x0 = cx - w / 2, x1 = cx + w / 2;
    var z0 = cz - d / 2, z1 = cz + d / 2;
    pushRampVerts(staticVerts, x0, x1, z0, z1, yLow, yHigh, dir, r, g, b);
    ramps.push({ x0: x0, x1: x1, z0: z0, z1: z1, yLow: yLow, yHigh: yHigh, dir: dir });
  }

  function addWalkableDeck(cx, yTop, cz, w, thick, d, r, g, b) {
    // Solid-filled plinth down to y=0 so nothing can clip or walk underneath
    addSolidBox(cx, yTop * 0.5, cz, w, yTop, d, r * 0.85, g * 0.85, b * 0.85, false);
    colliders[colliders.length - 1].isDeck = true;
    pushBox(staticVerts, cx, yTop - 0.08, cz, w + 0.1, 0.16, d + 0.1, Math.min(1, r * 1.12), Math.min(1, g * 1.12), Math.min(1, b * 1.12));
    platforms.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, yTop: yTop });
  }

  function getRampHeightAt(rm, x, z) {
    var cx = Math.max(rm.x0, Math.min(rm.x1, x));
    var cz = Math.max(rm.z0, Math.min(rm.z1, z));
    var t = 0;
    if (rm.dir === "n") t = (rm.z1 - cz) / Math.max(0.01, rm.z1 - rm.z0);
    else if (rm.dir === "s") t = (cz - rm.z0) / Math.max(0.01, rm.z1 - rm.z0);
    else if (rm.dir === "e") t = (cx - rm.x0) / Math.max(0.01, rm.x1 - rm.x0);
    else t = (rm.x1 - cx) / Math.max(0.01, rm.x1 - rm.x0);
    t = Math.max(0, Math.min(1, t));
    return rm.yLow + (rm.yHigh - rm.yLow) * t;
  }

  function getFloorY(x, z, curY) {
    var floorY = 0;
    for (var ri = 0; ri < ramps.length; ri++) {
      var rm = ramps[ri];
      if (x >= rm.x0 - 0.18 && x <= rm.x1 + 0.18 && z >= rm.z0 - 0.18 && z <= rm.z1 + 0.18) {
        var ry = getRampHeightAt(rm, x, z);
        if (curY >= ry - 0.52) floorY = Math.max(floorY, ry);
      }
    }
    for (var pi = 0; pi < platforms.length; pi++) {
      var pf = platforms[pi];
      if (x >= pf.x0 - 0.18 && x <= pf.x1 + 0.18 && z >= pf.z0 - 0.18 && z <= pf.z1 + 0.18) {
        if (curY >= pf.yTop - 0.48) floorY = Math.max(floorY, pf.yTop);
      }
    }
    for (var ci = 0; ci < colliders.length; ci++) {
      var c = colliders[ci];
      if (!c.isDeck && c.h <= 2.3 && x >= c.x0 - 0.18 && x <= c.x1 + 0.18 && z >= c.z0 - 0.18 && z <= c.z1 + 0.18) {
        if (curY >= c.h - 0.35) floorY = Math.max(floorY, c.h);
      }
    }
    return floorY;
  }

  function addSolidBox(cx, cy, cz, w, h, d, r, g, b, skipCollider) {
    pushBox(staticVerts, cx, cy, cz, w, h, d, r, g, b);
    if (!skipCollider) {
      colliders.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2, h: cy + h / 2 });
    }
  }

  function addLoopWall(cx, cz, w, h, d, r, g, b) {
    addSolidBox(cx, h * 0.5, cz, w, h, d, r, g, b, false);
    pushBox(staticVerts, cx, h + 0.08, cz, w + 0.14, 0.16, d + 0.14, Math.min(1, r * 1.25), Math.min(1, g * 1.25), Math.min(1, b * 1.25));
  }

  function addTree(x, z, scale) {
    var s = scale || 1;
    addSolidBox(x, 2.0 * s, z, 0.85 * s, 4.0 * s, 0.85 * s, 0.22, 0.14, 0.10, false);
    pushBox(staticVerts, x, 4.4 * s, z, 3.4 * s, 1.7 * s, 3.4 * s, 0.06, 0.14, 0.10);
    pushBox(staticVerts, x, 5.9 * s, z, 2.4 * s, 1.5 * s, 2.4 * s, 0.08, 0.18, 0.12);
    pushBox(staticVerts, x, 7.2 * s, z, 1.4 * s, 1.2 * s, 1.4 * s, 0.10, 0.22, 0.15);
  }

  function addDeadTree(x, z, scale) {
    var s = scale || 1;
    addSolidBox(x, 2.2 * s, z, 0.7 * s, 4.4 * s, 0.7 * s, 0.18, 0.14, 0.13, false);
    pushBox(staticVerts, x + 0.9 * s, 3.5 * s, z, 1.8 * s, 0.28 * s, 0.28 * s, 0.18, 0.14, 0.13);
    pushBox(staticVerts, x - 0.8 * s, 4.0 * s, z + 0.3 * s, 1.6 * s, 0.25 * s, 0.25 * s, 0.18, 0.14, 0.13);
  }

  function addFenceRow(x1, z1, x2, z2, posts, r, g, b) {
    var cr = r || 0.26, cg = g || 0.18, cb = b || 0.12;
    for (var i = 0; i <= posts; i++) {
      var t = i / posts;
      var px = x1 + (x2 - x1) * t;
      var pz = z1 + (z2 - z1) * t;
      addSolidBox(px, 0.75, pz, 0.28, 1.5, 0.28, cr, cg, cb, false);
    }
    var mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    var lenX = Math.abs(x2 - x1), lenZ = Math.abs(z2 - z1);
    var rw = lenX > lenZ ? lenX : 0.14;
    var rd = lenZ > lenX ? lenZ : 0.14;
    pushBox(staticVerts, mx, 1.05, mz, rw, 0.16, rd, cr * 1.15, cg * 1.15, cb * 1.15);
    pushBox(staticVerts, mx, 0.55, mz, rw, 0.16, rd, cr * 1.15, cg * 1.15, cb * 1.15);
  }

  function addStreetLamp(x, z, lr, lg, lb) {
    addSolidBox(x, 2.4, z, 0.24, 4.8, 0.24, 0.14, 0.15, 0.20, false);
    pushBox(staticVerts, x + 0.4, 4.7, z, 0.9, 0.18, 0.24, 0.14, 0.15, 0.20);
    pushBox(staticVerts, x + 0.75, 4.5, z, 0.36, 0.26, 0.36, lr || 1.0, lg || 0.72, lb || 0.34);
    streetLamps.push({ x: x + 0.75, y: 4.3, z: z });
  }

  function addGrave(x, z, tilted) {
    addSolidBox(x, 0.55, z, 0.8, 1.1, 0.3, 0.26, 0.27, 0.32, false);
    pushBox(staticVerts, x + (tilted ? 0.06 : 0), 1.18, z, 0.55, 0.22, 0.3, 0.26, 0.27, 0.32);
    pushBox(staticVerts, x, 0.08, z + 0.65, 0.85, 0.14, 1.1, 0.14, 0.12, 0.11);
  }

  function addExitGatesStatic(r, g, b) {
    for (var ei = 0; ei < exitGates.length; ei++) {
      var eg = exitGates[ei];
      addSolidBox(eg.x - 4.2, 2.5, eg.z, 1.5, 5.0, 1.5, r, g, b, false);
      addSolidBox(eg.x + 4.2, 2.5, eg.z, 1.5, 5.0, 1.5, r, g, b, false);
      pushBox(staticVerts, eg.x, 5.0, eg.z, 10.2, 0.8, 1.7, r * 0.75, g * 0.75, b * 0.75);
      pushBox(staticVerts, eg.x, 5.6, eg.z, 2.4, 0.45, 0.6, 0.9, 0.12, 0.12);
    }
  }

  function addBorderBounds(lim) {
    var b = lim || activeLimit || 62;
    colliders.push({ x0: -b - 10, x1: -b, z0: -b - 10, z1: b + 10, h: 10 });
    colliders.push({ x0: b,  x1: b + 10,  z0: -b - 10, z1: b + 10, h: 10 });
    colliders.push({ x0: -b - 10, x1: b + 10,  z0: -b - 10, z1: -b, h: 10 });
    colliders.push({ x0: -b - 10, x1: b + 10,  z0: b,  z1: b + 10, h: 10 });
  }

  function canStepNav(ci, ni) {
    var kA = navCellKind[ci], kB = navCellKind[ni];
    var yA = navSurfaceY[ci], yB = navSurfaceY[ni];
    if (kA === 0 && kB === 0) return true;
    if (kA === 2 && kB === 2) return Math.abs(yA - yB) <= 0.65;
    if (kA === 1 && kB === 1) {
      return navRampId[ci] === navRampId[ni] || Math.abs(yA - yB) <= 0.85;
    }
    if ((kA === 0 && kB === 1) || (kA === 1 && kB === 0)) {
      var rIdx = kA === 1 ? navRampId[ci] : navRampId[ni];
      var gIdx2 = kA === 0 ? ci : ni;
      var rm = ramps[rIdx];
      if (!rm) return Math.max(yA, yB) <= 0.65;
      var gx2 = NAV_MIN + ((gIdx2 % NAV_N) + 0.5) * NAV_CELL;
      var gz2 = NAV_MIN + (((gIdx2 / NAV_N) | 0) + 0.5) * NAV_CELL;
      var atLowEnd =
        (rm.dir === "e" && gx2 <= rm.x0 + 0.55 && gz2 >= rm.z0 - 0.6 && gz2 <= rm.z1 + 0.6) ||
        (rm.dir === "w" && gx2 >= rm.x1 - 0.55 && gz2 >= rm.z0 - 0.6 && gz2 <= rm.z1 + 0.6) ||
        (rm.dir === "n" && gz2 >= rm.z1 - 0.55 && gx2 >= rm.x0 - 0.6 && gx2 <= rm.x1 + 0.6) ||
        (rm.dir === "s" && gz2 <= rm.z0 + 0.55 && gx2 >= rm.x0 - 0.6 && gx2 <= rm.x1 + 0.6);
      return atLowEnd || Math.max(yA, yB) <= 0.42;
    }
    if ((kA === 2 && kB === 1) || (kA === 1 && kB === 2)) {
      return Math.abs(yA - yB) <= 0.95;
    }
    return Math.abs(yA - yB) <= 0.68;
  }

  function buildNavGrid(spawnX, spawnZ) {
    navBlocked.fill(0);
    navSurfaceY.fill(0);
    navCellKind.fill(0);
    navRampId.fill(-1);
    walkableCells = [];
    var pad = 0.88;
    for (var gz = 0; gz < NAV_N; gz++) {
      var wz = NAV_MIN + (gz + 0.5) * NAV_CELL;
      for (var gx = 0; gx < NAV_N; gx++) {
        var wx = NAV_MIN + (gx + 0.5) * NAV_CELL;
        var idx = gz * NAV_N + gx;
        for (var ri = 0; ri < ramps.length; ri++) {
          var rm = ramps[ri];
          var padX = (rm.dir === "e" || rm.dir === "w") ? 0.25 : 0.05;
          var padZ = (rm.dir === "n" || rm.dir === "s") ? 0.25 : 0.05;
          if (wx >= rm.x0 - padX && wx <= rm.x1 + padX && wz >= rm.z0 - padZ && wz <= rm.z1 + padZ) {
            var rry = getRampHeightAt(rm, wx, wz);
            if (navCellKind[idx] !== 1 || rry > navSurfaceY[idx]) {
              navCellKind[idx] = 1;
              navRampId[idx] = ri;
              navSurfaceY[idx] = rry;
            }
          }
        }
        for (var pi = 0; pi < platforms.length; pi++) {
          var pf = platforms[pi];
          if (wx >= pf.x0 - 0.15 && wx <= pf.x1 + 0.15 && wz >= pf.z0 - 0.15 && wz <= pf.z1 + 0.15) {
            if (navCellKind[idx] !== 1 || pf.yTop >= navSurfaceY[idx] - 0.25) {
              navCellKind[idx] = 2;
              navRampId[idx] = -1;
              navSurfaceY[idx] = pf.yTop;
            }
          }
        }
        for (var c = 0; c < colliders.length; c++) {
          var col = colliders[c];
          if (col.isDeck) {
            if (navCellKind[idx] === 0 && wx >= col.x0 - 0.55 && wx <= col.x1 + 0.55 && wz >= col.z0 - 0.55 && wz <= col.z1 + 0.55) {
              navBlocked[idx] = 1;
              break;
            }
            continue;
          }
          if (col.h > navSurfaceY[idx] + 0.35 && wx >= col.x0 - pad && wx <= col.x1 + pad && wz >= col.z0 - pad && wz <= col.z1 + pad) {
            navBlocked[idx] = 1;
            break;
          }
        }
      }
    }
    // 2.5D ramp-aware flood-fill from player spawn so wander targets are guaranteed reachable
    var sgx = Math.max(0, Math.min(NAV_N - 1, Math.floor((spawnX - NAV_MIN) / NAV_CELL)));
    var sgz = Math.max(0, Math.min(NAV_N - 1, Math.floor((spawnZ - NAV_MIN) / NAV_CELL)));
    var startIdx = findNearestOpenCell(sgx, sgz, null, 0);
    if (startIdx < 0) return;
    var visited = new Uint8Array(NAV_N * NAV_N);
    var q = [startIdx];
    visited[startIdx] = 1;
    var dirs = [1, -1, NAV_N, -NAV_N];
    var head = 0;
    while (head < q.length) {
      var cur = q[head++];
      var cx = cur % NAV_N;
      var cz = (cur / NAV_N) | 0;
      var wxC = NAV_MIN + (cx + 0.5) * NAV_CELL;
      var wzC = NAV_MIN + (cz + 0.5) * NAV_CELL;
      if (Math.abs(wxC) <= activeLimit - 2.5 && Math.abs(wzC) <= activeLimit - 2.5) {
        walkableCells.push(cur);
      }
      for (var d = 0; d < 4; d++) {
        var nIdx = cur + dirs[d];
        if (d === 0 && cx + 1 >= NAV_N) continue;
        if (d === 1 && cx - 1 < 0) continue;
        if (nIdx < 0 || nIdx >= NAV_N * NAV_N) continue;
        if (!visited[nIdx] && !navBlocked[nIdx] && canStepNav(cur, nIdx)) {
          visited[nIdx] = 1;
          q.push(nIdx);
        }
      }
    }
  }

  function rebuildWallNavGrid() {
    wallNavBlocked.fill(0);
    if (builderWalls.length === 0) return;
    var pad = 0.78;
    for (var wi = 0; wi < builderWalls.length; wi++) {
      var w = builderWalls[wi];
      var gx0 = Math.max(0, Math.floor((w.x0 - pad - NAV_MIN) / NAV_CELL));
      var gx1 = Math.min(NAV_N - 1, Math.floor((w.x1 + pad - NAV_MIN) / NAV_CELL));
      var gz0 = Math.max(0, Math.floor((w.z0 - pad - NAV_MIN) / NAV_CELL));
      var gz1 = Math.min(NAV_N - 1, Math.floor((w.z1 + pad - NAV_MIN) / NAV_CELL));
      for (var gz = gz0; gz <= gz1; gz++) {
        for (var gx = gx0; gx <= gx1; gx++) {
          wallNavBlocked[gz * NAV_N + gx] = 1;
        }
      }
    }
  }

  function isCellBlocked(idx, ignoreWall) {
    if (navBlocked[idx]) return true;
    if (!wallNavBlocked[idx]) return false;
    if (!ignoreWall) return true;
    var wx = NAV_MIN + ((idx % NAV_N) + 0.5) * NAV_CELL;
    var wz = NAV_MIN + (((idx / NAV_N) | 0) + 0.5) * NAV_CELL;
    var pad = 0.78;
    for (var wi = 0; wi < builderWalls.length; wi++) {
      var w = builderWalls[wi];
      if (w === ignoreWall) continue;
      if (wx >= w.x0 - pad && wx <= w.x1 + pad && wz >= w.z0 - pad && wz <= w.z1 + pad) return true;
    }
    return false;
  }

  function findNearestOpenCell(gx, gz, ignoreWall, targetY) {
    var hasTY = targetY !== undefined;
    if (gx >= 0 && gx < NAV_N && gz >= 0 && gz < NAV_N && !isCellBlocked(gz * NAV_N + gx, ignoreWall)) {
      var i0 = gz * NAV_N + gx;
      if (!hasTY || Math.abs(navSurfaceY[i0] - targetY) <= 1.05) return i0;
    }
    var fallback = -1;
    for (var rad = 1; rad <= 6; rad++) {
      for (var dz = -rad; dz <= rad; dz++) {
        for (var dx = -rad; dx <= rad; dx++) {
          var nx = gx + dx, nz = gz + dz;
          if (nx >= 0 && nx < NAV_N && nz >= 0 && nz < NAV_N && !isCellBlocked(nz * NAV_N + nx, ignoreWall)) {
            var ni = nz * NAV_N + nx;
            if (!hasTY || Math.abs(navSurfaceY[ni] - targetY) <= 1.05) return ni;
            if (fallback < 0) fallback = ni;
          }
        }
      }
    }
    return fallback;
  }

  function hasNavClearance(x1, z1, x2, z2, pad, ignoreWall, startY, endY) {
    var dist = Math.hypot(x2 - x1, z2 - z1);
    var steps = Math.max(2, Math.ceil(dist / 0.70));
    var curY = (startY !== undefined) ? startY : getFloorY(x1, z1, 0);
    for (var s = 1; s <= steps; s++) {
      var t = s / steps;
      var px = x1 + (x2 - x1) * t;
      var pz = z1 + (z2 - z1) * t;
      for (var i = 0; i < colliders.length; i++) {
        var c = colliders[i];
        if (curY < c.h - (c.isDeck ? 0.45 : 0.35) && px >= c.x0 - pad && px <= c.x1 + pad && pz >= c.z0 - pad && pz <= c.z1 + pad) return false;
      }
      for (var ri = 0; ri < ramps.length; ri++) {
        var rm = ramps[ri];
        if (px >= rm.x0 - pad && px <= rm.x1 + pad && pz >= rm.z0 - pad && pz <= rm.z1 + pad) {
          var ry = getRampHeightAt(rm, px, pz);
          if (curY < ry - 0.52) return false;
        }
      }
      for (var wi = 0; wi < builderWalls.length; wi++) {
        var w = builderWalls[wi];
        if (w === ignoreWall) continue;
        if (px >= w.x0 - pad && px <= w.x1 + pad && pz >= w.z0 - pad && pz <= w.z1 + pad) return false;
      }
      var nextY = getFloorY(px, pz, curY);
      if (Math.abs(nextY - curY) > 0.85) return false;
      curY = nextY;
    }
    if (endY !== undefined && Math.abs(curY - endY) > 1.0) return false;
    return true;
  }

  function findBlockingBuilderWall(x1, z1, x2, z2) {
    if (builderWalls.length === 0) return null;
    var dist = Math.hypot(x2 - x1, z2 - z1);
    var steps = Math.max(8, Math.ceil(dist / 0.45));
    var pad = 0.35;
    for (var s = 1; s < steps; s++) {
      var t = s / steps;
      var px = x1 + (x2 - x1) * t;
      var pz = z1 + (z2 - z1) * t;
      for (var wi = 0; wi < builderWalls.length; wi++) {
        var w = builderWalls[wi];
        if (px >= w.x0 - pad && px <= w.x1 + pad && pz >= w.z0 - pad && pz <= w.z1 + pad) return w;
      }
    }
    return null;
  }

  function findPath(sx, sz, tx, tz, ignoreWall, startY, targetY) {
    var sgx = Math.max(0, Math.min(NAV_N - 1, Math.floor((sx - NAV_MIN) / NAV_CELL)));
    var sgz = Math.max(0, Math.min(NAV_N - 1, Math.floor((sz - NAV_MIN) / NAV_CELL)));
    var tgx = Math.max(0, Math.min(NAV_N - 1, Math.floor((tx - NAV_MIN) / NAV_CELL)));
    var tgz = Math.max(0, Math.min(NAV_N - 1, Math.floor((tz - NAV_MIN) / NAV_CELL)));
    var sIdx = findNearestOpenCell(sgx, sgz, ignoreWall, startY);
    var gIdx = findNearestOpenCell(tgx, tgz, ignoreWall, targetY);
    if (sIdx < 0 || gIdx < 0) return [{ x: tx, z: tz }];
    if (sIdx === gIdx) return [{ x: tx, z: tz }];

    navG.fill(1e9);
    navParent.fill(-1);
    navClosed.fill(0);

    var gxGoal = gIdx % NAV_N, gzGoal = (gIdx / NAV_N) | 0;
    navG[sIdx] = 0;
    var heap = [{ idx: sIdx, f: Math.hypot(gxGoal - (sIdx % NAV_N), gzGoal - ((sIdx / NAV_N) | 0)) }];

    function heapPush(node) {
      heap.push(node);
      var i = heap.length - 1;
      while (i > 0) {
        var p = (i - 1) >> 1;
        if (heap[p].f <= heap[i].f) break;
        var tmp = heap[p]; heap[p] = heap[i]; heap[i] = tmp;
        i = p;
      }
    }
    function heapPop() {
      var top = heap[0];
      var last = heap.pop();
      if (heap.length > 0) {
        heap[0] = last;
        var i = 0, len = heap.length;
        while (true) {
          var l = i * 2 + 1, r = l + 1, sm = i;
          if (l < len && heap[l].f < heap[sm].f) sm = l;
          if (r < len && heap[r].f < heap[sm].f) sm = r;
          if (sm === i) break;
          var tmp = heap[i]; heap[i] = heap[sm]; heap[sm] = tmp;
          i = sm;
        }
      }
      return top;
    }

    var dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [-1, 1, 1.414], [1, -1, 1.414], [-1, -1, 1.414]
    ];

    var found = false;
    while (heap.length > 0) {
      var cur = heapPop();
      var ci = cur.idx;
      if (navClosed[ci]) continue;
      if (ci === gIdx) { found = true; break; }
      navClosed[ci] = 1;
      var cx = ci % NAV_N, cz = (ci / NAV_N) | 0;
      for (var d = 0; d < 8; d++) {
        var dx = dirs[d][0], dz = dirs[d][1];
        var nx = cx + dx, nz = cz + dz;
        if (nx < 0 || nx >= NAV_N || nz < 0 || nz >= NAV_N) continue;
        var ni = nz * NAV_N + nx;
        if (navClosed[ni] || isCellBlocked(ni, ignoreWall) || !canStepNav(ci, ni)) continue;
        if (dx !== 0 && dz !== 0) {
          var o1 = cz * NAV_N + nx, o2 = nz * NAV_N + cx;
          if (isCellBlocked(o1, ignoreWall) || isCellBlocked(o2, ignoreWall) || !canStepNav(ci, o1) || !canStepNav(ci, o2)) continue;
        }
        var ng = navG[ci] + dirs[d][2];
        if (ng < navG[ni]) {
          navG[ni] = ng;
          navParent[ni] = ci;
          var h = Math.hypot(gxGoal - nx, gzGoal - nz);
          heapPush({ idx: ni, f: ng + h });
        }
      }
    }

    if (!found) return [{ x: tx, z: tz }];

    var raw = [];
    var trace = gIdx;
    while (trace !== -1 && trace !== sIdx) {
      var wx = NAV_MIN + ((trace % NAV_N) + 0.5) * NAV_CELL;
      var wz = NAV_MIN + (((trace / NAV_N) | 0) + 0.5) * NAV_CELL;
      raw.push({ x: wx, z: wz });
      trace = navParent[trace];
    }
    raw.reverse();
    if (raw.length > 0) {
      var lastPt = raw[raw.length - 1];
      var lastY = getFloorY(lastPt.x, lastPt.z, targetY !== undefined ? targetY : 0);
      if (hasNavClearance(lastPt.x, lastPt.z, tx, tz, 0.72, ignoreWall, lastY, targetY)) {
        raw[raw.length - 1] = { x: tx, z: tz };
      }
    }
    return raw;
  }

  function pickRandomWanderPoint(curX, curZ) {
    if (walkableCells.length === 0) return { x: 0, z: 0 };
    for (var tries = 0; tries < 18; tries++) {
      var cell = walkableCells[Math.floor(Math.random() * walkableCells.length)];
      var wx = NAV_MIN + ((cell % NAV_N) + 0.5) * NAV_CELL;
      var wz = NAV_MIN + (((cell / NAV_N) | 0) + 0.5) * NAV_CELL;
      if (Math.hypot(wx - curX, wz - curZ) > 20 || tries === 17) {
        return { x: wx, z: wz };
      }
    }
    return { x: 0, z: 0 };
  }

  function addPitchedRoof(cx, yBase, cz, w, h, d, ridgeAlongX, r, g, b) {
    var hw = w * 0.5, hd = d * 0.5;
    if (ridgeAlongX) {
      pushOrientedTri(staticVerts, cx - hw, yBase, cz + hd, cx + hw, yBase, cz + hd, cx + hw, yBase + h, cz, cx, yBase, cz, r, g, b);
      pushOrientedTri(staticVerts, cx - hw, yBase, cz + hd, cx + hw, yBase + h, cz, cx - hw, yBase + h, cz, cx, yBase, cz, r, g, b);
      pushOrientedTri(staticVerts, cx + hw, yBase, cz - hd, cx - hw, yBase, cz - hd, cx - hw, yBase + h, cz, cx, yBase, cz, r * 0.9, g * 0.9, b * 0.9);
      pushOrientedTri(staticVerts, cx + hw, yBase, cz - hd, cx - hw, yBase + h, cz, cx + hw, yBase + h, cz, cx, yBase, cz, r * 0.9, g * 0.9, b * 0.9);
      pushOrientedTri(staticVerts, cx - hw, yBase, cz - hd, cx - hw, yBase, cz + hd, cx - hw, yBase + h, cz, cx, yBase, cz, r * 0.78, g * 0.78, b * 0.78);
      pushOrientedTri(staticVerts, cx + hw, yBase, cz + hd, cx + hw, yBase, cz - hd, cx + hw, yBase + h, cz, cx, yBase, cz, r * 0.78, g * 0.78, b * 0.78);
    } else {
      pushOrientedTri(staticVerts, cx - hw, yBase, cz - hd, cx - hw, yBase, cz + hd, cx, yBase + h, cz + hd, cx, yBase, cz, r, g, b);
      pushOrientedTri(staticVerts, cx - hw, yBase, cz - hd, cx, yBase + h, cz + hd, cx, yBase + h, cz - hd, cx, yBase, cz, r, g, b);
      pushOrientedTri(staticVerts, cx + hw, yBase, cz + hd, cx + hw, yBase, cz - hd, cx, yBase + h, cz - hd, cx, yBase, cz, r * 0.9, g * 0.9, b * 0.9);
      pushOrientedTri(staticVerts, cx + hw, yBase, cz + hd, cx, yBase + h, cz - hd, cx, yBase + h, cz + hd, cx, yBase, cz, r * 0.9, g * 0.9, b * 0.9);
      pushOrientedTri(staticVerts, cx - hw, yBase, cz + hd, cx + hw, yBase, cz + hd, cx, yBase + h, cz + hd, cx, yBase, cz, r * 0.78, g * 0.78, b * 0.78);
      pushOrientedTri(staticVerts, cx + hw, yBase, cz - hd, cx - hw, yBase, cz - hd, cx, yBase + h, cz - hd, cx, yBase, cz, r * 0.78, g * 0.78, b * 0.78);
    }
  }

  function addTent(cx, cz, w, h, d, r, g, b) {
    addPitchedRoof(cx, 0.05, cz, w, h, d, false, r, g, b);
    pushBox(staticVerts, cx, 0.08, cz, w * 0.88, 0.14, d * 0.92, 0.24, 0.16, 0.10);
    pushBox(staticVerts, cx, h + 0.08, cz, 0.14, 0.14, d + 0.3, 0.34, 0.22, 0.13);
    colliders.push({ x0: cx - w * 0.44, x1: cx + w * 0.44, z0: cz - d * 0.44, z1: cz + d * 0.44, h: h });
  }

  function addBench(cx, cz, alongX, r, g, b) {
    var cr = r || 0.34, cg = g || 0.22, cb = b || 0.13;
    var w = alongX ? 3.0 : 0.9, d = alongX ? 0.9 : 3.0;
    addSolidBox(cx, 0.36, cz, w, 0.72, d, cr, cg, cb, false);
    pushBox(staticVerts, cx, 0.62, cz, w + 0.12, 0.16, d + 0.12, cr * 1.15, cg * 1.15, cb * 1.15);
    if (alongX) {
      pushBox(staticVerts, cx, 1.02, cz - 0.36, w, 0.48, 0.14, cr * 1.08, cg * 1.08, cb * 1.08);
    } else {
      pushBox(staticVerts, cx - 0.36, 1.02, cz, 0.14, 0.48, d, cr * 1.08, cg * 1.08, cb * 1.08);
    }
  }

  function buildCampMap() {
    // Rich dark pinewood forest ground & classic dirt/cobble camp trails
    pushBox(staticVerts, 0, -0.5, 0, 280, 1.0, 280, 0.08, 0.12, 0.08);
    pushBox(staticVerts, 0, 0.02, 0, 5.4, 0.04, 120, 0.18, 0.14, 0.11);
    pushBox(staticVerts, 0, 0.02, 0, 120, 0.04, 5.4, 0.18, 0.14, 0.11);

    for (var st = -52; st <= 52; st += 4.2) {
      if (Math.abs(st) > 7.5) {
        pushBox(staticVerts, -1.0, 0.04, st, 1.4, 0.05, 1.5, 0.24, 0.25, 0.28);
        pushBox(staticVerts, 1.0, 0.04, st + 1.8, 1.4, 0.05, 1.5, 0.22, 0.23, 0.26);
        pushBox(staticVerts, st, 0.04, -1.0, 1.5, 0.05, 1.4, 0.24, 0.25, 0.28);
      }
    }

    // Iconic "CAMP" Timber Welcome Archway (z = 22)
    addSolidBox(-4.6, 2.5, 22, 0.85, 5.0, 0.85, 0.26, 0.16, 0.10, false);
    addSolidBox(4.6, 2.5, 22, 0.85, 5.0, 0.85, 0.26, 0.16, 0.10, false);
    pushBox(staticVerts, 0, 4.9, 22, 10.6, 0.65, 0.9, 0.30, 0.19, 0.11);
    pushBox(staticVerts, 0, 5.65, 22, 7.2, 1.15, 0.38, 0.18, 0.11, 0.08);
    pushBox(staticVerts, 0, 5.65, 22.22, 5.8, 0.55, 0.08, 0.88, 0.72, 0.26);
    pushBox(staticVerts, -3.4, 4.4, 22, 0.34, 0.42, 0.34, 1.0, 0.74, 0.28);
    pushBox(staticVerts, 3.4, 4.4, 22, 0.34, 0.42, 0.34, 1.0, 0.74, 0.28);

    // Central Ritual Pavilion Gazebo (0, 0)
    var gzPts = [[-4.4, -4.4], [4.4, -4.4], [-4.4, 4.4], [4.4, 4.4]];
    for (var gi = 0; gi < gzPts.length; gi++) {
      addSolidBox(gzPts[gi][0], 2.2, gzPts[gi][1], 0.72, 4.4, 0.72, 0.26, 0.18, 0.12, false);
      pushBox(staticVerts, gzPts[gi][0], 0.3, gzPts[gi][1], 1.2, 0.55, 1.2, 0.22, 0.23, 0.28);
    }
    pushBox(staticVerts, 0, 0.07, 0, 11.2, 0.14, 11.2, 0.22, 0.23, 0.27);
    pushBox(staticVerts, 0, 4.5, 0, 11.4, 0.5, 11.4, 0.16, 0.17, 0.22);
    pushPyramid(staticVerts, 0, 4.75, 0, 11.6, 3.6, 11.6, 0.14, 0.16, 0.22);
    addSolidBox(0, 0.65, 0, 1.8, 1.3, 1.8, 0.22, 0.23, 0.28, false);
    pushBox(staticVerts, 0, 1.35, 0, 1.3, 0.10, 1.3, 0.85, 0.10, 0.12);

    // West Main Camp Jason Log Cabin (-30, -14) with stone chimney, bunk beds, porch & gable roof
    addSolidBox(-35.5, 2.0, -14, 0.75, 4.0, 12.8, 0.30, 0.18, 0.11, false);
    addSolidBox(-24.5, 2.0, -14, 0.75, 4.0, 12.8, 0.30, 0.18, 0.11, false);
    addSolidBox(-34.0, 2.0, -20.0, 3.1, 4.0, 0.75, 0.30, 0.18, 0.11, false);
    addSolidBox(-26.0, 2.0, -20.0, 3.1, 4.0, 0.75, 0.30, 0.18, 0.11, false);
    addSolidBox(-34.0, 2.0, -8.0, 3.1, 4.0, 0.75, 0.30, 0.18, 0.11, false);
    addSolidBox(-26.0, 2.0, -8.0, 3.1, 4.0, 0.75, 0.30, 0.18, 0.11, false);
    // Horizontal log-cabin ribs
    for (var lr = 0.8; lr <= 3.6; lr += 0.9) {
      pushBox(staticVerts, -35.85, lr, -14, 0.22, 0.24, 13.0, 0.24, 0.14, 0.08);
      pushBox(staticVerts, -24.15, lr, -14, 0.22, 0.24, 13.0, 0.24, 0.14, 0.08);
    }
    pushBox(staticVerts, -30, 0.08, -14, 11.8, 0.16, 13.2, 0.24, 0.15, 0.10);
    // Covered south front porch + wooden stairs + shuttered cabin windows
    pushBox(staticVerts, -30, 0.07, -6.4, 6.2, 0.14, 3.2, 0.26, 0.17, 0.10);
    addSolidBox(-33.0, 2.0, -5.2, 0.42, 4.0, 0.42, 0.26, 0.16, 0.10, false);
    addSolidBox(-27.0, 2.0, -5.2, 0.42, 4.0, 0.42, 0.26, 0.16, 0.10, false);
    pushBox(staticVerts, -30, 4.15, -6.4, 7.2, 0.35, 3.4, 0.18, 0.11, 0.08);
    pushBox(staticVerts, -35.95, 2.3, -14, 0.18, 1.3, 2.8, 0.85, 0.62, 0.24);
    // Stone chimney on West wall
    addSolidBox(-36.5, 4.0, -17.4, 1.6, 8.0, 2.2, 0.28, 0.28, 0.32, false);
    pushBox(staticVerts, -36.5, 8.2, -17.4, 1.9, 0.4, 2.5, 0.22, 0.22, 0.26);
    // Interior wooden bunk bed & dining table tucked cleanly away from center genSpot (-30, -14)
    addSolidBox(-33.8, 0.55, -11.2, 1.3, 1.1, 2.8, 0.34, 0.20, 0.12, false);
    pushBox(staticVerts, -33.8, 1.18, -11.2, 1.2, 0.24, 2.6, 0.62, 0.16, 0.16);
    addSolidBox(-26.2, 0.55, -17.0, 1.3, 1.1, 2.6, 0.34, 0.20, 0.12, false);
    addPitchedRoof(-30, 4.2, -14, 13.0, 3.2, 14.2, false, 0.16, 0.10, 0.08);

    // East Industrial Generator Barn (30, 16) with pitched roof, skylights & hazard drums
    addSolidBox(30, 2.0, 10.2, 12.0, 4.0, 0.75, 0.20, 0.22, 0.27, false);
    addSolidBox(30, 2.0, 21.8, 12.0, 4.0, 0.75, 0.20, 0.22, 0.27, false);
    addSolidBox(24.2, 2.0, 12.0, 0.75, 4.0, 3.4, 0.20, 0.22, 0.27, false);
    addSolidBox(24.2, 2.0, 20.0, 0.75, 4.0, 3.4, 0.20, 0.22, 0.27, false);
    addSolidBox(35.8, 2.0, 12.0, 0.75, 4.0, 3.4, 0.20, 0.22, 0.27, false);
    addSolidBox(35.8, 2.0, 20.0, 0.75, 4.0, 3.4, 0.20, 0.22, 0.27, false);
    pushBox(staticVerts, 30, 0.06, 16, 12.4, 0.12, 12.2, 0.16, 0.17, 0.20);
    addPitchedRoof(30, 4.1, 16, 13.2, 3.0, 12.8, true, 0.15, 0.17, 0.22);
    addSolidBox(26.4, 0.68, 12.0, 0.95, 1.36, 0.95, 0.74, 0.18, 0.14, false);
    addSolidBox(33.6, 0.68, 20.0, 0.95, 1.36, 0.95, 0.22, 0.42, 0.56, false);

    // Campfire Ring (-14, 12) + Log Benches + Classic A-Frame Camping Tents
    pushCylinder(staticVerts, -14, 0.16, 12, 1.65, 1.85, 0.32, 12, 0.28, 0.28, 0.32);
    pushBox(staticVerts, -14, 0.18, 12, 1.9, 0.24, 0.35, 0.26, 0.15, 0.09);
    pushBox(staticVerts, -14, 0.18, 12, 0.35, 0.24, 1.9, 0.26, 0.15, 0.09);
    pushBox(staticVerts, -14, 0.38, 12, 0.72, 0.42, 0.72, 0.98, 0.38, 0.08);
    addSolidBox(-17.0, 0.42, 12, 0.75, 0.62, 3.2, 0.32, 0.20, 0.11, false);
    addSolidBox(-11.0, 0.42, 12, 0.75, 0.62, 3.2, 0.32, 0.20, 0.11, false);
    addTent(-22, 22, 4.2, 2.8, 5.2, 0.66, 0.18, 0.16);
    addTent(-8, 28, 4.2, 2.8, 5.2, 0.18, 0.42, 0.24);

    // North-East Ranger Watchtower (34, -34) with pitched lookout cabin roof & deck
    addWalkableDeck(34, 3.0, -34, 9.6, 0.42, 9.6, 0.24, 0.16, 0.10);
    addRamp(24.0, -34, 10.6, 3.8, 0, 3.0, "e", 0.28, 0.19, 0.12);
    var wtPosts = [[29.8, -38.2], [38.2, -38.2], [29.8, -29.8], [38.2, -29.8]];
    for (var wi = 0; wi < wtPosts.length; wi++) {
      pushBox(staticVerts, wtPosts[wi][0], 5.1, wtPosts[wi][1], 0.55, 4.2, 0.55, 0.26, 0.17, 0.11);
    }
    pushBox(staticVerts, 34, 7.2, -34, 10.6, 0.4, 10.6, 0.18, 0.12, 0.09);
    pushPyramid(staticVerts, 34, 7.4, -34, 10.8, 3.0, 10.8, 0.15, 0.10, 0.08);
    pushCylinder(staticVerts, 34, 11.4, -34, 0.12, 0.16, 2.4, 8, 0.55, 0.58, 0.62);

    // West Cabin Elevated Deck & Loop Walls
    addWalkableDeck(-20.2, 2.8, -14, 7.6, 0.36, 4.6, 0.28, 0.17, 0.11);
    addRamp(-20.2, -7.2, 3.8, 9.2, 0, 2.8, "n", 0.30, 0.19, 0.12);
    addLoopWall(-18, -32, 9.5, 2.7, 0.9, 0.24, 0.24, 0.28);
    addLoopWall(18, 30, 9.5, 2.7, 0.9, 0.24, 0.24, 0.28);
    addLoopWall(-42, 6, 0.9, 2.7, 9.0, 0.26, 0.18, 0.12);
    addLoopWall(44, -6, 0.9, 2.7, 9.0, 0.26, 0.18, 0.12);

    // South-East Crystal Lake Pier (18, 42) + Moored Wooden Rowboat (genSpot [28, 42] stays open)
    addWalkableDeck(18, 0.65, 42, 11.2, 0.32, 8.0, 0.28, 0.19, 0.11);
    addRamp(18, 36.2, 4.2, 3.8, 0, 0.65, "s", 0.30, 0.20, 0.12);
    pushBox(staticVerts, 18, 0.04, 52, 26.0, 0.06, 10.0, 0.05, 0.14, 0.24);
    pushBox(staticVerts, 18, 0.35, 51.5, 2.2, 0.6, 5.2, 0.34, 0.21, 0.12);
    pushBox(staticVerts, 17.0, 0.65, 51.5, 0.25, 0.5, 4.8, 0.28, 0.17, 0.10);
    pushBox(staticVerts, 19.0, 0.65, 51.5, 0.25, 0.5, 4.8, 0.28, 0.17, 0.10);
    colliders.push({ x0: 16.5, x1: 19.5, z0: 48.5, z1: 54.5, h: 1.6 });
    addSolidBox(22, 1.35, 45, 1.8, 1.4, 1.8, 0.34, 0.23, 0.14, false);

    // Graveyard (-34, 36) & Wooden Camp Fences
    var graves = [[-28, 30], [-32, 33], [-26, 36], [-39, 31], [-42, 37], [-30, 42], [-38, 43], [-24, 41]];
    for (var gvi = 0; gvi < graves.length; gvi++) addGrave(graves[gvi][0], graves[gvi][1], gvi % 2 === 0);
    addFenceRow(-46, 25, -24, 25, 6);
    addFenceRow(14, -44, 42, -44, 7);
    addFenceRow(-46, -44, -18, -44, 7);

    var crates = [
      [-12, 20, 2.6, 2.1, 2.6], [-15, 23, 2.1, 2.6, 2.1],
      [14, -20, 3.2, 2.1, 2.1], [18, -16, 2.1, 2.1, 3.0],
      [-14, -30, 4.2, 2.0, 1.2], [12, 30, 4.2, 2.0, 1.2],
      [44, -14, 2.6, 2.3, 2.6], [-44, 18, 2.6, 2.3, 2.6],
      [0, -24, 5.2, 1.9, 1.2], [0, 24, 5.2, 1.9, 1.2],
      [-46, -2, 2.8, 2.1, 2.8], [46, 4, 2.8, 2.1, 2.8]
    ];
    for (var ci = 0; ci < crates.length; ci++) {
      var cr = crates[ci];
      addSolidBox(cr[0], cr[3] / 2, cr[1], cr[2], cr[3], cr[4], 0.36, 0.24, 0.14, false);
      pushBox(staticVerts, cr[0], cr[3] + 0.04, cr[1], cr[2] * 0.9, 0.08, cr[4] * 0.9, 0.26, 0.18, 0.10);
    }

    var rocks = [[10, 8, 2.2], [-10, -14, 2.4], [42, 0, 2.6], [-45, -8, 2.6], [-18, -48, 2.4], [18, -48, 2.4]];
    for (var rk = 0; rk < rocks.length; rk++) {
      var rInfo = rocks[rk];
      addSolidBox(rInfo[0], rInfo[2] * 0.4, rInfo[1], rInfo[2], rInfo[2] * 0.8, rInfo[2] * 0.9, 0.22, 0.23, 0.27, false);
    }

    var innerTrees = [
      [-12, -12], [14, -6], [-10, 42], [28, 29], [-46, -34], [48, 36], [48, -38], [-48, 12], [8, -46], [-20, 48]
    ];
    for (var it = 0; it < innerTrees.length; it++) addTree(innerTrees[it][0], innerTrees[it][1], 1.1);
    addDeadTree(-18, 22, 1.15);
    addDeadTree(18, -28, 1.2);
    addDeadTree(-40, -26, 1.05);
    addDeadTree(40, 28, 1.1);

    for (var pIdx = -60; pIdx <= 60; pIdx += 10) {
      if (Math.abs(pIdx) > 6.5) {
        addTree(pIdx, -64, 1.25);
        addTree(pIdx, 64, 1.25);
      }
      addTree(-64, pIdx, 1.25);
      addTree(64, pIdx, 1.25);
    }
    for (var oIdx = -72; oIdx <= 72; oIdx += 16) {
      addTree(oIdx, -75, 1.5);
      addTree(oIdx, 75, 1.5);
      addTree(-75, oIdx, 1.5);
      addTree(75, oIdx, 1.5);
    }

    addStreetLamp(-5, -18, 1.0, 0.72, 0.34);
    addStreetLamp(5, 18, 1.0, 0.72, 0.34);
    addStreetLamp(-20, 3, 1.0, 0.72, 0.34);
    addStreetLamp(20, -3, 1.0, 0.72, 0.34);
    addStreetLamp(-10, -48, 1.0, 0.72, 0.34);
    addStreetLamp(10, 48, 1.0, 0.72, 0.34);

    addExitGatesStatic(0.25, 0.28, 0.34);
    addBorderBounds();
  }

  function buildYorickMap() {
    // Gothic stone courtyard & dark twilight turf
    pushBox(staticVerts, 0, -0.5, 0, 280, 1.0, 280, 0.09, 0.08, 0.13);
    pushBox(staticVerts, 0, 0.02, 0, 6.4, 0.04, 122, 0.22, 0.22, 0.28);
    pushBox(staticVerts, 0, 0.02, 0, 122, 0.04, 6.4, 0.22, 0.22, 0.28);

    // Central Yorick Skull Mausoleum Shrine (0, 0) with sculpted crowned Yorick Skull centerpiece
    pushBox(staticVerts, 0, 0.08, 0, 13.4, 0.16, 13.4, 0.24, 0.24, 0.32);
    var mPillars = [[-4.8, -4.8], [4.8, -4.8], [-4.8, 4.8], [4.8, 4.8]];
    for (var mp = 0; mp < mPillars.length; mp++) {
      addSolidBox(mPillars[mp][0], 2.5, mPillars[mp][1], 1.1, 5.0, 1.1, 0.26, 0.26, 0.34, false);
      pushBox(staticVerts, mPillars[mp][0], 4.85, mPillars[mp][1], 1.5, 0.35, 1.5, 0.20, 0.20, 0.28);
    }
    pushBox(staticVerts, 0, 5.2, 0, 12.6, 0.65, 12.6, 0.18, 0.18, 0.25);
    pushPyramid(staticVerts, 0, 5.5, 0, 12.4, 4.2, 12.4, 0.14, 0.14, 0.22);
    // Stone altar + Giant Crowned Yorick Skull
    addSolidBox(0, 0.72, 0, 2.0, 1.44, 2.0, 0.24, 0.24, 0.32, false);
    pushBox(staticVerts, 0, 1.50, 0, 1.45, 0.14, 1.45, 0.26, 0.92, 1.0);
    pushSphere(staticVerts, 0, 2.28, 0, 0.62, 0.58, 0.62, 8, 12, 0.90, 0.88, 0.84);
    pushBox(staticVerts, 0, 1.84, 0.26, 0.66, 0.36, 0.52, 0.86, 0.84, 0.80);
    pushSphere(staticVerts, -0.24, 2.24, 0.50, 0.15, 0.13, 0.08, 4, 8, 0.06, 0.05, 0.08);
    pushSphere(staticVerts, 0.24, 2.24, 0.50, 0.15, 0.13, 0.08, 4, 8, 0.06, 0.05, 0.08);
    pushCylinder(staticVerts, 0, 2.86, 0, 0.52, 0.44, 0.28, 8, 0.95, 0.76, 0.20);
    for (var cp = 0; cp < 4; cp++) {
      var ca = cp * Math.PI * 0.5;
      pushCylinder(staticVerts, Math.cos(ca) * 0.42, 3.12, Math.sin(ca) * 0.42, 0.01, 0.12, 0.28, 6, 1.0, 0.82, 0.24);
    }

    // Grand Yorick Manor (North-West cx=-32, cz=-28) with gable roof, fireplace chimney & velvet runner
    addSolidBox(-41, 2.6, -28, 0.9, 5.2, 16.0, 0.22, 0.21, 0.28, false);
    addSolidBox(-23, 2.6, -33.6, 0.9, 5.2, 5.0, 0.22, 0.21, 0.28, false);
    addSolidBox(-23, 2.6, -22.4, 0.9, 5.2, 5.0, 0.22, 0.21, 0.28, false);
    addSolidBox(-37.9, 2.6, -20.0, 6.2, 5.2, 0.9, 0.22, 0.21, 0.28, false);
    addSolidBox(-26.1, 2.6, -20.0, 6.2, 5.2, 0.9, 0.22, 0.21, 0.28, false);
    addSolidBox(-37.9, 2.6, -36.0, 6.2, 5.2, 0.9, 0.22, 0.21, 0.28, false);
    addSolidBox(-26.1, 2.6, -36.0, 6.2, 5.2, 0.9, 0.22, 0.21, 0.28, false);
    pushBox(staticVerts, -32, 0.08, -28, 18.8, 0.16, 16.8, 0.19, 0.16, 0.22);
    pushBox(staticVerts, -32, 0.17, -28, 12.0, 0.04, 2.8, 0.62, 0.10, 0.14);
    addSolidBox(-36, 0.55, -28, 3.8, 1.1, 1.6, 0.28, 0.16, 0.12, false);
    addSolidBox(-39.6, 1.4, -22.5, 1.4, 2.8, 2.8, 0.26, 0.15, 0.11, false);
    // Gothic lancet stained-glass window & stone chimney
    pushBox(staticVerts, -41.5, 3.1, -28, 0.2, 2.4, 3.2, 0.36, 0.65, 0.95);
    addSolidBox(-39.0, 4.8, -36.8, 2.0, 9.6, 2.0, 0.20, 0.20, 0.26, false);
    pushBox(staticVerts, -32, 5.4, -28, 20.0, 0.55, 18.0, 0.14, 0.13, 0.19);
    addPitchedRoof(-32, 5.65, -28, 20.2, 3.8, 18.2, true, 0.12, 0.11, 0.18);
    // Exterior Manor Balcony & Twin Stone Ramps + Courtyard Loop Walls
    addWalkableDeck(-17.2, 3.0, -28, 6.4, 0.38, 9.6, 0.24, 0.23, 0.30);
    addRamp(-17.2, -18.5, 3.8, 9.4, 0, 3.0, "n", 0.26, 0.25, 0.33);
    addRamp(-17.2, -37.5, 3.8, 9.4, 0, 3.0, "s", 0.26, 0.25, 0.33);
    addLoopWall(-14, 18, 9.0, 2.8, 1.0, 0.22, 0.22, 0.29);
    addLoopWall(14, -18, 9.0, 2.8, 1.0, 0.22, 0.22, 0.29);

    // East Ruined Chapel (cx=34, cz=8) with stained glass apse, bell spire & pews
    addSolidBox(41, 2.5, 8, 0.9, 5.0, 16.0, 0.24, 0.24, 0.30, false);
    pushBox(staticVerts, 40.35, 3.2, 8, 0.22, 2.8, 3.8, 0.68, 0.18, 0.92);
    pushBox(staticVerts, 41.55, 3.2, 8, 0.18, 2.6, 3.4, 0.68, 0.18, 0.92);
    addSolidBox(27, 2.5, 2.2, 0.9, 5.0, 4.4, 0.24, 0.24, 0.30, false);
    addSolidBox(27, 2.5, 13.8, 0.9, 5.0, 4.4, 0.24, 0.24, 0.30, false);
    addSolidBox(30.4, 2.5, 0, 6.8, 5.0, 0.9, 0.24, 0.24, 0.30, false);
    addSolidBox(37.6, 2.5, 0, 6.8, 5.0, 0.9, 0.24, 0.24, 0.30, false);
    addSolidBox(30.4, 2.5, 16, 6.8, 5.0, 0.9, 0.24, 0.24, 0.30, false);
    addSolidBox(37.6, 2.5, 16, 6.8, 5.0, 0.9, 0.24, 0.24, 0.30, false);
    pushBox(staticVerts, 34, 0.08, 8, 14.8, 0.16, 16.8, 0.20, 0.20, 0.25);
    pushBox(staticVerts, 34, 5.2, 8, 15.6, 0.5, 17.4, 0.15, 0.15, 0.21);
    addPitchedRoof(34, 5.45, 8, 15.8, 3.4, 17.6, true, 0.14, 0.14, 0.20);
    // Chapel Bell Spire above east apse
    pushBox(staticVerts, 38.5, 7.6, 8, 3.4, 4.2, 3.4, 0.24, 0.24, 0.30);
    pushPyramid(staticVerts, 38.5, 9.7, 8, 4.0, 4.0, 4.0, 0.13, 0.13, 0.19);
    pushBox(staticVerts, 38.5, 14.5, 8, 0.22, 1.4, 0.22, 0.85, 0.72, 0.26);
    pushBox(staticVerts, 38.5, 14.8, 8, 0.95, 0.20, 0.20, 0.85, 0.72, 0.26);
    addSolidBox(32, 0.45, 3.6, 1.0, 0.9, 3.2, 0.28, 0.18, 0.12, false);
    addSolidBox(32, 0.45, 12.4, 1.0, 0.9, 3.2, 0.28, 0.18, 0.12, false);

    // North-East Garden Maze Hedges + Raised Crypt Overlook Terrace & Ramp
    addSolidBox(20, 1.2, -32, 1.4, 2.4, 14, 0.10, 0.20, 0.13, false);
    addSolidBox(40, 1.2, -32, 1.4, 2.4, 14, 0.10, 0.20, 0.13, false);
    addSolidBox(24, 1.2, -42, 8.0, 2.4, 1.4, 0.10, 0.20, 0.13, false);
    addSolidBox(36, 1.2, -22, 8.0, 2.4, 1.4, 0.10, 0.20, 0.13, false);
    addWalkableDeck(0, 2.8, 34, 10.0, 0.36, 6.0, 0.22, 0.22, 0.28);
    addRamp(-9.2, 34, 8.4, 3.8, 0, 2.8, "e", 0.25, 0.24, 0.31);
    addRamp(9.2, 34, 8.4, 3.8, 0, 2.8, "w", 0.25, 0.24, 0.31);

    var yGraves = [
      [-24, 22], [-30, 22], [-36, 22], [-24, 30], [-36, 30], [-24, 38], [-32, 38], [-40, 38],
      [20, 26], [26, 26], [34, 26], [20, 34], [34, 34], [20, 42], [32, 42], [40, 42]
    ];
    for (var yi = 0; yi < yGraves.length; yi++) addGrave(yGraves[yi][0], yGraves[yi][1], yi % 2 === 1);
    // Crypt Vaults with pitched stone caps
    addSolidBox(-46, 1.6, 32, 4.6, 3.2, 5.6, 0.23, 0.23, 0.29, false);
    pushPyramid(staticVerts, -46, 3.2, 32, 5.2, 2.2, 6.2, 0.16, 0.16, 0.22);
    addSolidBox(46, 1.6, 34, 4.6, 3.2, 5.6, 0.23, 0.23, 0.29, false);
    pushPyramid(staticVerts, 46, 3.2, 34, 5.2, 2.2, 6.2, 0.16, 0.16, 0.22);

    addFenceRow(-46, 16, -20, 16, 6, 0.14, 0.15, 0.19);
    addFenceRow(16, 20, 44, 20, 6, 0.14, 0.15, 0.19);
    addFenceRow(-16, -48, 16, -48, 6, 0.14, 0.15, 0.19);

    var dTrees = [[-14, 12], [14, -14], [-48, -6], [48, -14], [-14, 44], [12, 46], [-50, 46], [50, -48]];
    for (var dtI = 0; dtI < dTrees.length; dtI++) addDeadTree(dTrees[dtI][0], dTrees[dtI][1], 1.2);
    for (var pIdx = -60; pIdx <= 60; pIdx += 12) {
      if (Math.abs(pIdx) > 6.5) {
        addSolidBox(pIdx, 2.2, -64, 4.5, 4.4, 2.2, 0.20, 0.20, 0.26, true);
        addSolidBox(pIdx, 2.2, 64, 4.5, 4.4, 2.2, 0.20, 0.20, 0.26, true);
      }
      addSolidBox(-64, 2.2, pIdx, 2.2, 4.4, 4.5, 0.20, 0.20, 0.26, true);
      addSolidBox(64, 2.2, pIdx, 2.2, 4.4, 4.5, 0.20, 0.20, 0.26, true);
    }

    addStreetLamp(-6, -20, 0.72, 0.90, 1.0);
    addStreetLamp(6, 20, 0.72, 0.90, 1.0);
    addStreetLamp(-18, 4, 0.72, 0.90, 1.0);
    addStreetLamp(18, -4, 0.72, 0.90, 1.0);
    addStreetLamp(-12, 46, 0.72, 0.90, 1.0);
    addStreetLamp(12, -46, 0.72, 0.90, 1.0);

    addExitGatesStatic(0.24, 0.24, 0.32);
    addBorderBounds();
  }

  function addGlassHouse(cx, cz, w, d, c1, c2) {
    var hw = w / 2, hd = d / 2;
    var a1 = c1 || [0.25, 0.85, 0.95], a2 = c2 || [0.22, 0.78, 0.92];
    pushBox(staticVerts, cx, 0.08, cz, w + 1.2, 0.16, d + 1.2, 0.28, 0.30, 0.34);
    var corners = [[cx - hw, cz - hd], [cx + hw, cz - hd], [cx - hw, cz + hd], [cx + hw, cz + hd]];
    for (var i = 0; i < corners.length; i++) {
      addSolidBox(corners[i][0], 2.3, corners[i][1], 0.9, 4.6, 0.9, 0.16, 0.20, 0.26, false);
    }
    var segW = (w - 4.8) / 2;
    if (segW > 1.0) {
      addSolidBox(cx - hw + segW / 2 + 0.3, 0.6, cz - hd, segW, 1.2, 0.55, 0.22, 0.26, 0.32, false);
      addSolidBox(cx + hw - segW / 2 - 0.3, 0.6, cz - hd, segW, 1.2, 0.55, 0.22, 0.26, 0.32, false);
      addSolidBox(cx - hw + segW / 2 + 0.3, 0.6, cz + hd, segW, 1.2, 0.55, 0.22, 0.26, 0.32, false);
      addSolidBox(cx + hw - segW / 2 - 0.3, 0.6, cz + hd, segW, 1.2, 0.55, 0.22, 0.26, 0.32, false);
      pushBox(staticVerts, cx - hw + segW / 2 + 0.3, 1.35, cz - hd, segW, 0.22, 0.3, a1[0], a1[1], a1[2]);
      pushBox(staticVerts, cx + hw - segW / 2 - 0.3, 1.35, cz - hd, segW, 0.22, 0.3, a2[0], a2[1], a2[2]);
      pushBox(staticVerts, cx - hw + segW / 2 + 0.3, 1.35, cz + hd, segW, 0.22, 0.3, a2[0], a2[1], a2[2]);
      pushBox(staticVerts, cx + hw - segW / 2 - 0.3, 1.35, cz + hd, segW, 0.22, 0.3, a1[0], a1[1], a1[2]);
      // Upper steel window transom rails
      pushBox(staticVerts, cx - hw + segW / 2 + 0.3, 3.9, cz - hd, segW, 0.24, 0.3, 0.16, 0.22, 0.28);
      pushBox(staticVerts, cx + hw - segW / 2 - 0.3, 3.9, cz - hd, segW, 0.24, 0.3, 0.16, 0.22, 0.28);
      pushBox(staticVerts, cx - hw + segW / 2 + 0.3, 3.9, cz + hd, segW, 0.24, 0.3, 0.16, 0.22, 0.28);
      pushBox(staticVerts, cx + hw - segW / 2 - 0.3, 3.9, cz + hd, segW, 0.24, 0.3, 0.16, 0.22, 0.28);
    }
    var segD = (d - 4.8) / 2;
    if (segD > 1.0) {
      addSolidBox(cx - hw, 0.6, cz - hd + segD / 2 + 0.3, 0.55, 1.2, segD, 0.22, 0.26, 0.32, false);
      addSolidBox(cx - hw, 0.6, cz + hd - segD / 2 - 0.3, 0.55, 1.2, segD, 0.22, 0.26, 0.32, false);
      addSolidBox(cx + hw, 0.6, cz - hd + segD / 2 + 0.3, 0.55, 1.2, segD, 0.22, 0.26, 0.32, false);
      addSolidBox(cx + hw, 0.6, cz + hd - segD / 2 - 0.3, 0.55, 1.2, segD, 0.22, 0.26, 0.32, false);
      pushBox(staticVerts, cx - hw, 1.35, cz - hd + segD / 2 + 0.3, 0.3, 0.22, segD, a1[0], a1[1], a1[2]);
      pushBox(staticVerts, cx - hw, 1.35, cz + hd - segD / 2 - 0.3, 0.3, 0.22, segD, a2[0], a2[1], a2[2]);
      pushBox(staticVerts, cx + hw, 1.35, cz - hd + segD / 2 + 0.3, 0.3, 0.22, segD, a2[0], a2[1], a2[2]);
      pushBox(staticVerts, cx + hw, 1.35, cz + hd - segD / 2 - 0.3, 0.3, 0.22, segD, a1[0], a1[1], a1[2]);
    }
    pushBox(staticVerts, cx, 4.65, cz, w + 1.4, 0.45, d + 1.4, 0.14, 0.18, 0.24);
    pushBox(staticVerts, cx, 4.92, cz, w * 0.70, 0.16, d * 0.70, 0.25, 0.85, 0.96);
  }

  function buildGlassMap() {
    // Classic Roblox desert canyon sandstone floor + sleek metal walkways
    pushBox(staticVerts, 0, -0.5, 0, 280, 1.0, 280, 0.26, 0.20, 0.14);
    pushBox(staticVerts, 0, 0.02, 0, 5.6, 0.04, 122, 0.26, 0.27, 0.32);
    pushBox(staticVerts, 0, 0.02, 0, 122, 0.04, 5.6, 0.26, 0.27, 0.32);

    // Central Classic Glass Atrium Pavilion (0, 0)
    addGlassHouse(0, 0, 11.4, 11.4, [0.22, 0.90, 1.0], [0.22, 0.90, 1.0]);
    addSolidBox(0, 0.85, 0, 1.7, 1.7, 1.7, 0.16, 0.20, 0.26, false);
    pushBox(staticVerts, 0, 1.85, 0, 1.15, 0.28, 1.15, 0.25, 0.95, 1.0);

    // West Red/Blue Classic Brick Glass House (-34, -16) — genSpot [-34, -16] clear in center
    addGlassHouse(-34, -16, 16.0, 14.0, [0.92, 0.22, 0.24], [0.20, 0.65, 0.96]);
    addSolidBox(-39.6, 0.7, -20.5, 2.2, 1.4, 1.6, 0.88, 0.18, 0.20, false);
    addSolidBox(-39.6, 2.0, -20.5, 1.4, 1.2, 1.4, 0.18, 0.58, 0.96, false);

    // East Green/Yellow Classic Brick Glass House (34, 16) — genSpot [34, 16] clear in center
    addGlassHouse(34, 16, 16.0, 14.0, [0.24, 0.86, 0.34], [0.98, 0.84, 0.20]);
    addSolidBox(39.6, 0.7, 20.5, 2.2, 1.4, 1.6, 0.20, 0.78, 0.30, false);
    addSolidBox(39.6, 2.0, 20.5, 1.4, 1.2, 1.4, 0.96, 0.82, 0.18, false);

    // North-East Industrial Container & Crane Yard (genSpot [26, -38] stays wide open)
    pushBox(staticVerts, 26, 0.08, -38, 18.0, 0.16, 14.0, 0.20, 0.22, 0.26);
    addSolidBox(18.5, 1.6, -43.5, 6.2, 3.2, 2.6, 0.16, 0.44, 0.62, false);
    addSolidBox(33.5, 1.6, -32.5, 6.2, 3.2, 2.6, 0.72, 0.20, 0.18, false);
    // Yellow construction crane gantry beside container yard
    addSolidBox(44, 5.5, -42, 1.2, 11.0, 1.2, 0.95, 0.76, 0.14, false);
    pushBox(staticVerts, 36, 10.6, -42, 18.0, 0.85, 0.9, 0.95, 0.76, 0.14);
    pushBox(staticVerts, 29, 8.2, -42, 0.18, 4.4, 0.18, 0.45, 0.48, 0.54);

    // Elevated Steel Catwalk Platforms + Truss Bridge Beams
    addWalkableDeck(15, 3.0, -18, 9.0, 0.34, 5.0, 0.20, 0.24, 0.30);
    addRamp(6.0, -18, 9.0, 3.8, 0, 3.0, "e", 0.24, 0.28, 0.35);
    addWalkableDeck(-15, 3.0, 18, 9.0, 0.34, 5.0, 0.20, 0.24, 0.30);
    addRamp(-6.0, 18, 9.0, 3.8, 0, 3.0, "w", 0.24, 0.28, 0.35);
    pushBox(staticVerts, 0, 6.4, -18, 22.0, 0.55, 0.65, 0.24, 0.78, 0.92);
    pushBox(staticVerts, 0, 6.4, 18, 22.0, 0.55, 0.65, 0.24, 0.78, 0.92);
    addLoopWall(-18, -8, 1.0, 2.6, 9.0, 0.38, 0.24, 0.16);
    addLoopWall(18, 8, 1.0, 2.6, 9.0, 0.38, 0.24, 0.16);

    // Stepped Sandstone Desert Mesas & Canyon Archway
    addSolidBox(-24, 2.2, -40, 3.4, 4.4, 3.4, 0.38, 0.24, 0.16, false);
    pushBox(staticVerts, -24, 4.6, -40, 2.2, 0.6, 2.2, 0.44, 0.28, 0.18);
    addSolidBox(-14, 1.8, -36, 2.8, 3.6, 2.8, 0.38, 0.24, 0.16, false);
    addSolidBox(-36, 1.8, -42, 3.0, 3.6, 3.0, 0.38, 0.24, 0.16, false);

    addSolidBox(-24, 1.8, 38, 7.6, 3.6, 2.0, 0.40, 0.25, 0.17, false);
    addSolidBox(-34, 1.8, 30, 2.0, 3.6, 7.6, 0.40, 0.25, 0.17, false);
    pushBox(staticVerts, -29, 4.6, 34, 9.6, 0.85, 3.0, 0.44, 0.27, 0.18);
    addSolidBox(24, 1.8, 42, 7.6, 3.6, 2.0, 0.40, 0.25, 0.17, false);
    addSolidBox(34, 1.8, 34, 2.0, 3.6, 7.6, 0.40, 0.25, 0.17, false);

    var dunes = [
      [-14, 24, 3.2, 2.0, 3.2], [14, -24, 3.2, 2.0, 3.2],
      [-48, 8, 3.6, 2.8, 3.6], [48, -8, 3.6, 2.8, 3.6],
      [-12, -20, 4.8, 1.2, 1.2], [12, 20, 4.8, 1.2, 1.2],
      [-48, -34, 3.8, 3.2, 3.8], [48, 34, 3.8, 3.2, 3.8]
    ];
    for (var di = 0; di < dunes.length; di++) {
      var dn = dunes[di];
      addSolidBox(dn[0], dn[3] / 2, dn[1], dn[2], dn[3], dn[4], 0.36, 0.23, 0.16, false);
    }

    for (var pIdx = -60; pIdx <= 60; pIdx += 12) {
      if (Math.abs(pIdx) > 6.5) {
        addSolidBox(pIdx, 2.8, -64, 6.2, 5.6, 2.8, 0.36, 0.22, 0.15, true);
        addSolidBox(pIdx, 2.8, 64, 6.2, 5.6, 2.8, 0.36, 0.22, 0.15, true);
      }
      addSolidBox(-64, 2.8, pIdx, 2.8, 5.6, 6.2, 0.36, 0.22, 0.15, true);
      addSolidBox(64, 2.8, pIdx, 2.8, 5.6, 6.2, 0.36, 0.22, 0.15, true);
    }

    addStreetLamp(-6, -20, 0.45, 0.95, 1.0);
    addStreetLamp(6, 20, 0.45, 0.95, 1.0);
    addStreetLamp(-18, 4, 0.45, 0.95, 1.0);
    addStreetLamp(18, -4, 0.45, 0.95, 1.0);
    addStreetLamp(-10, -48, 0.45, 0.95, 1.0);
    addStreetLamp(10, 48, 0.45, 0.95, 1.0);

    addExitGatesStatic(0.18, 0.22, 0.28);
    addBorderBounds();
  }

  function addExpandedBase(gCol, pCol, wCol, aCol, lc, borderStyle) {
    pushBox(staticVerts, 0, -0.5, 0, 340, 1.0, 340, gCol[0], gCol[1], gCol[2]);
    pushBox(staticVerts, 0, 0.02, 0, 6.2, 0.04, 156, pCol[0], pCol[1], pCol[2]);
    pushBox(staticVerts, 0, 0.02, 0, 156, 0.04, 6.2, pCol[0], pCol[1], pCol[2]);
    for (var pIdx = -78; pIdx <= 78; pIdx += 13) {
      if (Math.abs(pIdx) > 7.5) {
        if (borderStyle === "trees") { addTree(pIdx, -82, 1.3); addTree(pIdx, 82, 1.3); }
        else if (borderStyle === "spires") {
          pushPyramid(staticVerts, pIdx, 0, -82, 5.2, 7.5, 4.2, wCol[0], wCol[1], wCol[2]);
          pushPyramid(staticVerts, pIdx, 0, 82, 5.2, 7.5, 4.2, wCol[0], wCol[1], wCol[2]);
        } else {
          addSolidBox(pIdx, 2.7, -82, 7.4, 5.4, 2.6, wCol[0] * 0.78, wCol[1] * 0.78, wCol[2] * 0.78, true);
          addSolidBox(pIdx, 2.7, 82, 7.4, 5.4, 2.6, wCol[0] * 0.78, wCol[1] * 0.78, wCol[2] * 0.78, true);
        }
      }
      if (borderStyle === "trees") { addTree(-82, pIdx, 1.3); addTree(82, pIdx, 1.3); }
      else if (borderStyle === "spires") {
        pushPyramid(staticVerts, -82, 0, pIdx, 4.2, 7.5, 5.2, wCol[0], wCol[1], wCol[2]);
        pushPyramid(staticVerts, 82, 0, pIdx, 4.2, 7.5, 5.2, wCol[0], wCol[1], wCol[2]);
      } else {
        addSolidBox(-82, 2.7, pIdx, 2.6, 5.4, 7.4, wCol[0] * 0.78, wCol[1] * 0.78, wCol[2] * 0.78, true);
        addSolidBox(82, 2.7, pIdx, 2.6, 5.4, 7.4, wCol[0] * 0.78, wCol[1] * 0.78, wCol[2] * 0.78, true);
      }
    }
    var lampPts = [[-8, -26], [8, 26], [-26, 8], [26, -8], [-10, -64], [10, 64], [-56, 22], [56, -22]];
    for (var li = 0; li < lampPts.length; li++) {
      addStreetLamp(lampPts[li][0], lampPts[li][1], lc[0], lc[1], lc[2]);
    }
    addExitGatesStatic(wCol[0], wCol[1], wCol[2]);
    addBorderBounds(80);
  }

  function addCenterPlazaDeck(wCol, rCol, yTop) {
    var yh = yTop || 3.0;
    addWalkableDeck(0, yh, 0, 14.0, 0.4, 14.0, wCol[0], wCol[1], wCol[2]);
    addRamp(-11.5, 0, 9.0, 3.8, 0, yh, "e", rCol[0], rCol[1], rCol[2]);
    addRamp(11.5, 0, 9.0, 3.8, 0, yh, "w", rCol[0], rCol[1], rCol[2]);
    addRamp(0, -11.5, 3.8, 9.0, 0, yh, "s", rCol[0], rCol[1], rCol[2]);
    addRamp(0, 11.5, 3.8, 9.0, 0, yh, "n", rCol[0], rCol[1], rCol[2]);
  }

  function addOpenRoomBuilding(cx, cz, w, d, h, wallCol, roofCol, accentCol, hasPyramidRoof) {
    var hw = w * 0.5, hd = d * 0.5;
    pushBox(staticVerts, cx, 0.07, cz, w + 0.6, 0.14, d + 0.6, roofCol[0] * 0.65, roofCol[1] * 0.65, roofCol[2] * 0.65);
    var segW = (w - 4.4) * 0.5;
    var segD = (d - 4.4) * 0.5;
    addSolidBox(cx - hw, h * 0.5, cz - (hd - segD * 0.5), 0.9, h, segD, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx - hw, h * 0.5, cz + (hd - segD * 0.5), 0.9, h, segD, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx + hw, h * 0.5, cz - (hd - segD * 0.5), 0.9, h, segD, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx + hw, h * 0.5, cz + (hd - segD * 0.5), 0.9, h, segD, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx - (hw - segW * 0.5), h * 0.5, cz - hd, segW, h, 0.9, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx + (hw - segW * 0.5), h * 0.5, cz - hd, segW, h, 0.9, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx - (hw - segW * 0.5), h * 0.5, cz + hd, segW, h, 0.9, wallCol[0], wallCol[1], wallCol[2], false);
    addSolidBox(cx + (hw - segW * 0.5), h * 0.5, cz + hd, segW, h, 0.9, wallCol[0], wallCol[1], wallCol[2], false);
    pushBox(staticVerts, cx, h + 0.25, cz, w + 1.2, 0.5, d + 1.2, roofCol[0], roofCol[1], roofCol[2]);
    if (hasPyramidRoof) {
      pushPyramid(staticVerts, cx, h + 0.5, cz, w + 1.6, 4.4, d + 1.6, accentCol[0], accentCol[1], accentCol[2]);
    }
  }

  function buildBrandonworksMap() {
    var wCol = [0.52, 0.22, 0.18], pCol = [0.24, 0.24, 0.27], rCol = [0.40, 0.29, 0.22];
    addExpandedBase([0.11, 0.16, 0.10], pCol, wCol, [0.88, 0.22, 0.18], [1.0, 0.78, 0.42], "walls");
    // POI 1: Towering Red-Brick Robloxia Clocktower with 4 clock faces, clock hands, battlements & spire
    addCenterPlazaDeck(wCol, rCol, 3.0);
    addSolidBox(0, 7.8, 0, 4.4, 9.6, 4.4, 0.52, 0.21, 0.17, false);
    pushBox(staticVerts, 0, 12.6, 0, 5.0, 0.55, 5.0, 0.34, 0.34, 0.38);
    pushPyramid(staticVerts, 0, 12.9, 0, 5.0, 5.4, 5.0, 0.18, 0.19, 0.24);
    pushCylinder(staticVerts, 0, 18.8, 0, 0.08, 0.12, 1.4, 8, 0.95, 0.78, 0.22);
    // Four clock dials + tilted minute/hour hands
    var clkDirs = [[0, 2.26, 0, 0], [0, -2.26, 0, 0], [2.26, 0, 1, 0], [-2.26, 0, 1, 0]];
    for (var ci = 0; ci < clkDirs.length; ci++) {
      var cd = clkDirs[ci];
      if (cd[2] === 0) {
        pushBox(staticVerts, cd[0], 10.2, cd[1], 2.5, 2.5, 0.22, 0.14, 0.14, 0.18);
        pushBox(staticVerts, cd[0], 10.2, cd[1] * 1.02, 2.05, 2.05, 0.22, 0.96, 0.92, 0.76);
        pushTiltedBox(staticVerts, cd[0], 10.45, cd[1] * 1.05, 0.16, 0.85, 0.14, 0, 0.35, 0.12, 0.12, 0.14);
        pushBox(staticVerts, cd[0] + 0.25, 10.2, cd[1] * 1.05, 0.65, 0.14, 0.14, 0.12, 0.12, 0.14);
      } else {
        pushBox(staticVerts, cd[0], 10.2, cd[1], 0.22, 2.5, 2.5, 0.14, 0.14, 0.18);
        pushBox(staticVerts, cd[0] * 1.02, 10.2, cd[1], 0.22, 2.05, 2.05, 0.96, 0.92, 0.76);
        pushTiltedBox(staticVerts, cd[0] * 1.05, 10.45, cd[1], 0.14, 0.85, 0.16, 0, 0.0, 0.12, 0.12, 0.14);
      }
    }
    // POI 2: Classic Happy Home of Robloxia (-46, -34) with bright red roof, chimney & picket fence
    addOpenRoomBuilding(-46, -34, 16, 15, 4.6, [0.58, 0.23, 0.18], [0.88, 0.86, 0.84], [0.84, 0.16, 0.14], true);
    addSolidBox(-52.2, 5.2, -39.5, 1.6, 5.6, 1.6, 0.42, 0.18, 0.15, false);
    pushBox(staticVerts, -46, 0.08, -25.4, 5.2, 0.16, 2.6, 0.36, 0.26, 0.18);
    addFenceRow(-56, -24, -49, -24, 3, 0.92, 0.92, 0.94);
    addFenceRow(-43, -24, -36, -24, 3, 0.92, 0.92, 0.94);
    addWalkableDeck(-32, 2.9, -34, 6.4, 0.4, 8.0, rCol[0], rCol[1], rCol[2]);
    addRamp(-32, -25.5, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 3: Guard Post Brick Castle Keep & Wooden Bridge Deck (46, 34)
    addWalkableDeck(46, 2.9, 34, 11.4, 0.4, 6.6, rCol[0], rCol[1], rCol[2]);
    addRamp(35.8, 34, 9.0, 3.8, 0, 2.9, "e", rCol[0], rCol[1], rCol[2]);
    pushDome(staticVerts, 46, 6.4, 34, 3.8, 2.5, 3.8, 6, 12, 0.72, 0.18, 0.16);
    addSolidBox(42.2, 4.6, 31.2, 0.7, 3.4, 0.7, 0.36, 0.24, 0.18, false);
    addSolidBox(49.8, 4.6, 36.8, 0.7, 3.4, 0.7, 0.36, 0.24, 0.18, false);
    addSolidBox(42.2, 4.6, 36.8, 0.7, 3.4, 0.7, 0.36, 0.24, 0.18, false);
    addSolidBox(49.8, 4.6, 31.2, 0.7, 3.4, 0.7, 0.36, 0.24, 0.18, false);
    // POI 4: Classic Multi-Tier Courtyard Stone Fountain (-42, 42) & Park Benches
    pushCylinder(staticVerts, -42, 0.5, 42, 5.2, 5.5, 1.0, 16, 0.36, 0.36, 0.40);
    pushCylinder(staticVerts, -42, 0.92, 42, 4.3, 4.3, 0.2, 16, 0.22, 0.72, 0.95);
    pushCylinder(staticVerts, -42, 2.1, 42, 0.85, 1.15, 3.0, 12, 0.40, 0.40, 0.44);
    pushCylinder(staticVerts, -42, 3.1, 42, 2.2, 1.8, 0.45, 14, 0.42, 0.42, 0.46);
    pushSphere(staticVerts, -42, 4.1, 42, 0.95, 0.95, 0.95, 8, 12, 0.36, 0.86, 1.0);
    colliders.push({ x0: -47.2, x1: -36.8, z0: 36.8, z1: 47.2, h: 2.2 });
    addBench(-34, 42, false, 0.36, 0.24, 0.14);
    addBench(-50, 42, false, 0.36, 0.24, 0.14);
    // POI 5: Brick Town Archways over Main Avenues + North-East Watch Balcony
    addSolidBox(-4.6, 2.6, -26, 1.2, 5.2, 1.2, 0.48, 0.22, 0.18, false);
    addSolidBox(4.6, 2.6, -26, 1.2, 5.2, 1.2, 0.48, 0.22, 0.18, false);
    pushBox(staticVerts, 0, 5.0, -26, 10.6, 1.1, 1.4, 0.52, 0.23, 0.19);
    addSolidBox(-4.6, 2.6, 30, 1.2, 5.2, 1.2, 0.48, 0.22, 0.18, false);
    addSolidBox(4.6, 2.6, 30, 1.2, 5.2, 1.2, 0.48, 0.22, 0.18, false);
    pushBox(staticVerts, 0, 5.0, 30, 10.6, 1.1, 1.4, 0.52, 0.23, 0.19);
    addWalkableDeck(44, 2.9, -36, 9.0, 0.4, 6.0, rCol[0], rCol[1], rCol[2]);
    addRamp(35.0, -36, 9.0, 3.8, 0, 2.9, "e", rCol[0], rCol[1], rCol[2]);
    var loops = [[-22, -52, 10, 2.8, 1.2], [22, 52, 10, 2.8, 1.2], [-60, 14, 1.2, 2.8, 12], [60, -14, 1.2, 2.8, 12], [-22, 20, 8, 2.5, 1.2], [22, -20, 8, 2.5, 1.2]];
    for (var i = 0; i < loops.length; i++) addLoopWall(loops[i][0], loops[i][1], loops[i][2], loops[i][3], loops[i][4], wCol[0], wCol[1], wCol[2]);
  }

  function addPalmTree(x, z, s) {
    var sc = s || 1.0;
    addSolidBox(x, 2.5 * sc, z, 0.72 * sc, 5.0 * sc, 0.72 * sc, 0.36, 0.23, 0.14, false);
    for (var fi = 0; fi < 6; fi++) {
      var fa = (fi / 6) * Math.PI * 2;
      pushTiltedBox(staticVerts, x + Math.cos(fa) * 1.45 * sc, 5.1 * sc, z + Math.sin(fa) * 1.45 * sc, 2.8 * sc, 0.24 * sc, 0.75 * sc, -fa, -0.24, 0.14, 0.56, 0.20);
    }
  }

  function buildHorrorHotelMap() {
    var wCol = [0.28, 0.14, 0.17], pCol = [0.48, 0.08, 0.12], rCol = [0.36, 0.14, 0.18];
    addExpandedBase([0.09, 0.05, 0.07], pCol, wCol, [0.95, 0.24, 0.26], [1.0, 0.55, 0.35], "walls");
    // POI 1: Grand Hotel Lobby Mezzanine, Check-In Counter & Crystal Chandelier
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushCylinder(staticVerts, 0, 3.55, 0, 2.5, 2.5, 1.1, 14, 0.38, 0.18, 0.14);
    pushCylinder(staticVerts, 0, 4.18, 0, 2.75, 2.75, 0.16, 14, 0.90, 0.72, 0.24);
    pushBox(staticVerts, 1.1, 4.45, 0.9, 0.32, 0.36, 0.32, 1.0, 0.84, 0.26);
    colliders.push({ x0: -2.5, x1: 2.5, z0: -2.5, z1: 2.5, h: 4.5 });
    // Four corner lobby pillars + overhead Crystal Chandelier (y = 7.4..9.4)
    var lp = [[-5.8, -5.8], [5.8, -5.8], [-5.8, 5.8], [5.8, 5.8]];
    for (var lpi = 0; lpi < lp.length; lpi++) {
      pushCylinder(staticVerts, lp[lpi][0], 6.4, lp[lpi][1], 0.45, 0.52, 6.8, 10, 0.34, 0.16, 0.18);
    }
    pushBox(staticVerts, 0, 9.6, 0, 12.6, 0.35, 12.6, 0.22, 0.10, 0.13);
    pushCylinder(staticVerts, 0, 8.6, 0, 0.12, 0.12, 2.0, 8, 0.92, 0.74, 0.24);
    pushCylinder(staticVerts, 0, 7.6, 0, 2.3, 1.5, 0.35, 14, 0.94, 0.76, 0.26);
    pushSphere(staticVerts, 0, 7.3, 0, 0.72, 0.72, 0.72, 6, 10, 1.0, 0.84, 0.46);
    for (var ch = 0; ch < 6; ch++) {
      var ca = (ch / 6) * Math.PI * 2;
      pushSphere(staticVerts, Math.cos(ca) * 2.1, 7.85, Math.sin(ca) * 2.1, 0.26, 0.32, 0.26, 5, 8, 1.0, 0.86, 0.48);
    }
    // POI 2: Haunted Ballroom (-48, -34) with velvet stage curtains, grand candelabra & piano
    addOpenRoomBuilding(-48, -34, 18, 16, 4.8, [0.30, 0.14, 0.18], [0.18, 0.10, 0.14], [0.62, 0.08, 0.12], true);
    pushBox(staticVerts, -48, 0.16, -34, 14.0, 0.06, 6.4, 0.58, 0.08, 0.12);
    pushBox(staticVerts, -55.4, 2.4, -34, 0.6, 4.4, 7.2, 0.66, 0.08, 0.12);
    pushCylinder(staticVerts, -48, 0.6, -34, 1.6, 1.6, 1.2, 12, 0.72, 0.12, 0.16);
    pushBox(staticVerts, -48, 1.45, -34, 0.75, 0.45, 0.14, 0.94, 0.74, 0.24);
    pushSphere(staticVerts, -48, 1.75, -34, 0.24, 0.24, 0.24, 5, 8, 1.0, 0.72, 0.26);
    colliders.push({ x0: -49.6, x1: -46.4, z0: -35.6, z1: -32.4, h: 1.8 });
    // POI 3: Haunted Guest Wing (48, 34) with velvet carpet, brass luggage cart & Balcony Deck
    addOpenRoomBuilding(48, 34, 16, 14, 4.6, [0.28, 0.15, 0.18], [0.18, 0.10, 0.14], [0.54, 0.10, 0.14], false);
    pushBox(staticVerts, 48, 0.16, 34, 13.0, 0.06, 3.2, 0.58, 0.08, 0.12);
    addSolidBox(44.2, 0.75, 30.0, 1.4, 1.5, 1.1, 0.88, 0.68, 0.22, false);
    pushBox(staticVerts, 55.5, 2.1, 30.5, 0.18, 2.8, 1.6, 0.38, 0.22, 0.14);
    pushBox(staticVerts, 55.5, 2.1, 37.5, 0.18, 2.8, 1.6, 0.38, 0.22, 0.14);
    addWalkableDeck(34, 2.9, 34, 6.6, 0.4, 9.0, rCol[0], rCol[1], rCol[2]);
    addRamp(34, 43.0, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 4: Overgrown Hedge Maze & Dual Marble Courtyard Gazebos (-44, 42) and (44, -42)
    var gaz = [[-44, 42], [44, -42]];
    for (var gi = 0; gi < gaz.length; gi++) {
      var gx = gaz[gi][0], gz = gaz[gi][1];
      pushCylinder(staticVerts, gx - 3.6, 2.2, gz - 3.6, 0.4, 0.45, 4.4, 10, 0.80, 0.76, 0.74);
      pushCylinder(staticVerts, gx + 3.6, 2.2, gz - 3.6, 0.4, 0.45, 4.4, 10, 0.80, 0.76, 0.74);
      pushCylinder(staticVerts, gx - 3.6, 2.2, gz + 3.6, 0.4, 0.45, 4.4, 10, 0.80, 0.76, 0.74);
      pushCylinder(staticVerts, gx + 3.6, 2.2, gz + 3.6, 0.4, 0.45, 4.4, 10, 0.80, 0.76, 0.74);
      pushDome(staticVerts, gx, 4.4, gz, 5.2, 3.4, 5.2, 6, 14, 0.52, 0.10, 0.14);
      pushSphere(staticVerts, gx, 4.0, gz, 0.48, 0.48, 0.48, 6, 8, 1.0, 0.72, 0.30);
      colliders.push({ x0: gx - 4.0, x1: gx - 3.2, z0: gz - 4.0, z1: gz - 3.2, h: 4.4 });
      colliders.push({ x0: gx + 3.2, x1: gx + 4.0, z0: gz - 4.0, z1: gz - 3.2, h: 4.4 });
      colliders.push({ x0: gx - 4.0, x1: gx - 3.2, z0: gz + 3.2, z1: gz + 4.0, h: 4.4 });
      colliders.push({ x0: gx + 3.2, x1: gx + 4.0, z0: gz + 3.2, z1: gz + 4.0, h: 4.4 });
    }
    var hedges = [[-28, 30, 11, 2.6, 1.5], [28, -30, 11, 2.6, 1.5], [-58, 12, 1.5, 2.6, 12], [58, -12, 1.5, 2.6, 12], [-20, -48, 10, 2.6, 1.4], [20, 48, 10, 2.6, 1.4]];
    for (var hi = 0; hi < hedges.length; hi++) addLoopWall(hedges[hi][0], hedges[hi][1], hedges[hi][2], hedges[hi][3], hedges[hi][4], 0.08, 0.24, 0.12);
    addWalkableDeck(-32, 2.9, 20, 9.0, 0.4, 5.6, rCol[0], rCol[1], rCol[2]);
    addRamp(-23.0, 20, 9.0, 3.8, 0, 2.9, "w", rCol[0], rCol[1], rCol[2]);
  }

  function buildPlanetVossMap() {
    var wCol = [0.22, 0.24, 0.36], pCol = [0.16, 0.19, 0.30], rCol = [0.26, 0.32, 0.48];
    addExpandedBase([0.08, 0.07, 0.17], pCol, wCol, [0.22, 0.92, 1.0], [0.45, 0.85, 1.0], "spires");
    // POI 1: Central Alien Crater Monolith + Tilted Plasma Orbital Rings
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushPyramid(staticVerts, 0, 3.0, 0, 3.6, 7.6, 3.6, 0.14, 0.14, 0.24);
    pushSphere(staticVerts, 0, 11.8, 0, 1.45, 1.45, 1.45, 8, 12, 0.24, 0.96, 1.0);
    pushTiltedBox(staticVerts, 0, 11.8, 0, 5.2, 0.24, 5.2, 0.45, 0.42, 0.28, 0.86, 1.0);
    pushTiltedBox(staticVerts, 0, 11.8, 0, 4.6, 0.24, 4.6, -0.55, -0.38, 0.88, 0.32, 1.0);
    colliders.push({ x0: -1.8, x1: 1.8, z0: -1.8, z1: 1.8, h: 11.0 });
    // POI 2: Classic Red/White Rocket Ship (-48, -34) + Steel Lattice Launch Gantry Tower
    pushCylinder(staticVerts, -48, 1.1, -34, 6.4, 7.0, 0.8, 16, 0.16, 0.14, 0.24);
    pushCylinder(staticVerts, -48, 6.2, -34, 2.6, 3.1, 9.6, 14, 0.86, 0.88, 0.94);
    pushCylinder(staticVerts, -48, 8.6, -34, 2.75, 2.75, 1.2, 14, 0.92, 0.20, 0.24);
    pushCylinder(staticVerts, -48, 13.0, -34, 0.05, 2.6, 4.2, 14, 0.94, 0.20, 0.24);
    pushSphere(staticVerts, -48, 7.2, -31.1, 0.65, 0.65, 0.25, 6, 8, 0.24, 0.92, 1.0);
    pushTiltedBox(staticVerts, -51.2, 3.2, -34, 2.6, 3.6, 0.5, 0, 0.35, 0.92, 0.20, 0.24);
    pushTiltedBox(staticVerts, -44.8, 3.2, -34, 2.6, 3.6, 0.5, 0, -0.35, 0.92, 0.20, 0.24);
    // Steel launch gantry beside rocket
    addSolidBox(-54.2, 5.5, -34, 1.4, 11.0, 1.4, 0.42, 0.46, 0.54, false);
    pushBox(staticVerts, -51.4, 10.2, -34, 4.8, 0.45, 0.8, 0.44, 0.48, 0.56);
    colliders.push({ x0: -51.5, x1: -44.5, z0: -37.5, z1: -30.5, h: 12.0 });
    addWalkableDeck(-34, 2.9, -34, 7.0, 0.4, 8.0, rCol[0], rCol[1], rCol[2]);
    addRamp(-34, -25.5, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 3: Sci-Fi Research Biodome Outpost (46, 36) with internal stasis pods
    pushDome(staticVerts, 46, 3.4, 36, 9.0, 6.4, 9.0, 7, 14, 0.18, 0.58, 0.78);
    addOpenRoomBuilding(46, 36, 15, 15, 3.4, [0.22, 0.26, 0.36], [0.16, 0.34, 0.48], [0.22, 0.92, 1.0], false);
    pushCylinder(staticVerts, 50.8, 1.5, 40.8, 0.8, 0.8, 3.0, 10, 0.24, 0.94, 1.0);
    colliders.push({ x0: 49.9, x1: 51.7, z0: 39.9, z1: 41.7, h: 3.0 });
    addWalkableDeck(32, 2.9, 36, 6.4, 0.4, 8.4, rCol[0], rCol[1], rCol[2]);
    addRamp(32, 44.7, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 4: Deep-Space Radar Dish Outpost (48, -46) & Alien Crystal Clusters
    addSolidBox(48, 2.2, -46, 2.2, 4.4, 2.2, 0.26, 0.30, 0.40, false);
    pushDome(staticVerts, 48, 5.8, -46, 3.2, 1.8, 3.2, 6, 12, 0.72, 0.76, 0.84);
    pushCylinder(staticVerts, 48, 7.6, -46, 0.12, 0.24, 2.4, 8, 0.24, 0.95, 1.0);
    var crys = [[-44, 42, 1.6, 6.8], [-41, 45, 1.2, 4.6], [42, -38, 1.5, 6.2], [-58, 16, 1.4, 5.5], [58, -16, 1.4, 5.5]];
    for (var ci = 0; ci < crys.length; ci++) {
      var cr = crys[ci];
      var isMag = ci % 2 === 1;
      pushCylinder(staticVerts, cr[0], cr[3] * 0.5, cr[1], 0.08, cr[2], cr[3], 6, isMag ? 0.88 : 0.24, isMag ? 0.28 : 0.88, 1.0);
      colliders.push({ x0: cr[0] - cr[2], x1: cr[0] + cr[2], z0: cr[1] - cr[2], z1: cr[1] + cr[2], h: cr[3] });
    }
    var loops = [[-22, -52, 10, 2.6, 1.2], [22, 52, 10, 2.6, 1.2], [-22, 24, 9, 2.6, 1.2], [22, -24, 9, 2.6, 1.2]];
    for (var li = 0; li < loops.length; li++) addLoopWall(loops[li][0], loops[li][1], loops[li][2], loops[li][3], loops[li][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildAssassinMap() {
    var wCol = [0.24, 0.20, 0.16], pCol = [0.20, 0.22, 0.20], rCol = [0.34, 0.25, 0.15];
    addExpandedBase([0.08, 0.12, 0.09], pCol, wCol, [0.22, 0.92, 0.42], [0.55, 1.0, 0.65], "trees");
    // POI 1: Central 3-Tiered Edo Dojo Pagoda with Upturned Jade Eave Trims & Dragon Orb
    addCenterPlazaDeck(wCol, rCol, 3.0);
    addSolidBox(0, 5.8, 0, 4.4, 5.6, 4.4, 0.34, 0.14, 0.13, false);
    pushPyramid(staticVerts, 0, 7.2, 0, 8.6, 2.2, 8.6, 0.16, 0.18, 0.22);
    pushBox(staticVerts, 0, 7.2, 0, 9.0, 0.18, 9.0, 0.22, 0.84, 0.42);
    pushPyramid(staticVerts, 0, 9.6, 0, 6.4, 2.0, 6.4, 0.18, 0.20, 0.25);
    pushBox(staticVerts, 0, 9.6, 0, 6.8, 0.16, 6.8, 0.22, 0.84, 0.42);
    pushPyramid(staticVerts, 0, 11.8, 0, 4.4, 2.4, 4.4, 0.20, 0.24, 0.28);
    pushSphere(staticVerts, 0, 14.6, 0, 0.72, 0.72, 0.72, 6, 10, 0.24, 0.96, 0.48);
    // POI 2: Twin Scarlet Torii Gates (0, -38) & (0, 38) with Stone Plinths & Lanterns
    var toriiZ = [-38, 38];
    for (var ti = 0; ti < toriiZ.length; ti++) {
      var tz = toriiZ[ti];
      pushCylinder(staticVerts, -5.2, 0.45, tz, 0.75, 0.85, 0.9, 10, 0.22, 0.22, 0.26);
      pushCylinder(staticVerts, 5.2, 0.45, tz, 0.75, 0.85, 0.9, 10, 0.22, 0.22, 0.26);
      pushCylinder(staticVerts, -5.2, 4.0, tz, 0.55, 0.65, 7.6, 12, 0.82, 0.12, 0.12);
      pushCylinder(staticVerts, 5.2, 4.0, tz, 0.55, 0.65, 7.6, 12, 0.82, 0.12, 0.12);
      pushBox(staticVerts, 0, 7.7, tz, 14.2, 0.85, 1.15, 0.86, 0.12, 0.12);
      pushTiltedBox(staticVerts, -7.2, 8.05, tz, 2.4, 0.55, 1.15, 0, -0.25, 0.16, 0.15, 0.16);
      pushTiltedBox(staticVerts, 7.2, 8.05, tz, 2.4, 0.55, 1.15, 0, 0.25, 0.16, 0.15, 0.16);
      pushBox(staticVerts, 0, 6.2, tz, 11.8, 0.55, 0.7, 0.16, 0.14, 0.14);
      pushBox(staticVerts, -3.2, 5.4, tz, 0.46, 0.62, 0.46, 1.0, 0.86, 0.42);
      pushBox(staticVerts, 3.2, 5.4, tz, 0.46, 0.62, 0.46, 1.0, 0.86, 0.42);
      colliders.push({ x0: -5.9, x1: -4.5, z0: tz - 0.7, z1: tz + 0.7, h: 7.6 });
      colliders.push({ x0: 4.5, x1: 5.9, z0: tz - 0.7, z1: tz + 0.7, h: 7.6 });
    }
    // POI 3: Glowing Toxic Moat Channels & Raised Timber Bridges
    pushBox(staticVerts, -58, 0.04, 0, 4.2, 0.05, 138, 0.12, 0.82, 0.26);
    pushBox(staticVerts, 58, 0.04, 0, 4.2, 0.05, 138, 0.12, 0.82, 0.26);
    pushBox(staticVerts, -58, 0.16, 0, 5.4, 0.18, 4.2, 0.36, 0.22, 0.12);
    pushBox(staticVerts, 58, 0.16, 0, 5.4, 0.18, 4.2, 0.36, 0.22, 0.12);
    // POI 4: Dojo Training Hall (-44, -36), East Look Deck (44, 36), Dummies & Bamboo Groves
    addOpenRoomBuilding(-44, -36, 15, 14, 4.4, [0.32, 0.22, 0.15], [0.16, 0.18, 0.20], [0.22, 0.85, 0.38], true);
    addWalkableDeck(-32, 2.9, -36, 6.2, 0.4, 8.0, rCol[0], rCol[1], rCol[2]);
    addRamp(-32, -27.5, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    addWalkableDeck(44, 2.9, 36, 10.0, 0.4, 6.2, rCol[0], rCol[1], rCol[2]);
    addRamp(34.5, 36, 9.0, 3.8, 0, 2.9, "e", rCol[0], rCol[1], rCol[2]);
    var dummies = [[-40, 38], [-34, 44], [40, -38], [34, -44]];
    for (var di = 0; di < dummies.length; di++) {
      pushCylinder(staticVerts, dummies[di][0], 1.1, dummies[di][1], 0.45, 0.50, 2.2, 10, 0.58, 0.40, 0.20);
      pushBox(staticVerts, dummies[di][0], 1.6, dummies[di][1], 1.5, 0.24, 0.24, 0.48, 0.32, 0.16);
      pushSphere(staticVerts, dummies[di][0], 2.35, dummies[di][1], 0.48, 0.48, 0.48, 6, 10, 0.64, 0.46, 0.24);
      colliders.push({ x0: dummies[di][0] - 0.6, x1: dummies[di][0] + 0.6, z0: dummies[di][1] - 0.6, z1: dummies[di][1] + 0.6, h: 2.8 });
    }
    var bamboos = [[-18, -14], [-19.5, -15.5], [18, 14], [19.5, 15.5], [-46, 20], [46, -20]];
    for (var bi = 0; bi < bamboos.length; bi++) {
      pushCylinder(staticVerts, bamboos[bi][0], 3.2, bamboos[bi][1], 0.24, 0.28, 6.4, 8, 0.22, 0.68, 0.24);
      colliders.push({ x0: bamboos[bi][0] - 0.35, x1: bamboos[bi][0] + 0.35, z0: bamboos[bi][1] - 0.35, z1: bamboos[bi][1] + 0.35, h: 6.4 });
    }
    var walls = [[-22, -52, 10, 2.6, 1.2], [22, 52, 10, 2.6, 1.2], [-22, 22, 9, 2.6, 1.2], [22, -22, 9, 2.6, 1.2]];
    for (var wi = 0; wi < walls.length; wi++) addLoopWall(walls[wi][0], walls[wi][1], walls[wi][2], walls[wi][3], walls[wi][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildPirateBayMap() {
    var wCol = [0.28, 0.19, 0.12], pCol = [0.26, 0.20, 0.14], rCol = [0.38, 0.26, 0.14];
    addExpandedBase([0.20, 0.16, 0.10], pCol, wCol, [0.95, 0.68, 0.18], [1.0, 0.80, 0.40], "spires");
    // Water bay coves along east & west edges
    pushBox(staticVerts, -68, 0.03, 0, 12.0, 0.05, 146, 0.05, 0.22, 0.40);
    pushBox(staticVerts, 68, 0.03, 0, 12.0, 0.05, 146, 0.05, 0.22, 0.40);
    // POI 1: Beached Pirate Galleon (-32, -22) with gunwale rails, protruding cannons, bowsprit & crow's nests
    addWalkableDeck(-32, 3.0, -22, 14.0, 0.4, 22.0, 0.34, 0.21, 0.12);
    addRamp(-20.5, -22, 9.0, 4.2, 0, 3.0, "w", rCol[0], rCol[1], rCol[2]);
    addRamp(-32, -6.5, 4.2, 9.0, 0, 3.0, "n", rCol[0], rCol[1], rCol[2]);
    pushTiltedBox(staticVerts, -32, 3.8, -37.2, 3.8, 1.4, 10.4, 0, 0, 0.34, 0.22, 0.12);
    pushBox(staticVerts, -32, 3.6, -12.0, 13.6, 1.2, 1.0, 0.26, 0.15, 0.09);
    // Protruding black broadside cannons along port & starboard
    for (var cz = -28; cz <= -16; cz += 6) {
      pushCylinder(staticVerts, -39.4, 2.2, cz, 0.32, 0.40, 1.4, 8, 0.12, 0.12, 0.15);
      pushCylinder(staticVerts, -24.6, 2.2, cz, 0.32, 0.40, 1.4, 8, 0.12, 0.12, 0.15);
    }
    pushCylinder(staticVerts, -32, 9.5, -26, 0.45, 0.58, 13.0, 10, 0.26, 0.16, 0.10);
    pushCylinder(staticVerts, -32, 9.5, -16, 0.45, 0.58, 13.0, 10, 0.26, 0.16, 0.10);
    pushBox(staticVerts, -32, 13.8, -26, 2.6, 0.5, 2.6, 0.30, 0.19, 0.11);
    pushBox(staticVerts, -32, 13.8, -16, 2.6, 0.5, 2.6, 0.30, 0.19, 0.11);
    pushBox(staticVerts, -32, 10.5, -25.4, 8.8, 5.2, 0.3, 0.92, 0.89, 0.82);
    pushBox(staticVerts, -32, 10.5, -15.4, 7.8, 4.6, 0.3, 0.92, 0.89, 0.82);
    pushBox(staticVerts, -32, 16.5, -26, 2.2, 1.3, 0.2, 0.08, 0.08, 0.10);
    colliders.push({ x0: -32.7, x1: -31.3, z0: -26.7, z1: -25.3, h: 15.0 });
    colliders.push({ x0: -32.7, x1: -31.3, z0: -16.7, z1: -15.3, h: 15.0 });
    // POI 2: Striped Coastal Lighthouse (50, -44)
    pushCylinder(staticVerts, 50, 2.0, -44, 3.6, 4.2, 4.0, 14, 0.92, 0.92, 0.94);
    pushCylinder(staticVerts, 50, 6.0, -44, 3.0, 3.6, 4.0, 14, 0.88, 0.16, 0.16);
    pushCylinder(staticVerts, 50, 10.0, -44, 2.5, 3.0, 4.0, 14, 0.92, 0.92, 0.94);
    pushCylinder(staticVerts, 50, 12.1, -44, 3.1, 3.1, 0.32, 14, 0.20, 0.22, 0.26);
    pushCylinder(staticVerts, 50, 13.3, -44, 2.2, 2.2, 2.4, 14, 1.0, 0.88, 0.36);
    pushDome(staticVerts, 50, 14.5, -44, 2.6, 2.2, 2.6, 6, 12, 0.82, 0.14, 0.14);
    colliders.push({ x0: 45.8, x1: 54.2, z0: -48.2, z1: -39.8, h: 16.0 });
    // POI 3: Dockyard Wharf (42, 34), Crane & Gold Treasure Chests
    addWalkableDeck(42, 2.8, 34, 11.0, 0.4, 7.0, rCol[0], rCol[1], rCol[2]);
    addRamp(32.0, 34, 9.0, 3.8, 0, 2.8, "e", rCol[0], rCol[1], rCol[2]);
    pushBox(staticVerts, 46, 5.8, 36.2, 0.55, 6.0, 0.55, 0.34, 0.22, 0.12);
    pushBox(staticVerts, 43.2, 8.6, 36.2, 6.2, 0.45, 0.55, 0.34, 0.22, 0.12);
    // Central Treasure Cove Deck + Treasure Chest
    addCenterPlazaDeck(wCol, rCol, 2.8);
    addSolidBox(0, 3.4, 0, 2.2, 1.2, 1.5, 0.32, 0.18, 0.10, false);
    pushBox(staticVerts, 0, 4.05, 0, 2.3, 0.24, 1.6, 0.96, 0.78, 0.18);
    // Coastal Palm Trees along shorelines
    addPalmTree(-56, -24, 1.1);
    addPalmTree(-56, 34, 1.1);
    addPalmTree(56, -18, 1.1);
    addPalmTree(56, 44, 1.1);
    var barrels = [[-44, 38], [-42, 39], [-45, 40], [38, -24], [40, -23], [22, 24], [-22, 24]];
    for (var bi = 0; bi < barrels.length; bi++) {
      pushCylinder(staticVerts, barrels[bi][0], 0.75, barrels[bi][1], 0.58, 0.64, 1.5, 10, 0.38, 0.22, 0.12);
      colliders.push({ x0: barrels[bi][0] - 0.68, x1: barrels[bi][0] + 0.68, z0: barrels[bi][1] - 0.68, z1: barrels[bi][1] + 0.68, h: 1.5 });
    }
    var walls = [[-44, 46, 10, 2.6, 1.2], [22, 52, 10, 2.6, 1.2], [22, -56, 9, 2.6, 1.2], [-18, 56, 8, 2.6, 1.2]];
    for (var wi = 0; wi < walls.length; wi++) addLoopWall(walls[wi][0], walls[wi][1], walls[wi][2], walls[wi][3], walls[wi][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildUndergroundMap() {
    var wCol = [0.22, 0.24, 0.30], pCol = [0.16, 0.18, 0.24], rCol = [0.28, 0.30, 0.36];
    addExpandedBase([0.07, 0.08, 0.12], pCol, wCol, [0.85, 0.38, 0.18], [0.75, 0.85, 1.0], "spires");
    // POI 1: Central Trench Command Watchtower + Timber Mine-Shaft Overhead Arches
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushCylinder(staticVerts, 0, 5.2, 0, 1.2, 1.6, 4.4, 12, 0.22, 0.24, 0.30);
    pushDome(staticVerts, 0, 7.4, 0, 2.4, 1.8, 2.4, 6, 12, 0.30, 0.34, 0.40);
    pushSphere(staticVerts, 0, 6.2, 1.7, 0.36, 0.36, 0.36, 5, 8, 1.0, 0.72, 0.26);
    pushSphere(staticVerts, 0, 6.2, -1.7, 0.36, 0.36, 0.36, 5, 8, 1.0, 0.72, 0.26);
    colliders.push({ x0: -1.6, x1: 1.6, z0: -1.6, z1: 1.6, h: 8.5 });
    var archZ = [-38, 38];
    for (var ai = 0; ai < archZ.length; ai++) {
      addSolidBox(-4.8, 2.6, archZ[ai], 1.1, 5.2, 1.1, 0.30, 0.20, 0.12, false);
      addSolidBox(4.8, 2.6, archZ[ai], 1.1, 5.2, 1.1, 0.30, 0.20, 0.12, false);
      pushBox(staticVerts, 0, 5.4, archZ[ai], 10.8, 0.9, 1.2, 0.32, 0.21, 0.13);
    }
    // POI 2: Blue Team Bunker Fort (-48, -36) with Sandbag Parapet & Flag
    addWalkableDeck(-48, 3.0, -36, 12.0, 0.4, 12.0, 0.18, 0.28, 0.46);
    addRamp(-37.5, -36, 9.0, 4.0, 0, 3.0, "w", 0.22, 0.34, 0.56);
    pushBox(staticVerts, -48, 3.45, -41.6, 11.6, 0.9, 0.8, 0.42, 0.38, 0.30);
    pushBox(staticVerts, -53.6, 3.45, -36, 0.8, 0.9, 11.6, 0.42, 0.38, 0.30);
    pushCylinder(staticVerts, -48, 6.2, -36, 0.20, 0.25, 6.4, 8, 0.72, 0.74, 0.78);
    pushBox(staticVerts, -46.4, 8.4, -36, 3.0, 1.6, 0.2, 0.16, 0.45, 0.96);
    // POI 3: Red Team Bunker Fort (48, 36) with Sandbag Parapet & Flag
    addWalkableDeck(48, 3.0, 36, 12.0, 0.4, 12.0, 0.46, 0.18, 0.20);
    addRamp(37.5, 36, 9.0, 4.0, 0, 3.0, "e", 0.56, 0.22, 0.24);
    pushBox(staticVerts, 48, 3.45, 41.6, 11.6, 0.9, 0.8, 0.42, 0.38, 0.30);
    pushBox(staticVerts, 53.6, 3.45, 36, 0.8, 0.9, 11.6, 0.42, 0.38, 0.30);
    pushCylinder(staticVerts, 48, 6.2, 36, 0.20, 0.25, 6.4, 8, 0.72, 0.74, 0.78);
    pushBox(staticVerts, 46.4, 8.4, 36, 3.0, 1.6, 0.2, 0.96, 0.18, 0.18);
    // POI 4: Cavern Stalagmite Pillars, Glowing Subterranean Crystals & Trench Maze Walls
    var stals = [[-44, 42, 2.2, 8.5], [44, -42, 2.2, 8.5], [-26, 30, 1.8, 7.0], [26, -30, 1.8, 7.0], [-58, 22, 2.0, 8.0], [58, -22, 2.0, 8.0]];
    for (var si = 0; si < stals.length; si++) {
      var st = stals[si];
      pushCylinder(staticVerts, st[0], st[3] * 0.5, st[1], 0.25, st[2], st[3], 10, 0.20, 0.22, 0.28);
      pushCylinder(staticVerts, st[0] + st[2] * 0.65, 1.4, st[1], 0.08, 0.55, 2.8, 6, 0.22, 0.82, 1.0);
      colliders.push({ x0: st[0] - st[2], x1: st[0] + st[2], z0: st[1] - st[2], z1: st[1] + st[2], h: st[3] });
    }
    var trenches = [[-22, -52, 12, 2.4, 1.2], [22, 52, 12, 2.4, 1.2], [-22, 16, 10, 2.4, 1.2], [22, -16, 10, 2.4, 1.2], [-44, 12, 1.2, 2.4, 10], [44, -12, 1.2, 2.4, 10]];
    for (var ti = 0; ti < trenches.length; ti++) addLoopWall(trenches[ti][0], trenches[ti][1], trenches[ti][2], trenches[ti][3], trenches[ti][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildRobloxHqMap() {
    var wCol = [0.24, 0.26, 0.34], pCol = [0.22, 0.24, 0.30], rCol = [0.20, 0.32, 0.45];
    addExpandedBase([0.10, 0.12, 0.16], pCol, wCol, [0.95, 0.20, 0.24], [0.85, 0.95, 1.0], "walls");
    // POI 1: Iconic Slanted Red Roblox Monument atop Corporate Granite Atrium
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushCylinder(staticVerts, 0, 4.0, 0, 2.3, 2.7, 2.0, 14, 0.16, 0.18, 0.22);
    pushTiltedBox(staticVerts, 0, 8.2, 0, 5.2, 1.3, 1.1, 0, 0.34, 0.94, 0.14, 0.16);
    pushTiltedBox(staticVerts, 0, 5.2, 0, 5.2, 1.3, 1.1, 0, 0.34, 0.94, 0.14, 0.16);
    pushTiltedBox(staticVerts, -1.9, 6.7, 0, 1.3, 4.2, 1.1, 0, 0.34, 0.94, 0.14, 0.16);
    pushTiltedBox(staticVerts, 1.9, 6.7, 0, 1.3, 4.2, 1.1, 0, 0.34, 0.94, 0.14, 0.16);
    colliders.push({ x0: -2.4, x1: 2.4, z0: -2.4, z1: 2.4, h: 10.0 });
    // Glossy corporate courtyard planters around plaza corners
    var plPts = [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6]];
    for (var pli = 0; pli < plPts.length; pli++) {
      pushBox(staticVerts, plPts[pli][0], 3.35, plPts[pli][1], 1.6, 0.7, 1.6, 0.84, 0.86, 0.90);
      pushBox(staticVerts, plPts[pli][0], 3.9, plPts[pli][1], 1.1, 0.55, 1.1, 0.12, 0.52, 0.20);
    }
    // POI 2: Server Farm Wing (-48, -34) with glowing cyan server racks
    addOpenRoomBuilding(-48, -34, 16, 15, 4.6, [0.18, 0.22, 0.30], [0.14, 0.16, 0.22], [0.22, 0.78, 1.0], false);
    addSolidBox(-53.4, 1.6, -39.2, 1.8, 3.2, 1.6, 0.12, 0.14, 0.20, false);
    pushBox(staticVerts, -52.45, 1.7, -39.2, 0.14, 2.4, 1.2, 0.22, 0.86, 1.0);
    addSolidBox(-53.4, 1.6, -28.8, 1.8, 3.2, 1.6, 0.12, 0.14, 0.20, false);
    pushBox(staticVerts, -52.45, 1.7, -28.8, 0.14, 2.4, 1.2, 0.22, 0.86, 1.0);
    addWalkableDeck(-34, 2.9, -34, 6.2, 0.4, 8.2, rCol[0], rCol[1], rCol[2]);
    addRamp(-34, -25.4, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 3: Executive Glass Conference Wing (48, 34) + Circular Boardroom Table
    addOpenRoomBuilding(48, 34, 16, 14, 4.6, [0.24, 0.28, 0.36], [0.16, 0.18, 0.24], [0.95, 0.20, 0.24], false);
    pushBox(staticVerts, 48, 2.6, 26.5, 9.0, 1.6, 0.22, 0.24, 0.78, 0.96);
    pushCylinder(staticVerts, 48, 0.6, 34, 2.2, 2.2, 1.2, 14, 0.34, 0.38, 0.44);
    colliders.push({ x0: 45.8, x1: 50.2, z0: 31.8, z1: 36.2, h: 1.5 });
    // POI 4: Circular Rooftop Helipad (-44, 44) + Parked Bloxy Helicopter
    addWalkableDeck(-44, 2.8, 44, 12.0, 0.4, 12.0, 0.24, 0.26, 0.30);
    addRamp(-33.5, 44, 9.0, 3.8, 0, 2.8, "w", rCol[0], rCol[1], rCol[2]);
    pushCylinder(staticVerts, -44, 2.86, 44, 5.2, 5.2, 0.12, 16, 0.92, 0.78, 0.18);
    pushCylinder(staticVerts, -44, 2.90, 44, 4.4, 4.4, 0.12, 16, 0.20, 0.22, 0.26);
    pushBox(staticVerts, -45.4, 2.96, 44, 0.7, 0.1, 4.0, 0.95, 0.85, 0.22);
    pushBox(staticVerts, -42.6, 2.96, 44, 0.7, 0.1, 4.0, 0.95, 0.85, 0.22);
    pushBox(staticVerts, -44, 2.96, 44, 2.8, 0.1, 0.7, 0.95, 0.85, 0.22);
    // Parked Bloxy Helicopter on west side of helipad (east lane clear for ramp!)
    pushBox(staticVerts, -46.8, 3.12, 43.0, 3.0, 0.16, 0.22, 0.42, 0.46, 0.52);
    pushBox(staticVerts, -46.8, 3.12, 45.0, 3.0, 0.16, 0.22, 0.42, 0.46, 0.52);
    pushBox(staticVerts, -46.8, 4.15, 44.0, 3.6, 1.65, 2.0, 0.88, 0.16, 0.18);
    pushBox(staticVerts, -44.9, 4.25, 44.0, 0.6, 1.15, 1.7, 0.24, 0.80, 0.96);
    pushBox(staticVerts, -49.4, 4.35, 44.0, 2.4, 0.55, 0.48, 0.92, 0.92, 0.94);
    pushBox(staticVerts, -46.8, 5.25, 44.0, 6.2, 0.14, 0.34, 0.16, 0.18, 0.22);
    pushBox(staticVerts, -46.8, 5.25, 44.0, 0.34, 0.14, 6.2, 0.16, 0.18, 0.22);
    colliders.push({ x0: -49.0, x1: -44.6, z0: 42.4, z1: 45.6, h: 5.5 });
    // POI 5: Corporate Lobby Fountain (44, -44)
    pushCylinder(staticVerts, 44, 0.5, -44, 4.8, 5.0, 1.0, 16, 0.34, 0.38, 0.46);
    pushCylinder(staticVerts, 44, 0.92, -44, 4.0, 4.0, 0.2, 16, 0.22, 0.78, 0.98);
    pushSphere(staticVerts, 44, 2.8, -44, 1.1, 1.1, 1.1, 8, 12, 0.92, 0.22, 0.24);
    colliders.push({ x0: 39.2, x1: 48.8, z0: -48.8, z1: -39.2, h: 2.0 });
    var walls = [[-22, -52, 10, 2.8, 1.2], [22, 52, 10, 2.8, 1.2], [-58, 14, 1.2, 2.8, 10], [58, -14, 1.2, 2.8, 10]];
    for (var wi = 0; wi < walls.length; wi++) addLoopWall(walls[wi][0], walls[wi][1], walls[wi][2], walls[wi][3], walls[wi][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildTempestMap() {
    var wCol = [0.18, 0.18, 0.30], pCol = [0.16, 0.15, 0.26], rCol = [0.22, 0.24, 0.38];
    addExpandedBase([0.08, 0.07, 0.14], pCol, wCol, [0.35, 0.85, 1.0], [0.52, 0.88, 1.0], "spires");
    // POI 1: Storm-Struck Obsidian Ritual Altar + Orbiting Rune Rings
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushPyramid(staticVerts, 0, 3.0, 0, 3.6, 4.4, 3.6, 0.14, 0.16, 0.24);
    pushSphere(staticVerts, 0, 8.6, 0, 1.38, 1.38, 1.38, 8, 12, 0.32, 0.90, 1.0);
    pushTiltedBox(staticVerts, 0, 8.6, 0, 4.6, 0.22, 4.6, 0.5, 0.4, 0.35, 0.85, 1.0);
    pushTiltedBox(staticVerts, 0, 8.6, 0, 4.2, 0.22, 4.2, -0.5, -0.4, 0.65, 0.38, 1.0);
    colliders.push({ x0: -1.8, x1: 1.8, z0: -1.8, z1: 1.8, h: 9.0 });
    // POI 2: Ring of 8 Cylindrical Storm Rune Pylons at r=26 with Rune Strips & Stone Lintels
    var pPos = [];
    for (var pi = 0; pi < 8; pi++) {
      var pa = (pi / 8) * Math.PI * 2 + 0.39;
      var px = Math.cos(pa) * 26, pz = Math.sin(pa) * 26;
      pPos.push([px, pz]);
      pushCylinder(staticVerts, px, 3.2, pz, 0.95, 1.25, 6.4, 10, 0.20, 0.22, 0.34);
      pushBox(staticVerts, px, 3.2, pz, 0.36, 4.8, 2.25, 0.28, 0.86, 1.0);
      pushSphere(staticVerts, px, 7.1, pz, 0.72, 0.72, 0.72, 6, 10, 0.36, 0.86, 1.0);
      colliders.push({ x0: px - 1.3, x1: px + 1.3, z0: pz - 1.3, z1: pz + 1.3, h: 7.0 });
    }
    for (var ai = 0; ai < 8; ai += 2) {
      var pA = pPos[ai], pB = pPos[(ai + 1) % 8];
      var mx = (pA[0] + pB[0]) * 0.5, mz = (pA[1] + pB[1]) * 0.5;
      var span = Math.hypot(pB[0] - pA[0], pB[1] - pA[1]);
      var ang = Math.atan2(-(pB[1] - pA[1]), pB[0] - pA[0]);
      pushTiltedBox(staticVerts, mx, 6.2, mz, span, 0.75, 0.9, ang, 0, 0.18, 0.19, 0.30);
    }
    // POI 3: Ruined Temple Arch Wings (-48, -34) & (48, 34)
    addOpenRoomBuilding(-48, -34, 16, 14, 4.6, [0.22, 0.22, 0.34], [0.16, 0.18, 0.28], [0.32, 0.82, 1.0], true);
    addWalkableDeck(-34, 2.9, -34, 6.4, 0.4, 8.4, rCol[0], rCol[1], rCol[2]);
    addRamp(-34, -25.3, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    addOpenRoomBuilding(48, 34, 16, 14, 4.6, [0.22, 0.22, 0.34], [0.16, 0.18, 0.28], [0.32, 0.82, 1.0], true);
    addWalkableDeck(34, 2.9, 34, 6.4, 0.4, 8.4, rCol[0], rCol[1], rCol[2]);
    addRamp(34, 25.3, 3.8, 9.0, 0, 2.9, "s", rCol[0], rCol[1], rCol[2]);
    // POI 4: Obsidian Monoliths & Cover Walls
    var mons = [[-44, 42], [44, -42]];
    for (var mi = 0; mi < mons.length; mi++) {
      pushPyramid(staticVerts, mons[mi][0], 0, mons[mi][1], 5.6, 10.5, 5.6, 0.16, 0.16, 0.26);
      pushPyramid(staticVerts, mons[mi][0] + 2.8, 0, mons[mi][1] - 2.4, 2.8, 6.2, 2.8, 0.24, 0.78, 0.96);
      colliders.push({ x0: mons[mi][0] - 2.8, x1: mons[mi][0] + 2.8, z0: mons[mi][1] - 2.8, z1: mons[mi][1] + 2.8, h: 10.0 });
    }
    var walls = [[-22, -52, 10, 2.8, 1.2], [22, 52, 10, 2.8, 1.2], [-58, 16, 1.2, 2.8, 10], [58, -16, 1.2, 2.8, 10]];
    for (var wi = 0; wi < walls.length; wi++) addLoopWall(walls[wi][0], walls[wi][1], walls[wi][2], walls[wi][3], walls[wi][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildCarnivalMap() {
    var wCol = [0.64, 0.16, 0.18], pCol = [0.26, 0.12, 0.14], rCol = [0.78, 0.48, 0.14];
    addExpandedBase([0.12, 0.08, 0.09], pCol, wCol, [1.0, 0.82, 0.18], [1.0, 0.78, 0.28], "walls");
    // POI 1: Central Striped Carousel Stage with 4 Brass Poles & Painted Steeds
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushCylinder(staticVerts, 0, 6.2, 0, 0.65, 0.85, 6.4, 12, 0.96, 0.82, 0.22);
    pushCylinder(staticVerts, 0, 10.2, 0, 0.05, 6.8, 3.4, 16, 0.84, 0.14, 0.16);
    pushCylinder(staticVerts, 0, 8.6, 0, 6.8, 6.8, 0.35, 16, 0.96, 0.88, 0.72);
    pushSphere(staticVerts, 0, 12.2, 0, 0.75, 0.75, 0.75, 6, 10, 1.0, 0.88, 0.25);
    for (var cs = 0; cs < 4; cs++) {
      var csa = (cs / 4) * Math.PI * 2 + 0.78;
      var sx = Math.cos(csa) * 4.1, sz = Math.sin(csa) * 4.1;
      pushCylinder(staticVerts, sx, 5.8, sz, 0.11, 0.11, 5.6, 8, 0.96, 0.82, 0.24);
      pushBox(staticVerts, sx, 4.1, sz, 0.7, 0.8, 1.2, cs % 2 === 0 ? 0.96 : 0.26, cs % 2 === 0 ? 0.34 : 0.80, cs % 2 === 0 ? 0.42 : 0.96);
    }
    colliders.push({ x0: -0.9, x1: 0.9, z0: -0.9, z1: 0.9, h: 10.0 });
    // POI 2: Giant Striped Big-Top Circus Tent (-46, -34) with Circus Ring & Overhead Trapeze
    for (var tp = 0; tp < 8; tp++) {
      var ta = (tp / 8) * Math.PI * 2 + 0.39;
      var tx = -46 + Math.cos(ta) * 10.0, tz = -34 + Math.sin(ta) * 10.0;
      var tc = tp % 2 === 0 ? [0.85, 0.16, 0.18] : [0.94, 0.90, 0.80];
      pushCylinder(staticVerts, tx, 2.8, tz, 0.38, 0.45, 5.6, 8, tc[0], tc[1], tc[2]);
      colliders.push({ x0: tx - 0.5, x1: tx + 0.5, z0: tz - 0.5, z1: tz + 0.5, h: 5.6 });
    }
    pushCylinder(staticVerts, -46, 0.12, -34, 6.2, 6.4, 0.24, 16, 0.96, 0.78, 0.22);
    pushBox(staticVerts, -46, 6.8, -34, 4.0, 0.16, 0.16, 0.92, 0.88, 0.78);
    pushCylinder(staticVerts, -46, 8.6, -34, 0.05, 11.4, 6.2, 16, 0.84, 0.16, 0.18);
    pushCylinder(staticVerts, -46, 5.6, -34, 11.2, 11.5, 0.6, 16, 0.95, 0.88, 0.78);
    pushSphere(staticVerts, -46, 12.1, -34, 0.85, 0.85, 0.85, 6, 10, 1.0, 0.85, 0.22);
    addWalkableDeck(-30, 2.8, -34, 6.2, 0.4, 8.0, rCol[0], rCol[1], rCol[2]);
    addRamp(-30, -25.5, 3.8, 9.0, 0, 2.8, "n", rCol[0], rCol[1], rCol[2]);
    // POI 3: Towering Circular Ferris Wheel (48, -42) with Rim Ring + Gondolas + Boarding Deck
    pushTiltedBox(staticVerts, 48, 7.0, -45.0, 1.0, 14.2, 1.0, 0, 0.32, 0.72, 0.75, 0.82);
    pushTiltedBox(staticVerts, 48, 7.0, -45.0, 1.0, 14.2, 1.0, 0, -0.32, 0.72, 0.75, 0.82);
    colliders.push({ x0: 44.5, x1: 51.5, z0: -46.2, z1: -43.8, h: 8.0 });
    for (var fw = 0; fw < 10; fw++) {
      var fa = (fw / 10) * Math.PI * 2;
      var fb = ((fw + 1) / 10) * Math.PI * 2;
      var fx = 48 + Math.cos(fa) * 8.4, fy = 12.2 + Math.sin(fa) * 8.4;
      var nx = 48 + Math.cos(fb) * 8.4, ny = 12.2 + Math.sin(fb) * 8.4;
      pushTiltedBox(staticVerts, (fx + nx) * 0.5, (fy + ny) * 0.5, -45.0, Math.hypot(nx - fx, ny - fy), 0.34, 0.36, 0, Math.atan2(ny - fy, nx - fx), 0.96, 0.86, 0.26);
      pushTiltedBox(staticVerts, 48 + Math.cos(fa) * 4.2, 12.2 + Math.sin(fa) * 4.2, -45.0, 8.4, 0.30, 0.30, 0, fa, 0.96, 0.82, 0.22);
      var gc = fw % 2 === 0 ? [0.95, 0.22, 0.26] : [0.22, 0.78, 1.0];
      pushCylinder(staticVerts, fx, fy, -45.0, 1.0, 0.8, 1.5, 10, gc[0], gc[1], gc[2]);
    }
    addWalkableDeck(48, 2.8, -28, 8.4, 0.4, 6.0, rCol[0], rCol[1], rCol[2]);
    addRamp(39.3, -28, 9.0, 3.8, 0, 2.8, "e", rCol[0], rCol[1], rCol[2]);
    // POI 4: Striped Prize Booths (46, 36) & Floating Balloon Clusters
    addOpenRoomBuilding(46, 36, 13, 12, 4.2, [0.85, 0.22, 0.24], [0.94, 0.88, 0.76], [1.0, 0.82, 0.18], true);
    pushBox(staticVerts, 46, 3.2, 29.4, 6.2, 0.35, 1.4, 0.96, 0.22, 0.24);
    var bSpots = [[-42, 40], [-36, 46], [-20, -48], [20, 48]];
    for (var bs = 0; bs < bSpots.length; bs++) {
      var bx = bSpots[bs][0], bz = bSpots[bs][1];
      pushCylinder(staticVerts, bx, 1.6, bz, 0.12, 0.16, 3.2, 8, 0.82, 0.82, 0.86);
      pushSphere(staticVerts, bx - 0.5, 3.6, bz, 0.65, 0.75, 0.65, 6, 10, 0.98, 0.22, 0.32);
      pushSphere(staticVerts, bx + 0.5, 3.9, bz, 0.65, 0.75, 0.65, 6, 10, 0.24, 0.78, 1.0);
      pushSphere(staticVerts, bx, 4.2, bz + 0.4, 0.65, 0.75, 0.65, 6, 10, 1.0, 0.86, 0.18);
      colliders.push({ x0: bx - 0.5, x1: bx + 0.5, z0: bz - 0.5, z1: bz + 0.5, h: 3.5 });
    }
    var walls = [[-24, 24, 10, 2.6, 1.2], [24, -24, 10, 2.6, 1.2], [-58, 14, 1.2, 2.6, 10], [58, -14, 1.2, 2.6, 10]];
    for (var wi = 0; wi < walls.length; wi++) addLoopWall(walls[wi][0], walls[wi][1], walls[wi][2], walls[wi][3], walls[wi][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildCakeFactoryMap() {
    var wCol = [0.30, 0.25, 0.32], pCol = [0.24, 0.20, 0.25], rCol = [0.40, 0.30, 0.38];
    addExpandedBase([0.14, 0.10, 0.12], pCol, wCol, [0.95, 0.42, 0.72], [1.0, 0.76, 0.88], "walls");
    // POI 1: Central Three-Tiered Celebration Cake Platform with Frosting Trim & Lit Candles
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushCylinder(staticVerts, 0, 3.9, 0, 3.6, 3.6, 1.8, 16, 0.96, 0.62, 0.78);
    pushCylinder(staticVerts, 0, 4.82, 0, 3.7, 3.7, 0.2, 16, 1.0, 0.94, 0.96);
    pushCylinder(staticVerts, 0, 5.5, 0, 2.6, 2.6, 1.4, 16, 0.96, 0.90, 0.82);
    pushCylinder(staticVerts, 0, 6.22, 0, 2.7, 2.7, 0.18, 16, 0.98, 0.48, 0.76);
    pushCylinder(staticVerts, 0, 6.8, 0, 1.6, 1.6, 1.2, 16, 0.42, 0.22, 0.16);
    pushSphere(staticVerts, 0, 8.0, 0, 0.75, 0.75, 0.75, 8, 12, 0.95, 0.12, 0.18);
    for (var k = 0; k < 6; k++) {
      var ka = (k / 6) * Math.PI * 2;
      pushCylinder(staticVerts, Math.cos(ka) * 1.15, 7.65, Math.sin(ka) * 1.15, 0.08, 0.08, 0.55, 8, 0.96, 0.84, 0.24);
      pushSphere(staticVerts, Math.cos(ka) * 1.15, 8.02, Math.sin(ka) * 1.15, 0.11, 0.16, 0.11, 4, 6, 1.0, 0.62, 0.14);
    }
    colliders.push({ x0: -3.6, x1: 3.6, z0: -3.6, z1: 3.6, h: 9.0 });
    // POI 2: Giant Strawberry Frosting Vat (-48, -34) + Inspection Catwalk + Overhead Pipe
    pushCylinder(staticVerts, -48, 4.2, -34, 5.4, 5.4, 8.4, 16, 0.56, 0.60, 0.66);
    pushDome(staticVerts, -48, 8.4, -34, 5.6, 3.2, 5.6, 7, 16, 0.98, 0.45, 0.72);
    pushBox(staticVerts, -36, 7.4, -34, 18.0, 0.65, 0.65, 0.96, 0.48, 0.74);
    colliders.push({ x0: -53.5, x1: -42.5, z0: -39.5, z1: -28.5, h: 9.0 });
    addWalkableDeck(-35, 2.9, -34, 6.4, 0.4, 8.4, rCol[0], rCol[1], rCol[2]);
    addRamp(-35, -25.3, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 3: Giant Mint Frosting Vat (48, 34) + Inspection Catwalk + Overhead Pipe
    pushCylinder(staticVerts, 48, 4.2, 34, 5.4, 5.4, 8.4, 16, 0.56, 0.60, 0.66);
    pushDome(staticVerts, 48, 8.4, 34, 5.6, 3.2, 5.6, 7, 16, 0.36, 0.92, 0.74);
    pushBox(staticVerts, 36, 7.4, 34, 18.0, 0.65, 0.65, 0.36, 0.92, 0.74);
    colliders.push({ x0: 42.5, x1: 53.5, z0: 28.5, z1: 39.5, h: 9.0 });
    addWalkableDeck(35, 2.9, 34, 6.4, 0.4, 8.4, rCol[0], rCol[1], rCol[2]);
    addRamp(35, 25.3, 3.8, 9.0, 0, 2.9, "s", rCol[0], rCol[1], rCol[2]);
    // POI 4: Industrial Bakery Ovens (-42, 42) & Conveyor Packing Lines (42, -42)
    addOpenRoomBuilding(-42, 42, 14, 12, 4.6, [0.34, 0.24, 0.28], [0.24, 0.18, 0.22], [1.0, 0.52, 0.22], false);
    pushBox(staticVerts, -46.8, 1.4, 42, 1.6, 2.4, 3.2, 1.0, 0.48, 0.16);
    pushCylinder(staticVerts, -42, 7.6, 42, 1.2, 1.4, 5.4, 12, 0.30, 0.30, 0.34);
    addSolidBox(42, 0.75, -42, 14.0, 1.5, 2.8, 0.26, 0.28, 0.34, false);
    pushCylinder(staticVerts, 37, 1.85, -42, 1.0, 1.0, 0.7, 12, 0.96, 0.85, 0.72);
    pushCylinder(staticVerts, 42, 1.85, -42, 1.0, 1.0, 0.7, 12, 0.96, 0.48, 0.74);
    pushCylinder(staticVerts, 47, 1.85, -42, 1.0, 1.0, 0.7, 12, 0.44, 0.24, 0.16);
    var walls = [[-22, -52, 10, 2.6, 1.2], [22, 52, 10, 2.6, 1.2], [-22, 22, 9, 2.6, 1.2], [22, -22, 9, 2.6, 1.2], [-58, 14, 1.2, 2.6, 10], [58, -14, 1.2, 2.6, 10]];
    for (var wi = 0; wi < walls.length; wi++) addLoopWall(walls[wi][0], walls[wi][1], walls[wi][2], walls[wi][3], walls[wi][4], wCol[0], wCol[1], wCol[2]);
  }

  function buildBloodfellMap() {
    var wCol = [0.24, 0.14, 0.18], pCol = [0.22, 0.14, 0.16], rCol = [0.36, 0.12, 0.16];
    addExpandedBase([0.09, 0.05, 0.07], pCol, wCol, [0.95, 0.14, 0.20], [1.0, 0.38, 0.32], "trees");
    // POI 1: Double Crimson Marble Terrace Plaza & Blood Ritual Altar
    addCenterPlazaDeck(wCol, rCol, 3.0);
    pushPyramid(staticVerts, 0, 3.0, 0, 3.4, 5.8, 3.4, 0.16, 0.08, 0.12);
    pushSphere(staticVerts, 0, 9.6, 0, 1.08, 1.08, 1.08, 8, 12, 0.96, 0.12, 0.18);
    var bPts = [[-5.6, -5.6], [5.6, -5.6], [-5.6, 5.6], [5.6, 5.6]];
    for (var bpi = 0; bpi < bPts.length; bpi++) {
      pushCylinder(staticVerts, bPts[bpi][0], 3.7, bPts[bpi][1], 0.45, 0.36, 1.4, 8, 0.18, 0.10, 0.12);
      pushSphere(staticVerts, bPts[bpi][0], 4.5, bPts[bpi][1], 0.34, 0.34, 0.34, 5, 8, 1.0, 0.28, 0.18);
    }
    colliders.push({ x0: -1.7, x1: 1.7, z0: -1.7, z1: 1.7, h: 9.0 });
    // POI 2: Crimson Gothic Vampire Manor Estate (-48, -34) + Turrets + Crimson Windows & Carpet
    addOpenRoomBuilding(-48, -34, 18, 16, 5.0, [0.26, 0.12, 0.16], [0.16, 0.08, 0.10], [0.68, 0.08, 0.12], true);
    pushBox(staticVerts, -48, 0.16, -34, 15.0, 0.06, 3.2, 0.68, 0.06, 0.10);
    pushBox(staticVerts, -57.4, 3.2, -34, 0.18, 2.6, 3.6, 0.92, 0.12, 0.18);
    pushCylinder(staticVerts, -57, 3.5, -42, 1.6, 1.8, 7.0, 10, 0.24, 0.12, 0.16);
    pushPyramid(staticVerts, -57, 7.0, -42, 3.8, 3.6, 3.8, 0.65, 0.08, 0.12);
    pushCylinder(staticVerts, -57, 3.5, -26, 1.6, 1.8, 7.0, 10, 0.24, 0.12, 0.16);
    pushPyramid(staticVerts, -57, 7.0, -26, 3.8, 3.6, 3.8, 0.65, 0.08, 0.12);
    addWalkableDeck(-33, 2.9, -34, 6.4, 0.4, 8.6, rCol[0], rCol[1], rCol[2]);
    addRamp(-33, -25.2, 3.8, 9.0, 0, 2.9, "n", rCol[0], rCol[1], rCol[2]);
    // POI 3: Circular Crimson Blood Fountain (46, -42)
    pushCylinder(staticVerts, 46, 0.5, -42, 5.2, 5.6, 1.0, 16, 0.28, 0.26, 0.30);
    pushCylinder(staticVerts, 46, 0.92, -42, 4.4, 4.4, 0.2, 16, 0.84, 0.06, 0.10);
    pushCylinder(staticVerts, 46, 2.2, -42, 0.7, 1.0, 3.2, 10, 0.26, 0.24, 0.28);
    pushSphere(staticVerts, 46, 4.2, -42, 0.98, 0.98, 0.98, 8, 12, 0.96, 0.10, 0.16);
    colliders.push({ x0: 40.6, x1: 51.4, z0: -47.4, z1: -36.6, h: 2.2 });
    // POI 4: Domed Vampire Crypt (48, 34) + Stone Sarcophagus + Cemetery Gates
    addOpenRoomBuilding(48, 34, 14, 14, 4.4, [0.26, 0.26, 0.30], [0.18, 0.18, 0.22], [0.46, 0.08, 0.12], false);
    pushDome(staticVerts, 48, 4.8, 34, 6.4, 3.8, 6.4, 6, 14, 0.44, 0.08, 0.12);
    addSolidBox(48, 0.55, 34, 1.8, 1.1, 3.4, 0.24, 0.24, 0.28, false);
    pushBox(staticVerts, 48, 1.18, 34, 1.4, 0.16, 2.8, 0.72, 0.08, 0.12);
    addWalkableDeck(34, 2.9, 34, 6.2, 0.4, 8.2, rCol[0], rCol[1], rCol[2]);
    addRamp(34, 25.4, 3.8, 9.0, 0, 2.9, "s", rCol[0], rCol[1], rCol[2]);
    addGrave(-52, 48, true);
    addGrave(-44, 52, false);
    addFenceRow(-56, 28, -38, 28, 5, 0.14, 0.14, 0.18);
    // POI 5: Hedge Labyrinth
    var hedges = [[-44, 42, 11, 2.6, 1.4], [-38, 36, 1.4, 2.6, 11], [-22, -52, 10, 2.6, 1.4], [22, 52, 10, 2.6, 1.4], [-22, 24, 9, 2.6, 1.4], [22, -24, 9, 2.6, 1.4]];
    for (var hi = 0; hi < hedges.length; hi++) addLoopWall(hedges[hi][0], hedges[hi][1], hedges[hi][2], hedges[hi][3], hedges[hi][4], 0.08, 0.18, 0.10);
  }

  function loadMap(mapId) {
    activeMapId = mapId;
    activeMapDef = MAP_DEFS[mapId] || MAP_DEFS.camp;
    activeLimit = activeMapDef.limit || 62;
    var gateDist = activeLimit - 3;
    exitGates = [{ x: 0, z: -gateDist }, { x: 0, z: gateDist }];
    colliders = [];
    ramps = [];
    platforms = [];
    staticVerts = [];
    streetLamps = [];
    if (staticMesh && staticMesh.buf) gl.deleteBuffer(staticMesh.buf);

    if (activeMapId === "yorick") buildYorickMap();
    else if (activeMapId === "glass") buildGlassMap();
    else if (activeMapId === "camp") buildCampMap();
    else if (activeMapId === "brandonworks") buildBrandonworksMap();
    else if (activeMapId === "horrorhotel") buildHorrorHotelMap();
    else if (activeMapId === "planetvoss") buildPlanetVossMap();
    else if (activeMapId === "assassin") buildAssassinMap();
    else if (activeMapId === "piratebay") buildPirateBayMap();
    else if (activeMapId === "underground") buildUndergroundMap();
    else if (activeMapId === "robloxhq") buildRobloxHqMap();
    else if (activeMapId === "tempest") buildTempestMap();
    else if (activeMapId === "carnival") buildCarnivalMap();
    else if (activeMapId === "cakefactory") buildCakeFactoryMap();
    else buildBloodfellMap();

    builderWalls = [];
    builderTurrets = [];
    wallNavBlocked.fill(0);
    staticMesh = createBufferMesh(staticVerts);
    generators = [];
    for (var i = 0; i < activeMapDef.genSpots.length; i++) {
      generators.push({ x: activeMapDef.genSpots[i][0], z: activeMapDef.genSpots[i][1], progress: 0, done: false });
    }
    buildNavGrid(activeMapDef.playerSpawn[0], activeMapDef.playerSpawn[1]);
  }
  /* @FORSAKEN_SHARED_MAPS_END */

  loadMap("camp");

  /* @FORSAKEN_SHARED_ROSTER_START */
  // ---- Forsaken Killer & 11-Survivor Move Rosters ----
  var SURVIVOR_DEFS = [
    { id: "noob", name: "Noob", m1: "BLOXY COLA", m2: "SLATESKIN", maxHp: 100, desc: "Bloxy Cola [F]: Speed +35 stam. Slateskin [G]: 70% armor shell." },
    { id: "guest", name: "Guest4579", m1: "HEAVY PUNCH", m2: "CHARGE", maxHp: 120, desc: "120 HP. Heavy Punch [F] & Charge [G]: Stun killer 1–2.5s." },
    { id: "medic", name: "Eliot", m1: "PIZZA DROP", m2: "RUSH HOUR", maxHp: 100, desc: "Pizza Drop [F]: Floor heal (+35 HP). Rush Hour [G]: Speed dash." },
    { id: "builder", name: "Builderman", m1: "BUILD WALL", m2: "SENTRY TURRET", maxHp: 100, desc: "+40% repair. Build Wall [F]: 2-hit wall. Sentry Turret [G]: Slows killer (2 hits)." },
    { id: "shedletsky", name: "Shedletsky", m1: "LINKED SWORD", m2: "FRIED CHICKEN", maxHp: 100, desc: "Linked Sword [F]: 3s stun slash. Fried Chicken [G]: +35 HP feast." },
    { id: "twotime", name: "Two Time", m1: "RITUAL DAGGER", m2: "SHADOW STALK", maxHp: 90, desc: "Ritual Dagger [F]: 2.4s stun + Oblation Second Life. Stalk [G]: Deep stealth." },
    { id: "chance", name: "Chance", m1: "COIN FLIP", m2: "FLINTLOCK", maxHp: 105, desc: "Coin Flip [F]: Luck charges. Flintlock [G]: Long-range stun blast." },
    { id: "n7", name: "007n7", m1: "DEPLOY CLONE", m2: "c00lgui WARP", maxHp: 100, desc: "Deploy Clone [F]: Decoy + invisibility. c00lgui [G]: 3s wait before safe warp." },
    { id: "dusekkar", name: "Dusekkar", m1: "SPAWN SHIELD", m2: "PLASMA BEAM", maxHp: 100, desc: "Spawn Shield [F]: 4s arcane ward. Plasma Beam [G]: 42% killer slow." },
    { id: "taph", name: "Taph", m1: "TRIPWIRE", m2: "SUBSPACE MINE", maxHp: 100, desc: "Tripwire [F]: Slow trap. Subspace Mine [G]: Explosive stun-slow mine." },
    { id: "veeronica", name: "Veeronica", m1: "SK8 BOOST", m2: "SPRAY DASH", maxHp: 100, desc: "Sk8 Boost [F]: High-speed skate; bounce off walls to extend ride. Spray Dash [G]: Smoke sight-break." }
  ];
  var SURVIVOR_MOVES = {};
  var SURVIVOR_MAP = {};
  for (var sdI = 0; sdI < SURVIVOR_DEFS.length; sdI++) {
    var sd = SURVIVOR_DEFS[sdI];
    SURVIVOR_MOVES[sd.id] = { m1: sd.m1, m2: sd.m2 };
    SURVIVOR_MAP[sd.id] = sd;
  }

  var KILLERS = {
    slasher: {
      id: "slasher",
      name: "SLASHER",
      desc: "Behead cleave (Helpless), Gashing Wound 2-hit lunge, & Raging Pace boost.",
      move1Name: "BEHEAD",
      move2Name: "GASHING WOUND",
      move3Name: "RAGING PACE",
      body: [0.13, 0.16, 0.22],
      head: [0.92, 0.92, 0.94],
      trim: [0.10, 0.12, 0.16],
      aura: [1.9, 0.14, 0.14],
      visor: [1.0, 0.15, 0.15],
      weapon: [0.78, 0.80, 0.86],
      hudColor: "#ff2e2e",
      dmg: 30,
      sprintSpeed: 10.4,
      walkSpeed: 6.3,
      skillCd: 9.0,
      skill2Cd: 11.5,
      skill3Cd: 18.0
    },
    rascal: {
      id: "rascal",
      name: "c00lkidd",
      desc: "Corrupt Nature wall-phasing brick, Walkspeed Override, & Pizza Delivery clones.",
      move1Name: "CORRUPT NATURE",
      move2Name: "WALKSPEED OVERRIDE",
      move3Name: "PIZZA DELIVERY",
      body: [0.85, 0.10, 0.12],
      head: [0.92, 0.12, 0.15],
      trim: [0.10, 0.08, 0.10],
      aura: [2.1, 0.22, 0.10],
      visor: [1.0, 0.85, 0.20],
      weapon: [1.0, 0.22, 0.12],
      hudColor: "#fb7185",
      dmg: 28,
      sprintSpeed: 10.6,
      walkSpeed: 6.7,
      skillCd: 7.5,
      skill2Cd: 11.0,
      skill3Cd: 19.0
    },
    corruptor: {
      id: "corruptor",
      name: "1x1x1x1",
      desc: "Entanglement reel-in, Mass Infection 3-wave fan, & Unstable Eye + Rotten.",
      move1Name: "ENTANGLEMENT",
      move2Name: "MASS INFECTION",
      move3Name: "UNSTABLE EYE",
      body: [0.06, 0.07, 0.09],
      head: [0.08, 0.10, 0.09],
      trim: [0.15, 0.88, 0.30],
      aura: [0.22, 1.9, 0.35],
      visor: [0.25, 1.0, 0.35],
      weapon: [0.20, 1.0, 0.35],
      hudColor: "#4ade80",
      dmg: 28,
      sprintSpeed: 10.3,
      walkSpeed: 6.7,
      skillCd: 8.5,
      skill2Cd: 12.0,
      skill3Cd: 18.5
    },
    johndoe: {
      id: "johndoe",
      name: "JOHN DOE",
      desc: "Corrupt Energy spike wall, Digital Footprint traps, & Error 404 radar.",
      move1Name: "CORRUPT ENERGY",
      move2Name: "DIGITAL FOOTPRINT",
      move3Name: "ERROR 404",
      body: [0.12, 0.11, 0.14],
      head: [0.95, 0.80, 0.25],
      trim: [0.16, 0.16, 0.20],
      aura: [1.85, 0.22, 0.16],
      visor: [1.0, 0.24, 0.18],
      weapon: [0.14, 0.08, 0.10],
      hudColor: "#facc15",
      dmg: 34,
      sprintSpeed: 10.3,
      walkSpeed: 6.5,
      skillCd: 9.5,
      skill2Cd: 11.0,
      skill3Cd: 16.0
    },
    noli: {
      id: "noli",
      name: "NOLI",
      desc: "Nova pull-orb, holdable 5s Void Rush (steerable), & Observant ambush warp.",
      move1Name: "NOVA",
      move2Name: "VOID RUSH",
      move3Name: "OBSERVANT",
      body: [0.14, 0.08, 0.22],
      head: [0.18, 0.12, 0.28],
      trim: [0.08, 0.05, 0.14],
      aura: [1.35, 0.25, 2.0],
      visor: [0.78, 0.32, 1.0],
      weapon: [0.72, 0.28, 1.0],
      hudColor: "#c084fc",
      dmg: 28,
      sprintSpeed: 10.7,
      walkSpeed: 6.6,
      skillCd: 8.5,
      skill2Cd: 10.5,
      skill3Cd: 17.5
    },
    guest666: {
      id: "guest666",
      name: "GUEST 666",
      desc: "Infernal Cry mark, holdable Demonic Pursuit pounce, & Blood Hunt frenzy.",
      move1Name: "INFERNAL CRY",
      move2Name: "DEMONIC PURSUIT",
      move3Name: "BLOOD HUNT",
      body: [0.07, 0.07, 0.09],
      head: [0.10, 0.10, 0.12],
      trim: [0.55, 0.08, 0.10],
      aura: [1.9, 0.12, 0.16],
      visor: [1.0, 0.14, 0.18],
      weapon: [0.85, 0.10, 0.14],
      hudColor: "#f87171",
      dmg: 32,
      sprintSpeed: 10.6,
      walkSpeed: 6.6,
      skillCd: 8.0,
      skill2Cd: 10.5,
      skill3Cd: 20.0
    },
    nosferatu: {
      id: "nosferatu",
      name: "NOSFERATU",
      desc: "Hunter's Feast homing bats, Ascension bat-flight dive, & Bloodhook grapple.",
      move1Name: "HUNTER'S FEAST",
      move2Name: "ASCENSION",
      move3Name: "BLOODHOOK",
      body: [0.14, 0.06, 0.10],
      head: [0.82, 0.80, 0.86],
      trim: [0.08, 0.05, 0.08],
      aura: [1.75, 0.15, 0.35],
      visor: [1.0, 0.18, 0.32],
      weapon: [0.86, 0.82, 0.88],
      hudColor: "#f43f5e",
      dmg: 30,
      sprintSpeed: 10.5,
      walkSpeed: 6.5,
      skillCd: 8.5,
      skill2Cd: 12.0,
      skill3Cd: 13.5
    }
  };
  var KILLER_ORDER = ["random", "slasher", "rascal", "corruptor", "johndoe", "noli", "guest666", "nosferatu"];
  /* @FORSAKEN_SHARED_ROSTER_END */

  // ---- Dynamic Entities & Game State ----
  var playAs = "survivor"; // "survivor" | "killer"
  var role = "noob";
  var pickedKiller = "random";
  var lastRandomMap = "";
  var randomMapBag = [];
  var lastRandomKiller = "";
  var randomKillerBag = [];
  var botCount = 0;
  var killerBotCount = 3;
  var activeKillerDef = KILLERS.slasher;
  var state = "MENU"; // MENU | PLAYING | ESCAPED | CAUGHT
  var gatesUnlocked = false;
  var fixedCount = 0;
  var runTime = 0;
  var escapes = parseInt(safeGet("forsaken3d_escapes") || "0", 10) || 0;
  var killerWins = parseInt(safeGet("forsaken3d_kwins") || "0", 10) || 0;
  var bestEscape = parseFloat(safeGet("forsaken3d_best") || "0") || 0;

  var projectiles = [];
  var survivorBolts = []; // Player / Sentry bolts targeting killer
  var particles3d = [];
  var slashArcs = [];
  var pizzas = [];
  var traps = []; // Taph tripwires & subspace mines
  var clones = []; // 007n7 holo decoys
  var smokeClouds = []; // Veeronica spray dash clouds
  var killerMinions = []; // c00lkidd Pizza Clones & 1x1x1x1 Rotten Zombies
  var killerHazards = []; // John Doe Spikes/Footprints, Nosferatu Cataclysm, Guest666 Blood Orbs
  var survivorBots = [];

  var player = {
    x: 0, y: 0, z: 12, vy: 0, rotY: 0,
    onGround: true,
    crouching: false,
    crouchToggle: false,
    hp: 100, maxHp: 100,
    stamina: 100,
    exhaustTimer: 0,
    hitBoost: 0,
    invuln: 0,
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
    slowTimer: 0,
    entangleStunTimer: 0,
    bleedTimer: 0,
    burnTimer: 0,
    helplessTimer: 0,
    hallucination: 0,
    revealTimer: 0,
    dotTick: 0,
    skillCd: 0,
    skill2Cd: 0,
    warpTimer: 0,
    pulseTimer: 0,
    chanceCharges: 0,
    weaknessStacks: 0,
    oblation: 0,
    secondLifeUsed: false,
    flashlight: true,
    walkPhase: 0,
    repairing: false
  };

  var killer = {
    x: -44, y: 0, z: -44, vy: 0, rotY: 0,
    onGround: true,
    stamina: 100,
    sprinting: false,
    exhaustTimer: 0,
    stunTimer: 0,
    stunImmunityTimer: 0,
    slowTimer: 0,
    lungeTimer: 0,
    lungeAng: 0,
    lungeDmg: 28,
    skillTimer: 4.5,
    skill2Timer: 7.0,
    skill3Timer: 9.0,
    pendingSkillNum: 1,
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
    ascensionTimer: 0,
    pursuitCharging: false,
    pursuitChargeElapsed: 0,
    pursuitChargeHeld: false,
    corruptSpikeRemaining: 0,
    corruptSpikeTimer: 0,
    corruptSpikeX: 0,
    corruptSpikeZ: 0,
    corruptSpikeAng: 0,
    chasing: false,
    chaseSeeing: false,
    lostSightTimer: 0,
    chaseTarget: null,
    turningTarget: null,
    wallTarget: null,
    turretTarget: null,
    lastSeenX: -44,
    lastSeenZ: -44,
    lastChaseAng: 0,
    wanderTarget: null,
    path: [],
    repathTimer: 0,
    stuckCheckTimer: 0,
    lastCheckX: -44,
    lastCheckZ: -44,
    walkPhase: 0,
    attackCd: 0,
    animState: "NONE",
    animTimer: 0,
    pendingSkillAng: 0
  };

  var camYaw = 0;
  var camPitch = 0.36;
  var targetYaw = 0;
  var targetPitch = 0.36;
  var camDist = 6.2;
  var camPos = [0, 3, 12];

  var keys = {};
  var dragging = false;
  var lastMouseX = 0;
  var lastMouseY = 0;
  var pointerLocked = false;
  var lockGraceEvents = 0;

  function updateMenuStats() {
    document.getElementById("stats-line").textContent =
      "ESCAPES: " + escapes + " · KILLS: " + killerWins + " · BEST: " + (bestEscape > 0 ? bestEscape.toFixed(1) + "s" : "--");
  }
  updateMenuStats();

  function syncSideUI() {
    var isKiller = playAs === "killer";
    var psBtn = document.getElementById("btn-play-survivor");
    var pkBtn = document.getElementById("btn-play-killer");
    psBtn.classList.toggle("selected", !isKiller);
    pkBtn.classList.toggle("k-selected", isKiller);
    document.getElementById("role-section-label").textContent = isKiller
      ? "GUARANTEED SURVIVOR BOT (OTHERS RANDOM)"
      : "CHOOSE SURVIVOR (11 ROSTER)";
    document.getElementById("killer-section-label").textContent = isKiller
      ? "CHOOSE YOUR KILLER (7 ROSTER)"
      : "CHOOSE KILLER OPPONENT (7 ROSTER)";
    var abBtnM = document.getElementById("btn-add-bot");
    if (isKiller) {
      abBtnM.textContent = "SURVIVOR BOTS: " + killerBotCount + " / 4";
      abBtnM.classList.add("has-bots");
    } else {
      abBtnM.textContent = "+ ADD BOTS: " + botCount + " / 3";
      if (botCount > 0) abBtnM.classList.add("has-bots");
      else abBtnM.classList.remove("has-bots");
    }
    document.getElementById("btn-swap-side").textContent = isKiller ? "SWAP: SURVIVOR" : "SWAP: KILLER";
    document.getElementById("controls-note").innerHTML = isKiller
      ? "<strong>WASD / Arrows</strong> move · <strong>Space</strong> jump · <strong>Click / E</strong> slash · <strong>Shift</strong> sprint · <strong>F / G / T</strong> moves · <strong>Drag / [V]</strong> look."
      : "<strong>WASD / Arrows</strong> move · <strong>Space</strong> jump · <strong>C</strong> crouch (stealth + duck high shots) · <strong>Shift</strong> sprint · <strong>Hold E</strong> repair · <strong>F / G</strong> skills · <strong>Drag / [V]</strong> look · <strong>L</strong> light.";
    document.getElementById("btn-crouch").textContent = isKiller ? "[E] SLASH" : "[C] CROUCH";
    document.getElementById("btn-ability3").style.display = isKiller ? "inline-flex" : "none";
    document.getElementById("t-ability3").style.display = isKiller ? "inline-flex" : "none";
    document.getElementById("t-crouch").textContent = isKiller ? "SLASH" : "CROUCH";
    document.getElementById("t-repair").textContent = isKiller ? "SLASH" : "REPAIR";
  }

  function drawFromBag(bag, allKeys, lastKey) {
    if (bag.length === 0) {
      for (var i = 0; i < allKeys.length; i++) bag.push(allKeys[i]);
      for (var s = bag.length - 1; s > 0; s--) {
        var r = Math.floor(Math.random() * (s + 1));
        var tmp = bag[s]; bag[s] = bag[r]; bag[r] = tmp;
      }
      if (bag.length > 1 && bag[bag.length - 1] === lastKey) {
        var swapIdx = Math.floor(Math.random() * (bag.length - 1));
        var t2 = bag[bag.length - 1]; bag[bag.length - 1] = bag[swapIdx]; bag[swapIdx] = t2;
      }
    }
    return bag.pop();
  }

  function spawnParticle3d(x, y, z, vx, vy, vz, color, size, life) {
    if (particles3d.length > 64) particles3d.shift();
    particles3d.push({ x: x, y: y, z: z, vx: vx, vy: vy, vz: vz, color: color, size: size || 0.2, life: life || 0.45 });
  }

  function spawnSlashArc(x, y, z, rotY, roll, color, scale) {
    slashArcs.push({ x: x, y: y, z: z, rotY: rotY, roll: roll, color: color, life: 0.28, maxLife: 0.28, scale: scale || 1.0 });
  }

  function resetMatch() {
    var mIds = MAP_ORDER.slice(1);
    var mKey = pickedMap === "random" ? drawFromBag(randomMapBag, mIds, lastRandomMap) : pickedMap;
    if (pickedMap === "random") lastRandomMap = mKey;
    loadMap(mKey);

    var kIds = KILLER_ORDER.slice(1);
    var kKey = pickedKiller === "random" ? drawFromBag(randomKillerBag, kIds, lastRandomKiller) : pickedKiller;
    if (pickedKiller === "random") lastRandomKiller = kKey;
    activeKillerDef = KILLERS[kKey] || KILLERS.slasher;

    projectiles = [];
    survivorBolts = [];
    particles3d = [];
    slashArcs = [];
    pizzas = [];
    traps = [];
    clones = [];
    smokeClouds = [];
    killerMinions = [];
    killerHazards = [];
    builderWalls = [];
    builderTurrets = [];
    wallNavBlocked.fill(0);
    survivorBots = [];
    fixedCount = 0;
    gatesUnlocked = false;
    runTime = 0;

    var rDef = SURVIVOR_MAP[role] || SURVIVOR_DEFS[0];
    player.x = activeMapDef.playerSpawn[0];
    player.z = activeMapDef.playerSpawn[1];
    player.y = getFloorY(player.x, player.z, 0);
    player.vy = 0;
    player.onGround = true;
    player.crouching = false;
    player.crouchToggle = false;
    player.rotY = Math.PI;
    player.maxHp = role === "chance" ? (85 + Math.floor(Math.random() * 36)) : rDef.maxHp;
    player.hp = player.maxHp;
    player.stamina = 100;
    player.exhaustTimer = 0;
    player.hitBoost = 0;
    player.invuln = 0;
    player.dashTimer = 0;
    player.slateskinTimer = 0;
    player.shieldTimer = 0;
    player.invisTimer = 0;
    player.stealthTimer = 0;
    player.sk8Timer = 0;
    player.sk8BounceCd = 0;
    player.sk8BounceTimer = 0;
    player.sk8BounceVx = 0;
    player.sk8BounceVz = 0;
    player.sk8BounceCount = 0;
    player.chargeTimer = 0;
    player.chargeAng = 0;
    player.slowTimer = 0;
    player.entangleStunTimer = 0;
    player.bleedTimer = 0;
    player.burnTimer = 0;
    player.helplessTimer = 0;
    player.hallucination = 0;
    player.revealTimer = 0;
    player.dotTick = 0;
    player.skillCd = 0;
    player.skill2Cd = 0;
    player.warpTimer = 0;
    player.pulseTimer = 0;
    player.chanceCharges = 0;
    player.weaknessStacks = 0;
    player.oblation = 0;
    player.secondLifeUsed = false;
    player.flashlight = true;
    player.walkPhase = 0;
    player.repairing = false;

    // Spawn AI Survivor Bots (up to 3 allies in Survivor mode, 1..4 opponents in Killer mode)
    var botPool = [];
    if (playAs === "killer") {
      botPool.push(role);
      var hunterIds = ["guest", "shedletsky", "twotime", "chance", "dusekkar", "taph"];
      var remHunters = [];
      var remOthers = [];
      for (var rIdxK = 0; rIdxK < SURVIVOR_DEFS.length; rIdxK++) {
        var sIdK = SURVIVOR_DEFS[rIdxK].id;
        if (sIdK === role) continue;
        if (hunterIds.indexOf(sIdK) !== -1) remHunters.push(sIdK);
        else remOthers.push(sIdK);
      }
      for (var shH = remHunters.length - 1; shH > 0; shH--) {
        var rjH = Math.floor(Math.random() * (shH + 1));
        var tmpRH = remHunters[shH]; remHunters[shH] = remHunters[rjH]; remHunters[rjH] = tmpRH;
      }
      for (var shO = remOthers.length - 1; shO > 0; shO--) {
        var rjO = Math.floor(Math.random() * (shO + 1));
        var tmpRO = remOthers[shO]; remOthers[shO] = remOthers[rjO]; remOthers[rjO] = tmpRO;
      }
      for (var ah = 0; ah < remHunters.length; ah++) botPool.push(remHunters[ah]);
      for (var ao = 0; ao < remOthers.length; ao++) botPool.push(remOthers[ao]);
    } else {
      for (var rIdx = 0; rIdx < SURVIVOR_DEFS.length; rIdx++) {
        if (SURVIVOR_DEFS[rIdx].id !== role) botPool.push(SURVIVOR_DEFS[rIdx].id);
      }
      for (var sh = botPool.length - 1; sh > 0; sh--) {
        var rj = Math.floor(Math.random() * (sh + 1));
        var tmpR = botPool[sh]; botPool[sh] = botPool[rj]; botPool[rj] = tmpR;
      }
    }
    var SENTINEL_IDS = ["guest", "shedletsky", "twotime", "chance"];
    var PURE_SURVIVOR_IDS = ["noob", "medic", "n7", "veeronica"];
    var targetBots = playAs === "killer" ? Math.max(1, killerBotCount) : botCount;
    var needGuaranteedSurvivor = (targetBots >= 2) || (playAs === "survivor" && targetBots === 1 && SENTINEL_IDS.indexOf(role) !== -1);
    if (needGuaranteedSurvivor && targetBots > 0) {
      var hasPureSurvivorBot = false;
      for (var chkB = 0; chkB < targetBots; chkB++) {
        if (PURE_SURVIVOR_IDS.indexOf(botPool[chkB % botPool.length]) !== -1) {
          hasPureSurvivorBot = true;
          break;
        }
      }
      if (!hasPureSurvivorBot) {
        var availPure = [];
        for (var psI = 0; psI < PURE_SURVIVOR_IDS.length; psI++) {
          if (PURE_SURVIVOR_IDS[psI] !== role) availPure.push(PURE_SURVIVOR_IDS[psI]);
        }
        var pickedPure = availPure[Math.floor(Math.random() * availPure.length)];
        var replaceIdx = playAs === "killer" ? Math.min(1, targetBots - 1) : 0;
        var existingPureIdx = botPool.indexOf(pickedPure);
        if (existingPureIdx !== -1) {
          var swapTmp = botPool[replaceIdx];
          botPool[replaceIdx] = botPool[existingPureIdx];
          botPool[existingPureIdx] = swapTmp;
        } else {
          botPool[replaceIdx] = pickedPure;
        }
      }
    }
    var offsets = [[-2.6, 1.8], [2.6, 1.8], [0, 3.6], [0, -2.2]];
    for (var bi = 0; bi < targetBots; bi++) {
      var br = botPool[bi % botPool.length];
      var bDef = SURVIVOR_MAP[br] || SURVIVOR_DEFS[0];
      var sp = resolveCircleCollisions(activeMapDef.playerSpawn[0] + offsets[bi % offsets.length][0], activeMapDef.playerSpawn[1] + offsets[bi % offsets.length][1], 0.55, 0);
      var bMaxHp = br === "chance" ? (85 + Math.floor(Math.random() * 36)) : bDef.maxHp;
      survivorBots.push({
        id: bi,
        role: br,
        x: sp.x, y: getFloorY(sp.x, sp.z, 0), z: sp.z, vy: 0,
        crouching: false,
        rotY: Math.PI,
        hp: bMaxHp,
        maxHp: bMaxHp,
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
        slowTimer: 0,
        entangleStunTimer: 0,
        bleedTimer: 0,
        burnTimer: 0,
        helplessTimer: 0,
        hallucination: 0,
        revealTimer: 0,
        dotTick: 0,
        oblation: 0,
        secondLifeUsed: false,
        skillCd: playAs === "killer" ? (4.0 + bi * 2.5) : (3.0 + bi * 2.0),
        skill2Cd: playAs === "killer" ? (6.0 + bi * 2.8) : (4.5 + bi * 2.5),
        walkPhase: 0,
        alive: true,
        escaped: false,
        path: [],
        repathTimer: 0,
        fleeTarget: null,
        stuckTimer: 0,
        lastX: sp.x,
        lastZ: sp.z
      });
    }

    killer.x = activeMapDef.killerSpawn[0];
    killer.z = activeMapDef.killerSpawn[1];
    killer.y = getFloorY(killer.x, killer.z, 0);
    killer.vy = 0;
    killer.onGround = true;
    killer.rotY = 0;
    killer.stamina = 100;
    killer.sprinting = false;
    killer.exhaustTimer = 0;
    killer.stunTimer = 0;
    killer.stunImmunityTimer = 0;
    killer.walkPhase = 0;
    killer.slowTimer = 0;
    killer.lungeTimer = 0;
    killer.lungeAng = 0;
    killer.lungeDmg = 28;
    killer.skillTimer = playAs === "killer" ? 0 : 4.5;
    killer.skill2Timer = playAs === "killer" ? 0 : 7.0;
    killer.skill3Timer = playAs === "killer" ? 0 : 9.0;
    killer.pendingSkillNum = 1;
    killer.activeMoveIdx = 0;
    killer.activeMoveFlash = 0;
    killer.rageTimer = 0;
    killer.unstoppableTimer = 0;
    killer.speedBoostTimer = 0;
    killer.bloodMeter = 0;
    killer.bloodHuntTimer = 0;
    killer.voidRushActive = false;
    killer.voidRushElapsed = 0;
    killer.voidRushMax = 5.0;
    killer.voidRushHeld = false;
    killer.ascensionTimer = 0;
    killer.pursuitCharging = false;
    killer.pursuitChargeElapsed = 0;
    killer.pursuitChargeHeld = false;
    killer.corruptSpikeRemaining = 0;
    killer.corruptSpikeTimer = 0;
    killer.chasing = false;
    killer.chaseSeeing = false;
    killer.lostSightTimer = 0;
    killer.chaseTarget = null;
    killer.turningTarget = null;
    killer.wallTarget = null;
    killer.turretTarget = null;
    killer.lastSeenX = killer.x;
    killer.lastSeenZ = killer.z;
    killer.lastChaseAng = 0;
    killer.wanderTarget = pickRandomWanderPoint(killer.x, killer.z);
    killer.wanderAge = 0;
    killer.path = [];
    killer.repathTimer = 0;
    killer.stuckCheckTimer = 0;
    killer.lastCheckX = killer.x;
    killer.lastCheckZ = killer.z;
    killer.attackCd = 0;
    killer.animState = "NONE";
    killer.animTimer = 0;

    if (playAs === "killer") {
      camYaw = Math.PI; camPitch = 0.36;
      targetYaw = Math.PI; targetPitch = 0.36;
    } else {
      camYaw = 0; camPitch = 0.36;
      targetYaw = 0; targetPitch = 0.36;
    }

    document.getElementById("hud-killer").textContent = activeKillerDef.name;
    document.getElementById("hud-killer").style.color = activeKillerDef.hudColor || "#ff2e2e";
    document.getElementById("hud-map").textContent = activeMapDef.name;
    document.getElementById("killer-m1-name").textContent = activeKillerDef.move1Name;
    document.getElementById("killer-m2-name").textContent = activeKillerDef.move2Name;
    document.getElementById("killer-m3-name").textContent = activeKillerDef.move3Name;
    document.getElementById("void-rush-gauge").classList.remove("visible");
    document.getElementById("hud-top").style.display = "flex";
    document.getElementById("hud-bars").style.display = "flex";
    document.getElementById("hud-actions").style.display = "flex";
    document.getElementById("hud-killer-moves").style.display = "flex";
    document.getElementById("menu-overlay").classList.add("hidden");
    syncSideUI();
    state = "PLAYING";
  }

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
      // Solid ramp sides & high backs (zero gap under ramps)
      for (var ri = 0; ri < ramps.length; ri++) {
        var rm = ramps[ri];
        var rcx = Math.max(rm.x0, Math.min(nx, rm.x1));
        var rcz = Math.max(rm.z0, Math.min(nz, rm.z1));
        var rdx = nx - rcx;
        var rdz = nz - rcz;
        var rDistSq = rdx * rdx + rdz * rdz;
        if (rDistSq < radius * radius) {
          var rSurfY = getRampHeightAt(rm, rcx, rcz);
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

  function placeBuilderWall(px, pz, rotY, py) {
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
      id: nextWallId++,
      x: wx, y: wy, z: wz,
      w: ww, d: wd, h: 1.65,
      x0: wx - ww / 2, x1: wx + ww / 2,
      z0: wz - wd / 2, z1: wz + wd / 2,
      hp: 2, maxHp: 2,
      hitFlash: 0
    };
    builderWalls.push(wObj);
    rebuildWallNavGrid();
    var pFix = resolveCircleCollisions(player.x, player.z, 0.55, player.y);
    player.x = pFix.x; player.z = pFix.z;
    var kFix = resolveCircleCollisions(killer.x, killer.z, 0.65, killer.y);
    killer.x = kFix.x; killer.z = kFix.z;
    for (var bi = 0; bi < survivorBots.length; bi++) {
      var bFix = resolveCircleCollisions(survivorBots[bi].x, survivorBots[bi].z, 0.55, survivorBots[bi].y);
      survivorBots[bi].x = bFix.x; survivorBots[bi].z = bFix.z;
    }
    for (var sp = 0; sp < 10; sp++) {
      spawnParticle3d(wx + (Math.random()-0.5)*ww, wy + 0.9, wz + (Math.random()-0.5)*wd, (Math.random()-0.5)*3, 2+Math.random()*2, (Math.random()-0.5)*3, [0.95, 0.72, 0.16], 0.18, 0.48);
    }
    SFX.genDone();
    return wObj;
  }

  function damageBuilderWall(wObj, amt) {
    if (!wObj) return;
    wObj.hp -= (amt || 1);
    wObj.hitFlash = 0.28;
    SFX.hit();
    for (var sp = 0; sp < 10; sp++) {
      spawnParticle3d(wObj.x + (Math.random()-0.5)*wObj.w, (wObj.y || 0) + 1.0, wObj.z + (Math.random()-0.5)*wObj.d, (Math.random()-0.5)*5, 2+Math.random()*3, (Math.random()-0.5)*5, [1.0, 0.68, 0.18], 0.20, 0.45);
    }
    if (wObj.hp <= 0) {
      for (var wi = builderWalls.length - 1; wi >= 0; wi--) {
        if (builderWalls[wi] === wObj) {
          builderWalls.splice(wi, 1);
          break;
        }
      }
      if (killer.wallTarget === wObj) killer.wallTarget = null;
      rebuildWallNavGrid();
      killer.path = [];
      killer.repathTimer = 0;
      for (var br = 0; br < 14; br++) {
        spawnParticle3d(wObj.x + (Math.random()-0.5)*wObj.w, (wObj.y || 0) + 0.8 + Math.random()*0.8, wObj.z + (Math.random()-0.5)*wObj.d, (Math.random()-0.5)*7, 3+Math.random()*3, (Math.random()-0.5)*7, [0.92, 0.48, 0.12], 0.24, 0.55);
      }
    }
  }

  function placeBuilderTurret(px, pz, rotY, py) {
    var dist = 2.0;
    var tLim = (activeLimit || 62) - 6;
    var tx = Math.max(-tLim, Math.min(tLim, px + Math.sin(rotY) * dist));
    var tz = Math.max(-tLim, Math.min(tLim, pz + Math.cos(rotY) * dist));
    var ty = getFloorY(tx, tz, py || 0);
    if (builderTurrets.length >= 2) builderTurrets.shift();
    var tObj = {
      id: nextWallId++,
      x: tx, y: ty, z: tz,
      rotY: rotY,
      radius: 14.5,
      fireCd: 0.35,
      hp: 2, maxHp: 2,
      hitFlash: 0,
      activeGlow: 0
    };
    builderTurrets.push(tObj);
    for (var sp = 0; sp < 10; sp++) {
      spawnParticle3d(tx + (Math.random()-0.5)*0.9, ty + 0.9, tz + (Math.random()-0.5)*0.9, (Math.random()-0.5)*3, 2+Math.random()*2, (Math.random()-0.5)*3, [0.25, 0.85, 1.0], 0.18, 0.48);
    }
    SFX.genDone();
    return tObj;
  }

  function damageBuilderTurret(tObj, amt) {
    if (!tObj) return;
    tObj.hp -= (amt || 1);
    tObj.hitFlash = 0.28;
    SFX.hit();
    for (var sp = 0; sp < 10; sp++) {
      spawnParticle3d(tObj.x, (tObj.y || 0) + 0.9, tObj.z, (Math.random()-0.5)*5, 2+Math.random()*3, (Math.random()-0.5)*5, [0.25, 0.85, 1.0], 0.18, 0.45);
    }
    if (tObj.hp <= 0) {
      for (var ti = builderTurrets.length - 1; ti >= 0; ti--) {
        if (builderTurrets[ti] === tObj) {
          builderTurrets.splice(ti, 1);
          break;
        }
      }
      if (killer.turretTarget === tObj) killer.turretTarget = null;
      for (var br = 0; br < 14; br++) {
        spawnParticle3d(tObj.x, (tObj.y || 0) + 0.8, tObj.z, (Math.random()-0.5)*7, 3+Math.random()*3, (Math.random()-0.5)*7, [1.0, 0.48, 0.14], 0.24, 0.55);
      }
    }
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

  function performKillerMelee() {
    if (state !== "PLAYING" || playAs !== "killer") return;
    if (killer.ascensionTimer > 0) {
      killer.ascensionTimer = 0.01;
      return;
    }
    if (killer.stunTimer > 0 || killer.attackCd > 0 || killer.lungeTimer > 0 || killer.voidRushActive || killer.pursuitCharging || killer.animState === "SKILL_WINDUP") return;
    var aimAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
    killer.rotY = aimAng;
    killer.animState = "MELEE_SLASH";
    killer.animTimer = 0.36;
    killer.attackCd = killer.bloodHuntTimer > 0 ? 0.95 : 1.30;
    if (activeKillerDef.id === "slasher" && killer.rageTimer > 0) {
      var enragedStep = resolveCircleCollisions(killer.x + Math.sin(aimAng) * 0.95, killer.z + Math.cos(aimAng) * 0.95, 0.65, killer.y);
      killer.x = enragedStep.x; killer.z = enragedStep.z;
    }
    SFX.slash();
    spawnSlashArc(killer.x + Math.sin(aimAng) * 1.15, killer.y + 1.35, killer.z + Math.cos(aimAng) * 1.15, aimAng, 0.45, activeKillerDef.visor, 1.15);
    var kFx = Math.sin(aimAng), kFz = Math.cos(aimAng);

    for (var wi = 0; wi < builderWalls.length; wi++) {
      var wObj = builderWalls[wi];
      var wCx = Math.max(wObj.x0, Math.min(killer.x, wObj.x1));
      var wCz = Math.max(wObj.z0, Math.min(killer.z, wObj.z1));
      var dw = Math.hypot(killer.x - wCx, killer.z - wCz);
      if (dw < 2.25) {
        damageBuilderWall(wObj, 1);
        return;
      }
    }
    for (var ti = 0; ti < builderTurrets.length; ti++) {
      var tObj = builderTurrets[ti];
      if (Math.hypot(killer.x - tObj.x, killer.z - tObj.z) < 2.1) {
        damageBuilderTurret(tObj, 1);
        return;
      }
    }
    for (var ci = clones.length - 1; ci >= 0; ci--) {
      var cl = clones[ci];
      if (Math.hypot(cl.x - killer.x, cl.z - killer.z) < 2.2 && Math.abs(cl.y - killer.y) < 2.4) {
        SFX.hit();
        for (var cp = 0; cp < 10; cp++) spawnParticle3d(cl.x, cl.y + 1.2, cl.z, (Math.random()-0.5)*5, 2, (Math.random()-0.5)*5, [0.35, 0.9, 1.0], 0.2, 0.45);
        clones.splice(ci, 1);
        return;
      }
    }
    var bestB = null, bestD = (activeKillerDef.id === "noli" ? 2.55 : 2.35);
    for (var bi = 0; bi < survivorBots.length; bi++) {
      var bt = survivorBots[bi];
      if (!bt.alive || bt.escaped || bt.invuln > 0) continue;
      var dB = Math.hypot(bt.x - killer.x, bt.z - killer.z);
      if (dB < bestD && Math.abs(bt.y - killer.y) < 2.4) {
        var dotB = (kFx * (bt.x - killer.x) + kFz * (bt.z - killer.z)) / Math.max(0.001, dB);
        if (dotB > -0.35 || dB < 1.15) {
          bestD = dB;
          bestB = bt;
        }
      }
    }
    if (bestB) {
      applyKillerMeleeEffects(bestB, activeKillerDef.dmg);
    }
  }

  function swapSideInMatch() {
    if (state !== "PLAYING") {
      playAs = playAs === "survivor" ? "killer" : "survivor";
      syncSideUI();
      return;
    }
    if (playAs === "survivor") {
      // Turn current player survivor into an active AI survivor bot and take control of the killer
      var pRoleDef = SURVIVOR_MAP[role] || SURVIVOR_DEFS[0];
      survivorBots.unshift({
        id: Date.now(),
        role: role,
        x: player.x, y: player.y, z: player.z, vy: 0,
        crouching: false,
        rotY: player.rotY,
        hp: Math.max(1, player.hp),
        maxHp: player.maxHp || pRoleDef.maxHp,
        stamina: player.stamina,
        invuln: player.invuln,
        hitBoost: player.hitBoost,
        dashTimer: player.dashTimer,
        slateskinTimer: player.slateskinTimer,
        shieldTimer: player.shieldTimer,
        invisTimer: player.invisTimer,
        stealthTimer: player.stealthTimer,
        sk8Timer: player.sk8Timer,
        sk8BounceCd: player.sk8BounceCd,
        sk8BounceTimer: player.sk8BounceTimer,
        sk8BounceVx: player.sk8BounceVx,
        sk8BounceVz: player.sk8BounceVz,
        sk8BounceCount: player.sk8BounceCount,
        chargeTimer: 0,
        chargeAng: 0,
        chanceCharges: player.chanceCharges || 0,
        slowTimer: player.slowTimer,
        entangleStunTimer: player.entangleStunTimer,
        bleedTimer: player.bleedTimer,
        burnTimer: player.burnTimer,
        helplessTimer: player.helplessTimer,
        hallucination: player.hallucination,
        revealTimer: player.revealTimer,
        dotTick: player.dotTick,
        oblation: player.oblation,
        secondLifeUsed: player.secondLifeUsed,
        skillCd: player.skillCd,
        skill2Cd: player.skill2Cd,
        walkPhase: player.walkPhase,
        alive: true,
        escaped: false,
        path: [],
        repathTimer: 0,
        fleeTarget: null,
        stuckTimer: 0,
        lastX: player.x,
        lastZ: player.z
      });
      playAs = "killer";
      player.crouching = false;
      player.crouchToggle = false;
      player.repairing = false;
      player.warpTimer = 0;
      killer.turningTarget = null;
      killer.wallTarget = null;
      killer.turretTarget = null;
      killer.path = [];
      killer.onGround = (killer.y <= getFloorY(killer.x, killer.z, killer.y) + 0.05);
      camYaw = Math.PI - killer.rotY;
      targetYaw = camYaw;
    } else {
      // Pick first alive bot to possess as Survivor (preferring picked role) and return Killer to AI
      var pickIdx = -1;
      for (var sbi = 0; sbi < survivorBots.length; sbi++) {
        if (survivorBots[sbi].alive && !survivorBots[sbi].escaped) {
          if (pickIdx === -1 || survivorBots[sbi].role === role) pickIdx = sbi;
          if (survivorBots[sbi].role === role) break;
        }
      }
      playAs = "survivor";
      killer.voidRushActive = false;
      killer.voidRushHeld = false;
      killer.pursuitCharging = false;
      killer.pursuitChargeHeld = false;
      document.getElementById("void-rush-gauge").classList.remove("visible");
      if (pickIdx !== -1) {
        var host = survivorBots.splice(pickIdx, 1)[0];
        role = host.role;
        player.x = host.x; player.y = host.y; player.z = host.z; player.vy = 0;
        player.onGround = true;
        player.rotY = host.rotY;
        player.hp = host.hp; player.maxHp = host.maxHp;
        player.stamina = host.stamina;
        player.invuln = host.invuln;
        player.hitBoost = host.hitBoost;
        player.dashTimer = host.dashTimer;
        player.slateskinTimer = host.slateskinTimer;
        player.shieldTimer = host.shieldTimer;
        player.invisTimer = host.invisTimer;
        player.stealthTimer = host.stealthTimer;
        player.sk8Timer = host.sk8Timer;
        player.sk8BounceCd = host.sk8BounceCd || 0;
        player.sk8BounceTimer = host.sk8BounceTimer || 0;
        player.sk8BounceVx = host.sk8BounceVx || 0;
        player.sk8BounceVz = host.sk8BounceVz || 0;
        player.sk8BounceCount = host.sk8BounceCount || 0;
        player.slowTimer = host.slowTimer;
        player.entangleStunTimer = host.entangleStunTimer;
        player.bleedTimer = host.bleedTimer || 0;
        player.burnTimer = host.burnTimer || 0;
        player.helplessTimer = host.helplessTimer || 0;
        player.hallucination = host.hallucination || 0;
        player.revealTimer = host.revealTimer || 0;
        player.dotTick = host.dotTick || 0;
        player.oblation = host.oblation;
        player.secondLifeUsed = host.secondLifeUsed;
        player.skillCd = host.skillCd;
        player.skill2Cd = host.skill2Cd;
        player.chanceCharges = host.chanceCharges || 0;
      } else {
        var spS = resolveCircleCollisions(activeMapDef.playerSpawn[0], activeMapDef.playerSpawn[1], 0.55, 0);
        player.x = spS.x; player.z = spS.z; player.y = getFloorY(spS.x, spS.z, 0);
        player.vy = 0; player.onGround = true;
        player.hp = player.maxHp || 100; player.stamina = 100;
      }
      player.crouching = false;
      player.crouchToggle = false;
      killer.chasing = false;
      killer.chaseTarget = null;
      killer.wanderTarget = pickRandomWanderPoint(killer.x, killer.z);
      killer.path = [];
      camYaw = Math.PI - player.rotY;
      targetYaw = camYaw;
    }
    syncSideUI();
  }

  function revealAllSurvivors(dur) {
    if (playAs === "survivor") player.revealTimer = Math.max(player.revealTimer || 0, dur);
    for (var ri = 0; ri < survivorBots.length; ri++) {
      if (survivorBots[ri].alive && !survivorBots[ri].escaped) {
        survivorBots[ri].revealTimer = Math.max(survivorBots[ri].revealTimer || 0, dur);
      }
    }
  }

  function applyKillerStun(dur, bypassImmunity) {
    if (!bypassImmunity) {
      if (killer.rageTimer > 0 || killer.unstoppableTimer > 0) return false;
      if (killer.stunTimer > 0 || killer.stunImmunityTimer > 0) return false;
    }
    killer.stunTimer = Math.max(killer.stunTimer, dur);
    killer.sprinting = false;
    killer.turningTarget = null;
    killer.animState = "NONE";
    killer.animTimer = 0;
    killer.lungeTimer = 0;
    killer.voidRushActive = false;
    killer.voidRushHeld = false;
    killer.pursuitCharging = false;
    killer.pursuitChargeHeld = false;
    killer.ascensionTimer = 0;
    var vrEl = document.getElementById("void-rush-gauge");
    if (vrEl) vrEl.classList.remove("visible");
    return true;
  }

  function applyKillerMeleeEffects(target, baseDmg) {
    if (!target) return;
    var dmgAmt = baseDmg || activeKillerDef.dmg;
    if (activeKillerDef.id === "slasher" && killer.rageTimer > 0) dmgAmt += 6;
    if (activeKillerDef.id === "noli" && (target.hallucination || 0) > 0) {
      dmgAmt += 10;
      target.hallucination = 0;
    }
    if (target === player) damagePlayer(dmgAmt);
    else damageBot(target, dmgAmt);

    if (activeKillerDef.id === "slasher" || activeKillerDef.id === "nosferatu") {
      target.bleedTimer = Math.max(target.bleedTimer || 0, 4.0);
    } else if (activeKillerDef.id === "corruptor") {
      target.bleedTimer = Math.max(target.bleedTimer || 0, 4.0);
      target.slowTimer = Math.max(target.slowTimer || 0, 0.9);
    } else if (activeKillerDef.id === "guest666") {
      killer.bloodMeter = Math.min(100, (killer.bloodMeter || 0) + 25);
      var orbAng = Math.random() * Math.PI * 2;
      var oPos = resolveCircleCollisions(target.x + Math.sin(orbAng) * 1.4, target.z + Math.cos(orbAng) * 1.4, 0.35, target.y);
      if (killerHazards.length >= 16) killerHazards.shift();
      killerHazards.push({ kind: "bloodorb", x: oPos.x, y: getFloorY(oPos.x, oPos.z, target.y), z: oPos.z, life: 18, r: 1.5 });
    }
  }

  function triggerJump() {
    if (state !== "PLAYING") return;
    if (playAs === "killer") {
      if (!killer.onGround || killer.stunTimer > 0 || killer.lungeTimer > 0 || killer.voidRushActive || killer.pursuitCharging || killer.animState === "SKILL_WINDUP") return;
      killer.vy = 8.8;
      killer.onGround = false;
      SFX.genTick();
      return;
    }
    if (!player.onGround || player.crouching || player.entangleStunTimer > 0) return;
    player.vy = player.sk8Timer > 0 ? 10.6 : 8.8;
    player.onGround = false;
    SFX.genTick();
  }

  function triggerSkill() {
    if (state !== "PLAYING") return;
    if (playAs === "killer") {
      if (killer.skillTimer > 0 || killer.stunTimer > 0 || killer.lungeTimer > 0 || killer.voidRushActive || killer.pursuitCharging || killer.ascensionTimer > 0 || killer.animState !== "NONE") return;
      killer.skillTimer = activeKillerDef.skillCd;
      killer.pendingSkillNum = 1;
      killer.pendingSkillAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
      killer.rotY = killer.pendingSkillAng;
      killer.animState = "SKILL_WINDUP";
      killer.animTimer = activeKillerDef.id === "johndoe" ? 0.30 : 0.24;
      return;
    }
    if (player.skillCd > 0 || player.helplessTimer > 0) return;
    SFX.skill();
    if (role === "noob") {
      player.dashTimer = 2.0;
      player.skillCd = 13;
      player.stamina = Math.min(100, player.stamina + 35);
      player.exhaustTimer = 0;
    } else if (role === "guest") {
      player.skillCd = 15;
      if (Math.hypot(player.x - killer.x, player.z - killer.z) < 4.5) {
        if (applyKillerStun(1.0 + Math.random() * 1.5, false)) {
          SFX.genDone();
          for (var p = 0; p < 10; p++) spawnParticle3d(killer.x, killer.y + 1.4, killer.z, (Math.random()-0.5)*5, 2+Math.random()*3, (Math.random()-0.5)*5, [1,0.85,0.2], 0.22, 0.5);
        } else {
          SFX.hit();
        }
      }
    } else if (role === "medic") {
      player.skillCd = 15;
      var dropPos = resolveCircleCollisions(player.x + Math.sin(player.rotY) * 1.1, player.z + Math.cos(player.rotY) * 1.1, 0.35, player.y);
      if (pizzas.length >= 4) pizzas.shift();
      pizzas.push({ x: dropPos.x, y: getFloorY(dropPos.x, dropPos.z, player.y), z: dropPos.z, pickupDelay: 0.45 });
      for (var m = 0; m < 6; m++) spawnParticle3d(dropPos.x, player.y + 0.35, dropPos.z, (Math.random()-0.5)*2.5, 1.5+Math.random()*1.5, (Math.random()-0.5)*2.5, [1.0, 0.78, 0.2], 0.16, 0.45);
    } else if (role === "builder") {
      player.skillCd = 15;
      placeBuilderWall(player.x, player.z, player.rotY, player.y);
    } else if (role === "shedletsky") {
      player.skillCd = 15;
      spawnSlashArc(player.x + Math.sin(player.rotY) * 1.2, player.y + 1.3, player.z + Math.cos(player.rotY) * 1.2, player.rotY, 0.4, [1.0, 0.85, 0.22], 1.2);
      SFX.slash();
      if (Math.hypot(player.x - killer.x, player.z - killer.z) < 4.8) {
        if (applyKillerStun(3.0, false)) {
          SFX.genDone();
          for (var sp1 = 0; sp1 < 12; sp1++) spawnParticle3d(killer.x, killer.y + 1.4, killer.z, (Math.random()-0.5)*5, 2+Math.random()*3, (Math.random()-0.5)*5, [1.0, 0.9, 0.25], 0.22, 0.5);
        } else {
          SFX.hit();
        }
      }
    } else if (role === "twotime") {
      player.skillCd = 13;
      spawnSlashArc(player.x + Math.sin(player.rotY) * 1.1, player.y + 1.15, player.z + Math.cos(player.rotY) * 1.1, player.rotY, -0.45, [0.72, 0.35, 1.0], 1.0);
      SFX.slash();
      if (Math.hypot(player.x - killer.x, player.z - killer.z) < 4.4) {
        if (applyKillerStun(2.4, false)) {
          SFX.genDone();
          for (var tt1 = 0; tt1 < 10; tt1++) spawnParticle3d(killer.x, killer.y + 1.3, killer.z, (Math.random()-0.5)*4, 2+Math.random()*2, (Math.random()-0.5)*4, [0.72, 0.32, 1.0], 0.2, 0.48);
        } else {
          SFX.hit();
        }
        player.oblation = Math.min(100, player.oblation + 50);
      }
    } else if (role === "chance") {
      player.skillCd = 6;
      var heads = Math.random() < 0.58;
      if (heads) {
        player.chanceCharges = Math.min(3, player.chanceCharges + 1);
        player.dashTimer = 1.4;
        SFX.genDone();
        for (var c1 = 0; c1 < 8; c1++) spawnParticle3d(player.x, player.y + 1.8, player.z, (Math.random()-0.5)*3, 2.5+Math.random()*2, (Math.random()-0.5)*3, [1.0, 0.88, 0.22], 0.18, 0.45);
      } else {
        player.weaknessStacks = Math.min(3, player.weaknessStacks + 1);
        for (var c2 = 0; c2 < 6; c2++) spawnParticle3d(player.x, player.y + 1.5, player.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, [0.55, 0.55, 0.6], 0.16, 0.4);
      }
    } else if (role === "n7") {
      player.skillCd = 16;
      player.invisTimer = 3.5;
      var cPos = resolveCircleCollisions(player.x + Math.sin(player.rotY) * 1.2, player.z + Math.cos(player.rotY) * 1.2, 0.55, player.y);
      clones.push({ x: cPos.x, y: getFloorY(cPos.x, cPos.z, player.y), z: cPos.z, rotY: player.rotY, life: 7.5, walkPhase: 0, alive: true, escaped: false, hp: 50, maxHp: 50, invuln: 0 });
      for (var n1 = 0; n1 < 10; n1++) spawnParticle3d(player.x, player.y + 1.2, player.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [0.35, 0.85, 1.0], 0.2, 0.5);
    } else if (role === "dusekkar") {
      player.skillCd = 17;
      player.shieldTimer = 4.0;
      for (var db = 0; db < survivorBots.length; db++) {
        if (Math.hypot(survivorBots[db].x - player.x, survivorBots[db].z - player.z) < 16) {
          survivorBots[db].shieldTimer = 4.0;
        }
      }
      for (var d1 = 0; d1 < 12; d1++) spawnParticle3d(player.x, player.y + 1.3, player.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [0.28, 0.72, 1.0], 0.2, 0.55);
    } else if (role === "taph") {
      player.skillCd = 14;
      var twPos = resolveCircleCollisions(player.x + Math.sin(player.rotY) * 1.4, player.z + Math.cos(player.rotY) * 1.4, 0.35, player.y);
      if (traps.length >= 4) traps.shift();
      traps.push({ kind: "wire", x: twPos.x, y: getFloorY(twPos.x, twPos.z, player.y), z: twPos.z, rotY: player.rotY, r: 2.3 });
      for (var t1 = 0; t1 < 6; t1++) spawnParticle3d(twPos.x, player.y + 0.4, twPos.z, (Math.random()-0.5)*3, 1.2, (Math.random()-0.5)*3, [1.0, 0.25, 0.85], 0.16, 0.4);
    } else if (role === "veeronica") {
      player.skillCd = 14;
      player.sk8Timer = 2.8;
      player.sk8BounceCd = 0;
      player.sk8BounceTimer = 0;
      player.sk8BounceVx = 0;
      player.sk8BounceVz = 0;
      player.sk8BounceCount = 0;
      player.stamina = Math.min(100, player.stamina + 25);
      for (var v1 = 0; v1 < 10; v1++) spawnParticle3d(player.x, player.y + 0.3, player.z, (Math.random()-0.5)*4, 1.5, (Math.random()-0.5)*4, [1.0, 0.28, 0.72], 0.18, 0.45);
    }
  }

  function triggerSkill2() {
    if (state !== "PLAYING") return;
    if (playAs === "killer") {
      if (activeKillerDef.id === "nosferatu" && killer.ascensionTimer > 0) {
        killer.ascensionTimer = 0.01;
        return;
      }
      if (activeKillerDef.id === "noli" && killer.voidRushActive) {
        killer.voidRushHeld = true;
        return;
      }
      if (killer.skill2Timer > 0 || killer.stunTimer > 0 || killer.lungeTimer > 0 || killer.voidRushActive || killer.pursuitCharging || killer.animState !== "NONE") return;
      var aim2 = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
      if (activeKillerDef.id === "noli") {
        killer.rotY = aim2;
        killer.lungeAng = aim2;
        killer.voidRushActive = true;
        killer.voidRushElapsed = 0;
        killer.voidRushMax = 5.0;
        killer.voidRushHeld = true;
        killer.activeMoveIdx = 2;
        killer.activeMoveFlash = 1.2;
        SFX.slash();
        spawnSlashArc(killer.x + Math.sin(aim2) * 1.3, killer.y + 1.38, killer.z + Math.cos(aim2) * 1.3, aim2, -0.30, [0.78, 0.32, 1.0], 1.45);
        return;
      }
      if (activeKillerDef.id === "guest666") {
        killer.rotY = aim2;
        killer.pursuitCharging = true;
        killer.pursuitChargeElapsed = 0;
        killer.pursuitChargeHeld = true;
        killer.activeMoveIdx = 2;
        killer.activeMoveFlash = 0.8;
        SFX.skill();
        return;
      }
      killer.skill2Timer = activeKillerDef.skill2Cd;
      killer.pendingSkillNum = 2;
      killer.pendingSkillAng = aim2;
      killer.rotY = aim2;
      killer.animState = "SKILL_WINDUP";
      killer.animTimer = (activeKillerDef.id === "corruptor" || activeKillerDef.id === "nosferatu") ? 0.30 : 0.20;
      return;
    }
    if (player.skill2Cd > 0 || player.helplessTimer > 0) return;
    SFX.skill();
    if (role === "noob") {
      player.skill2Cd = 18;
      player.slateskinTimer = 3.2;
      for (var s1 = 0; s1 < 10; s1++) spawnParticle3d(player.x, player.y + 1.1, player.z, (Math.random()-0.5)*3, 1.5+Math.random()*2, (Math.random()-0.5)*3, [0.58, 0.62, 0.68], 0.18, 0.5);
    } else if (role === "guest") {
      player.skill2Cd = 14;
      player.chargeTimer = 0.55;
      player.chargeAng = player.rotY;
      for (var s2 = 0; s2 < 8; s2++) spawnParticle3d(player.x, player.y + 0.8, player.z, (Math.random()-0.5)*3, 1+Math.random()*2, (Math.random()-0.5)*3, [0.45, 0.65, 1.0], 0.18, 0.4);
    } else if (role === "medic") {
      player.skill2Cd = 16;
      player.dashTimer = 2.2;
      player.stamina = Math.min(100, player.stamina + 25);
      player.exhaustTimer = 0;
      for (var s3 = 0; s3 < 8; s3++) spawnParticle3d(player.x, player.y + 0.9, player.z, (Math.random()-0.5)*3, 1.5+Math.random()*2, (Math.random()-0.5)*3, [1.0, 0.45, 0.25], 0.16, 0.42);
    } else if (role === "builder") {
      player.skill2Cd = 17;
      placeBuilderTurret(player.x, player.z, player.rotY, player.y);
    } else if (role === "shedletsky") {
      player.skill2Cd = 20;
      player.hp = Math.min(player.maxHp, player.hp + 35);
      SFX.genDone();
      for (var s4 = 0; s4 < 10; s4++) spawnParticle3d(player.x, player.y + 1.0, player.z, (Math.random()-0.5)*3, 2+Math.random()*2, (Math.random()-0.5)*3, [0.98, 0.72, 0.22], 0.18, 0.5);
    } else if (role === "twotime") {
      player.skill2Cd = 15;
      player.stealthTimer = 4.2;
      for (var s5 = 0; s5 < 10; s5++) spawnParticle3d(player.x, player.y + 0.8, player.z, (Math.random()-0.5)*3, 1.2, (Math.random()-0.5)*3, [0.42, 0.24, 0.68], 0.18, 0.48);
    } else if (role === "chance") {
      player.skill2Cd = 13;
      var aimAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
      if (Math.hypot(killer.x - player.x, killer.z - player.z) < 26) {
        aimAng = Math.atan2(killer.x - player.x, killer.z - player.z);
      }
      var hasCharge = player.chanceCharges > 0;
      if (hasCharge) {
        player.chanceCharges--;
        player.weaknessStacks = 0;
        SFX.slash();
        survivorBolts.push({
          x: player.x + Math.sin(aimAng) * 0.9, y: player.y + 1.35, z: player.z + Math.cos(aimAng) * 0.9,
          vx: Math.sin(aimAng) * 28, vz: Math.cos(aimAng) * 28, life: 1.0,
          color: [1.0, 0.86, 0.24], stun: 3.2, slow: 1.8
        });
      } else if (Math.random() < 0.5) {
        player.hp = Math.max(5, player.hp - 12);
        SFX.hit();
        for (var mf = 0; mf < 10; mf++) spawnParticle3d(player.x, player.y + 1.2, player.z, (Math.random()-0.5)*5, 2+Math.random()*2, (Math.random()-0.5)*5, [1.0, 0.35, 0.12], 0.2, 0.45);
      } else {
        SFX.proj();
        survivorBolts.push({
          x: player.x + Math.sin(aimAng) * 0.9, y: player.y + 1.35, z: player.z + Math.cos(aimAng) * 0.9,
          vx: Math.sin(aimAng) * 24, vz: Math.cos(aimAng) * 24, life: 0.9,
          color: [1.0, 0.65, 0.22], stun: 1.3, slow: 1.0
        });
      }
    } else if (role === "n7") {
      if (player.warpTimer > 0) return;
      player.skill2Cd = 22;
      player.warpTimer = 3.0;
      for (var w7c = 0; w7c < 8; w7c++) spawnParticle3d(player.x, player.y + 1.0, player.z, (Math.random()-0.5)*3, 2, (Math.random()-0.5)*3, [0.28, 0.92, 1.0], 0.18, 0.45);
    } else if (role === "dusekkar") {
      player.skill2Cd = 13;
      var beamAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
      if (Math.hypot(killer.x - player.x, killer.z - player.z) < 28) {
        beamAng = Math.atan2(killer.x - player.x, killer.z - player.z);
      }
      SFX.proj();
      survivorBolts.push({
        x: player.x + Math.sin(beamAng) * 0.9, y: player.y + 1.35, z: player.z + Math.cos(beamAng) * 0.9,
        vx: Math.sin(beamAng) * 26, vz: Math.cos(beamAng) * 26, life: 1.15,
        color: [0.32, 0.85, 1.0], stun: 0, slow: 2.8
      });
    } else if (role === "taph") {
      player.skill2Cd = 18;
      var mPos = resolveCircleCollisions(player.x + Math.sin(player.rotY) * 1.5, player.z + Math.cos(player.rotY) * 1.5, 0.35, player.y);
      if (traps.length >= 4) traps.shift();
      traps.push({ kind: "mine", x: mPos.x, y: getFloorY(mPos.x, mPos.z, player.y), z: mPos.z, rotY: 0, r: 4.0 });
      for (var tm = 0; tm < 8; tm++) spawnParticle3d(mPos.x, player.y + 0.45, mPos.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, [0.68, 0.22, 1.0], 0.18, 0.45);
    } else if (role === "veeronica") {
      player.skill2Cd = 16;
      smokeClouds.push({ x: player.x, y: player.y + 1.2, z: player.z, r: 4.8, life: 4.5 });
      player.dashTimer = 1.6;
      killer.chasing = false;
      killer.chaseTarget = null;
      for (var vs = 0; vs < 14; vs++) spawnParticle3d(player.x + (Math.random()-0.5)*2.5, player.y + 1.1, player.z + (Math.random()-0.5)*2.5, (Math.random()-0.5)*4, 1.8, (Math.random()-0.5)*4, [0.98, 0.28, 0.85], 0.28, 0.65);
    }
  }

  function triggerSkill3() {
    if (state !== "PLAYING" || playAs !== "killer") return;
    if (killer.skill3Timer > 0 || killer.stunTimer > 0 || killer.lungeTimer > 0 || killer.voidRushActive || killer.pursuitCharging || killer.ascensionTimer > 0 || killer.animState !== "NONE") return;
    killer.skill3Timer = activeKillerDef.skill3Cd || 18.0;
    killer.pendingSkillNum = 3;
    killer.pendingSkillAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
    killer.rotY = killer.pendingSkillAng;
    killer.animState = "SKILL_WINDUP";
    killer.animTimer = 0.22;
  }

  function releaseKillerHold() {
    killer.voidRushHeld = false;
    killer.pursuitChargeHeld = false;
  }

  function angleDiff(a, b) {
    var d = (b - a) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function endVoidRush(hitVictim) {
    if (!killer.voidRushActive) return;
    var usedFrac = Math.min(1, killer.voidRushElapsed / Math.max(0.5, killer.voidRushMax));
    killer.voidRushActive = false;
    killer.voidRushHeld = false;
    killer.skill2Timer = Math.max(killer.skill2Timer, 3.8 + usedFrac * 6.7);
    document.getElementById("void-rush-gauge").classList.remove("visible");
    if (hitVictim) {
      SFX.slash();
      var slamDmg = 28 + ((hitVictim.hallucination || 0) > 0 ? 10 : 0);
      hitVictim.hallucination = 0;
      if (hitVictim === player) damagePlayer(slamDmg);
      else damageBot(hitVictim, slamDmg);
      spawnSlashArc(killer.x + Math.sin(killer.rotY) * 1.1, killer.y + 1.35, killer.z + Math.cos(killer.rotY) * 1.1, killer.rotY, 0.45, [0.78, 0.32, 1.0], 1.4);
      for (var vs = 0; vs < 12; vs++) spawnParticle3d(hitVictim.x, hitVictim.y + 1.2, hitVictim.z, (Math.random()-0.5)*6, 2.5+Math.random()*2, (Math.random()-0.5)*6, [0.78, 0.32, 1.0], 0.24, 0.55);
    }
  }

  function endAscensionDive() {
    killer.ascensionTimer = 0;
    killer.y = getFloorY(killer.x, killer.z, killer.y);
    SFX.slash();
    spawnSlashArc(killer.x, killer.y + 1.0, killer.z, killer.rotY, 0.2, [1.0, 0.16, 0.34], 1.7);
    for (var ad = 0; ad < 16; ad++) spawnParticle3d(killer.x, killer.y + 0.6, killer.z, (Math.random()-0.5)*7, 2.5+Math.random()*2, (Math.random()-0.5)*7, [0.95, 0.14, 0.32], 0.24, 0.55);
    if (playAs === "survivor" && player.invuln <= 0 && Math.hypot(player.x - killer.x, player.z - killer.z) < 3.4) {
      damagePlayer(28);
      player.bleedTimer = Math.max(player.bleedTimer || 0, 4.0);
    }
    for (var ab = 0; ab < survivorBots.length; ab++) {
      var sbt = survivorBots[ab];
      if (sbt.alive && !sbt.escaped && sbt.invuln <= 0 && Math.hypot(sbt.x - killer.x, sbt.z - killer.z) < 3.4) {
        damageBot(sbt, 28);
        sbt.bleedTimer = Math.max(sbt.bleedTimer || 0, 4.0);
      }
    }
    if (killerHazards.length >= 16) killerHazards.shift();
    killerHazards.push({ kind: "cataclysm", x: killer.x, y: killer.y, z: killer.z, life: 9.0, r: 2.5 });
  }

  function fireKillerSkill(moveNum, angToP) {
    killer.activeMoveIdx = moveNum;
    killer.activeMoveFlash = 1.1;
    var projY = killer.y + 1.38;
    if (activeKillerDef.id === "slasher") {
      if (moveNum === 3) {
        // Move 3: RAGING PACE
        SFX.skill();
        killer.rageTimer = 6.0;
        killer.unstoppableTimer = 6.0;
        killer.stamina = 100;
        revealAllSurvivors(6.0);
        for (var rp = 0; rp < 16; rp++) spawnParticle3d(killer.x, killer.y + 1.3, killer.z, (Math.random()-0.5)*6, 2+Math.random()*3, (Math.random()-0.5)*6, [1.0, 0.14, 0.14], 0.24, 0.55);
      } else if (moveNum === 2) {
        // Move 2: GASHING WOUND multi-slash lunge
        SFX.slash();
        killer.lungeTimer = 0.58;
        killer.lungeAng = angToP;
        killer.lungeDmg = killer.rageTimer > 0 ? 46 : 36;
        killer.lungeKind = "gashing";
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.4, projY, killer.z + Math.cos(angToP) * 1.4, angToP, 0.35, [1.0, 0.15, 0.15], 1.55);
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.4, projY + 0.12, killer.z + Math.cos(angToP) * 1.4, angToP, -0.35, [1.0, 0.72, 0.72], 1.45);
      } else {
        // Move 1: BEHEAD heavy horizontal cleave inflicting Helpless
        SFX.slash();
        killer.lungeTimer = 0.34;
        killer.lungeAng = angToP;
        killer.lungeDmg = 26;
        killer.lungeKind = "behead";
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.4, projY + 0.15, killer.z + Math.cos(angToP) * 1.4, angToP, 0.04, [1.0, 0.14, 0.14], 1.75);
      }
    } else if (activeKillerDef.id === "rascal") {
      if (moveNum === 3) {
        // Move 3: PIZZA DELIVERY summons 2 pizza-clone minions
        SFX.genDone();
        for (var pd = 0; pd < 2; pd++) {
          var pAng = angToP + (pd === 0 ? -0.55 : 0.55);
          var pmPos = resolveCircleCollisions(killer.x + Math.sin(pAng) * 2.0, killer.z + Math.cos(pAng) * 2.0, 0.55, killer.y);
          if (killerMinions.length >= 4) killerMinions.shift();
          killerMinions.push({ kind: "pizzaClone", x: pmPos.x, y: getFloorY(pmPos.x, pmPos.z, killer.y), z: pmPos.z, rotY: pAng, life: 15.0, walkPhase: 0, atkCd: 0 });
          for (var pp = 0; pp < 8; pp++) spawnParticle3d(pmPos.x, killer.y + 1.0, pmPos.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [1.0, 0.28, 0.12], 0.20, 0.45);
        }
      } else if (moveNum === 2) {
        // Move 2: WALKSPEED OVERRIDE flaming sword charge (burn on hit, stun if hits wall)
        SFX.slash();
        killer.lungeTimer = 0.74;
        killer.lungeAng = angToP;
        killer.lungeDmg = 34;
        killer.lungeKind = "walkspeed";
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.3, projY, killer.z + Math.cos(angToP) * 1.3, angToP, -0.35, [1.0, 0.45, 0.10], 1.55);
      } else {
        // Move 1: CORRUPT NATURE brick that phases through walls + reveals
        SFX.proj();
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.0, projY, killer.z + Math.cos(angToP) * 1.0, angToP, -0.4, [1.0, 0.25, 0.12], 1.0);
        projectiles.push({
          x: killer.x, y: projY, z: killer.z,
          vx: Math.sin(angToP) * 18.5, vz: Math.cos(angToP) * 18.5,
          life: 2.3, color: [1.0, 0.18, 0.12], coreColor: [1.0, 0.75, 0.25], dmg: 20, kind: "brick", rotY: angToP, roll: 0, slow: true, passWalls: true, reveal: 5.0
        });
      }
    } else if (activeKillerDef.id === "johndoe") {
      if (moveNum === 3) {
        // Move 3: ERROR 404 global reveal + unstoppable stun resistance
        SFX.skill();
        revealAllSurvivors(6.5);
        killer.unstoppableTimer = 4.0;
        for (var e4 = 0; e4 < 16; e4++) spawnParticle3d(killer.x, killer.y + 1.4, killer.z, (Math.random()-0.5)*6, 2+Math.random()*2, (Math.random()-0.5)*6, [1.0, 0.22, 0.16], 0.22, 0.5);
      } else if (moveNum === 2) {
        // Move 2: DIGITAL FOOTPRINT corruption pool trap
        SFX.genDone();
        var dfPos = resolveCircleCollisions(killer.x + Math.sin(angToP) * 1.6, killer.z + Math.cos(angToP) * 1.6, 0.45, killer.y);
        var fpCount = 0;
        for (var fi2 = 0; fi2 < killerHazards.length; fi2++) if (killerHazards[fi2].kind === "footprint") fpCount++;
        if (fpCount >= 3) {
          for (var fi3 = 0; fi3 < killerHazards.length; fi3++) { if (killerHazards[fi3].kind === "footprint") { killerHazards.splice(fi3, 1); break; } }
        }
        killerHazards.push({ kind: "footprint", x: dfPos.x, y: getFloorY(dfPos.x, dfPos.z, killer.y), z: dfPos.z, life: 32.0, r: 2.6 });
        for (var dp = 0; dp < 12; dp++) spawnParticle3d(dfPos.x, killer.y + 0.4, dfPos.z, (Math.random()-0.5)*4, 1.8, (Math.random()-0.5)*4, [1.0, 0.22, 0.14], 0.20, 0.48);
      } else {
        // Move 1: CORRUPT ENERGY steerable spike wall wave
        SFX.slash();
        killer.corruptSpikeRemaining = 6;
        killer.corruptSpikeTimer = 0.01;
        killer.corruptSpikeX = killer.x + Math.sin(angToP) * 2.2;
        killer.corruptSpikeZ = killer.z + Math.cos(angToP) * 2.2;
        killer.corruptSpikeAng = angToP;
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.3, projY + 0.06, killer.z + Math.cos(angToP) * 1.3, angToP, 0.25, [1.0, 0.28, 0.14], 1.45);
      }
    } else if (activeKillerDef.id === "noli") {
      if (moveNum === 3) {
        // Move 3: OBSERVANT teleport/ambush near furthest survivor/gen + Hallucination reveal
        SFX.skill();
        var obsSpot = null, obsBestD = -1;
        if (playAs === "survivor") { obsSpot = { x: player.x, z: player.z }; obsBestD = Math.hypot(player.x - killer.x, player.z - killer.z); }
        for (var ob = 0; ob < survivorBots.length; ob++) {
          if (survivorBots[ob].alive && !survivorBots[ob].escaped) {
            var obD = Math.hypot(survivorBots[ob].x - killer.x, survivorBots[ob].z - killer.z);
            if (obD > obsBestD) { obsBestD = obD; obsSpot = { x: survivorBots[ob].x, z: survivorBots[ob].z }; }
          }
        }
        if (obsSpot) {
          var obsAng = Math.atan2(killer.x - obsSpot.x, killer.z - obsSpot.z);
          var tpPos = resolveCircleCollisions(obsSpot.x + Math.sin(obsAng) * 7.5, obsSpot.z + Math.cos(obsAng) * 7.5, 0.65, 0);
          killer.x = tpPos.x; killer.z = tpPos.z; killer.y = getFloorY(tpPos.x, tpPos.z, 0);
          killer.rotY = Math.atan2(obsSpot.x - killer.x, obsSpot.z - killer.z);
          if (playAs === "killer") { camYaw = Math.PI - killer.rotY; targetYaw = camYaw; }
        }
        revealAllSurvivors(5.5);
        if (playAs === "survivor") player.hallucination = Math.min(3, (player.hallucination || 0) + 1);
        for (var hb = 0; hb < survivorBots.length; hb++) if (survivorBots[hb].alive) survivorBots[hb].hallucination = Math.min(3, (survivorBots[hb].hallucination || 0) + 1);
        for (var np = 0; np < 18; np++) spawnParticle3d(killer.x, killer.y + 1.3, killer.z, (Math.random()-0.5)*7, 2.5+Math.random()*2, (Math.random()-0.5)*7, [0.78, 0.32, 1.0], 0.25, 0.6);
      } else if (moveNum === 2) {
        // Move 2: VOID RUSH holdable 5s rush (AI triggers timed rush)
        SFX.slash();
        killer.rotY = angToP;
        killer.lungeAng = angToP;
        killer.voidRushActive = true;
        killer.voidRushElapsed = 0;
        killer.voidRushMax = 5.0;
        killer.voidRushHeld = true;
        killer.voidRushAiDur = 1.8;
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.3, projY, killer.z + Math.cos(angToP) * 1.3, angToP, -0.30, [0.78, 0.32, 1.0], 1.45);
      } else {
        // Move 1: NOVA void star orb that explodes and pulls survivors inward
        SFX.proj();
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.0, projY, killer.z + Math.cos(angToP) * 1.0, angToP, 0.4, [0.78, 0.32, 1.0], 1.05);
        projectiles.push({
          x: killer.x, y: projY, z: killer.z,
          vx: Math.sin(angToP) * 18.5, vz: Math.cos(angToP) * 18.5,
          life: 1.5, color: [0.72, 0.26, 1.0], coreColor: [0.95, 0.85, 1.0], dmg: 22, kind: "nova", rotY: angToP, roll: 0, slow: true, pullRadius: 7.5
        });
      }
    } else if (activeKillerDef.id === "guest666") {
      if (moveNum === 3) {
        // Move 3: BLOOD HUNT frenzy
        SFX.skill();
        killer.bloodHuntTimer = 8.5;
        killer.bloodMeter = 0;
        killer.speedBoostTimer = 8.5;
        revealAllSurvivors(8.5);
        for (var bhP = 0; bhP < 18; bhP++) spawnParticle3d(killer.x, killer.y + 1.4, killer.z, (Math.random()-0.5)*7, 2.5+Math.random()*2, (Math.random()-0.5)*7, [1.0, 0.12, 0.16], 0.26, 0.6);
      } else if (moveNum === 2) {
        // Move 2: DEMONIC PURSUIT pounce lunge
        SFX.slash();
        killer.lungeTimer = 0.65;
        killer.lungeAng = angToP;
        killer.lungeDmg = 34;
        killer.lungeKind = "pursuit";
        if (killer.onGround) { killer.vy = 5.4; killer.onGround = false; }
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.4, projY, killer.z + Math.cos(angToP) * 1.4, angToP, 0.42, [1.0, 0.12, 0.16], 1.55);
      } else {
        // Move 1: INFERNAL CRY piercing mark + Blood gain
        SFX.slash();
        killer.bloodMeter = Math.min(100, (killer.bloodMeter || 0) + 15);
        var slantG6 = (Math.random() < 0.5 ? 0.50 : -0.50);
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.3, projY + 0.08, killer.z + Math.cos(angToP) * 1.3, angToP, slantG6, [1.0, 0.14, 0.18], 1.45);
        projectiles.push({
          x: killer.x + Math.sin(angToP) * 0.9, y: projY, z: killer.z + Math.cos(angToP) * 0.9,
          vx: Math.sin(angToP) * 18.5, vz: Math.cos(angToP) * 18.5,
          life: 2.2, color: [1.0, 0.14, 0.18], coreColor: [1.0, 0.72, 0.72], dmg: 20, kind: "slashLine", rotY: angToP, roll: slantG6, slow: true, passWalls: true, reveal: 6.0
        });
      }
    } else if (activeKillerDef.id === "nosferatu") {
      if (moveNum === 3) {
        // Move 3: BLOODHOOK grapple + Cataclysm blood puddles
        SFX.slash();
        for (var ct = 0; ct < 3; ct++) {
          var ctPos = resolveCircleCollisions(killer.x + Math.sin(angToP) * (2.5 + ct * 2.6), killer.z + Math.cos(angToP) * (2.5 + ct * 2.6), 0.35, killer.y);
          if (killerHazards.length >= 16) killerHazards.shift();
          killerHazards.push({ kind: "cataclysm", x: ctPos.x, y: getFloorY(ctPos.x, ctPos.z, killer.y), z: ctPos.z, life: 10.0, r: 2.2 });
        }
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.2, projY, killer.z + Math.cos(angToP) * 1.2, angToP, 0.1, [0.95, 0.16, 0.34], 1.3);
        projectiles.push({
          x: killer.x + Math.sin(angToP) * 0.9, y: projY, z: killer.z + Math.cos(angToP) * 0.9,
          vx: Math.sin(angToP) * 23.0, vz: Math.cos(angToP) * 23.0,
          life: 1.5, color: [0.95, 0.12, 0.28], coreColor: [1.0, 0.85, 0.9], dmg: 22, kind: "bloodhook", rotY: angToP, roll: 0, slow: true, pullToKiller: true, helpless: 3.5
        });
      } else if (moveNum === 2) {
        // Move 2: ASCENSION bat-flight + Night Dive slam
        SFX.skill();
        killer.ascensionTimer = 2.6;
        killer.rotY = angToP;
        spawnSlashArc(killer.x, projY + 0.4, killer.z, angToP, 0, [0.95, 0.14, 0.32], 1.5);
      } else {
        // Move 1: HUNTER'S FEAST 3 homing Crimson Blood Bats
        SFX.skill();
        var batOff = [-0.28, 0, 0.28];
        for (var bfi = 0; bfi < batOff.length; bfi++) {
          var ba = angToP + batOff[bfi];
          var bx0 = killer.x + Math.sin(ba) * 1.05, bz0 = killer.z + Math.cos(ba) * 1.05;
          for (var bsp = 0; bsp < 5; bsp++) {
            spawnParticle3d(bx0, projY + 0.15, bz0, (Math.random() - 0.5) * 3.5, 1.2 + Math.random() * 1.5, (Math.random() - 0.5) * 3.5, [0.95, 0.14, 0.32], 0.16, 0.36);
          }
          projectiles.push({
            x: bx0, y: projY + 0.08, z: bz0,
            vx: Math.sin(ba) * 15.8, vz: Math.cos(ba) * 15.8,
            life: 2.8, color: [0.95, 0.14, 0.32], coreColor: [1.0, 0.72, 0.84], dmg: 16, kind: "bloodBat", rotY: ba, flapSeed: bfi * 2.1, slow: false, homing: true, reveal: 5.0
          });
        }
      }
    } else {
      if (moveNum === 3) {
        // 1x1x1x1 Move 3: UNSTABLE EYE + Rejuvenate the Rotten
        SFX.skill();
        revealAllSurvivors(6.0);
        killer.speedBoostTimer = 4.5;
        for (var rzi = 0; rzi < 2; rzi++) {
          var rzAng = angToP + (rzi === 0 ? -0.7 : 0.7);
          var rzPos = resolveCircleCollisions(killer.x + Math.sin(rzAng) * 2.4, killer.z + Math.cos(rzAng) * 2.4, 0.55, killer.y);
          if (killerMinions.length >= 4) killerMinions.shift();
          killerMinions.push({ kind: "rotten", x: rzPos.x, y: getFloorY(rzPos.x, rzPos.z, killer.y), z: rzPos.z, rotY: rzAng, life: 16.0, walkPhase: 0, atkCd: 0 });
          for (var rzp = 0; rzp < 8; rzp++) spawnParticle3d(rzPos.x, killer.y + 1.0, rzPos.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [0.22, 1.0, 0.35], 0.20, 0.45);
        }
      } else if (moveNum === 2) {
        // Move 2: MASS INFECTION 3-way green shockwave spread
        SFX.slash();
        var fanOffsets = [-0.24, 0, 0.24];
        for (var fi = 0; fi < fanOffsets.length; fi++) {
          var fa = angToP + fanOffsets[fi];
          var slantF = fi === 0 ? -0.52 : (fi === 2 ? 0.52 : 0.28);
          spawnSlashArc(killer.x + Math.sin(fa) * 1.3, projY + 0.08, killer.z + Math.cos(fa) * 1.3, fa, slantF, [0.22, 1.0, 0.35], 1.25);
          projectiles.push({
            x: killer.x + Math.sin(fa) * 0.9, y: projY, z: killer.z + Math.cos(fa) * 0.9,
            vx: Math.sin(fa) * 16.8, vz: Math.cos(fa) * 16.8,
            life: 2.3, color: [0.22, 1.0, 0.35], coreColor: [0.85, 1.0, 0.85], dmg: 22, kind: "slashLine", rotY: fa, roll: slantF, slow: false, bleed: 3.5
          });
        }
      } else {
        // Move 1: ENTANGLEMENT reeling Venomshank line
        SFX.slash();
        var slantAngle = (Math.random() < 0.5 ? 0.54 : -0.54);
        spawnSlashArc(killer.x + Math.sin(angToP) * 1.3, projY + 0.08, killer.z + Math.cos(angToP) * 1.3, angToP, slantAngle, [0.22, 1.0, 0.35], 1.4);
        projectiles.push({
          x: killer.x + Math.sin(angToP) * 0.9, y: projY, z: killer.z + Math.cos(angToP) * 0.9,
          vx: Math.sin(angToP) * 17.8, vz: Math.cos(angToP) * 17.8,
          life: 2.5, color: [0.22, 1.0, 0.35], coreColor: [0.85, 1.0, 0.85], dmg: 20, kind: "slashLine", rotY: angToP, roll: slantAngle, slow: true, entangle: true, pullToKiller: true
        });
      }
    }
  }

  // ---- Update Simulation ----
  var genAudioTimer = 0;

  function update(dt) {
    for (var pi = particles3d.length - 1; pi >= 0; pi--) {
      var pt = particles3d[pi];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.z += pt.vz * dt;
      pt.vy -= 8 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles3d.splice(pi, 1);
    }
    for (var sa = slashArcs.length - 1; sa >= 0; sa--) {
      slashArcs[sa].life -= dt;
      if (slashArcs[sa].life <= 0) slashArcs.splice(sa, 1);
    }

    if (state !== "PLAYING") return;

    runTime += dt;
    for (var bw = 0; bw < builderWalls.length; bw++) {
      if (builderWalls[bw].hitFlash > 0) builderWalls[bw].hitFlash = Math.max(0, builderWalls[bw].hitFlash - dt);
    }
    for (var btI = 0; btI < builderTurrets.length; btI++) {
      var btT = builderTurrets[btI];
      if (btT.hitFlash > 0) btT.hitFlash = Math.max(0, btT.hitFlash - dt);
      if (btT.activeGlow > 0) btT.activeGlow = Math.max(0, btT.activeGlow - dt);
      if (btT.fireCd > 0) btT.fireCd = Math.max(0, btT.fireCd - dt);
      var dTK = Math.hypot(killer.x - btT.x, killer.z - btT.z);
      if (dTK <= btT.radius && hasLineOfSight(btT.x, btT.z, killer.x, killer.z)) {
        var aimTK = Math.atan2(killer.x - btT.x, killer.z - btT.z);
        btT.rotY += angleDiff(btT.rotY, aimTK) * Math.min(1, dt * 12);
        btT.activeGlow = 0.25;
        if (btT.fireCd <= 0) {
          btT.fireCd = 0.72;
          SFX.proj();
          survivorBolts.push({
            x: btT.x + Math.sin(aimTK) * 0.65,
            y: (btT.y || 0) + 1.02,
            z: btT.z + Math.cos(aimTK) * 0.65,
            vx: Math.sin(aimTK) * 26,
            vz: Math.cos(aimTK) * 26,
            life: 0.9,
            color: [0.22, 0.92, 1.0],
            stun: 0,
            slow: 1.75,
            fromTurret: btT
          });
        }
      } else {
        btT.rotY += dt * 0.9;
      }
    }

    for (var sm = smokeClouds.length - 1; sm >= 0; sm--) {
      smokeClouds[sm].life -= dt;
      if (smokeClouds[sm].life <= 0) smokeClouds.splice(sm, 1);
    }

    if (player.invuln > 0) player.invuln -= dt;
    if (player.hitBoost > 0) player.hitBoost -= dt;
    if (player.dashTimer > 0) player.dashTimer -= dt;
    if (player.slateskinTimer > 0) player.slateskinTimer -= dt;
    if (player.shieldTimer > 0) player.shieldTimer -= dt;
    if (player.invisTimer > 0) player.invisTimer -= dt;
    if (player.stealthTimer > 0) player.stealthTimer -= dt;
    if (player.sk8Timer > 0) {
      player.sk8Timer = Math.max(0, player.sk8Timer - dt);
      if (player.sk8Timer <= 0) {
        player.sk8BounceTimer = 0;
        player.sk8BounceCount = 0;
      }
    }
    if (player.sk8BounceCd > 0) player.sk8BounceCd = Math.max(0, player.sk8BounceCd - dt);
    if (player.sk8BounceTimer > 0) player.sk8BounceTimer = Math.max(0, player.sk8BounceTimer - dt);
    if (player.chargeTimer > 0) player.chargeTimer -= dt;
    if (player.slowTimer > 0) player.slowTimer -= dt;
    if (player.bleedTimer > 0) player.bleedTimer = Math.max(0, player.bleedTimer - dt);
    if (player.burnTimer > 0) player.burnTimer = Math.max(0, player.burnTimer - dt);
    if (player.helplessTimer > 0) player.helplessTimer = Math.max(0, player.helplessTimer - dt);
    if (player.revealTimer > 0) player.revealTimer = Math.max(0, player.revealTimer - dt);
    if (player.hallucination > 0) player.hallucination = Math.max(0, player.hallucination - dt * 0.12);
    if (playAs === "survivor" && (player.bleedTimer > 0 || player.burnTimer > 0)) {
      player.dotTick = (player.dotTick || 0) + dt;
      if (player.dotTick >= 0.9) {
        player.dotTick = 0;
        var pDot = (player.bleedTimer > 0 ? 3 : 0) + (player.burnTimer > 0 ? 3 : 0);
        if (player.bleedTimer > 0) {
          player.hp = Math.max(0, player.hp - pDot);
          if (player.hp <= 0) { damagePlayer(1); return; }
        } else {
          player.hp = Math.max(1, player.hp - pDot);
        }
        spawnParticle3d(player.x, player.y + 1.1, player.z, (Math.random()-0.5)*2, 1.8, (Math.random()-0.5)*2, player.burnTimer > 0 ? [1.0, 0.45, 0.12] : [0.95, 0.12, 0.14], 0.16, 0.35);
      }
    } else {
      player.dotTick = 0;
    }
    if (player.entangleStunTimer > 0) {
      player.entangleStunTimer = Math.max(0, player.entangleStunTimer - dt);
      if (Math.random() < 0.4) spawnParticle3d(player.x + (Math.random()-0.5)*0.8, player.y + 0.8 + Math.random()*0.7, player.z + (Math.random()-0.5)*0.8, 0, 1.2, 0, [0.22, 1.0, 0.35], 0.16, 0.35);
    }
    if (player.skillCd > 0) player.skillCd = Math.max(0, player.skillCd - dt);
    if (player.skill2Cd > 0) player.skill2Cd = Math.max(0, player.skill2Cd - dt);
    if (player.warpTimer > 0) {
      player.warpTimer -= dt;
      if (Math.random() < 0.45) {
        spawnParticle3d(player.x + (Math.random()-0.5)*0.9, player.y + 0.6 + Math.random()*1.1, player.z + (Math.random()-0.5)*0.9, (Math.random()-0.5)*1.6, 2.2, (Math.random()-0.5)*1.6, [0.28, 0.92, 1.0], 0.16, 0.38);
      }
      if (player.warpTimer <= 0) {
        player.warpTimer = 0;
        var bestSpot = { x: activeMapDef.playerSpawn[0], z: activeMapDef.playerSpawn[1] };
        var bestDist = Math.hypot(bestSpot.x - killer.x, bestSpot.z - killer.z);
        for (var wGi = 0; wGi < activeMapDef.genSpots.length; wGi++) {
          var wGs = activeMapDef.genSpots[wGi];
          var dK = Math.hypot(wGs[0] - killer.x, wGs[1] - killer.z);
          if (dK > bestDist) { bestDist = dK; bestSpot = { x: wGs[0], z: wGs[1] }; }
        }
        var safeSpot = resolveCircleCollisions(bestSpot.x + 2.2, bestSpot.z + 2.2, 0.55, 0);
        player.x = safeSpot.x; player.z = safeSpot.z;
        player.y = getFloorY(player.x, player.z, 0); player.vy = 0;
        SFX.genDone();
        for (var w7 = 0; w7 < 14; w7++) spawnParticle3d(player.x, player.y + 1.2, player.z, (Math.random()-0.5)*5, 2.5, (Math.random()-0.5)*5, [0.28, 0.92, 1.0], 0.22, 0.55);
      }
    }
    if (player.pulseTimer > 0) player.pulseTimer -= dt;
    if (killer.stunTimer > 0) {
      killer.stunTimer = Math.max(0, killer.stunTimer - dt);
      if (killer.stunTimer <= 0) killer.stunImmunityTimer = 3.0;
    } else if (killer.stunImmunityTimer > 0) {
      killer.stunImmunityTimer = Math.max(0, killer.stunImmunityTimer - dt);
    }
    if (killer.slowTimer > 0) killer.slowTimer = Math.max(0, killer.slowTimer - dt);
    if (killer.lungeTimer > 0) killer.lungeTimer = Math.max(0, killer.lungeTimer - dt);
    if (killer.activeMoveFlash > 0) killer.activeMoveFlash = Math.max(0, killer.activeMoveFlash - dt);
    if (killer.attackCd > 0) killer.attackCd -= dt;
    if (killer.rageTimer > 0) killer.rageTimer = Math.max(0, killer.rageTimer - dt);
    if (killer.unstoppableTimer > 0) killer.unstoppableTimer = Math.max(0, killer.unstoppableTimer - dt);
    if (killer.speedBoostTimer > 0) killer.speedBoostTimer = Math.max(0, killer.speedBoostTimer - dt);
    if (killer.bloodHuntTimer > 0) killer.bloodHuntTimer = Math.max(0, killer.bloodHuntTimer - dt);

    // John Doe Move 1: Corrupt Energy steerable spike wall wave
    if (killer.corruptSpikeRemaining > 0) {
      killer.corruptSpikeTimer -= dt;
      if (killer.corruptSpikeTimer <= 0) {
        killer.corruptSpikeTimer = 0.11;
        killer.corruptSpikeRemaining--;
        if (playAs === "killer") {
          var aimSp = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
          killer.corruptSpikeAng += Math.max(-0.35, Math.min(0.35, angleDiff(killer.corruptSpikeAng, aimSp)));
        }
        var spLim = (activeLimit || 62) - 4;
        var spX = Math.max(-spLim, Math.min(spLim, killer.corruptSpikeX));
        var spZ = Math.max(-spLim, Math.min(spLim, killer.corruptSpikeZ));
        var spY = getFloorY(spX, spZ, killer.y);
        if (killerHazards.length >= 18) killerHazards.shift();
        killerHazards.push({ kind: "spike", x: spX, y: spY, z: spZ, life: 10.0, r: 1.45, hitCd: 0 });
        SFX.hit();
        for (var csp = 0; csp < 8; csp++) spawnParticle3d(spX, spY + 1.2, spZ, (Math.random()-0.5)*4, 3+Math.random()*2, (Math.random()-0.5)*4, [1.0, 0.22, 0.14], 0.22, 0.45);
        if (playAs === "survivor" && player.invuln <= 0 && Math.hypot(player.x - spX, player.z - spZ) < 1.85) {
          damagePlayer(18);
          player.slowTimer = Math.max(player.slowTimer, 1.5);
        }
        for (var csb = 0; csb < survivorBots.length; csb++) {
          var sbc = survivorBots[csb];
          if (sbc.alive && !sbc.escaped && sbc.invuln <= 0 && Math.hypot(sbc.x - spX, sbc.z - spZ) < 1.85) {
            damageBot(sbc, 18);
            sbc.slowTimer = Math.max(sbc.slowTimer, 1.5);
          }
        }
        killer.corruptSpikeX += Math.sin(killer.corruptSpikeAng) * 2.55;
        killer.corruptSpikeZ += Math.cos(killer.corruptSpikeAng) * 2.55;
      }
    }

    // Update Killer Hazards (Corrupt Spikes, Digital Footprints, Cataclysm Pools, Blood Orbs)
    for (var hzi = killerHazards.length - 1; hzi >= 0; hzi--) {
      var hz = killerHazards[hzi];
      hz.life -= dt;
      if (hz.hitCd > 0) hz.hitCd = Math.max(0, hz.hitCd - dt);
      if (hz.kind === "bloodorb") {
        if (activeKillerDef.id === "guest666" && Math.hypot(killer.x - hz.x, killer.z - hz.z) < 2.4) {
          killer.bloodMeter = Math.min(100, (killer.bloodMeter || 0) + 22);
          killer.skillTimer = Math.max(0, killer.skillTimer - 1.4);
          killer.skill2Timer = Math.max(0, killer.skill2Timer - 1.4);
          killer.skill3Timer = Math.max(0, killer.skill3Timer - 1.4);
          SFX.genDone();
          for (var bop = 0; bop < 8; bop++) spawnParticle3d(hz.x, hz.y + 0.6, hz.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [1.0, 0.14, 0.18], 0.18, 0.4);
          killerHazards.splice(hzi, 1);
          continue;
        }
      } else {
        var hzVictims = [];
        if (playAs === "survivor") hzVictims.push(player);
        for (var hvb = 0; hvb < survivorBots.length; hvb++) {
          if (survivorBots[hvb].alive && !survivorBots[hvb].escaped) hzVictims.push(survivorBots[hvb]);
        }
        for (var hvi = 0; hvi < hzVictims.length; hvi++) {
          var hv = hzVictims[hvi];
          var dHz = Math.hypot(hv.x - hz.x, hv.z - hz.z);
          if (dHz < hz.r && Math.abs(hv.y - hz.y) < 2.2) {
            if (hz.kind === "spike") {
              var pushAng = Math.atan2(hv.x - hz.x, hv.z - hz.z);
              var pushed = resolveCircleCollisions(hz.x + Math.sin(pushAng) * (hz.r + 0.25), hz.z + Math.cos(pushAng) * (hz.r + 0.25), 0.55, hv.y);
              hv.x = pushed.x; hv.z = pushed.z;
              hv.slowTimer = Math.max(hv.slowTimer || 0, 1.2);
              if (hz.hitCd <= 0 && hv.invuln <= 0) {
                hz.hitCd = 0.85;
                if (hv === player) damagePlayer(12);
                else damageBot(hv, 12);
              }
            } else if (hz.kind === "footprint") {
              hv.slowTimer = Math.max(hv.slowTimer || 0, 2.8);
              hv.revealTimer = Math.max(hv.revealTimer || 0, 4.5);
              killer.speedBoostTimer = Math.max(killer.speedBoostTimer || 0, 3.0);
              if (hz.hitCd <= 0 && hv.invuln <= 0) {
                hz.hitCd = 1.6;
                if (hv === player) damagePlayer(10);
                else damageBot(hv, 10);
              }
            } else if (hz.kind === "cataclysm") {
              hv.slowTimer = Math.max(hv.slowTimer || 0, 1.5);
              hv.bleedTimer = Math.max(hv.bleedTimer || 0, 2.5);
            }
          }
        }
      }
      if (hz.life <= 0) killerHazards.splice(hzi, 1);
    }

    // Update Killer Minions (c00lkidd Pizza Clones & 1x1x1x1 Rotten Zombies)
    for (var mni = killerMinions.length - 1; mni >= 0; mni--) {
      var mn = killerMinions[mni];
      mn.life -= dt;
      if (mn.atkCd > 0) mn.atkCd = Math.max(0, mn.atkCd - dt);
      var mTarget = null, mBestD = 999;
      if (playAs === "survivor") { mTarget = player; mBestD = Math.hypot(player.x - mn.x, player.z - mn.z); }
      for (var mbi = 0; mbi < survivorBots.length; mbi++) {
        var mb = survivorBots[mbi];
        if (mb.alive && !mb.escaped) {
          var mbD = Math.hypot(mb.x - mn.x, mb.z - mn.z);
          if (mbD < mBestD) { mBestD = mbD; mTarget = mb; }
        }
      }
      if (mTarget) {
        var mAng = Math.atan2(mTarget.x - mn.x, mTarget.z - mn.z);
        mn.rotY += angleDiff(mn.rotY, mAng) * Math.min(1, dt * 10);
        var mSpd = mn.kind === "pizzaClone" ? 7.6 : 6.9;
        var mPrevX = mn.x, mPrevZ = mn.z;
        var mPos = resolveCircleCollisions(mn.x + Math.sin(mAng) * mSpd * dt, mn.z + Math.cos(mAng) * mSpd * dt, 0.52, mn.y);
        mn.x = mPos.x; mn.z = mPos.z;
        mn.y = getFloorY(mn.x, mn.z, mn.y);
        var mDistMoved = Math.hypot(mn.x - mPrevX, mn.z - mPrevZ);
        if (mDistMoved > 0.001) mn.walkPhase += mDistMoved * 1.55;
        else mn.walkPhase = relaxWalkPhase(mn.walkPhase, dt);
        if (mBestD < 1.85 && mn.atkCd <= 0 && mTarget.invuln <= 0) {
          mn.atkCd = 1.65;
          SFX.slash();
          mTarget.revealTimer = Math.max(mTarget.revealTimer || 0, 4.0);
          if (mn.kind === "pizzaClone") mTarget.burnTimer = Math.max(mTarget.burnTimer || 0, 3.5);
          else { mTarget.bleedTimer = Math.max(mTarget.bleedTimer || 0, 3.5); mTarget.slowTimer = Math.max(mTarget.slowTimer || 0, 1.2); }
          if (mTarget === player) damagePlayer(15);
          else damageBot(mTarget, 15);
          if (mn.kind === "pizzaClone") mn.life = 0;
        }
      }
      if (mn.life <= 0) {
        for (var mdp = 0; mdp < 6; mdp++) spawnParticle3d(mn.x, mn.y + 1.0, mn.z, (Math.random()-0.5)*3, 2, (Math.random()-0.5)*3, mn.kind === "pizzaClone" ? [1.0, 0.25, 0.14] : [0.22, 1.0, 0.35], 0.16, 0.35);
        killerMinions.splice(mni, 1);
      }
    }

    // Advance Killer Animation State Machine
    if (killer.animTimer > 0) {
      killer.animTimer -= dt;
      if (killer.animState === "SKILL_WINDUP") {
        if (Math.random() < 0.65) {
          spawnParticle3d(killer.x, killer.y + 1.5, killer.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, activeKillerDef.visor, 0.16, 0.28);
        }
        if (killer.animTimer <= 0) {
          killer.animState = "SKILL_SLASH";
          killer.animTimer = 0.42;
          fireKillerSkill(killer.pendingSkillNum || 1, killer.pendingSkillAng);
        }
      } else if (killer.animTimer <= 0) {
        killer.animState = "NONE";
      }
    }

    // Camera damping
    if (keys["q"]) targetYaw -= 2.2 * dt;
    if (keys["r"]) targetYaw += 2.2 * dt;
    var camBlend = 1 - Math.exp(-24 * dt);
    camYaw += (targetYaw - camYaw) * camBlend;
    camPitch += (targetPitch - camPitch) * camBlend;

    if (playAs === "survivor") {
      // Survivor Movement, Crouch (C), Jump (Space) & Stamina
      player.crouching = !!(keys["c"] || player.crouchToggle);
      if (player.crouching && !player.onGround) player.crouching = false;

      var inF = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0);
      var inR = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);

      var wantsSprint = !player.crouching && (keys["shift"] || keys["sprint_btn"]) && (inF !== 0 || inR !== 0) && player.stamina > 0.5 && player.exhaustTimer <= 0;
      if (wantsSprint) {
        player.stamina = Math.max(0, player.stamina - 18 * dt);
        if (player.stamina <= 0.5) player.exhaustTimer = 1.2;
      } else {
        if (player.exhaustTimer > 0) player.exhaustTimer -= dt;
        else player.stamina = Math.min(100, player.stamina + 20 * dt);
      }

      var fx = Math.sin(camYaw), fz = -Math.cos(camYaw);
      var rx = -fz, rz = fx;
      var mx = fx * inF + rx * inR;
      var mz = fz * inF + rz * inR;
      var mLen = Math.hypot(mx, mz);

      player.repairing = false;
      var pPrevX = player.x, pPrevZ = player.z;
      if (player.entangleStunTimer > 0) {
        player.chargeTimer = 0;
      } else if (player.chargeTimer > 0) {
        var chPos = resolveCircleCollisions(
          player.x + Math.sin(player.chargeAng) * 15.2 * dt,
          player.z + Math.cos(player.chargeAng) * 15.2 * dt,
          0.55,
          player.y
        );
        player.x = chPos.x;
        player.z = chPos.z;
        player.rotY = player.chargeAng;
        if (Math.hypot(player.x - killer.x, player.z - killer.z) < 2.0 && Math.abs(player.y - killer.y) < 2.2) {
          if (applyKillerStun(1.0 + Math.random() * 1.5, false)) {
            var kPush = resolveCircleCollisions(killer.x + Math.sin(player.chargeAng) * 1.8, killer.z + Math.cos(player.chargeAng) * 1.8, 0.65, killer.y);
            killer.x = kPush.x; killer.z = kPush.z;
            killer.slowTimer = 1.8;
          }
          player.chargeTimer = 0;
          SFX.genDone();
          for (var chS = 0; chS < 8; chS++) {
            spawnParticle3d(killer.x, killer.y + 1.2, killer.z, (Math.random()-0.5)*5, 2, (Math.random()-0.5)*5, [0.45, 0.7, 1.0], 0.2, 0.45);
          }
        }
      } else if (mLen > 0.01 || (player.sk8Timer > 0 && !player.crouching && player.sk8BounceTimer > 0)) {
        var speed = player.crouching ? 3.8 : (wantsSprint ? 9.6 : 6.2);
        if (player.sk8Timer > 0 && !player.crouching) speed = 13.4;
        else if (player.dashTimer > 0 && !player.crouching) speed = 12.6;
        if (player.hitBoost > 0 && !player.crouching) speed = Math.max(speed, 11.4);
        if (player.slowTimer > 0) speed *= 0.68;

        var stepVx = 0, stepVz = 0;
        if (mLen > 0.01) {
          mx /= mLen; mz /= mLen;
          stepVx = mx * speed;
          stepVz = mz * speed;
        }
        if (player.sk8Timer > 0 && !player.crouching && player.sk8BounceTimer > 0) {
          var bBlend = Math.min(1, player.sk8BounceTimer / 0.28);
          stepVx = stepVx * (1 - bBlend * 0.78) + player.sk8BounceVx * bBlend;
          stepVz = stepVz * (1 - bBlend * 0.78) + player.sk8BounceVz * bBlend;
        }

        var nextPos = resolveCircleCollisions(player.x + stepVx * dt, player.z + stepVz * dt, 0.55, player.y);
        player.x = nextPos.x;
        player.z = nextPos.z;

        if (nextPos.hitWall && player.sk8Timer > 0 && !player.crouching && player.sk8BounceCd <= 0 && (player.sk8BounceCount || 0) < 5) {
          var inMag = Math.hypot(stepVx, stepVz);
          var inDirX = inMag > 0.01 ? (stepVx / inMag) : Math.sin(player.rotY);
          var inDirZ = inMag > 0.01 ? (stepVz / inMag) : Math.cos(player.rotY);
          var wNx = nextPos.hitNx, wNz = nextPos.hitNz;
          var dot = inDirX * wNx + inDirZ * wNz;
          var rflX = dot < -0.05 ? (inDirX - 2 * dot * wNx) : wNx;
          var rflZ = dot < -0.05 ? (inDirZ - 2 * dot * wNz) : wNz;
          var rflLen = Math.hypot(rflX, rflZ) || 1;
          rflX /= rflLen; rflZ /= rflLen;

          player.sk8BounceVx = rflX * 15.2;
          player.sk8BounceVz = rflZ * 15.2;
          player.sk8BounceTimer = 0.28;
          player.sk8BounceCd = 0.34;
          player.sk8BounceCount = (player.sk8BounceCount || 0) + 1;
          player.sk8Timer = Math.min(4.8, player.sk8Timer + 1.15);
          if (player.onGround) {
            player.vy = 4.0;
            player.onGround = false;
          }
          player.rotY = Math.atan2(rflX, rflZ);
          SFX.bounce();
          for (var vb = 0; vb < 10; vb++) {
            spawnParticle3d(player.x - wNx * 0.3, player.y + 0.35, player.z - wNz * 0.3, (rflX + (Math.random()-0.5)*0.9)*4.5, 1.5 + Math.random()*2.5, (rflZ + (Math.random()-0.5)*0.9)*4.5, vb % 2 === 0 ? [1.0, 0.28, 0.72] : [0.22, 0.92, 1.0], 0.18, 0.42);
          }
        } else if (Math.hypot(stepVx, stepVz) > 0.01) {
          player.rotY += angleDiff(player.rotY, Math.atan2(stepVx, stepVz)) * Math.min(1, dt * 14);
        }
      }

      // Vertical Physics (Jump + Walkable Ramps & Elevated Decks)
      var pFloor = getFloorY(player.x, player.z, player.y);
      if (!player.onGround || player.y > pFloor + 0.05 || player.vy > 0) {
        player.vy -= 22.5 * dt;
        player.y += player.vy * dt;
        var landFloor = getFloorY(player.x, player.z, player.y);
        if (player.y <= landFloor) {
          player.y = landFloor;
          player.vy = 0;
          player.onGround = true;
        }
      } else {
        player.y = pFloor;
        player.vy = 0;
        player.onGround = true;
      }

      var pDistMoved = Math.hypot(player.x - pPrevX, player.z - pPrevZ);
      if (player.onGround && player.entangleStunTimer <= 0 && !player.sk8Timer && pDistMoved > 0.001) {
        player.walkPhase += pDistMoved * 1.45;
      } else {
        player.walkPhase = relaxWalkPhase(player.walkPhase, dt);
      }

      // Repair Generators
      var nearGen = null;
      for (var gi = 0; gi < generators.length; gi++) {
        var gn = generators[gi];
        if (!gn.done && Math.hypot(player.x - gn.x, player.z - gn.z) < 3.0) {
          nearGen = gn;
          break;
        }
      }

      var promptBox = document.getElementById("prompt-box");
      var promptText = document.getElementById("prompt-text");
      var repairTrack = document.getElementById("repair-track");
      var repairFill = document.getElementById("repair-fill");

      if (nearGen) {
        promptBox.classList.add("visible");
        repairTrack.style.display = "block";
        if (keys["e"] || keys["repair_btn"]) {
          player.repairing = true;
          var fixRate = role === "builder" ? 21 : 15;
          nearGen.progress = Math.min(100, nearGen.progress + fixRate * dt);
          genAudioTimer -= dt;
          if (genAudioTimer <= 0) {
            genAudioTimer = 0.25;
            SFX.genTick();
            spawnParticle3d(nearGen.x, 1.3, nearGen.z, (Math.random()-0.5)*3, 2.5, (Math.random()-0.5)*3, [1,0.85,0.2], 0.14, 0.35);
          }
          promptText.textContent = "REPAIRING GENERATOR... " + Math.floor(nearGen.progress) + "%";
          repairFill.style.width = nearGen.progress + "%";
          if (nearGen.progress >= 100) {
            nearGen.done = true;
            fixedCount++;
            SFX.genDone();
            if (fixedCount >= 4 && !gatesUnlocked) {
              gatesUnlocked = true;
              SFX.gatesOpen();
            }
          }
        } else {
          promptText.textContent = "HOLD [E] TO REPAIR (" + Math.floor(nearGen.progress) + "%)";
          repairFill.style.width = nearGen.progress + "%";
        }
      } else if (gatesUnlocked) {
        promptBox.classList.add("visible");
        repairTrack.style.display = "none";
        promptText.textContent = "GATES POWERED! ESCAPE NORTH OR SOUTH!";
      } else {
        promptBox.classList.remove("visible");
      }

      // Check Exit Gate Escape
      if (gatesUnlocked) {
        for (var ei = 0; ei < exitGates.length; ei++) {
          var eg = exitGates[ei];
          if (Math.abs(player.x - eg.x) < 3.2 && Math.abs(player.z - eg.z) < 2.4) {
            state = "ESCAPED";
            escapes++;
            if (bestEscape === 0 || runTime < bestEscape) bestEscape = runTime;
            safeSet("forsaken3d_escapes", String(escapes));
            safeSet("forsaken3d_best", String(bestEscape));
            SFX.escape();
            showEndMenu("ESCAPED " + activeMapDef.name + "!", "You outran " + activeKillerDef.name + " and escaped in " + runTime.toFixed(1) + "s.");
            return;
          }
        }
      }
    } else {
      // Playable Killer Controls (WASD, Shift Sprint, Space Jump, F/G/T Skills, E/Click Slash)
      if (killer.skillTimer > 0) killer.skillTimer = Math.max(0, killer.skillTimer - dt);
      if (killer.skill2Timer > 0) killer.skill2Timer = Math.max(0, killer.skill2Timer - dt);
      if (killer.skill3Timer > 0) killer.skill3Timer = Math.max(0, killer.skill3Timer - dt);

      var kPromptBox = document.getElementById("prompt-box");
      var kPromptText = document.getElementById("prompt-text");
      var kRepairTrack = document.getElementById("repair-track");
      if (gatesUnlocked) {
        kPromptBox.classList.add("visible");
        kRepairTrack.style.display = "none";
        kPromptText.textContent = "GATES POWERED! STOP SURVIVORS FROM ESCAPING!";
      } else {
        kPromptBox.classList.remove("visible");
      }

      var kInF = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0);
      var kInR = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
      var kWantsSprint = killer.stunTimer <= 0 && killer.lungeTimer <= 0 && !killer.voidRushActive && !killer.pursuitCharging && (keys["shift"] || keys["sprint_btn"]) && (kInF !== 0 || kInR !== 0) && killer.stamina > 0.5 && killer.exhaustTimer <= 0;
      killer.sprinting = kWantsSprint;
      if (killer.sprinting) {
        killer.stamina = Math.max(0, killer.stamina - (killer.rageTimer > 0 || killer.bloodHuntTimer > 0 ? 11 : 20) * dt);
        if (Math.random() < 0.35) spawnParticle3d(killer.x, killer.y + 0.3, killer.z, (Math.random()-0.5)*1.5, 1.2, (Math.random()-0.5)*1.5, activeKillerDef.visor, 0.16, 0.32);
        if (killer.stamina <= 0.5) { killer.sprinting = false; killer.exhaustTimer = 1.5; }
      } else {
        if (killer.exhaustTimer > 0) killer.exhaustTimer -= dt;
        else killer.stamina = Math.min(100, killer.stamina + 21 * dt);
      }

      var hkPrevX = killer.x, hkPrevZ = killer.z;
      if (killer.stunTimer > 0) {
        killer.lungeTimer = 0;
        killer.voidRushActive = false;
        killer.pursuitCharging = false;
        killer.ascensionTimer = 0;
      } else if (killer.voidRushActive) {
        // Noli Move 2: Holdable 5s Void Rush (steerable dash with half-circle timer)
        killer.voidRushElapsed += dt;
        var aimVR = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
        killer.lungeAng += angleDiff(killer.lungeAng, aimVR) * Math.min(1, dt * 3.8);
        killer.rotY = killer.lungeAng;
        var vrSpd = 15.6;
        var vrPrevX = killer.x, vrPrevZ = killer.z;
        var vrNext = resolveCircleCollisions(killer.x + Math.sin(killer.lungeAng) * vrSpd * dt, killer.z + Math.cos(killer.lungeAng) * vrSpd * dt, 0.65, killer.y);
        killer.x = vrNext.x;
        killer.z = vrNext.z;
        if (Math.random() < 0.8) spawnParticle3d(killer.x, killer.y + 1.1, killer.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, [0.78, 0.32, 1.0], 0.22, 0.32);
        for (var vwi = 0; vwi < builderWalls.length; vwi++) {
          var vw = builderWalls[vwi];
          var vwx = Math.max(vw.x0, Math.min(killer.x, vw.x1));
          var vwz = Math.max(vw.z0, Math.min(killer.z, vw.z1));
          if (Math.hypot(killer.x - vwx, killer.z - vwz) < 1.35) { damageBuilderWall(vw, 1); endVoidRush(null); break; }
        }
        if (killer.voidRushActive) {
          for (var vrHit = 0; vrHit < survivorBots.length; vrHit++) {
            var vrc = survivorBots[vrHit];
            if (vrc.alive && !vrc.escaped && vrc.invuln <= 0 && Math.hypot(vrc.x - killer.x, vrc.z - killer.z) < 1.95 && Math.abs(vrc.y - killer.y) < 2.2) {
              endVoidRush(vrc);
              break;
            }
          }
        }
        if (killer.voidRushActive && killer.voidRushElapsed > 0.25 && Math.hypot(killer.x - vrPrevX, killer.z - vrPrevZ) < vrSpd * dt * 0.20) {
          SFX.hit();
          endVoidRush(null);
        } else if (killer.voidRushActive && ((!killer.voidRushHeld && killer.voidRushElapsed >= 0.30) || killer.voidRushElapsed >= killer.voidRushMax)) {
          endVoidRush(null);
        }
      } else if (killer.pursuitCharging) {
        // Guest 666 Move 2: Holdable Demonic Pursuit charge -> pounce lunge
        killer.pursuitChargeElapsed += dt;
        var aimPC = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
        killer.rotY += angleDiff(killer.rotY, aimPC) * Math.min(1, dt * 10);
        var pcSpd = activeKillerDef.walkSpeed * 0.55;
        var kFxPC = Math.sin(camYaw), kFzPC = -Math.cos(camYaw);
        var kRxPC = -kFzPC, kRzPC = kFxPC;
        var pcmx = kFxPC * kInF + kRxPC * kInR;
        var pcmz = kFzPC * kInF + kRzPC * kInR;
        var pcmL = Math.hypot(pcmx, pcmz);
        if (pcmL > 0.01) {
          var pcN = resolveCircleCollisions(killer.x + (pcmx / pcmL) * pcSpd * dt, killer.z + (pcmz / pcmL) * pcSpd * dt, 0.65, killer.y);
          killer.x = pcN.x; killer.z = pcN.z;
        }
        if (Math.random() < 0.7) spawnParticle3d(killer.x, killer.y + 1.0, killer.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [1.0, 0.14, 0.18], 0.18, 0.35);
        if ((!killer.pursuitChargeHeld && killer.pursuitChargeElapsed >= 0.15) || killer.pursuitChargeElapsed >= 1.4) {
          var pFrac = Math.min(1, killer.pursuitChargeElapsed / 1.4);
          killer.pursuitCharging = false;
          killer.pursuitChargeHeld = false;
          killer.skill2Timer = activeKillerDef.skill2Cd;
          killer.lungeTimer = 0.45 + pFrac * 0.45;
          killer.lungeAng = aimPC;
          killer.lungeDmg = Math.round(28 + pFrac * 14);
          killer.lungeKind = "pursuit";
          if (killer.onGround) { killer.vy = 4.2 + pFrac * 2.5; killer.onGround = false; }
          SFX.slash();
          spawnSlashArc(killer.x + Math.sin(aimPC) * 1.4, killer.y + 1.38, killer.z + Math.cos(aimPC) * 1.4, aimPC, 0.42, [1.0, 0.12, 0.16], 1.55);
        }
      } else if (killer.ascensionTimer > 0) {
        // Nosferatu Move 2: Hovering bat flight -> Night Dive AoE slam
        killer.ascensionTimer -= dt;
        var ascAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
        var kFxA = Math.sin(camYaw), kFzA = -Math.cos(camYaw);
        var kRxA = -kFzA, kRzA = kFxA;
        var amx = kFxA * kInF + kRxA * kInR;
        var amz = kFzA * kInF + kRzA * kInR;
        var amLen = Math.hypot(amx, amz);
        if (amLen < 0.01) { amx = Math.sin(ascAng); amz = Math.cos(ascAng); } else { amx /= amLen; amz /= amLen; }
        var aNext = resolveCircleCollisions(killer.x + amx * 14.0 * dt, killer.z + amz * 14.0 * dt, 0.65, killer.y);
        killer.x = aNext.x; killer.z = aNext.z;
        killer.rotY += angleDiff(killer.rotY, Math.atan2(amx, amz)) * Math.min(1, dt * 12);
        var ascFloor = getFloorY(killer.x, killer.z, killer.y);
        killer.y += (ascFloor + 1.6 - killer.y) * Math.min(1, dt * 10);
        if (Math.random() < 0.6) spawnParticle3d(killer.x, killer.y + 0.5, killer.z, (Math.random()-0.5)*4, -0.5, (Math.random()-0.5)*4, [0.95, 0.14, 0.32], 0.18, 0.32);
        if (killer.ascensionTimer <= 0) {
          endAscensionDive();
        }
      } else if (killer.lungeTimer > 0) {
        var lSpdP = (activeKillerDef.id === "noli") ? 15.0 : ((activeKillerDef.id === "rascal") ? 15.4 : ((activeKillerDef.id === "guest666" || activeKillerDef.id === "nosferatu") ? 15.0 : 14.2));
        var lpPrevX = killer.x, lpPrevZ = killer.z;
        var lNextP = resolveCircleCollisions(killer.x + Math.sin(killer.lungeAng) * lSpdP * dt, killer.z + Math.cos(killer.lungeAng) * lSpdP * dt, 0.65, killer.y);
        killer.x = lNextP.x;
        killer.z = lNextP.z;
        killer.rotY = killer.lungeAng;
        if (Math.random() < 0.7) spawnParticle3d(killer.x, killer.y + 1.1, killer.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, activeKillerDef.visor, 0.20, 0.30);
        for (var plwi = 0; plwi < builderWalls.length; plwi++) {
          var plw = builderWalls[plwi];
          var plwx = Math.max(plw.x0, Math.min(killer.x, plw.x1));
          var plwz = Math.max(plw.z0, Math.min(killer.z, plw.z1));
          if (Math.hypot(killer.x - plwx, killer.z - plwz) < 1.35) { damageBuilderWall(plw, 1); killer.lungeTimer = 0; break; }
        }
        if (killer.lungeTimer > 0) {
          for (var plti = 0; plti < builderTurrets.length; plti++) {
            if (Math.hypot(killer.x - builderTurrets[plti].x, killer.z - builderTurrets[plti].z) < 1.5) { damageBuilderTurret(builderTurrets[plti], 1); killer.lungeTimer = 0; break; }
          }
        }
        if (killer.lungeTimer > 0 && killer.lungeKind === "walkspeed" && Math.hypot(killer.x - lpPrevX, killer.z - lpPrevZ) < lSpdP * dt * 0.22) {
          killer.lungeTimer = 0;
          applyKillerStun(1.0, true);
          SFX.hit();
        }
        if (killer.lungeTimer > 0) {
          for (var plh = 0; plh < survivorBots.length; plh++) {
            var plc = survivorBots[plh];
            if (plc.alive && !plc.escaped && plc.invuln <= 0 && Math.hypot(plc.x - killer.x, plc.z - killer.z) < 1.95 && Math.abs(plc.y - killer.y) < 2.2) {
              killer.animState = "MELEE_SLASH";
              killer.animTimer = 0.36;
              killer.lungeTimer = 0;
              killer.attackCd = 1.25;
              SFX.slash();
              spawnSlashArc(killer.x + Math.sin(killer.lungeAng) * 1.0, killer.y + 1.35, killer.z + Math.cos(killer.lungeAng) * 1.0, killer.lungeAng, 0.45, activeKillerDef.visor, 1.2);
              damageBot(plc, killer.lungeDmg);
              if (killer.lungeKind === "behead") plc.helplessTimer = Math.max(plc.helplessTimer || 0, 5.0);
              else if (killer.lungeKind === "walkspeed") plc.burnTimer = Math.max(plc.burnTimer || 0, 4.5);
              else if (killer.lungeKind === "gashing") plc.bleedTimer = Math.max(plc.bleedTimer || 0, 5.0);
              else if (killer.lungeKind === "pursuit") plc.bleedTimer = Math.max(plc.bleedTimer || 0, 3.5);
              killer.lungeKind = "";
              break;
            }
          }
        }
        if (killer.lungeTimer <= 0 && killer.lungeKind === "behead") {
          killer.slowTimer = Math.max(killer.slowTimer, 1.25);
          killer.lungeKind = "";
        }
      } else {
        var kFxC = Math.sin(camYaw), kFzC = -Math.cos(camYaw);
        var kRxC = -kFzC, kRzC = kFxC;
        var kmx = kFxC * kInF + kRxC * kInR;
        var kmz = kFzC * kInF + kRzC * kInR;
        var kmLen = Math.hypot(kmx, kmz);
        if (kmLen > 0.01) {
          kmx /= kmLen; kmz /= kmLen;
          var hkSpd = killer.sprinting ? activeKillerDef.sprintSpeed : activeKillerDef.walkSpeed;
          if (killer.rageTimer > 0) hkSpd *= 1.12;
          if (killer.speedBoostTimer > 0) hkSpd *= 1.16;
          if (killer.bloodHuntTimer > 0) hkSpd *= 1.14;
          if (killer.animState === "SKILL_WINDUP") hkSpd *= 0.35;
          if (killer.slowTimer > 0) hkSpd *= 0.65;
          var hkNext = resolveCircleCollisions(killer.x + kmx * hkSpd * dt, killer.z + kmz * hkSpd * dt, 0.65, killer.y);
          killer.x = hkNext.x;
          killer.z = hkNext.z;
          if (killer.animState !== "SKILL_WINDUP") killer.rotY += angleDiff(killer.rotY, Math.atan2(kmx, kmz)) * Math.min(1, dt * 14);
        }
      }

      if (killer.ascensionTimer <= 0) {
        var hkFloor = getFloorY(killer.x, killer.z, killer.y);
        if (!killer.onGround || killer.y > hkFloor + 0.05 || killer.vy > 0) {
          killer.vy -= 22.5 * dt;
          killer.y += killer.vy * dt;
          var hkLand = getFloorY(killer.x, killer.z, killer.y);
          if (killer.y <= hkLand) { killer.y = hkLand; killer.vy = 0; killer.onGround = true; }
        } else {
          killer.y = hkFloor;
          killer.vy = 0;
          killer.onGround = true;
        }
      }
      var hkDistMoved = Math.hypot(killer.x - hkPrevX, killer.z - hkPrevZ);
      if (killer.onGround && killer.stunTimer <= 0 && killer.ascensionTimer <= 0 && hkDistMoved > 0.001) {
        killer.walkPhase += hkDistMoved * 1.35;
      } else {
        killer.walkPhase = relaxWalkPhase(killer.walkPhase, dt);
      }
    }

    // Update 007n7 Decoy Clones
    for (var clI = clones.length - 1; clI >= 0; clI--) {
      var cl = clones[clI];
      cl.life -= dt;
      var clPrevX = cl.x, clPrevZ = cl.z;
      var clNext = resolveCircleCollisions(cl.x + Math.sin(cl.rotY) * 7.2 * dt, cl.z + Math.cos(cl.rotY) * 7.2 * dt, 0.55, cl.y);
      cl.x = clNext.x; cl.z = clNext.z;
      cl.y = getFloorY(cl.x, cl.z, cl.y);
      var clDistMoved = Math.hypot(cl.x - clPrevX, cl.z - clPrevZ);
      if (clDistMoved > 0.001) cl.walkPhase += clDistMoved * 1.45;
      else cl.walkPhase = relaxWalkPhase(cl.walkPhase, dt);
      if (cl.life <= 0) clones.splice(clI, 1);
    }

    // Update Taph Tripwires & Subspace Mines
    for (var trI = traps.length - 1; trI >= 0; trI--) {
      var tr = traps[trI];
      if (Math.hypot(killer.x - tr.x, killer.z - tr.z) < tr.r) {
        if (tr.kind === "wire") {
          killer.slowTimer = Math.max(killer.slowTimer, 2.8);
          SFX.hit();
          for (var wSp = 0; wSp < 10; wSp++) spawnParticle3d(tr.x, (tr.y || 0) + 0.6, tr.z, (Math.random()-0.5)*5, 2, (Math.random()-0.5)*5, [1.0, 0.25, 0.85], 0.18, 0.45);
        } else {
          killer.slowTimer = Math.max(killer.slowTimer, 3.0);
          applyKillerStun(2.0, false);
          SFX.slash();
          for (var mSp = 0; mSp < 16; mSp++) spawnParticle3d(tr.x, (tr.y || 0) + 0.9, tr.z, (Math.random()-0.5)*7, 3+Math.random()*2, (Math.random()-0.5)*7, [0.72, 0.22, 1.0], 0.24, 0.55);
        }
        traps.splice(trI, 1);
      }
    }

    // Update Survivor / Sentry Bolts
    for (var sbi = survivorBolts.length - 1; sbi >= 0; sbi--) {
      var sb = survivorBolts[sbi];
      sb.x += sb.vx * dt;
      sb.z += sb.vz * dt;
      sb.life -= dt;
      var sbHit = false;
      for (var cwi = 0; cwi < colliders.length; cwi++) {
        var cc = colliders[cwi];
        if (cc.h > 1.3 && sb.y < cc.h + 0.2 && sb.x >= cc.x0 && sb.x <= cc.x1 && sb.z >= cc.z0 && sb.z <= cc.z1) {
          sbHit = true; break;
        }
      }
      if (!sbHit && Math.hypot(sb.x - killer.x, sb.z - killer.z) < 1.25 && Math.abs(sb.y - (killer.y + 1.2)) < 1.6) {
        if (sb.stun > 0 && applyKillerStun(sb.stun, false)) {
          SFX.genDone();
        } else {
          SFX.hit();
        }
        if (sb.slow > 0) killer.slowTimer = Math.max(killer.slowTimer, sb.slow);
        if (sb.fromTurret && builderTurrets.indexOf(sb.fromTurret) !== -1) {
          killer.turretTarget = sb.fromTurret;
        }
        for (var bhSp = 0; bhSp < 8; bhSp++) spawnParticle3d(killer.x, killer.y + 1.2, killer.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, sb.color, 0.18, 0.42);
        sbHit = true;
      }
      if (sbHit || sb.life <= 0) survivorBolts.splice(sbi, 1);
    }

    // ---- Survivor Bots AI (teammates in Survivor mode / opponents in Killer mode) ----
    for (var bi = 0; bi < survivorBots.length; bi++) {
      var bot = survivorBots[bi];
      if (!bot.alive || bot.escaped) continue;
      if (bot.invuln > 0) bot.invuln -= dt;
      if (bot.hitBoost > 0) bot.hitBoost -= dt;
      if (bot.dashTimer > 0) bot.dashTimer -= dt;
      if (bot.slateskinTimer > 0) bot.slateskinTimer -= dt;
      if (bot.shieldTimer > 0) bot.shieldTimer -= dt;
      if (bot.invisTimer > 0) bot.invisTimer -= dt;
      if (bot.stealthTimer > 0) bot.stealthTimer -= dt;
      if (bot.sk8Timer > 0) {
        bot.sk8Timer = Math.max(0, bot.sk8Timer - dt);
        if (bot.sk8Timer <= 0) {
          bot.sk8BounceTimer = 0;
          bot.sk8BounceCount = 0;
        }
      }
      if (bot.sk8BounceCd > 0) bot.sk8BounceCd = Math.max(0, bot.sk8BounceCd - dt);
      if (bot.sk8BounceTimer > 0) bot.sk8BounceTimer = Math.max(0, bot.sk8BounceTimer - dt);
      if (bot.chargeTimer > 0) bot.chargeTimer -= dt;
      if (bot.slowTimer > 0) bot.slowTimer -= dt;
      if (bot.bleedTimer > 0) bot.bleedTimer = Math.max(0, bot.bleedTimer - dt);
      if (bot.burnTimer > 0) bot.burnTimer = Math.max(0, bot.burnTimer - dt);
      if (bot.helplessTimer > 0) bot.helplessTimer = Math.max(0, bot.helplessTimer - dt);
      if (bot.revealTimer > 0) bot.revealTimer = Math.max(0, bot.revealTimer - dt);
      if (bot.hallucination > 0) bot.hallucination = Math.max(0, bot.hallucination - dt * 0.12);
      if (bot.bleedTimer > 0 || bot.burnTimer > 0) {
        bot.dotTick = (bot.dotTick || 0) + dt;
        if (bot.dotTick >= 0.9) {
          bot.dotTick = 0;
          var bDot = (bot.bleedTimer > 0 ? 3 : 0) + (bot.burnTimer > 0 ? 3 : 0);
          if (bot.bleedTimer > 0) {
            bot.hp = Math.max(0, bot.hp - bDot);
            if (bot.hp <= 0) { damageBot(bot, 1); continue; }
          } else {
            bot.hp = Math.max(1, bot.hp - bDot);
          }
          spawnParticle3d(bot.x, bot.y + 1.1, bot.z, (Math.random()-0.5)*2, 1.8, (Math.random()-0.5)*2, bot.burnTimer > 0 ? [1.0, 0.45, 0.12] : [0.95, 0.12, 0.14], 0.16, 0.35);
        }
      } else {
        bot.dotTick = 0;
      }
      if (bot.entangleStunTimer > 0) {
        bot.entangleStunTimer = Math.max(0, bot.entangleStunTimer - dt);
        if (Math.random() < 0.4) spawnParticle3d(bot.x + (Math.random()-0.5)*0.8, bot.y + 0.8 + Math.random()*0.7, bot.z + (Math.random()-0.5)*0.8, 0, 1.2, 0, [0.22, 1.0, 0.35], 0.16, 0.35);
      }
      if (bot.skillCd > 0) bot.skillCd -= dt;
      if (bot.skill2Cd > 0) bot.skill2Cd -= dt;

      if (bot.entangleStunTimer > 0) {
        bot.chargeTimer = 0;
        bot.walkPhase = relaxWalkPhase(bot.walkPhase, dt);
        bot.y = getFloorY(bot.x, bot.z, bot.y);
        continue;
      }

      if (bot.chargeTimer > 0) {
        var bChPrevX = bot.x, bChPrevZ = bot.z;
        var bChPos = resolveCircleCollisions(
          bot.x + Math.sin(bot.chargeAng) * 15.2 * dt,
          bot.z + Math.cos(bot.chargeAng) * 15.2 * dt,
          0.55,
          bot.y
        );
        bot.x = bChPos.x;
        bot.z = bChPos.z;
        bot.y = getFloorY(bot.x, bot.z, bot.y);
        bot.rotY = bot.chargeAng;
        var bChMoved = Math.hypot(bot.x - bChPrevX, bot.z - bChPrevZ);
        if (bChMoved > 0.001) bot.walkPhase += bChMoved * 1.45;
        else bot.walkPhase = relaxWalkPhase(bot.walkPhase, dt);
        if (Math.hypot(bot.x - killer.x, bot.z - killer.z) < 2.0 && Math.abs(bot.y - killer.y) < 2.2) {
          if (applyKillerStun(1.0 + Math.random() * 1.5, false)) {
            var bkPush = resolveCircleCollisions(killer.x + Math.sin(bot.chargeAng) * 1.8, killer.z + Math.cos(bot.chargeAng) * 1.8, 0.65, killer.y);
            killer.x = bkPush.x; killer.z = bkPush.z;
            killer.slowTimer = 1.8;
          }
          bot.chargeTimer = 0;
          SFX.genDone();
          for (var bchS = 0; bchS < 8; bchS++) {
            spawnParticle3d(killer.x, killer.y + 1.2, killer.z, (Math.random()-0.5)*5, 2, (Math.random()-0.5)*5, [0.45, 0.7, 1.0], 0.2, 0.45);
          }
        }
        continue;
      }

      var dBotK = Math.hypot(bot.x - killer.x, bot.z - killer.z);
      var killerCanBeStunned = killer.stunTimer <= 0 && killer.stunImmunityTimer <= 0;
      var hasStunMove = (bot.role === "guest" || bot.role === "shedletsky" || bot.role === "twotime" || bot.role === "chance");
      var isDisruptorRole = (bot.role === "dusekkar" || bot.role === "taph" || bot.role === "builder");
      var stunReady = bot.helplessTimer <= 0 && ((bot.role === "guest" && (bot.skillCd <= 0 || bot.skill2Cd <= 0)) ||
        ((bot.role === "shedletsky" || bot.role === "twotime") && bot.skillCd <= 0) ||
        (bot.role === "chance" && bot.skill2Cd <= 0));
      var disruptorReady = bot.helplessTimer <= 0 && ((bot.role === "dusekkar" && (bot.skillCd <= 0 || bot.skill2Cd <= 0)) ||
        (bot.role === "taph" && (bot.skillCd <= 0 || bot.skill2Cd <= 0)) ||
        (bot.role === "builder" && (bot.skillCd <= 0 || bot.skill2Cd <= 0)));
      var attackingKiller = hasStunMove && stunReady && killerCanBeStunned && bot.hp > bot.maxHp * 0.25 && (!gatesUnlocked || dBotK < 22) && (playAs === "killer" || dBotK < 38 || killer.chasing || fixedCount >= 1 || bi % 2 === 0);
      var harassingKiller = !attackingKiller && !gatesUnlocked && bot.hp > bot.maxHp * 0.40 && ((playAs === "killer" && ((hasStunMove && (dBotK < 45 || bi % 2 === 0)) || (isDisruptorRole && disruptorReady && dBotK < 42))) || (isDisruptorRole && disruptorReady && dBotK < 24));
      var fleeing = !attackingKiller && ((harassingKiller && dBotK < 7.2) || (!harassingKiller && dBotK < (playAs === "killer" ? 25 : 21) && (killer.chasing || playAs === "killer" || dBotK < 15)));
      bot.crouching = (!fleeing && !attackingKiller && !harassingKiller && dBotK < 22 && dBotK > 8.5 && killer.chasing);

      // Bot abilities (higher cooldowns + proactive stuns/disruption on the killer; disabled while Helpless)
      if (bot.helplessTimer <= 0 && bot.skillCd <= 0) {
        if ((bot.role === "guest" || bot.role === "shedletsky" || bot.role === "twotime") && dBotK < (bot.role === "shedletsky" ? 4.8 : 4.5) && killerCanBeStunned) {
          bot.skillCd = bot.role === "twotime" ? 22 : 26;
          var stAngB = Math.atan2(killer.x - bot.x, killer.z - bot.z);
          bot.rotY = stAngB;
          if (bot.role === "shedletsky") {
            spawnSlashArc(bot.x + Math.sin(stAngB) * 1.2, bot.y + 1.3, bot.z + Math.cos(stAngB) * 1.2, stAngB, 0.4, [1.0, 0.85, 0.22], 1.15);
            SFX.slash();
          } else if (bot.role === "twotime") {
            spawnSlashArc(bot.x + Math.sin(stAngB) * 1.1, bot.y + 1.15, bot.z + Math.cos(stAngB) * 1.1, stAngB, -0.45, [0.72, 0.35, 1.0], 1.0);
            SFX.slash();
          }
          applyKillerStun(bot.role === "guest" ? (1.0 + Math.random() * 1.5) : (bot.role === "shedletsky" ? 3.0 : 2.4), false);
          if (bot.role === "twotime") bot.oblation = Math.min(100, bot.oblation + 50);
          SFX.genDone();
          for (var pB = 0; pB < 8; pB++) spawnParticle3d(killer.x, killer.y + 1.4, killer.z, (Math.random()-0.5)*4, 2+Math.random()*2, (Math.random()-0.5)*4, [1,0.85,0.2], 0.2, 0.45);
        } else if (bot.role === "chance" && !fleeing) {
          bot.skillCd = 11;
          if (Math.random() < 0.58) bot.chanceCharges = Math.min(3, (bot.chanceCharges || 0) + 1);
        } else if (bot.role === "medic" && ((playAs === "survivor" && player.hp < player.maxHp * 0.85) || bot.hp < bot.maxHp * 0.85)) {
          bot.skillCd = 28;
          var bDrop = resolveCircleCollisions(bot.x + Math.sin(bot.rotY) * 1.0, bot.z + Math.cos(bot.rotY) * 1.0, 0.35, bot.y);
          if (pizzas.length >= 4) pizzas.shift();
          pizzas.push({ x: bDrop.x, y: getFloorY(bDrop.x, bDrop.z, bot.y), z: bDrop.z, pickupDelay: 0.45 });
        } else if (bot.role === "noob" && fleeing && dBotK < 14) {
          bot.skillCd = 24;
          bot.dashTimer = 2.0;
          bot.stamina = Math.min(100, bot.stamina + 35);
        } else if (bot.role === "builder" && (fleeing || harassingKiller) && dBotK < 17) {
          bot.skillCd = 26;
          placeBuilderWall(bot.x, bot.z, Math.atan2(killer.x - bot.x, killer.z - bot.z), bot.y);
        } else if (bot.role === "n7" && fleeing && dBotK < 17) {
          bot.skillCd = 28;
          bot.invisTimer = 3.2;
          clones.push({ x: bot.x, y: bot.y, z: bot.z, rotY: bot.rotY, life: 6.5, walkPhase: 0 });
        } else if (bot.role === "dusekkar" && (fleeing || harassingKiller) && dBotK < 18) {
          bot.skillCd = 28;
          bot.shieldTimer = 4.0;
          if (playAs === "survivor" && Math.hypot(player.x - bot.x, player.z - bot.z) < 16) player.shieldTimer = Math.max(player.shieldTimer, 4.0);
        } else if (bot.role === "taph" && (fleeing || harassingKiller) && dBotK < 19) {
          bot.skillCd = 25;
          if (traps.length >= 4) traps.shift();
          traps.push({ kind: "wire", x: bot.x, y: bot.y, z: bot.z, rotY: bot.rotY, r: 2.3 });
        } else if (bot.role === "veeronica" && fleeing && dBotK < 16) {
          bot.skillCd = 24;
          bot.sk8Timer = 2.6;
          bot.sk8BounceCd = 0;
          bot.sk8BounceTimer = 0;
          bot.sk8BounceVx = 0;
          bot.sk8BounceVz = 0;
          bot.sk8BounceCount = 0;
        }
      }
      if (bot.skill2Cd <= 0 && (fleeing || attackingKiller || harassingKiller)) {
        if (bot.role === "guest" && dBotK < 11.0 && dBotK > 3.2 && killerCanBeStunned && hasLineOfSight(bot.x, bot.z, killer.x, killer.z)) {
          bot.skill2Cd = 25;
          bot.chargeTimer = 0.55;
          bot.chargeAng = Math.atan2(killer.x - bot.x, killer.z - bot.z);
          for (var gcB = 0; gcB < 6; gcB++) spawnParticle3d(bot.x, bot.y + 0.8, bot.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, [0.45, 0.65, 1.0], 0.16, 0.38);
          continue;
        } else if (bot.role === "chance" && dBotK < 21 && killerCanBeStunned && hasLineOfSight(bot.x, bot.z, killer.x, killer.z)) {
          bot.skill2Cd = 25;
          var angCB = Math.atan2(killer.x - bot.x, killer.z - bot.z);
          var hadBCharge = (bot.chanceCharges || 0) > 0;
          if (hadBCharge) bot.chanceCharges--;
          SFX.slash();
          survivorBolts.push({ x: bot.x + Math.sin(angCB) * 0.9, y: bot.y + 1.35, z: bot.z + Math.cos(angCB) * 0.9, vx: Math.sin(angCB) * 26, vz: Math.cos(angCB) * 26, life: 0.95, color: [1.0, 0.86, 0.24], stun: hadBCharge ? 3.2 : 2.3, slow: 1.5 });
        } else if (bot.role === "dusekkar" && dBotK < 22 && hasLineOfSight(bot.x, bot.z, killer.x, killer.z)) {
          bot.skill2Cd = 24;
          var angDB = Math.atan2(killer.x - bot.x, killer.z - bot.z);
          survivorBolts.push({ x: bot.x, y: bot.y + 1.35, z: bot.z, vx: Math.sin(angDB) * 25, vz: Math.cos(angDB) * 25, life: 1.0, color: [0.32, 0.85, 1.0], stun: 0, slow: 2.5 });
        } else if (bot.role === "taph" && dBotK < 18) {
          bot.skill2Cd = 30;
          if (traps.length >= 4) traps.shift();
          traps.push({ kind: "mine", x: bot.x, y: bot.y, z: bot.z, rotY: 0, r: 4.0 });
        } else if (bot.role === "builder" && dBotK < 20) {
          bot.skill2Cd = 30;
          placeBuilderTurret(bot.x, bot.z, Math.atan2(killer.x - bot.x, killer.z - bot.z), bot.y);
        } else if (fleeing && dBotK < 16) {
          if (bot.role === "noob") {
            bot.skill2Cd = 30;
            bot.slateskinTimer = 3.2;
          } else if (bot.role === "medic") {
            bot.skill2Cd = 26;
            bot.dashTimer = 2.2;
            bot.stamina = Math.min(100, bot.stamina + 25);
          } else if (bot.role === "shedletsky" && bot.hp < bot.maxHp * 0.8) {
            bot.skill2Cd = 32;
            bot.hp = Math.min(bot.maxHp, bot.hp + 35);
          } else if (bot.role === "twotime") {
            bot.skill2Cd = 25;
            bot.stealthTimer = 4.0;
          } else if (bot.role === "veeronica") {
            bot.skill2Cd = 26;
            smokeClouds.push({ x: bot.x, y: bot.y + 1.2, z: bot.z, r: 4.8, life: 4.2 });
            bot.dashTimer = 1.6;
          }
        }
      }

      var bTargetX = bot.x, bTargetZ = bot.z, repairingHere = false;
      if (attackingKiller) {
        bTargetX = killer.x;
        bTargetZ = killer.z;
      } else if (fleeing) {
        if (!bot.fleeTarget || Math.hypot(bot.x - bot.fleeTarget.x, bot.z - bot.fleeTarget.z) < 3.0 || Math.hypot(bot.fleeTarget.x - killer.x, bot.fleeTarget.z - killer.z) < 22) {
          var bestFlee = pickRandomWanderPoint(killer.x, killer.z);
          var bestD = Math.hypot(bestFlee.x - killer.x, bestFlee.z - killer.z);
          for (var ft = 0; ft < 4; ft++) {
            var cand = pickRandomWanderPoint(killer.x, killer.z);
            var cd = Math.hypot(cand.x - killer.x, cand.z - killer.z);
            if (cd > bestD) { bestD = cd; bestFlee = cand; }
          }
          bot.fleeTarget = bestFlee;
          bot.path = [];
          bot.repathTimer = 0;
        }
        bTargetX = bot.fleeTarget.x;
        bTargetZ = bot.fleeTarget.z;
      } else if (harassingKiller) {
        var flankAng = Math.atan2(bot.x - killer.x, bot.z - killer.z) + (bi % 2 === 0 ? 0.72 : -0.72);
        var flankDist = bot.role === "chance" ? 15.0 : (isDisruptorRole ? 13.0 : 10.5);
        var flankPos = resolveCircleCollisions(killer.x + Math.sin(flankAng) * flankDist, killer.z + Math.cos(flankAng) * flankDist, 0.65, killer.y);
        bTargetX = flankPos.x;
        bTargetZ = flankPos.z;
      } else if (bot.hp < bot.maxHp * 0.75 && pizzas.length > 0) {
        bTargetX = pizzas[0].x;
        bTargetZ = pizzas[0].z;
      } else if (gatesUnlocked) {
        var dG0 = Math.hypot(bot.x - exitGates[0].x, bot.z - exitGates[0].z);
        var dG1 = Math.hypot(bot.x - exitGates[1].x, bot.z - exitGates[1].z);
        var bestGate = dG0 <= dG1 ? exitGates[0] : exitGates[1];
        bTargetX = bestGate.x;
        bTargetZ = bestGate.z;
        if (Math.abs(bot.x - bestGate.x) < 3.2 && Math.abs(bot.z - bestGate.z) < 2.6) {
          bot.escaped = true;
          continue;
        }
      } else {
        var bGen = null, bGenDist = 1e9;
        for (var bg = 0; bg < generators.length; bg++) {
          if (!generators[bg].done) {
            var gd = Math.hypot(bot.x - generators[bg].x, bot.z - generators[bg].z) + ((bg + bi) % 3) * 4;
            if (gd < bGenDist) { bGenDist = gd; bGen = generators[bg]; }
          }
        }
        if (bGen) {
          bTargetX = bGen.x;
          bTargetZ = bGen.z;
          if (Math.hypot(bot.x - bGen.x, bot.z - bGen.z) < 2.8) {
            repairingHere = true;
            var bFix = playAs === "killer" ? (bot.role === "builder" ? 3.8 : 2.6) : (bot.role === "builder" ? 6.2 : 4.6);
            bGen.progress = Math.min(100, bGen.progress + bFix * dt);
            if (Math.random() < 0.08) {
              spawnParticle3d(bGen.x, 1.3, bGen.z, (Math.random()-0.5)*2.5, 2.2, (Math.random()-0.5)*2.5, [1,0.85,0.2], 0.12, 0.3);
            }
            if (bGen.progress >= 100 && !bGen.done) {
              bGen.done = true;
              fixedCount++;
              SFX.genDone();
              if (fixedCount >= 4 && !gatesUnlocked) {
                gatesUnlocked = true;
                SFX.gatesOpen();
              }
            }
          }
        }
      }

      if (!repairingHere) {
        var bTargetY = getFloorY(bTargetX, bTargetZ, 20);
        bot.repathTimer -= dt;
        if (bot.repathTimer <= 0 || bot.path.length === 0) {
          if (hasNavClearance(bot.x, bot.z, bTargetX, bTargetZ, 0.65, null, bot.y, bTargetY)) {
            bot.path = [{ x: bTargetX, z: bTargetZ }];
          } else {
            bot.path = findPath(bot.x, bot.z, bTargetX, bTargetZ, null, bot.y, bTargetY);
          }
          bot.repathTimer = (fleeing || attackingKiller || harassingKiller) ? 0.32 : 0.6;
        }
        while (bot.path.length > 1) {
          var bWp1Y = getFloorY(bot.path[1].x, bot.path[1].z, 20);
          if (!hasNavClearance(bot.x, bot.z, bot.path[1].x, bot.path[1].z, 0.65, null, bot.y, bWp1Y)) break;
          bot.path.shift();
        }
        while (bot.path.length > 1 && Math.hypot(bot.path[0].x - bot.x, bot.path[0].z - bot.z) < 1.15) {
          bot.path.shift();
        }
        var bWp = bot.path.length > 0 ? bot.path[0] : { x: bTargetX, z: bTargetZ };
        var bAng = Math.atan2(bWp.x - bot.x, bWp.z - bot.z);
        var bSprint = !bot.crouching && (fleeing || (attackingKiller && dBotK > 4.2) || (harassingKiller && dBotK > 16)) && bot.stamina > 1;
        if (bSprint) bot.stamina = Math.max(0, bot.stamina - 18 * dt);
        else bot.stamina = Math.min(100, bot.stamina + 20 * dt);
        var bSpd = bot.crouching ? 3.8 : (bSprint ? 9.6 : 6.2);
        if (bot.sk8Timer > 0) bSpd = 13.4;
        else if (bot.dashTimer > 0) bSpd = 12.6;
        if (bot.hitBoost > 0) bSpd = Math.max(bSpd, 11.4);
        if (bot.slowTimer > 0) bSpd *= 0.68;

        var bPrevX = bot.x, bPrevZ = bot.z;
        var bVx = Math.sin(bAng) * bSpd, bVz = Math.cos(bAng) * bSpd;
        if (bot.sk8Timer > 0 && bot.sk8BounceTimer > 0) {
          var bbBlend = Math.min(1, bot.sk8BounceTimer / 0.28);
          bVx = bVx * (1 - bbBlend * 0.78) + bot.sk8BounceVx * bbBlend;
          bVz = bVz * (1 - bbBlend * 0.78) + bot.sk8BounceVz * bbBlend;
        }
        var bNext = resolveCircleCollisions(bot.x + bVx * dt, bot.z + bVz * dt, 0.55, bot.y);
        bot.x = bNext.x;
        bot.z = bNext.z;
        bot.y = getFloorY(bot.x, bot.z, bot.y);
        if (bNext.hitWall && bot.sk8Timer > 0 && !bot.crouching && bot.sk8BounceCd <= 0 && (bot.sk8BounceCount || 0) < 5) {
          var bInMag = Math.hypot(bVx, bVz);
          var bInX = bInMag > 0.01 ? (bVx / bInMag) : Math.sin(bot.rotY);
          var bInZ = bInMag > 0.01 ? (bVz / bInMag) : Math.cos(bot.rotY);
          var bwNx = bNext.hitNx, bwNz = bNext.hitNz;
          var bDot = bInX * bwNx + bInZ * bwNz;
          var brX = bDot < -0.05 ? (bInX - 2 * bDot * bwNx) : bwNx;
          var brZ = bDot < -0.05 ? (bInZ - 2 * bDot * bwNz) : bwNz;
          var brLen = Math.hypot(brX, brZ) || 1;
          brX /= brLen; brZ /= brLen;
          bot.sk8BounceVx = brX * 15.2;
          bot.sk8BounceVz = brZ * 15.2;
          bot.sk8BounceTimer = 0.28;
          bot.sk8BounceCd = 0.34;
          bot.sk8BounceCount = (bot.sk8BounceCount || 0) + 1;
          bot.sk8Timer = Math.min(4.8, bot.sk8Timer + 1.15);
          bot.rotY = Math.atan2(brX, brZ);
          SFX.bounce();
          for (var bvb = 0; bvb < 8; bvb++) {
            spawnParticle3d(bot.x - bwNx * 0.3, bot.y + 0.35, bot.z - bwNz * 0.3, (brX + (Math.random()-0.5)*0.9)*4.2, 1.4 + Math.random()*2.2, (brZ + (Math.random()-0.5)*0.9)*4.2, bvb % 2 === 0 ? [1.0, 0.28, 0.72] : [0.22, 0.92, 1.0], 0.16, 0.38);
          }
        } else {
          bot.rotY += angleDiff(bot.rotY, Math.atan2(bVx, bVz)) * Math.min(1, dt * 12);
        }
        var bDistMoved = Math.hypot(bot.x - bPrevX, bot.z - bPrevZ);
        if (!bot.sk8Timer && bDistMoved > 0.001) bot.walkPhase += bDistMoved * 1.45;
        else bot.walkPhase = relaxWalkPhase(bot.walkPhase, dt);

        bot.stuckTimer += dt;
        if (bot.stuckTimer >= 0.85) {
          if (Math.hypot(bot.x - bot.lastX, bot.z - bot.lastZ) < 0.5) {
            bot.path = [];
            bot.repathTimer = 0;
            bot.fleeTarget = null;
          }
          bot.lastX = bot.x;
          bot.lastZ = bot.z;
          bot.stuckTimer = 0;
        }
      } else {
        bot.walkPhase = relaxWalkPhase(bot.walkPhase, dt);
        bot.y = getFloorY(bot.x, bot.z, bot.y);
        bot.rotY += angleDiff(bot.rotY, Math.atan2(bTargetX - bot.x, bTargetZ - bot.z)) * Math.min(1, dt * 8);
      }
    }

    // ---- Killer AI (when Survivor) OR Threat/Match Tracking (when Playable Killer) ----
    if (playAs === "survivor") {
      var distToPlayer = Math.hypot(player.x - killer.x, player.z - killer.z);
      SFX.stepTerror(dt, distToPlayer, killer.chasing, killer.sprinting);
      document.getElementById("vignette").style.opacity = String(Math.max(0, Math.min(1, 1 - distToPlayer / 24)));

      if (killer.stunTimer <= 0) {
        var kFx = Math.sin(killer.rotY), kFz = Math.cos(killer.rotY);
        var bestBlue = null, bestBlueDist = 36;
        var bestGreen = null, bestGreenDist = 36;
        var candidates = [player];
        for (var scI = 0; scI < survivorBots.length; scI++) {
          if (survivorBots[scI].alive && !survivorBots[scI].escaped) candidates.push(survivorBots[scI]);
        }
        var sightTargets = candidates.slice();
        for (var cli = 0; cli < clones.length; cli++) sightTargets.push(clones[cli]);

        for (var ciS = 0; ciS < sightTargets.length; ciS++) {
          var candS = sightTargets[ciS];
          if (candS.invisTimer > 0) continue;
          var detectRange = candS.crouching
            ? (candS.stealthTimer > 0 ? 11 : 17)
            : (candS.stealthTimer > 0 ? 18 : 36);
          var dS = Math.hypot(candS.x - killer.x, candS.z - killer.z);
          if (dS < detectRange) {
            var tSx = (candS.x - killer.x) / Math.max(0.001, dS);
            var tSz = (candS.z - killer.z) / Math.max(0.001, dS);
            var dot = kFx * tSx + kFz * tSz;
            if (dot > -0.5 && hasLineOfSight(killer.x, killer.z, candS.x, candS.z)) {
              if (dot >= 0.68) {
                if (dS < bestBlueDist) {
                  bestBlueDist = dS;
                  bestBlue = candS;
                }
              } else {
                if (dS < bestGreenDist) {
                  bestGreenDist = dS;
                  bestGreen = candS;
                }
              }
            }
          }
        }

      if (killer.chaseTarget && killer.chaseTarget !== player && (!killer.chaseTarget.alive || killer.chaseTarget.escaped)) {
        killer.chaseTarget = null;
      }
      if (killer.turningTarget && killer.turningTarget !== player && (!killer.turningTarget.alive || killer.turningTarget.escaped)) {
        killer.turningTarget = null;
      }

      var wasChasing = killer.chasing;
      var canSee = false;
      var lostInRed = false;

      if (bestBlue) {
        canSee = true;
        killer.chasing = true;
        killer.turningTarget = null;
        killer.chaseTarget = bestBlue;
        killer.lostSightTimer = 2.0;
        killer.lastSeenX = bestBlue.x;
        killer.lastSeenZ = bestBlue.z;
        killer.lastChaseAng = Math.atan2(bestBlue.x - killer.x, bestBlue.z - killer.z);
      } else if (bestGreen) {
        if (killer.chasing) {
          canSee = true;
          killer.turningTarget = null;
          killer.chaseTarget = bestGreen;
          killer.lostSightTimer = 2.0;
          killer.lastSeenX = bestGreen.x;
          killer.lastSeenZ = bestGreen.z;
          killer.lastChaseAng = Math.atan2(bestGreen.x - killer.x, bestGreen.z - killer.z);
        } else {
          killer.turningTarget = bestGreen;
          killer.lastSeenX = bestGreen.x;
          killer.lastSeenZ = bestGreen.z;
          killer.lastChaseAng = Math.atan2(bestGreen.x - killer.x, bestGreen.z - killer.z);
        }
      } else {
        if (!killer.chasing && killer.turningTarget) {
          killer.chasing = true;
          killer.chaseTarget = killer.turningTarget;
          killer.lostSightTimer = 2.0;
        }
        killer.turningTarget = null;

        if (killer.chasing) {
          if (killer.chaseTarget) {
            var dLost = Math.hypot(killer.chaseTarget.x - killer.x, killer.chaseTarget.z - killer.z);
            var lDot = (kFx * (killer.chaseTarget.x - killer.x) + kFz * (killer.chaseTarget.z - killer.z)) / Math.max(0.001, dLost);
            if (lDot <= -0.5) lostInRed = true;
          }
          killer.lostSightTimer -= dt;
          if (killer.lostSightTimer <= 0 || !killer.chaseTarget) {
            killer.chasing = false;
            killer.chaseTarget = null;
            killer.sprinting = false;
            killer.wanderTarget = pickRandomWanderPoint(killer.x, killer.z);
            killer.path = [];
            killer.repathTimer = 0;
          }
        }
      }

      killer.chaseSeeing = canSee;
      if (!wasChasing && killer.chasing) {
        if (killer.skillTimer < 1.2) killer.skillTimer = 1.2;
        if (killer.skill2Timer < 2.2) killer.skill2Timer = 2.2;
      }

      var activeTarget = killer.chaseTarget || player;
      var distToTarget = Math.hypot(activeTarget.x - killer.x, activeTarget.z - killer.z);

      // TOP PRIORITY: Builderman walls blocking chased target, or nearby Sentry Turret firing at killer
      if (killer.wallTarget && builderWalls.indexOf(killer.wallTarget) === -1) {
        killer.wallTarget = null;
      }
      if (killer.turretTarget && builderTurrets.indexOf(killer.turretTarget) === -1) {
        killer.turretTarget = null;
      }
      if (killer.chasing && killer.chaseTarget) {
        var blockingBW = findBlockingBuilderWall(killer.x, killer.z, activeTarget.x, activeTarget.z);
        if (blockingBW) {
          killer.wallTarget = blockingBW;
        } else if (killer.wallTarget) {
          var wCx = Math.max(killer.wallTarget.x0, Math.min(killer.x, killer.wallTarget.x1));
          var wCz = Math.max(killer.wallTarget.z0, Math.min(killer.z, killer.wallTarget.z1));
          if (Math.hypot(killer.x - wCx, killer.z - wCz) > 3.2) killer.wallTarget = null;
        }
      } else {
        killer.wallTarget = null;
      }

      if (killer.chasing) {
        if (!killer.sprinting && killer.exhaustTimer <= 0 && killer.stamina >= 38 && distToTarget > 1.7) {
          killer.sprinting = true;
        }
      } else {
        killer.sprinting = false;
      }

      if (killer.sprinting) {
        killer.stamina = Math.max(0, killer.stamina - 23 * dt);
        if (Math.random() < 0.35) {
          spawnParticle3d(killer.x, killer.y + 0.3, killer.z, (Math.random()-0.5)*1.5, 1.2, (Math.random()-0.5)*1.5, activeKillerDef.visor, 0.16, 0.32);
        }
        if (killer.stamina <= 0) {
          killer.sprinting = false;
          killer.exhaustTimer = 1.6;
        }
      } else {
        if (killer.exhaustTimer > 0) killer.exhaustTimer -= dt;
        else killer.stamina = Math.min(100, killer.stamina + 21 * dt);
      }

      var kSpeed = (killer.chasing && killer.sprinting)
        ? activeKillerDef.sprintSpeed
        : activeKillerDef.walkSpeed;
      if (killer.rageTimer > 0) kSpeed *= 1.12;
      if (killer.speedBoostTimer > 0) kSpeed *= 1.16;
      if (killer.bloodHuntTimer > 0) kSpeed *= 1.14;
      if (killer.animState === "SKILL_WINDUP") kSpeed *= 0.35;
      if (killer.slowTimer > 0) kSpeed *= 0.65;
      if (killer.lungeTimer > 0) kSpeed = (activeKillerDef.id === "noli") ? 15.0 : ((activeKillerDef.id === "rascal") ? 15.4 : ((activeKillerDef.id === "guest666" || activeKillerDef.id === "nosferatu") ? 15.0 : 14.2));

      if (killer.skill3Timer > 0) killer.skill3Timer = Math.max(0, killer.skill3Timer - dt);

      if (killer.chasing && canSee && !killer.wallTarget && killer.lungeTimer <= 0 && !killer.voidRushActive && killer.ascensionTimer <= 0) {
        if (killer.skillTimer > 0) killer.skillTimer = Math.max(0, killer.skillTimer - dt);
        if (killer.skill2Timer > 0) killer.skill2Timer = Math.max(0, killer.skill2Timer - dt);
        if (killer.animState === "NONE") {
          if (killer.skill3Timer <= 0 && distToTarget > 5.0 && distToTarget < 34) {
            killer.skill3Timer = activeKillerDef.skill3Cd || 18.0;
            killer.pendingSkillNum = 3;
            killer.pendingSkillAng = Math.atan2(activeTarget.x - killer.x, activeTarget.z - killer.z);
            killer.rotY = killer.pendingSkillAng;
            killer.animState = "SKILL_WINDUP";
            killer.animTimer = 0.24;
          } else if (killer.skill2Timer <= 0 && distToTarget < 24) {
            killer.skill2Timer = activeKillerDef.skill2Cd;
            killer.pendingSkillNum = 2;
            killer.pendingSkillAng = Math.atan2(activeTarget.x - killer.x, activeTarget.z - killer.z);
            killer.rotY = killer.pendingSkillAng;
            killer.animState = "SKILL_WINDUP";
            killer.animTimer = (activeKillerDef.id === "corruptor" || activeKillerDef.id === "nosferatu") ? 0.36 : 0.25;
          } else if (killer.skillTimer <= 0) {
            killer.skillTimer = activeKillerDef.skillCd;
            killer.pendingSkillNum = 1;
            killer.pendingSkillAng = Math.atan2(activeTarget.x - killer.x, activeTarget.z - killer.z);
            killer.rotY = killer.pendingSkillAng;
            killer.animState = "SKILL_WINDUP";
            killer.animTimer = 0.32;
          }
        }
      } else {
        if (killer.skillTimer > 0) killer.skillTimer = Math.max(0, killer.skillTimer - dt * 0.4);
        if (killer.skill2Timer > 0) killer.skill2Timer = Math.max(0, killer.skill2Timer - dt * 0.4);
        if (killer.animState === "NONE" && killer.skill3Timer <= 0 && (activeKillerDef.id === "noli" || activeKillerDef.id === "slasher" || activeKillerDef.id === "johndoe" || activeKillerDef.id === "guest666" || activeKillerDef.id === "corruptor")) {
          killer.skill3Timer = activeKillerDef.skill3Cd || 20.0;
          killer.pendingSkillNum = 3;
          killer.pendingSkillAng = killer.rotY;
          killer.animState = "SKILL_WINDUP";
          killer.animTimer = 0.24;
        }
      }

      var targetX, targetZ, targetY = 0;
      if (killer.wallTarget) {
        targetX = Math.max(killer.wallTarget.x0, Math.min(killer.x, killer.wallTarget.x1));
        targetZ = Math.max(killer.wallTarget.z0, Math.min(killer.z, killer.wallTarget.z1));
        targetY = killer.wallTarget.y || 0;
      } else if (killer.turretTarget && (!killer.chasing || Math.hypot(killer.turretTarget.x - killer.x, killer.turretTarget.z - killer.z) < Math.min(14, distToTarget))) {
        targetX = killer.turretTarget.x;
        targetZ = killer.turretTarget.z;
        targetY = killer.turretTarget.y || 0;
      } else if (killer.turningTarget) {
        targetX = killer.turningTarget.x;
        targetZ = killer.turningTarget.z;
        targetY = getFloorY(targetX, targetZ, killer.turningTarget.y || 0);
      } else if (killer.chasing) {
        if (lostInRed) {
          targetX = killer.lastSeenX + Math.sin(killer.lastChaseAng) * 9.0;
          targetZ = killer.lastSeenZ + Math.cos(killer.lastChaseAng) * 9.0;
          targetY = getFloorY(targetX, targetZ, killer.y);
        } else {
          targetX = activeTarget.x;
          targetZ = activeTarget.z;
          targetY = getFloorY(targetX, targetZ, activeTarget.y);
        }
      } else {
        killer.wanderAge = (killer.wanderAge || 0) + dt;
        if (!killer.wanderTarget || Math.hypot(killer.x - killer.wanderTarget.x, killer.z - killer.wanderTarget.z) < 2.4 || killer.wanderAge > 9.0) {
          killer.wanderTarget = pickRandomWanderPoint(killer.x, killer.z);
          killer.wanderAge = 0;
          killer.path = [];
          killer.repathTimer = 0;
        }
        targetX = killer.wanderTarget.x;
        targetZ = killer.wanderTarget.z;
        targetY = getFloorY(targetX, targetZ, 20);
      }

      var kAiPrevX = killer.x, kAiPrevZ = killer.z;
      if (killer.voidRushActive) {
        killer.voidRushElapsed += dt;
        var aiVrAim = Math.atan2(targetX - killer.x, targetZ - killer.z);
        killer.lungeAng += angleDiff(killer.lungeAng, aiVrAim) * Math.min(1, dt * 3.5);
        killer.rotY = killer.lungeAng;
        var aiVrNext = resolveCircleCollisions(killer.x + Math.sin(killer.lungeAng) * 15.2 * dt, killer.z + Math.cos(killer.lungeAng) * 15.2 * dt, 0.65, killer.y);
        killer.x = aiVrNext.x;
        killer.z = aiVrNext.z;
        if (Math.random() < 0.75) spawnParticle3d(killer.x, killer.y + 1.1, killer.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, [0.78, 0.32, 1.0], 0.22, 0.30);
        for (var avh = 0; avh < candidates.length; avh++) {
          var avc = candidates[avh];
          if (avc.invuln <= 0 && Math.hypot(avc.x - killer.x, avc.z - killer.z) < 1.9 && Math.abs(avc.y - killer.y) < 2.2) {
            endVoidRush(avc);
            break;
          }
        }
        if (killer.voidRushActive && killer.voidRushElapsed >= (killer.voidRushAiDur || 1.8)) {
          endVoidRush(null);
        }
      } else if (killer.ascensionTimer > 0) {
        killer.ascensionTimer -= dt;
        var aiAscAng = Math.atan2(targetX - killer.x, targetZ - killer.z);
        var aiAscNext = resolveCircleCollisions(killer.x + Math.sin(aiAscAng) * 13.8 * dt, killer.z + Math.cos(aiAscAng) * 13.8 * dt, 0.65, killer.y);
        killer.x = aiAscNext.x; killer.z = aiAscNext.z;
        killer.rotY += angleDiff(killer.rotY, aiAscAng) * Math.min(1, dt * 10);
        var aiAscFl = getFloorY(killer.x, killer.z, killer.y);
        killer.y += (aiAscFl + 1.6 - killer.y) * Math.min(1, dt * 10);
        if (Math.hypot(targetX - killer.x, targetZ - killer.z) < 2.4 || killer.ascensionTimer <= 0) {
          endAscensionDive();
        }
      } else if (killer.lungeTimer > 0) {
        var lPrevAX = killer.x, lPrevAZ = killer.z;
        var lNext = resolveCircleCollisions(
          killer.x + Math.sin(killer.lungeAng) * kSpeed * dt,
          killer.z + Math.cos(killer.lungeAng) * kSpeed * dt,
          0.65,
          killer.y
        );
        killer.x = lNext.x;
        killer.z = lNext.z;
        killer.rotY = killer.lungeAng;
        if (Math.random() < 0.7) {
          spawnParticle3d(killer.x, killer.y + 1.1, killer.z, (Math.random()-0.5)*3, 1.5, (Math.random()-0.5)*3, activeKillerDef.visor, 0.20, 0.30);
        }
        for (var lwi = 0; lwi < builderWalls.length; lwi++) {
          var lw = builderWalls[lwi];
          var lwx = Math.max(lw.x0, Math.min(killer.x, lw.x1));
          var lwz = Math.max(lw.z0, Math.min(killer.z, lw.z1));
          if (Math.hypot(killer.x - lwx, killer.z - lwz) < 1.35) {
            damageBuilderWall(lw, 1);
            killer.lungeTimer = 0;
            break;
          }
        }
        if (killer.lungeTimer > 0) {
          for (var lti = 0; lti < builderTurrets.length; lti++) {
            var ltObj = builderTurrets[lti];
            if (Math.hypot(killer.x - ltObj.x, killer.z - ltObj.z) < 1.5) {
              damageBuilderTurret(ltObj, 1);
              killer.lungeTimer = 0;
              break;
            }
          }
        }
        if (killer.lungeTimer > 0 && killer.lungeKind === "walkspeed" && Math.hypot(killer.x - lPrevAX, killer.z - lPrevAZ) < kSpeed * dt * 0.22) {
          killer.lungeTimer = 0;
          applyKillerStun(1.0, true);
          SFX.hit();
        }
        if (killer.lungeTimer > 0) {
          for (var lh = 0; lh < candidates.length; lh++) {
            var lc = candidates[lh];
            if (lc.invuln <= 0 && Math.hypot(lc.x - killer.x, lc.z - killer.z) < 1.85 && Math.abs(lc.y - killer.y) < 2.2) {
              killer.animState = "MELEE_SLASH";
              killer.animTimer = 0.36;
              killer.lungeTimer = 0;
              killer.attackCd = 1.4;
              SFX.slash();
              spawnSlashArc(killer.x + Math.sin(killer.lungeAng) * 1.0, killer.y + 1.35, killer.z + Math.cos(killer.lungeAng) * 1.0, killer.lungeAng, 0.45, activeKillerDef.visor, 1.2);
              if (lc === player) damagePlayer(killer.lungeDmg);
              else damageBot(lc, killer.lungeDmg);
              if (killer.lungeKind === "behead") lc.helplessTimer = Math.max(lc.helplessTimer || 0, 5.0);
              else if (killer.lungeKind === "walkspeed") lc.burnTimer = Math.max(lc.burnTimer || 0, 4.5);
              else if (killer.lungeKind === "gashing") lc.bleedTimer = Math.max(lc.bleedTimer || 0, 5.0);
              else if (killer.lungeKind === "pursuit") lc.bleedTimer = Math.max(lc.bleedTimer || 0, 3.5);
              killer.lungeKind = "";
              break;
            }
          }
        }
        if (killer.lungeTimer <= 0 && killer.lungeKind === "behead") {
          killer.slowTimer = Math.max(killer.slowTimer, 1.25);
          killer.lungeKind = "";
        }
      } else {
        var ignoreW = killer.wallTarget;
        killer.repathTimer -= dt;
        if (killer.repathTimer <= 0 || killer.path.length === 0) {
          if (hasNavClearance(killer.x, killer.z, targetX, targetZ, 0.78, ignoreW, killer.y, targetY)) {
            killer.path = [{ x: targetX, z: targetZ }];
          } else {
            killer.path = findPath(killer.x, killer.z, targetX, targetZ, ignoreW, killer.y, targetY);
          }
          killer.repathTimer = killer.chasing ? 0.22 : 0.45;
        }

        while (killer.path.length > 1) {
          var kWp1Y = getFloorY(killer.path[1].x, killer.path[1].z, 20);
          if (!hasNavClearance(killer.x, killer.z, killer.path[1].x, killer.path[1].z, 0.78, ignoreW, killer.y, kWp1Y)) break;
          killer.path.shift();
        }
        while (killer.path.length > 1 && Math.hypot(killer.path[0].x - killer.x, killer.path[0].z - killer.z) < 1.25) {
          killer.path.shift();
        }

        var navPt = killer.path.length > 0 ? killer.path[0] : { x: targetX, z: targetZ };
        var chosenAng = Math.atan2(navPt.x - killer.x, navPt.z - killer.z);

        var probeAngles = [0, 0.45, -0.45, 0.95, -0.95, 1.45, -1.45];
        for (var pa = 0; pa < probeAngles.length; pa++) {
          var ang = chosenAng + probeAngles[pa];
          var pxTest = killer.x + Math.sin(ang) * 1.05;
          var pzTest = killer.z + Math.cos(ang) * 1.05;
          var blocked = false;
          for (var ci2 = 0; ci2 < colliders.length; ci2++) {
            var c2 = colliders[ci2];
            if (killer.y < c2.h - (c2.isDeck ? 0.45 : 0.35) && pxTest >= c2.x0 - 0.68 && pxTest <= c2.x1 + 0.68 && pzTest >= c2.z0 - 0.68 && pzTest <= c2.z1 + 0.68) {
              blocked = true;
              break;
            }
          }
          if (!blocked) {
            for (var rpi = 0; rpi < ramps.length; rpi++) {
              var rmp = ramps[rpi];
              if (pxTest >= rmp.x0 - 0.62 && pxTest <= rmp.x1 + 0.62 && pzTest >= rmp.z0 - 0.62 && pzTest <= rmp.z1 + 0.62) {
                if (killer.y < getRampHeightAt(rmp, pxTest, pzTest) - 0.52) {
                  blocked = true;
                  break;
                }
              }
            }
          }
          if (!blocked && !ignoreW) {
            for (var bw2 = 0; bw2 < builderWalls.length; bw2++) {
              var bwc = builderWalls[bw2];
              if (pxTest >= bwc.x0 - 0.68 && pxTest <= bwc.x1 + 0.68 && pzTest >= bwc.z0 - 0.68 && pzTest <= bwc.z1 + 0.68) {
                blocked = true;
                break;
              }
            }
          }
          if (!blocked) { chosenAng = ang; break; }
        }

        var kNext = resolveCircleCollisions(
          killer.x + Math.sin(chosenAng) * kSpeed * dt,
          killer.z + Math.cos(chosenAng) * kSpeed * dt,
          0.65,
          killer.y
        );
        killer.x = kNext.x;
        killer.z = kNext.z;

        killer.stuckCheckTimer += dt;
        if (killer.stuckCheckTimer >= 0.75) {
          var moved = Math.hypot(killer.x - killer.lastCheckX, killer.z - killer.lastCheckZ);
          killer.lastCheckX = killer.x;
          killer.lastCheckZ = killer.z;
          killer.stuckCheckTimer = 0;
          if (moved < 0.70 && killer.animState !== "SKILL_WINDUP") {
            if (!killer.chasing) {
              killer.wanderTarget = pickRandomWanderPoint(killer.x, killer.z);
              killer.wanderAge = 0;
            }
            killer.path = findPath(killer.x, killer.z, targetX, targetZ, ignoreW, killer.y, targetY);
            killer.repathTimer = 0.25;
          }
        }

        if (killer.animState !== "SKILL_WINDUP") {
          if (killer.turningTarget) {
            var gAng = Math.atan2(killer.turningTarget.x - killer.x, killer.turningTarget.z - killer.z);
            killer.rotY += angleDiff(killer.rotY, gAng) * Math.min(1, dt * 6.5);
          } else {
            killer.rotY += angleDiff(killer.rotY, chosenAng) * Math.min(1, dt * 10);
          }
        }
      }

      // Killer Vertical Follow on Ramps & Elevated Decks
      if (killer.ascensionTimer <= 0) {
        var kFloor = getFloorY(killer.x, killer.z, killer.y);
        if (killer.y > kFloor + 0.05) {
          killer.vy -= 22.5 * dt;
          killer.y += killer.vy * dt;
          if (killer.y <= kFloor) { killer.y = kFloor; killer.vy = 0; }
        } else {
          killer.y = kFloor;
          killer.vy = 0;
        }
      }
      var kAiDistMoved = Math.hypot(killer.x - kAiPrevX, killer.z - kAiPrevZ);
      if (killer.ascensionTimer <= 0 && kAiDistMoved > 0.001) {
        killer.walkPhase += kAiDistMoved * 1.35;
      } else {
        killer.walkPhase = relaxWalkPhase(killer.walkPhase, dt);
      }

      // Melee Attack: Top priority break Builderman wall, else nearby Sentry Turret, else survivor
      if (killer.attackCd <= 0 && !killer.voidRushActive && killer.ascensionTimer <= 0) {
        var wallHit = null;
        if (killer.wallTarget) {
          var wtCx = Math.max(killer.wallTarget.x0, Math.min(killer.x, killer.wallTarget.x1));
          var wtCz = Math.max(killer.wallTarget.z0, Math.min(killer.z, killer.wallTarget.z1));
          if (Math.hypot(killer.x - wtCx, killer.z - wtCz) < 1.95) {
            wallHit = killer.wallTarget;
          }
        }
        var turretHit = null;
        if (!wallHit) {
          for (var thI = 0; thI < builderTurrets.length; thI++) {
            var btCk = builderTurrets[thI];
            if (Math.hypot(killer.x - btCk.x, killer.z - btCk.z) < 1.85) {
              turretHit = btCk;
              break;
            }
          }
        }
        if (wallHit) {
          killer.animState = "MELEE_SLASH";
          killer.animTimer = 0.36;
          killer.attackCd = 1.25;
          SFX.slash();
          var wAng = Math.atan2(wallHit.x - killer.x, wallHit.z - killer.z);
          killer.rotY = wAng;
          spawnSlashArc(killer.x + Math.sin(wAng) * 1.0, killer.y + 1.35, killer.z + Math.cos(wAng) * 1.0, wAng, 0.45, [1.0, 0.72, 0.18], 1.15);
          damageBuilderWall(wallHit, 1);
        } else if (turretHit && (!killer.chaseTarget || Math.hypot(killer.chaseTarget.x - killer.x, killer.chaseTarget.z - killer.z) > 1.75)) {
          killer.animState = "MELEE_SLASH";
          killer.animTimer = 0.36;
          killer.attackCd = 1.25;
          SFX.slash();
          var tAng = Math.atan2(turretHit.x - killer.x, turretHit.z - killer.z);
          killer.rotY = tAng;
          spawnSlashArc(killer.x + Math.sin(tAng) * 1.0, killer.y + 1.25, killer.z + Math.cos(tAng) * 1.0, tAng, 0.45, [0.25, 0.85, 1.0], 1.15);
          damageBuilderTurret(turretHit, 1);
        } else {
          var hitTarget = null, hitDist = 1.75;
          var kCurFx = Math.sin(killer.rotY), kCurFz = Math.cos(killer.rotY);
          for (var ht = 0; ht < candidates.length; ht++) {
            var cH = candidates[ht];
            var dH = Math.hypot(cH.x - killer.x, cH.z - killer.z);
            if (dH < hitDist && cH.invuln <= 0 && Math.abs(cH.y - killer.y) < 2.2) {
              var hDot = (kCurFx * (cH.x - killer.x) + kCurFz * (cH.z - killer.z)) / Math.max(0.001, dH);
              if (hDot > -0.5 || dH < 0.85) {
                hitDist = dH;
                hitTarget = cH;
              }
            }
          }
          if (hitTarget) {
            killer.animState = "MELEE_SLASH";
            killer.animTimer = 0.36;
            killer.attackCd = killer.bloodHuntTimer > 0 ? 1.1 : 1.6;
            SFX.slash();
            var mAng = Math.atan2(hitTarget.x - killer.x, hitTarget.z - killer.z);
            spawnSlashArc(killer.x + Math.sin(mAng) * 1.0, killer.y + 1.35, killer.z + Math.cos(mAng) * 1.0, mAng, 0.45, activeKillerDef.visor, 1.05);
            applyKillerMeleeEffects(hitTarget, activeKillerDef.dmg);
          }
        }
      }
      }
    } else {
      // Human Killer: update chasing flag for bot AI awareness & check match end
      document.getElementById("vignette").style.opacity = "0";
      var hSeeing = false;
      var hClosest = 999;
      var aliveCount = 0, escapedCount = 0, killedCount = 0;
      for (var hbi = 0; hbi < survivorBots.length; hbi++) {
        var hbt = survivorBots[hbi];
        if (hbt.escaped) escapedCount++;
        else if (!hbt.alive) killedCount++;
        else {
          aliveCount++;
          var hbd = Math.hypot(hbt.x - killer.x, hbt.z - killer.z);
          if (hbd < hClosest) hClosest = hbd;
          if (hbd < 26 && hasLineOfSight(killer.x, killer.z, hbt.x, hbt.z)) hSeeing = true;
        }
      }
      killer.chasing = hSeeing || (hClosest < 16);
      if (survivorBots.length > 0 && aliveCount === 0) {
        if (escapedCount === 0) {
          state = "ESCAPED";
          killerWins++;
          safeSet("forsaken3d_kwins", String(killerWins));
          SFX.escape();
          showEndMenu("ALL SURVIVORS FORSAKEN!", "As " + activeKillerDef.name + ", you eliminated all " + killedCount + " survivors in " + runTime.toFixed(1) + "s.");
          return;
        } else {
          state = "CAUGHT";
          SFX.genDone();
          showEndMenu(killedCount > 0 ? "HUNT ENDED" : "SURVIVORS ESCAPED!", "Eliminated " + killedCount + " survivor(s), while " + escapedCount + " escaped.");
          return;
        }
      }
    }

    // Update Killer Projectiles (high shots pass cleanly overhead when crouching!)
    for (var pr = projectiles.length - 1; pr >= 0; pr--) {
      var pj = projectiles[pr];
      if (pj.homing) {
        var hBest = null, hDist = 26;
        if (playAs === "survivor") { hBest = player; hDist = Math.hypot(player.x - pj.x, player.z - pj.z); }
        for (var hbi2 = 0; hbi2 < survivorBots.length; hbi2++) {
          var hb2 = survivorBots[hbi2];
          if (hb2.alive && !hb2.escaped) {
            var hd2 = Math.hypot(hb2.x - pj.x, hb2.z - pj.z);
            if (hd2 < hDist) { hDist = hd2; hBest = hb2; }
          }
        }
        if (hBest) {
          var spdP = Math.hypot(pj.vx, pj.vz);
          var curAngP = Math.atan2(pj.vx, pj.vz);
          var tgtAngP = Math.atan2(hBest.x - pj.x, hBest.z - pj.z);
          var newAngP = curAngP + Math.max(-2.6 * dt, Math.min(2.6 * dt, angleDiff(curAngP, tgtAngP)));
          pj.vx = Math.sin(newAngP) * spdP;
          pj.vz = Math.cos(newAngP) * spdP;
          pj.rotY = newAngP;
        }
      }
      pj.x += pj.vx * dt;
      pj.z += pj.vz * dt;
      pj.life -= dt;
      if ((pj.kind === "slashLine" || pj.kind === "nova" || pj.kind === "bloodhook" || pj.kind === "bloodBat") && Math.random() < 0.7) {
        spawnParticle3d(pj.x, pj.y, pj.z, (Math.random()-0.5)*2, (Math.random()-0.5)*1.5, (Math.random()-0.5)*2, pj.color, 0.14, 0.25);
      }
      var hitWall = false;
      if (!pj.passWalls) {
        for (var cw = 0; cw < colliders.length; cw++) {
          var c3 = colliders[cw];
          if (c3.h > 1.3 && pj.y < c3.h + 0.2 && pj.x >= c3.x0 && pj.x <= c3.x1 && pj.z >= c3.z0 && pj.z <= c3.z1) {
            hitWall = true; break;
          }
        }
      }
      if (!hitWall) {
        for (var pbw = 0; pbw < builderWalls.length; pbw++) {
          var bwo = builderWalls[pbw];
          if (pj.y < (bwo.y || 0) + bwo.h + 0.35 && pj.x >= bwo.x0 - 0.3 && pj.x <= bwo.x1 + 0.3 && pj.z >= bwo.z0 - 0.3 && pj.z <= bwo.z1 + 0.3) {
            damageBuilderWall(bwo, 1);
            hitWall = true;
            break;
          }
        }
      }
      if (!hitWall) {
        for (var pbt = 0; pbt < builderTurrets.length; pbt++) {
          var btProj = builderTurrets[pbt];
          if (Math.hypot(pj.x - btProj.x, pj.z - btProj.z) < 0.95 && pj.y < (btProj.y || 0) + 1.8) {
            damageBuilderTurret(btProj, 1);
            hitWall = true;
            break;
          }
        }
      }
      var hitRadius = pj.kind === "slashLine" ? 1.55 : (pj.kind === "nova" ? 1.25 : (pj.kind === "bloodBat" ? 1.15 : 0.95));
      var pTop = player.y + (player.crouching ? 1.02 : 2.05);
      var pBot = player.y;
      var applyProjEffects = function(tgt) {
        if (pj.slow) tgt.slowTimer = Math.max(tgt.slowTimer || 0, 1.8);
        if (pj.reveal) tgt.revealTimer = Math.max(tgt.revealTimer || 0, pj.reveal);
        if (pj.helpless) tgt.helplessTimer = Math.max(tgt.helplessTimer || 0, pj.helpless);
        if (pj.bleed) tgt.bleedTimer = Math.max(tgt.bleedTimer || 0, pj.bleed);
        if (pj.burn) tgt.burnTimer = Math.max(tgt.burnTimer || 0, pj.burn);
        if (pj.entangle) {
          tgt.entangleStunTimer = 1.0 + Math.random() * 2.0;
          tgt.chargeTimer = 0;
          tgt.dashTimer = 0;
          tgt.sk8Timer = 0;
        }
        if (pj.pullToKiller) {
          var pDistK = Math.hypot(killer.x - tgt.x, killer.z - tgt.z);
          if (pDistK > 2.2) {
            var pStep = Math.min(8.5, pDistK - 1.8);
            var pAngK = Math.atan2(killer.x - tgt.x, killer.z - tgt.z);
            var pulled = resolveCircleCollisions(tgt.x + Math.sin(pAngK) * pStep, tgt.z + Math.cos(pAngK) * pStep, 0.55, tgt.y);
            tgt.x = pulled.x; tgt.z = pulled.z;
          }
        }
        if (pj.homing && activeKillerDef.id === "nosferatu") {
          killer.speedBoostTimer = Math.max(killer.speedBoostTimer || 0, 2.5);
        }
      };
      if (playAs === "survivor" && !hitWall && player.invuln <= 0 && Math.hypot(pj.x - player.x, pj.z - player.z) < hitRadius && pj.y <= pTop + 0.14 && pj.y >= pBot - 0.35) {
        damagePlayer(pj.dmg);
        applyProjEffects(player);
        hitWall = true;
      }
      if (!hitWall) {
        for (var bh = 0; bh < survivorBots.length; bh++) {
          var bt = survivorBots[bh];
          var bTop = bt.y + (bt.crouching ? 1.02 : 2.05);
          if (bt.alive && !bt.escaped && bt.invuln <= 0 && Math.hypot(pj.x - bt.x, pj.z - bt.z) < hitRadius && pj.y <= bTop + 0.14 && pj.y >= bt.y - 0.35) {
            damageBot(bt, pj.dmg);
            applyProjEffects(bt);
            hitWall = true;
            break;
          }
        }
      }
      if (!hitWall) {
        for (var pcl = clones.length - 1; pcl >= 0; pcl--) {
          var pcObj = clones[pcl];
          if (Math.hypot(pj.x - pcObj.x, pj.z - pcObj.z) < hitRadius && pj.y <= pcObj.y + 2.1) {
            for (var pcp = 0; pcp < 8; pcp++) spawnParticle3d(pcObj.x, pcObj.y + 1.2, pcObj.z, (Math.random()-0.5)*4, 2, (Math.random()-0.5)*4, [0.35, 0.9, 1.0], 0.18, 0.4);
            clones.splice(pcl, 1);
            hitWall = true;
            break;
          }
        }
      }
      if (hitWall || pj.life <= 0) {
        if (pj.kind === "nova" && pj.pullRadius) {
          SFX.slash();
          for (var nvp = 0; nvp < 16; nvp++) spawnParticle3d(pj.x, pj.y, pj.z, (Math.random()-0.5)*7, (Math.random()-0.2)*4, (Math.random()-0.5)*7, [0.78, 0.32, 1.0], 0.24, 0.5);
          var nvTargets = [];
          if (playAs === "survivor") nvTargets.push(player);
          for (var nvb = 0; nvb < survivorBots.length; nvb++) if (survivorBots[nvb].alive && !survivorBots[nvb].escaped) nvTargets.push(survivorBots[nvb]);
          for (var nvi = 0; nvi < nvTargets.length; nvi++) {
            var nvt = nvTargets[nvi];
            var nvDist = Math.hypot(nvt.x - pj.x, nvt.z - pj.z);
            if (nvDist < pj.pullRadius) {
              var nvAng = Math.atan2(pj.x - nvt.x, pj.z - nvt.z);
              var nvPull = Math.min(3.5, Math.max(0.5, nvDist - 0.8));
              var nvPos = resolveCircleCollisions(nvt.x + Math.sin(nvAng) * nvPull, nvt.z + Math.cos(nvAng) * nvPull, 0.55, nvt.y);
              nvt.x = nvPos.x; nvt.z = nvPos.z;
              nvt.slowTimer = Math.max(nvt.slowTimer || 0, 2.0);
              nvt.hallucination = Math.min(3, (nvt.hallucination || 0) + 1);
              if (!hitWall && nvt.invuln <= 0) {
                if (nvt === player) damagePlayer(14);
                else damageBot(nvt, 14);
              }
            }
          }
        }
        projectiles.splice(pr, 1);
      }
    }

    // Floor Pizza Pickups (Player & Survivor Bots)
    for (var pzIdx = pizzas.length - 1; pzIdx >= 0; pzIdx--) {
      var pz = pizzas[pzIdx];
      if (pz.pickupDelay > 0) pz.pickupDelay = Math.max(0, pz.pickupDelay - dt);
      if (pz.pickupDelay <= 0) {
        var eaten = false;
        if (playAs === "survivor" && player.hp < player.maxHp && Math.hypot(player.x - pz.x, player.z - pz.z) < 1.35) {
          player.hp = Math.min(player.maxHp, player.hp + 35);
          eaten = true;
        } else {
          for (var pb = 0; pb < survivorBots.length; pb++) {
            var bEat = survivorBots[pb];
            if (bEat.alive && !bEat.escaped && bEat.hp < bEat.maxHp && Math.hypot(bEat.x - pz.x, bEat.z - pz.z) < 1.35) {
              bEat.hp = Math.min(bEat.maxHp, bEat.hp + 35);
              eaten = true;
              break;
            }
          }
        }
        if (eaten) {
          SFX.genDone();
          for (var hpP = 0; hpP < 8; hpP++) {
            spawnParticle3d(pz.x, (pz.y || 0) + 0.45, pz.z, (Math.random()-0.5)*3, 2+Math.random()*2, (Math.random()-0.5)*3, [0.3, 1.0, 0.45], 0.16, 0.5);
          }
          pizzas.splice(pzIdx, 1);
        }
      }
    }

    // Update Camera with Wall Clip Prevention & Elevation/Crouch Tracking
    var camFocus = playAs === "killer" ? killer : player;
    var lookTargetX = camFocus.x;
    var lookTargetY = camFocus.y + (playAs === "killer" ? 1.85 : (player.crouching ? 0.88 : 1.45));
    var lookTargetZ = camFocus.z;
    var desiredDist = camDist;
    var cFx = Math.sin(camYaw) * Math.cos(camPitch);
    var cFy = Math.sin(camPitch);
    var cFz = -Math.cos(camYaw) * Math.cos(camPitch);

    for (var ray = 0.5; ray <= camDist; ray += 0.45) {
      var rxPos = lookTargetX - cFx * ray;
      var rzPos = lookTargetZ - cFz * ray;
      var ryPos = lookTargetY + cFy * ray;
      var clipped = false;
      for (var cj = 0; cj < colliders.length; cj++) {
        var col = colliders[cj];
        if (ryPos < col.h && rxPos >= col.x0 - 0.2 && rxPos <= col.x1 + 0.2 && rzPos >= col.z0 - 0.2 && rzPos <= col.z1 + 0.2) {
          clipped = true; break;
        }
      }
      if (clipped) { desiredDist = Math.max(1.8, ray - 0.4); break; }
    }

    camPos[0] = lookTargetX - cFx * desiredDist;
    camPos[1] = Math.max(camFocus.y + 0.65, lookTargetY + cFy * desiredDist);
    camPos[2] = lookTargetZ - cFz * desiredDist;

    // Update HUD DOM
    document.getElementById("hud-gens").textContent = fixedCount + " / 4";
    var mins = Math.floor(runTime / 60);
    var secs = Math.floor(runTime % 60);
    document.getElementById("hud-time").textContent =
      (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;

    var stanceEl = document.getElementById("hud-stance");
    var passEl = document.getElementById("hud-passive");
    var crouchBtn = document.getElementById("btn-crouch");
    var abBtn = document.getElementById("btn-ability");
    var abBtn2 = document.getElementById("btn-ability2");
    var abBtn3 = document.getElementById("btn-ability3");
    var voidGauge = document.getElementById("void-rush-gauge");
    var voidArc = document.getElementById("void-rush-arc");
    var voidTime = document.getElementById("void-rush-time");
    var voidLabel = document.getElementById("void-rush-label");

    if (playAs === "killer") {
      document.getElementById("hp-num").textContent = String(activeKillerDef.dmg);
      document.getElementById("hp-bar").style.width = "100%";
      document.getElementById("stam-num").textContent = String(Math.floor(killer.stamina));
      document.getElementById("stam-bar").style.width = killer.stamina + "%";
      stanceEl.textContent = killer.stunTimer > 0
        ? ("STUNNED " + killer.stunTimer.toFixed(1) + "s")
        : (killer.voidRushActive ? "VOID RUSH!" : (killer.ascensionTimer > 0 ? "ASCENSION!" : (killer.bloodHuntTimer > 0 ? "BLOOD HUNT!" : (killer.rageTimer > 0 ? "RAGING PACE!" : (killer.lungeTimer > 0 ? "LUNGING!" : (killer.sprinting ? "SPRINTING" : "KILLER READY"))))));
      stanceEl.style.color = killer.stunTimer > 0 ? "#facc15" : (killer.voidRushActive ? "#d8b4fe" : ((killer.rageTimer > 0 || killer.bloodHuntTimer > 0 || killer.lungeTimer > 0) ? "#ff2e2e" : "#fca5a5"));
      if (killer.slowTimer > 0) passEl.textContent = "SLOWED " + killer.slowTimer.toFixed(1) + "s";
      else if (killer.unstoppableTimer > 0) passEl.textContent = "UNSTOPPABLE " + killer.unstoppableTimer.toFixed(1) + "s";
      else if (activeKillerDef.id === "guest666") passEl.textContent = "BLOOD: " + Math.round(killer.bloodMeter || 0) + "% · SPD " + activeKillerDef.walkSpeed.toFixed(1);
      else passEl.textContent = activeKillerDef.name + " · SPD " + activeKillerDef.walkSpeed.toFixed(1);

      crouchBtn.textContent = killer.attackCd > 0 ? ("[E] SLASH (" + killer.attackCd.toFixed(1) + "s)") : "[E] SLASH READY";
      crouchBtn.classList.toggle("ready", killer.attackCd <= 0 && killer.stunTimer <= 0);

      if (killer.skillTimer > 0) {
        abBtn.textContent = "[F] " + activeKillerDef.move1Name + " (" + Math.ceil(killer.skillTimer) + "s)";
        abBtn.classList.remove("ready");
      } else {
        abBtn.textContent = "[F] " + activeKillerDef.move1Name + " READY";
        abBtn.classList.add("ready");
      }
      if (killer.voidRushActive) {
        abBtn2.textContent = "[G] RUSHING (" + Math.max(0, killer.voidRushMax - killer.voidRushElapsed).toFixed(1) + "s)";
        abBtn2.classList.add("ready");
      } else if (killer.pursuitCharging) {
        abBtn2.textContent = "[G] CHARGING!";
        abBtn2.classList.add("ready");
      } else if (killer.ascensionTimer > 0) {
        abBtn2.textContent = "[G] NIGHT DIVE!";
        abBtn2.classList.add("ready");
      } else if (killer.skill2Timer > 0) {
        abBtn2.textContent = "[G] " + activeKillerDef.move2Name + " (" + Math.ceil(killer.skill2Timer) + "s)";
        abBtn2.classList.remove("ready");
      } else {
        abBtn2.textContent = "[G] " + activeKillerDef.move2Name + " READY";
        abBtn2.classList.add("ready");
      }
      if (abBtn3) {
        if (killer.skill3Timer > 0) {
          abBtn3.textContent = "[T] " + (activeKillerDef.move3Name || "SPECIAL") + " (" + Math.ceil(killer.skill3Timer) + "s)";
          abBtn3.classList.remove("ready");
        } else {
          abBtn3.textContent = "[T] " + (activeKillerDef.move3Name || "SPECIAL") + " READY";
          abBtn3.classList.add("ready");
        }
      }

      if (killer.voidRushActive) {
        var vrFrac = Math.min(1, Math.max(0, killer.voidRushElapsed / Math.max(0.5, killer.voidRushMax)));
        var vrRem = Math.max(0, killer.voidRushMax - killer.voidRushElapsed);
        voidGauge.classList.add("visible");
        voidArc.style.strokeDashoffset = (220 * (1 - vrFrac)).toFixed(1);
        voidArc.style.stroke = vrFrac > 0.72 ? "#ff2e2e" : "#c084fc";
        voidTime.textContent = vrRem.toFixed(1) + "s";
        voidTime.style.color = vrFrac > 0.72 ? "#fca5a5" : "#f5f5f7";
        voidLabel.textContent = vrFrac > 0.72 ? "VOID RUSH ENDING!" : "HOLD [G] · VOID RUSH";
      } else if (killer.pursuitCharging) {
        var pcFrac = Math.min(1, Math.max(0, killer.pursuitChargeElapsed / 1.4));
        voidGauge.classList.add("visible");
        voidArc.style.strokeDashoffset = (220 * (1 - pcFrac)).toFixed(1);
        voidArc.style.stroke = "#ff2e2e";
        voidTime.textContent = Math.round(pcFrac * 100) + "%";
        voidTime.style.color = "#fca5a5";
        voidLabel.textContent = "RELEASE [G] TO POUNCE";
      } else if (killer.ascensionTimer > 0) {
        var ascFrac = Math.min(1, Math.max(0, (2.6 - killer.ascensionTimer) / 2.6));
        voidGauge.classList.add("visible");
        voidArc.style.strokeDashoffset = (220 * (1 - ascFrac)).toFixed(1);
        voidArc.style.stroke = "#fb7185";
        voidTime.textContent = Math.max(0, killer.ascensionTimer).toFixed(1) + "s";
        voidTime.style.color = "#fda4af";
        voidLabel.textContent = "[G / CLICK] NIGHT DIVE";
      } else {
        voidGauge.classList.remove("visible");
      }
    } else {
      voidGauge.classList.remove("visible");
      document.getElementById("hp-num").textContent = String(Math.ceil(player.hp));
      document.getElementById("hp-bar").style.width = ((player.hp / player.maxHp) * 100) + "%";
      document.getElementById("stam-num").textContent = String(Math.floor(player.stamina));
      document.getElementById("stam-bar").style.width = player.stamina + "%";

      stanceEl.textContent = player.entangleStunTimer > 0
        ? ("ENTANGLED " + player.entangleStunTimer.toFixed(1) + "s")
        : (player.helplessTimer > 0 ? ("HELPLESS " + player.helplessTimer.toFixed(1) + "s")
        : (player.bleedTimer > 0 ? ("BLEEDING " + player.bleedTimer.toFixed(1) + "s")
        : (player.burnTimer > 0 ? ("BURNING " + player.burnTimer.toFixed(1) + "s")
        : (player.crouching ? "CROUCH · STEALTH" : (player.sk8Timer > 0 ? ("SK8 BOOST " + player.sk8Timer.toFixed(1) + "s") : (!player.onGround ? "AIRBORNE" : "STANCE: STAND"))))));
      stanceEl.style.color = player.entangleStunTimer > 0 ? "#4ade80" : ((player.helplessTimer > 0 || player.bleedTimer > 0) ? "#f87171" : (player.burnTimer > 0 ? "#fb923c" : (player.crouching ? "#7dd3fc" : (player.sk8Timer > 0 ? "#f472b6" : "#a1a1aa"))));
      if (player.warpTimer > 0) passEl.textContent = "c00lgui WARPING " + player.warpTimer.toFixed(1) + "s";
      else if (role === "chance") passEl.textContent = "CHARGES: " + player.chanceCharges + " · WEAK: " + player.weaknessStacks;
      else if (role === "twotime") passEl.textContent = player.secondLifeUsed ? "2ND LIFE USED" : ("OBLATION: " + player.oblation + "%");
      else if (player.shieldTimer > 0) passEl.textContent = "SHIELDED " + Math.ceil(player.shieldTimer) + "s";
      else if (player.stealthTimer > 0 || player.invisTimer > 0) passEl.textContent = "STEALTHED";
      else passEl.textContent = "";

      crouchBtn.textContent = "[C] CROUCH";
      crouchBtn.classList.toggle("ready", player.crouching);

      var mvNames = SURVIVOR_MOVES[role] || SURVIVOR_DEFS[0];
      if (player.helplessTimer > 0) {
        abBtn.textContent = "[F] HELPLESS (" + Math.ceil(player.helplessTimer) + "s)";
        abBtn.classList.remove("ready");
      } else if (player.skillCd > 0) {
        abBtn.textContent = "[F] " + mvNames.m1 + " (" + Math.ceil(player.skillCd) + "s)";
        abBtn.classList.remove("ready");
      } else {
        abBtn.textContent = "[F] " + mvNames.m1 + " READY";
        abBtn.classList.add("ready");
      }
      if (player.helplessTimer > 0) {
        abBtn2.textContent = "[G] HELPLESS (" + Math.ceil(player.helplessTimer) + "s)";
        abBtn2.classList.remove("ready");
      } else if (player.warpTimer > 0) {
        abBtn2.textContent = "[G] WARPING " + player.warpTimer.toFixed(1) + "s";
        abBtn2.classList.remove("ready");
      } else if (player.skill2Cd > 0) {
        abBtn2.textContent = "[G] " + mvNames.m2 + " (" + Math.ceil(player.skill2Cd) + "s)";
        abBtn2.classList.remove("ready");
      } else {
        abBtn2.textContent = "[G] " + mvNames.m2 + " READY";
        abBtn2.classList.add("ready");
      }
    }

    // Update Middle-Left Killer Moves Buttons & Chase / Survivor Tracker
    var km1 = document.getElementById("killer-move-1");
    var km2 = document.getElementById("killer-move-2");
    var km3 = document.getElementById("killer-move-3");
    var km1Cd = document.getElementById("killer-m1-cd");
    var km2Cd = document.getElementById("killer-m2-cd");
    var km3Cd = document.getElementById("killer-m3-cd");
    var m1Active = (killer.activeMoveFlash > 0 && killer.activeMoveIdx === 1) || (killer.animState === "SKILL_WINDUP" && killer.pendingSkillNum === 1);
    var m2Active = killer.voidRushActive || killer.pursuitCharging || killer.ascensionTimer > 0 || (killer.activeMoveFlash > 0 && killer.activeMoveIdx === 2) || (killer.animState === "SKILL_WINDUP" && killer.pendingSkillNum === 2);
    var m3Active = killer.rageTimer > 0 || killer.bloodHuntTimer > 0 || (killer.activeMoveFlash > 0 && killer.activeMoveIdx === 3) || (killer.animState === "SKILL_WINDUP" && killer.pendingSkillNum === 3);
    km1.classList.toggle("active", m1Active);
    km2.classList.toggle("active", m2Active);
    km1.classList.toggle("ready", killer.skillTimer <= 0 && !m1Active);
    km2.classList.toggle("ready", killer.skill2Timer <= 0 && !m2Active);
    km1Cd.textContent = m1Active ? "ATTACKING!" : (killer.skillTimer > 0 ? Math.ceil(killer.skillTimer) + "s COOLDOWN" : (playAs === "killer" ? "READY [F]" : "READY"));
    km2Cd.textContent = killer.voidRushActive ? ("RUSHING " + Math.max(0, killer.voidRushMax - killer.voidRushElapsed).toFixed(1) + "s") : (m2Active ? "ATTACKING!" : (killer.skill2Timer > 0 ? Math.ceil(killer.skill2Timer) + "s COOLDOWN" : (playAs === "killer" ? "READY [G]" : "READY")));
    if (km3 && km3Cd) {
      km3.classList.toggle("active", m3Active);
      km3.classList.toggle("ready", killer.skill3Timer <= 0 && !m3Active);
      km3Cd.textContent = m3Active ? "ACTIVE!" : (killer.skill3Timer > 0 ? Math.ceil(killer.skill3Timer) + "s COOLDOWN" : (playAs === "killer" ? "READY [T]" : "READY"));
    }

    var chaseCard = document.getElementById("chase-card");
    var chaseState = document.getElementById("chase-state");
    var chaseTimer = document.getElementById("chase-timer");
    var chaseSub = document.getElementById("chase-sub");
    var chaseFill = document.getElementById("chase-fill");
    if (playAs === "killer") {
      var aliveSurv = 0, nearSDist = 999;
      for (var csI = 0; csI < survivorBots.length; csI++) {
        if (survivorBots[csI].alive && !survivorBots[csI].escaped) {
          aliveSurv++;
          var sdK = Math.hypot(survivorBots[csI].x - killer.x, survivorBots[csI].z - killer.z);
          if (sdK < nearSDist) nearSDist = sdK;
        }
      }
      chaseCard.classList.toggle("active", aliveSurv > 0 && nearSDist < 18);
      chaseCard.classList.toggle("leaving", killer.stunTimer > 0);
      chaseState.textContent = killer.stunTimer > 0 ? "STUNNED!" : "SURVIVORS";
      chaseTimer.textContent = aliveSurv + " / " + survivorBots.length;
      chaseSub.textContent = killer.stunTimer > 0
        ? ("STUNNED " + killer.stunTimer.toFixed(1) + "s")
        : (aliveSurv > 0 ? ("NEAREST SURVIVOR: " + Math.round(nearSDist) + "m") : "ALL ELIMINATED");
      chaseFill.style.width = survivorBots.length > 0 ? Math.round((aliveSurv / survivorBots.length) * 100) + "%" : "0%";
    } else if (!killer.chasing || killer.chaseTarget !== player) {
      chaseCard.classList.remove("active", "leaving");
      chaseState.textContent = "NO CHASE";
      chaseTimer.textContent = "0.0s";
      chaseSub.textContent = "KILLER PATROLLING";
      chaseFill.style.width = "0%";
    } else if (killer.chaseSeeing) {
      chaseCard.classList.add("active");
      chaseCard.classList.remove("leaving");
      chaseState.textContent = "IN CHASE";
      chaseTimer.textContent = "2.0s";
      chaseSub.textContent = "SPOTTED — BREAK LOS TO LEAVE";
      chaseFill.style.width = "100%";
    } else {
      var remChase = Math.max(0, killer.lostSightTimer);
      chaseCard.classList.add("leaving");
      chaseCard.classList.remove("active");
      chaseState.textContent = remChase <= 0.7 ? "ALMOST LOST!" : "IN CHASE";
      chaseTimer.textContent = remChase.toFixed(1) + "s";
      chaseSub.textContent = remChase <= 0.7 ? "LEAVING CHASE (" + remChase.toFixed(1) + "s)" : "OUT OF SIGHT — LEAVES IN " + remChase.toFixed(1) + "s";
      chaseFill.style.width = Math.min(100, Math.max(0, (remChase / 2.0) * 100)).toFixed(1) + "%";
    }
  }

  function damageBot(bot, amt) {
    var mult = bot.shieldTimer > 0 ? 0.2 : (bot.slateskinTimer > 0 ? 0.3 : 1.0);
    if (activeKillerDef.id === "corruptor" && bot.entangleStunTimer > 0) mult *= 0.05;
    var finalAmt = Math.max(1, Math.round(amt * mult));
    bot.hp = Math.max(0, bot.hp - finalAmt);
    bot.invuln = 1.6;
    if (bot.slateskinTimer <= 0 && bot.shieldTimer <= 0 && bot.entangleStunTimer <= 0) bot.hitBoost = 1.15;
    SFX.hit();
    for (var s = 0; s < 8; s++) {
      spawnParticle3d(bot.x, bot.y + 1.2, bot.z, (Math.random()-0.5)*5, 2+Math.random()*3, (Math.random()-0.5)*5, bot.entangleStunTimer > 0 ? [0.22,1.0,0.35] : (bot.shieldTimer > 0 ? [0.3,0.8,1.0] : (bot.slateskinTimer > 0 ? [0.6,0.65,0.72] : [0.95,0.12,0.12])), 0.18, 0.45);
    }
    if (bot.hp <= 0) {
      if (bot.role === "twotime" && bot.oblation >= 100 && !bot.secondLifeUsed) {
        bot.secondLifeUsed = true;
        bot.hp = Math.round(bot.maxHp * 0.55);
        bot.invuln = 2.4;
        SFX.genDone();
        for (var rv = 0; rv < 14; rv++) spawnParticle3d(bot.x, bot.y + 1.2, bot.z, (Math.random()-0.5)*6, 3, (Math.random()-0.5)*6, [0.75,0.35,1.0], 0.24, 0.6);
        return;
      }
      bot.alive = false;
      if (killer.bloodHuntTimer > 0) {
        killer.bloodHuntTimer += 4.0;
        killer.skillTimer = 0;
        killer.skill2Timer = 0;
      }
    }
  }

  function damagePlayer(amt) {
    var mult = player.shieldTimer > 0 ? 0.2 : (player.slateskinTimer > 0 ? 0.3 : 1.0);
    if (role === "chance" && player.weaknessStacks > 0) mult *= (1 + 0.2 * player.weaknessStacks);
    if (activeKillerDef.id === "corruptor" && player.entangleStunTimer > 0) mult *= 0.05;
    var finalAmt = Math.max(1, Math.round(amt * mult));
    player.hp = Math.max(0, player.hp - finalAmt);
    player.invuln = 1.6;
    if (player.slateskinTimer <= 0 && player.shieldTimer <= 0 && player.entangleStunTimer <= 0) player.hitBoost = 1.15;
    SFX.hit();
    for (var s = 0; s < 10; s++) {
      spawnParticle3d(player.x, player.y + 1.2, player.z, (Math.random()-0.5)*5, 2+Math.random()*3, (Math.random()-0.5)*5, player.entangleStunTimer > 0 ? [0.22,1.0,0.35] : (player.shieldTimer > 0 ? [0.3,0.8,1.0] : (player.slateskinTimer > 0 ? [0.6,0.65,0.72] : [0.95,0.12,0.12])), 0.18, 0.45);
    }
    if (player.hp <= 0) {
      if (role === "twotime" && player.oblation >= 100 && !player.secondLifeUsed) {
        player.secondLifeUsed = true;
        player.hp = Math.round(player.maxHp * 0.55);
        player.invuln = 2.4;
        var spRev = resolveCircleCollisions(activeMapDef.playerSpawn[0], activeMapDef.playerSpawn[1], 0.55, 0);
        player.x = spRev.x; player.z = spRev.z;
        player.y = getFloorY(player.x, player.z, 0); player.vy = 0;
        SFX.genDone();
        for (var rv = 0; rv < 16; rv++) spawnParticle3d(player.x, player.y + 1.2, player.z, (Math.random()-0.5)*6, 3, (Math.random()-0.5)*6, [0.75,0.35,1.0], 0.25, 0.6);
        return;
      }
      state = "CAUGHT";
      showEndMenu("FORSAKEN BY " + activeKillerDef.name, "You repaired " + fixedCount + " of 4 generators before falling.");
    }
  }

  function showEndMenu(title, sub) {
    if (document.pointerLockElement === canvas && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (err) {}
    }
    document.getElementById("hud-killer-moves").style.display = "none";
    var fb = document.getElementById("menu-heading");
    fb.style.display = "block";
    fb.textContent = title;
    document.getElementById("menu-sub").textContent = sub;
    document.getElementById("btn-start").textContent = "PLAY AGAIN";
    updateMenuStats();
    document.getElementById("menu-overlay").classList.remove("hidden");
  }

  /* @FORSAKEN_SHARED_DRAW_START */
  // ---- Articulated R6 Characters & Killer Slashing Animations ----
  var tmpMat = mat4Identity();

  function relaxWalkPhase(ph, dt) {
    if (!ph) return 0;
    var target = Math.round(ph / Math.PI) * Math.PI;
    var diff = target - ph;
    var step = Math.min(Math.abs(diff), dt * 10);
    return Math.abs(diff) < 0.02 ? target : ph + Math.sign(diff) * step;
  }

  function getLimbTip(jx, jy, jz, yaw, pitch, dist) {
    var sp = Math.sin(pitch);
    return {
      x: jx - Math.sin(yaw) * sp * dist,
      y: jy - Math.cos(pitch) * dist,
      z: jz - Math.cos(yaw) * sp * dist
    };
  }

  function drawJointedBox(jx, jy, jz, yaw, pitch, sx, sy, sz, col, em) {
    var sp = Math.sin(pitch), cp = Math.cos(pitch), hy = sy * 0.5;
    mat4Model(
      tmpMat,
      jx - Math.sin(yaw) * sp * hy,
      jy - cp * hy,
      jz - Math.cos(yaw) * sp * hy,
      yaw,
      pitch,
      sx, sy, sz
    );
    drawMesh(unitBox, tmpMat, col[0], col[1], col[2], em || 0);
  }

  function drawSurvivor(x, y, z, rotY, walkPhase, roleId, slateskin, crouching, stealth, shield, sk8, entangled, isDecoy) {
    var rId = roleId || role;
    var legH = crouching ? 0.56 : 0.74;
    var torsoH = crouching ? 0.74 : 0.82;
    var armH = crouching ? 0.68 : 0.76;
    var legBasePitch = crouching ? -0.26 : 0;
    var swing = Math.sin(walkPhase) * (crouching ? 0.34 : 0.56);
    var bob = Math.abs(Math.sin(walkPhase)) * (crouching ? 0.025 : 0.05);
    var torsoLean = crouching ? 0.36 : Math.min(0.16, Math.abs(swing) * 0.24);
    var emB = isDecoy ? 0.35 : 0;

    var bodyCol = [0.88, 0.52, 0.14];
    var headCol = [0.98, 0.84, 0.24];
    var legCol = [0.14, 0.17, 0.24];

    if (rId === "noob") { bodyCol = [0.16, 0.48, 0.92]; legCol = [0.22, 0.72, 0.32]; }
    else if (rId === "guest") { bodyCol = [0.20, 0.26, 0.38]; headCol = [0.94, 0.78, 0.62]; legCol = [0.14, 0.18, 0.26]; }
    else if (rId === "medic") { bodyCol = [0.90, 0.22, 0.22]; legCol = [0.16, 0.18, 0.24]; }
    else if (rId === "builder") { bodyCol = [0.88, 0.48, 0.14]; legCol = [0.18, 0.22, 0.28]; }
    else if (rId === "shedletsky") { bodyCol = [0.92, 0.92, 0.94]; legCol = [0.18, 0.36, 0.74]; }
    else if (rId === "twotime") { bodyCol = [0.18, 0.16, 0.24]; headCol = [0.88, 0.88, 0.92]; legCol = [0.12, 0.11, 0.16]; }
    else if (rId === "chance") { bodyCol = [0.14, 0.14, 0.18]; headCol = [0.92, 0.92, 0.94]; legCol = [0.10, 0.10, 0.14]; }
    else if (rId === "n7") { bodyCol = [0.14, 0.42, 0.78]; headCol = [0.96, 0.82, 0.26]; legCol = [0.14, 0.18, 0.26]; }
    else if (rId === "dusekkar") { bodyCol = [0.22, 0.20, 0.55]; headCol = [0.30, 0.86, 1.0]; legCol = [0.16, 0.14, 0.42]; }
    else if (rId === "taph") { bodyCol = [0.38, 0.30, 0.16]; headCol = [0.14, 0.12, 0.16]; legCol = [0.24, 0.18, 0.12]; }
    else if (rId === "veeronica") { bodyCol = [0.92, 0.26, 0.68]; headCol = [0.18, 0.20, 0.26]; legCol = [0.14, 0.14, 0.20]; }

    if (slateskin) { bodyCol = [0.46, 0.50, 0.56]; headCol = [0.58, 0.62, 0.68]; legCol = [0.38, 0.42, 0.48]; }
    if (stealth) { bodyCol = [bodyCol[0]*0.38, bodyCol[1]*0.38, bodyCol[2]*0.48]; headCol = [headCol[0]*0.45, headCol[1]*0.45, headCol[2]*0.55]; }
    if (isDecoy) { bodyCol = [0.24, 0.76, 0.95]; headCol = [0.45, 0.92, 1.0]; }

    var fwdX = Math.sin(rotY), fwdZ = Math.cos(rotY);
    var rgtX = Math.cos(rotY), rgtZ = -Math.sin(rotY);

    if (sk8) {
      mat4Model(tmpMat, x, y + 0.10, z, rotY, 0, 0.50, 0.09, 1.32);
      drawMesh(unitOct, tmpMat, 0.98, 0.25, 0.78, 0.65);
      var wOff = [[-0.20, 0.42], [0.20, 0.42], [-0.20, -0.42], [0.20, -0.42]];
      for (var wi = 0; wi < 4; wi++) {
        mat4ModelSlant(tmpMat, x + rgtX * wOff[wi][0] + fwdX * wOff[wi][1], y + 0.06, z + rgtZ * wOff[wi][0] + fwdZ * wOff[wi][1], rotY, Math.PI * 0.5, 0.12, 0.08, 0.12);
        drawMesh(unitCyl, tmpMat, 0.25, 0.92, 1.0, 0.5);
      }
    }

    var hipY = y + legH * (crouching ? 0.92 : 0.98) + bob;
    drawJointedBox(x - rgtX * 0.18, hipY, z - rgtZ * 0.18, rotY, swing + legBasePitch, 0.28, legH, 0.28, legCol, emB);
    drawJointedBox(x + rgtX * 0.18, hipY, z + rgtZ * 0.18, rotY, -swing + legBasePitch, 0.28, legH, 0.28, legCol, emB);

    var upX = fwdX * Math.sin(torsoLean), upY = Math.cos(torsoLean), upZ = fwdZ * Math.sin(torsoLean);
    var tFwdX = fwdX * Math.cos(torsoLean), tFwdY = -Math.sin(torsoLean), tFwdZ = fwdZ * Math.cos(torsoLean);
    var torsoCx = x + upX * (torsoH * 0.5);
    var torsoY = hipY + upY * (torsoH * 0.5);
    var torsoCz = z + upZ * (torsoH * 0.5);
    var tScaleY = torsoH / 0.82;

    mat4Model(tmpMat, torsoCx, torsoY, torsoCz, rotY, torsoLean, 0.68, torsoH, 0.38);
    drawMesh(unitBox, tmpMat, bodyCol[0], bodyCol[1], bodyCol[2], emB);

    // Character-specific Torso Gear, Belts & Side Props
    if (rId === "noob") {
      var nbBeltOff = -0.34 * tScaleY;
      mat4Model(tmpMat, torsoCx + upX * nbBeltOff, torsoY + upY * nbBeltOff, torsoCz + upZ * nbBeltOff, rotY, torsoLean, 0.72, 0.09 * tScaleY, 0.42);
      drawMesh(unitBox, tmpMat, 0.14, 0.15, 0.18, emB);
      var bx = torsoCx + upX * (-0.30 * tScaleY) - rgtX * 0.28 - tFwdX * 0.27;
      var by = torsoY + upY * (-0.30 * tScaleY) - tFwdY * 0.27;
      var bz = torsoCz + upZ * (-0.30 * tScaleY) - rgtZ * 0.28 - tFwdZ * 0.27;
      mat4Model(tmpMat, torsoCx + upX * (-0.28 * tScaleY) - rgtX * 0.24 - tFwdX * 0.21, torsoY + upY * (-0.28 * tScaleY) - tFwdY * 0.21, torsoCz + upZ * (-0.28 * tScaleY) - rgtZ * 0.24 - tFwdZ * 0.21, rotY, torsoLean, 0.16, 0.14, 0.10);
      drawMesh(unitBox, tmpMat, 0.18, 0.20, 0.24, emB);
      mat4Model(tmpMat, bx, by, bz, rotY, torsoLean + 0.15, 0.17, 0.27, 0.17);
      drawMesh(unitCyl, tmpMat, 0.80, 0.14, 0.14, 0.15);
      mat4Model(tmpMat, bx, by + 0.01, bz, rotY, torsoLean + 0.15, 0.178, 0.10, 0.178);
      drawMesh(unitCyl, tmpMat, 0.98, 0.78, 0.16, 0.25);
    } else if (rId === "dusekkar") {
      mat4Model(tmpMat, x, y + legH * 0.65, z, rotY, torsoLean * 0.35, 0.78, 0.68 * tScaleY, 0.56);
      drawMesh(unitCyl, tmpMat, 0.18, 0.16, 0.46, emB);
    } else if (rId === "taph") {
      mat4Model(tmpMat, torsoCx - upX * 0.12, torsoY - upY * 0.12, torsoCz - upZ * 0.12, rotY, torsoLean, 0.80, 0.95 * tScaleY, 0.54);
      drawMesh(unitCyl, tmpMat, 0.32, 0.25, 0.14, emB);
      mat4Model(tmpMat, torsoCx - rgtX * 0.38 - upX * 0.16, torsoY - upY * 0.16, torsoCz - rgtZ * 0.38 - upZ * 0.16, rotY, 0, 0.24, 0.24, 0.24);
      drawMesh(unitSphere, tmpMat, 0.92, 0.22, 0.88, 0.75);
    } else if (rId === "builder") {
      var bdBeltOff = -0.28 * tScaleY;
      mat4Model(tmpMat, torsoCx + upX * bdBeltOff, torsoY + upY * bdBeltOff, torsoCz + upZ * bdBeltOff, rotY, torsoLean, 0.74, 0.16 * tScaleY, 0.44);
      drawMesh(unitBox, tmpMat, 0.28, 0.30, 0.34, emB);
    } else if (rId === "medic") {
      mat4Model(tmpMat, torsoCx + tFwdX * 0.205, torsoY + tFwdY * 0.205, torsoCz + tFwdZ * 0.205, rotY, torsoLean, 0.46, 0.58 * tScaleY, 0.05);
      drawMesh(unitBox, tmpMat, 0.96, 0.96, 0.96, emB);
    } else if (rId === "chance") {
      mat4Model(tmpMat, torsoCx + tFwdX * 0.20, torsoY + tFwdY * 0.20, torsoCz + tFwdZ * 0.20, rotY, torsoLean, 0.14, 0.48 * tScaleY, 0.05);
      drawMesh(unitBox, tmpMat, 0.95, 0.80, 0.22, 0.2);
    } else if (rId === "guest") {
      mat4Model(tmpMat, torsoCx + upX * 0.05, torsoY + upY * 0.05, torsoCz + upZ * 0.05, rotY, torsoLean, 0.74, 0.56 * tScaleY, 0.44);
      drawMesh(unitBox, tmpMat, 0.14, 0.22, 0.42, emB);
    }

    var shOff = torsoH * 0.44;
    var shBaseX = torsoCx + upX * shOff;
    var shBaseY = torsoY + upY * shOff;
    var shBaseZ = torsoCz + upZ * shOff;
    var hasProp = (rId === "noob" || rId === "builder" || rId === "medic" || rId === "shedletsky" || rId === "twotime" || rId === "dusekkar");
    var lArmPitch = sk8 ? -0.35 : (-swing * 0.85);
    var rArmPitch = (sk8 ? 0.25 : swing * 0.85) - (hasProp ? 0.38 : 0) - (crouching ? 0.15 : 0);
    var armMatCol = (rId === "guest" || rId === "twotime" || rId === "taph" || rId === "veeronica" || rId === "dusekkar") ? bodyCol : headCol;

    drawJointedBox(shBaseX - rgtX * 0.47, shBaseY, shBaseZ - rgtZ * 0.47, rotY, lArmPitch, 0.24, armH, 0.24, armMatCol, emB);
    var rShX = shBaseX + rgtX * 0.47, rShY = shBaseY, rShZ = shBaseZ + rgtZ * 0.47;
    drawJointedBox(rShX, rShY, rShZ, rotY, rArmPitch, 0.24, armH, 0.24, armMatCol, emB);

    // Held Props anchored cleanly to right hand joint tip
    var rHand = getLimbTip(rShX, rShY, rShZ, rotY, rArmPitch, armH * 0.90);
    var hx = rHand.x, hy = rHand.y, hz = rHand.z;
    var propPitch = rArmPitch + 1.48;
    var prUpX = fwdX * Math.sin(propPitch), prUpY = Math.cos(propPitch), prUpZ = fwdZ * Math.sin(propPitch);
    if (rId === "noob") {
      mat4Model(tmpMat, hx + prUpX * 0.06, hy + prUpY * 0.06, hz + prUpZ * 0.06, rotY, rArmPitch + 0.4, 0.18, 0.28, 0.18);
      drawMesh(unitCyl, tmpMat, 0.80, 0.14, 0.14, 0.2);
      mat4Model(tmpMat, hx + prUpX * 0.07, hy + prUpY * 0.07, hz + prUpZ * 0.07, rotY, rArmPitch + 0.4, 0.188, 0.10, 0.188);
      drawMesh(unitCyl, tmpMat, 0.98, 0.78, 0.16, 0.25);
    } else if (rId === "builder") {
      mat4Model(tmpMat, hx + prUpX * 0.18, hy + prUpY * 0.18, hz + prUpZ * 0.18, rotY, propPitch, 0.09, 0.54, 0.09);
      drawMesh(unitCyl, tmpMat, 0.72, 0.76, 0.82, 0.1);
      mat4Model(tmpMat, hx + prUpX * 0.42, hy + prUpY * 0.42, hz + prUpZ * 0.42, rotY, propPitch, 0.22, 0.16, 0.12);
      drawMesh(unitOct, tmpMat, 0.78, 0.82, 0.88, 0.1);
    } else if (rId === "medic") {
      mat4Model(tmpMat, hx + fwdX * 0.12, hy + 0.04, hz + fwdZ * 0.12, rotY, 1.25, 0.30, 0.34, 0.08);
      drawMesh(unitCone, tmpMat, 0.98, 0.84, 0.22, 0.15);
      mat4Model(tmpMat, hx + fwdX * 0.14, hy + 0.07, hz + fwdZ * 0.14, rotY, 0, 0.09, 0.09, 0.09);
      drawMesh(unitSphere, tmpMat, 0.86, 0.14, 0.14, 0.15);
    } else if (rId === "shedletsky") {
      mat4Model(tmpMat, hx + prUpX * 0.36, hy + prUpY * 0.36, hz + prUpZ * 0.36, rotY, propPitch, 0.10, 0.92, 0.18);
      drawMesh(unitBox, tmpMat, 0.84, 0.88, 0.94, 0.25);
      mat4Model(tmpMat, hx, hy, hz, rotY, propPitch, 0.28, 0.08, 0.12);
      drawMesh(unitCyl, tmpMat, 0.95, 0.78, 0.18, 0.2);
    } else if (rId === "twotime") {
      mat4Model(tmpMat, hx + prUpX * 0.22, hy + prUpY * 0.22, hz + prUpZ * 0.22, rotY, propPitch, 0.10, 0.56, 0.10);
      drawMesh(unitCone, tmpMat, 0.75, 0.38, 0.96, 0.5);
    } else if (rId === "dusekkar") {
      var stPitch = rArmPitch + 1.05;
      var stUpX = fwdX * Math.sin(stPitch), stUpY = Math.cos(stPitch), stUpZ = fwdZ * Math.sin(stPitch);
      mat4Model(tmpMat, hx + stUpX * 0.28, hy + stUpY * 0.28, hz + stUpZ * 0.28, rotY, stPitch, 0.09, 1.75 * tScaleY, 0.09);
      drawMesh(unitCyl, tmpMat, 0.42, 0.26, 0.14, 0);
      mat4Model(tmpMat, hx + stUpX * 1.15 * tScaleY, hy + stUpY * 1.15 * tScaleY, hz + stUpZ * 1.15 * tScaleY, clock * 2, 0, 0.32, 0.32, 0.32);
      drawMesh(unitSphere, tmpMat, 0.25, 0.92, 1.0, 0.92);
    }

    // Detailed Non-Square Heads, Zero-Clipping Hats, Helmets & Accessories aligned to leaned neck
    var headOff = torsoH * 0.5 + 0.26;
    var hxC = torsoCx + upX * headOff;
    var headY = torsoY + upY * headOff;
    var hzC = torsoCz + upZ * headOff;
    var htR = slateskin ? 0.55 : (stealth ? 0.42 : (isDecoy ? 0.35 : 1.0));
    var htG = slateskin ? 0.58 : (stealth ? 0.42 : (isDecoy ? 0.88 : 1.0));
    var htB = slateskin ? 0.64 : (stealth ? 0.52 : (isDecoy ? 1.0 : 1.0));

    if (rId === "dusekkar") {
      mat4Model(tmpMat, hxC, headY + 0.04, hzC, rotY, 0, 1.0, 1.0, 1.0);
      drawMesh(dusekkarHeadMesh, tmpMat, htR, htG, htB, isDecoy ? 0.55 : 0.38);
      mat4Model(tmpMat, hxC, headY + 0.56, hzC, rotY + clock * 1.5, 0, 0.56, 0.05, 0.56);
      drawMesh(unitOct, tmpMat, 0.28 * htR, 0.90 * htG, 1.0 * htB, 0.85);
    } else if (rId === "veeronica") {
      mat4Model(tmpMat, hxC, headY + 0.03, hzC, rotY, 0, 1.0, 1.0, 1.0);
      drawMesh(veeronicaHeadMesh, tmpMat, htR, htG, htB, isDecoy ? 0.45 : 0.22);
    } else if (rId === "taph") {
      mat4Model(tmpMat, hxC, headY + 0.02, hzC, rotY, 0, 1.0, 1.0, 1.0);
      drawMesh(taphHoodMesh, tmpMat, htR, htG, htB, isDecoy ? 0.45 : 0.16);
    } else {
      mat4Model(tmpMat, hxC, headY, hzC, rotY, 0, 0.52, 0.52, 0.52);
      drawMesh(unitBox, tmpMat, headCol[0], headCol[1], headCol[2], emB);

      if (rId === "builder") {
        mat4Model(tmpMat, hxC, headY + 0.235, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(builderHatMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.12);
        mat4Model(tmpMat, hxC + fwdX * 0.265, headY + 0.07, hzC + fwdZ * 0.265, rotY, 0, 0.44, 0.12, 0.06);
        drawMesh(unitBox, tmpMat, 0.18, 0.68, 0.95, 0.45);
        mat4Model(tmpMat, hxC, headY + 0.07, hzC, rotY, 0, 0.54, 0.06, 0.54);
        drawMesh(unitBox, tmpMat, 0.16, 0.18, 0.22, emB);
        mat4Model(tmpMat, hxC + fwdX * 0.26, headY - 0.13, hzC + fwdZ * 0.26, rotY, 0, 0.26, 0.10, 0.06);
        drawMesh(unitBox, tmpMat, 0.56, 0.58, 0.62, emB);
      } else if (rId === "medic") {
        mat4Model(tmpMat, hxC, headY + 0.235, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(elliotHatMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.12);
        mat4Model(tmpMat, hxC - rgtX * 0.10 + fwdX * 0.265, headY + 0.04, hzC - rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.05, 0.07, 0.04);
        drawMesh(unitSphere, tmpMat, 0.10, 0.10, 0.12, 0);
        mat4Model(tmpMat, hxC + rgtX * 0.10 + fwdX * 0.265, headY + 0.04, hzC + rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.05, 0.07, 0.04);
        drawMesh(unitSphere, tmpMat, 0.10, 0.10, 0.12, 0);
        mat4Model(tmpMat, hxC + fwdX * 0.265, headY - 0.09, hzC + fwdZ * 0.265, rotY, 0, 0.15, 0.035, 0.03);
        drawMesh(unitBox, tmpMat, 0.14, 0.10, 0.10, 0);
      } else if (rId === "guest") {
        mat4Model(tmpMat, hxC, headY + 0.235, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(guestHatMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.10);
        for (var gs = -1; gs <= 1; gs++) {
          mat4Model(tmpMat, hxC + rgtX * gs * 0.14 - fwdX * 0.23, headY + 0.12, hzC + rgtZ * gs * 0.14 - fwdZ * 0.23, rotY, 0.65, 0.15, 0.22, 0.15);
          drawMesh(unitCone, tmpMat, 0.14, 0.12, 0.14, emB);
        }
        mat4Model(tmpMat, hxC - rgtX * 0.22 - fwdX * 0.08, headY + 0.10, hzC - rgtZ * 0.22 - fwdZ * 0.08, rotY, 0, 0.12, 0.22, 0.22);
        drawMesh(unitBox, tmpMat, 0.14, 0.12, 0.14, emB);
        mat4Model(tmpMat, hxC + rgtX * 0.22 - fwdX * 0.08, headY + 0.10, hzC + rgtZ * 0.22 - fwdZ * 0.08, rotY, 0, 0.12, 0.22, 0.22);
        drawMesh(unitBox, tmpMat, 0.14, 0.12, 0.14, emB);
        mat4Model(tmpMat, hxC + fwdX * 0.27, headY + 0.04, hzC + fwdZ * 0.27, rotY, 0, 0.44, 0.10, 0.06);
        drawMesh(unitBox, tmpMat, 0.12, 0.44, 0.92, 0.45);
        mat4Model(tmpMat, hxC + fwdX * 0.26, headY + 0.05, hzC + fwdZ * 0.26, rotY, 0, 0.54, 0.04, 0.14);
        drawMesh(unitBox, tmpMat, 0.12, 0.14, 0.16, emB);
      } else if (rId === "chance") {
        mat4Model(tmpMat, hxC, headY + 0.235, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(chanceHatMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.10);
        mat4Model(tmpMat, hxC - rgtX * 0.11 + fwdX * 0.265, headY + 0.04, hzC - rgtZ * 0.11 + fwdZ * 0.265, rotY, 0, 0.18, 0.11, 0.06);
        drawMesh(unitBox, tmpMat, 0.06, 0.06, 0.09, 0.12);
        mat4Model(tmpMat, hxC + rgtX * 0.11 + fwdX * 0.265, headY + 0.04, hzC + rgtZ * 0.11 + fwdZ * 0.265, rotY, 0, 0.18, 0.11, 0.06);
        drawMesh(unitBox, tmpMat, 0.06, 0.06, 0.09, 0.12);
        mat4Model(tmpMat, hxC + fwdX * 0.265, headY + 0.06, hzC + fwdZ * 0.265, rotY, 0, 0.44, 0.03, 0.06);
        drawMesh(unitBox, tmpMat, 0.96, 0.80, 0.22, 0.3);
        mat4ModelSlant(tmpMat, hxC - rgtX * 0.285, headY + 0.02, hzC - rgtZ * 0.285, rotY, Math.PI * 0.5, 0.22, 0.10, 0.22);
        drawMesh(unitCyl, tmpMat, 0.18, 0.20, 0.24, 0.1);
        mat4ModelSlant(tmpMat, hxC - rgtX * 0.325, headY + 0.02, hzC - rgtZ * 0.325, rotY, Math.PI * 0.5, 0.14, 0.05, 0.14);
        drawMesh(unitCyl, tmpMat, 0.96, 0.80, 0.22, 0.35);
        mat4ModelSlant(tmpMat, hxC + rgtX * 0.285, headY + 0.02, hzC + rgtZ * 0.285, rotY, Math.PI * 0.5, 0.22, 0.10, 0.22);
        drawMesh(unitCyl, tmpMat, 0.18, 0.20, 0.24, 0.1);
        mat4ModelSlant(tmpMat, hxC + rgtX * 0.325, headY + 0.02, hzC + rgtZ * 0.325, rotY, Math.PI * 0.5, 0.14, 0.05, 0.14);
        drawMesh(unitCyl, tmpMat, 0.96, 0.80, 0.22, 0.35);
      } else if (rId === "n7") {
        mat4Model(tmpMat, hxC + fwdX * 0.265, headY + 0.04, hzC + fwdZ * 0.265, rotY, 0, 0.46, 0.12, 0.06);
        drawMesh(unitBox, tmpMat, 0.18, 0.86, 1.0, 0.80);
        mat4Model(tmpMat, hxC, headY + 0.04, hzC, rotY, 0, 0.54, 0.05, 0.54);
        drawMesh(unitBox, tmpMat, 0.14, 0.56, 0.88, 0.4);
        mat4Model(tmpMat, hxC + fwdX * 0.265, headY - 0.10, hzC + fwdZ * 0.265, rotY, 0, 0.16, 0.035, 0.03);
        drawMesh(unitBox, tmpMat, 0.12, 0.10, 0.10, 0);
        mat4Model(tmpMat, hxC, headY + 0.260, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(n7BurgerMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.10);
      } else if (rId === "shedletsky") {
        mat4Model(tmpMat, hxC, headY + 0.235, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(shedletskyHairMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.08);
        mat4Model(tmpMat, hxC - rgtX * 0.10 + fwdX * 0.265, headY + 0.02, hzC - rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.05, 0.06, 0.04);
        drawMesh(unitSphere, tmpMat, 0.10, 0.10, 0.12, 0);
        mat4Model(tmpMat, hxC + rgtX * 0.10 + fwdX * 0.265, headY + 0.02, hzC + rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.05, 0.06, 0.04);
        drawMesh(unitSphere, tmpMat, 0.10, 0.10, 0.12, 0);
        mat4Model(tmpMat, hxC + fwdX * 0.265, headY - 0.10, hzC + fwdZ * 0.265, rotY, 0, 0.15, 0.03, 0.03);
        drawMesh(unitBox, tmpMat, 0.14, 0.10, 0.10, 0);
      } else if (rId === "twotime") {
        mat4Model(tmpMat, hxC, headY + 0.235, hzC, rotY, 0, 1.0, 1.0, 1.0);
        drawMesh(twotimeHairMesh, tmpMat, htR, htG, htB, isDecoy ? 0.42 : 0.08);
        var hlX = hxC - fwdX * 0.36, hlZ = hzC - fwdZ * 0.36, hlY = headY + 0.24;
        mat4Model(tmpMat, hlX, hlY, hlZ, rotY, Math.PI * 0.5, 0.42, 0.05, 0.42);
        drawMesh(unitOct, tmpMat, 0.72, 0.36, 0.98, 0.90);
        for (var ray = 0; ray < 8; ray++) {
          var ra = (ray / 8) * Math.PI * 2 + clock * 0.8;
          var rxO = Math.cos(ra) * 0.28, ryO = Math.sin(ra) * 0.28;
          mat4ModelSlant(tmpMat, hlX + rgtX * rxO, hlY + ryO, hlZ + rgtZ * rxO, rotY, -(ra - Math.PI * 0.5), 0.07, 0.20, 0.06);
          drawMesh(unitCone, tmpMat, 0.86, 0.54, 1.0, 0.95);
        }
        mat4Model(tmpMat, hxC - rgtX * 0.10 + fwdX * 0.265, headY + 0.04, hzC - rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.06, 0.07, 0.04);
        drawMesh(unitSphere, tmpMat, 0.94, 0.86, 1.0, 0.75);
        mat4Model(tmpMat, hxC + rgtX * 0.10 + fwdX * 0.265, headY + 0.04, hzC + rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.06, 0.07, 0.04);
        drawMesh(unitSphere, tmpMat, 0.94, 0.86, 1.0, 0.75);
      } else if (rId === "noob") {
        mat4Model(tmpMat, hxC, headY + 0.280, hzC, rotY, 0, 0.22, 0.04, 0.22);
        drawMesh(unitCyl, tmpMat, headCol[0] * 0.94, headCol[1] * 0.94, headCol[2] * 0.94, emB);
        mat4Model(tmpMat, hxC - rgtX * 0.10 + fwdX * 0.265, headY + 0.07, hzC - rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.065, 0.085, 0.04);
        drawMesh(unitSphere, tmpMat, 0.10, 0.10, 0.12, 0);
        mat4Model(tmpMat, hxC + rgtX * 0.10 + fwdX * 0.265, headY + 0.07, hzC + rgtZ * 0.10 + fwdZ * 0.265, rotY, 0, 0.065, 0.085, 0.04);
        drawMesh(unitSphere, tmpMat, 0.10, 0.10, 0.12, 0);
        mat4Model(tmpMat, hxC + fwdX * 0.266, headY - 0.08, hzC + fwdZ * 0.266, rotY, 0, 0.14, 0.032, 0.03);
        drawMesh(unitBox, tmpMat, 0.12, 0.10, 0.10, 0);
        mat4Model(tmpMat, hxC - rgtX * 0.085 + fwdX * 0.266, headY - 0.055, hzC - rgtZ * 0.085 + fwdZ * 0.266, rotY, 0, 0.05, 0.04, 0.03);
        drawMesh(unitSphere, tmpMat, 0.12, 0.10, 0.10, 0);
        mat4Model(tmpMat, hxC + rgtX * 0.085 + fwdX * 0.266, headY - 0.055, hzC + rgtZ * 0.085 + fwdZ * 0.266, rotY, 0, 0.05, 0.04, 0.03);
        drawMesh(unitSphere, tmpMat, 0.12, 0.10, 0.10, 0);
      }
    }

    if (shield) {
      mat4Model(tmpMat, torsoCx, torsoY + 0.1, torsoCz, clock * 1.6, 0, 1.25, 1.55 * tScaleY, 1.25);
      drawMesh(unitSphere, tmpMat, 0.28, 0.82, 1.0, 0.45);
    }
    if (entangled) {
      mat4Model(tmpMat, torsoCx, torsoY, torsoCz, rotY + clock * 2.4, 0.25, 0.96, 0.14, 0.96);
      drawMesh(unitOct, tmpMat, 0.22, 1.0, 0.35, 0.92);
      mat4Model(tmpMat, x, y + 0.35, z, rotY - clock * 2.4, -0.25, 0.90, 0.14, 0.90);
      drawMesh(unitOct, tmpMat, 0.22, 1.0, 0.35, 0.92);
    }
  }

  function drawKiller(x, y, z, rotY, walkPhase, def) {
    var sc = 1.24;
    var legH = 0.72 * sc;
    var torsoH = 0.82 * sc;
    var armH = 0.76 * sc;
    var swing = Math.sin(walkPhase) * (killer.sprinting ? 0.72 : 0.48);
    var bob = Math.abs(Math.sin(walkPhase)) * 0.05;

    var rArmPitch = swing * 0.85 - 0.55;
    var lArmPitch = -swing * 0.85;
    var torsoYaw = rotY;
    var torsoLean = killer.sprinting ? 0.20 : Math.min(0.10, Math.abs(swing) * 0.18);

    if (killer.stunTimer > 0) {
      rArmPitch = -0.35; lArmPitch = -0.35;
      torsoLean = 0.26;
      torsoYaw += Math.sin(clock * 14) * 0.2;
    } else if (killer.animState === "SKILL_WINDUP") {
      var pUp = 1 - Math.max(0, killer.animTimer / 0.32);
      rArmPitch = -2.3 * pUp - 0.4;
      lArmPitch = def.id === "corruptor" ? (-2.3 * pUp - 0.4) : -0.6;
      torsoYaw -= 0.45 * pUp;
    } else if (killer.animState === "SKILL_SLASH" || killer.animState === "MELEE_SLASH") {
      var dur = killer.animState === "SKILL_SLASH" ? 0.42 : 0.36;
      var prog = 1 - Math.max(0, killer.animTimer / dur);
      rArmPitch = -2.4 + prog * 3.1;
      lArmPitch = def.id === "corruptor" ? (-2.1 + prog * 2.8) : 0.4;
      torsoYaw += -0.4 + prog * 0.85;
    }

    var legRgtX = Math.cos(rotY), legRgtZ = -Math.sin(rotY);
    var hipY = y + legH * 0.99 + bob;
    var legEm = def.id === "corruptor" ? 0.2 : 0;
    drawJointedBox(x - legRgtX * 0.18 * sc, hipY, z - legRgtZ * 0.18 * sc, rotY, swing, 0.28 * sc, legH, 0.28 * sc, def.trim, legEm);
    drawJointedBox(x + legRgtX * 0.18 * sc, hipY, z + legRgtZ * 0.18 * sc, rotY, -swing, 0.28 * sc, legH, 0.28 * sc, def.trim, legEm);

    var kFwdX = Math.sin(torsoYaw), kFwdZ = Math.cos(torsoYaw);
    var kRgtX = Math.cos(torsoYaw), kRgtZ = -Math.sin(torsoYaw);
    var kUpX = kFwdX * Math.sin(torsoLean), kUpY = Math.cos(torsoLean), kUpZ = kFwdZ * Math.sin(torsoLean);
    var torsoCx = x + kUpX * (torsoH * 0.5);
    var torsoY = hipY + kUpY * (torsoH * 0.5);
    var torsoCz = z + kUpZ * (torsoH * 0.5);

    if (def.id === "noli") {
      mat4Model(tmpMat, torsoCx - kRgtX * 0.17 * sc, torsoY, torsoCz - kRgtZ * 0.17 * sc, torsoYaw, torsoLean, 0.34 * sc, torsoH, 0.38 * sc);
      drawMesh(unitBox, tmpMat, 0.86, 0.84, 0.90, 0.05);
      mat4Model(tmpMat, torsoCx + kRgtX * 0.17 * sc, torsoY, torsoCz + kRgtZ * 0.17 * sc, torsoYaw, torsoLean, 0.34 * sc, torsoH, 0.38 * sc);
      drawMesh(unitBox, tmpMat, def.body[0], def.body[1], def.body[2], 0.1);
    } else {
      mat4Model(tmpMat, torsoCx, torsoY, torsoCz, torsoYaw, torsoLean, (def.id === "guest666" ? 0.74 : 0.68) * sc, torsoH, 0.38 * sc);
      drawMesh(unitBox, tmpMat, def.body[0], def.body[1], def.body[2], 0);
    }

    var kShOff = torsoH * 0.44;
    var kShBaseX = torsoCx + kUpX * kShOff;
    var kShBaseY = torsoY + kUpY * kShOff;
    var kShBaseZ = torsoCz + kUpZ * kShOff;

    if (def.id === "nosferatu") {
      mat4Model(tmpMat, torsoCx - kFwdX * 0.24 * sc, torsoY + 0.04 * sc, torsoCz - kFwdZ * 0.24 * sc, torsoYaw, torsoLean + 0.18, 0.88 * sc, 0.96 * sc, 0.12 * sc);
      drawMesh(unitBox, tmpMat, 0.34, 0.05, 0.10, 0.12);
      if (killer.ascensionTimer > 0) {
        var flap = Math.sin(clock * 14) * 0.32;
        mat4ModelSlant(tmpMat, kShBaseX - kRgtX * 1.05 * sc - kFwdX * 0.25, kShBaseY + 0.15 + flap * 0.4, kShBaseZ - kRgtZ * 1.05 * sc - kFwdZ * 0.25, torsoYaw, -0.35 + flap, 1.55 * sc, 0.72 * sc, 0.08 * sc);
        drawMesh(unitBox, tmpMat, 0.55, 0.06, 0.14, 0.65);
        mat4ModelSlant(tmpMat, kShBaseX + kRgtX * 1.05 * sc - kFwdX * 0.25, kShBaseY + 0.15 + flap * 0.4, kShBaseZ + kRgtZ * 1.05 * sc - kFwdZ * 0.25, torsoYaw, 0.35 - flap, 1.55 * sc, 0.72 * sc, 0.08 * sc);
        drawMesh(unitBox, tmpMat, 0.55, 0.06, 0.14, 0.65);
      }
    }

    var lShX = kShBaseX - kRgtX * 0.48 * sc, lShY = kShBaseY, lShZ = kShBaseZ - kRgtZ * 0.48 * sc;
    var lArmCol = def.id === "johndoe" ? [0.95, 0.80, 0.25] : (def.id === "noli" ? [0.86, 0.84, 0.90] : def.body);
    drawJointedBox(lShX, lShY, lShZ, torsoYaw, lArmPitch, 0.24 * sc, armH, 0.24 * sc, lArmCol, 0);

    if (def.id === "corruptor") {
      var lHand = getLimbTip(lShX, lShY, lShZ, torsoYaw, lArmPitch, armH * 0.88);
      var lwPitch = lArmPitch + 1.48;
      var lwx = lHand.x + kFwdX * Math.sin(lwPitch) * 0.46;
      var lwy = lHand.y + Math.cos(lwPitch) * 0.46;
      var lwz = lHand.z + kFwdZ * Math.sin(lwPitch) * 0.46;
      mat4Model(tmpMat, lwx, lwy, lwz, torsoYaw, lwPitch, 0.10, 1.35, 0.20);
      drawMesh(unitBox, tmpMat, def.weapon[0], def.weapon[1], def.weapon[2], 0.8);
    }

    var rShX = kShBaseX + kRgtX * 0.48 * sc, rShY = kShBaseY, rShZ = kShBaseZ + kRgtZ * 0.48 * sc;
    var rArmW = def.id === "johndoe" ? 0.34 * sc : 0.24 * sc;
    var rArmH = def.id === "johndoe" ? 0.88 * sc : armH;
    drawJointedBox(rShX, rShY, rShZ, torsoYaw, rArmPitch, rArmW, rArmH, rArmW, def.body, def.id === "johndoe" ? 0.15 : 0);

    var rHand = getLimbTip(rShX, rShY, rShZ, torsoYaw, rArmPitch, rArmH * 0.88);
    var wPitch = rArmPitch + 1.48;
    var wx = rHand.x + kFwdX * Math.sin(wPitch) * 0.48;
    var wy = rHand.y + Math.cos(wPitch) * 0.48;
    var wz = rHand.z + kFwdZ * Math.sin(wPitch) * 0.48;
    if (def.id === "noli") {
      mat4Model(tmpMat, rHand.x, rHand.y, rHand.z, clock * 3.0, rArmPitch, 0.38, 0.38, 0.38);
      drawMesh(unitOct, tmpMat, def.weapon[0], def.weapon[1], def.weapon[2], 0.9);
    } else if (def.id === "johndoe") {
      mat4Model(tmpMat, wx, wy, wz, torsoYaw, wPitch, 0.22, 1.56, 0.26);
      drawMesh(unitCone, tmpMat, 0.90, 0.18, 0.14, 0.65);
    } else {
      mat4Model(tmpMat, wx, wy, wz, torsoYaw, wPitch, 0.11, 1.42, 0.22);
      drawMesh(unitBox, tmpMat, def.weapon[0], def.weapon[1], def.weapon[2], def.id === "corruptor" ? 0.8 : 0.45);
    }

    var kHeadOff = torsoH * 0.5 + 0.26 * sc;
    var hxC = torsoCx + kUpX * kHeadOff;
    var headY = torsoY + kUpY * kHeadOff;
    var hzC = torsoCz + kUpZ * kHeadOff;
    mat4Model(tmpMat, hxC, headY, hzC, torsoYaw, 0, 0.52 * sc, 0.52 * sc, 0.52 * sc);
    drawMesh(unitBox, tmpMat, def.head[0], def.head[1], def.head[2], 0.1);

    // Sculpted Zero-Clipping Headwear for ALL 7 Killers
    var hwY = headY + 0.245 * sc;
    mat4Model(tmpMat, hxC, hwY, hzC, torsoYaw, 0, sc, sc, sc);
    if (def.id === "slasher") {
      drawMesh(slasherHeadwearMesh, tmpMat, 1.0, 1.0, 1.0, 0.15);
    } else if (def.id === "rascal") {
      drawMesh(rascalHornsMesh, tmpMat, 1.0, 1.0, 1.0, 0.18);
      var vxR = hxC + kFwdX * 0.275 * sc;
      var vzR = hzC + kFwdZ * 0.275 * sc;
      mat4Model(tmpMat, vxR, headY + 0.05 * sc, vzR, torsoYaw, 0, 0.42 * sc, 0.12 * sc, 0.08 * sc);
      drawMesh(unitBox, tmpMat, def.visor[0], def.visor[1], def.visor[2], 0.95);
    } else if (def.id === "corruptor") {
      drawMesh(corruptorCrownMesh, tmpMat, 1.0, 1.0, 1.0, 0.35);
      var vxC = hxC + kFwdX * 0.275 * sc;
      var vzC = hzC + kFwdZ * 0.275 * sc;
      mat4Model(tmpMat, vxC, headY + 0.05 * sc, vzC, torsoYaw, 0, 0.42 * sc, 0.12 * sc, 0.08 * sc);
      drawMesh(unitBox, tmpMat, def.visor[0], def.visor[1], def.visor[2], 0.95);
      mat4Model(tmpMat, hxC, headY + 0.52 * sc, hzC, torsoYaw + clock * 1.4, 0, 0.52 * sc, 0.08 * sc, 0.52 * sc);
      drawMesh(unitOct, tmpMat, 0.22, 1.0, 0.35, 0.85);
    } else if (def.id === "johndoe") {
      drawMesh(johndoeCrownMesh, tmpMat, 1.0, 1.0, 1.0, 0.22);
    } else if (def.id === "noli") {
      drawMesh(noliMaskCrownMesh, tmpMat, 1.0, 1.0, 1.0, 0.26);
      mat4Model(tmpMat, hxC, headY + 0.54 * sc, hzC, torsoYaw - clock * 1.5, 0, 0.48 * sc, 0.06 * sc, 0.48 * sc);
      drawMesh(unitOct, tmpMat, 0.78, 0.32, 1.0, 0.88);
    } else if (def.id === "guest666") {
      drawMesh(guest666HatMesh, tmpMat, 1.0, 1.0, 1.0, 0.15);
      var vxG = hxC + kFwdX * 0.275 * sc;
      var vzG = hzC + kFwdZ * 0.275 * sc;
      mat4Model(tmpMat, vxG, headY + 0.03 * sc, vzG, torsoYaw, 0, 0.40 * sc, 0.11 * sc, 0.08 * sc);
      drawMesh(unitBox, tmpMat, def.visor[0], def.visor[1], def.visor[2], 0.95);
    } else if (def.id === "nosferatu") {
      drawMesh(nosferatuHatMesh, tmpMat, 1.0, 1.0, 1.0, 0.18);
    }
  }
  /* @FORSAKEN_SHARED_DRAW_END */

  // ---- Main Render ----
  var projMat = mat4Identity();
  var viewMat = mat4Identity();
  var worldMat = mat4Identity();
  var clock = 0;

  function render() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.floor(canvas.clientWidth * dpr);
    var h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    var fg = activeMapDef.fog;
    gl.clearColor(fg[0], fg[1], fg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    mat4Perspective(projMat, 1.05, canvas.width / Math.max(1, canvas.height), 0.2, 240.0);
    if (state === "MENU") {
      var mAng = clock * 0.20;
      camPos[0] = Math.sin(mAng) * 32;
      camPos[1] = 13;
      camPos[2] = Math.cos(mAng) * 32;
      mat4LookAt(viewMat, camPos[0], camPos[1], camPos[2], 0, 1.5, 0);
    } else if (playAs === "killer") {
      mat4LookAt(viewMat, camPos[0], camPos[1], camPos[2], killer.x, killer.y + 1.85, killer.z);
    } else {
      mat4LookAt(viewMat, camPos[0], camPos[1], camPos[2], player.x, player.y + (player.crouching ? 0.88 : 1.45), player.z);
    }

    gl.uniformMatrix4fv(uProj, false, projMat);
    gl.uniformMatrix4fv(uView, false, viewMat);
    gl.uniform3f(uCamPos, camPos[0], camPos[1], camPos[2]);
    gl.uniform3f(uFogCol, fg[0], fg[1], fg[2]);

    var flashOrigin = playAs === "killer" ? killer : player;
    gl.uniform3f(uFlashPos, flashOrigin.x, flashOrigin.y + (playAs === "killer" ? 1.75 : (player.crouching ? 0.85 : 1.35)), flashOrigin.z);
    gl.uniform3f(uFlashDir, Math.sin(flashOrigin.rotY), -0.06, Math.cos(flashOrigin.rotY));
    gl.uniform1f(uFlashOn, (state !== "MENU" && player.flashlight) ? 1.0 : 0.0);

    var pulse = 0.8 + 0.35 * Math.sin(clock * (killer.sprinting ? 14 : 6));
    var ka = activeKillerDef.aura;
    var fp = activeMapDef.firePos;
    var fc = activeMapDef.fireCol;
    var lc = activeMapDef.lampCol;
    var sl0 = streetLamps[0] || { x: 0, y: 4, z: 0 };
    var sl1 = streetLamps[1] || sl0;
    var sl3 = streetLamps[3] || sl0;
    var lPos = [
      [killer.x, killer.y + 2.0, killer.z],
      [sl0.x, sl0.y, sl0.z],
      [sl1.x, sl1.y, sl1.z],
      [fp[0], fp[1], fp[2]],
      [sl3.x, sl3.y, sl3.z],
      [generators[0].x, 2.6, generators[0].z],
      [generators[1].x, 2.6, generators[1].z],
      [generators[4].x, 2.6, generators[4].z]
    ];
    var fireFlicker = 0.9 + 0.25 * Math.sin(clock * 11);
    var lCol = [
      [ka[0] * pulse, ka[1] * pulse, ka[2] * pulse],
      lc,
      lc,
      [fc[0] * fireFlicker, fc[1] * fireFlicker, fc[2] * fireFlicker],
      lc,
      generators[0].done ? [0.2, 1.5, 0.5] : [1.1, 0.25, 0.2],
      generators[1].done ? [0.2, 1.5, 0.5] : [1.1, 0.25, 0.2],
      generators[4].done ? [0.2, 1.5, 0.5] : [1.1, 0.25, 0.2]
    ];
    for (var i = 0; i < 8; i++) {
      gl.uniform3f(uLightPosLocs[i], lPos[i][0], lPos[i][1], lPos[i][2]);
      gl.uniform3f(uLightColLocs[i], lCol[i][0], lCol[i][1], lCol[i][2]);
    }

    drawMesh(staticMesh, worldMat, 1, 1, 1, 0, true);

    // Map Moon
    var mn = activeMapDef.moon;
    mat4Model(tmpMat, -46, 62, -96, 0, 0, 10.5, 10.5, 10.5);
    drawMesh(unitSphere, tmpMat, mn[0], mn[1], mn[2], 0.9);

    // Detailed Generators
    for (var gi = 0; gi < generators.length; gi++) {
      var gn = generators[gi];
      mat4Model(tmpMat, gn.x, 0.14, gn.z, 0, 0, 1.9, 0.26, 1.3);
      drawMesh(unitBox, tmpMat, 0.14, 0.15, 0.18, 0, true);
      mat4Model(tmpMat, gn.x, 0.72, gn.z, 0, 0, 1.5, 1.0, 0.95);
      drawMesh(unitBox, tmpMat, 0.26, 0.28, 0.34, 0, true);
      var pistonBob = gn.done ? Math.sin(clock * 12 + gi) * 0.14 : 0;
      mat4Model(tmpMat, gn.x - 0.35, 1.3 + pistonBob, gn.z, 0, 0, 0.35, 0.32, 0.35);
      drawMesh(unitBox, tmpMat, 0.75, 0.65, 0.18, 0.15);
      mat4Model(tmpMat, gn.x + 0.35, 1.3 - pistonBob, gn.z, 0, 0, 0.35, 0.32, 0.35);
      drawMesh(unitBox, tmpMat, 0.75, 0.65, 0.18, 0.15);
      mat4Model(tmpMat, gn.x, 2.0, gn.z, 0, 0, 0.20, 1.4, 0.20);
      drawMesh(unitBox, tmpMat, 0.14, 0.16, 0.20, 0);

      var beaconEm = gn.done ? 0.9 : (player.pulseTimer > 0 ? 0.95 : 0.4 + 0.3 * Math.sin(clock * 6));
      mat4Model(tmpMat, gn.x, 2.85, gn.z, clock * 1.5, 0, 0.44, 0.44, 0.44);
      if (gn.done) drawMesh(unitBox, tmpMat, 0.2, 1.0, 0.45, beaconEm);
      else if (player.pulseTimer > 0) drawMesh(unitBox, tmpMat, 0.2, 0.85, 1.0, beaconEm);
      else drawMesh(unitBox, tmpMat, 1.0, 0.18, 0.18, beaconEm);
    }

    // Exit Gates
    for (var ei = 0; ei < exitGates.length; ei++) {
      var eg = exitGates[ei];
      mat4Model(tmpMat, eg.x, 2.2, eg.z, 0, 0, 6.6, 4.2, 0.25);
      if (gatesUnlocked) drawMesh(unitBox, tmpMat, 0.15, 0.95, 0.45, 0.65, true);
      else drawMesh(unitBox, tmpMat, 0.85, 0.12, 0.12, 0.25, true);
    }

    // Builderman Barricade Walls (2 killer attacks to break)
    for (var bwi = 0; bwi < builderWalls.length; bwi++) {
      var bwall = builderWalls[bwi];
      var damaged = bwall.hp <= 1;
      var wy = bwall.y || 0;
      var wh = damaged ? bwall.h * 0.88 : bwall.h;
      var flashEm = bwall.hitFlash > 0 ? 0.65 : 0.1;
      var baseCol = bwall.hitFlash > 0 ? [1.0, 0.45, 0.18] : (damaged ? [0.46, 0.22, 0.12] : [0.76, 0.48, 0.14]);
      mat4Model(tmpMat, bwall.x, wy + wh * 0.5, bwall.z, 0, 0, bwall.w, wh, bwall.d);
      drawMesh(unitBox, tmpMat, baseCol[0], baseCol[1], baseCol[2], flashEm, true);
      var trimCol = damaged ? [0.95, 0.22, 0.14] : [0.98, 0.84, 0.18];
      mat4Model(tmpMat, bwall.x, wy + wh + 0.09, bwall.z, 0, 0, bwall.w * 0.96, 0.18, bwall.d * 0.96);
      drawMesh(unitBox, tmpMat, trimCol[0], trimCol[1], trimCol[2], damaged ? 0.45 : 0.25);
    }

    // Builderman Sentry Turrets (slows killer in radius, 2 hits to break)
    for (var bti = 0; bti < builderTurrets.length; bti++) {
      var tur = builderTurrets[bti];
      var ty = tur.y || 0;
      var tDam = tur.hp <= 1;
      var tFl = tur.hitFlash > 0;
      mat4Model(tmpMat, tur.x, ty + 0.35, tur.z, 0, 0, 0.70, 0.70, 0.70);
      drawMesh(unitCyl, tmpMat, 0.22, 0.24, 0.30, 0);
      var headColT = tFl ? [1.0, 0.42, 0.15] : (tDam ? [0.95, 0.52, 0.16] : [0.88, 0.56, 0.16]);
      mat4Model(tmpMat, tur.x, ty + 0.70, tur.z, tur.rotY, 0, 0.76, 0.76, 0.76);
      drawMesh(unitDome, tmpMat, headColT[0], headColT[1], headColT[2], tFl ? 0.65 : 0.15);
      mat4Model(tmpMat, tur.x + Math.sin(tur.rotY) * 0.56, ty + 0.94, tur.z + Math.cos(tur.rotY) * 0.56, tur.rotY, Math.PI * 0.5, 0.18, 0.72, 0.18);
      drawMesh(unitCyl, tmpMat, 0.24, 0.88, 1.0, tur.activeGlow > 0 ? 0.95 : 0.45);
      for (var rg = 0; rg < 12; rg++) {
        var rAng = (rg / 12) * Math.PI * 2 + clock * 0.25;
        mat4Model(tmpMat, tur.x + Math.cos(rAng) * tur.radius, ty + 0.08, tur.z + Math.sin(rAng) * tur.radius, -rAng, 0, 0.14, 0.06, 2.2);
        drawMesh(unitBox, tmpMat, 0.20, 0.82, 1.0, tur.activeGlow > 0 ? 0.75 : 0.30);
      }
    }

    // Taph Tripwires & Subspace Mines
    for (var tri = 0; tri < traps.length; tri++) {
      var trp = traps[tri];
      var tryY = trp.y || 0;
      if (trp.kind === "wire") {
        mat4Model(tmpMat, trp.x, tryY + 0.18, trp.z, trp.rotY, 0, 3.8, 0.08, 0.12);
        drawMesh(unitBox, tmpMat, 1.0, 0.28, 0.85, 0.82);
      } else {
        var mPulse = 0.55 + 0.35 * Math.sin(clock * 8 + tri);
        mat4Model(tmpMat, trp.x, tryY + 0.22, trp.z, clock * 2.2, 0, 0.56, 0.38, 0.56);
        drawMesh(unitBox, tmpMat, 0.68, 0.22, 1.0, mPulse);
      }
    }

    // Veeronica Smoke Clouds
    for (var smi = 0; smi < smokeClouds.length; smi++) {
      var smc = smokeClouds[smi];
      var scSz = 2.8 + Math.sin(clock * 4 + smi) * 0.35;
      mat4Model(tmpMat, smc.x, smc.y, smc.z, clock * 0.6, 0, scSz, 2.4, scSz);
      drawMesh(unitBox, tmpMat, 0.42, 0.18, 0.46, 0.28);
    }

    // Dropped Floor Pizzas (Eliot)
    for (var pzDraw = 0; pzDraw < pizzas.length; pzDraw++) {
      var pzd = pizzas[pzDraw];
      var pSpin = clock * 1.4 + pzDraw;
      var pBob = (pzd.y || 0) + 0.16 + 0.04 * Math.sin(clock * 4 + pzDraw);
      mat4Model(tmpMat, pzd.x, pBob, pzd.z, pSpin, 0, 0.72, 0.12, 0.72);
      drawMesh(unitBox, tmpMat, 0.88, 0.62, 0.24, 0.28);
      mat4Model(tmpMat, pzd.x, pBob + 0.08, pzd.z, pSpin, 0, 0.58, 0.06, 0.58);
      drawMesh(unitBox, tmpMat, 1.0, 0.86, 0.28, 0.45);
      mat4Model(tmpMat, pzd.x, pBob + 0.12, pzd.z, pSpin, 0, 0.18, 0.04, 0.18);
      drawMesh(unitBox, tmpMat, 0.88, 0.16, 0.14, 0.55);
    }

    // Killer Hazards (Corrupt Spikes, Digital Footprints, Cataclysm Pools, Blood Orbs)
    for (var hzd = 0; hzd < killerHazards.length; hzd++) {
      var hzO = killerHazards[hzd];
      var hzy = hzO.y || 0;
      if (hzO.kind === "spike") {
        mat4Model(tmpMat, hzO.x, hzy + 1.55, hzO.z, 0.3, 0, 1.35, 3.2, 1.35);
        drawMesh(unitCone, tmpMat, 0.10, 0.06, 0.08, 0.18);
        mat4Model(tmpMat, hzO.x, hzy + 1.1, hzO.z, -0.4, 0, 0.95, 2.3, 0.95);
        drawMesh(unitCone, tmpMat, 0.88, 0.14, 0.12, 0.55);
      } else if (hzO.kind === "footprint") {
        var fpPulse = 0.45 + 0.25 * Math.sin(clock * 5 + hzd);
        mat4Model(tmpMat, hzO.x, hzy + 0.06, hzO.z, clock * 0.4, 0, hzO.r * 1.9, 0.09, hzO.r * 1.9);
        drawMesh(unitCyl, tmpMat, 0.08, 0.04, 0.05, 0.1);
        mat4Model(tmpMat, hzO.x, hzy + 0.10, hzO.z, -clock * 0.6, 0, hzO.r * 1.45, 0.06, hzO.r * 1.45);
        drawMesh(unitOct, tmpMat, 0.95, 0.18, 0.12, fpPulse);
      } else if (hzO.kind === "cataclysm") {
        mat4Model(tmpMat, hzO.x, hzy + 0.06, hzO.z, clock * 0.3, 0, hzO.r * 1.85, 0.08, hzO.r * 1.85);
        drawMesh(unitCyl, tmpMat, 0.68, 0.06, 0.16, 0.62);
      } else if (hzO.kind === "bloodorb") {
        var boBob = hzy + 0.65 + Math.sin(clock * 4 + hzd) * 0.16;
        mat4Model(tmpMat, hzO.x, boBob, hzO.z, clock * 2.5, 0, 0.52, 0.52, 0.52);
        drawMesh(unitSphere, tmpMat, 1.0, 0.12, 0.16, 0.88);
      }
    }

    // Killer Minions (c00lkidd Pizza Clones & 1x1x1x1 Rotten Zombies)
    for (var mnd = 0; mnd < killerMinions.length; mnd++) {
      var mnD = killerMinions[mnd];
      var mSwing = Math.sin(mnD.walkPhase) * 0.55;
      var mCol = mnD.kind === "pizzaClone" ? [0.95, 0.16, 0.14] : [0.22, 0.78, 0.34];
      var mLegCol = [mCol[0] * 0.7, mCol[1] * 0.7, mCol[2] * 0.7];
      var mEm = mnD.kind === "pizzaClone" ? 0.28 : 0.42;
      var mRgtX = Math.cos(mnD.rotY), mRgtZ = -Math.sin(mnD.rotY);
      var mHipY = mnD.y + 0.62;
      drawJointedBox(mnD.x - mRgtX * 0.15, mHipY, mnD.z - mRgtZ * 0.15, mnD.rotY, mSwing, 0.23, 0.62, 0.23, mLegCol, mEm);
      drawJointedBox(mnD.x + mRgtX * 0.15, mHipY, mnD.z + mRgtZ * 0.15, mnD.rotY, -mSwing, 0.23, 0.62, 0.23, mLegCol, mEm);
      mat4Model(tmpMat, mnD.x, mHipY + 0.38, mnD.z, mnD.rotY, 0.08, 0.60, 0.74, 0.34);
      drawMesh(unitBox, tmpMat, mCol[0], mCol[1], mCol[2], mEm);
      drawJointedBox(mnD.x - mRgtX * 0.41, mHipY + 0.68, mnD.z - mRgtZ * 0.41, mnD.rotY, -mSwing * 0.85, 0.20, 0.66, 0.20, mCol, mEm);
      drawJointedBox(mnD.x + mRgtX * 0.41, mHipY + 0.68, mnD.z + mRgtZ * 0.41, mnD.rotY, mSwing * 0.85 - 0.35, 0.20, 0.66, 0.20, mCol, mEm);
      mat4Model(tmpMat, mnD.x, mHipY + 0.98, mnD.z, mnD.rotY, 0, 0.46, 0.46, 0.46);
      drawMesh(unitBox, tmpMat, mCol[0], mCol[1], mCol[2], mEm + 0.1);
      if (mnD.kind === "pizzaClone") {
        mat4Model(tmpMat, mnD.x, mHipY + 1.26, mnD.z, mnD.rotY, 0, 0.74, 0.14, 0.74);
        drawMesh(unitBox, tmpMat, 0.96, 0.84, 0.62, 0.3);
      }
    }

    // Slash Arc VFX
    for (var sai = 0; sai < slashArcs.length; sai++) {
      var arc = slashArcs[sai];
      var sScale = arc.scale * (1.2 - (arc.life / arc.maxLife) * 0.35);
      mat4ModelSlant(tmpMat, arc.x, arc.y, arc.z, arc.rotY, arc.roll, 2.6 * sScale, 0.14, 0.45);
      drawMesh(unitBox, tmpMat, arc.color[0], arc.color[1], arc.color[2], 0.95);
    }

    // Killer Projectiles
    for (var pr = 0; pr < projectiles.length; pr++) {
      var pj = projectiles[pr];
      if (pj.kind === "slashLine") {
        var cc = pj.coreColor || [0.85, 1.0, 0.85];
        mat4ModelSlant(tmpMat, pj.x, pj.y, pj.z, pj.rotY, pj.roll, 3.8, 0.22, 0.65);
        drawMesh(unitBox, tmpMat, pj.color[0], pj.color[1], pj.color[2], 0.98);
        mat4ModelSlant(tmpMat, pj.x, pj.y, pj.z, pj.rotY, pj.roll, 3.2, 0.09, 0.80);
        drawMesh(unitBox, tmpMat, cc[0], cc[1], cc[2], 0.98);
      } else if (pj.kind === "bloodBat") {
        var bFlap = Math.sin(clock * 22 + (pj.flapSeed || 0)) * 0.68;
        var bBobY = pj.y + Math.sin(clock * 12 + (pj.flapSeed || 0)) * 0.14;
        var bFwdX = Math.sin(pj.rotY), bFwdZ = Math.cos(pj.rotY);
        var bRgtX = Math.cos(pj.rotY), bRgtZ = -Math.sin(pj.rotY);
        mat4Model(tmpMat, pj.x, bBobY, pj.z, pj.rotY, 0.15, 0.28, 0.24, 0.46);
        drawMesh(unitSphere, tmpMat, 0.18, 0.03, 0.08, 0.35);
        mat4Model(tmpMat, pj.x + bFwdX * 0.24, bBobY + 0.05, pj.z + bFwdZ * 0.24, pj.rotY, 0, 0.22, 0.20, 0.22);
        drawMesh(unitSphere, tmpMat, 0.22, 0.04, 0.10, 0.4);
        mat4Model(tmpMat, pj.x + bFwdX * 0.34 - bRgtX * 0.06, bBobY + 0.08, pj.z + bFwdZ * 0.34 - bRgtZ * 0.06, pj.rotY, 0, 0.05, 0.05, 0.05);
        drawMesh(unitSphere, tmpMat, 1.0, 0.15, 0.35, 0.98);
        mat4Model(tmpMat, pj.x + bFwdX * 0.34 + bRgtX * 0.06, bBobY + 0.08, pj.z + bFwdZ * 0.34 + bRgtZ * 0.06, pj.rotY, 0, 0.05, 0.05, 0.05);
        drawMesh(unitSphere, tmpMat, 1.0, 0.15, 0.35, 0.98);
        mat4Model(tmpMat, pj.x + bFwdX * 0.22 - bRgtX * 0.08, bBobY + 0.19, pj.z + bFwdZ * 0.22 - bRgtZ * 0.08, pj.rotY, -0.25, 0.07, 0.15, 0.07);
        drawMesh(unitCone, tmpMat, 0.35, 0.05, 0.14, 0.45);
        mat4Model(tmpMat, pj.x + bFwdX * 0.22 + bRgtX * 0.08, bBobY + 0.19, pj.z + bFwdZ * 0.22 + bRgtZ * 0.08, pj.rotY, -0.25, 0.07, 0.15, 0.07);
        drawMesh(unitCone, tmpMat, 0.35, 0.05, 0.14, 0.45);
        mat4ModelSlant(tmpMat, pj.x - bRgtX * 0.48, bBobY + 0.08 + bFlap * 0.18, pj.z - bRgtZ * 0.48, pj.rotY, -0.25 + bFlap, 0.78, 0.04, 0.36);
        drawMesh(unitBox, tmpMat, 0.72, 0.06, 0.20, 0.75);
        mat4ModelSlant(tmpMat, pj.x + bRgtX * 0.48, bBobY + 0.08 + bFlap * 0.18, pj.z + bRgtZ * 0.48, pj.rotY, 0.25 - bFlap, 0.78, 0.04, 0.36);
        drawMesh(unitBox, tmpMat, 0.72, 0.06, 0.20, 0.75);
      } else if (pj.kind === "nova") {
        mat4Model(tmpMat, pj.x, pj.y, pj.z, clock * 7, clock * 5, 0.88, 0.88, 0.88);
        drawMesh(unitOct, tmpMat, pj.color[0], pj.color[1], pj.color[2], 0.98);
        mat4Model(tmpMat, pj.x, pj.y, pj.z, -clock * 5, 0, 0.52, 0.52, 0.52);
        drawMesh(unitSphere, tmpMat, 0.98, 0.92, 1.0, 0.98);
      } else if (pj.kind === "bloodhook") {
        mat4Model(tmpMat, pj.x, pj.y, pj.z, pj.rotY, Math.PI * 0.5, 0.36, 1.25, 0.36);
        drawMesh(unitCone, tmpMat, pj.color[0], pj.color[1], pj.color[2], 0.98);
      } else {
        mat4Model(tmpMat, pj.x, pj.y, pj.z, clock * 6, clock * 4, 0.60, 0.60, 0.60);
        drawMesh(unitBox, tmpMat, pj.color[0], pj.color[1], pj.color[2], 0.95);
      }
    }

    // Survivor / Sentry Turret Bolts
    for (var sbiD = 0; sbiD < survivorBolts.length; sbiD++) {
      var sbD = survivorBolts[sbiD];
      mat4Model(tmpMat, sbD.x, sbD.y, sbD.z, clock * 8, 0, 0.34, 0.34, 0.62);
      drawMesh(unitBox, tmpMat, sbD.color[0], sbD.color[1], sbD.color[2], 0.95);
    }

    // 3D Particles
    for (var p3 = 0; p3 < particles3d.length; p3++) {
      var pt = particles3d[p3];
      mat4Model(tmpMat, pt.x, pt.y, pt.z, 0, 0, pt.size, pt.size, pt.size);
      drawMesh(unitBox, tmpMat, pt.color[0], pt.color[1], pt.color[2], 0.75);
    }

    if (state !== "MENU") {
      if (playAs === "survivor") {
        var flashHit = player.invuln > 0 && Math.floor(clock * 14) % 2 === 0;
        var hideSelf = player.invisTimer > 0 && Math.floor(clock * 10) % 2 === 0;
        if (!flashHit && !hideSelf) {
          drawSurvivor(player.x, player.y, player.z, player.rotY, player.walkPhase, role, player.slateskinTimer > 0, player.crouching, player.stealthTimer > 0, player.shieldTimer > 0, player.sk8Timer > 0, player.entangleStunTimer > 0, false);
        }
      }
      for (var brDraw = 0; brDraw < survivorBots.length; brDraw++) {
        var bDr = survivorBots[brDraw];
        if (!bDr.alive || bDr.escaped || bDr.invisTimer > 0) continue;
        var bFlash = bDr.invuln > 0 && Math.floor(clock * 14) % 2 === 0;
        if (!bFlash) {
          drawSurvivor(bDr.x, bDr.y, bDr.z, bDr.rotY, bDr.walkPhase, bDr.role, bDr.slateskinTimer > 0, bDr.crouching, bDr.stealthTimer > 0, bDr.shieldTimer > 0, bDr.sk8Timer > 0, bDr.entangleStunTimer > 0, false);
        }
        if (playAs === "killer" && bDr.revealTimer > 0) {
          mat4Model(tmpMat, bDr.x, bDr.y + 4.0, bDr.z, clock * 2, 0, 0.34, 8.0, 0.34);
          drawMesh(unitBox, tmpMat, activeKillerDef.visor[0], activeKillerDef.visor[1], activeKillerDef.visor[2], 0.95);
        }
      }
      for (var clDraw = 0; clDraw < clones.length; clDraw++) {
        var clD = clones[clDraw];
        drawSurvivor(clD.x, clD.y, clD.z, clD.rotY, clD.walkPhase, "n7", false, false, false, false, false, false, true);
      }
    }

    drawKiller(killer.x, killer.y, killer.z, killer.rotY, killer.walkPhase, activeKillerDef);
  }

  var lastT = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, (now - lastT) / 1000);
    lastT = now;
    clock += dt;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // ---- Input Wiring (WASD, Space Jump, C Crouch, Mouse Drag/Pointer Lock) ----
  window.addEventListener("keydown", function(e) {
    var k = e.key.toLowerCase();
    if (k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright" || k === " ") {
      e.preventDefault();
    }
    keys[k] = true;
    if (e.repeat) return;
    if (k === " ") triggerJump();
    if (k === "e" && playAs === "killer" && state === "PLAYING") performKillerMelee();
    if (k === "f") triggerSkill();
    if (k === "g") triggerSkill2();
    if (k === "t" && playAs === "killer") triggerSkill3();
    if (k === "l" && state === "PLAYING") {
      player.flashlight = !player.flashlight;
      document.getElementById("btn-flashlight").textContent = "[L] LIGHT: " + (player.flashlight ? "ON" : "OFF");
    }
    if (k === "v" && state === "PLAYING") togglePointerLock();
    if (k === "m") SFX.toggleMute();
  }, { passive: false });

  window.addEventListener("keyup", function(e) {
    var uk = e.key.toLowerCase();
    keys[uk] = false;
    if (uk === "g") releaseKillerHold();
  });
  window.addEventListener("blur", function() { dragging = false; keys = {}; releaseKillerHold(); });
  document.addEventListener("visibilitychange", function() {
    if (document.hidden) { dragging = false; keys = {}; releaseKillerHold(); }
  });

  function togglePointerLock() {
    if (pointerLocked) {
      if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (err) {} }
    } else if (canvas.requestPointerLock) {
      try { canvas.requestPointerLock(); } catch (err) {}
    }
  }

  canvas.addEventListener("contextmenu", function(e) { e.preventDefault(); });

  var downMouseX = 0, downMouseY = 0, downMouseBtn = -1;
  canvas.addEventListener("mousedown", function(e) {
    if (e.button !== 0 && e.button !== 2) return;
    canvas.focus();
    SFX.unlock();
    downMouseX = e.clientX;
    downMouseY = e.clientY;
    downMouseBtn = e.button;
    if (pointerLocked && e.button === 0 && playAs === "killer" && state === "PLAYING") {
      performKillerMelee();
    } else if (!pointerLocked) {
      dragging = true;
      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
    }
  });

  window.addEventListener("mouseup", function(e) {
    if (dragging && downMouseBtn === 0 && playAs === "killer" && state === "PLAYING") {
      if (Math.hypot((e.clientX || 0) - downMouseX, (e.clientY || 0) - downMouseY) < 6) {
        performKillerMelee();
      }
    }
    dragging = false;
    downMouseBtn = -1;
  });

  document.addEventListener("pointerlockchange", function() {
    pointerLocked = (document.pointerLockElement === canvas);
    dragging = false;
    lockGraceEvents = pointerLocked ? 2 : 0;
    document.getElementById("btn-cam-mode").textContent = pointerLocked ? "CAM: LOCKED [V]" : "CAM: DRAG [V]";
  });
  document.addEventListener("pointerlockerror", function() {
    pointerLocked = false; dragging = false;
    document.getElementById("btn-cam-mode").textContent = "CAM: DRAG";
  });

  window.addEventListener("mousemove", function(e) {
    if (state !== "PLAYING") return;
    if (pointerLocked) {
      if (lockGraceEvents > 0) { lockGraceEvents--; return; }
      var mx = e.movementX || 0, my = e.movementY || 0;
      if (Math.abs(mx) > 150 || Math.abs(my) > 150) return;
      mx = Math.max(-45, Math.min(45, mx));
      my = Math.max(-45, Math.min(45, my));
      targetYaw += mx * 0.0038;
      targetPitch = Math.max(0.12, Math.min(0.95, targetPitch + my * 0.0032));
    } else if (dragging) {
      if (typeof e.buttons === "number" && (e.buttons & 3) === 0) { dragging = false; return; }
      var dx = e.clientX - lastMouseX, dy = e.clientY - lastMouseY;
      lastMouseX = e.clientX; lastMouseY = e.clientY;
      if (Math.abs(dx) > 160 || Math.abs(dy) > 160) return;
      dx = Math.max(-60, Math.min(60, dx));
      dy = Math.max(-60, Math.min(60, dy));
      targetYaw += dx * 0.0062;
      targetPitch = Math.max(0.12, Math.min(0.95, targetPitch + dy * 0.005));
    }
  });

  var touchLookId = null, touchLastX = 0, touchLastY = 0;
  canvas.addEventListener("touchstart", function(e) {
    SFX.unlock();
    if (e.changedTouches.length > 0 && touchLookId === null) {
      var t = e.changedTouches[0];
      touchLookId = t.identifier; touchLastX = t.clientX; touchLastY = t.clientY;
    }
  }, { passive: true });
  canvas.addEventListener("touchmove", function(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (t.identifier === touchLookId) {
        targetYaw += (t.clientX - touchLastX) * 0.007;
        targetPitch = Math.max(0.12, Math.min(0.95, targetPitch + (t.clientY - touchLastY) * 0.005));
        touchLastX = t.clientX; touchLastY = t.clientY;
      }
    }
  }, { passive: true });
  canvas.addEventListener("touchend", function(e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchLookId) touchLookId = null;
    }
  });

  var tBtns = document.querySelectorAll("[data-key]");
  for (var tb = 0; tb < tBtns.length; tb++) {
    (function(btn) {
      var dk = btn.getAttribute("data-key");
      btn.addEventListener("pointerdown", function(e) { e.preventDefault(); keys[dk] = true; });
      btn.addEventListener("pointerup", function() { keys[dk] = false; });
      btn.addEventListener("pointercancel", function() { keys[dk] = false; });
    })(tBtns[tb]);
  }
  function bindTouchAction(id, keyName) {
    var el = document.getElementById(id);
    el.addEventListener("pointerdown", function(e) { e.preventDefault(); keys[keyName] = true; });
    el.addEventListener("pointerup", function() { keys[keyName] = false; });
    el.addEventListener("pointercancel", function() { keys[keyName] = false; });
  }
  bindTouchAction("t-sprint", "sprint_btn");
  bindTouchAction("t-repair", "repair_btn");
  document.getElementById("t-jump").addEventListener("pointerdown", function(e) { e.preventDefault(); triggerJump(); });
  document.getElementById("t-crouch").addEventListener("pointerdown", function(e) {
    e.preventDefault();
    if (playAs === "killer") performKillerMelee();
    else player.crouchToggle = !player.crouchToggle;
  });
  document.getElementById("t-ability").addEventListener("pointerdown", function(e) { e.preventDefault(); triggerSkill(); });
  var tAb2 = document.getElementById("t-ability2");
  tAb2.addEventListener("pointerdown", function(e) { e.preventDefault(); triggerSkill2(); });
  tAb2.addEventListener("pointerup", function() { releaseKillerHold(); });
  tAb2.addEventListener("pointercancel", function() { releaseKillerHold(); });
  document.getElementById("t-ability3").addEventListener("pointerdown", function(e) { e.preventDefault(); if (playAs === "killer") triggerSkill3(); });

  // ---- Arrow-Paginated Survivor (11), Killer (7 + Random) & Map (14 + Random) Carousels ----
  var PAGE_SIZE = 4;
  var rolePage = 0;
  var rolePagesTotal = Math.ceil(SURVIVOR_DEFS.length / PAGE_SIZE);
  var killerPage = 0;
  var killerPagesTotal = Math.ceil(KILLER_ORDER.length / PAGE_SIZE);
  var mapPage = 0;
  var mapPagesTotal = Math.ceil(MAP_ORDER.length / PAGE_SIZE);

  function renderRolePage() {
    var grid = document.getElementById("role-grid");
    var start = rolePage * PAGE_SIZE;
    var slice = SURVIVOR_DEFS.slice(start, start + PAGE_SIZE);
    grid.innerHTML = "";
    for (var i = 0; i < slice.length; i++) {
      var s = slice[i];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card" + (role === s.id ? " selected" : "");
      btn.setAttribute("data-role", s.id);
      var nm = document.createElement("div");
      nm.className = "pick-name";
      nm.textContent = s.name;
      var ds = document.createElement("div");
      ds.className = "pick-desc";
      ds.textContent = s.desc;
      btn.appendChild(nm);
      btn.appendChild(ds);
      btn.addEventListener("click", (function(sid) {
        return function() { role = sid; renderRolePage(); };
      })(s.id));
      grid.appendChild(btn);
    }
    document.getElementById("role-page").textContent = (rolePage + 1) + " / " + rolePagesTotal;
  }

  function renderKillerPage() {
    var grid = document.getElementById("killer-grid");
    var start = killerPage * PAGE_SIZE;
    var slice = KILLER_ORDER.slice(start, start + PAGE_SIZE);
    grid.innerHTML = "";
    for (var i = 0; i < slice.length; i++) {
      var kid = slice[i];
      var kDef = KILLERS[kid];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card" + (pickedKiller === kid ? " k-selected" : "");
      btn.setAttribute("data-killer", kid);
      var nm = document.createElement("div");
      nm.className = "pick-name killer-name";
      nm.textContent = kid === "random" ? "Random Killer" : kDef.name;
      var ds = document.createElement("div");
      ds.className = "pick-desc";
      ds.textContent = kid === "random" ? "Randomly picks one of the 7 Forsaken killers." : kDef.desc;
      btn.appendChild(nm);
      btn.appendChild(ds);
      btn.addEventListener("click", (function(id) {
        return function() {
          pickedKiller = id;
          if (pickedKiller !== "random" && KILLERS[pickedKiller]) {
            activeKillerDef = KILLERS[pickedKiller];
          }
          renderKillerPage();
        };
      })(kid));
      grid.appendChild(btn);
    }
    document.getElementById("killer-page").textContent = (killerPage + 1) + " / " + killerPagesTotal;
  }

  function renderMapPage() {
    var grid = document.getElementById("map-grid");
    var start = mapPage * PAGE_SIZE;
    var slice = MAP_ORDER.slice(start, start + PAGE_SIZE);
    grid.innerHTML = "";
    for (var i = 0; i < slice.length; i++) {
      var mid = slice[i];
      var mDef = MAP_DEFS[mid];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card" + (pickedMap === mid ? " m-selected" : "");
      btn.setAttribute("data-map", mid);
      var nm = document.createElement("div");
      nm.className = "pick-name";
      nm.textContent = mid === "random" ? "Random Map" : mDef.name;
      var ds = document.createElement("div");
      ds.className = "pick-desc";
      ds.textContent = mid === "random" ? "Randomly picks one of the 14 Forsaken arenas." : mDef.desc;
      btn.appendChild(nm);
      btn.appendChild(ds);
      btn.addEventListener("click", (function(id) {
        return function() {
          pickedMap = id;
          if (pickedMap !== "random") loadMap(pickedMap);
          renderMapPage();
        };
      })(mid));
      grid.appendChild(btn);
    }
    document.getElementById("map-page").textContent = (mapPage + 1) + " / " + mapPagesTotal;
  }

  document.getElementById("role-prev").addEventListener("click", function() {
    rolePage = (rolePage - 1 + rolePagesTotal) % rolePagesTotal;
    renderRolePage();
  });
  document.getElementById("role-next").addEventListener("click", function() {
    rolePage = (rolePage + 1) % rolePagesTotal;
    renderRolePage();
  });
  document.getElementById("killer-prev").addEventListener("click", function() {
    killerPage = (killerPage - 1 + killerPagesTotal) % killerPagesTotal;
    renderKillerPage();
  });
  document.getElementById("killer-next").addEventListener("click", function() {
    killerPage = (killerPage + 1) % killerPagesTotal;
    renderKillerPage();
  });
  document.getElementById("map-prev").addEventListener("click", function() {
    mapPage = (mapPage - 1 + mapPagesTotal) % mapPagesTotal;
    renderMapPage();
  });
  document.getElementById("map-next").addEventListener("click", function() {
    mapPage = (mapPage + 1) % mapPagesTotal;
    renderMapPage();
  });
  renderRolePage();
  renderKillerPage();
  renderMapPage();

  document.getElementById("btn-play-survivor").addEventListener("click", function() {
    playAs = "survivor";
    syncSideUI();
  });
  document.getElementById("btn-play-killer").addEventListener("click", function() {
    playAs = "killer";
    syncSideUI();
  });
  document.getElementById("btn-swap-side").addEventListener("click", function() {
    swapSideInMatch();
    canvas.focus();
  });

  document.getElementById("btn-add-bot").addEventListener("click", function() {
    if (playAs === "killer") {
      killerBotCount = (killerBotCount % 4) + 1;
    } else {
      botCount = (botCount + 1) % 4;
    }
    syncSideUI();
  });

  document.getElementById("btn-start").addEventListener("click", function() {
    SFX.unlock(); resetMatch(); canvas.focus();
  });
  document.getElementById("btn-sound").addEventListener("click", function() { SFX.toggleMute(); canvas.focus(); });
  document.getElementById("btn-menu").addEventListener("click", function() {
    state = "MENU";
    document.getElementById("hud-killer-moves").style.display = "none";
    document.getElementById("menu-heading").style.display = "none";
    document.getElementById("btn-start").textContent = "ENTER THE FOG";
    syncSideUI();
    document.getElementById("menu-overlay").classList.remove("hidden");
  });
  document.getElementById("btn-jump").addEventListener("click", function() { triggerJump(); canvas.focus(); });
  document.getElementById("btn-crouch").addEventListener("click", function() {
    if (playAs === "killer") performKillerMelee();
    else player.crouchToggle = !player.crouchToggle;
    canvas.focus();
  });
  document.getElementById("btn-ability").addEventListener("click", function() { triggerSkill(); canvas.focus(); });
  var btnAb2 = document.getElementById("btn-ability2");
  btnAb2.addEventListener("pointerdown", function(e) { e.preventDefault(); triggerSkill2(); canvas.focus(); });
  btnAb2.addEventListener("pointerup", function() { releaseKillerHold(); });
  btnAb2.addEventListener("pointercancel", function() { releaseKillerHold(); });
  document.getElementById("btn-ability3").addEventListener("click", function() { if (playAs === "killer") triggerSkill3(); canvas.focus(); });
  document.getElementById("killer-move-1").addEventListener("click", function() { if (playAs === "killer") triggerSkill(); canvas.focus(); });
  var km2Btn = document.getElementById("killer-move-2");
  km2Btn.addEventListener("pointerdown", function(e) { e.preventDefault(); if (playAs === "killer") triggerSkill2(); canvas.focus(); });
  km2Btn.addEventListener("pointerup", function() { releaseKillerHold(); });
  km2Btn.addEventListener("pointercancel", function() { releaseKillerHold(); });
  document.getElementById("killer-move-3").addEventListener("click", function() { if (playAs === "killer") triggerSkill3(); canvas.focus(); });
  document.getElementById("btn-flashlight").addEventListener("click", function() {
    player.flashlight = !player.flashlight;
    this.textContent = "[L] LIGHT: " + (player.flashlight ? "ON" : "OFF");
    canvas.focus();
  });
  document.getElementById("btn-cam-mode").addEventListener("click", function() {
    togglePointerLock(); canvas.focus();
  });

  syncSideUI();

  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
}

export function getForsakenSharedBlocks(): {
  renderInitJs: string;
  mapsJs: string;
  rosterJs: string;
  drawJs: string;
} {
  const html = buildForsaken3dSingleFileHtml();
  const extract = (name: string): string => {
    const startTag = `/* @FORSAKEN_SHARED_${name}_START */`;
    const endTag = `/* @FORSAKEN_SHARED_${name}_END */`;
    const s = html.indexOf(startTag);
    const e = html.indexOf(endTag);
    if (s === -1 || e === -1 || e <= s) {
      throw new Error(`Missing shared block markers for ${name}`);
    }
    return html.slice(s + startTag.length, e);
  };
  return {
    renderInitJs: extract('RENDER_INIT'),
    mapsJs: extract('MAPS'),
    rosterJs: extract('ROSTER'),
    drawJs: extract('DRAW'),
  };
}


