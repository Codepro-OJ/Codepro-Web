import { Component, type ComponentType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { getLang, useLang } from './lib/i18n';

const pages = import.meta.glob<{ default: ComponentType }>('./pages/**/*.tsx');

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="container" role="alert" style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <h1>Trang gặp lỗi</h1>
        <p>Vui lòng tải lại trang. Nếu lỗi vẫn còn, hãy báo cho quản trị viên.</p>
        <button className="btn btn-primary" onClick={() => location.reload()}>Tải lại trang</button>
      </main>
    );
  }
}

// Rendering <Page/> here means a language switch re-renders the whole page.
function App({ Page }: { Page: ComponentType }) {
  useLang();
  return <ErrorBoundary><Page /></ErrorBoundary>;
}

const root = document.getElementById('root')!;
document.documentElement.lang = getLang();
const { default: Page } = await pages[`./pages/${root.dataset.page}.tsx`]();
createRoot(root).render(<App Page={Page} />);
