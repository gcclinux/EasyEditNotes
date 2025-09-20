import { useEffect, useRef, useState } from 'react';
import type { FormatOption } from '../types';
import { ImagesMenu } from './ImagesMenu';
import { TableMenu } from './TableMenu';
import { IconMenu } from './IconMenu';
import { TasksMenu } from './TasksMenu';
import { FootnotesMenu } from './FootnotesMenu';
import { LinksMenu } from './LinksMenu';
import { MermaidMenu } from './MermaidMenu';
import { ExportMenu } from './ExportMenu';
import { HeadersMenu } from './HeadersMenu';

const formatOptions: FormatOption[] = [
  { type: 'bold', label: '𝐵 Bold', markdown: '**bold text**', description: 'Make text Bold', shortcut: 'Ctrl+B' },
  { type: 'italic', label: '𝐼 Italic', markdown: '*italic text*', description: 'Make text italic', shortcut: 'Ctrl+I' },
  { type: 'strikethrough', label: '𝑆 Strikethrough', markdown: '~~strikethrough~~', description: 'Strike through text', shortcut: 'Ctrl+Shift+X' },
  { type: 'inlineCode', label: '- Inline Code', markdown: '`inline code`', description: 'Format as inline code', shortcut: 'Ctrl+`' },
  { type: 'codeBlock', label: '- Code Block', markdown: '```\ncode block\n```', description: 'Create a code block', shortcut: 'Ctrl+Shift+`' },
  { type: 'bulletList', label: '⦿ Bullet List', markdown: '- List Item 1\n  - Nested Item 1\n  - Nested Item 2', description: 'Create bulleted list', shortcut: 'Ctrl+L' },
  { type: 'blockquote', label: '𐦕 Blockquote', markdown: '> Quote Level 1\n>> Quote Level 2', description: 'Create indented quote', shortcut: 'Ctrl+Q' },
];

interface ToolbarProps {
  onClear: () => void;
  onUndo: () => void;
  canUndo?: boolean;
  onFormat: (option: FormatOption) => void;
  onInsertTable: (markdown: string) => void;
  onInsertImage: (markdown: string) => void;
  onExportPDF: () => void;
  onExportMD: () => void;
  onExportTXT: () => void;
  onPrintPreview: () => void;
}

