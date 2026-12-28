import { useState, type CSSProperties } from 'react';
import { Icon } from '@/components/Icon';
import { LockIcon, OrgLayout } from '@/features/organization/OrgLayout';
import { dateTimeVi, joinOrg, orgApi, orgCss, orgPage, type ContestStatus, type ContestsResponse, type OrgContest, type Organization } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Cuộc thi Tổ chức | CodeProOJ', css: orgCss() };

const FILTERS: [ContestStatus | 'all', string][] = [['all', 'Tất cả'], ['RUNNING', 'Đang diễn ra'], ['UPCOMING', 'Sắp diễn ra'], ['FINISHED', 'Đã kết thúc']];
const pill = { padding: '3px 10px', borderRadius: 9999, fontSize: '.75rem', fontWeight: 700 };
const STATUS_BADGE: Record<ContestStatus, [string, CSSProperties]> = {
  RUNNING: ['ĐANG DIỄN RA', { background: 'rgba(16,185,129,.15)', color: 'var(--color-success)', border: '1px solid #10b981' }],
  UPCOMING: ['SẮP MỞ', { background: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', color: 'var(--color-primary)', border: '1px solid var(--color-primary)' }],
  FINISHED: ['ĐÃ KẾT THÚC', { background: 'rgba(148,163,184,.15)', color: 'var(--color-text-muted)', border: '1px solid #64748b' }],
};
const message = { textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' } as const;

function ContestCard({ contest }: { contest: OrgContest }) {
  const [label, style] = STATUS_BADGE[contest.status];
  const key = encodeURIComponent(contest.key);
  return (
    <div className="card" style={{ padding: '1.5rem', borderRadius: 12, background: 'var(--color-surface)', border: '1px solid var(--color-card-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem', flexWrap: 'wrap' }}>
      <div style={{ flex: 1, minWidth: 280 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.65rem', marginBottom: '.4rem' }}>
          <h4 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-text)', margin: 0 }} translate="no">{contest.name}</h4>
          <span style={{ ...pill, ...style }}>{label}</span>
          {contest.is_rated && <span style={{ background: 'rgba(239,68,68,.12)', color: 'var(--color-danger)', fontSize: '.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>RATED</span>}
        </div>
        <p style={{ fontSize: '.88rem', color: 'var(--color-text-secondary)', marginBottom: '.65rem', lineHeight: 1.5 }} translate={contest.description ? 'no' : undefined}>
          {contest.description || 'Kỳ thi lập trình thuật toán chính thức do tổ chức phát động.'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', fontSize: '.82rem', color: 'var(--color-text-muted)', flexWrap: 'wrap' }}>
          <span>⏱️ Thời lượng: <strong>{`${contest.duration_minutes} phút`}</strong></span>
          <span>📝 <strong>{contest.problems_count}</strong> bài toán</span>
          <span>👥 <strong>{contest.participants_count}</strong> thí sinh tham gia</span>
          <span>{`Bắt đầu: ${dateTimeVi(contest.start_time)}`}</span>
        </div>
      </div>
      <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center' }}>
        <a href={`/contests/${key}/scoreboard`} className="btn-org-outline" style={{ padding: '.6rem 1.1rem' }}>Bảng điểm</a>
        <a href={`/contests/${key}`} className="btn-org-cta" style={{ padding: '.6rem 1.4rem' }}>Xem kỳ thi &rarr;</a>
      </div>
    </div>
  );
}

function Locked({ slug, org, name }: { slug: string; org: Organization | null; name?: string }) {
  const orgName = org?.short_name || org?.name || name || 'Tổ chức';
  return (
    <div className="card" style={{ textAlign: 'center', padding: '3.5rem 2rem', borderRadius: 16, background: 'linear-gradient(180deg, color-mix(in srgb, var(--color-card) 70%, transparent) 0%, color-mix(in srgb, var(--color-card) 95%, transparent) 100%)', border: '1px solid color-mix(in srgb, var(--color-accent) 35%, transparent)', boxShadow: '0 12px 32px -4px rgba(0,0,0,0.5)' }}>
      <div style={{ width: 76, height: 76, borderRadius: '50%', background: 'color-mix(in srgb, var(--color-accent) 15%, transparent)', border: '2px solid color-mix(in srgb, var(--color-accent) 40%, transparent)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto', color: 'var(--color-accent)' }}>
        <LockIcon size={38} />
      </div>
      <h3 style={{ fontSize: '1.55rem', fontWeight: 800, color: 'var(--color-text)', marginBottom: '0.75rem' }}>Cuộc Thi Nội Bộ Của Tổ Chức</h3>
      <p style={{ fontSize: '0.96rem', color: 'var(--color-text-muted)', maxWidth: 540, margin: '0 auto 2rem auto', lineHeight: 1.65 }}>
        Các cuộc thi này là quyền lợi dành riêng cho thành viên của <strong translate="no">{orgName}</strong>. Danh sách bài thi và bảng xếp hạng chỉ hiển thị khi bạn là thành viên chính thức.
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <button type="button" onClick={() => void joinOrg(slug)} className="btn-org-cta" style={{ padding: '0.75rem 2.2rem', fontSize: '1rem', borderRadius: 10, boxShadow: '0 4px 16px color-mix(in srgb, var(--color-primary) 45%, transparent)', cursor: 'pointer' }}>
          <Icon name="plus" /> Tham Gia Tổ Chức Để Mở Khóa
        </button>
        <a href={orgPage(slug, 'overview')} className="btn-org-outline" style={{ padding: '0.75rem 1.6rem', fontSize: '1rem', borderRadius: 10, textDecoration: 'none' }}>Quay lại Tổng quan</a>
      </div>
      <div style={{ marginTop: '1.75rem', fontSize: '0.82rem', color: 'var(--color-text-dim)' }}>Sau khi bấm tham gia, các cuộc thi nội bộ sẽ tự động xuất hiện ngay lập tức.</div>
    </div>
  );
}

function Contests({ slug, org }: { slug: string; org: Organization | null }) {
  const [filter, setFilter] = useState<ContestStatus | 'all'>('all');
  const list = useApi<ContestsResponse>(orgApi(slug, 'contests/'));
  const body = list.data;
  const locked = body && (body.requires_membership || body.is_member === false);
  const contests = body?.data || [];
  const visible = filter === 'all' ? contests : contests.filter(contest => contest.status === filter);
  return (
    <div className="org-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 className="org-panel-title">
          {`Cuộc Thi Của Tổ Chức (${locked ? `Khóa (${body!.total_contests || 0})` : contests.length})`}
          {!locked && body?.member_role && <span style={{ fontSize: '.76rem', fontWeight: 700, padding: '3px 10px', borderRadius: 9999, background: 'rgba(16,185,129,.15)', color: 'var(--color-success)', border: '1px solid rgba(16,185,129,.3)', marginLeft: '.75rem' }}>✓ Đã mở khóa cho thành viên</span>}
        </h3>
        {!locked && (
          <div style={{ display: 'flex', gap: '.5rem' }} role="group" aria-label="Lọc theo trạng thái">
            {FILTERS.map(([value, label]) => (
              <button key={value} type="button" onClick={() => setFilter(value)} aria-pressed={filter === value} className={filter === value ? 'btn-org-cta' : 'btn-org-outline'} style={{ padding: '.4rem .9rem', fontSize: '.82rem' }}>{label}</button>
            ))}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {list.error ? <div role="alert" style={{ ...message, color: 'var(--color-danger)' }}>{list.error.message}</div>
          : !body ? <div role="status" style={message}>Đang tải danh sách kỳ thi...</div>
            : locked ? <Locked slug={slug} org={org} name={body.organization_name} />
              : !visible.length ? <div style={message}>Không có kỳ thi nào trong mục này.</div>
                : visible.map(contest => <ContestCard key={contest.key} contest={contest} />)}
      </div>
    </div>
  );
}

export default function OrganizationContests() {
  return <OrgLayout tab="contests" title={meta.title}>{(slug, org) => <Contests slug={slug} org={org} />}</OrgLayout>;
}
