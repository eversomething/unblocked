import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, Link2, RotateCcw } from 'lucide-react';
import { buildForsaken3dSingleFileHtml } from './game/forsaken3dSingleFileHtml';
import { buildForsakenMultiplayerSingleFileHtml } from './game/forsakenMultiplayerSingleFileHtml';
import { attachMultiplayerBridge } from './game/mpBridge';
import { buildSkywardObbySingleFileHtml } from './game/skywardObbySingleFileHtml';

type ActiveGame = 'forsaken' | 'multiplayer' | 'obby';
type ActiveTab = 'play' | 'source' | 'guide';

const DEFAULT_PUBLISHED_ORIGIN =
  'https://ais-pre-nmfqtx7jgxkgfthjtkw5ky-818605962897.us-east1.run.app';

function toWsUrl(rawOrigin: string): string {
  const trimmed = rawOrigin.trim().replace(/\/+$/, '');
  if (!trimmed) return `${DEFAULT_PUBLISHED_ORIGIN.replace('https://', 'wss://')}/ws`;
  if (trimmed.startsWith('wss://') || trimmed.startsWith('ws://')) {
    return trimmed.endsWith('/ws') ? trimmed : `${trimmed}/ws`;
  }
  if (trimmed.startsWith('https://')) {
    const base = trimmed.replace('https://', 'wss://');
    return base.endsWith('/ws') ? base : `${base}/ws`;
  }
  if (trimmed.startsWith('http://')) {
    const base = trimmed.replace('http://', 'ws://');
    return base.endsWith('/ws') ? base : `${base}/ws`;
  }
  return `wss://${trimmed}/ws`;
}

function toHttpUrl(rawOrigin: string): string {
  const trimmed = rawOrigin.trim().replace(/\/+$/, '').replace(/\/ws$/i, '');
  if (!trimmed) return DEFAULT_PUBLISHED_ORIGIN;
  if (trimmed.startsWith('wss://')) return trimmed.replace('wss://', 'https://');
  if (trimmed.startsWith('ws://')) return trimmed.replace('ws://', 'http://');
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) return trimmed;
  return `https://${trimmed}`;
}

const GAME_META: Record<
  ActiveGame,
  {
    title: string;
    subtitle: string;
    filename: string;
    embedSize: string;
    controls: Array<{ label: string; keys: string }>;
  }
> = {
  forsaken: {
    title: 'Forsaken Woods 3D',
    subtitle:
      'Third-person 3D survival horror across 14 expanded maps with 11 Survivors and 7 Killers against smart AI.',
    filename: 'forsaken-woods-3d-google-sites.html',
    embedSize: '720px × 520px',
    controls: [
      { label: 'Move', keys: 'WASD / Arrows' },
      { label: 'Jump / Crouch', keys: 'Space / C' },
      { label: '3D Camera', keys: 'Drag or [V]' },
      { label: 'Sprint', keys: 'Shift' },
      { label: 'Repair / Skills', keys: 'Hold E / F, G, T' },
      { label: 'Flashlight / Mute', keys: 'L / M' },
    ],
  },
  multiplayer: {
    title: 'Forsaken Multiplayer',
    subtitle:
      'Cross-Chromebook multiplayer with Open Lobbies & 4-letter codes (Firebase Cloud, Browser P2P, or Custom Server). Zero login needed inside Google Sites & GitHub Pages.',
    filename: 'forsaken-multiplayer-google-sites.html',
    embedSize: '820px × 560px',
    controls: [
      { label: 'Move', keys: 'WASD / Arrows' },
      { label: 'Jump / Crouch', keys: 'Space / C' },
      { label: 'Killer Slash', keys: 'E or Click' },
      { label: 'Repair / Spec Cam', keys: 'Hold E / E' },
      { label: 'Skills', keys: 'F / G / T' },
      { label: 'Camera / Light', keys: 'Drag or [V] / L' },
    ],
  },
  obby: {
    title: 'Skyward Obby',
    subtitle:
      'Roblox-inspired tower obstacle course. Climb 6 randomized stages to the summit portal, or outrun rising molten lava in Endless Ascent.',
    filename: 'skyward-obby-google-sites.html',
    embedSize: '520px × 700px',
    controls: [
      { label: 'Move', keys: 'A / D or Arrows' },
      { label: 'Jump', keys: 'Space / W / Up' },
      { label: 'Quick Reset', keys: 'R' },
      { label: 'Mute Sound', keys: 'M' },
    ],
  },
};

