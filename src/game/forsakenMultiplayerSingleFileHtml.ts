import { getForsakenSharedBlocks } from './forsaken3dSingleFileHtml.ts';
import { buildStandaloneBridgeScript } from './standaloneBridgeScript.ts';

export interface ForsakenMultiplayerOptions {
  defaultServerUrl?: string;
  preferP2P?: boolean;
  defaultServerMode?: 'firebase' | 'p2p' | 'custom';
  includeStandaloneHost?: boolean;
}

const DEFAULT_PUBLISHED_WS_URL =
  'wss://ais-pre-nmfqtx7jgxkgfthjtkw5ky-818605962897.us-east1.run.app/ws';

export function buildForsakenMultiplayerSingleFileHtml(
  options?: ForsakenMultiplayerOptions
): string {
  const { renderInitJs, mapsJs, rosterJs, drawJs } = getForsakenSharedBlocks();
  const defaultWs = (
    options?.defaultServerUrl !== undefined
      ? options.defaultServerUrl
      : DEFAULT_PUBLISHED_WS_URL
  ).trim();
  const preferP2PFlag = Boolean(options?.preferP2P);
  const defaultMode = options?.defaultServerMode || '';
  const standaloneBlock = options?.includeStandaloneHost
    ? buildStandaloneBridgeScript(mapsJs, rosterJs)
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
<title>FORSAKEN MULTIPLAYER</title>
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
  #nameplate-layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
    z-index: 6;
  }
  .nameplate {
    position: absolute;
    transform: translate(-50%, -100%);
    background: rgba(7, 7, 11, 0.84);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 4px;
    padding: 2px 6px;
    font-size: 10.5px;
    font-weight: 800;
    white-space: nowrap;
    color: #f4f4f5;
    text-shadow: 0 1px 2px #000;
    display: none;
  }
  .nameplate.killer {
    border-color: rgba(239, 68, 68, 0.72);
    color: #fca5a5;
  }
  .nameplate.downed {
    border-color: rgba(113, 113, 122, 0.5);
    color: #a1a1aa;
  }
  .hud-top {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    display: none;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    pointer-events: none;
    z-index: 10;
  }
  .hud-panel {
    background: rgba(8, 8, 10, 0.88);
    border: 1px solid rgba(220, 38, 38, 0.35);
    border-radius: 6px;
    padding: 8px 13px;
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: 12.5px;
    font-weight: 800;
    pointer-events: auto;
    flex-wrap: wrap;
  }
  .stat-item {
    display: flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .stat-label { color: #a1a1aa; font-weight: 800; font-size: 10.5px; letter-spacing: 0.05em; }
  .hud-btn {
    background: rgba(16, 16, 20, 0.94);
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 6px 10px;
    font-family: inherit;
    font-size: 11.5px;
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
    min-width: 230px;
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
    bottom: 96px;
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
  }
  .chase-card.active {
    border-color: #ef4444;
    background: rgba(95, 16, 20, 0.86);
  }
  .chase-card.leaving {
    border-color: #f59e0b;
    background: rgba(92, 52, 12, 0.88);
  }
  .chase-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .chase-state { font-size: 10px; font-weight: 900; letter-spacing: 0.08em; color: #a1a1aa; }
  .chase-card.active .chase-state { color: #fca5a5; }
  .chase-card.leaving .chase-state { color: #fde047; }
  .chase-timer-txt { font-size: 11.5px; font-weight: 900; color: #e4e4e7; font-variant-numeric: tabular-nums; }
  .chase-sub { font-size: 9.5px; font-weight: 800; color: #a1a1aa; }
  .chase-track { width: 100%; height: 5px; background: rgba(24, 24, 27, 0.92); border-radius: 3px; overflow: hidden; }
  .chase-fill { height: 100%; width: 0%; background: #ef4444; transition: width 0.06s linear; }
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
  }
  .killer-move-btn:hover { background: rgba(24, 24, 30, 0.95); }
  .killer-move-btn.active { border-color: #ff2e2e; background: rgba(127, 29, 29, 0.72); }
  .killer-move-tag { font-size: 9.5px; font-weight: 900; letter-spacing: 0.08em; color: #fca5a5; }
  .killer-move-name { font-size: 12px; font-weight: 900; color: #ffffff; }
  .killer-move-status { font-size: 10px; font-weight: 800; color: #a1a1aa; }
  .killer-move-btn.ready .killer-move-status { color: #4ade80; }
  .killer-move-btn.active .killer-move-status { color: #fef08a; }
  .void-gauge-wrap {
    position: absolute;
    bottom: 116px;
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
  .void-gauge-svg { width: 190px; height: 108px; overflow: visible; filter: drop-shadow(0 4px 14px rgba(0, 0, 0, 0.85)); }
  .void-gauge-bg { fill: none; stroke: rgba(24, 24, 32, 0.88); stroke-width: 12; stroke-linecap: round; }
  .void-gauge-fill { fill: none; stroke: #c084fc; stroke-width: 10; stroke-linecap: round; stroke-dasharray: 220; stroke-dashoffset: 220; }
  .void-gauge-time { position: absolute; bottom: 24px; font-size: 20px; font-weight: 900; color: #fff; font-variant-numeric: tabular-nums; }
  .void-gauge-label { position: absolute; bottom: 8px; font-size: 10px; font-weight: 900; letter-spacing: 0.08em; color: #e9d5ff; white-space: nowrap; }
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
  .skill-slot.ready { border-color: #ef4444; color: #ffffff; }
  .skill-slot.active { border-color: #facc15; color: #fef08a; background: rgba(127, 29, 29, 0.55); }
  .vignette {
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(circle, rgba(0,0,0,0) 45%, rgba(220, 0, 0, 0.65) 100%);
    opacity: 0;
    transition: opacity 0.12s ease;
    z-index: 5;
  }
  .spec-banner {
    position: absolute;
    top: 62px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(10, 10, 14, 0.90);
    border: 1px solid rgba(250, 204, 21, 0.55);
    border-radius: 6px;
    padding: 6px 14px;
    font-size: 12px;
    font-weight: 800;
    color: #fef08a;
    display: none;
    align-items: center;
    gap: 10px;
    z-index: 12;
  }
  .overlay {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 50% 25%, rgba(127, 29, 29, 0.24) 0%, rgba(10, 10, 14, 0.93) 56%, rgba(4, 4, 6, 0.98) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 14px;
    z-index: 20;
    overflow-y: auto;
  }
  .overlay.hidden { display: none; }
  .menu-card {
    width: 100%;
    max-width: 820px;
    background: linear-gradient(180deg, #101014 0%, #08080a 100%);
    border: 1px solid #2c2c34;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255,255,255,0.06);
    border-radius: 10px;
    padding: 15px 18px;
    display: flex;
    flex-direction: column;
    gap: 11px;
  }
  .mp-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    border-bottom: 1px solid rgba(220, 38, 38, 0.28);
    padding-bottom: 9px;
    flex-wrap: wrap;
  }
  .mp-title {
    margin: 0;
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 0.05em;
    color: #fafafa;
  }
  .mp-title span { color: #ef4444; }
  .conn-line {
    font-size: 11.5px;
    font-weight: 800;
    color: #a1a1aa;
    font-variant-numeric: tabular-nums;
  }
  .conn-line.ok { color: #4ade80; }
  .conn-line.err { color: #f87171; }
  .mp-input {
    background: #141419;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    color: #f4f4f5;
    font-family: inherit;
    font-size: 13px;
    font-weight: 800;
    padding: 8px 11px;
    outline: none;
  }
  .mp-input:focus { border-color: #ef4444; }
  .mp-select {
    background: #141419;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    color: #f4f4f5;
    font-family: inherit;
    font-size: 12px;
    font-weight: 800;
    padding: 6px 9px;
    outline: none;
  }
  .btn-primary {
    background: #dc2626;
    color: #fff;
    border: 1px solid #ef4444;
    border-radius: 6px;
    padding: 9px 16px;
    font-family: inherit;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn-primary:hover { background: #ef4444; }
  .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
  .btn-sec {
    background: #18181f;
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 8px 12px;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn-sec:hover { background: #272730; border-color: #facc15; }
  .btn-ready.on {
    background: #14532d;
    border-color: #22c55e;
    color: #dcfce7;
  }
  .box-panel {
    background: #0d0d12;
    border: 1px solid #24242d;
    border-radius: 8px;
    padding: 11px 13px;
  }
  .entry-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
  }
  .room-layout {
    display: grid;
    grid-template-columns: 265px 1fr;
    gap: 12px;
  }
  @media (max-width: 720px) {
    .entry-grid, .room-layout { grid-template-columns: 1fr; }
    .grid-4 { grid-template-columns: repeat(2, 1fr) !important; }
    .hud-bottom-right { display: none !important; }
  }
  .roster-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .roster-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    background: #14141b;
    border: 1px solid #272732;
    border-radius: 6px;
    padding: 7px 9px;
    font-size: 12px;
  }
  .roster-item.me { border-color: #facc15; }
  .roster-item.ready { border-left: 3px solid #22c55e; }
  .roster-item.bot { opacity: 0.72; border-style: dashed; }
  .section-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 5px;
  }
  .section-label { font-size: 10.5px; font-weight: 900; letter-spacing: 0.08em; color: #e4e4e7; }
  .carousel-nav { display: flex; align-items: center; gap: 6px; }
  .arrow-btn {
    background: #18181f;
    color: #f4f4f5;
    border: 1px solid #3f3f46;
    border-radius: 5px;
    width: 26px;
    height: 22px;
    font-size: 10.5px;
    font-weight: 900;
    cursor: pointer;
  }
  .arrow-btn:hover { border-color: #ef4444; }
  .page-ind { font-size: 10.5px; font-weight: 800; color: #a1a1aa; min-width: 42px; text-align: center; }
  .grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
  .pick-card {
    background: #141418;
    border: 1px solid #27272f;
    border-radius: 6px;
    padding: 7px 8px;
    text-align: left;
    color: #f4f4f5;
    cursor: pointer;
    font-family: inherit;
  }
  .pick-card:hover { border-color: #71717a; background: #1b1b21; }
  .pick-card.selected { border-color: #facc15; background: #1e1e26; }
  .pick-card.k-selected { border-color: #ef4444; background: #261418; }
  .pick-card.m-selected { border-color: #38bdf8; background: #131e2b; }
  .pick-name { font-size: 11.5px; font-weight: 900; margin-bottom: 2px; }
  .pick-desc { font-size: 10px; color: #a1a1aa; line-height: 1.25; }
  .room-code-big {
    font-family: ui-monospace, monospace;
    font-size: 20px;
    font-weight: 900;
    letter-spacing: 0.22em;
    color: #facc15;
    background: #18181f;
    border: 1px solid #3f3f46;
    border-radius: 6px;
    padding: 4px 10px;
  }
  .err-banner {
    background: rgba(127, 29, 29, 0.55);
    border: 1px solid #ef4444;
    border-radius: 6px;
    padding: 7px 11px;
    font-size: 12px;
    font-weight: 800;
    color: #fecaca;
    display: none;
  }
  .server-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    background: #0b0b10;
    border: 1px solid #23232d;
    border-radius: 8px;
    padding: 7px 10px;
  }
  .server-seg {
    display: flex;
    align-items: center;
    gap: 4px;
    background: #14141b;
    border: 1px solid #2a2a36;
    border-radius: 6px;
    padding: 3px;
    flex-wrap: wrap;
  }
  .seg-btn {
    background: transparent;
    color: #a1a1aa;
    border: 1px solid transparent;
    border-radius: 4px;
    padding: 5px 10px;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }
  .seg-btn:hover { color: #fafafa; }
  .seg-btn.active {
    background: #272732;
    color: #facc15;
    border-color: rgba(250, 204, 21, 0.45);
  }
  .vis-btn {
    background: #14141b;
    color: #4ade80;
    border: 1px solid #2e4234;
    border-radius: 6px;
    padding: 7px 11px;
    font-family: inherit;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    white-space: nowrap;
  }
  .vis-btn.private { color: #fbbf24; border-color: #4a3d20; }
  .room-list-scroll {
    display: flex;
    flex-direction: column;
    gap: 6px;
    max-height: 145px;
    overflow-y: auto;
  }
  .room-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    background: #14141b;
    border: 1px solid #272732;
    border-radius: 6px;
    padding: 7px 10px;
    flex-wrap: wrap;
  }
  .room-row-info {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 12px;
  }
  .room-row-code {
    font-family: ui-monospace, monospace;
    font-weight: 900;
    font-size: 13px;
    letter-spacing: 0.14em;
    color: #facc15;
  }
  .room-row-meta {
    font-size: 11px;
    color: #a1a1aa;
    font-variant-numeric: tabular-nums;
  }
  .controls-note {
    font-size: 11px;
    color: #a1a1aa;
    line-height: 1.35;
    border-top: 1px solid #22222a;
    padding-top: 7px;
  }
  .touch-controls {
    position: absolute;
    bottom: 14px;
    left: 14px;
    right: 14px;
    display: none;
    justify-content: space-between;
    align-items: flex-end;
    pointer-events: none;
    z-index: 15;
  }
  .dpad-touch { display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(2, 44px); gap: 4px; pointer-events: auto; }
  .t-actions { display: flex; gap: 6px; pointer-events: auto; flex-wrap: wrap; justify-content: flex-end; max-width: 240px; }
  .t-btn {
    background: rgba(14, 14, 18, 0.85);
    border: 1px solid rgba(255,255,255,0.22);
    border-radius: 8px;
    color: #f4f4f5;
    font-size: 12px;
    font-weight: 900;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .t-act { min-width: 56px; height: 42px; padding: 0 8px; font-size: 10.5px; }
  @media (pointer: coarse) {
    .touch-controls.active { display: flex; }
  }
</style>
</head>
<body>
<div class="viewport">
  <canvas id="glcanvas" tabindex="0"></canvas>
  <div id="nameplate-layer"></div>
  <div class="vignette" id="vignette"></div>

  <div class="hud-top" id="hud-top">
    <div class="hud-panel">
      <div class="stat-item"><span class="stat-label">ROOM</span><span id="hud-room" style="color:#facc15;">----</span></div>
      <div class="stat-item"><span class="stat-label">GENS</span><span id="hud-gens">0 / 4</span></div>
      <div class="stat-item"><span class="stat-label">ALIVE</span><span id="hud-alive" style="color:#4ade80;">1</span></div>
      <div class="stat-item"><span class="stat-label">KILLER</span><span id="hud-killer" style="color:#ff2e2e;">SLASHER</span></div>
      <div class="stat-item"><span class="stat-label">REALM</span><span id="hud-map">CAMP CRYSTAL</span></div>
      <div class="stat-item"><span class="stat-label">TIME</span><span id="hud-time">00:00</span></div>
    </div>
    <div style="display:flex;gap:6px;pointer-events:auto;">
      <button type="button" class="hud-btn" id="btn-cam-mode">CAM: DRAG</button>
      <button type="button" class="hud-btn" id="btn-sound">SOUND: ON</button>
      <button type="button" class="hud-btn" id="btn-back-lobby">LOBBY</button>
    </div>
  </div>

  <div class="spec-banner" id="spec-banner">
    <span id="spec-text">SPECTATING SURVIVOR</span>
    <button type="button" class="hud-btn" id="btn-spec-next">NEXT CAM [E]</button>
  </div>

  <div class="hud-bottom-left" id="hud-bars">
    <div class="bar-row">
      <span style="color:#ef4444;width:62px;">HP <span id="hp-num">100</span></span>
      <div class="bar-track"><div class="bar-fill hp-fill" id="hp-bar" style="width:100%;"></div></div>
    </div>
    <div class="bar-row">
      <span style="color:#ffffff;width:62px;">STAM <span id="stam-num">100</span></span>
      <div class="bar-track"><div class="bar-fill stam-fill" id="stam-bar" style="width:100%;"></div></div>
    </div>
    <div class="bar-row" style="font-size:10.5px;color:#a1a1aa;">
      <span id="hud-stance">ROLE: NOOB</span>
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
      <span class="chase-sub" id="chase-sub">TERROR RADIUS</span>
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
      <div></div><button type="button" class="t-btn" data-key="w">&#9650;</button><div></div>
      <button type="button" class="t-btn" data-key="a">&#9664;</button>
      <button type="button" class="t-btn" data-key="s">&#9660;</button>
      <button type="button" class="t-btn" data-key="d">&#9654;</button>
    </div>
    <div class="t-actions">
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

  <!-- Multiplayer Lobby Overlay -->
  <div class="overlay" id="menu-overlay">
    <div class="menu-card">
      <div class="mp-header">
        <div>
          <h1 class="mp-title">FORSAKEN <span>MULTIPLAYER</span></h1>
          <div style="font-size:11px;color:#a1a1aa;">1 Killer vs up to 4 Survivors · Cross-Chromebook Room Codes &amp; Open Lobbies</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="conn-line" id="conn-status">INITIALIZING...</span>
        </div>
      </div>

      <div class="server-bar">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="section-label">SERVER MODE</span>
          <div class="server-seg" role="group" aria-label="Server system selector">
            <button type="button" class="seg-btn active" id="mode-btn-firebase">Firebase Cloud</button>
            <button type="button" class="seg-btn" id="mode-btn-p2p">Browser P2P</button>
            <button type="button" class="seg-btn" id="mode-btn-custom">Custom Server</button>
          </div>
        </div>
        <span id="mode-hint" style="font-size:11px;color:#a1a1aa;">Works on GitHub Pages, Google Sites &amp; Chromebooks</span>
      </div>

      <div class="box-panel" id="server-url-box" style="display:none;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <label for="input-server-url" style="font-size:11px;font-weight:900;color:#d4d4d8;">CUSTOM SERVER URL (HTTPS OR WSS)</label>
          <div style="display:flex;gap:6px;flex:1;min-width:240px;">
            <input type="text" class="mp-input" id="input-server-url" placeholder="https://your-server.example.com" style="flex:1;font-size:11.5px;padding:6px 8px;" />
            <button type="button" class="btn-primary" id="btn-apply-server" style="padding:6px 12px;font-size:11.5px;">CONNECT</button>
          </div>
        </div>
      </div>

      <div class="err-banner" id="err-banner"></div>

      <!-- Entry Screen -->
      <div id="lobby-entry" style="display:flex;flex-direction:column;gap:10px;">
        <div class="box-panel" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;flex:1;min-width:220px;">
            <label for="input-nick" style="font-size:11.5px;font-weight:900;color:#e4e4e7;white-space:nowrap;">NICKNAME</label>
            <input type="text" id="input-nick" class="mp-input" maxlength="16" placeholder="Chromebook Player" style="flex:1;min-width:140px;" />
          </div>
          <button type="button" class="vis-btn" id="btn-room-visibility">LOBBY: PUBLIC</button>
        </div>

        <div class="entry-grid">
          <div class="box-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:9px;">
            <div>
              <div class="section-label">CREATE NEW ROOM</div>
              <p style="margin:4px 0 0;font-size:11.5px;color:#a1a1aa;line-height:1.38;">Open a 4-letter room for up to 5 players, set Killer rotation &amp; map rules, or fill slots with AI bots.</p>
            </div>
            <button type="button" class="btn-primary" id="btn-create-room">CREATE ROOM</button>
          </div>
          <div class="box-panel" style="display:flex;flex-direction:column;justify-content:space-between;gap:9px;">
            <div>
              <div class="section-label">JOIN BY 4-LETTER CODE</div>
              <p style="margin:4px 0 0;font-size:11.5px;color:#a1a1aa;line-height:1.38;">Enter a friend's 4-letter room code or pick any open lobby listed below. Zero login needed.</p>
            </div>
            <div style="display:flex;gap:8px;">
              <input type="text" id="input-room-code" class="mp-input" maxlength="4" placeholder="ABCD" style="width:105px;text-align:center;text-transform:uppercase;letter-spacing:0.18em;" />
              <button type="button" class="btn-primary" id="btn-join-room" style="flex:1;">JOIN ROOM</button>
            </div>
          </div>
        </div>

        <div class="box-panel" style="display:flex;flex-direction:column;gap:8px;">
          <div class="section-bar" style="margin-bottom:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="section-label">OPEN LOBBIES</span>
              <span id="rooms-status" style="font-size:11px;color:#a1a1aa;">Checking open rooms...</span>
            </div>
            <button type="button" class="btn-sec" id="btn-refresh-rooms" style="padding:5px 10px;font-size:11px;">REFRESH</button>
          </div>
          <div class="room-list-scroll" id="public-rooms-list"></div>
        </div>
      </div>

      <!-- Active Room Screen -->
      <div id="lobby-room" style="display:none;flex-direction:column;gap:10px;">
        <div class="box-panel" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span class="section-label">ROOM CODE</span>
            <span class="room-code-big" id="room-code-display">----</span>
            <button type="button" class="btn-sec" id="btn-copy-code">COPY CODE</button>
            <span id="room-round-label" style="font-size:11.5px;font-weight:800;color:#a1a1aa;">ROUND 1</span>
          </div>
          <button type="button" class="btn-sec" id="btn-leave-room">LEAVE ROOM</button>
        </div>

        <div id="summary-banner" class="box-panel" style="display:none;border-color:rgba(250,204,21,0.45);background:rgba(30,22,12,0.75);">
          <div id="summary-title" style="font-size:14px;font-weight:900;color:#facc15;">MATCH OVER</div>
          <div id="summary-sub" style="font-size:11.5px;color:#e4e4e7;margin-top:2px;"></div>
        </div>

        <div class="room-layout">
          <!-- Left: Roster + Host Rules -->
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div class="box-panel">
              <div class="section-bar">
                <span class="section-label">PLAYERS (<span id="player-count">1</span> / 5)</span>
              </div>
              <div class="roster-list" id="roster-list"></div>
            </div>

            <div class="box-panel" style="display:flex;flex-direction:column;gap:7px;">
              <div class="section-label">HOST MATCH RULES</div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <span style="font-size:11px;color:#a1a1aa;font-weight:800;">KILLER PICK</span>
                <select id="sel-killer-mode" class="mp-select" style="flex:1;max-width:155px;">
                  <option value="random_rotation">Random Rotation</option>
                  <option value="host_picks">Host Picks</option>
                  <option value="host_always">Host Always</option>
                </select>
              </div>
              <div id="row-assigned-killer" style="display:none;align-items:center;justify-content:space-between;gap:6px;">
                <span style="font-size:11px;color:#a1a1aa;font-weight:800;">ASSIGNED</span>
                <select id="sel-assigned-killer" class="mp-select" style="flex:1;max-width:155px;"></select>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <span style="font-size:11px;color:#a1a1aa;font-weight:800;">AI BOT SURVIVORS</span>
                <button type="button" class="btn-sec" id="btn-toggle-bots" style="padding:5px 10px;font-size:11px;">FILL BOTS: ON</button>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <span style="font-size:11px;color:#a1a1aa;font-weight:800;">ARENA MAP</span>
                <select id="sel-map" class="mp-select" style="flex:1;max-width:155px;"></select>
              </div>
            </div>
          </div>

          <!-- Right: Survivor & Killer Picks -->
          <div style="display:flex;flex-direction:column;gap:9px;">
            <div class="box-panel">
              <div class="section-bar">
                <span class="section-label">YOUR SURVIVOR PICK (11 ROSTER)</span>
                <div class="carousel-nav">
                  <button type="button" class="arrow-btn" id="role-prev">&#9664;</button>
                  <span class="page-ind" id="role-page">1 / 3</span>
                  <button type="button" class="arrow-btn" id="role-next">&#9654;</button>
                </div>
              </div>
              <div class="grid-4" id="role-grid"></div>
            </div>

            <div class="box-panel">
              <div class="section-bar">
                <span class="section-label">YOUR KILLER PICK (WHEN CHOSEN)</span>
                <div class="carousel-nav">
                  <button type="button" class="arrow-btn" id="killer-prev">&#9664;</button>
                  <span class="page-ind" id="killer-page">1 / 2</span>
                  <button type="button" class="arrow-btn" id="killer-next">&#9654;</button>
                </div>
              </div>
              <div class="grid-4" id="killer-grid"></div>
            </div>

            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn-sec btn-ready" id="btn-ready" style="min-width:140px;">READY UP</button>
              <button type="button" class="btn-primary" id="btn-start-match" style="flex:1;min-width:180px;">START MATCH</button>
            </div>
          </div>
        </div>
      </div>

      <div class="controls-note">
        <strong>WASD / Arrows</strong> move · <strong>Space</strong> jump · <strong>C</strong> crouch · <strong>Shift</strong> sprint · <strong>Hold E</strong> repair · <strong>F / G / T</strong> skills · <strong>E / Click</strong> killer slash · <strong>Drag / [V]</strong> look · <strong>L</strong> light.
      </div>
    </div>
  </div>
</div>

${standaloneBlock}
<script>
(function() {
  "use strict";

  var DEFAULT_FALLBACK_WS = ${JSON.stringify(defaultWs)};
  var PREFER_P2P = ${preferP2PFlag ? 'true' : 'false'};
  var DEFAULT_SERVER_MODE = ${JSON.stringify(defaultMode)};
  var canvas = document.getElementById("glcanvas");
  var gl = canvas.getContext("webgl", { antialias: true, powerPreference: "high-performance" }) ||
           canvas.getContext("experimental-webgl");

  if (!gl) {
    document.getElementById("conn-status").textContent = "WebGL unavailable";
    return;
  }
  canvas.addEventListener("webglcontextlost", function(e) { e.preventDefault(); }, false);

  function safeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function normalizeWsUrl(raw) {
    var s = (raw || "").trim();
    if (!s) return "";
    if (s.indexOf("https://") === 0) s = "wss://" + s.slice(8);
    else if (s.indexOf("http://") === 0) s = "ws://" + s.slice(7);
    else if (s.indexOf("wss://") !== 0 && s.indexOf("ws://") !== 0) s = "wss://" + s;
    s = s.replace(/\\/+$/, "");
    if (!/\\/ws$/i.test(s)) s += "/ws";
    return s;
  }

  function wsToHttpBase(raw) {
    var s = (raw || "").trim().replace(/\\/+$/, "").replace(/\\/ws$/i, "");
    if (!s) return "";
    if (s.indexOf("wss://") === 0) s = "https://" + s.slice(6);
    else if (s.indexOf("ws://") === 0) s = "http://" + s.slice(5);
    else if (s.indexOf("https://") !== 0 && s.indexOf("http://") !== 0) s = "https://" + s;
    return s;
  }

  function isGoogleSitesHost(host) {
    if (!host) return false;
    return host.indexOf("googleusercontent.com") !== -1 ||
           host.indexOf("gstatic.com") !== -1 ||
           host.indexOf("sites.google.com") !== -1 ||
           host.indexOf("github.io") !== -1;
  }

  function detectHostedOrigin() {
    try {
      var loc = window.location;
      if (loc && (loc.protocol === "http:" || loc.protocol === "https:") &&
          loc.host && loc.href.indexOf("about:srcdoc") !== 0 && !isGoogleSitesHost(loc.hostname)) {
        return loc.protocol + "//" + loc.host;
      }
    } catch (e) {}
    try {
      if (window.parent && window.parent !== window && window.parent.location) {
        var pLoc = window.parent.location;
        if ((pLoc.protocol === "http:" || pLoc.protocol === "https:") &&
            pLoc.host && !isGoogleSitesHost(pLoc.hostname)) {
          return pLoc.protocol + "//" + pLoc.host;
        }
      }
    } catch (e) {}
    return "";
  }

  function detectStaticHost() {
    try {
      var h = window.location && window.location.hostname ? window.location.hostname : "";
      if (h === "github.io" || h.slice(-10) === ".github.io" || isGoogleSitesHost(h)) return true;
    } catch (e) {}
    try {
      if (window.parent && window.parent !== window && window.parent.location) {
        var ph = window.parent.location.hostname || "";
        if (ph === "github.io" || ph.slice(-10) === ".github.io" || isGoogleSitesHost(ph)) return true;
      }
    } catch (e) {}
    return false;
  }

  function hasCustomServerOverride() {
    try {
      var sp = new URLSearchParams(window.location.search);
      if (sp.get("ws") || sp.get("server")) return true;
    } catch (e) {}
    return Boolean(safeGet("forsaken_mp_server_url"));
  }

  function detectInitialServerMode() {
    try {
      var sp = new URLSearchParams(window.location.search);
      var qpMode = (sp.get("serverMode") || "").toLowerCase();
      if (qpMode === "firebase" || qpMode === "p2p" || qpMode === "custom") return qpMode;
      if (sp.get("ws") || sp.get("server")) return "custom";
    } catch (e) {}
    if (DEFAULT_SERVER_MODE === "firebase" || DEFAULT_SERVER_MODE === "p2p" || DEFAULT_SERVER_MODE === "custom") {
      return DEFAULT_SERVER_MODE;
    }
    var savedMode = safeGet("forsaken_mp_server_mode");
    if (savedMode === "firebase" || savedMode === "p2p" || savedMode === "custom") {
      if (savedMode === "custom" && detectStaticHost() && !hasCustomServerOverride()) return "firebase";
      return savedMode;
    }
    if (!PREFER_P2P && !detectStaticHost() && detectHostedOrigin()) return "custom";
    return "firebase";
  }

  function detectInitialWsUrl() {
    var qp = "";
    try {
      var sp = new URLSearchParams(window.location.search);
      qp = sp.get("ws") || sp.get("server") || "";
    } catch (e) {}
    if (qp) return normalizeWsUrl(qp);
    var hostedOrigin = detectHostedOrigin();
    if (hostedOrigin) return normalizeWsUrl(hostedOrigin);
    var saved = safeGet("forsaken_mp_server_url");
    return normalizeWsUrl(saved || DEFAULT_FALLBACK_WS);
  }

  ${renderInitJs}
  ${mapsJs}
  ${rosterJs}

  // ---- Shared Draw Runtime Globals ----
  var state = "LOBBY"; // LOBBY | PLAYING | ENDED
  var playAs = "survivor";
  var role = safeGet("forsaken_mp_srole") || "noob";
  var pickedKiller = safeGet("forsaken_mp_krole") || "random";
  var activeKillerDef = KILLERS.slasher;
  var gatesUnlocked = false;
  var fixedCount = 0;
  var runTime = 0;
  var chaseRatio = 0;
  var chaseFadeTimer = 0;
  var clock = 0;

  var smokeClouds = [];
  var traps = [];
  var pizzas = [];
  var clones = [];
  var killerMinions = [];
  var killerHazards = [];
  var projectiles = [];
  var survivorBolts = [];
  var particles3d = [];
  var slashArcs = [];
  var survivorBots = [];

  var player = {
    x: 0, y: 0, z: 20, vy: 0, rotY: Math.PI,
    onGround: true, crouching: false, crouchToggle: false,
    hp: 100, maxHp: 100, stamina: 100, exhaustTimer: 0,
    invuln: 0, hitBoost: 0, dashTimer: 0, slateskinTimer: 0, shieldTimer: 0,
    invisTimer: 0, stealthTimer: 0, sk8Timer: 0, sk8BounceCd: 0, sk8BounceTimer: 0,
    sk8BounceVx: 0, sk8BounceVz: 0, sk8BounceCount: 0, chargeTimer: 0, chargeAng: 0,
    slowTimer: 0, entangleStunTimer: 0, bleedTimer: 0, burnTimer: 0, helplessTimer: 0,
    hallucination: 0, revealTimer: 0, warpTimer: 0, pulseTimer: 0,
    chanceCharges: 0, weaknessStacks: 0, oblation: 0, secondLifeUsed: false,
    skillCd: 0, skill2Cd: 0, walkPhase: 0, repairing: false, flashlight: true,
    alive: true, escaped: false
  };

  var killer = {
    playerId: "ai", killerId: "slasher", name: "SLASHER",
    x: -60, y: 0, z: -58, vy: 0, rotY: 0, onGround: true,
    stamina: 100, sprinting: false, exhaustTimer: 0,
    stunTimer: 0, stunImmunityTimer: 0, slowTimer: 0, lungeTimer: 0,
    skillTimer: 0, skill2Timer: 0, skill3Timer: 0, attackCd: 0,
    rageTimer: 0, unstoppableTimer: 0, speedBoostTimer: 0,
    bloodMeter: 0, bloodHuntTimer: 0,
    voidRushActive: false, voidRushElapsed: 0, voidRushMax: 5.0, voidRushHeld: false,
    ascensionTimer: 0, pursuitCharging: false, pursuitChargeElapsed: 0, pursuitChargeHeld: false,
    activeMoveIdx: 0, activeMoveFlash: 0,
    animState: "NONE", animTimer: 0, walkPhase: 0, flashlight: true,
    tx: -60, ty: 0, tz: -58, trotY: 0
  };

  var camPos = [0, 12, 34];
  var camYaw = 0, camPitch = 0.36, targetYaw = 0, targetPitch = 0.36;
  var keys = {};
  var dragging = false, lastMouseX = 0, lastMouseY = 0, pointerLocked = false, lockGraceEvents = 0;

  function angleDiff(from, to) {
    var d = (to - from) % (Math.PI * 2);
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  function relaxWalkPhase(ph, dt) {
    var k = Math.round(ph / Math.PI) * Math.PI;
    var diff = k - ph;
    if (Math.abs(diff) < 0.01) return k;
    return ph + diff * Math.min(1, dt * 14);
  }
  function spawnParticle3d(x, y, z, vx, vy, vz, color, size, life) {
    if (particles3d.length > 260) particles3d.shift();
    particles3d.push({ x: x, y: y, z: z, vx: vx, vy: vy, vz: vz, color: color, size: size, life: life });
  }
  function spawnSlashArc(x, y, z, rotY, roll, color, scale) {
    slashArcs.push({ x: x, y: y, z: z, rotY: rotY, roll: roll, color: color, scale: scale || 1, life: 0.22, maxLife: 0.22 });
  }
  function resolveCircleCollisions(x, z, radius, footY) {
    var fy = footY || 0;
    var nx = x, nz = z;
    var hitWall = false, hitNx = 0, hitNz = 0;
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
          var cx = Math.max(x0, Math.min(nx, x1));
          var cz = Math.max(z0, Math.min(nz, z1));
          var dx = nx - cx, dz = nz - cz;
          var dSq = dx * dx + dz * dz;
          if (dSq < radius * radius) {
            var d = Math.sqrt(dSq);
            hitWall = true;
            if (d > 0.0001) {
              var push = radius - d;
              var unx = dx / d, unz = dz / d;
              nx += unx * push; nz += unz * push;
              hitNx += unx; hitNz += unz;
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
        var rdx = nx - rcx, rdz = nz - rcz;
        var rdSq = rdx * rdx + rdz * rdz;
        if (rdSq < radius * radius) {
          var rSurfY = getRampHeightAt(rm, rcx, rcz);
          if (fy < rSurfY - 0.52) {
            var rd = Math.sqrt(rdSq);
            hitWall = true;
            if (rd > 0.0001) {
              var rp = radius - rd;
              var rux = rdx / rd, ruz = rdz / rd;
              nx += rux * rp; nz += ruz * rp;
              hitNx += rux; hitNz += ruz;
            }
          }
        }
      }
    }
    var hl = Math.hypot(hitNx, hitNz);
    if (hl > 0.0001) { hitNx /= hl; hitNz /= hl; }
    return { x: nx, z: nz, hitWall: hitWall, hitNx: hitNx, hitNz: hitNz };
  }

  function syncHudAbilities() {
    var b1 = document.getElementById("btn-ability");
    var b2 = document.getElementById("btn-ability2");
    var b3 = document.getElementById("btn-ability3");
    var tb1 = document.getElementById("t-ability");
    var tb2 = document.getElementById("t-ability2");
    var tb3 = document.getElementById("t-ability3");
    var tcBtn = document.getElementById("t-crouch");
    var tRep = document.getElementById("t-repair");
    var cBtn = document.getElementById("btn-crouch");
    var kmEl = document.getElementById("hud-killer-moves");
    var km1 = document.getElementById("killer-move-1");
    var km2 = document.getElementById("killer-move-2");
    var km3 = document.getElementById("killer-move-3");
    var km1Cd = document.getElementById("killer-m1-cd");
    var km2Cd = document.getElementById("killer-m2-cd");
    var km3Cd = document.getElementById("killer-m3-cd");

    document.getElementById("killer-m1-name").textContent = activeKillerDef.move1Name || "MOVE 1";
    document.getElementById("killer-m2-name").textContent = activeKillerDef.move2Name || "MOVE 2";
    document.getElementById("killer-m3-name").textContent = activeKillerDef.move3Name || "MOVE 3";

    var m1Active = killer.activeMoveFlash > 0 && killer.activeMoveIdx === 1;
    var m2Active = killer.voidRushActive || killer.pursuitCharging || killer.ascensionTimer > 0 || (killer.activeMoveFlash > 0 && killer.activeMoveIdx === 2);
    var m3Active = killer.rageTimer > 0 || killer.bloodHuntTimer > 0 || (killer.activeMoveFlash > 0 && killer.activeMoveIdx === 3);

    km1.classList.toggle("active", !!m1Active);
    km2.classList.toggle("active", !!m2Active);
    km3.classList.toggle("active", !!m3Active);
    km1.classList.toggle("ready", killer.skillTimer <= 0 && !m1Active);
    km2.classList.toggle("ready", killer.skill2Timer <= 0 && !m2Active);
    km3.classList.toggle("ready", killer.skill3Timer <= 0 && !m3Active);

    km1Cd.textContent = m1Active
      ? "ATTACKING!"
      : (killer.skillTimer > 0 ? Math.ceil(killer.skillTimer) + "s COOLDOWN" : (playAs === "killer" ? "READY [F]" : "READY"));
    km2Cd.textContent = killer.voidRushActive
      ? ("RUSHING " + Math.max(0, (killer.voidRushMax || 5.0) - killer.voidRushElapsed).toFixed(1) + "s")
      : (killer.pursuitCharging ? "CHARGING!" : (killer.ascensionTimer > 0 ? "NIGHT DIVE!" : (m2Active ? "ATTACKING!" : (killer.skill2Timer > 0 ? Math.ceil(killer.skill2Timer) + "s COOLDOWN" : (playAs === "killer" ? "READY [G]" : "READY")))));
    km3Cd.textContent = killer.rageTimer > 0
      ? ("RAGING " + killer.rageTimer.toFixed(1) + "s")
      : (killer.bloodHuntTimer > 0 ? ("BLOOD HUNT " + killer.bloodHuntTimer.toFixed(1) + "s") : (m3Active ? "ACTIVE!" : (killer.skill3Timer > 0 ? Math.ceil(killer.skill3Timer) + "s COOLDOWN" : (playAs === "killer" ? "READY [T]" : "READY"))));

    if (playAs === "killer") {
      var isDiving = activeKillerDef.id === "nosferatu" && killer.ascensionTimer > 0;
      cBtn.textContent = isDiving
        ? "[E / CLICK] NIGHT DIVE!"
        : (killer.attackCd > 0 ? "[E] SLASH (" + killer.attackCd.toFixed(1) + "s)" : "[E / CLICK] SLASH READY");
      cBtn.className = "skill-slot" + ((killer.attackCd <= 0 || isDiving) ? " ready" : "");
      b3.style.display = "inline-block";
      tb3.style.display = "flex";
      if (tRep) tRep.style.display = "none";
      kmEl.style.display = "flex";

      b1.textContent = m1Active
        ? "[F] " + activeKillerDef.move1Name + "!"
        : (killer.skillTimer > 0 ? "[F] " + activeKillerDef.move1Name + " (" + Math.ceil(killer.skillTimer) + "s)" : "[F] " + activeKillerDef.move1Name + " READY");
      b2.textContent = killer.voidRushActive
        ? "[G] RUSHING (" + Math.max(0, (killer.voidRushMax || 5.0) - killer.voidRushElapsed).toFixed(1) + "s)"
        : (killer.pursuitCharging ? "[G] CHARGING!" : (killer.ascensionTimer > 0 ? "[G] NIGHT DIVE!" : (killer.skill2Timer > 0 ? "[G] " + activeKillerDef.move2Name + " (" + Math.ceil(killer.skill2Timer) + "s)" : "[G] " + activeKillerDef.move2Name + " READY")));
      b3.textContent = m3Active
        ? "[T] " + activeKillerDef.move3Name + " ACTIVE!"
        : (killer.skill3Timer > 0 ? "[T] " + activeKillerDef.move3Name + " (" + Math.ceil(killer.skill3Timer) + "s)" : "[T] " + activeKillerDef.move3Name + " READY");

      b1.className = "skill-slot" + (m1Active ? " active" : (killer.skillTimer <= 0 ? " ready" : ""));
      b2.className = "skill-slot" + (m2Active ? " active" : (killer.skill2Timer <= 0 ? " ready" : ""));
      b3.className = "skill-slot" + (m3Active ? " active" : (killer.skill3Timer <= 0 ? " ready" : ""));

      tcBtn.textContent = isDiving ? "DIVE!" : (killer.attackCd > 0 ? "SLASH " + killer.attackCd.toFixed(1) : "SLASH");
      tb1.textContent = killer.skillTimer > 0 ? activeKillerDef.move1Name.split(" ")[0] + " " + Math.ceil(killer.skillTimer) + "s" : activeKillerDef.move1Name;
      tb2.textContent = killer.ascensionTimer > 0 ? "DIVE!" : (killer.voidRushActive ? "RUSH!" : (killer.pursuitCharging ? "CHARGE!" : (killer.skill2Timer > 0 ? activeKillerDef.move2Name.split(" ")[0] + " " + Math.ceil(killer.skill2Timer) + "s" : activeKillerDef.move2Name)));
      tb3.textContent = killer.skill3Timer > 0 ? activeKillerDef.move3Name.split(" ")[0] + " " + Math.ceil(killer.skill3Timer) + "s" : activeKillerDef.move3Name;
    } else {
      cBtn.textContent = player.crouching ? "[C] STAND" : "[C] CROUCH";
      cBtn.className = "skill-slot" + (player.crouching ? " ready" : "");
      b3.style.display = "none";
      tb3.style.display = "none";
      if (tRep) tRep.style.display = "flex";
      kmEl.style.display = "flex";

      var rDef = SURVIVOR_MAP[role] || SURVIVOR_DEFS[0];
      var m1Name = (SURVIVOR_MOVES[role] && SURVIVOR_MOVES[role].m1) || rDef.m1 || rDef.skill || "SKILL 1";
      var m2Name = (SURVIVOR_MOVES[role] && SURVIVOR_MOVES[role].m2) || rDef.m2 || rDef.skill2 || "SKILL 2";

      if (player.helplessTimer > 0) {
        b1.textContent = "[F] HELPLESS (" + Math.ceil(player.helplessTimer) + "s)";
        b1.className = "skill-slot";
      } else if (player.skillCd > 0) {
        b1.textContent = "[F] " + m1Name + " (" + Math.ceil(player.skillCd) + "s)";
        b1.className = "skill-slot";
      } else {
        b1.textContent = "[F] " + m1Name + " READY";
        b1.className = "skill-slot ready";
      }

      if (player.helplessTimer > 0) {
        b2.textContent = "[G] HELPLESS (" + Math.ceil(player.helplessTimer) + "s)";
        b2.className = "skill-slot";
      } else if (player.warpTimer > 0) {
        b2.textContent = "[G] WARPING " + player.warpTimer.toFixed(1) + "s";
        b2.className = "skill-slot active";
      } else if (player.skill2Cd > 0) {
        b2.textContent = "[G] " + m2Name + " (" + Math.ceil(player.skill2Cd) + "s)";
        b2.className = "skill-slot";
      } else {
        b2.textContent = "[G] " + m2Name + " READY";
        b2.className = "skill-slot ready";
      }

      tcBtn.textContent = player.crouching ? "STAND" : "CROUCH";
      tb1.textContent = player.helplessTimer > 0 ? "HELPLESS" : (player.skillCd > 0 ? m1Name + " " + Math.ceil(player.skillCd) + "s" : m1Name);
      tb2.textContent = player.helplessTimer > 0 ? "HELPLESS" : (player.warpTimer > 0 ? "WARPING" : (player.skill2Cd > 0 ? m2Name + " " + Math.ceil(player.skill2Cd) + "s" : m2Name));
    }
  }

  loadMap("camp");

  ${drawJs}

  // ---- Multiplayer Client State & 3-Mode Server System (Firebase Cloud | Browser P2P | Custom Server) ----
  var ws = null;
  var wsUrl = detectInitialWsUrl();
  var httpBase = wsToHttpBase(wsUrl);
  var serverMode = detectInitialServerMode(); // firebase | p2p | custom
  var transportMode = "connecting"; // connecting | ws | http | firebase | p2p | offline
  var httpSessionId = "";
  var httpSessionPromise = null;
  var httpFlushInFlight = false;
  var httpFlushTimer = null;
  var httpErrCount = 0;
  var pendingMsgs = [];
  var wsFallbackTimer = null;
  var pollTimer = null;
  var connSeq = 0;
  var hasParentBridge = false;
  var createPublicRoom = true;
  var publicRoomsTimer = null;

  function hasStandaloneBridge() {
    return Boolean(window.__forsakenStandaloneBridge);
  }

  function isBridgeAvailable() {
    return hasParentBridge || hasStandaloneBridge();
  }

  function postToParentBridge(action, extra) {
    if (!window.parent || window.parent === window) return;
    var payload = { channel: "forsaken_mp_bridge", action: action, mode: serverMode === "p2p" ? "p2p" : "firebase" };
    if (extra) {
      if (extra.code !== undefined) payload.code = extra.code;
      if (extra.msg !== undefined) payload.msg = extra.msg;
    }
    window.parent.postMessage(payload, "*");
  }

  function sendBridgeAction(action, extra) {
    if (hasParentBridge) {
      postToParentBridge(action, extra);
      return true;
    }
    var st = window.__forsakenStandaloneBridge;
    if (!st) return false;
    var m = serverMode === "p2p" ? "p2p" : "firebase";
    if (action === "list_rooms") { st.listRooms(); return true; }
    if (action === "create_room" && extra && extra.msg) { st.createRoom(m, extra.msg); return true; }
    if (action === "join_room" && extra && extra.msg) { st.joinRoom(m, extra.code || extra.msg.code, extra.msg); return true; }
    if (action === "send" && extra && extra.msg) { st.send(extra.msg); return true; }
    if (action === "leave") { st.leave(); return true; }
    return false;
  }

  window.__forsakenOnStandaloneEvent = function(msg) {
    if (!hasParentBridge) handleServerMessage(msg);
  };

  var bridgePingTimer = null;
  var bridgePingTries = 0;

  window.addEventListener("message", function(ev) {
    var d = ev && ev.data;
    if (!d || d.channel !== "forsaken_mp_event" || !d.msg) return;
    if (d.msg.type === "mp_bridge_ready") {
      hasParentBridge = true;
      if (bridgePingTimer) { clearInterval(bridgePingTimer); bridgePingTimer = null; }
      if (serverMode === "firebase" || serverMode === "p2p") {
        activateBridgeMode(serverMode);
      }
      return;
    }
    if (serverMode === "firebase" || serverMode === "p2p") {
      handleServerMessage(d.msg);
    }
  });
  if (window.parent && window.parent !== window) {
    postToParentBridge("ping");
    bridgePingTimer = setInterval(function() {
      bridgePingTries++;
      if (hasParentBridge || bridgePingTries >= 12) {
        clearInterval(bridgePingTimer);
        bridgePingTimer = null;
        return;
      }
      postToParentBridge("ping");
    }, 100);
  }

  var pingMs = 0;
  var pingInterval = null;
  var syncSendAccum = 0;
  var genAudioTimer = 0;

  var myPlayerId = "";
  var myToken = safeGet("forsaken_mp_token") || "";
  var mySpectating = false;
  var spectatorIndex = 0;
  var roomState = null;

  var rolePage = 0, rolePagesTotal = Math.ceil(SURVIVOR_DEFS.length / 4);
  var killerPage = 0, killerPagesTotal = Math.ceil(KILLER_ORDER.length / 4);
  var nameplatePool = [];

  function setError(msg) {
    var el = document.getElementById("err-banner");
    if (!msg) { el.style.display = "none"; el.textContent = ""; }
    else { el.style.display = "block"; el.textContent = msg; }
  }

  var entryTimeoutTimer = null;
  function resetEntryButtons() {
    if (entryTimeoutTimer) { clearTimeout(entryTimeoutTimer); entryTimeoutTimer = null; }
    var cb = document.getElementById("btn-create-room");
    var jb = document.getElementById("btn-join-room");
    if (cb) { cb.disabled = false; cb.textContent = "CREATE ROOM"; }
    if (jb) { jb.disabled = false; jb.textContent = "JOIN ROOM"; }
  }

  function renderPublicRooms(rooms, errMsg) {
    var listEl = document.getElementById("public-rooms-list");
    var statEl = document.getElementById("rooms-status");
    if (!listEl || !statEl) return;
    if (errMsg) {
      statEl.textContent = "Lobby list unavailable";
      listEl.innerHTML = "<div style='font-size:11.5px;color:#fca5a5;padding:6px 2px;'>" + errMsg + "</div>";
      return;
    }
    var arr = Array.isArray(rooms) ? rooms : [];
    statEl.textContent = arr.length ? (arr.length + " open " + (arr.length === 1 ? "lobby" : "lobbies")) : "No open lobbies";
    listEl.innerHTML = "";
    if (!arr.length) {
      listEl.innerHTML = "<div style='font-size:11.5px;color:#71717a;padding:6px 2px;'>No public lobbies open right now — click Create Room above or enter a 4-letter code.</div>";
      return;
    }
    for (var i = 0; i < arr.length; i++) {
      var r = arr[i];
      var row = document.createElement("div");
      row.className = "room-row";
      var info = document.createElement("div");
      info.className = "room-row-info";
      var mapLabel = (MAP_DEFS[r.mapId] && MAP_DEFS[r.mapId].name) || (r.mapId === "random" ? "Random Map" : r.mapId);
      var modeLabel = r.transportMode === "p2p" ? "P2P" : (r.transportMode === "custom" ? "Server" : "Cloud");
      info.innerHTML =
        "<span class='room-row-code'>" + (r.code || "----") + "</span>" +
        "<span style='font-weight:800;color:#fafafa;'>" + (r.hostName || "Host") + "</span>" +
        "<span class='room-row-meta'>" + mapLabel + " · " + (r.playerCount || 1) + "/" + (r.maxPlayers || 5) + " · " + (r.phase === "playing" ? "In Match" : "In Lobby") + " · " + modeLabel + "</span>";
      var joinBtn = document.createElement("button");
      joinBtn.type = "button";
      joinBtn.className = "btn-sec";
      joinBtn.style.padding = "5px 11px";
      joinBtn.style.fontSize = "11px";
      joinBtn.textContent = Number(r.playerCount || 1) >= 5 ? "FULL" : "JOIN";
      joinBtn.disabled = Number(r.playerCount || 1) >= 5;
      joinBtn.addEventListener("click", (function(rc) {
        return function() {
          document.getElementById("input-room-code").value = rc;
          submitJoinRoom(rc);
        };
      })(r.code));
      row.appendChild(info);
      row.appendChild(joinBtn);
      listEl.appendChild(row);
    }
  }

  function refreshPublicRooms() {
    var statEl = document.getElementById("rooms-status");
    if (statEl) statEl.textContent = "Refreshing...";
    if (serverMode === "custom") {
      if (transportMode === "ws" || transportMode === "http") {
        sendWs({ type: "list_rooms" });
      } else {
        renderPublicRooms([], "Connect to a Custom Server to browse its lobbies, or switch to Firebase Cloud.");
      }
      return;
    }
    if (!sendBridgeAction("list_rooms")) {
      setTimeout(function() {
        if (!sendBridgeAction("list_rooms")) {
          renderPublicRooms([], "Initializing lobby directory...");
        }
      }, 300);
    }
  }

  function handleServerMessage(msg) {
    if (!msg || typeof msg !== "object") return;
    var stEl = document.getElementById("conn-status");
    if (msg.type === "pong" && msg.t) {
      pingMs = Math.max(1, Date.now() - Number(msg.t));
      stEl.className = "conn-line ok";
      stEl.textContent = "CUSTOM SERVER · " + pingMs + "ms";
    } else if (msg.type === "standalone_bridge_ready") {
      if (!hasParentBridge && (serverMode === "firebase" || serverMode === "p2p")) {
        updateModeStatusLine();
        refreshPublicRooms();
      }
    } else if (msg.type === "bridge_status") {
      stEl.className = "conn-line";
      stEl.textContent = String(msg.message || "CONNECTING...").toUpperCase();
    } else if (msg.type === "rooms_list") {
      renderPublicRooms(msg.rooms || []);
    } else if (msg.type === "rooms_list_error") {
      renderPublicRooms([], msg.message || "Could not load lobbies.");
    } else if (msg.type === "error") {
      resetEntryButtons();
      setError(msg.message || "Server error");
      updateModeStatusLine();
    } else if (msg.type === "joined") {
      resetEntryButtons();
      myPlayerId = msg.playerId;
      myToken = msg.token || myToken;
      safeSet("forsaken_mp_token", myToken);
      setError("");
      stEl.className = "conn-line ok";
      stEl.textContent = (serverMode === "p2p" ? "BROWSER P2P · ROOM " : (serverMode === "custom" ? "SERVER · ROOM " : "FIREBASE CLOUD · ROOM ")) + msg.code;
      document.getElementById("lobby-entry").style.display = "none";
      document.getElementById("lobby-room").style.display = "flex";
      document.getElementById("room-code-display").textContent = msg.code;
      document.getElementById("hud-room").textContent = msg.code;
    } else if (msg.type === "room_state") {
      roomState = msg;
      renderLobbyState();
      if (msg.phase === "lobby" && state !== "LOBBY") {
        state = "LOBBY";
        document.getElementById("hud-top").style.display = "none";
        document.getElementById("hud-bars").style.display = "none";
        document.getElementById("hud-actions").style.display = "none";
        document.getElementById("hud-killer-moves").style.display = "none";
        document.getElementById("prompt-box").classList.remove("visible");
        document.getElementById("spec-banner").style.display = "none";
        document.getElementById("void-rush-gauge").classList.remove("visible");
        document.getElementById("menu-overlay").classList.remove("hidden");
      }
    } else if (msg.type === "match_start") {
      handleMatchStart(msg);
    } else if (msg.type === "snapshot") {
      handleSnapshot(msg);
    } else if (msg.type === "match_ended") {
      state = "ENDED";
      document.getElementById("prompt-box").classList.add("visible");
      document.getElementById("repair-track").style.display = "none";
      document.getElementById("prompt-text").textContent = (msg.summary && msg.summary.title ? msg.summary.title : "ROUND OVER") + " · RETURNING TO LOBBY...";
    }
  }

  function enqueuePending(obj) {
    if (obj && obj.type === "state_update") {
      for (var i = pendingMsgs.length - 1; i >= 0; i--) {
        if (pendingMsgs[i] && pendingMsgs[i].type === "state_update") {
          pendingMsgs[i] = obj;
          return;
        }
      }
    }
    if (pendingMsgs.length >= 30) pendingMsgs.shift();
    pendingMsgs.push(obj);
  }

  function clearTransportTimers() {
    if (pingInterval) { clearInterval(pingInterval); pingInterval = null; }
    if (wsFallbackTimer) { clearTimeout(wsFallbackTimer); wsFallbackTimer = null; }
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    if (httpFlushTimer) { clearTimeout(httpFlushTimer); httpFlushTimer = null; }
  }

  function updateModeButtonsUI() {
    var bf = document.getElementById("mode-btn-firebase");
    var bp = document.getElementById("mode-btn-p2p");
    var bc = document.getElementById("mode-btn-custom");
    var hint = document.getElementById("mode-hint");
    var urlBox = document.getElementById("server-url-box");
    if (bf) bf.className = "seg-btn" + (serverMode === "firebase" ? " active" : "");
    if (bp) bp.className = "seg-btn" + (serverMode === "p2p" ? " active" : "");
    if (bc) bc.className = "seg-btn" + (serverMode === "custom" ? " active" : "");
    if (urlBox) urlBox.style.display = serverMode === "custom" ? "block" : "none";
    if (hint) {
      if (serverMode === "firebase") hint.textContent = "HTTPS room directory & firewall-safe relay (Recommended)";
      else if (serverMode === "p2p") hint.textContent = "Direct WebRTC peer connection with 4-letter codes";
      else hint.textContent = "Connect to your own self-hosted WebSocket / Node server";
    }
  }

  function updateModeStatusLine() {
    var stEl = document.getElementById("conn-status");
    if (!stEl) return;
    if (serverMode === "firebase") {
      stEl.className = "conn-line ok";
      stEl.textContent = isBridgeAvailable() ? "READY · FIREBASE CLOUD" : "LOADING FIREBASE...";
    } else if (serverMode === "p2p") {
      stEl.className = "conn-line ok";
      stEl.textContent = isBridgeAvailable() ? "READY · BROWSER P2P" : "LOADING P2P...";
    }
  }

  function activateBridgeMode(targetMode) {
    connSeq++;
    clearTransportTimers();
    if (ws) {
      try { ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null; ws.close(); } catch (e) {}
      ws = null;
    }
    httpSessionId = "";
    httpSessionPromise = null;
    pendingMsgs = [];
    serverMode = targetMode === "p2p" ? "p2p" : "firebase";
    transportMode = serverMode;
    updateModeButtonsUI();
    updateModeStatusLine();
    setError("");
    refreshPublicRooms();
    return true;
  }

  function selectServerMode(mode) {
    sendBridgeAction("leave");
    safeSet("forsaken_mp_server_mode", mode);
    resetEntryButtons();
    setError("");
    if (mode === "custom") {
      serverMode = "custom";
      updateModeButtonsUI();
      connectWs(document.getElementById("input-server-url").value || wsUrl, false);
    } else {
      activateBridgeMode(mode);
    }
  }

  function scheduleHttpPoll() {
    if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
    if (transportMode !== "http" || !httpSessionId || serverMode !== "custom") return;
    var activeSeq = connSeq;
    var delay = (state === "PLAYING" || state === "ENDED") ? 70 : 300;
    pollTimer = setTimeout(function() {
      if (activeSeq !== connSeq || transportMode !== "http" || !httpSessionId) return;
      if (!httpFlushInFlight && pendingMsgs.length > 0) {
        flushHttpQueue(true);
        scheduleHttpPoll();
        return;
      }
      fetch(httpBase + "/api/mp/poll?sessionId=" + encodeURIComponent(httpSessionId), {
        method: "GET",
        mode: "cors",
        cache: "no-store"
      }).then(function(res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      }).then(function(data) {
        if (activeSeq !== connSeq) return;
        httpErrCount = 0;
        if (data && data.expired) {
          httpSessionId = "";
          transportMode = "connecting";
          activateHttpTransport();
          return;
        }
        if (data && Array.isArray(data.messages)) {
          for (var i = 0; i < data.messages.length; i++) handleServerMessage(data.messages[i]);
        }
        scheduleHttpPoll();
      }).catch(function() {
        if (activeSeq !== connSeq) return;
        httpErrCount++;
        if (httpErrCount >= 4) {
          transportMode = "offline";
          var stEl = document.getElementById("conn-status");
          stEl.className = "conn-line err";
          stEl.textContent = "CUSTOM SERVER OFFLINE";
          resetEntryButtons();
        } else {
          scheduleHttpPoll();
        }
      });
    }, delay);
  }

  function flushHttpQueue(forceImmediate) {
    if (transportMode !== "http" || !httpSessionId || serverMode !== "custom") return;
    if (pendingMsgs.length === 0) return;
    if (httpFlushInFlight) return;
    if (!forceImmediate) {
      if (!httpFlushTimer) {
        httpFlushTimer = setTimeout(function() {
          httpFlushTimer = null;
          flushHttpQueue(true);
        }, 45);
      }
      return;
    }
    if (httpFlushTimer) { clearTimeout(httpFlushTimer); httpFlushTimer = null; }
    var activeSeq = connSeq;
    var batch = pendingMsgs.splice(0, pendingMsgs.length);
    httpFlushInFlight = true;
    fetch(httpBase + "/api/mp/send", {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: httpSessionId, msgs: batch })
    }).then(function(res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function(data) {
      httpFlushInFlight = false;
      if (activeSeq !== connSeq) return;
      httpErrCount = 0;
      if (data && data.sessionId) httpSessionId = data.sessionId;
      if (data && Array.isArray(data.messages)) {
        for (var i = 0; i < data.messages.length; i++) handleServerMessage(data.messages[i]);
      }
      if (pendingMsgs.length > 0 && transportMode === "http") {
        flushHttpQueue(true);
      }
    }).catch(function() {
      httpFlushInFlight = false;
      if (activeSeq !== connSeq) return;
      httpErrCount++;
      resetEntryButtons();
      if (httpErrCount >= 3) {
        transportMode = "offline";
        var stEl = document.getElementById("conn-status");
        stEl.className = "conn-line err";
        stEl.textContent = "CUSTOM SERVER OFFLINE";
        setError("Lost connection to " + httpBase + ". Switch to Firebase Cloud or enter another server URL.");
      }
    });
  }

  function sendBridgeMsg(obj) {
    if (!obj) return;
    if (obj.type === "create_room") {
      sendBridgeAction("create_room", { msg: obj });
    } else if (obj.type === "join_room") {
      sendBridgeAction("join_room", { code: obj.code, msg: obj });
    } else if (obj.type === "list_rooms") {
      sendBridgeAction("list_rooms");
    } else {
      sendBridgeAction("send", { msg: obj });
    }
  }

  function activateHttpTransport() {
    if (serverMode !== "custom") return Promise.resolve("");
    if (transportMode === "http" && httpSessionId) {
      flushHttpQueue(true);
      return Promise.resolve(httpSessionId);
    }
    if (httpSessionPromise) return httpSessionPromise;
    var activeSeq = connSeq;
    var stEl = document.getElementById("conn-status");
    if (transportMode !== "http") {
      stEl.className = "conn-line";
      stEl.textContent = "CONNECTING SERVER...";
    }
    var ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    var abortTimer = ctrl ? setTimeout(function() { try { ctrl.abort(); } catch (e) {} }, 1800) : null;
    httpSessionPromise = fetch(httpBase + "/api/mp/session", {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "application/json" },
      body: "{}",
      signal: ctrl ? ctrl.signal : undefined
    }).then(function(res) {
      if (abortTimer) clearTimeout(abortTimer);
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function(data) {
      httpSessionPromise = null;
      if (activeSeq !== connSeq || serverMode !== "custom") return "";
      if (!data || !data.sessionId) throw new Error("Missing sessionId");
      httpSessionId = data.sessionId;
      transportMode = "http";
      httpErrCount = 0;
      stEl.className = "conn-line ok";
      stEl.textContent = "CUSTOM SERVER (HTTP)";
      setError("");
      scheduleHttpPoll();
      sendWs({ type: "list_rooms" });
      if (pendingMsgs.length > 0) flushHttpQueue(true);
      return httpSessionId;
    }).catch(function() {
      if (abortTimer) clearTimeout(abortTimer);
      httpSessionPromise = null;
      if (activeSeq !== connSeq || serverMode !== "custom") return "";
      transportMode = "offline";
      stEl.className = "conn-line err";
      stEl.textContent = "CUSTOM SERVER UNREACHABLE";
      resetEntryButtons();
      renderPublicRooms([], "No custom server found at " + httpBase + ". Click Firebase Cloud above to play without a server.");
      var hadCmd = false;
      for (var i = 0; i < pendingMsgs.length; i++) {
        var t = pendingMsgs[i] && pendingMsgs[i].type;
        if (t === "create_room" || t === "join_room" || t === "start_match") hadCmd = true;
      }
      if (hadCmd) {
        pendingMsgs = [];
        setError("No Node server is running at " + httpBase + ". Click 'Firebase Cloud' above for instant multiplayer.");
      }
      return "";
    });
    return httpSessionPromise;
  }

  function sendWs(obj) {
    if (!obj) return;
    if (serverMode === "firebase" || serverMode === "p2p") {
      sendBridgeMsg(obj);
      return;
    }
    if (transportMode === "ws" && ws && ws.readyState === 1) {
      ws.send(JSON.stringify(obj));
      return;
    }
    if (transportMode === "http" && httpSessionId) {
      enqueuePending(obj);
      flushHttpQueue(obj.type !== "state_update");
      return;
    }
    enqueuePending(obj);
    if (obj.type === "create_room" || obj.type === "join_room" || transportMode === "offline") {
      activateHttpTransport();
    }
  }

  function connectWs(url, persistUrl) {
    connSeq++;
    var activeSeq = connSeq;
    clearTransportTimers();
    wsUrl = normalizeWsUrl(url);
    httpBase = wsToHttpBase(wsUrl);
    if (persistUrl) safeSet("forsaken_mp_server_url", wsUrl);
    document.getElementById("input-server-url").value = httpBase || wsUrl;

    httpSessionId = "";
    httpSessionPromise = null;
    httpFlushInFlight = false;
    httpErrCount = 0;
    pendingMsgs = [];
    transportMode = "connecting";

    if (ws) {
      try { ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null; ws.close(); } catch (e) {}
      ws = null;
    }

    var stEl = document.getElementById("conn-status");
    stEl.className = "conn-line";
    stEl.textContent = "CONNECTING SERVER...";

    if (!httpBase) {
      transportMode = "offline";
      stEl.className = "conn-line err";
      stEl.textContent = "INVALID SERVER URL";
      return;
    }

    var opened = false;
    wsFallbackTimer = setTimeout(function() {
      if (activeSeq !== connSeq || opened || serverMode !== "custom") return;
      if (ws) {
        try { ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null; ws.close(); } catch (e) {}
        ws = null;
      }
      activateHttpTransport();
    }, 900);

    try {
      ws = new WebSocket(wsUrl);
    } catch (e) {
      if (wsFallbackTimer) { clearTimeout(wsFallbackTimer); wsFallbackTimer = null; }
      activateHttpTransport();
      return;
    }

    ws.onopen = function() {
      if (activeSeq !== connSeq || serverMode !== "custom") return;
      opened = true;
      if (wsFallbackTimer) { clearTimeout(wsFallbackTimer); wsFallbackTimer = null; }
      transportMode = "ws";
      stEl.className = "conn-line ok";
      stEl.textContent = "CUSTOM SERVER CONNECTED";
      setError("");
      if (pendingMsgs.length > 0) {
        var queued = pendingMsgs.splice(0, pendingMsgs.length);
        for (var qi = 0; qi < queued.length; qi++) {
          ws.send(JSON.stringify(queued[qi]));
        }
      }
      ws.send(JSON.stringify({ type: "list_rooms" }));
      if (pingInterval) clearInterval(pingInterval);
      pingInterval = setInterval(function() {
        sendWs({ type: "ping", t: Date.now() });
      }, 3000);
      sendWs({ type: "ping", t: Date.now() });
    };

    ws.onclose = function() {
      if (activeSeq !== connSeq || serverMode !== "custom") return;
      if (pingInterval) { clearInterval(pingInterval); pingInterval = null; }
      if (wsFallbackTimer) { clearTimeout(wsFallbackTimer); wsFallbackTimer = null; }
      if (!opened) {
        ws = null;
        activateHttpTransport();
      } else {
        transportMode = "connecting";
        activateHttpTransport();
      }
    };

    ws.onerror = function() {
      if (activeSeq !== connSeq || serverMode !== "custom") return;
      if (!opened) {
        if (wsFallbackTimer) { clearTimeout(wsFallbackTimer); wsFallbackTimer = null; }
        try { ws.onopen = ws.onclose = ws.onerror = ws.onmessage = null; ws.close(); } catch (e) {}
        ws = null;
        activateHttpTransport();
      }
    };

    ws.onmessage = function(ev) {
      if (activeSeq !== connSeq) return;
      var msg;
      try { msg = JSON.parse(ev.data); } catch (e) { return; }
      handleServerMessage(msg);
    };
  }

  function renderLobbyState() {
    if (!roomState) return;
    var isHost = roomState.hostId === myPlayerId;
    document.getElementById("room-code-display").textContent = roomState.code;
    document.getElementById("room-round-label").textContent = "ROUND " + (roomState.roundNumber + 1);
    document.getElementById("player-count").textContent = String(roomState.players.length);

    var sb = document.getElementById("summary-banner");
    if (roomState.lastSummary) {
      sb.style.display = "block";
      document.getElementById("summary-title").textContent = roomState.lastSummary.title;
      document.getElementById("summary-sub").textContent = roomState.lastSummary.subtitle;
    } else {
      sb.style.display = "none";
    }

    var rosterEl = document.getElementById("roster-list");
    rosterEl.innerHTML = "";
    for (var i = 0; i < roomState.players.length; i++) {
      var p = roomState.players[i];
      var row = document.createElement("div");
      row.className = "roster-item" + (p.id === myPlayerId ? " me" : "") + (p.ready ? " ready" : "");
      var left = document.createElement("div");
      var sNm = (SURVIVOR_MAP[p.survivorRole] && SURVIVOR_MAP[p.survivorRole].name) || p.survivorRole;
      var kNm = p.killerRole === "random" ? "Random" : ((KILLERS[p.killerRole] && KILLERS[p.killerRole].name) || p.killerRole);
      left.innerHTML = "<div style='font-weight:900;'>" + p.nickname + (p.id === roomState.hostId ? " <span style='color:#facc15;font-size:10px;'>[HOST]</span>" : "") + "</div>" +
        "<div style='font-size:10px;color:#a1a1aa;'>" + sNm + " · Killer: " + kNm + "</div>";
      var right = document.createElement("div");
      right.style.fontSize = "10.5px";
      right.style.fontWeight = "900";
      right.style.color = p.spectating ? "#fde047" : (p.ready ? "#4ade80" : "#a1a1aa");
      right.textContent = p.spectating ? "SPECTATING" : (p.ready ? "READY" : "WAIT");
      row.appendChild(left);
      row.appendChild(right);
      rosterEl.appendChild(row);
    }
    if (roomState.settings.fillBots) {
      var botSlots = Math.max(0, 5 - roomState.players.length);
      if (botSlots > 0) {
        var bRow = document.createElement("div");
        bRow.className = "roster-item bot";
        bRow.innerHTML = "<span>+ " + botSlots + " AI Survivor Bot" + (botSlots > 1 ? "s" : "") + "</span><span>AUTO</span>";
        rosterEl.appendChild(bRow);
      }
    }

    var me = null;
    for (var j = 0; j < roomState.players.length; j++) {
      if (roomState.players[j].id === myPlayerId) { me = roomState.players[j]; break; }
    }
    var rBtn = document.getElementById("btn-ready");
    rBtn.className = "btn-sec btn-ready" + (me && me.ready ? " on" : "");
    rBtn.textContent = me && me.ready ? "READY ✓" : "READY UP";

    var selKm = document.getElementById("sel-killer-mode");
    selKm.value = roomState.settings.killerMode;
    selKm.disabled = !isHost;

    var rowAK = document.getElementById("row-assigned-killer");
    rowAK.style.display = roomState.settings.killerMode === "host_picks" ? "flex" : "none";
    var selAK = document.getElementById("sel-assigned-killer");
    selAK.innerHTML = "";
    var optAi = document.createElement("option");
    optAi.value = "ai";
    optAi.textContent = "[AI Killer Bot]";
    selAK.appendChild(optAi);
    for (var ak = 0; ak < roomState.players.length; ak++) {
      var ap = roomState.players[ak];
      var op = document.createElement("option");
      op.value = ap.id;
      op.textContent = ap.nickname;
      selAK.appendChild(op);
    }
    selAK.value = roomState.settings.assignedKillerId || "ai";
    selAK.disabled = !isHost;

    var botBtn = document.getElementById("btn-toggle-bots");
    botBtn.textContent = "FILL BOTS: " + (roomState.settings.fillBots ? "ON" : "OFF");
    botBtn.disabled = !isHost;

    var selMap = document.getElementById("sel-map");
    if (selMap.options.length === 0) {
      for (var mi = 0; mi < MAP_ORDER.length; mi++) {
        var mid = MAP_ORDER[mi];
        var mop = document.createElement("option");
        mop.value = mid;
        mop.textContent = mid === "random" ? "Random Map (14)" : MAP_DEFS[mid].name;
        selMap.appendChild(mop);
      }
    }
    selMap.value = roomState.settings.mapId;
    selMap.disabled = !isHost;

    var startBtn = document.getElementById("btn-start-match");
    startBtn.style.display = isHost ? "block" : "none";
  }

  function handleMatchStart(msg) {
    SFX.unlock();
    loadMap(msg.mapId || "camp");
    activeKillerDef = KILLERS[msg.killerId] || KILLERS.slasher;
    killer.playerId = msg.killerPlayerId || "ai";
    killer.killerId = activeKillerDef.id;
    killer.name = msg.killerName || activeKillerDef.name;
    killer.x = activeMapDef.killerSpawn[0];
    killer.z = activeMapDef.killerSpawn[1];
    killer.y = getFloorY(killer.x, killer.z, 0);
    killer.tx = killer.x; killer.ty = killer.y; killer.tz = killer.z; killer.trotY = 0;
    killer.stamina = 100;
    killer.sprinting = false;
    killer.exhaustTimer = 0;
    killer.stunTimer = 0;
    killer.stunImmunityTimer = 0;
    killer.slowTimer = 0;
    killer.lungeTimer = 0;
    killer.skillTimer = 0; killer.skill2Timer = 0; killer.skill3Timer = 0; killer.attackCd = 0;
    killer.activeMoveIdx = 0; killer.activeMoveFlash = 0;
    killer.rageTimer = 0; killer.unstoppableTimer = 0; killer.speedBoostTimer = 0;
    killer.bloodMeter = 0; killer.bloodHuntTimer = 0;
    killer.voidRushActive = false; killer.voidRushElapsed = 0; killer.voidRushHeld = false;
    killer.pursuitCharging = false; killer.pursuitChargeElapsed = 0; killer.pursuitChargeHeld = false;
    killer.ascensionTimer = 0;
    killer.animState = "NONE"; killer.animTimer = 0;

    playAs = killer.playerId === myPlayerId ? "killer" : "survivor";
    mySpectating = false;

    survivorBots = [];
    var meEntry = null;
    var svList = msg.survivors || [];
    for (var i = 0; i < svList.length; i++) {
      var sv = svList[i];
      if (sv.id === myPlayerId) {
        meEntry = sv;
        role = sv.role;
      } else {
        survivorBots.push({
          id: sv.id, isBot: sv.isBot, name: sv.name, role: sv.role,
          x: activeMapDef.playerSpawn[0], y: 0, z: activeMapDef.playerSpawn[1],
          tx: activeMapDef.playerSpawn[0], ty: 0, tz: activeMapDef.playerSpawn[1], trotY: Math.PI,
          rotY: Math.PI, walkPhase: 0, crouching: false, hp: 100, maxHp: 100, stamina: 100,
          alive: true, escaped: false, invuln: 0, slateskinTimer: 0, shieldTimer: 0,
          invisTimer: 0, stealthTimer: 0, sk8Timer: 0, entangleStunTimer: 0, revealTimer: 0
        });
      }
    }

    if (playAs === "survivor") {
      if (!meEntry) {
        mySpectating = true;
      } else {
        player.x = activeMapDef.playerSpawn[0];
        player.z = activeMapDef.playerSpawn[1];
        player.y = getFloorY(player.x, player.z, 0);
        player.vy = 0; player.onGround = true; player.rotY = Math.PI;
        player.alive = true; player.escaped = false;
        player.hp = (SURVIVOR_MAP[role] && SURVIVOR_MAP[role].maxHp) || 100;
        player.maxHp = player.hp;
        player.stamina = 100; player.exhaustTimer = 0;
        player.crouching = false; player.crouchToggle = false;
        player.sk8Timer = 0; player.sk8BounceCd = 0; player.sk8BounceTimer = 0; player.sk8BounceCount = 0;
        player.dashTimer = 0; player.chargeTimer = 0; player.slateskinTimer = 0;
        player.shieldTimer = 0; player.invisTimer = 0; player.stealthTimer = 0;
        player.slowTimer = 0; player.entangleStunTimer = 0; player.bleedTimer = 0;
        player.burnTimer = 0; player.helplessTimer = 0; player.hallucination = 0;
        player.revealTimer = 0; player.warpTimer = 0; player.pulseTimer = 0;
        player.chanceCharges = 0; player.weaknessStacks = 0; player.oblation = 0; player.secondLifeUsed = false;
        player.invuln = 0; player.hitBoost = 0;
        player.skillCd = 0; player.skill2Cd = 0;
      }
      camYaw = 0; targetYaw = 0; camPitch = 0.36; targetPitch = 0.36;
    } else {
      camYaw = Math.PI; targetYaw = Math.PI; camPitch = 0.36; targetPitch = 0.36;
    }

    builderWalls = []; builderTurrets = []; traps = []; pizzas = [];
    clones = []; smokeClouds = []; killerMinions = []; killerHazards = [];
    projectiles = []; survivorBolts = []; particles3d = []; slashArcs = [];
    gatesUnlocked = false; fixedCount = 0; runTime = 0;

    document.getElementById("hud-killer").textContent = activeKillerDef.name;
    document.getElementById("hud-killer").style.color = activeKillerDef.hudColor || "#ff2e2e";
    document.getElementById("hud-map").textContent = activeMapDef.name;
    document.getElementById("hud-top").style.display = "flex";
    document.getElementById("hud-bars").style.display = mySpectating ? "none" : "flex";
    document.getElementById("hud-actions").style.display = mySpectating ? "none" : "flex";
    document.getElementById("menu-overlay").classList.add("hidden");
    document.getElementById("touch-controls").classList.add("active");
    syncHudAbilities();
    state = "PLAYING";
    canvas.focus();
  }

  function handleSnapshot(snap) {
    runTime = snap.t || 0;
    fixedCount = snap.fixedCount || 0;
    if (snap.gatesUnlocked && !gatesUnlocked) {
      SFX.gatesOpen();
    }
    gatesUnlocked = !!snap.gatesUnlocked;

    if (snap.gens) {
      for (var gi = 0; gi < Math.min(generators.length, snap.gens.length); gi++) {
        if (snap.gens[gi].done && !generators[gi].done) SFX.genDone();
        generators[gi].progress = snap.gens[gi].progress;
        generators[gi].done = snap.gens[gi].done;
      }
    }

    if (snap.killer) {
      var sk = snap.killer;
      killer.killerId = sk.killerId;
      killer.name = sk.name || activeKillerDef.name;
      activeKillerDef = KILLERS[sk.killerId] || activeKillerDef;
      if (playAs !== "killer") {
        killer.tx = sk.x; killer.ty = sk.y; killer.tz = sk.z; killer.trotY = sk.rotY;
        if (Math.hypot(killer.x - sk.x, killer.z - sk.z) > 6) {
          killer.x = sk.x; killer.y = sk.y; killer.z = sk.z; killer.rotY = sk.rotY;
        }
        killer.walkPhase = sk.walkPhase;
        killer.sprinting = sk.sprinting;
        killer.stamina = sk.stamina;
        killer.flashlight = sk.flashlight;
      } else {
        if (sk.stunTimer > 0 || sk.voidRushActive || sk.pursuitCharging || sk.ascensionTimer > 0 || Math.hypot(killer.x - sk.x, killer.z - sk.z) > 3.6) {
          killer.x = sk.x; killer.y = sk.y; killer.z = sk.z;
        }
        killer.stamina = sk.stamina;
      }
      killer.stunTimer = sk.stunTimer;
      killer.stunImmunityTimer = sk.stunImmunityTimer;
      killer.slowTimer = sk.slowTimer || 0;
      killer.unstoppableTimer = sk.unstoppableTimer || 0;
      killer.speedBoostTimer = sk.speedBoostTimer || 0;
      killer.rageTimer = sk.rageTimer;
      killer.bloodMeter = sk.bloodMeter;
      killer.bloodHuntTimer = sk.bloodHuntTimer;
      killer.voidRushActive = sk.voidRushActive;
      killer.voidRushElapsed = sk.voidRushElapsed;
      killer.ascensionTimer = sk.ascensionTimer;
      killer.pursuitCharging = sk.pursuitCharging;
      killer.pursuitChargeElapsed = sk.pursuitChargeElapsed;
      killer.activeMoveIdx = sk.activeMoveIdx || 0;
      killer.activeMoveFlash = sk.activeMoveFlash || 0;
      killer.animState = sk.animState;
      killer.animTimer = sk.animTimer;
      killer.skillTimer = sk.skillTimer;
      killer.skill2Timer = sk.skill2Timer;
      killer.skill3Timer = sk.skill3Timer;
      killer.attackCd = sk.attackCd;
    }

    var remoteMap = {};
    var aliveCnt = 0;
    if (snap.survivors) {
      for (var si = 0; si < snap.survivors.length; si++) {
        var rs = snap.survivors[si];
        if (rs.alive && !rs.escaped) aliveCnt++;
        if (rs.id === myPlayerId && playAs === "survivor") {
          var prevHp = player.hp;
          player.hp = rs.hp;
          player.maxHp = rs.maxHp;
          if (player.hp < prevHp) SFX.hit();
          player.alive = rs.alive;
          player.escaped = rs.escaped;
          if (!rs.alive || rs.escaped) mySpectating = true;
          if (rs.entangleStunTimer > 0 || rs.warpTimer > 0 || Math.hypot(player.x - rs.x, player.z - rs.z) > 4.2) {
            player.x = rs.x; player.y = rs.y; player.z = rs.z;
          }
          player.invuln = rs.invuln;
          player.slateskinTimer = rs.slateskinTimer;
          player.shieldTimer = rs.shieldTimer;
          player.invisTimer = rs.invisTimer;
          player.stealthTimer = rs.stealthTimer;
          player.slowTimer = rs.slowTimer || 0;
          player.entangleStunTimer = rs.entangleStunTimer;
          player.bleedTimer = rs.bleedTimer;
          player.burnTimer = rs.burnTimer;
          player.helplessTimer = rs.helplessTimer;
          player.warpTimer = rs.warpTimer;
          player.chanceCharges = rs.chanceCharges;
          player.weaknessStacks = rs.weaknessStacks;
          player.oblation = rs.oblation;
          player.secondLifeUsed = rs.secondLifeUsed;
          player.skillCd = rs.skillCd;
          player.skill2Cd = rs.skill2Cd;
          if (rs.sk8Timer > 0 && player.sk8Timer <= 0) player.sk8Timer = rs.sk8Timer;
          else if (rs.sk8Timer <= 0) player.sk8Timer = 0;
        } else {
          remoteMap[rs.id] = rs;
          var found = null;
          for (var bi = 0; bi < survivorBots.length; bi++) {
            if (survivorBots[bi].id === rs.id) { found = survivorBots[bi]; break; }
          }
          if (!found) {
            found = {
              id: rs.id, isBot: rs.isBot, name: rs.name, role: rs.role,
              x: rs.x, y: rs.y, z: rs.z, tx: rs.x, ty: rs.y, tz: rs.z, trotY: rs.rotY,
              rotY: rs.rotY, walkPhase: rs.walkPhase
            };
            survivorBots.push(found);
          }
          found.tx = rs.x; found.ty = rs.y; found.tz = rs.z; found.trotY = rs.rotY;
          if (Math.hypot(found.x - rs.x, found.z - rs.z) > 5.5) {
            found.x = rs.x; found.y = rs.y; found.z = rs.z; found.rotY = rs.rotY;
          }
          found.role = rs.role;
          found.name = rs.name;
          found.walkPhase = rs.walkPhase;
          found.crouching = rs.crouching;
          found.hp = rs.hp;
          found.maxHp = rs.maxHp;
          found.alive = rs.alive;
          found.escaped = rs.escaped;
          found.invuln = rs.invuln;
          found.slateskinTimer = rs.slateskinTimer;
          found.shieldTimer = rs.shieldTimer;
          found.invisTimer = rs.invisTimer;
          found.stealthTimer = rs.stealthTimer;
          found.sk8Timer = rs.sk8Timer;
          found.entangleStunTimer = rs.entangleStunTimer;
          found.revealTimer = rs.revealTimer;
        }
      }
    }

    traps = snap.traps || [];
    pizzas = snap.pizzas || [];
    builderWalls = snap.builderWalls || [];
    builderTurrets = snap.builderTurrets || [];
    clones = snap.clones || [];
    smokeClouds = snap.smokeClouds || [];
    killerMinions = snap.killerMinions || [];
    killerHazards = snap.killerHazards || [];
    projectiles = snap.projectiles || [];
    survivorBolts = snap.survivorBolts || [];

    if (snap.events) {
      for (var ei = 0; ei < snap.events.length; ei++) {
        var ev = snap.events[ei];
        if (ev.kind === "sfx" && ev.payload && ev.payload.sound && SFX[ev.payload.sound]) {
          SFX[ev.payload.sound]();
        } else if (ev.kind === "particles" && ev.payload) {
          var ep = ev.payload;
          for (var pc = 0; pc < (ep.count || 6); pc++) {
            spawnParticle3d(
              ep.x, ep.y, ep.z,
              (Math.random() - 0.5) * (ep.spread || 3),
              Math.random() * (ep.vyBase || 2),
              (Math.random() - 0.5) * (ep.spread || 3),
              ep.color || [1, 1, 1], ep.size || 0.16, 0.42
            );
          }
        } else if (ev.kind === "slashArc" && ev.payload) {
          var ea = ev.payload;
          spawnSlashArc(ea.x, ea.y, ea.z, ea.rotY, ea.roll || 0.4, ea.color || [1, 0.2, 0.2], ea.scale || 1);
        }
      }
    }

    document.getElementById("hud-gens").textContent = Math.min(4, fixedCount) + " / 4";
    document.getElementById("hud-alive").textContent = String(aliveCnt);
    var mins = Math.floor(runTime / 60), secs = Math.floor(runTime % 60);
    document.getElementById("hud-time").textContent = (mins < 10 ? "0" : "") + mins + ":" + (secs < 10 ? "0" : "") + secs;
    syncHudAbilities();
  }

  function triggerJump() {
    if (state !== "PLAYING" || mySpectating) return;
    if (playAs === "killer") {
      if (!killer.onGround || killer.stunTimer > 0 || killer.voidRushActive || killer.pursuitCharging) return;
      killer.vy = 8.8; killer.onGround = false; SFX.genTick();
      return;
    }
    if (!player.onGround || player.crouching || player.entangleStunTimer > 0) return;
    player.vy = player.sk8Timer > 0 ? 10.6 : 8.8;
    player.onGround = false; SFX.genTick();
  }

  function triggerAction(act) {
    if (state !== "PLAYING" || mySpectating) return;
    var aimAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
    if (act === "skill2" && playAs === "survivor" && role === "guest" && player.skill2Cd <= 0 && player.helplessTimer <= 0) {
      player.chargeTimer = 0.55;
      player.chargeAng = aimAng;
      player.skill2Cd = 16;
    }
    if (act === "skill1" && playAs === "survivor" && role === "veeronica" && player.skillCd <= 0 && player.helplessTimer <= 0) {
      player.sk8Timer = 2.8;
      player.sk8BounceCount = 0;
      player.sk8BounceCd = 0;
      player.sk8BounceTimer = 0;
      player.skillCd = 14;
    }
    if (act === "skill1" && playAs === "survivor" && role === "builder" && player.skillCd <= 0 && player.helplessTimer <= 0) {
      player.skillCd = 18;
    }
    if (playAs === "killer" && killer.stunTimer <= 0) {
      if (act === "skill1" && killer.skillTimer <= 0 && !killer.voidRushActive && !killer.pursuitCharging && killer.ascensionTimer <= 0) {
        killer.activeMoveIdx = 1;
        killer.activeMoveFlash = 0.5;
      } else if (act === "skill2") {
        if (activeKillerDef.id === "nosferatu" && killer.ascensionTimer > 0) {
          killer.activeMoveIdx = 2;
          killer.activeMoveFlash = 0.45;
        } else if (killer.skill2Timer <= 0 && !killer.voidRushActive && !killer.pursuitCharging && killer.ascensionTimer <= 0) {
          killer.activeMoveIdx = 2;
          killer.activeMoveFlash = 0.5;
          if (activeKillerDef.id === "noli") {
            killer.voidRushHeld = true;
          } else if (activeKillerDef.id === "guest666") {
            killer.pursuitChargeHeld = true;
          }
        }
      } else if (act === "skill3" && killer.skill3Timer <= 0 && !killer.voidRushActive && !killer.pursuitCharging && killer.ascensionTimer <= 0) {
        killer.activeMoveIdx = 3;
        killer.activeMoveFlash = 0.55;
      }
    }
    sendWs({ type: "action", action: act, aimAng: aimAng });
    syncHudAbilities();
  }

  function releaseHold() {
    if (playAs === "killer" && (killer.voidRushHeld || killer.pursuitChargeHeld)) {
      killer.voidRushHeld = false;
      killer.pursuitChargeHeld = false;
      var aimAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
      sendWs({ type: "action", action: "skill2_release", aimAng: aimAng });
    }
  }

  function updateVoidGaugeUI() {
    var gaugeEl = document.getElementById("void-rush-gauge");
    var arcEl = document.getElementById("void-rush-arc");
    var timeEl = document.getElementById("void-rush-time");
    var labelEl = document.getElementById("void-rush-label");
    if (state === "PLAYING" && activeKillerDef.id === "noli" && killer.voidRushActive) {
      var frac = Math.max(0, Math.min(1, killer.voidRushElapsed / (killer.voidRushMax || 5.0)));
      var rem = Math.max(0, (killer.voidRushMax || 5.0) - killer.voidRushElapsed);
      gaugeEl.classList.add("visible");
      arcEl.style.strokeDashoffset = (220 * (1 - frac)).toFixed(1);
      arcEl.style.stroke = rem < 1.25 ? "#ff3b5c" : "#c084fc";
      timeEl.textContent = rem.toFixed(1) + "s";
      labelEl.textContent = playAs === "killer" ? "VOID RUSH · HOLD [G]" : "NOLI VOID RUSH!";
    } else if (state === "PLAYING" && activeKillerDef.id === "guest666" && killer.pursuitCharging) {
      var pFrac = Math.max(0, Math.min(1, killer.pursuitChargeElapsed / 1.4));
      gaugeEl.classList.add("visible");
      arcEl.style.strokeDashoffset = (220 * (1 - pFrac)).toFixed(1);
      arcEl.style.stroke = "#ff2e4c";
      timeEl.textContent = Math.round(pFrac * 100) + "%";
      labelEl.textContent = playAs === "killer" ? "DEMONIC PURSUIT · RELEASE [G]" : "GUEST 666 CHARGING!";
    } else if (state === "PLAYING" && activeKillerDef.id === "nosferatu" && killer.ascensionTimer > 0) {
      var aFrac = Math.max(0, Math.min(1, killer.ascensionTimer / 2.6));
      gaugeEl.classList.add("visible");
      arcEl.style.strokeDashoffset = (220 * (1 - aFrac)).toFixed(1);
      arcEl.style.stroke = killer.ascensionTimer < 0.7 ? "#ff3b5c" : "#f43f5e";
      timeEl.textContent = killer.ascensionTimer.toFixed(1) + "s";
      labelEl.textContent = playAs === "killer" ? "[G / CLICK] NIGHT DIVE" : "NOSFERATU ASCENSION!";
    } else {
      gaugeEl.classList.remove("visible");
    }
  }

  function updateNameplates() {
    var layer = document.getElementById("nameplate-layer");
    if (state !== "PLAYING") { layer.innerHTML = ""; return; }
    var items = [];
    if (playAs !== "killer") {
      items.push({ text: killer.name, x: killer.x, y: killer.y + 3.05, z: killer.z, cls: "killer" });
    }
    for (var i = 0; i < survivorBots.length; i++) {
      var sb = survivorBots[i];
      if (!sb.alive || sb.escaped) continue;
      if (playAs === "killer" && (sb.invisTimer > 0 || sb.stealthTimer > 0) && sb.revealTimer <= 0) continue;
      items.push({ text: sb.name + " (" + sb.hp + ")", x: sb.x, y: sb.y + (sb.crouching ? 1.8 : 2.35), z: sb.z, cls: "" });
    }
    while (nameplatePool.length < items.length) {
      var d = document.createElement("div");
      d.className = "nameplate";
      layer.appendChild(d);
      nameplatePool.push(d);
    }
    var w = canvas.clientWidth, h = canvas.clientHeight;
    for (var k = 0; k < nameplatePool.length; k++) {
      var el = nameplatePool[k];
      if (k >= items.length) { el.style.display = "none"; continue; }
      var it = items[k];
      var vx = viewMat[0] * it.x + viewMat[4] * it.y + viewMat[8] * it.z + viewMat[12];
      var vy = viewMat[1] * it.x + viewMat[5] * it.y + viewMat[9] * it.z + viewMat[13];
      var vz = viewMat[2] * it.x + viewMat[6] * it.y + viewMat[10] * it.z + viewMat[14];
      var vw = viewMat[3] * it.x + viewMat[7] * it.y + viewMat[11] * it.z + viewMat[15];
      var cx = projMat[0] * vx + projMat[4] * vy + projMat[8] * vz + projMat[12] * vw;
      var cy = projMat[1] * vx + projMat[5] * vy + projMat[9] * vz + projMat[13] * vw;
      var cw = projMat[3] * vx + projMat[7] * vy + projMat[11] * vz + projMat[15] * vw;
      if (cw <= 0.2 || Math.abs(cx / cw) > 1.05 || Math.abs(cy / cw) > 1.05) {
        el.style.display = "none";
      } else {
        el.style.display = "block";
        el.className = "nameplate" + (it.cls ? " " + it.cls : "");
        el.textContent = it.text;
        el.style.left = ((cx / cw * 0.5 + 0.5) * w).toFixed(1) + "px";
        el.style.top = ((-cy / cw * 0.5 + 0.5) * h).toFixed(1) + "px";
      }
    }
  }

  function update(dt) {
    for (var p3 = particles3d.length - 1; p3 >= 0; p3--) {
      var pt = particles3d[p3];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.z += pt.vz * dt;
      pt.vy -= 7.5 * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles3d.splice(p3, 1);
    }
    for (var sa = slashArcs.length - 1; sa >= 0; sa--) {
      slashArcs[sa].life -= dt;
      if (slashArcs[sa].life <= 0) slashArcs.splice(sa, 1);
    }
    if (state !== "PLAYING") return;

    // Smooth remote entity interpolation
    var rBlend = Math.min(1, dt * 16);
    if (playAs !== "killer") {
      killer.x += (killer.tx - killer.x) * rBlend;
      killer.y += (killer.ty - killer.y) * rBlend;
      killer.z += (killer.tz - killer.z) * rBlend;
      killer.rotY += angleDiff(killer.rotY, killer.trotY) * rBlend;
    }
    for (var bi = 0; bi < survivorBots.length; bi++) {
      var sb = survivorBots[bi];
      sb.x += (sb.tx - sb.x) * rBlend;
      sb.y += (sb.ty - sb.y) * rBlend;
      sb.z += (sb.tz - sb.z) * rBlend;
      sb.rotY += angleDiff(sb.rotY, sb.trotY) * rBlend;
    }

    if (keys["q"]) targetYaw -= 2.2 * dt;
    if (keys["r"]) targetYaw += 2.2 * dt;
    var camBlend = 1 - Math.exp(-24 * dt);
    camYaw += (targetYaw - camYaw) * camBlend;
    camPitch += (targetPitch - camPitch) * camBlend;

    // Local Player Prediction
    if (!mySpectating) {
      if (playAs === "survivor") {
        if (player.sk8Timer > 0) player.sk8Timer = Math.max(0, player.sk8Timer - dt);
        if (player.sk8BounceCd > 0) player.sk8BounceCd = Math.max(0, player.sk8BounceCd - dt);
        if (player.sk8BounceTimer > 0) player.sk8BounceTimer = Math.max(0, player.sk8BounceTimer - dt);
        if (player.chargeTimer > 0) player.chargeTimer = Math.max(0, player.chargeTimer - dt);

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
        var mx = fx * inF + rx * inR, mz = fz * inF + rz * inR;
        var mLen = Math.hypot(mx, mz);
        var pPrevX = player.x, pPrevZ = player.z;

        if (player.entangleStunTimer <= 0) {
          if (player.chargeTimer > 0) {
            var cPos = resolveCircleCollisions(player.x + Math.sin(player.chargeAng) * 15.2 * dt, player.z + Math.cos(player.chargeAng) * 15.2 * dt, 0.55, player.y);
            player.x = cPos.x; player.z = cPos.z; player.rotY = player.chargeAng;
          } else if (mLen > 0.01 || (player.sk8Timer > 0 && !player.crouching && player.sk8BounceTimer > 0)) {
            var speed = player.crouching ? 3.8 : (wantsSprint ? 9.6 : 6.2);
            if (player.sk8Timer > 0 && !player.crouching) speed = 13.4;
            else if (player.dashTimer > 0 && !player.crouching) speed = 12.6;
            if (player.slowTimer > 0) speed *= 0.68;

            var svx = 0, svz = 0;
            if (mLen > 0.01) { mx /= mLen; mz /= mLen; svx = mx * speed; svz = mz * speed; }
            if (player.sk8Timer > 0 && !player.crouching && player.sk8BounceTimer > 0) {
              var bb = Math.min(1, player.sk8BounceTimer / 0.28);
              svx = svx * (1 - bb * 0.78) + player.sk8BounceVx * bb;
              svz = svz * (1 - bb * 0.78) + player.sk8BounceVz * bb;
            }
            var np = resolveCircleCollisions(player.x + svx * dt, player.z + svz * dt, 0.55, player.y);
            player.x = np.x; player.z = np.z;

            if (np.hitWall && player.sk8Timer > 0 && !player.crouching && player.sk8BounceCd <= 0 && (player.sk8BounceCount || 0) < 5) {
              var iMag = Math.hypot(svx, svz);
              var idX = iMag > 0.01 ? (svx / iMag) : Math.sin(player.rotY);
              var idZ = iMag > 0.01 ? (svz / iMag) : Math.cos(player.rotY);
              var wNx = np.hitNx, wNz = np.hitNz;
              var dot = idX * wNx + idZ * wNz;
              var rX = dot < -0.05 ? (idX - 2 * dot * wNx) : wNx;
              var rZ = dot < -0.05 ? (idZ - 2 * dot * wNz) : wNz;
              var rL = Math.hypot(rX, rZ) || 1; rX /= rL; rZ /= rL;
              player.sk8BounceVx = rX * 15.2; player.sk8BounceVz = rZ * 15.2;
              player.sk8BounceTimer = 0.28; player.sk8BounceCd = 0.34;
              player.sk8BounceCount = (player.sk8BounceCount || 0) + 1;
              player.sk8Timer = Math.min(4.8, player.sk8Timer + 1.15);
              if (player.onGround) { player.vy = 4.0; player.onGround = false; }
              player.rotY = Math.atan2(rX, rZ);
              SFX.bounce();
              sendWs({ type: "action", action: "sk8_bounce" });
            } else if (Math.hypot(svx, svz) > 0.01) {
              player.rotY += angleDiff(player.rotY, Math.atan2(svx, svz)) * Math.min(1, dt * 14);
            }
          }
        }

        var pFl = getFloorY(player.x, player.z, player.y);
        if (!player.onGround || player.y > pFl + 0.05 || player.vy > 0) {
          player.vy -= 22.5 * dt; player.y += player.vy * dt;
          var lFl = getFloorY(player.x, player.z, player.y);
          if (player.y <= lFl) { player.y = lFl; player.vy = 0; player.onGround = true; }
        } else { player.y = pFl; player.vy = 0; player.onGround = true; }

        var pMoved = Math.hypot(player.x - pPrevX, player.z - pPrevZ);
        if (player.onGround && player.entangleStunTimer <= 0 && !player.sk8Timer && pMoved > 0.001) player.walkPhase += pMoved * 1.45;
        else player.walkPhase = relaxWalkPhase(player.walkPhase, dt);

        var nearGen = null;
        for (var gi = 0; gi < generators.length; gi++) {
          if (!generators[gi].done && Math.hypot(player.x - generators[gi].x, player.z - generators[gi].z) < 3.0) { nearGen = generators[gi]; break; }
        }
        var pBox = document.getElementById("prompt-box"), pTxt = document.getElementById("prompt-text"), rTrk = document.getElementById("repair-track"), rFill = document.getElementById("repair-fill");
        player.repairing = false;
        if (nearGen) {
          pBox.classList.add("visible"); rTrk.style.display = "block";
          rFill.style.width = nearGen.progress + "%";
          if (keys["e"] || keys["repair_btn"]) {
            player.repairing = true;
            genAudioTimer -= dt;
            if (genAudioTimer <= 0) { genAudioTimer = 0.28; SFX.genTick(); }
            pTxt.textContent = "REPAIRING... " + Math.floor(nearGen.progress) + "%";
          } else {
            pTxt.textContent = "HOLD [E] TO REPAIR (" + Math.floor(nearGen.progress) + "%)";
          }
        } else if (gatesUnlocked) {
          pBox.classList.add("visible"); rTrk.style.display = "none";
          pTxt.textContent = "GATES POWERED! ESCAPE NORTH OR SOUTH!";
        } else {
          pBox.classList.remove("visible");
        }
      } else {
        // Human Killer Movement
        var kInF = (keys["w"] || keys["arrowup"] ? 1 : 0) - (keys["s"] || keys["arrowdown"] ? 1 : 0);
        var kInR = (keys["d"] || keys["arrowright"] ? 1 : 0) - (keys["a"] || keys["arrowleft"] ? 1 : 0);
        var kWantsSprint = killer.stunTimer <= 0 && !killer.voidRushActive && !killer.pursuitCharging && killer.ascensionTimer <= 0 && (keys["shift"] || keys["sprint_btn"]) && (kInF !== 0 || kInR !== 0) && killer.stamina > 0.5 && killer.exhaustTimer <= 0;
        killer.sprinting = kWantsSprint;
        if (killer.sprinting) {
          killer.stamina = Math.max(0, killer.stamina - 19 * dt);
          if (killer.stamina <= 0.5) { killer.sprinting = false; killer.exhaustTimer = 1.5; }
        } else {
          if (killer.exhaustTimer > 0) killer.exhaustTimer -= dt;
          else killer.stamina = Math.min(100, killer.stamina + 21 * dt);
        }
        var kfx = Math.sin(camYaw), kfz = -Math.cos(camYaw), krx = -kfz, krz = kfx;
        var kmx = kfx * kInF + krx * kInR, kmz = kfz * kInF + krz * kInR;
        var kmLen = Math.hypot(kmx, kmz);
        var kPrevX = killer.x, kPrevZ = killer.z;
        if (killer.stunTimer <= 0 && (killer.voidRushActive || killer.pursuitCharging || killer.ascensionTimer > 0)) {
          var kSteerAng = Math.atan2(Math.sin(camYaw), -Math.cos(camYaw));
          var kSteerRate = killer.voidRushActive ? 6.5 : 10.0;
          killer.rotY += angleDiff(killer.rotY, kSteerAng) * Math.min(1, dt * kSteerRate);
        } else if (killer.stunTimer <= 0 && kmLen > 0.01) {
          kmx /= kmLen; kmz /= kmLen;
          var kSpd = killer.sprinting ? (activeKillerDef.sprintSpeed || 10.6) : (activeKillerDef.walkSpeed || 6.5);
          if (killer.rageTimer > 0) kSpd *= 1.12;
          if (killer.speedBoostTimer > 0) kSpd *= 1.16;
          if (killer.bloodHuntTimer > 0) kSpd *= 1.14;
          if (killer.slowTimer > 0) kSpd *= 0.65;
          var knp = resolveCircleCollisions(killer.x + kmx * kSpd * dt, killer.z + kmz * kSpd * dt, 0.65, killer.y);
          killer.x = knp.x; killer.z = knp.z;
          killer.rotY += angleDiff(killer.rotY, Math.atan2(kmx, kmz)) * Math.min(1, dt * 14);
        }
        if (killer.ascensionTimer <= 0) {
          var kFl = getFloorY(killer.x, killer.z, killer.y);
          if (!killer.onGround || killer.y > kFl + 0.05 || killer.vy > 0) {
            killer.vy -= 22.5 * dt; killer.y += killer.vy * dt;
            var lkFl = getFloorY(killer.x, killer.z, killer.y);
            if (killer.y <= lkFl) { killer.y = lkFl; killer.vy = 0; killer.onGround = true; }
          } else { killer.y = kFl; killer.vy = 0; killer.onGround = true; }
        }
        var kMoved = Math.hypot(killer.x - kPrevX, killer.z - kPrevZ);
        if (killer.onGround && killer.stunTimer <= 0 && killer.ascensionTimer <= 0 && kMoved > 0.001) killer.walkPhase += kMoved * 1.3;
        else killer.walkPhase = relaxWalkPhase(killer.walkPhase, dt);
      }

      // Send 20 Hz state_update
      syncSendAccum += dt;
      if (syncSendAccum >= 0.05) {
        syncSendAccum = 0;
        if (playAs === "killer") {
          sendWs({
            type: "state_update", x: killer.x, y: killer.y, z: killer.z,
            rotY: killer.rotY, walkPhase: killer.walkPhase, sprinting: killer.sprinting,
            stamina: killer.stamina, flashlight: killer.flashlight
          });
        } else {
          sendWs({
            type: "state_update", x: player.x, y: player.y, z: player.z,
            rotY: player.rotY, walkPhase: player.walkPhase, crouching: player.crouching,
            stamina: player.stamina, flashlight: player.flashlight, repairActive: player.repairing,
            sk8Timer: player.sk8Timer
          });
        }
      }
    }

    // Camera Follow + Terror Audio + HUD Bars
    var focusEnt = null;
    if (mySpectating) {
      var aliveList = [];
      for (var al = 0; al < survivorBots.length; al++) {
        if (survivorBots[al].alive && !survivorBots[al].escaped) aliveList.push(survivorBots[al]);
      }
      if (aliveList.length > 0) focusEnt = aliveList[spectatorIndex % aliveList.length];
      else focusEnt = killer;
      document.getElementById("spec-banner").style.display = "flex";
      document.getElementById("spec-text").textContent = "SPECTATING: " + (focusEnt.name || "SURVIVOR");
    } else {
      document.getElementById("spec-banner").style.display = "none";
      focusEnt = playAs === "killer" ? killer : player;
    }

    var camDist = playAs === "killer" && !mySpectating ? 6.6 : 5.4;
    var camTargetY = focusEnt.y + (focusEnt === killer ? 2.1 : (focusEnt.crouching ? 1.0 : 1.65));
    var dCamX = focusEnt.x - Math.sin(camYaw) * Math.cos(camPitch) * camDist;
    var dCamZ = focusEnt.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
    var dCamY = camTargetY + Math.sin(camPitch) * camDist;
    var cCol = resolveCircleCollisions(dCamX, dCamZ, 0.32, Math.max(focusEnt.y + 0.5, dCamY));
    camPos[0] = cCol.x; camPos[2] = cCol.z;
    camPos[1] = Math.max(getFloorY(cCol.x, cCol.z, dCamY) + 0.45, dCamY);

    // Smoothly tick local display cooldowns/flashes between server snapshots
    if (killer.activeMoveFlash > 0) killer.activeMoveFlash = Math.max(0, killer.activeMoveFlash - dt);
    if (killer.skillTimer > 0) killer.skillTimer = Math.max(0, killer.skillTimer - dt);
    if (killer.skill2Timer > 0) killer.skill2Timer = Math.max(0, killer.skill2Timer - dt);
    if (killer.skill3Timer > 0) killer.skill3Timer = Math.max(0, killer.skill3Timer - dt);
    if (killer.attackCd > 0) killer.attackCd = Math.max(0, killer.attackCd - dt);
    if (playAs === "survivor") {
      if (player.skillCd > 0) player.skillCd = Math.max(0, player.skillCd - dt);
      if (player.skill2Cd > 0) player.skill2Cd = Math.max(0, player.skill2Cd - dt);
      if (player.helplessTimer > 0) player.helplessTimer = Math.max(0, player.helplessTimer - dt);
      if (player.warpTimer > 0) player.warpTimer = Math.max(0, player.warpTimer - dt);
    }

    var distToKiller = Math.hypot(focusEnt.x - killer.x, focusEnt.z - killer.z);
    if (playAs !== "killer") {
      SFX.stepTerror(dt, distToKiller, killer.sprinting, killer.sprinting);
      chaseRatio = Math.max(0, Math.min(1, 1 - distToKiller / 26));
      document.getElementById("vignette").style.opacity = (chaseRatio * 0.85).toFixed(2);
      document.getElementById("chase-card").className = "chase-card" + (chaseRatio > 0.35 ? " active" : "");
      document.getElementById("chase-state").textContent = chaseRatio > 0.35 ? "IN CHASE" : "PROXIMITY";
      document.getElementById("chase-timer").textContent = distToKiller.toFixed(0) + "m";
      document.getElementById("chase-sub").textContent = chaseRatio > 0.35 ? "KILLER NEARBY!" : "TERROR RADIUS";
      document.getElementById("chase-fill").style.width = Math.round(chaseRatio * 100) + "%";
    } else {
      document.getElementById("vignette").style.opacity = "0";
      document.getElementById("chase-card").className = "chase-card" + (killer.stunTimer > 0 ? " leaving" : "");
      document.getElementById("chase-state").textContent = killer.stunTimer > 0 ? "STUNNED!" : (killer.stunImmunityTimer > 0 ? "STUN IMMUNE" : "HUNTING");
      document.getElementById("chase-timer").textContent = killer.stunTimer > 0 ? killer.stunTimer.toFixed(1) + "s" : (killer.stunImmunityTimer > 0 ? killer.stunImmunityTimer.toFixed(1) + "s" : "READY");
      var aliveS = 0;
      for (var alK = 0; alK < survivorBots.length; alK++) if (survivorBots[alK].alive && !survivorBots[alK].escaped) aliveS++;
      document.getElementById("chase-sub").textContent = killer.stunTimer > 0 ? "RECOVERING..." : (aliveS + " SURVIVORS ACTIVE");
      document.getElementById("chase-fill").style.width = killer.stunTimer > 0 ? Math.min(100, Math.round((killer.stunTimer / 3.0) * 100)) + "%" : (killer.stunImmunityTimer > 0 ? Math.round((killer.stunImmunityTimer / 3.0) * 100) + "%" : "0%");
    }

    if (!mySpectating) {
      var hpV = playAs === "killer" ? 100 : Math.max(0, player.hp);
      var maxHpV = playAs === "killer" ? 100 : (player.maxHp || 100);
      var stV = playAs === "killer" ? killer.stamina : player.stamina;
      document.getElementById("hp-num").textContent = playAs === "killer" ? "BOSS" : String(Math.ceil(hpV));
      document.getElementById("hp-bar").style.width = (playAs === "killer" ? 100 : (hpV / maxHpV * 100)) + "%";
      document.getElementById("stam-num").textContent = String(Math.round(stV));
      document.getElementById("stam-bar").style.width = stV + "%";
      var stanceEl = document.getElementById("hud-stance");
      var passEl = document.getElementById("hud-passive");
      if (playAs === "killer") {
        stanceEl.textContent = killer.stunTimer > 0
          ? ("STUNNED " + killer.stunTimer.toFixed(1) + "s")
          : (killer.voidRushActive ? "VOID RUSH"
          : (killer.pursuitCharging ? "CHARGING PURSUIT"
          : (killer.ascensionTimer > 0 ? "ASCENSION"
          : (killer.bloodHuntTimer > 0 ? "BLOOD HUNT"
          : (killer.rageTimer > 0 ? "RAGING PACE"
          : (killer.slowTimer > 0 ? ("SLOWED " + killer.slowTimer.toFixed(1) + "s")
          : (killer.sprinting ? "SPRINTING" : activeKillerDef.name)))))));
        stanceEl.style.color = killer.stunTimer > 0 ? "#fde047" : ((killer.rageTimer > 0 || killer.bloodHuntTimer > 0) ? "#ff3b5c" : (killer.voidRushActive ? "#c084fc" : "#a1a1aa"));
        var kFlag = [];
        if (activeKillerDef.id === "guest666") kFlag.push("BLOOD " + Math.round(killer.bloodMeter || 0) + "%");
        if (killer.unstoppableTimer > 0) kFlag.push("UNSTOPPABLE " + killer.unstoppableTimer.toFixed(1) + "s");
        if (killer.stunImmunityTimer > 0) kFlag.push("IMMUNE " + killer.stunImmunityTimer.toFixed(1) + "s");
        if (killer.speedBoostTimer > 0) kFlag.push("HASTE " + killer.speedBoostTimer.toFixed(1) + "s");
        passEl.textContent = kFlag.join(" · ");
      } else {
        var rInfo = SURVIVOR_MAP[role];
        stanceEl.textContent = player.entangleStunTimer > 0
          ? ("ENTANGLED " + player.entangleStunTimer.toFixed(1) + "s")
          : (player.helplessTimer > 0 ? ("HELPLESS " + player.helplessTimer.toFixed(1) + "s")
          : (player.bleedTimer > 0 ? ("BLEEDING " + player.bleedTimer.toFixed(1) + "s")
          : (player.burnTimer > 0 ? ("BURNING " + player.burnTimer.toFixed(1) + "s")
          : (player.slateskinTimer > 0 ? ("SLATESKIN " + player.slateskinTimer.toFixed(1) + "s")
          : (player.crouching ? "CROUCH · STEALTH"
          : (player.sk8Timer > 0 ? ("SK8 BOOST " + player.sk8Timer.toFixed(1) + "s")
          : (!player.onGround ? "AIRBORNE" : ("ROLE: " + ((rInfo && rInfo.name) || role).toUpperCase()))))))));
        stanceEl.style.color = player.entangleStunTimer > 0 ? "#4ade80" : ((player.helplessTimer > 0 || player.bleedTimer > 0) ? "#f87171" : (player.burnTimer > 0 ? "#fb923c" : (player.crouching ? "#7dd3fc" : (player.sk8Timer > 0 ? "#f472b6" : "#a1a1aa"))));
        if (player.warpTimer > 0) passEl.textContent = "c00lgui WARPING " + player.warpTimer.toFixed(1) + "s";
        else if (role === "chance") passEl.textContent = "CHARGES: " + player.chanceCharges + " · WEAK: " + player.weaknessStacks;
        else if (role === "twotime") passEl.textContent = player.secondLifeUsed ? "2ND LIFE USED" : ("OBLATION: " + player.oblation + "%");
        else if (player.shieldTimer > 0) passEl.textContent = "SHIELDED " + Math.ceil(player.shieldTimer) + "s";
        else if (player.stealthTimer > 0 || player.invisTimer > 0) passEl.textContent = "STEALTHED";
        else passEl.textContent = "";
      }
    }

    syncHudAbilities();
    updateVoidGaugeUI();
  }

  var projMat = mat4Identity();
  var viewMat = mat4Identity();
  var worldMat = mat4Identity();

  function render() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.floor(canvas.clientWidth * dpr), h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }

    gl.viewport(0, 0, canvas.width, canvas.height);
    var fg = activeMapDef.fog;
    gl.clearColor(fg[0], fg[1], fg[2], 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    mat4Perspective(projMat, 1.05, canvas.width / Math.max(1, canvas.height), 0.2, 240.0);
    if (state === "LOBBY") {
      var mAng = clock * 0.20;
      camPos[0] = Math.sin(mAng) * 32; camPos[1] = 13; camPos[2] = Math.cos(mAng) * 32;
      mat4LookAt(viewMat, camPos[0], camPos[1], camPos[2], 0, 1.5, 0);
    } else if (mySpectating) {
      var aliveList = [];
      for (var al = 0; al < survivorBots.length; al++) if (survivorBots[al].alive && !survivorBots[al].escaped) aliveList.push(survivorBots[al]);
      var tgt = aliveList.length > 0 ? aliveList[spectatorIndex % aliveList.length] : killer;
      mat4LookAt(viewMat, camPos[0], camPos[1], camPos[2], tgt.x, tgt.y + 1.5, tgt.z);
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
    gl.uniform1f(uFlashOn, (state === "PLAYING" && !mySpectating && flashOrigin.flashlight) ? 1.0 : 0.0);

    var pulse = 0.8 + 0.35 * Math.sin(clock * (killer.sprinting ? 14 : 6));
    var ka = activeKillerDef.aura, fp = activeMapDef.firePos, fc = activeMapDef.fireCol, lc = activeMapDef.lampCol;
    var sl0 = streetLamps[0] || { x: 0, y: 4, z: 0 }, sl1 = streetLamps[1] || sl0, sl3 = streetLamps[3] || sl0;
    var lPos = [
      [killer.x, killer.y + 2.0, killer.z],
      [sl0.x, sl0.y, sl0.z], [sl1.x, sl1.y, sl1.z], [fp[0], fp[1], fp[2]], [sl3.x, sl3.y, sl3.z],
      [generators[0].x, 2.6, generators[0].z], [generators[1].x, 2.6, generators[1].z], [generators[4].x, 2.6, generators[4].z]
    ];
    var fireFlicker = 0.9 + 0.25 * Math.sin(clock * 11);
    var lCol = [
      [ka[0] * pulse, ka[1] * pulse, ka[2] * pulse], lc, lc, [fc[0] * fireFlicker, fc[1] * fireFlicker, fc[2] * fireFlicker], lc,
      generators[0].done ? [0.2, 1.5, 0.5] : [1.1, 0.25, 0.2],
      generators[1].done ? [0.2, 1.5, 0.5] : [1.1, 0.25, 0.2],
      generators[4].done ? [0.2, 1.5, 0.5] : [1.1, 0.25, 0.2]
    ];
    for (var i = 0; i < 8; i++) {
      gl.uniform3f(uLightPosLocs[i], lPos[i][0], lPos[i][1], lPos[i][2]);
      gl.uniform3f(uLightColLocs[i], lCol[i][0], lCol[i][1], lCol[i][2]);
    }

    drawMesh(staticMesh, worldMat, 1, 1, 1, 0, true);
    var mn = activeMapDef.moon;
    mat4Model(tmpMat, -46, 62, -96, 0, 0, 10.5, 10.5, 10.5);
    drawMesh(unitSphere, tmpMat, mn[0], mn[1], mn[2], 0.9);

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
      mat4Model(tmpMat, gn.x, 2.85, gn.z, clock * 1.5, 0, 0.44, 0.44, 0.44);
      if (gn.done) drawMesh(unitBox, tmpMat, 0.2, 1.0, 0.45, 0.9);
      else drawMesh(unitBox, tmpMat, 1.0, 0.18, 0.18, 0.4 + 0.3 * Math.sin(clock * 6));
    }

    for (var ei = 0; ei < exitGates.length; ei++) {
      var eg = exitGates[ei];
      mat4Model(tmpMat, eg.x, 2.2, eg.z, 0, 0, 6.6, 4.2, 0.25);
      if (gatesUnlocked) drawMesh(unitBox, tmpMat, 0.15, 0.95, 0.45, 0.65, true);
      else drawMesh(unitBox, tmpMat, 0.85, 0.12, 0.12, 0.25, true);
    }

    for (var bwi = 0; bwi < builderWalls.length; bwi++) {
      var bwall = builderWalls[bwi], damaged = bwall.hp <= 1, wy = bwall.y || 0;
      mat4Model(tmpMat, bwall.x, wy + bwall.h * 0.5, bwall.z, 0, 0, bwall.w, bwall.h, bwall.d);
      drawMesh(unitBox, tmpMat, damaged ? 0.46 : 0.76, damaged ? 0.22 : 0.48, damaged ? 0.12 : 0.14, 0.1, true);
    }
    for (var bti = 0; bti < builderTurrets.length; bti++) {
      var tur = builderTurrets[bti], ty = tur.y || 0;
      mat4Model(tmpMat, tur.x, ty + 0.35, tur.z, 0, 0, 0.70, 0.70, 0.70);
      drawMesh(unitCyl, tmpMat, 0.22, 0.24, 0.30, 0);
      mat4Model(tmpMat, tur.x, ty + 0.70, tur.z, tur.rotY, 0, 0.76, 0.76, 0.76);
      drawMesh(unitDome, tmpMat, 0.88, 0.56, 0.16, 0.2);
    }
    for (var tri = 0; tri < traps.length; tri++) {
      var trp = traps[tri], tryY = trp.y || 0;
      if (trp.kind === "wire") {
        mat4Model(tmpMat, trp.x, tryY + 0.18, trp.z, trp.rotY, 0, 3.8, 0.08, 0.12);
        drawMesh(unitBox, tmpMat, 1.0, 0.28, 0.85, 0.82);
      } else {
        mat4Model(tmpMat, trp.x, tryY + 0.22, trp.z, clock * 2.2, 0, 0.56, 0.38, 0.56);
        drawMesh(unitBox, tmpMat, 0.68, 0.22, 1.0, 0.65);
      }
    }
    for (var smi = 0; smi < smokeClouds.length; smi++) {
      var smc = smokeClouds[smi];
      mat4Model(tmpMat, smc.x, smc.y, smc.z, clock * 0.6, 0, 2.8, 2.4, 2.8);
      drawMesh(unitBox, tmpMat, 0.42, 0.18, 0.46, 0.28);
    }
    for (var pzi = 0; pzi < pizzas.length; pzi++) {
      var pzd = pizzas[pzi];
      mat4Model(tmpMat, pzd.x, (pzd.y || 0) + 0.18, pzd.z, clock * 1.4, 0, 0.72, 0.14, 0.72);
      drawMesh(unitBox, tmpMat, 0.96, 0.78, 0.24, 0.38);
    }
    for (var hzd = 0; hzd < killerHazards.length; hzd++) {
      var hzO = killerHazards[hzd], hzy = hzO.y || 0;
      if (hzO.kind === "spike") {
        mat4Model(tmpMat, hzO.x, hzy + 1.55, hzO.z, 0.3, 0, 1.35, 3.2, 1.35);
        drawMesh(unitCone, tmpMat, 0.10, 0.06, 0.08, 0.18);
      } else if (hzO.kind === "footprint") {
        mat4Model(tmpMat, hzO.x, hzy + 0.08, hzO.z, clock * 0.4, 0, hzO.r * 1.8, 0.08, hzO.r * 1.8);
        drawMesh(unitOct, tmpMat, 0.95, 0.18, 0.12, 0.55);
      } else if (hzO.kind === "cataclysm") {
        mat4Model(tmpMat, hzO.x, hzy + 0.06, hzO.z, clock * 0.3, 0, hzO.r * 1.85, 0.08, hzO.r * 1.85);
        drawMesh(unitCyl, tmpMat, 0.68, 0.06, 0.16, 0.62);
      } else if (hzO.kind === "bloodorb") {
        mat4Model(tmpMat, hzO.x, hzy + 0.65, hzO.z, clock * 2.5, 0, 0.52, 0.52, 0.52);
        drawMesh(unitSphere, tmpMat, 1.0, 0.12, 0.16, 0.88);
      }
    }
    for (var mnd = 0; mnd < killerMinions.length; mnd++) {
      var mnD = killerMinions[mnd], mCol = mnD.kind === "pizzaClone" ? [0.95, 0.16, 0.14] : [0.22, 0.78, 0.34];
      drawSurvivor(mnD.x, mnD.y, mnD.z, mnD.rotY, mnD.walkPhase, "noob", false, false, false, false, false, false, false);
      mat4Model(tmpMat, mnD.x, mnD.y + 1.9, mnD.z, mnD.rotY, 0, 0.5, 0.5, 0.5);
      drawMesh(unitBox, tmpMat, mCol[0], mCol[1], mCol[2], 0.6);
    }
    for (var sai = 0; sai < slashArcs.length; sai++) {
      var arc = slashArcs[sai], sScale = arc.scale * (1.2 - (arc.life / arc.maxLife) * 0.35);
      mat4ModelSlant(tmpMat, arc.x, arc.y, arc.z, arc.rotY, arc.roll, 2.6 * sScale, 0.14, 0.45);
      drawMesh(unitBox, tmpMat, arc.color[0], arc.color[1], arc.color[2], 0.95);
    }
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
        mat4ModelSlant(tmpMat, pj.x - bRgtX * 0.48, bBobY + 0.08 + bFlap * 0.18, pj.z - bRgtZ * 0.48, pj.rotY, -0.25 + bFlap, 0.78, 0.04, 0.36);
        drawMesh(unitBox, tmpMat, 0.72, 0.06, 0.20, 0.75);
        mat4ModelSlant(tmpMat, pj.x + bRgtX * 0.48, bBobY + 0.08 + bFlap * 0.18, pj.z + bRgtZ * 0.48, pj.rotY, 0.25 - bFlap, 0.78, 0.04, 0.36);
        drawMesh(unitBox, tmpMat, 0.72, 0.06, 0.20, 0.75);
      } else if (pj.kind === "nova") {
        mat4Model(tmpMat, pj.x, pj.y, pj.z, clock * 7, clock * 5, 0.88, 0.88, 0.88);
        drawMesh(unitOct, tmpMat, pj.color[0], pj.color[1], pj.color[2], 0.98);
      } else {
        mat4Model(tmpMat, pj.x, pj.y, pj.z, clock * 6, clock * 4, 0.60, 0.60, 0.60);
        drawMesh(unitBox, tmpMat, pj.color[0], pj.color[1], pj.color[2], 0.95);
      }
    }
    for (var sbiD = 0; sbiD < survivorBolts.length; sbiD++) {
      var sbD = survivorBolts[sbiD];
      mat4Model(tmpMat, sbD.x, sbD.y, sbD.z, clock * 8, 0, 0.34, 0.34, 0.62);
      drawMesh(unitBox, tmpMat, sbD.color[0], sbD.color[1], sbD.color[2], 0.95);
    }
    for (var p3 = 0; p3 < particles3d.length; p3++) {
      var pt = particles3d[p3];
      mat4Model(tmpMat, pt.x, pt.y, pt.z, 0, 0, pt.size, pt.size, pt.size);
      drawMesh(unitBox, tmpMat, pt.color[0], pt.color[1], pt.color[2], 0.75);
    }

    if (state !== "LOBBY") {
      if (playAs === "survivor" && !mySpectating) {
        var flashHit = player.invuln > 0 && Math.floor(clock * 14) % 2 === 0;
        if (!flashHit) {
          drawSurvivor(player.x, player.y, player.z, player.rotY, player.walkPhase, role, player.slateskinTimer > 0, player.crouching, player.stealthTimer > 0, player.shieldTimer > 0, player.sk8Timer > 0, player.entangleStunTimer > 0, false);
        }
      }
      for (var brDraw = 0; brDraw < survivorBots.length; brDraw++) {
        var bDr = survivorBots[brDraw];
        if (!bDr.alive || bDr.escaped || (playAs === "killer" && bDr.invisTimer > 0)) continue;
        drawSurvivor(bDr.x, bDr.y, bDr.z, bDr.rotY, bDr.walkPhase, bDr.role, bDr.slateskinTimer > 0, bDr.crouching, bDr.stealthTimer > 0, bDr.shieldTimer > 0, bDr.sk8Timer > 0, bDr.entangleStunTimer > 0, false);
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
    updateNameplates();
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

  // ---- Input & Lobby UI Events ----
  window.addEventListener("keydown", function(e) {
    var tag = document.activeElement && document.activeElement.tagName;
    if (tag === "INPUT" || tag === "SELECT") return;
    var k = e.key.toLowerCase();
    if (k === "arrowup" || k === "arrowdown" || k === "arrowleft" || k === "arrowright" || k === " ") e.preventDefault();
    keys[k] = true;
    if (e.repeat) return;
    if (k === " ") triggerJump();
    if (k === "e") {
      if (mySpectating) spectatorIndex++;
      else if (playAs === "killer" && state === "PLAYING") triggerAction("melee");
    }
    if (k === "f") triggerAction("skill1");
    if (k === "g") triggerAction("skill2");
    if (k === "t" && playAs === "killer") triggerAction("skill3");
    if (k === "l" && state === "PLAYING") {
      var ent = playAs === "killer" ? killer : player;
      ent.flashlight = !ent.flashlight;
      document.getElementById("btn-flashlight").textContent = "[L] LIGHT: " + (ent.flashlight ? "ON" : "OFF");
    }
    if (k === "v" && state === "PLAYING") togglePointerLock();
    if (k === "m") SFX.toggleMute();
  }, { passive: false });

  window.addEventListener("keyup", function(e) {
    var uk = e.key.toLowerCase();
    keys[uk] = false;
    if (uk === "g") releaseHold();
  });
  window.addEventListener("pointerup", releaseHold);
  window.addEventListener("pointercancel", releaseHold);
  window.addEventListener("blur", function() { dragging = false; keys = {}; releaseHold(); });

  function togglePointerLock() {
    if (pointerLocked) { if (document.exitPointerLock) { try { document.exitPointerLock(); } catch (err) {} } }
    else if (canvas.requestPointerLock) { try { canvas.requestPointerLock(); } catch (err) {} }
  }

  var downX = 0, downY = 0, downBtn = -1;
  canvas.addEventListener("mousedown", function(e) {
    if (e.button !== 0 && e.button !== 2) return;
    canvas.focus(); SFX.unlock();
    downX = e.clientX; downY = e.clientY; downBtn = e.button;
    if (pointerLocked && e.button === 0 && playAs === "killer" && state === "PLAYING") triggerAction("melee");
    else if (!pointerLocked) { dragging = true; lastMouseX = e.clientX; lastMouseY = e.clientY; }
  });
  window.addEventListener("mouseup", function(e) {
    if (dragging && downBtn === 0 && playAs === "killer" && state === "PLAYING") {
      if (Math.hypot((e.clientX || 0) - downX, (e.clientY || 0) - downY) < 6) triggerAction("melee");
    }
    dragging = false; downBtn = -1;
  });
  document.addEventListener("pointerlockchange", function() {
    pointerLocked = (document.pointerLockElement === canvas);
    dragging = false; lockGraceEvents = pointerLocked ? 2 : 0;
    document.getElementById("btn-cam-mode").textContent = pointerLocked ? "CAM: LOCKED [V]" : "CAM: DRAG [V]";
  });
  window.addEventListener("mousemove", function(e) {
    if (state !== "PLAYING" && state !== "ENDED") return;
    if (pointerLocked) {
      if (lockGraceEvents > 0) { lockGraceEvents--; return; }
      targetYaw += Math.max(-45, Math.min(45, e.movementX || 0)) * 0.0038;
      targetPitch = Math.max(0.12, Math.min(0.95, targetPitch + Math.max(-45, Math.min(45, e.movementY || 0)) * 0.0032));
    } else if (dragging) {
      var dx = e.clientX - lastMouseX, dy = e.clientY - lastMouseY;
      lastMouseX = e.clientX; lastMouseY = e.clientY;
      targetYaw += Math.max(-60, Math.min(60, dx)) * 0.0062;
      targetPitch = Math.max(0.12, Math.min(0.95, targetPitch + Math.max(-60, Math.min(60, dy)) * 0.005));
    }
  });

  function renderRolePage() {
    var grid = document.getElementById("role-grid");
    var slice = SURVIVOR_DEFS.slice(rolePage * 4, rolePage * 4 + 4);
    grid.innerHTML = "";
    for (var i = 0; i < slice.length; i++) {
      var s = slice[i];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card" + (role === s.id ? " selected" : "");
      btn.innerHTML = "<div class='pick-name'>" + s.name + "</div><div class='pick-desc'>" + s.desc + "</div>";
      btn.addEventListener("click", (function(sid) {
        return function() {
          role = sid; safeSet("forsaken_mp_srole", sid); renderRolePage();
          sendWs({ type: "lobby_update", survivorRole: sid });
        };
      })(s.id));
      grid.appendChild(btn);
    }
    document.getElementById("role-page").textContent = (rolePage + 1) + " / " + rolePagesTotal;
  }

  function renderKillerPage() {
    var grid = document.getElementById("killer-grid");
    var slice = KILLER_ORDER.slice(killerPage * 4, killerPage * 4 + 4);
    grid.innerHTML = "";
    for (var i = 0; i < slice.length; i++) {
      var kid = slice[i], kd = KILLERS[kid];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "pick-card" + (pickedKiller === kid ? " k-selected" : "");
      btn.innerHTML = "<div class='pick-name' style='color:#fca5a5;'>" + (kid === "random" ? "Random Killer" : kd.name) + "</div><div class='pick-desc'>" + (kid === "random" ? "Any of the 7 Killers." : kd.desc) + "</div>";
      btn.addEventListener("click", (function(id) {
        return function() {
          pickedKiller = id; safeSet("forsaken_mp_krole", id); renderKillerPage();
          sendWs({ type: "lobby_update", killerRole: id });
        };
      })(kid));
      grid.appendChild(btn);
    }
    document.getElementById("killer-page").textContent = (killerPage + 1) + " / " + killerPagesTotal;
  }

  document.getElementById("role-prev").addEventListener("click", function() { rolePage = (rolePage - 1 + rolePagesTotal) % rolePagesTotal; renderRolePage(); });
  document.getElementById("role-next").addEventListener("click", function() { rolePage = (rolePage + 1) % rolePagesTotal; renderRolePage(); });
  document.getElementById("killer-prev").addEventListener("click", function() { killerPage = (killerPage - 1 + killerPagesTotal) % killerPagesTotal; renderKillerPage(); });
  document.getElementById("killer-next").addEventListener("click", function() { killerPage = (killerPage + 1) % killerPagesTotal; renderKillerPage(); });
  renderRolePage(); renderKillerPage();

  var savedNick = safeGet("forsaken_mp_nick") || "";
  document.getElementById("input-nick").value = savedNick;

  document.getElementById("mode-btn-firebase").addEventListener("click", function() { selectServerMode("firebase"); });
  document.getElementById("mode-btn-p2p").addEventListener("click", function() { selectServerMode("p2p"); });
  document.getElementById("mode-btn-custom").addEventListener("click", function() { selectServerMode("custom"); });

  document.getElementById("btn-apply-server").addEventListener("click", function() {
    selectServerMode("custom");
    connectWs(document.getElementById("input-server-url").value, true);
  });

  document.getElementById("btn-room-visibility").addEventListener("click", function() {
    createPublicRoom = !createPublicRoom;
    this.textContent = createPublicRoom ? "LOBBY: PUBLIC" : "LOBBY: CODE ONLY";
    this.className = createPublicRoom ? "vis-btn" : "vis-btn private";
  });

  document.getElementById("btn-refresh-rooms").addEventListener("click", function() {
    refreshPublicRooms();
  });

  function armEntryTimeout() {
    if (entryTimeoutTimer) clearTimeout(entryTimeoutTimer);
    entryTimeoutTimer = setTimeout(function() {
      entryTimeoutTimer = null;
      resetEntryButtons();
      setError("Request timed out. Try again or switch Server Mode above.");
    }, 11500);
  }

  function submitCreateRoom() {
    SFX.unlock();
    setError("");
    var nick = document.getElementById("input-nick").value.trim() || "Player";
    safeSet("forsaken_mp_nick", nick);
    var cb = document.getElementById("btn-create-room");
    cb.disabled = true;
    cb.textContent = "CREATING...";
    armEntryTimeout();
    sendWs({
      type: "create_room",
      nickname: nick,
      survivorRole: role,
      killerRole: pickedKiller,
      isPublic: createPublicRoom
    });
  }

  function submitJoinRoom(overrideCode) {
    SFX.unlock();
    setError("");
    var nick = document.getElementById("input-nick").value.trim() || "Player";
    var codeEl = document.getElementById("input-room-code");
    var raw = typeof overrideCode === "string" ? overrideCode : codeEl.value;
    var code = String(raw || "").trim().toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
    codeEl.value = code;
    safeSet("forsaken_mp_nick", nick);
    if (code.length < 4) { setError("Enter a 4-letter room code."); return; }
    var jb = document.getElementById("btn-join-room");
    jb.disabled = true;
    jb.textContent = "JOINING...";
    armEntryTimeout();
    sendWs({ type: "join_room", code: code, nickname: nick, token: myToken, survivorRole: role, killerRole: pickedKiller });
  }

  document.getElementById("btn-create-room").addEventListener("click", submitCreateRoom);
  document.getElementById("btn-join-room").addEventListener("click", function() { submitJoinRoom(); });
  document.getElementById("input-nick").addEventListener("keydown", function(e) {
    if (e.key === "Enter") { e.preventDefault(); submitCreateRoom(); }
  });
  document.getElementById("input-room-code").addEventListener("input", function() {
    this.value = this.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  });
  document.getElementById("input-room-code").addEventListener("keydown", function(e) {
    if (e.key === "Enter") { e.preventDefault(); submitJoinRoom(); }
  });
  document.getElementById("btn-copy-code").addEventListener("click", function() {
    if (roomState && navigator.clipboard) {
      navigator.clipboard.writeText(roomState.code).catch(function(){});
      this.textContent = "COPIED";
      var btn = this; setTimeout(function() { btn.textContent = "COPY CODE"; }, 1400);
    }
  });
  document.getElementById("btn-leave-room").addEventListener("click", function() {
    sendWs({ type: "leave_room" });
    roomState = null;
    resetEntryButtons();
    document.getElementById("lobby-room").style.display = "none";
    document.getElementById("lobby-entry").style.display = "flex";
    updateModeStatusLine();
    refreshPublicRooms();
  });
  document.getElementById("btn-ready").addEventListener("click", function() {
    if (!roomState) return;
    var me = null;
    for (var i = 0; i < roomState.players.length; i++) if (roomState.players[i].id === myPlayerId) me = roomState.players[i];
    sendWs({ type: "lobby_update", ready: !(me && me.ready) });
  });
  document.getElementById("btn-start-match").addEventListener("click", function() { SFX.unlock(); sendWs({ type: "start_match" }); });
  document.getElementById("sel-killer-mode").addEventListener("change", function() {
    sendWs({ type: "lobby_update", settings: { killerMode: this.value } });
  });
  document.getElementById("sel-assigned-killer").addEventListener("change", function() {
    sendWs({ type: "lobby_update", settings: { assignedKillerId: this.value } });
  });
  document.getElementById("btn-toggle-bots").addEventListener("click", function() {
    if (!roomState) return;
    sendWs({ type: "lobby_update", settings: { fillBots: !roomState.settings.fillBots } });
  });
  document.getElementById("sel-map").addEventListener("change", function() {
    var mid = this.value;
    if (mid !== "random") loadMap(mid);
    sendWs({ type: "lobby_update", settings: { mapId: mid } });
  });

  document.getElementById("btn-sound").addEventListener("click", function() { SFX.toggleMute(); canvas.focus(); });
  document.getElementById("btn-cam-mode").addEventListener("click", function() { togglePointerLock(); canvas.focus(); });
  document.getElementById("btn-spec-next").addEventListener("click", function() { spectatorIndex++; });
  document.getElementById("btn-back-lobby").addEventListener("click", function() {
    if (roomState && roomState.hostId === myPlayerId) {
      sendWs({ type: "return_lobby" });
    } else {
      document.getElementById("menu-overlay").classList.remove("hidden");
    }
  });
  document.getElementById("btn-jump").addEventListener("click", function() { triggerJump(); canvas.focus(); });
  document.getElementById("btn-crouch").addEventListener("click", function() {
    if (playAs === "killer") triggerAction("melee");
    else player.crouchToggle = !player.crouchToggle;
    canvas.focus();
  });
  document.getElementById("btn-ability").addEventListener("click", function() { triggerAction("skill1"); canvas.focus(); });
  var b2El = document.getElementById("btn-ability2");
  b2El.addEventListener("pointerdown", function(e) { e.preventDefault(); triggerAction("skill2"); canvas.focus(); });
  b2El.addEventListener("pointerup", releaseHold);
  b2El.addEventListener("pointercancel", releaseHold);
  document.getElementById("btn-ability3").addEventListener("click", function() { triggerAction("skill3"); canvas.focus(); });
  document.getElementById("killer-move-1").addEventListener("click", function() { if (playAs === "killer") triggerAction("skill1"); canvas.focus(); });
  var km2 = document.getElementById("killer-move-2");
  km2.addEventListener("pointerdown", function(e) { e.preventDefault(); if (playAs === "killer") triggerAction("skill2"); canvas.focus(); });
  km2.addEventListener("pointerup", releaseHold);
  km2.addEventListener("pointercancel", releaseHold);
  document.getElementById("killer-move-3").addEventListener("click", function() { if (playAs === "killer") triggerAction("skill3"); canvas.focus(); });
  document.getElementById("btn-flashlight").addEventListener("click", function() {
    var ent = playAs === "killer" ? killer : player;
    ent.flashlight = !ent.flashlight;
    this.textContent = "[L] LIGHT: " + (ent.flashlight ? "ON" : "OFF");
    canvas.focus();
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
  function bindTA(id, kn) {
    var el = document.getElementById(id);
    el.addEventListener("pointerdown", function(e) { e.preventDefault(); keys[kn] = true; });
    el.addEventListener("pointerup", function() { keys[kn] = false; });
    el.addEventListener("pointercancel", function() { keys[kn] = false; });
  }
  bindTA("t-sprint", "sprint_btn"); bindTA("t-repair", "repair_btn");
  document.getElementById("t-jump").addEventListener("pointerdown", function(e) { e.preventDefault(); triggerJump(); });
  document.getElementById("t-crouch").addEventListener("pointerdown", function(e) {
    e.preventDefault();
    if (playAs === "killer") triggerAction("melee");
    else player.crouchToggle = !player.crouchToggle;
  });
  document.getElementById("t-ability").addEventListener("pointerdown", function(e) { e.preventDefault(); triggerAction("skill1"); });
  var tab2 = document.getElementById("t-ability2");
  tab2.addEventListener("pointerdown", function(e) { e.preventDefault(); triggerAction("skill2"); });
  tab2.addEventListener("pointerup", releaseHold);
  tab2.addEventListener("pointercancel", releaseHold);
  document.getElementById("t-ability3").addEventListener("pointerdown", function(e) { e.preventDefault(); triggerAction("skill3"); });

  document.getElementById("input-server-url").value = httpBase || wsUrl;
  updateModeButtonsUI();
  if (serverMode === "custom") {
    connectWs(wsUrl);
  } else {
    activateBridgeMode(serverMode);
  }
  publicRoomsTimer = setInterval(function() {
    var entryEl = document.getElementById("lobby-entry");
    if (entryEl && entryEl.style.display !== "none" && !roomState) {
      refreshPublicRooms();
    }
  }, 12000);
  requestAnimationFrame(loop);
})();
</script>
</body>
</html>`;
}
