import type { RefObject } from 'react';

export interface FootnotesMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertFootnote: (markdown: string) => void;
}

export function FootnotesMenu({ open, onToggle, onRequestClose, containerRef, onInsertFootnote }: FootnotesMenuProps) {
  const templates = [
    {
      name: '🠋 Simple Footnote',
      markdown: 'This is a sentence with a footnote[^1].\n\n[^1]: This is the footnote content.',
      description: 'Single reference with one footnote definition',
    },
    {
      name: '🠋 Multiple Footnotes',
      markdown:
        'First footnote[^1] and second footnote[^2].\n\n[^1]: First footnote content.\n[^2]: Second footnote content.',
      description: 'Two references and two definitions',
    },
    {
      name: '🠋 Numbered Footnote',
      markdown: 'Reference with number[^note1].\n\n[^note1]: Detailed explanation or source.',
      description: 'Custom label/numbered footnote reference',
    },
    {
      name: '🠋 Academic Style',
      markdown:
        'According to research[^research2023].\n\n[^research2023]: Smith, J. (2023). *Academic Paper Title*. Journal Name, 15(3), 45-67.',
      description: 'Citation-style footnote with bibliographic example',
    },
  ];

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert footnotes"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        &#10174; Footnotes ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {templates.map((tpl, idx) => (
          <li key={tpl.name} role="option">
            <button className="dropdown-item" onClick={() => onInsertFootnote(tpl.markdown)}>
              <span className="item-label">{tpl.name}</span>
            </button>
            {tpl.description && (
              <div className="dropdown-subtext"><em>{tpl.description}</em></div>
            )}
            {idx < templates.length - 1 && <div className="dropdown-divider" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
