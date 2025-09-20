import type { RefObject } from 'react';

export interface TableMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertTable: (markdown: string) => void;
}

export function TableMenu({ open, onToggle, onRequestClose, containerRef, onInsertTable }: TableMenuProps) {
  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert table"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        &#9870; Table ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {[
          { name: '𐄊 2x2 Table', shortcut: 'Alt+T+1', description: 'Insert 2x2 table', markdown: `| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n| Cell 3   | Cell 4   |\n\n` },
          { name: '𐄎 3x3 Table', shortcut: 'Alt+T+2', description: 'Insert 3x3 table', markdown: `| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |\n| Cell 7   | Cell 8   | Cell 9   |\n\n` },
          { name: '𐄗 Task List Table', shortcut: 'Alt+T+3', description: 'Insert task list table', markdown: `| Task | Status | Priority | Due Date |\n|------|--------|----------|----------|\n| Task 1 | In Progress | High | 2024-01-15 |\n| Task 2 | Completed | Medium | 2024-01-10 |\n| Task 3 | Pending | Low | 2024-01-20 |\n\n` },
          { name: '𐄳 Comparison Table', shortcut: 'Alt+T+4', description: 'Insert comparison table', markdown: `| Feature | Option A | Option B | Option C |\n|---------|----------|----------|----------|\n| Price | $10 | $15 | $20 |\n| Quality | Good | Better | Best |\n| Support | Basic | Standard | Premium |\n\n` },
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
  );
}
