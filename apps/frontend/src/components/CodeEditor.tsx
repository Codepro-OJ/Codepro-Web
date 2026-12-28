import { useEffect, useRef, useState } from 'react';
import { loadScript } from '@/lib/format';
import { t } from '@/lib/i18n';
import { LANGUAGES, TEMPLATES } from '@/lib/languages';

const MONACO = 'https://cdn.jsdelivr.net/npm/monaco-editor@0.45.0/min/vs';

declare global {
  interface Window { monaco?: any; require?: any }
}

async function loadMonaco() {
  if (window.monaco) return window.monaco;
  await loadScript(`${MONACO}/loader.js`);
  window.require.config({ paths: { vs: MONACO } });
  await new Promise((resolve, reject) => window.require(['vs/editor/editor.main'], resolve, reject));
  return window.monaco;
}

/** Source code and language of one problem, with a local draft per language. */
export function useCodeDraft(problem: string) {
  const [language, setLanguageState] = useState('CPP17');
  const [code, setCode] = useState(() => localStorage.getItem(`draft_${problem}_CPP17`) || TEMPLATES.CPP17);
  const [saved, setSaved] = useState(true);
  const stored = useRef({ language, code });

  useEffect(() => {
    if (stored.current.language === language && stored.current.code === code) {
      setSaved(true);
      return;
    }
    setSaved(false);
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(`draft_${problem}_${language}`, code);
        stored.current = { language, code };
        setSaved(true);
      } catch (error) { console.warn('Lỗi lưu nháp vào LocalStorage:', error); }
    }, 800);
    return () => clearTimeout(timer);
  }, [problem, language, code]);

  // Code the user wrote survives a language switch; an untouched template is swapped.
  const setLanguage = (next: string) => {
    const current = code.trim();
    if (!current || Object.values(TEMPLATES).some(template => template.trim() === current)) setCode(TEMPLATES[next] || '');
    setLanguageState(next);
  };
  return { language, setLanguage, code, setCode, saved };
}

type Props = Omit<ReturnType<typeof useCodeDraft>, 'setLanguage'> & { onSubmit: () => void };

