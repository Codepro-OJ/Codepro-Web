import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Navbar } from '@/components/Navbar';
import { joinContest, leaveContest, useNow } from '@/features/contest/actions';
import { clockTime, contestUrl, formatCountdown, STATUS_LABEL, type ContestSummary, type V1 } from '@/features/contest/model';
import { useApi } from '@/lib/api';
import { getUser, loginUrl } from '@/lib/auth';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = {
  title: 'Cuộc thi Trực Tuyến | CodeProOJ',
  aliases: ['contests/index'],
  css: [
    '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
    '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
    '/frontend/css/components/card.css', '/frontend/css/components/table.css', '/frontend/css/responsive/mobile.css',
    '/frontend/css/contest/contest-flow.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  ],
};

const leaveStyle = { background: 'rgba(239, 68, 68, 0.15)', color: 'var(--color-danger)', border: '1px solid rgba(239, 68, 68, 0.35)', cursor: 'pointer' };

function Featured({ contest, reload }: { contest: ContestSummary; reload: () => void }) {
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const start = Date.parse(contest.start_time);
  const end = Date.parse(contest.end_time);
  const progress = Math.min(100, Math.max(0, Math.floor((now - start) / (end - start) * 100))) || 0;

  const enter = async () => {
    if (!getUser()) return location.assign(loginUrl());
    setBusy(true);
    if (contest.is_registered || await joinContest(contest.key, contest.name, false)) location.assign(contestUrl(contest.key));
    else setBusy(false);
  };
  const leave = async () => {
    setBusy(true);
    if (await leaveContest(contest.key, contest.name)) reload();
    setBusy(false);
  };

  return (
    <div className="contest-hero-card">
      <div className="contest-hero-top">
        <div className="contest-title-wrap">
          <span className={`contest-badge-status c-status-${contest.status.toLowerCase()}`}>{STATUS_LABEL[contest.status]}</span>
          <h1 style={{ marginTop: '0.5rem' }} translate="no">{contest.name}</h1>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: 650, fontSize: '0.95rem' }} translate="no">{contest.description}</p>
        </div>
        <div className="contest-timer-card">
          <div className="contest-timer-label">Thời gian còn lại</div>
          <div className="contest-timer-digits" role="timer">{formatCountdown(end - now)}</div>
        </div>
      </div>
      <div className="contest-timeline-wrap">
        <div className="timeline-info">
          <span>{`Bắt đầu: ${clockTime(contest.start_time)}`}</span>
          <span>{`Kết thúc: ${clockTime(contest.end_time)}`}</span>
        </div>
        <div className="timeline-bar-bg"><div className="timeline-bar-fill" style={{ width: `${progress}%` }} /></div>
      </div>
      <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
        <button type="button" className="btn-contest-submit-cta" disabled={busy} onClick={enter} style={{ padding: '0.85rem 2rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <Icon name="rocket" /> <span>{contest.is_registered ? 'VÀO THI' : 'Vào kỳ thi'}</span>
        </button>
        {contest.is_registered && (
          <button type="button" className="btn" disabled={busy} onClick={leave} style={{ ...leaveStyle, display: 'inline-flex', padding: '0.85rem 1.5rem', fontWeight: 700, borderRadius: 8, alignItems: 'center', gap: '0.5rem' }}>
            RỜI CUỘC THI
          </button>
        )}
        <a href={contestUrl(contest.key, '/ranking')} className="btn-sub-act btn-sub-act-secondary" style={{ padding: '0.85rem 1.5rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
          <Icon name="chart" /> Xem Bảng xếp hạng
        </a>
      </div>
    </div>
  );
}

export default function ContestsPage() {
  const { data, error, loading, reload } = useApi<V1<ContestSummary[]>>('/api/v1/contests/', ['contests']);
  const [leaving, setLeaving] = useState('');
  const contests = data?.data || [];
  const featured = contests.find(contest => contest.key === 'hsg-tin-2026') || contests[0];

  const leave = async (contest: ContestSummary) => {
    setLeaving(contest.key);
    if (await leaveContest(contest.key, contest.name)) reload();
    setLeaving('');
  };

  return (
    <>
      <Navbar />
      <main className="container-wide" style={{ paddingTop: '2rem', paddingBottom: '4rem' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--color-text)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Icon name="trophy" style={{ color: 'var(--color-warning)' }} /> Cuộc thi
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '1rem' }}>Các kỳ thi đang mở, sắp mở và đã kết thúc.</p>
        </div>

        {featured && <Featured contest={featured} reload={reload} />}

        <div className="card contest-card-wide" style={{ marginTop: '2rem', width: '100%', padding: '1.75rem 2rem', overflowX: 'auto' }}>
          <h3 style={{ marginBottom: '1.25rem', fontSize: '1.35rem', fontWeight: 800, color: 'var(--color-text)' }}>Tất cả kỳ thi</h3>
          <table className="contest-problem-table">
            <thead>
              <tr><th>Cuộc thi</th><th>Bắt đầu</th><th>Thời lượng</th><th>Số bài</th><th>Thí sinh</th><th>Trạng thái</th><th style={{ textAlign: 'right' }}>Hành động</th></tr>
            </thead>
            <tbody>
              {!contests.length && (
                <tr><td colSpan={7} role={error ? 'alert' : 'status'} style={{ textAlign: 'center', color: error ? 'var(--color-danger)' : 'var(--color-text-muted)', padding: '2rem' }}>
                  {error ? `Lỗi tải danh sách cuộc thi: ${error.message}` : loading ? 'Đang tải danh sách cuộc thi...' : 'Chưa có cuộc thi nào.'}
                </td></tr>
              )}
              {contests.map(contest => (
                <tr key={contest.key}>
                  <td>
                    <div style={{ fontWeight: 700, color: 'var(--color-text)', fontSize: '1rem' }} translate="no">{contest.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }} translate="no">{`${contest.key} • ${contest.format.toUpperCase()}`}</div>
                  </td>
                  <td>{`${new Date(contest.start_time).toLocaleDateString('vi-VN')} ${clockTime(contest.start_time)}`}</td>
                  <td>{`${contest.duration_minutes} phút`}</td>
                  <td><span className="badge" style={{ background: 'var(--color-card)', color: 'var(--color-primary)' }}>{`${contest.problems_count} bài`}</span></td>
                  <td>{`${contest.participants_count} thí sinh`}</td>
                  <td><span className={`contest-badge-status c-status-${contest.status.toLowerCase()}`}>{STATUS_LABEL[contest.status]}</span></td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <a href={contestUrl(contest.key)} className={!contest.is_registered && contest.is_other_active ? 'btn btn-outline' : 'btn btn-primary'} style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
                      {contest.is_registered ? 'Vào thi' : contest.is_other_active ? 'Chuyển thi' : 'Tham gia'}
                    </a>
                    {contest.is_registered && (
                      <button type="button" className="btn" title="Rời cuộc thi" disabled={leaving === contest.key} onClick={() => leave(contest)}
                        style={{ ...leaveStyle, fontSize: '0.82rem', padding: '0.4rem 0.75rem', marginLeft: '0.35rem', borderRadius: 6, fontWeight: 600 }}>
                        Rời thi
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </>
  );
}
