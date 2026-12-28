import type { ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import { LockIcon, OrgLayout } from '@/features/organization/OrgLayout';
import {
  DIFFICULTY_STYLE, dateVi, joinOrg, orgApi, orgCss, orgPage,
  type Activity, type Announcement, type ContestsResponse, type Envelope, type OrgProblem, type Organization, type Post, type RankRow,
} from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';
import { getTier } from '@/lib/rating';

export const meta: PageMeta = { title: 'Tổng quan Tổ chức | CodeProOJ', css: orgCss({ extra: ['/frontend/css/organization/overview.css'] }) };

const link = { fontSize: '.85rem', color: 'var(--color-primary)', fontWeight: 600 };
const note = { color: 'var(--color-text-muted)', fontSize: '.88rem', textAlign: 'center', padding: '1rem' } as const;

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="org-panel">
      <div className="org-panel-header"><h3 className="org-panel-title">{title}</h3>{action}</div>
      {children}
    </div>
  );
}

/** Loading / error / empty text for one panel, or null when the data can be shown. */
function status(state: { error: { message: string } | null; data: unknown }, loading: string, empty: boolean, emptyText: string): ReactNode {
  if (state.error) return <div role="alert" style={{ ...note, color: 'var(--color-danger)' }}>{state.error.message}</div>;
  if (!state.data) return <div role="status" style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--color-text-muted)' }}>{loading}</div>;
  return empty ? <div style={note}>{emptyText}</div> : null;
}

function Overview({ slug, org }: { slug: string; org: Organization }) {
  const announcements = useApi<Envelope<Announcement[]>>(orgApi(slug, 'announcements/'));
  const contests = useApi<ContestsResponse>(orgApi(slug, 'contests/'));
  const problems = useApi<Envelope<OrgProblem[]>>(orgApi(slug, 'problems/'));
  const ranking = useApi<Envelope<{ objects: RankRow[] }>>(orgApi(slug, 'ranking/'));
  const activity = useApi<Envelope<Activity[]>>(orgApi(slug, 'activity/'));
  const posts = useApi<Envelope<Post[]>>(orgApi(slug, 'blog/'));
  const first = announcements.data?.data[0];
  const locked = contests.data && (contests.data.requires_membership || contests.data.is_member === false);
  const contestList = contests.data?.data || [];
  const problemList = problems.data?.data || [];
  const rankList = ranking.data?.data.objects || [];
  const activityList = activity.data?.data || [];

  return (
    <>
      {first && (
        <div className="announcement-banner" style={{ display: 'flex' }}>
          <span style={{ fontSize: '1.3rem' }}>📢</span>
          <div style={{ flex: 1 }}>
            <strong style={{ color: 'var(--color-primary)', fontSize: '.92rem' }} translate="no">{first.title}</strong>
            <span style={{ color: 'var(--color-text-secondary)', fontSize: '.85rem', marginLeft: '.5rem' }} translate="no">{first.content}</span>
          </div>
          <a href={orgPage(slug, 'announcements')} style={{ fontSize: '.84rem', color: 'var(--color-primary)', fontWeight: 600 }}>Xem chi tiết &rarr;</a>
        </div>
      )}
      <div className="org-overview-grid">
        <div>
          <Stats org={org} posts={posts.data?.data.length} />
          <About org={org} />
          <Panel title="Cuộc Thi Nổi Bật" action={<a href={orgPage(slug, 'contests')} style={link}>Xem tất cả &rarr;</a>}>
            {locked ? (
              <div style={{ background: 'color-mix(in srgb, var(--color-accent) 8%, transparent)', border: '1px dashed color-mix(in srgb, var(--color-accent) 35%, transparent)', borderRadius: 10, padding: '1.5rem', textAlign: 'center' }}>
                <div style={{ color: 'var(--color-accent)', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                  <LockIcon size={18} /><span>{`Cuộc Thi Nội Bộ (${contests.data!.total_contests || 0} kỳ thi)`}</span>
                </div>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.84rem', marginBottom: '1rem', lineHeight: 1.5 }}>Chỉ thành viên của tổ chức mới có thể xem và tham gia các cuộc thi này.</p>
                <button type="button" onClick={() => void joinOrg(slug)} className="btn-org-cta" style={{ padding: '0.45rem 1.25rem', fontSize: '0.85rem', borderRadius: 8, cursor: 'pointer' }}>
                  <Icon name="plus" /> Tham gia tổ chức để xem
                </button>
              </div>
            ) : status(contests, 'Đang tải cuộc thi...', !contestList.length, 'Chưa có cuộc thi nào.') || contestList.slice(0, 3).map(contest => (
              <div key={contest.key} className="org-item-card">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '.98rem' }} translate="no">{contest.name}</div>
                    <span style={{ fontSize: '.7rem', padding: '1px 6px', borderRadius: 4, background: 'color-mix(in srgb, var(--color-accent) 15%, transparent)', color: 'var(--color-accent)', fontWeight: 600 }}>Nội bộ</span>
                  </div>
                  <div style={{ fontSize: '.8rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {`${contest.problems_count} bài tập • ${contest.participants_count} thí sinh • Thể thức: ${(contest.format || 'icpc').toUpperCase()}`}
                  </div>
                </div>
                <a href={`/contests/${encodeURIComponent(contest.key)}`} className="btn-org-cta" style={{ padding: '.4rem 1rem', fontSize: '.84rem' }}>Tham gia</a>
              </div>
            ))}
          </Panel>
          <Panel title="Bài Tập Chuyên Đề" action={<a href={orgPage(slug, 'problems')} style={link}>Xem tất cả &rarr;</a>}>
            {status(problems, 'Đang tải bài tập...', !problemList.length, 'Chưa có bài tập nào.') || problemList.slice(0, 5).map(problem => (
              <div key={problem.code} className="org-item-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '.75rem' }}>
                  <span style={{ fontWeight: 800, color: 'var(--color-primary)', minWidth: 65, fontFamily: 'monospace' }} translate="no">{problem.code}</span>
                  <div>
                    <a href={`/problem?code=${encodeURIComponent(problem.code)}`} style={{ fontWeight: 600, color: 'var(--color-text)', textDecoration: 'none' }} translate="no">{problem.name}</a>
                    <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{`${problem.solved_count} người đã giải • AC Rate: ${problem.ac_rate}%`}</div>
                  </div>
                </div>
                <span style={{ fontSize: '.76rem', fontWeight: 700, padding: '.2rem .6rem', borderRadius: 6, ...DIFFICULTY_STYLE[problem.difficulty] }}>{problem.difficulty}</span>
              </div>
            ))}
          </Panel>
        </div>
        <div>
          <Panel title="Top Thành Viên" action={<a href={orgPage(slug, 'ranking')} style={link}>Bảng xếp hạng &rarr;</a>}>
            {status(ranking, 'Đang tải thành viên...', !rankList.length, 'Chưa có dữ liệu xếp hạng.') || rankList.slice(0, 5).map(user => (
              <div key={user.username} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.6rem 0', borderBottom: '1px solid var(--color-border-subtle)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '.6rem' }}>
                  <span style={{ fontWeight: 800, fontSize: '.85rem', color: user.rank <= 3 ? 'var(--color-warning)' : 'var(--color-text-muted)', minWidth: 20 }}>{`#${user.rank}`}</span>
                  <div>
                    <a href={`/profile/${encodeURIComponent(user.username)}`} style={{ fontWeight: 700, color: 'var(--color-primary)', textDecoration: 'none', fontSize: '.9rem' }} translate="no">{user.username}</a>
                    <span style={{ fontSize: '.74rem', padding: '1px 6px', borderRadius: 4, background: 'rgba(255,255,255,.08)', color: user.role_color, marginLeft: 4 }} translate="no">{user.role}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 800, color: getTier(user.rating).color, fontSize: '.88rem' }}>{user.rating}</div>
                  <div style={{ fontSize: '.75rem', color: 'var(--color-text-muted)' }}>{`${user.solved_count} bài`}</div>
                </div>
              </div>
            ))}
          </Panel>
          <Panel title="Hoạt Động Mới Nhất">
            {status(activity, 'Đang tải hoạt động...', !activityList.length, 'Chưa có hoạt động nào.') || activityList.slice(0, 5).map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '.6rem', padding: '.6rem 0', borderBottom: '1px solid var(--color-border-subtle)', fontSize: '.85rem' }}>
                <span style={{ color: 'var(--color-primary)', fontSize: '1rem' }} aria-hidden="true">●</span>
                <div>
                  <div style={{ color: 'var(--color-text)' }} translate="no">{item.target_title || item.action}</div>
                  <div style={{ fontSize: '.76rem', color: 'var(--color-text-muted)', marginTop: 2 }}>Bởi <strong translate="no">{item.username}</strong>{` • ${dateVi(item.created_at)}`}</div>
                </div>
              </div>
            ))}
          </Panel>
        </div>
      </div>
    </>
  );
}

