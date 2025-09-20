import type { RefObject } from 'react';

export interface HeadersMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertHeader: (markdown: string) => void;
}

export function HeadersMenu({ open, onToggle, onRequestClose, containerRef, onInsertHeader }: HeadersMenuProps) {
  const items = [
    {
      label: 'H1 Header',
      markdown: '# Header',
      description: 'H1 # Header',
    },
    {
      label: 'H2 Header',
      markdown: '## Header',
      description: 'H2 ## Header',
    },
    {
      label: 'H3 Header',
      markdown: '### Header',
      description: 'H3 ### Header',
    },
    {
      label: 'H4 Header',
      markdown: '#### Header',
      description: 'H4 #### Header',
    },
    {
      label: 'H5 Header',
      markdown: '##### Header',
      description: 'H5 ##### Header',
    },
    {
      label: 'H6 Header',
      markdown: '###### Header',
      description: 'H6 ###### Header',
    },
  ];

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert headers"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        {String.fromCodePoint(0x210D)} Headers ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {items.map((it, idx) => (
          <li key={it.label} role="option">
            <button className="dropdown-item" onClick={() => onInsertHeader(it.markdown + '\n\n')}>
              <span className="item-label">{it.label}</span>
            </button>
            {it.description && (
              <div className="dropdown-subtext"><em>{it.description}</em></div>
            )}
            {idx < items.length - 1 && <div className="dropdown-divider" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
