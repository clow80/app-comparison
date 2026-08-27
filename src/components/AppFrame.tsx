import React, { useState, useRef, useEffect } from 'react';
import {
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Laptop,
  Smartphone,
  Tablet,
  Monitor,
  Radio,
  RotateCcw,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { AppInstance, DevicePreset } from '../types';
import { DEVICE_PRESETS, ZOOM_LEVELS } from '../constants';

interface AppFrameProps {
  app: AppInstance;
  onUpdateApp: (updated: Partial<AppInstance>) => void;
  onSoloToggle?: () => void;
  isSolo?: boolean;
}

export const AppFrame: React.FC<AppFrameProps> = ({
  app,
  onUpdateApp,
  onSoloToggle,
  isSolo = false,
}) => {
  const [urlInput, setUrlInput] = useState(app.currentUrl);
  const [copied, setCopied] = useState(false);
  const [isIframeLoaded, setIsIframeLoaded] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Sync internal input when app.currentUrl changes from outside
  useEffect(() => {
    setUrlInput(app.currentUrl);
  }, [app.currentUrl]);

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let target = urlInput.trim();
    if (!target.startsWith('http://') && !target.startsWith('https://')) {
      // If user typed a relative path like /settings or about
      const base = new URL(app.defaultUrl);
      if (target.startsWith('/')) {
        target = `${base.origin}${target}`;
      } else {
        target = `${base.origin}/${target}`;
      }
    }
    onUpdateApp({ currentUrl: target, reloadKey: app.reloadKey + 1 });
  };

  const handleReload = () => {
    setIsIframeLoaded(false);
    onUpdateApp({ reloadKey: app.reloadKey + 1 });
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(app.currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenExternal = () => {
    window.open(app.currentUrl, '_blank', 'noopener,noreferrer');
  };

  const handleResetUrl = () => {
    onUpdateApp({ currentUrl: app.defaultUrl, reloadKey: app.reloadKey + 1 });
    setUrlInput(app.defaultUrl);
  };

  const handleZoomChange = (delta: number) => {
    const currentIndex = ZOOM_LEVELS.indexOf(app.zoom);
    let nextIndex = currentIndex !== -1 ? currentIndex + delta : delta > 0 ? 5 : 4;
    nextIndex = Math.max(0, Math.min(ZOOM_LEVELS.length - 1, nextIndex));
    onUpdateApp({ zoom: ZOOM_LEVELS[nextIndex] });
  };

  const activeDeviceConfig = DEVICE_PRESETS.find((d) => d.id === app.device) || DEVICE_PRESETS[0];

  return (
    <div className="flex flex-col h-full w-full bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-2xl relative">
      {/* Pane Control Bar */}
      <div className="bg-slate-900 border-b border-slate-800 p-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 z-20">
        {/* Left Info: Badge & Name */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
              app.id === 'old'
                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
            }`}
          >
            {app.tag}
          </span>
          <h2 className="text-xs font-semibold text-slate-100 flex items-center gap-1.5">
            {app.title}
          </h2>
          {isIframeLoaded && (
            <span
              className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
              title="Application loaded"
            />
          )}
        </div>

        {/* URL Address Input Bar */}
        <form onSubmit={handleUrlSubmit} className="flex-1 flex items-center min-w-0 max-w-full">
          <div className="flex items-center w-full bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg px-2 py-1 text-xs transition-colors focus-within:border-indigo-500">
            <input
              type="text"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="bg-transparent text-slate-200 placeholder-slate-600 outline-none w-full font-mono text-[11px] truncate"
              placeholder={app.defaultUrl}
            />
            {urlInput !== app.defaultUrl && (
              <button
                type="button"
                onClick={handleResetUrl}
                title="Reset to default URL"
                className="text-slate-400 hover:text-slate-200 p-0.5 mr-1"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
            <button
              type="submit"
              title="Navigate"
              className="text-[10px] px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded font-medium ml-1 transition-colors"
            >
              Go
            </button>
          </div>
        </form>

        {/* Action Toolbar */}
        <div className="flex items-center gap-1 flex-shrink-0 self-end sm:self-center">
          {/* Zoom controls */}
          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
            <button
              type="button"
              onClick={() => handleZoomChange(-1)}
              title="Zoom out"
              disabled={app.zoom <= ZOOM_LEVELS[0]}
              className="p-1 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ZoomOut className="w-3 h-3" />
            </button>
            <span
              onClick={() => onUpdateApp({ zoom: 1.0 })}
              title="Click to reset zoom (100%)"
              className="text-[10px] font-mono text-slate-300 px-1 cursor-pointer hover:text-indigo-300"
            >
              {Math.round(app.zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomChange(1)}
              title="Zoom in"
              disabled={app.zoom >= ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}
              className="p-1 text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ZoomIn className="w-3 h-3" />
            </button>
          </div>

          {/* Reload frame */}
          <button
            type="button"
            onClick={handleReload}
            title="Reload this application"
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${!isIframeLoaded ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          {/* Copy URL */}
          <button
            type="button"
            onClick={handleCopyUrl}
            title="Copy URL"
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>

          {/* Open external */}
          <button
            type="button"
            onClick={handleOpenExternal}
            title="Open in new window"
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Solo View toggle */}
          {onSoloToggle && (
            <button
              type="button"
              onClick={onSoloToggle}
              title={isSolo ? 'Restore Split View' : 'Focus Solo View'}
              className={`p-1.5 rounded-lg border transition-colors ${
                isSolo
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Frame Viewport Area */}
      <div className="flex-1 relative overflow-auto bg-slate-900 flex items-center justify-center p-0">
        {/* Loading Indicator */}
        {!isIframeLoaded && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center z-10 gap-3 text-slate-400 pointer-events-none">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
            <div className="text-xs font-mono text-slate-300">Loading {app.title}...</div>
          </div>
        )}

        {/* Viewport Frame with device simulation & zoom scaling */}
        <div
          className={`h-full w-full flex items-center justify-center transition-all ${
            activeDeviceConfig.id !== 'fluid'
              ? 'p-4 bg-radial from-slate-900 to-slate-950'
              : ''
          }`}
        >
          <div
            style={{
              width: activeDeviceConfig.width ? `${activeDeviceConfig.width}px` : '100%',
              height: activeDeviceConfig.height ? `${activeDeviceConfig.height}px` : '100%',
              maxWidth: activeDeviceConfig.width ? '100%' : undefined,
              maxHeight: activeDeviceConfig.height ? '100%' : undefined,
              transform: app.zoom !== 1.0 ? `scale(${app.zoom})` : undefined,
              transformOrigin: 'center center',
            }}
            className={`relative bg-white transition-transform overflow-hidden ${
              activeDeviceConfig.id !== 'fluid'
                ? 'rounded-2xl ring-1 ring-slate-700 shadow-2xl border-4 border-slate-800'
                : 'h-full w-full'
            }`}
          >
            {/* Mock device notch header for mobile/tablet */}
            {activeDeviceConfig.id === 'mobile' && (
              <div className="h-5 bg-slate-900 text-slate-400 flex items-center justify-between px-4 text-[9px] font-mono select-none">
                <span>9:41</span>
                <div className="w-16 h-2.5 bg-black rounded-full" />
                <span>100%</span>
              </div>
            )}

            <iframe
              ref={iframeRef}
              key={`${app.id}-${app.reloadKey}-${app.currentUrl}`}
              src={app.currentUrl}
              title={app.title}
              onLoad={() => setIsIframeLoaded(true)}
              className="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads allow-presentation"
              loading="eager"
            />
          </div>
        </div>

        {/* Device Resolution Tag Floating Pill */}
        {activeDeviceConfig.id !== 'fluid' && (
          <div className="absolute bottom-2 left-2 bg-slate-900/90 text-slate-400 border border-slate-800 px-2 py-0.5 rounded text-[10px] font-mono z-10 pointer-events-none">
            {activeDeviceConfig.name} ({activeDeviceConfig.width}×{activeDeviceConfig.height})
          </div>
        )}
      </div>
    </div>
  );
};
