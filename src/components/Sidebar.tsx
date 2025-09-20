import type { Note } from '../types';

interface SidebarProps {
  notes: Note[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onDelete: (id: string) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export function Sidebar({ notes, activeId, onSelect, onAdd, onDelete, theme, onToggleTheme }: SidebarProps) {

  // Deterministic pastel color from string (id or title)
  function pastelFromString(s: string): string {
    // Simple 32-bit hash
    let h = 2166136261 >>> 0; // FNV-1a base
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    // Map hash to hue 0..360
    const hue = (h % 360 + 360) % 360;
    // Pastel via low saturation and high lightness; add alpha for subtlety
    const saturation = theme === 'light' ? 85 : 60; // a bit more saturated in light to read
    const lightness = theme === 'light' ? 92 : 26; // dark theme needs darker chips to be visible
    const alpha = theme === 'light' ? 0.9 : 0.6;
    return `hsla(${hue}, ${saturation}%, ${lightness}%, ${alpha})`;
  }

  // Templates dropdown moved to Toolbar
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <button
          className="icon-btn theme-toggle"
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          aria-label="Toggle theme"
          onClick={onToggleTheme}
        >
          {theme === 'dark' ? (
            // Sun icon
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="4"/>
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
            </svg>
          ) : (
            // Moon icon
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          )}
        </button>
        <button className="btn primary" onClick={onAdd}>
          + New Note
        </button>
        {/* Sidebar toggle moved to Toolbar */}
      </div>
      <div className="sidebar-divider" />
      <ul className="note-list">
        {notes.length === 0 && (
          <li className="empty">No notes yet. Create one!</li>
        )}
        {notes.map((n) => (
          <li
            key={n.id}
            className={"note-list-item" + (activeId === n.id ? ' active' : '')}
            onClick={() => onSelect(n.id)}
            title={new Date(n.updatedAt).toLocaleString()}
          >
            <div
              className="note-title note-title-chip"
              style={{
                background: pastelFromString(n.id || n.title || 'note'),
              }}
              title={n.title || 'Untitled'}
            >
              {n.title || 'Untitled'}
            </div>
            <button
              className="icon-btn delete-btn"
              title="Delete note"
              aria-label="Delete note"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(n.id);
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 6h18" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <line x1="10" y1="11" x2="10" y2="17" />
                <line x1="14" y1="11" x2="14" y2="17" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
