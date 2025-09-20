import { useEffect, useMemo, useRef, useState } from 'react';
import './index.css';
import './App.css';
import type { Note } from './types';
import { createEmptyNote, loadNotes, saveNotes } from './storage';
import { buildMeetingNotesTemplate } from './templates/meetingNotes';
import { buildProjectTemplate } from './templates/projectPlan';
import { buildStudyNotesTemplate } from './templates/studyNotes';
import { buildTravelLogTemplate } from './templates/travelLog';
import { buildWorkoutLogTemplate } from './templates/workoutLog';
import { buildDailyJournalTemplate } from './templates/dailyJournal';
import { Sidebar } from './components/Sidebar';
import { Editor, type EditorHandle } from './components/Editor';
import { Preview } from './components/Preview';
import { Toolbar } from './components/Toolbar';
import { generateId } from './utils/uuid';
import { AboutModal } from './components/AboutModal';
import { FeaturesModal } from './components/FeaturesModal';

function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [activeId, setActiveId] = useState<string | null>(() => notes[0]?.id ?? null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('easyeditnotes.theme') as 'light' | 'dark') || 'dark');
  const [history, setHistory] = useState<Record<string, Array<{ title: string; content: string }>>>({});
  const [aboutOpen, setAboutOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => localStorage.getItem('easyeditnotes.sidebarCollapsed') === '1');

  const activeNote = useMemo(() => notes.find((n) => n.id === activeId) ?? null, [notes, activeId]);
  const editorRef = useRef<EditorHandle | null>(null);
  const panesRef = useRef<HTMLDivElement | null>(null);
  const [editorPct, setEditorPct] = useState<number>(() => {
    const saved = localStorage.getItem('easyeditnotes.split.editorPct');
    const n = saved ? parseFloat(saved) : 50;
    if (Number.isFinite(n) && n >= 20 && n <= 80) return n;
    return 50;
  });
  const draggingRef = useRef(false);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('easyeditnotes.theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Persist sidebar collapsed state
  useEffect(() => {
    localStorage.setItem('easyeditnotes.sidebarCollapsed', sidebarCollapsed ? '1' : '0');
  }, [sidebarCollapsed]);

  function handleAddNote() {
    const n = createEmptyNote();
    setNotes((prev) => [n, ...prev]);
    setActiveId(n.id);
  }
  function toggleTheme() {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  function handleAddMeetingNotes() {
    const { title, content } = buildMeetingNotesTemplate(new Date());
    const nowMs = Date.now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  }

  function handleAddProjectNote() {
    const { title, content } = buildProjectTemplate(new Date());
    const nowMs = Date.now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  }

  function handleAddStudyNote() {
    const { title, content } = buildStudyNotesTemplate(new Date());
    const nowMs = Date.now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  }

  function handleAddTravelNote() {
    const { title, content } = buildTravelLogTemplate(new Date());
    const nowMs = Date.now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  }

  function handleAddWorkoutNote() {
    const { title, content } = buildWorkoutLogTemplate(new Date());
    const nowMs = Date.now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  }

  function handleAddDailyJournal() {
    const { title, content } = buildDailyJournalTemplate(new Date());
    const nowMs = Date.now();
    const note: Note = {
      id: generateId(),
      title,
      content,
      createdAt: nowMs,
      updatedAt: nowMs,
    };
    setNotes((prev) => [note, ...prev]);
    setActiveId(note.id);
  }

  function handleSelect(id: string) {
    setActiveId(id);
  }

  function updateActive(partial: Partial<Pick<Note, 'title' | 'content'>>) {
    setNotes((prev) => {
      const list = prev.map((n) => {
        if (n.id !== activeId) return n;
        const updated = { ...n, ...partial, updatedAt: Date.now() };
        return updated;
      });
      return list;
    });
    // Push snapshot to history for undo
    if (activeId) {
      const snap = {
        title: activeNote?.title ?? '',
        content: activeNote?.content ?? '',
      };
      setHistory((h) => ({
        ...h,
        [activeId]: [...(h[activeId] || []), snap],
      }));
    }
  }

  function handleDelete(id: string) {
    setNotes((prev) => {
      const filtered = prev.filter((n) => n.id !== id);
      if (activeId === id) {
        setActiveId(filtered[0]?.id ?? null);
      }
      return filtered;
    });
    setHistory((h) => {
      const { [id]: _removed, ...rest } = h;
      return rest;
    });
  }

  function handleClearActive() {
    if (!activeId) return;
    // Record snapshot then clear content
    updateActive({ content: '' });
  }

  function handleUndo() {
    if (!activeId) return;
    setHistory((h) => {
      const stack = h[activeId] || [];
      const prevSnap = stack[stack.length - 1];
      if (!prevSnap) return h;
      // Apply previous snapshot
      setNotes((prev) =>
        prev.map((n) => (n.id === activeId ? { ...n, ...prevSnap, updatedAt: Date.now() } : n))
      );
      const nextStack = stack.slice(0, -1);
      return { ...h, [activeId]: nextStack };
    });
  }

  function fileSafe(name: string, ext: string) {
    const base = (name || 'note').toLowerCase().trim().replace(/[^a-z0-9\-\s_]+/g, '').replace(/\s+/g, '-').slice(0, 60) || 'note';
    return `${base}.${ext}`;
  }
  function downloadText(filename: string, text: string) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
  function handleExportMD() {
    const fn = fileSafe(activeNote?.title || 'note', 'md');
    downloadText(fn, activeNote?.content || '');
  }
  function handleExportTXT() {
    const fn = fileSafe(activeNote?.title || 'note', 'txt');
    downloadText(fn, activeNote?.content || '');
  }
  function handlePrint() {
    // Use print styles to print only the preview panel (including rendered Mermaid SVGs)
    window.print();
  }

  async function handleOpenFile() {
    try {
      // Use the modern file picker if available; fall back to a hidden input otherwise.
      const pickerAvailable = 'showOpenFilePicker' in window;
      let file: File | null = null;
      if (pickerAvailable) {
        // @ts-ignore - not in all TS lib doms
        const [handle] = await (window as any).showOpenFilePicker({
          multiple: false,
          types: [
            {
              description: 'Markdown or Text',
              accept: {
                'text/markdown': ['.md', '.markdown'],
                'text/plain': ['.txt'],
              },
            },
          ],
        });
        if (!handle) return;
        file = await handle.getFile();
      } else {
        // Fallback for older browsers
        file = await new Promise<File | null>((resolve) => {
          const input = document.createElement('input');
          input.type = 'file';
          input.accept = '.md,.markdown,.txt,text/markdown,text/plain';
          input.onchange = () => {
            const f = input.files && input.files[0] ? input.files[0] : null;
            resolve(f);
          };
          input.click();
        });
        if (!file) return;
      }
  if (!file) return;
  const text = await file.text();
  const nowMs = Date.now();
  const baseTitle = (file.name || '').replace(/\.(md|markdown|txt)$/i, '') || 'Imported Note';
      const note: Note = {
        id: generateId(),
        title: baseTitle,
        content: text,
        createdAt: nowMs,
        updatedAt: nowMs,
      };
      setNotes((prev) => [note, ...prev]);
      setActiveId(note.id);
    } catch (e) {
      console.error(e);
      // User likely canceled; ignore silently
    }
  }

  // Persist splitter position
  useEffect(() => {
    localStorage.setItem('easyeditnotes.split.editorPct', String(editorPct));
  }, [editorPct]);

  // Resizer events
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!draggingRef.current) return;
      const root = panesRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      const x = e.clientX;
      const pct = ((x - rect.left) / rect.width) * 100;
      const clamped = Math.max(20, Math.min(80, pct));
      setEditorPct(clamped);
      e.preventDefault();
    };
    const onUp = () => {
      if (draggingRef.current) draggingRef.current = false;
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, []);

  function beginDrag(e: React.MouseEvent<HTMLDivElement>) {
    draggingRef.current = true;
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';
    e.preventDefault();
  }
  function resetSplit() {
    setEditorPct(50); // keeps editor/preview at 42.5% each given sidebar is 15%
  }

  // Ensure at least one note exists
  useEffect(() => {
    if (notes.length === 0) {
      const n = createEmptyNote();
      setNotes([n]);
      setActiveId(n.id);
    }
  }, []);

  return (
    <div className={"app-root" + (sidebarCollapsed ? ' sidebar-collapsed' : '')}>
      <Sidebar
        notes={notes}
        activeId={activeId}
        onSelect={handleSelect}
        onAdd={handleAddNote}
        onDelete={handleDelete}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <div className="content-area">
        <Toolbar
          onClear={handleClearActive}
          onUndo={handleUndo}
          canUndo={Boolean(activeId && history[activeId]?.length)}
          onOpenFile={handleOpenFile}
          onFormat={(opt) => editorRef.current?.applyFormat(opt)}
          onInsertTable={(md) => editorRef.current?.insertAtCursor(md)}
          onInsertImage={(md) => editorRef.current?.insertAtCursor(md)}
          onExportPDF={handlePrint}
          onExportMD={handleExportMD}
          onExportTXT={handleExportTXT}
          onPrintPreview={handlePrint}
          onAddDailyJournal={handleAddDailyJournal}
          onAddMeetingNote={handleAddMeetingNotes}
          onAddProjectNote={handleAddProjectNote}
          onAddStudyNote={handleAddStudyNote}
          onAddTravelNote={handleAddTravelNote}
          onAddWorkoutNote={handleAddWorkoutNote}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((v) => !v)}
          onOpenAbout={() => setAboutOpen(true)}
          onOpenFeatures={() => setFeaturesOpen(true)}
        />
        <div
          className="panes"
          ref={panesRef}
          role="group"
          aria-label="Editor and preview panes"
        >
          <div className="pane editor-pane" style={{ flexBasis: `${editorPct}%` }}>
            <Editor
              ref={editorRef}
              title={activeNote?.title ?? ''}
              content={activeNote?.content ?? ''}
              onChangeTitle={(v) => updateActive({ title: v })}
              onChangeContent={(v) => updateActive({ content: v })}
            />
          </div>
          <div
            className={"resizer" + (draggingRef.current ? ' dragging' : '')}
            onMouseDown={beginDrag}
            onDoubleClick={resetSplit}
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize editor and preview panels"
            aria-valuemin={20}
            aria-valuemax={80}
            aria-valuenow={Math.round(editorPct)}
          />
          <div className="pane preview-pane" style={{ flexBasis: `${100 - editorPct}%` }}>
            <Preview markdown={activeNote?.content ?? ''} />
          </div>
        </div>
      </div>
  <AboutModal open={aboutOpen} onClose={() => setAboutOpen(false)} />
  <FeaturesModal open={featuresOpen} onClose={() => setFeaturesOpen(false)} />
    </div>
  );
}

export default App;
