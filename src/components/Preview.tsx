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

    // Cache last rendered SVG per element to avoid thrashing during quick resizes
    const renderCache = new WeakMap<HTMLElement, { src: string; theme: string | null; width: number; safe: string }>();

    // Configure Mermaid for the current theme
    try {
      const themeAttr = document.documentElement.getAttribute('data-theme');
      const isLight = themeAttr === 'light';
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: isLight ? 'default' : 'dark',
        themeVariables: {
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Noto Sans', 'Helvetica Neue', Arial",
        },
      });
    } catch {
      // ignore re-init errors in HMR
    }

    // Convert code blocks to mermaid holders and store original source
    const codeNodes = root.querySelectorAll('code.language-mermaid');
    codeNodes.forEach((code) => {
      const pre = code.parentElement?.tagName.toLowerCase() === 'pre' ? code.parentElement : code;
      const graphCode = code.textContent || '';
      const holder = document.createElement('div');
      holder.className = 'mermaid';
      const firstLine = (graphCode.split(/\r?\n/).find((l) => l.trim().length) || '').trim();
      const diagramType = firstLine.split(/\s+/)[0] || '';
      holder.dataset.diagramType = diagramType;
      holder.dataset.mmdSource = graphCode;
      holder.textContent = graphCode;
      pre.replaceWith(holder);
    });

    // Helper to render SVG into element and post-process
    const renderInto = async (el: HTMLElement, code: string) => {
      const themeAttrNow = document.documentElement.getAttribute('data-theme');
      const widthNow = (el.parentElement || el).getBoundingClientRect().width;
      const cached = renderCache.get(el);
      if (cached && cached.src === code && cached.theme === themeAttrNow && Math.abs(cached.width - widthNow) < 2) {
        // Reuse cached safe SVG
        el.innerHTML = cached.safe;
        return;
      }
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

      // Post-process ER diagrams for visibility in light theme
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

      // Post-process Gantt diagrams to increase readability
      if ((el.dataset.diagramType || '').toLowerCase().startsWith('gantt')) {
        const svgEl = el.querySelector('svg');
        if (svgEl) {
          const FONT_PX = '14px';
          svgEl.querySelectorAll('text, tspan').forEach((node) => {
            const elem = node as SVGElement;
            elem.setAttribute('font-size', FONT_PX);
            const prev = elem.getAttribute('style') || '';
            elem.setAttribute('style', `${prev}; font-size: ${FONT_PX}`.trim());
          });
        }
      }

      // Update cache with final HTML (including post-processing)
      renderCache.set(el, { src: code, theme: themeAttrNow, width: widthNow, safe: el.innerHTML });
    };

    // Initial render
    const mermaidNodes = root.querySelectorAll('.mermaid');
    if (mermaidNodes.length) {
      mermaidNodes.forEach(async (node) => {
        const el = node as HTMLElement;
        const code = el.dataset.mmdSource || el.textContent || '';
        try {
          await renderInto(el, code);
        } catch {
          el.textContent = code;
        }
      });
    }

    // Debounced re-render function reused by resize and theme change
    let debounceTimer: number | null = null;
    const rerenderAll = (delay = 150) => {
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(async () => {
        // Ensure any raw code blocks are converted back to .mermaid holders
        const codeNodes = root.querySelectorAll('code.language-mermaid');
        codeNodes.forEach((code) => {
          const pre = code.parentElement?.tagName.toLowerCase() === 'pre' ? code.parentElement : code;
          const graphCode = code.textContent || '';
          const holder = document.createElement('div');
          holder.className = 'mermaid';
          const firstLine = (graphCode.split(/\r?\n/).find((l) => l.trim().length) || '').trim();
          const diagramType = firstLine.split(/\s+/)[0] || '';
          holder.dataset.diagramType = diagramType;
          holder.dataset.mmdSource = graphCode;
          holder.textContent = graphCode;
          pre.replaceWith(holder);
        });

        const nodes = root.querySelectorAll('.mermaid');
        for (const n of Array.from(nodes)) {
          const el = n as HTMLElement;
          const src = el.dataset.mmdSource || '';
          if (!src.trim()) continue;
          try {
            await renderInto(el, src);
          } catch {
            // keep current content (either svg or code); try again on next event
          }
        }
      }, delay);
    };

    // Re-render on container resize (e.g., user drags splitter)
    const ro = new ResizeObserver(() => rerenderAll(180));
    ro.observe(root);

    // Re-render on theme changes (light/dark)
    const themeTarget = document.documentElement;
    const mo = new MutationObserver((muts) => {
      for (const m of muts) {
        if (m.type === 'attributes' && m.attributeName === 'data-theme') {
          try {
            const isLight = themeTarget.getAttribute('data-theme') === 'light';
            mermaid.initialize({
              startOnLoad: false,
              securityLevel: 'strict',
              theme: isLight ? 'default' : 'dark',
              themeVariables: {
                fontFamily:
                  "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, 'Noto Sans', 'Helvetica Neue', Arial",
              },
            });
          } catch {}
          rerenderAll(80);
        }
      }
    });
    mo.observe(themeTarget, { attributes: true, attributeFilter: ['data-theme'] });

    return () => {
      try { ro.disconnect(); } catch {}
      try { mo.disconnect(); } catch {}
      if (debounceTimer) window.clearTimeout(debounceTimer);
    };
  }, [rootRef, html]);
}
