import type { RefObject } from 'react';

export interface ExportMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onExportPDF: () => void;
  onExportMD: () => void;
  onExportTXT: () => void;
  onPrintPreview: () => void;
}

export function ExportMenu({ open, onToggle, onRequestClose, containerRef, onExportPDF, onExportMD, onExportTXT, onPrintPreview }: ExportMenuProps) {
  const items = [
    { label: '① Export to PDF', action: onExportPDF, description: 'Use browser print to save as PDF' },
    { label: '② Export to MD', action: onExportMD, description: 'Download current note as .md' },
    { label: '③ Export to TXT', action: onExportTXT, description: 'Download current note as .txt' },
    { label: '④ Print as Preview', action: onPrintPreview, description: 'Print only the rendered preview' },
  ];

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Export and print options"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        ⟱ Export ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {items.map((it, idx) => (
          <li key={it.label} role="option">
            <button className="dropdown-item" onClick={it.action}>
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
