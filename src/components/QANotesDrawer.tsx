import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Tag,
  Download,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { ComparisonNote } from '../types';

interface QANotesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notes: ComparisonNote[];
  onAddNote: (note: Omit<ComparisonNote, 'id' | 'timestamp'>) => void;
  onDeleteNote: (id: string) => void;
  onToggleComplete?: (id: string) => void;
}

export const QANotesDrawer: React.FC<QANotesDrawerProps> = ({
  isOpen,
  onClose,
  notes,
  onAddNote,
  onDeleteNote,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'visual' | 'performance' | 'feature' | 'bug'>('visual');
  const [target, setTarget] = useState<'old' | 'new' | 'both'>('both');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddNote({
      title: title.trim(),
      description: description.trim(),
      category,
      target,
    });
    setTitle('');
    setDescription('');
  };

  const handleExportMarkdown = () => {
    const md = [
      '# Side-by-Side Application Comparison Report',
      `Date: ${new Date().toLocaleDateString()} ${new Date().toLocaleTimeString()}`,
      `Left (Old): https://tester-hi.vercel.app/`,
      `Right (New): https://tester-pro-seven.vercel.app`,
      '',
      '## Comparison Findings & QA Notes',
      ...notes.map(
        (n, i) =>
          `${i + 1}. **[${n.category.toUpperCase()} - ${n.target.toUpperCase()}]** ${n.title}\n   ${
            n.description ? n.description : '_No additional details_'
          }`
      ),
    ].join('\n');

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const categoryColors = {
    visual: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    performance: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    feature: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    bug: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-96 bg-slate-900 border-l border-slate-800 shadow-2xl z-40 flex flex-col">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <span>QA & Diff Notes</span>
            <span className="text-xs bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
              {notes.length}
            </span>
          </h2>
          <p className="text-xs text-slate-400">Log regressions, UI improvements & notes</p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* New Note Form */}
      <form onSubmit={handleSubmit} className="p-4 border-b border-slate-800 bg-slate-950/60 space-y-3">
        <div>
          <input
            type="text"
            placeholder="Note title or issue summary..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <textarea
            placeholder="Details, steps to reproduce, or visual observation..."
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* Category Picker */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="visual">Visual Diff</option>
            <option value="feature">Feature Change</option>
            <option value="performance">Performance</option>
            <option value="bug">Regression / Bug</option>
          </select>

          {/* Target App */}
          <select
            value={target}
            onChange={(e) => setTarget(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500"
          >
            <option value="both">Both Apps</option>
            <option value="old">Old Version</option>
            <option value="new">New Version</option>
          </select>

          <button
            type="submit"
            disabled={!title.trim()}
            className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </form>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
        {notes.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center text-slate-500">
            <AlertCircle className="w-8 h-8 mb-2 opacity-40" />
            <p className="text-xs">No comparison notes yet.</p>
            <p className="text-[11px] text-slate-600 mt-0.5">
              Add observations as you test both versions.
            </p>
          </div>
        ) : (
          notes.map((note) => (
            <div
              key={note.id}
              className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5 hover:border-slate-700 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-xs font-semibold text-slate-200">{note.title}</h4>
                <button
                  onClick={() => onDeleteNote(note.id)}
                  className="text-slate-500 hover:text-rose-400 p-0.5 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {note.description && (
                <p className="text-[11px] text-slate-400 leading-relaxed">{note.description}</p>
              )}

              <div className="flex items-center gap-2 pt-1">
                <span
                  className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border ${
                    categoryColors[note.category]
                  }`}
                >
                  {note.category}
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  Target: <strong className="text-slate-300 capitalize">{note.target}</strong>
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Export / Copy Footer */}
      {notes.length > 0 && (
        <div className="p-3 border-t border-slate-800 bg-slate-950 flex items-center justify-between">
          <span className="text-[11px] text-slate-400">{notes.length} items logged</span>
          <button
            onClick={handleExportMarkdown}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied Markdown' : 'Copy Report (MD)'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
