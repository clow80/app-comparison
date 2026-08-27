import React, { useState, useRef, useEffect, useCallback } from 'react';
import { AppInstance, LayoutMode } from '../types';
import { AppFrame } from './AppFrame';
import { SliderCompare } from './SliderCompare';
import { GripVertical, GripHorizontal } from 'lucide-react';

interface ComparatorWorkspaceProps {
  layoutMode: LayoutMode;
  setLayoutMode: (mode: LayoutMode) => void;
  splitRatio: number;
  setSplitRatio: (ratio: number) => void;
  leftApp: AppInstance;
  rightApp: AppInstance;
  onUpdateLeftApp: (updated: Partial<AppInstance>) => void;
  onUpdateRightApp: (updated: Partial<AppInstance>) => void;
  onReloadBoth: () => void;
}

export const ComparatorWorkspace: React.FC<ComparatorWorkspaceProps> = ({
  layoutMode,
  setLayoutMode,
  splitRatio,
  setSplitRatio,
  leftApp,
  rightApp,
  onUpdateLeftApp,
  onUpdateRightApp,
  onReloadBoth,
}) => {
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDraggingSplit(true);
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDraggingSplit(false);
    (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
  };

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!isDraggingSplit || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      if (layoutMode === 'split-horizontal') {
        const offsetX = e.clientX - rect.left;
        const percentage = Math.max(15, Math.min(85, (offsetX / rect.width) * 100));
        setSplitRatio(Math.round(percentage));
      } else if (layoutMode === 'split-vertical') {
        const offsetY = e.clientY - rect.top;
        const percentage = Math.max(15, Math.min(85, (offsetY / rect.height) * 100));
        setSplitRatio(Math.round(percentage));
      }
    },
    [isDraggingSplit, layoutMode, setSplitRatio]
  );

  useEffect(() => {
    if (isDraggingSplit) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', () => setIsDraggingSplit(false));
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, [isDraggingSplit, handlePointerMove]);

  if (layoutMode === 'slider-diff') {
    return (
      <SliderCompare
        leftApp={leftApp}
        rightApp={rightApp}
        onReloadBoth={onReloadBoth}
      />
    );
  }

  if (layoutMode === 'left-only') {
    return (
      <div className="flex-1 p-3 bg-slate-950 overflow-hidden">
        <AppFrame
          app={leftApp}
          onUpdateApp={onUpdateLeftApp}
          onSoloToggle={() => setLayoutMode('split-horizontal')}
          isSolo={true}
        />
      </div>
    );
  }

  if (layoutMode === 'right-only') {
    return (
      <div className="flex-1 p-3 bg-slate-950 overflow-hidden">
        <AppFrame
          app={rightApp}
          onUpdateApp={onUpdateRightApp}
          onSoloToggle={() => setLayoutMode('split-horizontal')}
          isSolo={true}
        />
      </div>
    );
  }

  if (layoutMode === 'split-vertical') {
    return (
      <div
        ref={containerRef}
        className="flex-1 flex flex-col p-3 bg-slate-950 gap-0 overflow-hidden relative"
      >
        {/* Top Pane */}
        <div style={{ height: `${splitRatio}%` }} className="w-full pb-1 overflow-hidden min-h-[120px]">
          <AppFrame
            app={leftApp}
            onUpdateApp={onUpdateLeftApp}
            onSoloToggle={() => setLayoutMode('left-only')}
          />
        </div>

        {/* Vertical Resize Divider */}
        <div
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          className="h-3 w-full my-0.5 cursor-ns-resize flex items-center justify-center group select-none relative z-30"
        >
          <div className="w-24 h-1.5 bg-slate-800 group-hover:bg-indigo-500 rounded-full flex items-center justify-center transition-colors">
            <GripHorizontal className="w-3 h-3 text-slate-500 group-hover:text-white" />
          </div>
        </div>

        {/* Bottom Pane */}
        <div style={{ height: `${100 - splitRatio}%` }} className="w-full pt-1 overflow-hidden min-h-[120px]">
          <AppFrame
            app={rightApp}
            onUpdateApp={onUpdateRightApp}
            onSoloToggle={() => setLayoutMode('right-only')}
          />
        </div>

        {isDraggingSplit && <div className="absolute inset-0 z-50 cursor-ns-resize" />}
      </div>
    );
  }

  // Default: Side-by-Side Horizontal Split
  return (
    <div
      ref={containerRef}
      className="flex-1 flex flex-col lg:flex-row p-3 bg-slate-950 gap-0 overflow-hidden relative"
    >
      {/* Left Pane (Old App) */}
      <div
        style={{ width: `${splitRatio}%` }}
        className="h-full pr-0 lg:pr-1 overflow-hidden min-w-[200px] flex-1 lg:flex-none"
      >
        <AppFrame
          app={leftApp}
          onUpdateApp={onUpdateLeftApp}
          onSoloToggle={() => setLayoutMode('left-only')}
        />
      </div>

      {/* Horizontal Resize Divider */}
      <div
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        className="hidden lg:flex w-3 h-full mx-0.5 cursor-ew-resize items-center justify-center group select-none relative z-30 flex-shrink-0"
      >
        <div className="h-24 w-1.5 bg-slate-800 group-hover:bg-indigo-500 rounded-full flex items-center justify-center transition-colors">
          <GripVertical className="w-3 h-3 text-slate-500 group-hover:text-white" />
        </div>
      </div>

      {/* Right Pane (New App) */}
      <div
        style={{ width: `${100 - splitRatio}%` }}
        className="h-full pl-0 lg:pl-1 overflow-hidden min-w-[200px] flex-1 lg:flex-none"
      >
        <AppFrame
          app={rightApp}
          onUpdateApp={onUpdateRightApp}
          onSoloToggle={() => setLayoutMode('right-only')}
        />
      </div>

      {/* Overlay to block iframe events during drag */}
      {isDraggingSplit && <div className="absolute inset-0 z-50 cursor-ew-resize" />}
    </div>
  );
};
