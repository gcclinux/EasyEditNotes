import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { useMemo } from 'react';

interface PreviewProps {
  markdown: string;
}

export function Preview({ markdown }: PreviewProps) {
  const html = useMemo(() => {
    const raw = marked.parse(markdown ?? '', { async: false }) as string;
    return DOMPurify.sanitize(raw);
  }, [markdown]);

  return (
    <section className="preview">
      <div className="preview-inner" dangerouslySetInnerHTML={{ __html: html }} />
    </section>
  );
}
