import type { RefObject } from 'react';

export interface LinksMenuProps {
  open: boolean;
  onToggle: () => void;
  onRequestClose: () => void;
  containerRef: RefObject<HTMLDivElement | null>;
  onInsertLink: (markdown: string) => void;
}

export function LinksMenu({ open, onToggle, onRequestClose, containerRef, onInsertLink }: LinksMenuProps) {
  const linkTemplates = [
    {
      name: '✎ Inline Link',
      markdown: '[Link text](https://example.com)',
      description: 'Standard inline markdown link',
    },
    {
      name: '✎ Link with Title',
      markdown: '[Link text](https://example.com "Link title")',
      description: 'Inline link that includes a title (tooltip)',
    },
    {
      name: '✎ Reference Style Link',
      markdown: '[Link text][ref-name]\n\n[ref-name]: https://example.com "Optional title"',
      description: 'Reference-style link with separate definition block',
    },
    {
      name: '✎ Auto Link',
      markdown: '<https://example.com>',
      description: 'Angle-bracket autolink',
    },
    {
      name: '✎ Email Link',
      markdown: '[Contact me](mailto:user@example.com)',
      description: 'Mailto link that opens the email client',
    },
    {
      name: '✎ Phone Link',
      markdown: '[Call us](tel:+1234567890)',
      description: 'Telephone link for clickable dialing on supported devices',
    },
    {
      name: '✎ Internal Link',
      markdown: '[Go to section](#section-name)',
      description: 'Anchor link to a heading within the current document',
    },
    {
      name: '✎ Download Link',
      markdown: '[Download file](./path/to/file.pdf)',
      description: 'Relative path link for downloadable assets',
    },
  ];

  return (
    <div className={"dropdown" + (open ? ' open' : '')} ref={containerRef}>
      <button
        className="btn primary"
        title="Insert link examples"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={onToggle}
      >
        &#9736; Links ▾
      </button>
      <ul className="dropdown-menu" role="listbox" onClick={onRequestClose}>
        {linkTemplates.map((tpl, idx) => (
          <li key={tpl.name} role="option">
            <button className="dropdown-item" onClick={() => onInsertLink(tpl.markdown)}>
              <span className="item-label">{tpl.name}</span>
            </button>
            {tpl.description && (
              <div className="dropdown-subtext"><em>{tpl.description}</em></div>
            )}
            {idx < linkTemplates.length - 1 && <div className="dropdown-divider" />}
          </li>
        ))}
      </ul>
    </div>
  );
}
