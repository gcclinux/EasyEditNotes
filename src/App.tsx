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

function App() {
  const [notes, setNotes] = useState<Note[]>(() => loadNotes());
  const [activeId, setActiveId] = useState<string | null>(() => notes[0]?.id ?? null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (localStorage.getItem('easyeditnotes.theme') as 'light' | 'dark') || 'dark');
  const [history, setHistory] = useState<Record<string, Array<{ title: string; content: string }>>>({});

  const activeNote = useMemo(() => notes.find((n) => n.id === activeId) ?? null, [notes, activeId]);
  const editorRef = useRef<EditorHandle | null>(null);

  useEffect(() => {
    saveNotes(notes);
  }, [notes]);

  useEffect(() => {
    localStorage.setItem('easyeditnotes.theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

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
      id: crypto.randomUUID(),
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
      id: crypto.randomUUID(),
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
      id: crypto.randomUUID(),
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
      id: crypto.randomUUID(),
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
      id: crypto.randomUUID(),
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
      id: crypto.randomUUID(),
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

  // Ensure at least one note exists
  useEffect(() => {
    if (notes.length === 0) {
      const n = createEmptyNote();
      setNotes([n]);
      setActiveId(n.id);
    }
  }, []);

  return (
    <div className="app-root">
      <Sidebar
        notes={notes}
        activeId={activeId}
        onSelect={handleSelect}
        onAdd={handleAddNote}
        onAddMeetingNote={handleAddMeetingNotes}
        onAddProjectNote={handleAddProjectNote}
        onAddStudyNote={handleAddStudyNote}
        onAddTravelNote={handleAddTravelNote}
        onAddWorkoutNote={handleAddWorkoutNote}
        onAddDailyJournal={handleAddDailyJournal}
        onDelete={handleDelete}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <div className="content-area">
        <Toolbar
          onClear={handleClearActive}
          onUndo={handleUndo}
          canUndo={Boolean(activeId && history[activeId]?.length)}
          onFormat={(opt) => editorRef.current?.applyFormat(opt)}
          onInsertTable={(md) => editorRef.current?.insertAtCursor(md)}
          onInsertImage={(md) => editorRef.current?.insertAtCursor(md)}
        />
        <Editor
          ref={editorRef}
        title={activeNote?.title ?? ''}
        content={activeNote?.content ?? ''}
        onChangeTitle={(v) => updateActive({ title: v })}
        onChangeContent={(v) => updateActive({ content: v })}
        />
        <Preview markdown={activeNote?.content ?? ''} />
      </div>
    </div>
  );
}

export default App;