/** Monaco from the CDN, with a plain textarea until (or unless) it loads. */
export function CodeEditor({ language, code, setCode, saved, onSubmit }: Props) {
  const [theme, setTheme] = useState(() => localStorage.getItem('ide_theme') || 'vs-dark');
  const [fontSize, setFontSize] = useState(() => parseInt(localStorage.getItem('ide_font_size') || '', 10) || 14);
  const [fullscreen, setFullscreen] = useState(false);
  const [ready, setReady] = useState(false);
  const [cursor, setCursor] = useState([1, 1]);
  const [toast, setToast] = useState('');
  const container = useRef<HTMLDivElement>(null);
  const editor = useRef<any>(null);
  const latest = useRef({ code, language, theme, fontSize, setCode, onSubmit });
  latest.current = { code, language, theme, fontSize, setCode, onSubmit };

  useEffect(() => {
    let disposed = false;
    loadMonaco().then(monaco => {
      if (disposed) return;
      const now = latest.current;
      editor.current = monaco.editor.create(container.current, {
        value: now.code, language: LANGUAGES[now.language]?.monaco, theme: now.theme, fontSize: now.fontSize,
        fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', Consolas, 'Courier New', monospace",
        fontLigatures: true, automaticLayout: true, tabSize: 4, insertSpaces: true, scrollBeyondLastLine: false,
        minimap: { enabled: true, maxColumn: 72 }, bracketPairColorization: { enabled: true },
        padding: { top: 12, bottom: 12 }, autoClosingBrackets: 'always', autoClosingQuotes: 'always', formatOnPaste: true,
      });
      editor.current.onDidChangeCursorPosition((event: any) => setCursor([event.position.lineNumber, event.position.column]));
      editor.current.onDidChangeModelContent(() => latest.current.setCode(editor.current.getValue()));
      editor.current.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => latest.current.onSubmit());
      setReady(true);
    }).catch(error => console.warn('Không tải được Monaco, dùng trình soạn thảo đơn giản:', error));
    return () => {
      disposed = true;
      editor.current?.getModel()?.dispose();
      editor.current?.dispose();
      editor.current = null;
    };
  }, []);

  useEffect(() => {
    if (editor.current && editor.current.getValue() !== code) editor.current.setValue(code);
  }, [code, ready]);
  useEffect(() => {
    if (ready) window.monaco.editor.setModelLanguage(editor.current.getModel(), LANGUAGES[language]?.monaco || 'cpp');
  }, [language, ready]);
  useEffect(() => {
    localStorage.setItem('ide_theme', theme);
    if (ready) window.monaco.editor.setTheme(theme);
  }, [theme, ready]);
  useEffect(() => {
    localStorage.setItem('ide_font_size', String(fontSize));
    editor.current?.updateOptions({ fontSize });
  }, [fontSize, ready]);
  useEffect(() => {
    document.body.classList.toggle('ide-fullscreen-active', fullscreen);
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setFullscreen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [fullscreen]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const lines = code.split('\n').length;
  const label = LANGUAGES[language]?.short || language;
  const frameClass = `ide-frame${theme === 'vs' ? ' theme-light' : theme === 'hc-black' ? ' theme-hc-black' : ''}${fullscreen ? ' fullscreen-mode' : ''}`;

  return (
    <div className={frameClass} data-theme={theme === 'vs' ? 'light' : 'dark'}>
      <div className="ide-toolbar">
        <div className="ide-toolbar-left">
          <span className="ide-lang-pill">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" /></svg>
            <span>{label}</span>
          </span>
          <span className="ide-autosave-badge"><span className="ide-autosave-dot" /> {saved ? 'Đã lưu nháp' : 'Đang lưu nháp...'}</span>
        </div>
        <div className="ide-toolbar-right">
          <select className="ide-select" title="Giao diện IDE" value={theme} onChange={event => setTheme(event.target.value)}>
            <option value="vs-dark">VS Dark</option>
            <option value="vs">Sáng (Light)</option>
            <option value="hc-black">High Contrast</option>
          </select>
          <select className="ide-select" title="Cỡ chữ" value={fontSize} onChange={event => setFontSize(Number(event.target.value))}>
            {[12, 13, 14, 16, 18].map(size => <option key={size} value={size}>{`${size}px`}</option>)}
          </select>
          <button type="button" className="ide-btn" title="Tự động căn lề (Format)" onClick={() => {
            const action = editor.current?.getAction('editor.action.formatDocument');
            const supported = Boolean(action?.isSupported());
            if (supported) void action.run();
            setToast(supported ? 'Đã định dạng mã nguồn!' : 'Không có formatter tích hợp cho ngôn ngữ này.');
          }}>Định dạng</button>
          <button type="button" className="ide-btn" title="Tải lại code mẫu mặc định" onClick={() => {
            if (code.trim() && !confirm(t('Bạn có muốn tải lại code mẫu? Mã hiện tại sẽ được thay thế.'))) return;
            setCode(TEMPLATES[language] || '');
          }}>Mã mẫu</button>
          <button type="button" className="ide-btn" title="Sao chép toàn bộ code" onClick={() => {
            navigator.clipboard.writeText(code).then(() => setToast('Đã sao chép mã nguồn vào clipboard!'), () => setToast('Không thể sao chép tự động.'));
          }}>Sao chép</button>
          <button type="button" className="ide-btn" title="Xóa toàn bộ code" onClick={() => {
            if (confirm(t('Bạn có chắc chắn muốn xóa toàn bộ mã nguồn đang soạn thảo?'))) setCode('');
          }}>Xóa</button>
          <button type="button" className={`ide-btn btn-fullscreen${fullscreen ? ' ide-fullscreen-exit-btn' : ''}`} title="Mở rộng toàn màn hình (Zen Mode)" onClick={() => setFullscreen(!fullscreen)}>
            {fullscreen ? '⛶ Thu nhỏ (Esc)' : '⛶ Toàn màn hình'}
          </button>
        </div>
      </div>
      <div className="ide-editor-container">
        <div id="monacoEditor" ref={container} style={{ display: ready ? 'block' : 'none' }} />
        {!ready && (
          <div className="ide-fallback-wrapper" style={{ display: 'flex' }}>
            <div className="ide-fallback-gutter" aria-hidden="true" style={{ whiteSpace: 'pre' }}>{Array.from({ length: lines }, (_, index) => index + 1).join('\n')}</div>
            <textarea className="ide-fallback-textarea" aria-label="Mã nguồn" spellCheck={false} style={{ fontSize }} value={code}
              onChange={event => setCode(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
                  event.preventDefault();
                  onSubmit();
                } else if (event.key === 'Tab' && !event.shiftKey) {
                  event.preventDefault();
                  const area = event.currentTarget;
                  area.setRangeText('    ', area.selectionStart, area.selectionEnd, 'end');
                  setCode(area.value);
                }
              }} />
          </div>
        )}
      </div>
      <div className="ide-status-bar">
        <div className="ide-status-left">
          <span className="ide-status-item">{`Ln ${cursor[0]}, Col ${cursor[1]}`}</span>
          <span className="ide-status-item hide-on-mobile">{`${lines} dòng, ${code.length} ký tự`}</span>
        </div>
        <div className="ide-status-right">
          <span className="ide-status-item hide-on-mobile">{label}</span>
          <span className="ide-status-item hide-on-mobile">UTF-8</span>
          <span className="ide-status-item hide-on-mobile">Dấu cách: 4</span>
          <span className="ide-hotkey-hint">Ctrl + Enter để Nộp bài</span>
        </div>
      </div>
      {toast && (
        <div role="status" style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999999, background: 'var(--color-bg-secondary)', color: '#38bdf8', border: '1px solid var(--color-border)', padding: '0.65rem 1.25rem', borderRadius: 8, boxShadow: '0 10px 25px rgba(0,0,0,0.5)', fontSize: '0.85rem', fontWeight: 600 }}>{toast}</div>
      )}
    </div>
  );
}
