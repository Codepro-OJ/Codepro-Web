import type { ReactNode } from 'react';
import { useApi } from '@/lib/api';
import { getTier } from '@/lib/rating';
import { MessageRow, RankBadge, RankingLayout } from './RankingLayout';

export interface Group { name: ReactNode; key: string; members: number; solved: number; rating: number | null; top: string | null }

/** Country, school and organization tables: one aggregated row per group. */
export function GroupRanking<T>({ page, icon, title, subtitle, path, pick, toGroup, columns, noun }: {
  page: string; icon: string; title: string; subtitle: string; path: string;
  pick: (body: any) => T[] | undefined; toGroup: (item: T) => Group;
  /** Headers of the name, member and top-member columns. */
  columns: [string, string, string]; noun: string;
}) {
  const { data, error } = useApi(path);
  const groups = data ? (pick(data) || []).map(toGroup) : undefined;
  return (
    <RankingLayout page={page} icon={icon} title={title} subtitle={subtitle}>
      <main className="ranking-card">
        <div className="table-wrapper">
          <table className="ranking-table">
            <thead>
              <tr>
                <th style={{ width: 70 }}>#</th><th>{columns[0]}</th><th style={{ width: 140 }}>{columns[1]}</th>
                <th style={{ width: 140 }}>Tổng bài giải</th><th style={{ width: 150 }}>Rating trung bình</th><th>{columns[2]}</th>
              </tr>
            </thead>
            <tbody>
              {error ? <MessageRow span={6} error>{`Lỗi: ${error.message}`}</MessageRow>
                : !groups ? <MessageRow span={6}>{`Đang tải danh sách ${noun}...`}</MessageRow>
                  : !groups.length ? <MessageRow span={6}>{`Không có dữ liệu ${noun}.`}</MessageRow>
                    : groups.map((group, index) => (
                      <tr key={group.key}>
                        <td><RankBadge rank={index + 1} /></td>
                        <td>{group.name}</td>
                        <td>{group.members}</td>
                        <td><strong style={{ color: 'var(--color-primary)' }}>{group.solved}</strong></td>
                        <td><strong style={{ color: getTier(group.rating).color }}>{group.rating ?? '—'}</strong></td>
                        <td>{group.top ? <a href={`/profile/${encodeURIComponent(group.top)}`} style={{ color: 'var(--color-warning)', fontWeight: 600, textDecoration: 'none' }} translate="no">{group.top}</a> : '-'}</td>
                      </tr>
                    ))}
            </tbody>
          </table>
        </div>
      </main>
    </RankingLayout>
  );
}
