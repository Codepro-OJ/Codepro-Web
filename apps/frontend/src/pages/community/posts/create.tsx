import { useState } from 'react';
import { CommunityPage, Field, LINKS, SideMenu, TWO_COLUMNS, communityCss } from '@/features/community/Layout';
import { communityId } from '@/features/community/links';
import { COMMUNITY_API, postUrl, type CommunityResponse } from '@/features/community/model';
import { api } from '@/lib/api';
import { t } from '@/lib/i18n';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Soạn Thảo Bài Viết Mới | CodeProOJ Community', css: communityCss('feed') };

export default function CreatePost() {
  const [title, setTitle] = useState('');
  const [tags, setTags] = useState('');
  const [content, setContent] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!title.trim() || !content.trim()) return alert(t('Vui lòng nhập đầy đủ tiêu đề và nội dung bài viết!'));
    setBusy(true);
    try {
      const result = await api<CommunityResponse<{ id: number }>>(`${COMMUNITY_API}/posts`, {
        method: 'POST', body: { title: title.trim(), content: content.trim(), tags: tags.split(',').map(tag => tag.trim()).filter(Boolean) },
      });
      alert(t('Đăng bài viết thành công!'));
      location.href = postUrl(communityId(result.data.id));
    } catch (error) {
      alert(t((error as Error).message));
      setBusy(false);
    }
  };

  return (
    <CommunityPage layoutStyle={TWO_COLUMNS} left={<>
      <SideMenu title="Menu" links={[{ ...LINKS.home, label: 'Hủy & Về Feed', back: true }]} />
      <div className="comm-sidebar-card">
        <div className="comm-sidebar-title">Quy định đăng bài</div>
        <ul style={{ fontSize: '0.82rem', color: 'var(--color-text-muted)', lineHeight: 1.6, paddingLeft: '1.1rem', margin: 0 }}>
          <li>Nội dung liên quan đến giải thuật, lập trình thi đấu, kinh nghiệm học tập.</li>
          <li>Định dạng code rõ ràng trong khối markdown.</li>
          <li>Không chia sẻ lời giải trực tiếp khi cuộc thi đang diễn ra.</li>
        </ul>
      </div>
    </>}>
      <main className="comm-main">
        <div className="comm-card">
          <h1 style={{ fontSize: '1.5rem', color: 'var(--color-text)', fontWeight: 800, marginBottom: '1.25rem' }}>Viết bài</h1>
          <Field id="postTitle" label="Tiêu đề bài viết:">
            <input type="text" id="postTitle" placeholder="Ví dụ: Hướng dẫn kỹ thuật chặt nhị phân trên tập kết quả..." className="comm-composer-input" style={{ minHeight: 'auto' }} value={title} onChange={event => setTitle(event.target.value)} />
          </Field>
          <Field id="postTags" label="Thẻ phân loại (ngăn cách bởi dấu phẩy):">
            <input type="text" id="postTags" placeholder="cpp, binary-search, algorithms, optimization" className="comm-composer-input" style={{ minHeight: 'auto' }} value={tags} onChange={event => setTags(event.target.value)} />
          </Field>
          <Field id="postContent" label="Nội dung bài viết (Markdown & KaTeX):" last>
            <textarea id="postContent" placeholder="Nhập nội dung bài viết, phân tích thuật toán, code mẫu..." className="comm-composer-input" style={{ minHeight: 280 }} value={content} onChange={event => setContent(event.target.value)} />
          </Field>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
            <a href={LINKS.home.href} className="comm-btn-act" style={{ textDecoration: 'none', padding: '0.6rem 1rem' }}>Hủy</a>
            <button type="button" className="comm-btn-primary" disabled={busy} onClick={submit}>{busy ? 'Đang lưu bài viết...' : 'Xuất bản bài viết'}</button>
          </div>
        </div>
      </main>
    </CommunityPage>
  );
}