function Stats({ org, posts }: { org: Organization; posts?: number }) {
  const cell = (value: ReactNode, label: string, color?: string) => (
    <div className="org-stat-box"><div className="org-stat-val" style={color ? { color } : undefined}>{value}</div><div className="org-stat-label">{label}</div></div>
  );
  return (
    <div className="org-stats-cards">
      {cell((org.member_count || 0).toLocaleString(), 'Thành viên')}
      {cell(org.contest_count || 0, 'Cuộc thi', 'var(--color-success)')}
      {cell(org.problem_count || 0, 'Bài tập', 'var(--color-warning)')}
      {cell(posts ?? '—', 'Bài viết', 'var(--color-accent)')}
    </div>
  );
}

function About({ org }: { org: Organization }) {
  return (
    <Panel title="Giới Thiệu Tổ Chức">
      <div className="org-about-text" translate="no">{org.about || org.description || 'Chưa có thông tin giới thiệu chi tiết.'}</div>
    </Panel>
  );
}

export default function OrganizationOverview() {
  return (
    <OrgLayout tab="overview" title={meta.title}>
      {(slug, org, failed) => {
        if (failed) {
          return (
            <div role="alert" style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-danger)' }}>
              <h2>{`Không tìm thấy tổ chức "${slug}"`}</h2>
              <p><a href="/organizations" style={{ color: 'var(--color-primary)' }}>Quay lại danh sách tổ chức</a></p>
            </div>
          );
        }
        if (!org) return <p role="status" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>Đang tải thông tin tổ chức...</p>;
        return <Overview slug={slug} org={org} />;
      }}
    </OrgLayout>
  );
}
