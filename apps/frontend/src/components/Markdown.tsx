import DOMPurify from 'dompurify';
import { marked } from 'marked';
import { useEffect, useMemo, useRef } from 'react';
import { loadScript } from '@/lib/format';

declare global {
  interface Window { MathJax?: any }
}

async function typeset(element: HTMLElement) {
  window.MathJax ??= {
    tex: { inlineMath: [['$', '$'], ['\\(', '\\)']], displayMath: [['$$', '$$'], ['\\[', '\\]']] },
    options: { skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre'] },
    startup: { typeset: false },
  };
  await loadScript('https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js');
  await window.MathJax.startup.promise;
  if (element.isConnected) await window.MathJax.typesetPromise([element]);
}

function addCopyButtons(element: HTMLElement) {
  element.querySelectorAll('pre').forEach(pre => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy-btn';
    button.textContent = 'Sao chép';
    button.style.cssText = 'float:right;margin-bottom:6px';
    button.onclick = async () => {
      await navigator.clipboard.writeText(pre.innerText);
      button.textContent = '✓ Đã chép';
      setTimeout(() => { button.textContent = 'Sao chép'; }, 1500);
    };
    pre.before(button);
  });
}

/** The only place that injects HTML: Markdown is sanitized, then LaTeX is typeset. */
export function Markdown({ source, className = 'markdown-body', copyButtons = false }: { source: string; className?: string; copyButtons?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const html = useMemo(() => DOMPurify.sanitize(marked.parse(source, { async: false }), { USE_PROFILES: { html: true } }), [source]);
  // React must not own these children: MathJax and the copy buttons change them.
  useEffect(() => {
    const element = ref.current!;
    element.innerHTML = html;
    if (copyButtons) addCopyButtons(element);
    if (/[$\\]/.test(source)) typeset(element).catch(error => console.warn('MathJax error:', error));
  }, [html, copyButtons, source]);
  return <div ref={ref} className={className} translate="no" />;
}
