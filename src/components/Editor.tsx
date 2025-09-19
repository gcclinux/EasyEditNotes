import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { FormatOption } from '../types';

export interface EditorHandle {
  insertAtCursor: (text: string) => void;
  applyFormat: (option: FormatOption) => void;
}

interface EditorProps {
  title: string;
  content: string;
  onChangeTitle: (v: string) => void;
  onChangeContent: (v: string) => void;
}

export const Editor = forwardRef<EditorHandle, EditorProps>(function Editor(
  { title, content, onChangeTitle, onChangeContent },
  ref,
) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const editorRefContainer = useRef<HTMLElement | null>(null);
  const tableChordActiveRef = useRef(false);
  const imagesChordActiveRef = useRef(false);
  const chordTimeoutRef = useRef<number | null>(null);

  // Shared apply helper so we can call from both key handler and imperative handle
  const apply = (option: FormatOption) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const selected = content.slice(start, end);

    function fallbackInner(opt: FormatOption): string {
      switch (opt.type) {
        case 'bold': {
          const md = opt.markdown;
          if (md.startsWith('**') && md.endsWith('**')) return md.slice(2, -2);
          return 'bold text';
        }
        case 'italic': {
          const md = opt.markdown;
          if (md.startsWith('*') && md.endsWith('*')) return md.slice(1, -1);
          return 'italic text';
        }
        case 'strikethrough': {
          const md = opt.markdown;
          if (md.startsWith('~~') && md.endsWith('~~')) return md.slice(2, -2);
          return 'strikethrough text';
        }
        case 'inlineCode': {
          const md = opt.markdown;
          if (md.startsWith('`') && md.endsWith('`')) return md.slice(1, -1);
          return 'inline code';
        }
        default:
          return opt.markdown;
      }
    }

    function wrap(pre: string, post: string) {
      const before = content.slice(0, start);
      const after = content.slice(end);
      const inner = selected || fallbackInner(option);
      const next = `${before}${pre}${inner}${post}${after}`;
      onChangeContent(next);
      requestAnimationFrame(() => {
        const t = textareaRef.current;
        if (!t) return;
        t.focus();
        const effectiveLen = selected ? selected.length : fallbackInner(option).length;
        const pos = start + pre.length + effectiveLen;
        t.selectionStart = t.selectionEnd = pos;
      });
    }

    function transformLines(prefix: string, fallback: string) {
      if (!selected) {
        // insert fallback snippet
        const before = content.slice(0, start);
        const after = content.slice(end);
        const next = `${before}${fallback}${after}`;
        onChangeContent(next);
        requestAnimationFrame(() => {
          const t = textareaRef.current;
          if (!t) return;
          t.focus();
          const pos = start + fallback.length;
          t.selectionStart = t.selectionEnd = pos;
        });
        return;
      }
      const lines = selected.split(/\r?\n/);
      const transformed = lines
        .map((ln) => (ln.trim().length ? `${prefix}${ln}` : ln))
        .join('\n');
      const before = content.slice(0, start);
      const after = content.slice(end);
      const next = `${before}${transformed}${after}`;
      onChangeContent(next);
      requestAnimationFrame(() => {
        const t = textareaRef.current;
        if (!t) return;
        t.focus();
        const pos = start + transformed.length;
        t.selectionStart = t.selectionEnd = pos;
      });
    }

    switch (option.type) {
      case 'bold':
        wrap('**', '**');
        break;
      case 'italic':
        wrap('*', '*');
        break;
      case 'strikethrough':
        wrap('~~', '~~');
        break;
      case 'inlineCode':
        wrap('`', '`');
        break;
      case 'codeBlock': {
        const pre = '```\n';
        const post = '\n```';
        const before = content.slice(0, start);
        const after = content.slice(end);
        const inner = selected || option.markdown.replace(/^```\n?|\n?```$/g, '');
        const next = `${before}${pre}${inner}${post}${after}`;
        onChangeContent(next);
        requestAnimationFrame(() => {
          const t = textareaRef.current;
          if (!t) return;
          t.focus();
          const pos = start + pre.length + inner.length + post.length;
          t.selectionStart = t.selectionEnd = pos;
        });
        break;
      }
      case 'bulletList':
        transformLines('- ', option.markdown);
        break;
      case 'blockquote':
        transformLines('> ', option.markdown);
        break;
      default: {
        // fallback: just insert provided markdown
        const before = content.slice(0, start);
        const after = content.slice(end);
        const next = `${before}${option.markdown}${after}`;
        onChangeContent(next);
        requestAnimationFrame(() => {
          const t = textareaRef.current;
          if (!t) return;
          t.focus();
          const pos = start + option.markdown.length;
          t.selectionStart = t.selectionEnd = pos;
        });
      }
    }
  };

  useImperativeHandle(ref, () => ({
    insertAtCursor: (text: string) => {
      const el = textareaRef.current;
      if (!el) return;
      const start = el.selectionStart ?? content.length;
      const end = el.selectionEnd ?? content.length;
      const before = content.slice(0, start);
      const after = content.slice(end);
      const next = `${before}${text}${after}`;
      onChangeContent(next);
      // restore caret after inserted text
      requestAnimationFrame(() => {
        const t = textareaRef.current;
        if (!t) return;
        t.focus();
        const pos = start + text.length;
        t.selectionStart = t.selectionEnd = pos;
      });
    },
    applyFormat: (option: FormatOption) => apply(option),
  }));

  // Shared key handler to be used from textarea and window listener
  const handleKeyDown = (e: KeyboardEvent) => {
    const ctrlOrMeta = e.ctrlKey || e.metaKey;
    // Table chord handling: Alt+T then 1..4 within short window
    if (tableChordActiveRef.current) {
      if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
        e.preventDefault();
        const idx = parseInt(e.code.replace('Digit', ''), 10);
        const templates = [
          `| Header 1 | Header 2 |\n|----------|----------|\n| Cell 1   | Cell 2   |\n| Cell 3   | Cell 4   |\n\n`,
          `| Header 1 | Header 2 | Header 3 |\n|----------|----------|----------|\n| Cell 1   | Cell 2   | Cell 3   |\n| Cell 4   | Cell 5   | Cell 6   |\n| Cell 7   | Cell 8   | Cell 9   |\n\n`,
          `| Task | Status | Priority | Due Date |\n|------|--------|----------|----------|\n| Task 1 | In Progress | High | 2024-01-15 |\n| Task 2 | Completed | Medium | 2024-01-10 |\n| Task 3 | Pending | Low | 2024-01-20 |\n\n`,
          `| Feature | Option A | Option B | Option C |\n|---------|----------|----------|----------|\n| Price | $10 | $15 | $20 |\n| Quality | Good | Better | Best |\n| Support | Basic | Standard | Premium |\n\n`,
        ];
        const tpl = templates[idx - 1];
        // Insert directly at cursor
        const el = textareaRef.current;
        if (el) {
          const s = el.selectionStart ?? content.length;
          const en = el.selectionEnd ?? content.length;
          const next = `${content.slice(0, s)}${tpl}${content.slice(en)}`;
          onChangeContent(next);
          requestAnimationFrame(() => {
            const t = textareaRef.current;
            if (!t) return;
            t.focus();
            const pos = s + tpl.length;
            t.selectionStart = t.selectionEnd = pos;
          });
        }
      }
      // Clear chord state regardless
      tableChordActiveRef.current = false;
      if (chordTimeoutRef.current) {
        window.clearTimeout(chordTimeoutRef.current);
        chordTimeoutRef.current = null;
      }
      return;
    }
    // Images chord handling: Alt+I then 1..0 (1..9 and 0 for 10) within window
    if (imagesChordActiveRef.current) {
      if ([
        'Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Digit7','Digit8','Digit9','Digit0'
      ].includes(e.code)) {
        e.preventDefault();
        const idxStr = e.code === 'Digit0' ? '10' : e.code.replace('Digit', '');
        const idx = parseInt(idxStr, 10);
        const templates = [
          `![Alt text](image-url.jpg)`,
          `![Alt text](image-url.jpg "Image title")`,
          `![Alt text][image-ref]\n\n[image-ref]: image-url.jpg "Optional title"`,
          `<div align="center">\n\n![Alt text](image-url.jpg)\n\n</div>`,
          `![Alt text](image-url.jpg)\n*Figure 1: Image caption goes here*`,
          `[![Alt text](image-url.jpg)](link-url)`,
          `[link text](https://example.com)`,
          `[link text][ref]\n\n[ref]: https://example.com "Optional title"`,
          `<https://example.com>`,
          `[link text](https://example.com "Link title")`,
        ];
        const tpl = templates[idx - 1];
        if (tpl) {
          const el = textareaRef.current;
          if (el) {
            const s = el.selectionStart ?? content.length;
            const en = el.selectionEnd ?? content.length;
            const next = `${content.slice(0, s)}${tpl}${content.slice(en)}`;
            onChangeContent(next);
            requestAnimationFrame(() => {
              const t = textareaRef.current;
              if (!t) return;
              t.focus();
              const pos = s + tpl.length;
              t.selectionStart = t.selectionEnd = pos;
            });
          }
        }
      }
      imagesChordActiveRef.current = false;
      if (chordTimeoutRef.current) {
        window.clearTimeout(chordTimeoutRef.current);
        chordTimeoutRef.current = null;
      }
      return;
    }
    // Start Alt+T chord for tables (avoid browser Ctrl+T new tab)
    if (e.altKey && e.code === 'KeyT') {
      e.preventDefault();
      tableChordActiveRef.current = true;
      imagesChordActiveRef.current = false;
      if (chordTimeoutRef.current) window.clearTimeout(chordTimeoutRef.current);
      chordTimeoutRef.current = window.setTimeout(() => {
        tableChordActiveRef.current = false;
        chordTimeoutRef.current = null;
      }, 1500);
      return;
    }
    // Start Alt+I chord for images/links
    if (e.altKey && e.code === 'KeyI') {
      e.preventDefault();
      imagesChordActiveRef.current = true;
      tableChordActiveRef.current = false;
      if (chordTimeoutRef.current) window.clearTimeout(chordTimeoutRef.current);
      chordTimeoutRef.current = window.setTimeout(() => {
        imagesChordActiveRef.current = false;
        chordTimeoutRef.current = null;
      }, 1500);
      return;
    }
    if (!ctrlOrMeta) return;
    // Use e.code for layout-agnostic detection
    const code = e.code;
    if (code === 'KeyB' && !e.shiftKey) {
      e.preventDefault();
      apply({ type: 'bold', label: 'Bold', markdown: '**bold text**' });
    } else if (code === 'KeyI' && !e.shiftKey) {
      e.preventDefault();
      apply({ type: 'italic', label: 'Italic', markdown: '*italic text*' });
    } else if (code === 'KeyX' && e.shiftKey) {
      e.preventDefault();
      apply({ type: 'strikethrough', label: 'Strikethrough', markdown: '~~strikethrough text~~' });
    } else if (code === 'Backquote' && !e.shiftKey) {
      e.preventDefault();
      apply({ type: 'inlineCode', label: 'Inline Code', markdown: '`inline code`' });
    } else if (code === 'Backquote' && e.shiftKey) {
      e.preventDefault();
      apply({ type: 'codeBlock', label: 'Code Block', markdown: '```\ncode block\n```' });
    } else if (code === 'KeyL' && !e.shiftKey) {
      e.preventDefault();
      apply({ type: 'bulletList', label: 'Bullet List', markdown: '- List Item 1\n  - Nested Item 1\n  - Nested Item 2' });
    } else if (code === 'KeyQ' && !e.shiftKey) {
      e.preventDefault();
      apply({ type: 'blockquote', label: 'Blockquote', markdown: '> Quote Level 1\n>> Quote Level 2' });
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Only handle when focus is inside the editor container
      const root = editorRefContainer.current;
      if (!root) return;
      const active = document.activeElement as Node | null;
      if (active && root.contains(active)) {
        if (e.defaultPrevented) return;
        handleKeyDown(e);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [content]);

  return (
    <section className="editor" ref={editorRefContainer}>
      <input
        className="title-input"
        value={title}
        onChange={(e) => onChangeTitle(e.target.value)}
        placeholder="Note title"
      />
      <textarea
        ref={textareaRef}
        className="content-textarea"
        value={content}
        onChange={(e) => onChangeContent(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          handleKeyDown(e.nativeEvent);
        }}
        placeholder="# Start writing markdown..."
      />
    </section>
  );
});

// Add a window-level keydown listener to capture shortcuts when focus is inside the editor (e.g., in the title input)
export function useEditorGlobalShortcuts(
  containerRef: React.RefObject<HTMLElement>,
  handler: (e: KeyboardEvent) => void,
) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const root = containerRef.current;
      if (!root) return;
      const active = document.activeElement as Node | null;
      if (active && root.contains(active)) {
        handler(e);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [containerRef, handler]);
}
