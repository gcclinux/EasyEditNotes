import { forwardRef, useImperativeHandle, useRef } from 'react';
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
    applyFormat: (option: FormatOption) => {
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
          const effectiveLen = (selected ? selected.length : fallbackInner(option).length);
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
        default:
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
    },
  }));

  return (
    <section className="editor">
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
        placeholder="# Start writing markdown..."
      />
    </section>
  );
});