export default function App() {
  const isEmbedMode = useMemo(() => {
    try {
      return new URLSearchParams(window.location.search).get('mode') === 'multiplayer';
    } catch {
      return false;
    }
  }, []);

  const isStaticHost = useMemo(() => {
    try {
      const host = window.location?.hostname || '';
      return host.endsWith('.github.io') || host === 'github.io';
    } catch {
      return false;
    }
  }, []);

  const previewOrigin = useMemo(() => {
    try {
      const host = window.location?.hostname || '';
      if (
        window.location?.origin &&
        window.location.origin !== 'null' &&
        !host.endsWith('.github.io') &&
        host !== 'github.io'
      ) {
        return window.location.origin;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PUBLISHED_ORIGIN;
  }, []);

  const initialServerOrigin = useMemo(() => {
    try {
      const host = window.location.hostname;
      if (
        host &&
        host !== 'localhost' &&
        host !== '127.0.0.1' &&
        !host.startsWith('ais-dev-') &&
        !host.endsWith('.github.io') &&
        host !== 'github.io'
      ) {
        return window.location.origin;
      }
    } catch {
      // ignore
    }
    return DEFAULT_PUBLISHED_ORIGIN;
  }, []);

  const [serverOrigin, setServerOrigin] = useState(initialServerOrigin);
  const [activeGame, setActiveGame] = useState<ActiveGame>('forsaken');
  const [activeTab, setActiveTab] = useState<ActiveTab>('play');
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const codeRef = useRef<HTMLPreElement | null>(null);
  const mpIframeRef = useRef<HTMLIFrameElement | null>(null);

  useEffect(() => {
    return attachMultiplayerBridge(() => mpIframeRef.current?.contentWindow);
  }, []);

  const forsakenHtml = useMemo(() => buildForsaken3dSingleFileHtml(), []);
  const multiplayerHtml = useMemo(
    () =>
      buildForsakenMultiplayerSingleFileHtml({
        defaultServerUrl: isStaticHost ? '' : toWsUrl(serverOrigin),
        defaultServerMode: 'firebase',
        includeStandaloneHost: true,
      }),
    [serverOrigin, isStaticHost]
  );
  const previewMultiplayerHtml = useMemo(
    () =>
      buildForsakenMultiplayerSingleFileHtml({
        defaultServerUrl: isStaticHost ? '' : toWsUrl(previewOrigin),
        preferP2P: isStaticHost,
        defaultServerMode: isStaticHost ? 'firebase' : undefined,
        includeStandaloneHost: false,
      }),
    [previewOrigin, isStaticHost]
  );
  const obbyHtml = useMemo(() => buildSkywardObbySingleFileHtml(), []);

  const singleFileHtml =
    activeGame === 'forsaken'
      ? forsakenHtml
      : activeGame === 'multiplayer'
        ? multiplayerHtml
        : obbyHtml;
  const previewFrameHtml =
    activeGame === 'multiplayer' ? previewMultiplayerHtml : singleFileHtml;
  const meta = GAME_META[activeGame];

  const multiplayerEmbedUrl = useMemo(() => {
    try {
      const host = window.location?.hostname || '';
      if (host.endsWith('.github.io') || host === 'github.io') {
        const cleanPath = window.location.pathname
          .replace(/\/index\.html$/i, '')
          .replace(/\/+$/, '');
        return `${window.location.origin}${cleanPath}/?mode=multiplayer`;
      }
    } catch {
      // ignore
    }
    return `${toHttpUrl(serverOrigin)}/?mode=multiplayer`;
  }, [serverOrigin]);

  const lineCount = useMemo(() => singleFileHtml.split('\n').length, [singleFileHtml]);
  const sizeKb = useMemo(() => (new Blob([singleFileHtml]).size / 1024).toFixed(1), [singleFileHtml]);

  const notifyBridgeReady = () => {
    mpIframeRef.current?.contentWindow?.postMessage(
      { channel: 'forsaken_mp_event', msg: { type: 'mp_bridge_ready', modes: ['firebase', 'p2p'] } },
      '*'
    );
  };

  if (isEmbedMode) {
    return (
      <div className="w-screen h-screen bg-[#050507] overflow-hidden">
        <iframe
          ref={mpIframeRef}
          onLoad={notifyBridgeReady}
          title="Forsaken Multiplayer 3D"
          srcDoc={previewMultiplayerHtml}
          className="w-full h-full border-0 bg-[#050507]"
          sandbox="allow-scripts allow-same-origin allow-pointer-lock"
        />
      </div>
    );
  }

  const handleSelectGame = (game: ActiveGame) => {
    setActiveGame(game);
    setActiveTab('play');
    setResetKey((k) => k + 1);
  };

  const handleCopyHtml = async () => {
    try {
      await navigator.clipboard.writeText(singleFileHtml);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      if (codeRef.current) {
        const range = document.createRange();
        range.selectNodeContents(codeRef.current);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
    }
  };

  const handleCopyMultiplayerUrl = async () => {
    try {
      await navigator.clipboard.writeText(multiplayerEmbedUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // ignore clipboard fallback
    }
  };

  const handleDownloadHtml = () => {
    const blob = new Blob([singleFileHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = meta.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSelectAllCode = () => {
    if (!codeRef.current) return;
    const range = document.createRange();
    range.selectNodeContents(codeRef.current);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
  };

  const handleRestartFrame = () => {
    setResetKey((k) => k + 1);
    setActiveTab('play');
  };

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#080B12] text-slate-100 overflow-hidden">
      {/* Three-Zone Top Bar */}
      <header className="flex items-center justify-between gap-6 px-6 py-3.5 border-b border-slate-800/80 bg-[#0C101A] shrink-0">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => setActiveTab('play')}
          className="text-lg font-bold tracking-tight text-amber-400 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-400 rounded"
        >
          WebQuest
        </button>

        {/* Zone 2: Concise Single-Line Navigation Links (5 items) */}
        <nav className="flex items-center gap-6 overflow-x-auto">
          <button
            type="button"
            onClick={() => handleSelectGame('forsaken')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'play' && activeGame === 'forsaken'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            Forsaken 3D
          </button>
          <button
            type="button"
            onClick={() => handleSelectGame('multiplayer')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'play' && activeGame === 'multiplayer'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            Forsaken Multiplayer
          </button>
          <button
            type="button"
            onClick={() => handleSelectGame('obby')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'play' && activeGame === 'obby'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            Skyward Obby
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('source')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'source'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            HTML Source
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              activeTab === 'guide'
                ? 'text-white border-amber-400'
                : 'text-slate-400 border-transparent hover:text-slate-100'
            }`}
          >
            Google Sites Guide
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={handleCopyHtml}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied HTML' : 'Copy Embed HTML'}</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 min-h-0 flex flex-col">
        {activeTab === 'play' && (
          <div className="flex-1 min-h-0 flex flex-col lg:flex-row items-stretch justify-center max-w-7xl w-full mx-auto px-4 py-4 gap-6">
            {/* Dominant Focal Anchor: Live Single-File Game Iframe */}
            <div className="flex-1 min-h-0 flex items-center justify-center bg-[#070B14] rounded-xl border border-slate-800/90 overflow-hidden shadow-2xl">
              <iframe
                ref={activeGame === 'multiplayer' ? mpIframeRef : undefined}
                onLoad={activeGame === 'multiplayer' ? notifyBridgeReady : undefined}
                key={`${activeGame}-${resetKey}`}
                title={`${meta.title} Single-File HTML5 Game`}
                srcDoc={previewFrameHtml}
                className="w-full h-full border-0 bg-[#070B14]"
                sandbox="allow-scripts allow-same-origin allow-pointer-lock"
              />
            </div>

            {/* Quiet Side Panel for Quick Controls & Embed Export */}
            <aside className="hidden lg:flex w-76 shrink-0 flex-col justify-between bg-[#0E131F] border border-slate-800/80 rounded-xl p-5 overflow-y-auto">
              <div className="space-y-5">
                <div>
                  <h1 className="text-xl font-semibold text-white tracking-tight text-balance">
                    {meta.title}
                  </h1>
                  <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
                    {meta.subtitle}
                  </p>
                </div>

                {activeGame === 'multiplayer' && (
                  <div className="border-t border-slate-800/80 pt-4 space-y-2.5">
                    <label
                      htmlFor="mp-server-origin"
                      className="block text-xs font-semibold text-slate-300"
                    >
                      Optional Custom Node Server URL
                    </label>
                    <input
                      id="mp-server-origin"
                      type="text"
                      value={serverOrigin}
                      onChange={(e) => setServerOrigin(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-mono text-slate-100 bg-slate-900 border border-slate-700 rounded-md focus:outline-none focus:border-amber-400"
                    />
                    <button
                      type="button"
                      onClick={handleCopyMultiplayerUrl}
                      className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Link2 className="w-3.5 h-3.5" />}
                      <span>{copiedUrl ? 'Copied Embed URL' : 'Copy Embed URL'}</span>
                    </button>
                  </div>
                )}

                <div className="border-t border-slate-800/80 pt-4 space-y-2 text-sm">
                  {meta.controls.map((item) => (
                    <div key={item.label} className="flex items-center justify-between gap-2">
                      <span className="text-slate-400">{item.label}</span>
                      <span className="font-mono text-xs text-slate-200 whitespace-nowrap">
                        {item.keys}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-800/80 pt-4 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleRestartFrame}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reload Game</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadHtml}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download .html</span>
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-800/80 pt-4 mt-4 text-xs text-slate-500 flex items-center gap-2 tabular-nums">
                <span>{activeGame === 'multiplayer' ? 'Firebase / P2P / WS' : 'Zero CDN'}</span>
                <span aria-hidden="true">·</span>
                <span>{sizeKb} KB</span>
                <span aria-hidden="true">·</span>
                <span>{lineCount} lines</span>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'source' && (
          <div className="flex-1 min-h-0 max-w-5xl w-full mx-auto px-6 py-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold text-white">{meta.title} · Single-File Source</h1>
                <div className="mt-1 flex items-center gap-2 text-xs text-slate-400 tabular-nums">
                  <span>Self-contained HTML5</span>
                  <span aria-hidden="true">·</span>
                  <span>{sizeKb} KB</span>
                  <span aria-hidden="true">·</span>
                  <span>{lineCount} lines</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleSelectAllCode}
                  className="px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyHtml}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
              </div>
            </div>

            <div className="flex-1 min-h-0 bg-[#0C101A] border border-slate-800 rounded-xl overflow-auto p-4">
              <pre
                ref={codeRef}
                className="text-xs leading-relaxed font-mono text-slate-300 whitespace-pre select-all"
              >
                {singleFileHtml}
              </pre>
            </div>
          </div>
        )}

        {activeTab === 'guide' && (
          <div className="flex-1 min-h-0 overflow-y-auto px-6 py-8">
            <div className="max-w-3xl mx-auto space-y-8">
              <div>
                <h1 className="text-2xl font-semibold text-white tracking-tight">
                  Embedding {meta.title} on Google Sites
                </h1>
                <p className="mt-2 text-base text-slate-400 leading-relaxed">
                  Forsaken Multiplayer runs with zero private Node server needed using built-in Firebase Cloud and Browser P2P, or an optional Custom Server. Embed via HTML code or URL below.
                </p>
              </div>

              <div className="space-y-6 border-t border-slate-800 pt-6">
                <div className="space-y-1.5">
                  <h2 className="text-base font-semibold text-white">01. Method A · Embed HTML Code (Standalone in Google Sites)</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Select <strong className="text-slate-200">Forsaken Multiplayer</strong>, click <strong className="text-slate-200">Copy Embed HTML</strong>, then in Google Sites open <strong className="text-slate-200">Insert → Embed → Embed code</strong> and paste. It connects directly using Firebase Cloud or Browser P2P.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-base font-semibold text-white">02. Method B · Embed by URL (GitHub Pages Direct Embed)</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    In Google Sites open <strong className="text-slate-200">Insert → Embed → By URL</strong> and paste this direct multiplayer URL (loads full-screen with Open Lobbies &amp; Server Mode selector):
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <input
                      type="text"
                      readOnly
                      value={multiplayerEmbedUrl}
                      className="flex-1 px-3 py-2 text-xs font-mono text-slate-200 bg-slate-900 border border-slate-700 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleCopyMultiplayerUrl}
                      className="px-3.5 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      {copiedUrl ? 'Copied URL' : 'Copy URL'}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-base font-semibold text-white">03. Playing Together Across Chromebooks</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Drag the embed box to around <span className="font-mono text-slate-200">{meta.embedSize}</span>. Player 1 clicks <strong className="text-slate-200">Create Room</strong> (Public or Code Only); up to 4 classmates pick it from <strong className="text-slate-200">Open Lobbies</strong> or enter the 4-letter code with zero login required.
                  </p>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyHtml}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied HTML' : 'Copy Embed HTML'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('play')}
                  className="px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  Back to Game
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
