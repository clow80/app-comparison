import React, { useState } from 'react';
import {
  Columns2,
  Rows2,
  Maximize2,
  RefreshCw,
  ArrowLeftRight,
  Layers,
  StickyNote,
  ExternalLink,
  Laptop,
  Smartphone,
  Tablet,
  Monitor,
  Share2,
  Sparkles,
  Check,
} from 'lucide-react';
import { LayoutMode, DevicePreset } from '../types';
import { DEVICE_PRESETS } from '../constants';

interface HeaderProps {
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  splitRatio: number;
  setSplitRatio: (ratio: number) => void;
  onReloadBoth: () => void;
  onSwapApps: () => void;
  globalDevice: DevicePreset;
  setGlobalDevice: (device: DevicePreset) => void;
  isNotesOpen: boolean;
  setIsNotesOpen: (open: boolean) => void;
  notesCount: number;
  syncPath: string;
  setSyncPath: (path: string) => void;
  onApplySyncPath: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  layoutMode,
  setLayoutMode,
  splitRatio,
  setSplitRatio,
  onReloadBoth,
  onSwapApps,
  globalDevice,
  setGlobalDevice,
  isNotesOpen,
  setIsNotesOpen,
  notesCount,
  syncPath,
  setSyncPath,
  onApplySyncPath,
}) => {
  const [copied, setCopied] = useState(false);

  const handleShareApp = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between gap-3 select-none flex-shrink-0 z-30">
      {/* Brand & Title */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 font-bold text-sm tracking-wider">
          <Columns2 className="w-5 h-5" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-sm font-semibold text-slate-100 tracking-tight">App Comparator</h1>
            <span className="text-[10px] font-medium uppercase px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Live Preview
            </span>
          </div>
          <p className="text-xs text-slate-400 font-normal hidden sm:block">
            Old (tester-hi) vs New (tester-pro)
          </p>
        </div>
      </div>

      {/* Synchronized Path Bar */}
      <div className="hidden md:flex items-center max-w-sm w-full">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onApplySyncPath();
          }}
          className="w-full flex items-center bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg px-2.5 py-1 text-xs transition-colors focus-within:border-indigo-500"
        >
          <span className="text-slate-500 select-none mr-1 font-mono text-[11px]">path:</span>
          <input
            type="text"
            value={syncPath}
            onChange={(e) => setSyncPath(e.target.value)}
            placeholder="/ (e.g. /dashboard or ?tab=analytics)"
            className="bg-transparent text-slate-200 placeholder-slate-600 outline-none w-full font-mono text-[11px]"
          />
          <button
            type="submit"
            title="Push path to both apps"
            className="text-[10px] px-2 py-0.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-medium ml-1 transition-colors"
          >
            Sync
          </button>
        </form>
      </div>

      {/* Global Actions & Mode Controls */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Device Viewport Quick Selector */}
        <div className="hidden lg:flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
          {DEVICE_PRESETS.map((preset) => {
            const Icon =
              preset.id === 'fluid'
                ? Maximize2
                : preset.id === 'desktop'
                ? Monitor
                : preset.id === 'laptop'
                ? Laptop
                : preset.id === 'tablet'
                ? Tablet
                : Smartphone;
            const active = globalDevice === preset.id;
            return (
              <button
                key={preset.id}
                onClick={() => setGlobalDevice(preset.id)}
                title={preset.name}
                className={`p-1.5 rounded-md text-xs transition-all ${
                  active
                    ? 'bg-slate-800 text-indigo-300 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        {/* Layout Modes */}
        <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5">
          <button
            onClick={() => {
              setLayoutMode('split-horizontal');
              setSplitRatio(50);
            }}
            title="Side by Side (50/50)"
            className={`p-1.5 rounded-md text-xs transition-all ${
              layoutMode === 'split-horizontal' && splitRatio === 50
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Columns2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setLayoutMode('split-vertical')}
            title="Vertical Stack (Top / Bottom)"
            className={`p-1.5 rounded-md text-xs transition-all ${
              layoutMode === 'split-vertical'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Rows2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setLayoutMode('slider-diff')}
            title="Wipe Diff Slider (Overlay Compare)"
            className={`p-1.5 rounded-md text-xs transition-all ${
              layoutMode === 'slider-diff'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Quick split ratio controls */}
        {layoutMode === 'split-horizontal' && (
          <div className="hidden xl:flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-[11px] font-mono">
            <button
              onClick={() => setSplitRatio(30)}
              title="30% Old / 70% New"
              className={`px-2 py-1 rounded transition-colors ${
                splitRatio === 30 ? 'bg-slate-800 text-indigo-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              30:70
            </button>
            <button
              onClick={() => setSplitRatio(50)}
              title="50% Old / 50% New"
              className={`px-2 py-1 rounded transition-colors ${
                splitRatio === 50 ? 'bg-slate-800 text-indigo-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              50:50
            </button>
            <button
              onClick={() => setSplitRatio(70)}
              title="70% Old / 30% New"
              className={`px-2 py-1 rounded transition-colors ${
                splitRatio === 70 ? 'bg-slate-800 text-indigo-300' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              70:30
            </button>
          </div>
        )}

        {/* Swap apps position button */}
        <button
          onClick={onSwapApps}
          title="Swap Left & Right Positions"
          className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850 hover:border-slate-700 transition-colors"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
        </button>

        {/* Reload both button */}
        <button
          onClick={onReloadBoth}
          title="Reload Both Applications"
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850 hover:border-slate-700 text-xs font-medium transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Reload All</span>
        </button>

        {/* QA Comparison Notes Drawer Toggle */}
        <button
          onClick={() => setIsNotesOpen(!isNotesOpen)}
          title="Toggle QA Notes & Diff Tracker"
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
            isNotesOpen
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              : 'bg-slate-950 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850'
          }`}
        >
          <StickyNote className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Notes</span>
          {notesCount > 0 && (
            <span className="bg-amber-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.2 rounded-full">
              {notesCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
