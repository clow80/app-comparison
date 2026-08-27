import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Layers, MoveHorizontal, RefreshCw, ExternalLink } from 'lucide-react';
import { AppInstance } from '../types';

interface SliderCompareProps {
  leftApp: AppInstance;
  rightApp: AppInstance;
  onReloadBoth: () => void;
}

export const SliderCompare: React.FC<SliderCompareProps> = ({
  leftApp,
  rightApp,
  onReloadBoth,
}) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  };

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDragging || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const clientX = e.clientX;
      const offsetX = clientX - rect.left;
      const percentage = Math.max(5, Math.min(95, (offsetX / rect.width) * 100));
      setSliderPosition(percentage);
    },
    [isDragging]
  );

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', () => setIsDragging(false));
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [isDragging, handlePointerMove]);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-950 p-3 gap-2 overflow-hidden">
      {/* Top Banner Guide for Diff Slider */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2 flex items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-indigo-400" />
          <span className="font-semibold text-slate-200">Overlay Wipe Comparison</span>
          <span className="text-slate-400 hidden sm:inline">
            — Drag the center divider to reveal differences between Old and New versions.
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSliderPosition(50)}
            className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded font-mono text-[11px]"
          >
            Reset (50%)
          </button>
          <button
            onClick={onReloadBoth}
            title="Reload both frames"
            className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Overlay Stage */}
      <div
        ref={containerRef}
        className="flex-1 relative bg-slate-900 rounded-xl border border-slate-800 overflow-hidden select-none shadow-2xl"
      >
        {/* RIGHT (New Version) Background Layer */}
        <div className="absolute inset-0 w-full h-full">
          <div className="absolute top-3 right-3 z-10 bg-emerald-500/90 text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg pointer-events-none">
            {rightApp.tag}: {rightApp.title}
          </div>
          <iframe
            key={`overlay-right-${rightApp.reloadKey}`}
            src={rightApp.currentUrl}
            title="New App Layer"
            className="w-full h-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
          />
        </div>

        {/* LEFT (Old Version) Clipped Layer */}
        <div
          className="absolute inset-0 h-full overflow-hidden"
          style={{
            width: `${sliderPosition}%`,
            borderRight: '2px solid rgb(99 102 241)',
          }}
        >
          <div className="absolute top-3 left-3 z-10 bg-amber-500/90 text-slate-950 font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full shadow-lg pointer-events-none">
            {leftApp.tag}: {leftApp.title}
          </div>
          {/* Iframe inside clipped layer must maintain full container width to avoid stretching */}
          <div
            style={{
              width: containerRef.current?.clientWidth || '100vw',
              height: '100%',
            }}
          >
            <iframe
              key={`overlay-left-${leftApp.reloadKey}`}
              src={leftApp.currentUrl}
              title="Old App Layer"
              className="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
            />
          </div>
        </div>

        {/* Draggable Divider Handle */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          style={{ left: `${sliderPosition}%` }}
          className="absolute top-0 bottom-0 -ml-4 w-8 cursor-ew-resize flex items-center justify-center z-20 group"
        >
          <div className="w-7 h-12 bg-indigo-600 hover:bg-indigo-500 rounded-lg shadow-xl ring-2 ring-white/30 flex flex-col items-center justify-center gap-0.5 text-white transition-all transform group-active:scale-105">
            <MoveHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Invisible Overlay when dragging to prevent iframes from capturing mouse events */}
        {isDragging && <div className="absolute inset-0 z-30 cursor-ew-resize" />}
      </div>
    </div>
  );
};
