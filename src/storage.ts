import type { Note } from './types';
import { generateId } from './utils/uuid';

const STORAGE_KEY = 'easyeditnotes.notes.v1';

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    const val = JSON.parse(raw) as T;
    return val ?? fallback;
  } catch {
    return fallback;
  }
}

export function loadNotes(): Note[] {
  return safeParse<Note[]>(localStorage.getItem(STORAGE_KEY), []);
}

export function saveNotes(notes: Note[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

export function createEmptyNote(): Note {
  const now = Date.now();
  return {
    id: generateId(),
    title: 'Untitled',
    content: '',
    createdAt: now,
    updatedAt: now,
  };
}
