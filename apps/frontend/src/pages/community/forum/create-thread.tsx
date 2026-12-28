import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { CommunityPage, Field, LINKS, SideMenu, TWO_COLUMNS, communityCss } from '@/features/community/Layout';
import { communityId } from '@/features/community/links';
import { COMMUNITY_API, threadUrl, type CommunityResponse, type ForumCategory, type Objects } from '@/features/community/model';
import { api, useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Tạo Chủ Đề Thảo Luận | CodeProOJ Community', css: communityCss('forum') };

export default function CreateThread() {
  // The legacy page hard-coded slugs that may not exist; the server's list is the source of truth.
  const categories = useApi<CommunityResponse<Objects<ForumCategory>>>(`${COMMUNITY_API}/forum/categories`);
  const cats = categories.data?.data.objects || [];
  const [picked, setPicked] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);
  const category = picked || cats[0]?.slug || '';

  const submit = async () => {
    if (!title.trim() || !content.trim()) return alert(t('Vui lòng nhập đầy đủ tiêu đề và nội dung chủ đề!'));
    setBusy(true);
    try {
      const result = await api<CommunityResponse<{ id: number }>>(`${COMMUNITY_API}/forum/threads`, {
        method: 'POST', body: { title: title.trim(), content: content.trim(), category_slug: category },
      });
      alert(t('Tạo chủ đề thành công!'));
      location.href = threadUrl(communityId(result.data.id));
    } catch (error) {
      alert(t((error as Error).message));
      setBusy(false);
    }
  };

  return (
    <CommunityPage layoutStyle={TWO_COLUMNS} left={<SideMenu title="Menu" links={[{ ...LINKS.forum, label: 'Về Diễn đàn', back: true }]} />}>
      <main className="comm-main">
        <div className="comm-card">
          <h1 style={{ fontSize: '1.5rem', color: 'var(--color-text)', fontWeight: 800, marginBottom: '1.25rem' }}><Icon name="plus" /> Chủ đề mới</h1>
          <Field id="threadCategorySelect" label="Chuyên mục diễn đàn:">
            <select id="threadCategorySelect" className="comm-composer-input" style={{ minHeight: 'auto', padding: '0.6rem' }} value={category} disabled={!cats.length} onChange={event => setPicked(event.target.value)}>
              {!cats.length && <option value="">{categories.error ? `Không tải được chuyên mục: ${categories.error.message}` : categories.loading ? 'Đang tải chuyên mục...' : 'Chưa có chuyên mục nào'}</option>}
              {cats.map(cat => <option key={cat.slug} value={cat.slug} translate="no">{cat.name}</option>)}
            </select>
          </Field>
          <Field id="threadTitleInput" label="Tiêu đề chủ đề:">
            <input type="text" id="threadTitleInput" placeholder="Ví dụ: Xin tài liệu học Dynamic Programming Tree..." className="comm-composer-input" style={{ minHeight: 'auto' }} value={title} onChange={event => setTitle(event.target.value)} />
          </Field>
          <Field id="threadContentInput" label="Nội dung chi tiết & câu hỏi:" last>
            <textarea id="threadContentInput" placeholder="Mô tả chi tiết thắc mắc của bạn, đoạn code gặp lỗi..." className="comm-composer-input" style={{ minHeight: 220 }} value={content} onChange={event => setContent(event.target.value)} />
          </Field>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <a href={LINKS.forum.href} className="comm-btn-act" style={{ textDecoration: 'none', padding: '0.6rem 1rem' }}>Hủy</a>
            <button type="button" className="comm-btn-primary" disabled={busy || !category} onClick={submit}>{busy ? 'Đang đăng...' : 'Đăng chủ đề'}</button>
          </div>
        </div>
      </main>
    </CommunityPage>
  );
}