export function Toolbar({ onClear, onUndo, canUndo = false, onFormat, onInsertTable, onInsertImage, onExportPDF, onExportMD, onExportTXT, onPrintPreview }: ToolbarProps) {
  const [formatOpen, setFormatOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [imagesOpen, setImagesOpen] = useState(false);
  const [headersOpen, setHeadersOpen] = useState(false);
  const [iconsOpen, setIconsOpen] = useState(false);
  const [tasksOpen, setTasksOpen] = useState(false);
  const [footnotesOpen, setFootnotesOpen] = useState(false);
  const [linksOpen, setLinksOpen] = useState(false);
  const [mermaidOpen, setMermaidOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const tableRef = useRef<HTMLDivElement | null>(null);
  const imagesRef = useRef<HTMLDivElement | null>(null);
  const headersRef = useRef<HTMLDivElement | null>(null);
  const iconsRef = useRef<HTMLDivElement | null>(null);
  const tasksRef = useRef<HTMLDivElement | null>(null);
  const footnotesRef = useRef<HTMLDivElement | null>(null);
  const linksRef = useRef<HTMLDivElement | null>(null);
  const mermaidRef = useRef<HTMLDivElement | null>(null);
  const exportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      const node = e.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(node)) {
        setFormatOpen(false);
      }
      if (tableRef.current && !tableRef.current.contains(node)) {
        setTableOpen(false);
      }
      if (imagesRef.current && !imagesRef.current.contains(node)) {
        setImagesOpen(false);
      }
      if (headersRef.current && !headersRef.current.contains(node)) {
        setHeadersOpen(false);
      }
      if (iconsRef.current && !iconsRef.current.contains(node)) {
        setIconsOpen(false);
      }
      if (tasksRef.current && !tasksRef.current.contains(node)) {
        setTasksOpen(false);
      }
      if (footnotesRef.current && !footnotesRef.current.contains(node)) {
        setFootnotesOpen(false);
      }
      if (linksRef.current && !linksRef.current.contains(node)) {
        setLinksOpen(false);
      }
      if (mermaidRef.current && !mermaidRef.current.contains(node)) {
        setMermaidOpen(false);
      }
      if (exportRef.current && !exportRef.current.contains(node)) {
        setExportOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setFormatOpen(false);
        setTableOpen(false);
        setImagesOpen(false);
  setHeadersOpen(false);
        setIconsOpen(false);
        setTasksOpen(false);
        setFootnotesOpen(false);
        setLinksOpen(false);
        setMermaidOpen(false);
        setExportOpen(false);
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
            {/* Alternative eraser icon */}
            {/* Body of a tilted eraser (rhomboid) */}
            <path d="M16 3l5 5-9 9-5-5 9-9z" />
            {/* Seam/detail line across the eraser */}
            <path d="M7 12l5 5" />
            {/* Subtle erase baseline */}
            <path d="M2 20h9" />
          </svg>
        </button>
        <button className="btn primary" onClick={onUndo} title="Undo last change" aria-label="Undo last change" disabled={!canUndo}>
          &#9851; Undo
        </button>
        <div className={"dropdown" + (formatOpen ? ' open' : '')} ref={dropdownRef}>
          <button
            className="btn primary"
            title="Insert formatting"
            aria-haspopup="listbox"
            aria-expanded={formatOpen}
            onClick={() => {
              setTableOpen(false);
              setImagesOpen(false);
              setFormatOpen((v) => !v);
            }}
          >
            🅑 Format ▾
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
        <HeadersMenu
          open={headersOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setFootnotesOpen(false);
            setLinksOpen(false);
            setMermaidOpen(false);
            setExportOpen(false);
            setHeadersOpen((v) => !v);
          }}
          onRequestClose={() => setHeadersOpen(false)}
          containerRef={headersRef}
          onInsertHeader={(md) => onInsertImage(md)}
        />
        {/* Table dropdown (extracted) */}
        <TableMenu
          open={tableOpen}
          onToggle={() => {
            setFormatOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setTableOpen((v) => !v);
          }}
          onRequestClose={() => setTableOpen(false)}
          containerRef={tableRef}
          onInsertTable={onInsertTable}
        />
        {/* Images dropdown (extracted) */}
        <IconMenu
          open={iconsOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setTasksOpen(false);
            setIconsOpen((v) => !v);
          }}
          onRequestClose={() => setIconsOpen(false)}
          containerRef={iconsRef}
          onInsertIcon={(icon) => {
            // Insert icon at cursor using same logic as images
            onInsertImage(icon);
          }}
        />
        <ImagesMenu
          open={imagesOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setLinksOpen(false);
            setMermaidOpen(false);
            setImagesOpen((v) => !v);
          }}
          onRequestClose={() => setImagesOpen(false)}
          containerRef={imagesRef}
          onInsertImage={onInsertImage}
        />
        <MermaidMenu
          open={mermaidOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setFootnotesOpen(false);
            setLinksOpen(false);
            setExportOpen(false);
            setMermaidOpen((v) => !v);
          }}
          onRequestClose={() => setMermaidOpen(false)}
          containerRef={mermaidRef}
          onInsertMermaid={(md) => onInsertImage(md)}
        />
        <LinksMenu
          open={linksOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setFootnotesOpen(false);
            setMermaidOpen(false);
            setLinksOpen((v) => !v);
          }}
          onRequestClose={() => setLinksOpen(false)}
          containerRef={linksRef}
          onInsertLink={(md) => onInsertImage(md)}
        />
        <TasksMenu
          open={tasksOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setFootnotesOpen(false);
            setTasksOpen((v) => !v);
          }}
          onRequestClose={() => setTasksOpen(false)}
          containerRef={tasksRef}
          onInsertTask={(md) => onInsertImage(md)}
        />
        <FootnotesMenu
          open={footnotesOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setFootnotesOpen((v) => !v);
          }}
          onRequestClose={() => setFootnotesOpen(false)}
          containerRef={footnotesRef}
          onInsertFootnote={(md) => onInsertImage(md)}
        />
        <ExportMenu
          open={exportOpen}
          onToggle={() => {
            setFormatOpen(false);
            setTableOpen(false);
            setImagesOpen(false);
            setIconsOpen(false);
            setTasksOpen(false);
            setFootnotesOpen(false);
            setLinksOpen(false);
            setMermaidOpen(false);
            setExportOpen((v) => !v);
          }}
          onRequestClose={() => setExportOpen(false)}
          containerRef={exportRef}
          onExportPDF={onExportPDF}
          onExportMD={onExportMD}
          onExportTXT={onExportTXT}
          onPrintPreview={onPrintPreview}
        />
      </div>
      <div className="toolbar-right">
        {/* Future actions: export, import, etc. */}
      </div>
    </div>
  );
}
