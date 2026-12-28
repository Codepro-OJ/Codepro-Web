import { useEffect, useState } from 'react';
import { useApi } from '@/lib/api';
import { onInvalidate } from '@/lib/live';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Theo dõi mã nguồn · CodeProOJ',
  // The old page had no theme.js, so the gateway put theme.css and icons.css first.
  css: ['/frontend/css/global/theme.css', '/frontend/css/global/icons.css', '/frontend/css/pages/contest-spectate.css', '/frontend/css/global/site-refresh.css'],
};

/** /api/v2/code-share/<token> (code_share_payload with source). */
interface Share { problem: string; problem_name: string; owner: string; contest: string | null; language: string; source: string; updated_at: string }

const TOKEN = /^[A-Za-z0-9_-]{20,64}$/;

export default function Spectate() {
  const [token] = useState(() => location.pathname.split('/').filter(Boolean).pop() || '');
  const valid = TOKEN.test(token);
  const { data, error, reload } = useApi<{ data: Share }>(valid ? `/api/v2/code-share/${encodeURIComponent(token)}` : null);
  const share = error ? undefined : data?.data;

  useEffect(() => {
    if (!valid) return;
    const timer = setInterval(reload, 5000);
    const stop = onInvalidate(['shares'], reload);
    return () => { clearInterval(timer); stop(); };
  }, [valid, reload]);

  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'referrer';
    meta.content = 'no-referrer';
    document.head.append(meta);
    return () => meta.remove();
  }, []);

  const problem = share ? `${share.problem} · ${share.problem_name}` : 'Đang kết nối…';
  const failure = !valid ? 'Liên kết không hợp lệ.' : error?.message;
  return (
    <>
      <header><strong>CodePro<span>OJ</span> · Spectator</strong><small>Chế độ chỉ xem</small></header>
      <main>
        <div className="heading">
          <div>
            <span className="eyebrow">Đang theo dõi mã nguồn</span>
            <h1 translate="no">{problem}</h1>
            <p>{share ? <><span translate="no">{share.owner}</span>{` đang chia sẻ${share.contest ? ` trong cuộc thi ${share.contest}` : ''} · ${share.language}`}</> : 'Đang tải phiên chia sẻ.'}</p>
          </div>
          <span className={`pill${failure ? ' off' : ''}`}>{failure ? 'Đã ngừng chia sẻ' : share ? 'Đang chia sẻ' : 'Đang kết nối'}</span>
        </div>
        {failure && <div id="error" role="alert">{failure}</div>}
        <section className="panel" aria-label="Mã nguồn được chia sẻ">
          <div className="panel-head">
            <strong>{share && /^PY/i.test(share.language) ? 'main.py' : 'main.cpp'}</strong>
            <small>{share ? `Cập nhật ${new Date(share.updated_at).toLocaleTimeString('vi-VN')}` : '—'}</small>
          </div>
          <pre className="source" aria-live="off" translate="no">{share?.source || ''}</pre>
        </section>
      </main>
      <footer>Liên kết chỉ xem. Mã nguồn tự cập nhật khi người chia sẻ đang viết.</footer>
    </>
  );
}
