import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { CommunityPage, LINKS, SideMenu, TWO_COLUMNS, communityCss, muted } from '@/features/community/Layout';
import { communityLink } from '@/features/community/links';
import { COMMUNITY_API, type CommunityResponse, type Notification, type Objects } from '@/features/community/model';
import { api, useApi } from '@/lib/api';
import { getToken, loginUrl } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Thông Báo Tương Tác | CodeProOJ Community', css: communityCss() };

const ICONS: Record<string, string> = { comment: '💬', reply: '↩️', reaction: '👍' };

function Item({ item }: { item: Notification }) {
  const link = communityLink(item.link);
  return (
    <div style={{ padding: '1rem', borderBottom: '1px solid var(--color-border-subtle)', background: item.is_read ? 'transparent' : 'rgba(59, 130, 246, 0.05)', display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
      <div style={{ fontSize: '1.2rem' }} aria-hidden="true">{ICONS[item.notification_type] || '🔔'}</div>
      <div style={{ flex: 1 }}>
        <div translate="no" style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '0.92rem', marginBottom: '0.2rem' }}>{item.title}</div>
        <div translate="no" style={{ fontSize: '0.86rem', color: 'var(--color-text-secondary)', lineHeight: 1.4 }}>{item.message}</div>
        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-dim)', marginTop: '0.4rem' }}>{formatDate(item.created_at)}</div>
      </div>
      {link && <a href={link} className="comm-btn-primary" style={{ padding: '0.3rem 0.75rem', fontSize: '0.78rem' }}>Xem</a>}
    </div>
  );
}

export default function Notifications() {
  const list = useApi<CommunityResponse<Objects<Notification>>>(`${COMMUNITY_API}/notifications`);
  const [busy, setBusy] = useState(false);
  const items = list.data?.data.objects;
  const signedOut = list.error?.status === 401 || list.error?.status === 403 || (!getToken() && list.error);

  const readAll = async () => {
    setBusy(true);
    try {
      await api(`${COMMUNITY_API}/notifications/read-all`, { method: 'POST' });
      await list.reload();
    } catch (error) {
      alert(t((error as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <CommunityPage layoutStyle={TWO_COLUMNS} left={<SideMenu title="Menu Cộng đồng" links={[LINKS.home, LINKS.forum, LINKS.groups, { ...LINKS.notifications, active: true }]} />}>
      <main className="comm-main">
        <div className="comm-card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1.25rem', borderBottom: '1px solid var(--comm-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ fontSize: '1.3rem', color: 'var(--color-text)', fontWeight: 700, margin: 0 }}><Icon name="bell" /> Thông báo</h1>
            <button type="button" className="comm-btn-act" style={{ background: 'var(--color-card)', fontSize: '0.8rem' }} disabled={busy || !items?.length} onClick={readAll}>✓ Đánh dấu tất cả đã đọc</button>
          </div>
          <div aria-live="polite">
            {signedOut ? <div style={{ ...muted, textAlign: 'center' }}>Vui lòng <a href={loginUrl()} style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>đăng nhập</a> để xem thông báo.</div>
              : list.error ? <div role="alert" style={muted}>{`Không thể tải thông báo: ${list.error.message}`}</div>
                : !items ? <div style={{ ...muted, textAlign: 'center' }}>Đang tải thông báo...</div>
                  : !items.length ? <div style={{ ...muted, color: 'var(--color-text-dim)', textAlign: 'center' }}>Bạn không có thông báo mới nào.</div>
                    : items.map(item => <Item key={item.id} item={item} />)}
          </div>
        </div>
      </main>
    </CommunityPage>
  );
}
