import { marked } from 'marked';
import DOMPurify, { type Config as DOMPurifyConfig } from 'dompurify';
import { useEffect, useMemo, useRef } from 'react';
import mermaid from 'mermaid';

interface PreviewProps {
  markdown: string;
}

export function Preview({ markdown }: PreviewProps) {

  const containerRef = useRef<HTMLDivElement | null>(null);

  const html = useMemo(() => {
    const raw = marked.parse(markdown ?? '', { async: false }) as string;
    return DOMPurify.sanitize(raw);
  }, [markdown]);

  // Render mermaid diagrams after HTML is injected
  useMermaidRenderer(containerRef, html);

  return (
    <section className="preview">
      <div
        ref={containerRef}
        className="preview-inner"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </section>
  );
}

// Render Mermaid diagrams after HTML updates
export function useMermaidRenderer(rootRef: React.RefObject<HTMLDivElement | null>, html: string) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    // Configure Mermaid for the current theme
    try {
  // Use the theme attribute only; built-in palettes provide colors
      const themeAttr = document.documentElement.getAttribute('data-theme');
      const isLight = themeAttr === 'light';
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        // Preserve Mermaid's built-in palette (e.g., timeline section colors)
        theme: isLight ? 'default' : 'dark',
        themeVariables: {
          // Keep font family consistent with the app, avoid overriding colors
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Noto Sans', 'Helvetica Neue', Arial",
        },
      });
    } catch {
      // ignore re-init errors in HMR
    }

    // Convert <pre><code class="language-mermaid">...</code></pre> into <div class="mermaid">...</div>
    const codeNodes = root.querySelectorAll('code.language-mermaid');
    codeNodes.forEach((code) => {
      const pre = code.parentElement?.tagName.toLowerCase() === 'pre' ? code.parentElement : code;
      const graphCode = code.textContent || '';
      const holder = document.createElement('div');
      holder.className = 'mermaid';
      // track diagram type for post-processing (e.g., ER adjustments in light mode)
      const firstLine = (graphCode.split(/\r?\n/).find((l) => l.trim().length) || '').trim();
      const diagramType = firstLine.split(/\s+/)[0] || '';
      holder.dataset.diagramType = diagramType;
      holder.textContent = graphCode;
      pre.replaceWith(holder);
    });

    // Now render all mermaid nodes inside the preview
    const renderInto = async (el: HTMLElement, code: string) => {
      const id = `mmd-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
      const { svg } = await mermaid.render(id, code);
      const config: DOMPurifyConfig = {
        USE_PROFILES: { svg: true, html: true, svgFilters: true },
        ADD_TAGS: ['style', 'marker', 'pattern', 'foreignObject', 'div', 'span', 'p', 'br', 'tspan'],
        ADD_ATTR: [
          'style', 'class', 'id',
          'viewBox', 'transform', 'x', 'y', 'dx', 'dy', 'width', 'height', 'rx', 'ry', 'xmlns', 'xmlns:xlink', 'xml:space',
          'd', 'points', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r',
          'text-anchor', 'dominant-baseline', 'font-family', 'font-size', 'letter-spacing', 'textLength', 'lengthAdjust', 'alignment-baseline',
          'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'opacity',
          'marker-start', 'marker-mid', 'marker-end', 'markerWidth', 'markerHeight', 'refX', 'refY', 'orient', 'href', 'xlink:href',
          'clip-path', 'mask', 'filter',
          'role', 'aria-label'
        ]
      };
      const safe = DOMPurify.sanitize(svg, config) as unknown as string;
      el.innerHTML = safe as unknown as string;
      // ER high-contrast connectors in light
      const themeAttr = document.documentElement.getAttribute('data-theme');
      const isLight = themeAttr === 'light';
      if (isLight && (el.dataset.diagramType || '').toLowerCase().startsWith('er')) {
        const svgEl = el.querySelector('svg');
        if (svgEl) {
          const selectors = [
            'g.er .relationshipLine',
            'g.er path[marker-end]',
            'g.er path[marker-start]',
            'g.er line',
            'g.er polyline',
            'g.er .edgePaths path'
          ];
          selectors.forEach((sel) => {
            svgEl.querySelectorAll(sel).forEach((p) => {
              (p as SVGElement).setAttribute('stroke', '#000');
              (p as SVGElement).setAttribute('stroke-width', '2');
              (p as SVGElement).setAttribute('stroke-opacity', '1');
            });
          });
          svgEl.querySelectorAll('g.er marker path').forEach((mp) => {
            (mp as SVGElement).setAttribute('fill', '#000');
            (mp as SVGElement).setAttribute('stroke', '#000');
          });
        }
      }
      // Gantt font size bump
      if ((el.dataset.diagramType || '').toLowerCase().startsWith('gantt')) {
        const svgEl = el.querySelector('svg');
        if (svgEl) {
          const FONT_PX = '18px';
          svgEl.querySelectorAll('text, tspan').forEach((node) => {
            const elem = node as SVGElement;
            elem.setAttribute('font-size', FONT_PX);
            const prev = elem.getAttribute('style') || '';
            elem.setAttribute('style', `${prev}; font-size: ${FONT_PX}`.trim());
          });
        }
      }
    };

    const mermaidNodes = root.querySelectorAll('.mermaid');
    if (mermaidNodes.length) {
      mermaidNodes.forEach(async (node) => {
        const el = node as HTMLElement;
        const code = el.textContent || '';
        try {
          await renderInto(el, code);
        } catch (err) {
          el.textContent = code;
        }
      });
    }

    // Re-attempt rendering on container resize (e.g., user drags splitter)
    let resizeTimer: number | null = null;
    const ro = new ResizeObserver(() => {
      if (resizeTimer) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const nodes = root.querySelectorAll('.mermaid');
        nodes.forEach(async (n) => {
          const el = n as HTMLElement;
          const hasSvg = !!el.querySelector('svg');
          const code = el.textContent || '';
          if (!hasSvg && code.trim()) {
            try {
              await renderInto(el, code);
            } catch {
              // keep as code; another resize may succeed
            }
          }
        });
      }, 120);
    });
    ro.observe(root);
    return () => {
      try { ro.disconnect(); } catch {}
      if (resizeTimer) window.clearTimeout(resizeTimer);
    };
  }, [rootRef, html]);
}
