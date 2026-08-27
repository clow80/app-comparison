import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ComparatorWorkspace } from './components/ComparatorWorkspace';
import { QANotesDrawer } from './components/QANotesDrawer';
import { AppInstance, LayoutMode, DevicePreset, ComparisonNote } from './types';
import { OLD_APP_URL, NEW_APP_URL } from './constants';

const INITIAL_NOTES: ComparisonNote[] = [
  {
    id: 'note-1',
    timestamp: Date.now() - 1000 * 60 * 5,
    category: 'feature',
    title: 'Modernized Layout & Styling',
    description: 'Tester Pro introduces revised UI components, higher contrast palette, and updated responsive flow.',
    target: 'new',
  },
  {
    id: 'note-2',
    timestamp: Date.now() - 1000 * 60 * 2,
    category: 'visual',
    title: 'Header & Navigation Structure',
    description: 'Comparing header bar responsiveness across mobile and desktop viewports.',
    target: 'both',
  },
];

export default function App() {
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('split-horizontal');
  const [splitRatio, setSplitRatio] = useState<number>(50);
  const [globalDevice, setGlobalDevice] = useState<DevicePreset>('fluid');
  const [isNotesOpen, setIsNotesOpen] = useState<boolean>(false);
  const [syncPath, setSyncPath] = useState<string>('');

  const [leftApp, setLeftApp] = useState<AppInstance>({
    id: 'old',
    title: 'Old Version (tester-hi)',
    tag: 'Old App',
    badgeColor: 'amber',
    defaultUrl: OLD_APP_URL,
    currentUrl: OLD_APP_URL,
    zoom: 1.0,
    device: 'fluid',
    isLoading: false,
    reloadKey: 1,
  });

  const [rightApp, setRightApp] = useState<AppInstance>({
    id: 'new',
    title: 'New Version (tester-pro)',
    tag: 'New App',
    badgeColor: 'emerald',
    defaultUrl: NEW_APP_URL,
    currentUrl: NEW_APP_URL,
    zoom: 1.0,
    device: 'fluid',
    isLoading: false,
    reloadKey: 1,
  });

  // Persistent QA Notes
  const [notes, setNotes] = useState<ComparisonNote[]>(() => {
    try {
      const saved = localStorage.getItem('comparator_qa_notes');
      return saved ? JSON.parse(saved) : INITIAL_NOTES;
    } catch {
      return INITIAL_NOTES;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('comparator_qa_notes', JSON.stringify(notes));
    } catch (e) {
      console.warn('Failed to save notes to localStorage', e);
    }
  }, [notes]);

  const handleUpdateLeftApp = (updated: Partial<AppInstance>) => {
    setLeftApp((prev) => ({ ...prev, ...updated }));
  };

  const handleUpdateRightApp = (updated: Partial<AppInstance>) => {
    setRightApp((prev) => ({ ...prev, ...updated }));
  };

  const handleReloadBoth = () => {
    setLeftApp((prev) => ({ ...prev, reloadKey: prev.reloadKey + 1 }));
    setRightApp((prev) => ({ ...prev, reloadKey: prev.reloadKey + 1 }));
  };

  const handleSwapApps = () => {
    setLeftApp((prevLeft) => {
      const tempRight = { ...rightApp };
      setRightApp(prevLeft);
      return tempRight;
    });
  };

  const handleSetGlobalDevice = (device: DevicePreset) => {
    setGlobalDevice(device);
    setLeftApp((prev) => ({ ...prev, device }));
    setRightApp((prev) => ({ ...prev, device }));
  };

  const handleApplySyncPath = () => {
    let cleanPath = syncPath.trim();
    if (!cleanPath) cleanPath = '/';
    if (!cleanPath.startsWith('/')) cleanPath = '/' + cleanPath;

    try {
      const leftBase = new URL(leftApp.defaultUrl);
      const rightBase = new URL(rightApp.defaultUrl);

      const nextLeftUrl = `${leftBase.origin}${cleanPath}`;
      const nextRightUrl = `${rightBase.origin}${cleanPath}`;

      setLeftApp((prev) => ({
        ...prev,
        currentUrl: nextLeftUrl,
        reloadKey: prev.reloadKey + 1,
      }));
      setRightApp((prev) => ({
        ...prev,
        currentUrl: nextRightUrl,
        reloadKey: prev.reloadKey + 1,
      }));
    } catch (err) {
      console.error('Failed to construct sync URLs', err);
    }
  };

  const handleAddNote = (noteData: Omit<ComparisonNote, 'id' | 'timestamp'>) => {
    const newNote: ComparisonNote = {
      ...noteData,
      id: `note-${Date.now()}`,
      timestamp: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden font-sans antialiased">
      {/* Top Header Bar */}
      <Header
        layoutMode={layoutMode}
        setLayoutMode={setLayoutMode}
        splitRatio={splitRatio}
        setSplitRatio={setSplitRatio}
        onReloadBoth={handleReloadBoth}
        onSwapApps={handleSwapApps}
        globalDevice={globalDevice}
        setGlobalDevice={handleSetGlobalDevice}
        isNotesOpen={isNotesOpen}
        setIsNotesOpen={setIsNotesOpen}
        notesCount={notes.length}
        syncPath={syncPath}
        setSyncPath={setSyncPath}
        onApplySyncPath={handleApplySyncPath}
      />

      {/* Main Side-by-Side Comparator Workspace */}
      <main className="flex-1 flex overflow-hidden relative">
        <ComparatorWorkspace
          layoutMode={layoutMode}
          setLayoutMode={setLayoutMode}
          splitRatio={splitRatio}
          setSplitRatio={setSplitRatio}
          leftApp={leftApp}
          rightApp={rightApp}
          onUpdateLeftApp={handleUpdateLeftApp}
          onUpdateRightApp={handleUpdateRightApp}
          onReloadBoth={handleReloadBoth}
        />

        {/* QA & Diff Notes Slide-out Drawer */}
        <QANotesDrawer
          isOpen={isNotesOpen}
          onClose={() => setIsNotesOpen(false)}
          notes={notes}
          onAddNote={handleAddNote}
          onDeleteNote={handleDeleteNote}
        />
      </main>
    </div>
  );
}
