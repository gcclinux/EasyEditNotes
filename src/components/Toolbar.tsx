import { useEffect, useRef, useState } from 'react';
import type { FormatOption } from '../types';

const formatOptions: FormatOption[] = [
  { type: 'bold', label: 'Bold', markdown: '**bold text**', description: 'Make text Bold', shortcut: 'Ctrl+B' },
  { type: 'italic', label: 'Italic', markdown: '*italic text*', description: 'Make text italic', shortcut: 'Ctrl+I' },
  { type: 'strikethrough', label: 'Strikethrough', markdown: '~~strikethrough~~', description: 'Strike through text', shortcut: 'Ctrl+Shift+X' },
  { type: 'inlineCode', label: 'Inline Code', markdown: '`inline code`', description: 'Format as inline code', shortcut: 'Ctrl+`' },
  { type: 'codeBlock', label: 'Code Block', markdown: '```\ncode block\n```', description: 'Create a code block', shortcut: 'Ctrl+Shift+`' },
  { type: 'bulletList', label: 'Bullet List', markdown: '- List Item 1\n  - Nested Item 1\n  - Nested Item 2', description: 'Create bulleted list', shortcut: 'Ctrl+L' },
  { type: 'blockquote', label: 'Blockquote', markdown: '> Quote Level 1\n>> Quote Level 2', description: 'Create indented quote', shortcut: 'Ctrl+Q' },
];

interface ToolbarProps {
  onClear: () => void;
  onUndo: () => void;
  canUndo?: boolean;
  onFormat: (option: FormatOption) => void;
  onInsertTable: (markdown: string) => void;
}

export function Toolbar({ onClear, onUndo, canUndo = false, onFormat, onInsertTable }: ToolbarProps) {
  const [formatOpen, setFormatOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      const node = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(node)) {
        setFormatOpen(false);
      }
      if (tableRef.current && !tableRef.current.contains(node)) {
        setTableOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setFormatOpen(false);
        setTableOpen(false);
      }
    }
    document.addEventListener('mousedown', onDocMouseDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <button className="icon-btn" onClick={onClear} title="Clear note Content" aria-label="Clear note Content">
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
            {/* Eraser icon */}
            <path d="M20 7L14 1 3 12l6 6h6l5-5-0-6z"/>
            <path d="M6 18h6"/>
          </svg>
        </button>
        <button className="btn" onClick={onUndo} title="Undo last change" aria-label="Undo last change" disabled={!canUndo}>
          Undo
        </button>
        <div className={"dropdown" + (formatOpen ? ' open' : '')} ref={dropdownRef}>
          <button
            className="btn"
            title="Insert formatting"
            aria-haspopup="listbox"
            aria-expanded={formatOpen}
            onClick={() => {
              setTableOpen(false);
              setFormatOpen((v) => !v);
            }}
          >
            Format ▾
          </button>
          <ul className="dropdown-menu" role="listbox" onClick={() => setFormatOpen(false)}>
            {formatOptions.map((opt, idx) => (
              <li key={opt.label} role="option">
                <button className="dropdown-item" title={opt.description} onClick={() => onFormat(opt)}>
                  <span className="item-label">{opt.label}</span>
                  {opt.shortcut && <span className="item-shortcut">{opt.shortcut}</span>}
                </button>
                {opt.description && (
                  <div className="dropdown-subtext"><em>{opt.description}</em></div>
                )}
                {idx < formatOptions.length - 1 && <div className="dropdown-divider" />}
              </li>
            ))}
          </ul>
        </div>
        {/* Table dropdown */}
        <div className={"dropdown" + (tableOpen ? ' open' : '')} ref={tableRef}>
          <button
            className="btn"
            title="Insert table"
            aria-haspopup="listbox"
            aria-expanded={tableOpen}
            onClick={() => {
              setFormatOpen(false);
              setTableOpen((v) => !v);
            }}
          >
            Table ▾
          </button>
          <ul className="dropdown-menu" role="listbox" onClick={() => setTableOpen(false)}>
            {[
              { name: '2x2 Table', shortcut: 'Alt+T+1', description: 'Insert 2x2 table', markdown: `| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n| Cell 3   | Cell 4   |\n\n` },
              { name: '3x3 Table', shortcut: 'Alt+T+2', description: 'Insert 3x3 table', markdown: `| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |\n| Cell 7   | Cell 8   | Cell 9   |\n\n` },
              { name: 'Task List Table', shortcut: 'Alt+T+3', description: 'Insert task list table', markdown: `| Task | Status | Priority | Due Date |\n|------|--------|----------|----------|\n| Task 1 | In Progress | High | 2024-01-15 |\n| Task 2 | Completed | Medium | 2024-01-10 |\n| Task 3 | Pending | Low | 2024-01-20 |\n\n` },
              { name: 'Comparison Table', shortcut: 'Alt+T+4', description: 'Insert comparison table', markdown: `| Feature | Option A | Option B | Option C |\n|---------|----------|----------|----------|\n| Price | $10 | $15 | $20 |\n| Quality | Good | Better | Best |\n| Support | Basic | Standard | Premium |\n\n` },
            ].map((tpl, idx, arr) => (
              <li key={tpl.name} role="option">
                <button className="dropdown-item" onClick={() => onInsertTable(tpl.markdown)}>
                  <span className="item-label">{tpl.name}</span>
                  {tpl.shortcut && <span className="item-shortcut">{tpl.shortcut}</span>}
                </button>
                {tpl.description && (
                  <div className="dropdown-subtext"><em>{tpl.description}</em></div>
                )}
                {idx < arr.length - 1 && <div className="dropdown-divider" />}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="toolbar-right">
        {/* Future actions: export, import, etc. */}
      </div>
    </div>
  );
}
