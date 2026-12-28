import { useState } from 'react';
import { OrgLayout } from '@/features/organization/OrgLayout';
import { DIFFICULTY_STYLE, FILTER_STYLE, orgApi, orgCss, type Envelope, type OrgProblem } from '@/features/organization/model';
import { useApi } from '@/lib/api';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bài tập Tổ chức | CodeProOJ', css: orgCss({ table: true }) };

const row = { textAlign: 'center', padding: '2.5rem', color: 'var(--color-text-muted)' } as const;

function Problems({ slug }: { slug: string }) {
  const [difficulty, setDifficulty] = useState('all');
  const [search, setSearch] = useState('');
  const list = useApi<Envelope<OrgProblem[]>>(orgApi(slug, `problems/?difficulty=${encodeURIComponent(difficulty)}&search=${encodeURIComponent(search)}`));
  const problems = list.data?.data;
  return (
    <div className="org-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <h3 className="org-panel-title">{`Kho Bài Tập Chuyên Đề (${problems?.length ?? 0})`}</h3>
        <div style={{ display: 'flex', gap: '.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <select aria-label="Lọc theo độ khó" value={difficulty} onChange={event => setDifficulty(event.target.value)} style={{ ...FILTER_STYLE, padding: '.55rem .85rem' }}>
            <option value="all">Tất cả độ khó</option>
            <option value="Easy">Dễ (Easy)</option>
            <option value="Medium">Trung bình (Medium)</option>
            <option value="Hard">Khó (Hard)</option>
          </select>
          <input type="text" aria-label="Tìm mã bài hoặc tên bài" placeholder="Tìm mã bài / tên bài..." value={search} onChange={event => setSearch(event.target.value)} style={{ ...FILTER_STYLE, padding: '.55rem .95rem', minWidth: 220 }} />
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="table-custom" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: 100 }}>Mã bài</th><th>Tên bài tập</th><th style={{ width: 120, textAlign: 'center' }}>Độ khó</th>
              <th style={{ width: 100, textAlign: 'center' }}>Điểm</th><th style={{ width: 120, textAlign: 'center' }}>Đã giải</th>
              <th style={{ width: 120, textAlign: 'center' }}>Tỷ lệ AC</th><th style={{ width: 120, textAlign: 'right' }}>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {list.error ? <tr><td colSpan={7} role="alert" style={{ ...row, color: 'var(--color-danger)' }}>{list.error.message}</td></tr>
              : !problems ? <tr><td colSpan={7} role="status" style={row}>Đang tải danh sách bài tập...</td></tr>
                : !problems.length ? <tr><td colSpan={7} style={row}>Không có bài tập nào.</td></tr>
                  : problems.map(problem => {
                    const href = `/problem?code=${encodeURIComponent(problem.code)}`;
                    return (
                      <tr key={problem.code}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--color-primary)' }} translate="no">{problem.code}</td>
                        <td>
                          <a href={href} style={{ fontWeight: 700, color: 'var(--color-text)', textDecoration: 'none', fontSize: '.95rem' }} translate="no">{problem.name}</a>
                          {/* memory_limit is in kilobytes; the old page printed it as megabytes. */}
                          <div style={{ fontSize: '.78rem', color: 'var(--color-text-muted)', marginTop: 2 }}>{`Giới hạn: ${problem.time_limit}s • ${problem.memory_limit ? Math.round(problem.memory_limit / 1024) : 256}MB`}</div>
                        </td>
                        <td style={{ textAlign: 'center' }}><span style={{ fontSize: '.76rem', fontWeight: 700, padding: '.2rem .6rem', borderRadius: 6, ...DIFFICULTY_STYLE[problem.difficulty] }}>{problem.difficulty}</span></td>
                        <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--color-text-secondary)' }}>{problem.points}</td>
                        <td style={{ textAlign: 'center', fontWeight: 600, color: 'var(--color-text)' }}>{problem.solved_count.toLocaleString()}</td>
                        <td style={{ textAlign: 'center' }}>
                          <div style={{ fontWeight: 700, color: problem.ac_rate > 50 ? 'var(--color-success)' : 'var(--color-warning)', fontSize: '.85rem' }}>{`${problem.ac_rate}%`}</div>
                          <div style={{ fontSize: '.72rem', color: 'var(--color-text-dim)' }}>{`(${problem.total_submissions} nộp)`}</div>
                        </td>
                        <td style={{ textAlign: 'right' }}><a href={href} className="btn-org-cta" style={{ padding: '.35rem .85rem', fontSize: '.82rem' }}>Làm bài</a></td>
                      </tr>
                    );
                  })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OrganizationProblems() {
  return <OrgLayout tab="problems" title={meta.title}>{slug => <Problems slug={slug} />}</OrgLayout>;
}
