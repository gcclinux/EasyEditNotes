import type { RefObject } from 'react';

export interface ImagesMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertImage: (markdown: string) => void;
}

export function ImagesMenu({ open, onToggle, onRequestClose, containerRef, onInsertImage }: ImagesMenuProps) {
  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert images and links"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        &#9734; Images ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {[
          // Image templates
          { name: '♖ Basic Image', shortcut: 'Alt+I+1', description: 'Embed an image with alt text', markdown: `![Alt text](/src/assets/easyeditnotes.svg)` },
          { name: '♖ Image with Title', shortcut: 'Alt+I+2', description: 'Image with title tooltip', markdown: `![Alt text](/src/assets/easyeditnotes.svg "Image title")` },
          { name: '♖ Reference Style Image', shortcut: 'Alt+I+3', description: 'Reference-style image with definition', markdown: `![Alt text][image-ref]\n\n[image-ref]: /src/assets/easyeditnotes.svg "Optional title"` },
          { name: '♖ Centered Image', shortcut: 'Alt+I+4', description: 'Center an image using HTML wrapper', markdown: `<div align="center">\n\n![Alt text](/src/assets/easyeditnotes.svg)\n\n</div>` },
          { name: '♖ Image with Caption', shortcut: 'Alt+I+5', description: 'Image followed by an italic caption', markdown: `![Alt text](/src/assets/easyeditnotes.svg)\n*Figure 1: Image caption goes here*` },
          { name: '♖ Linked Image', shortcut: 'Alt+I+6', description: 'Make image clickable with a link', markdown: `[![Alt text](/src/assets/easyeditnotes.svg)](link-url)` },
          // Divider marker
          { name: '__DIVIDER__', shortcut: '', description: '', markdown: '' },
          // Link templates
          { name: '♖ Basic Link', shortcut: 'Alt+I+7', description: 'Insert an inline link', markdown: `[link text](https://example.com)` },
          { name: '♖ Reference Link', shortcut: 'Alt+I+8', description: 'Reference-style link with definition', markdown: `[link text][ref]\n\n[ref]: https://example.com "Optional title"` },
          { name: '♖ Auto Link', shortcut: 'Alt+I+9', description: 'Auto-link a URL with angle brackets', markdown: `<https://example.com>` },
          { name: '♖ Link with Title', shortcut: 'Alt+I+0', description: 'Inline link with title tooltip', markdown: `[link text](https://example.com "Link title")` },
        ].map((tpl, idx, arr) => (
          tpl.name === '__DIVIDER__' ? (
            <div key={`div-${idx}`} className="dropdown-divider" />
          ) : (
            <li key={tpl.name} role="option">
              <button className="dropdown-item" onClick={() => onInsertImage(tpl.markdown)}>
                <span className="item-label">{tpl.name}</span>
                {tpl.shortcut && <span className="item-shortcut">{tpl.shortcut}</span>}
              </button>
              {tpl.description && (
                <div className="dropdown-subtext"><em>{tpl.description}</em></div>
              )}
              {idx < arr.length - 1 && arr[idx + 1]?.name !== '__DIVIDER__' && <div className="dropdown-divider" />}
            </li>
          )
        ))}
      </ul>
    </div>
  );
}
