import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { t } from '@/lib/i18n';
import { contestApi } from './model';

/** Current time, refreshed every second, for countdowns computed from the server's start/end times. */
export function useNow() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

const reason = (error: unknown) => (error as Error).message || 'Đã có lỗi xảy ra.';

/** Registers, asking once for the access code when the contest has one. Null = the user cancelled. */
async function register(key: string): Promise<string | null> {
  let accessCode: string | undefined;
  for (;;) {
    try {
      const body = await api(contestApi(key, '/register'), { method: 'POST', body: accessCode === undefined ? {} : { access_code: accessCode } });
      return body?.data?.message || 'Đã tham gia cuộc thi thành công!';
    } catch (error) {
      const code = error instanceof ApiError ? error.body?.error?.code : '';
      if (code !== 'ACCESS_CODE_REQUIRED' || accessCode !== undefined) throw error;
      accessCode = prompt(t('Kỳ thi yêu cầu mã truy cập:')) ?? '';
      if (!accessCode.trim()) return null;
    }
  }
}

/**
 * Joins `key`. One contest at a time: when the user is already in another unfinished contest,
 * offers to leave it first. Returns true once the user is registered.
 */
export async function joinContest(key: string, name: string, announce = true): Promise<boolean> {
  try {
    const message = await register(key);
    if (message && announce) alert(t(message));
    return message !== null;
  } catch (error) {
    const detail = error instanceof ApiError ? error.body?.error : null;
    if (detail?.code !== 'ALREADY_IN_ANOTHER_CONTEST') {
      alert(t('Không thể tham gia cuộc thi: ') + reason(error));
      return false;
    }
    const other = detail.active_contest_name || 'cuộc thi khác';
    if (!detail.active_contest_key || !confirm(t(`Bạn đang tham gia cuộc thi "${other}".\n\nMỗi thí sinh chỉ được tham gia 1 cuộc thi tại một thời điểm.\n\nBạn có muốn rời khỏi cuộc thi "${other}" để chuyển sang tham gia cuộc thi "${name}" không?`))) return false;
    try {
      await api(contestApi(detail.active_contest_key, '/leave'), { method: 'POST', body: {} });
    } catch (leaveError) {
      alert(t('Không thể rời cuộc thi cũ: ') + reason(leaveError));
      return false;
    }
    try {
      if (await register(key) === null) return false;
    } catch (joinError) {
      alert(t('Không thể tham gia cuộc thi mới: ') + reason(joinError));
      return false;
    }
    alert(t(`Đã rời "${other}" và tham gia thành công "${name}"!`));
    return true;
  }
}

/** Asks first; returns true once the user has left. */
export async function leaveContest(key: string, name: string): Promise<boolean> {
  if (!confirm(t(`Bạn có chắc chắn muốn rời khỏi cuộc thi "${name}" không?\n\nSau khi rời cuộc thi, bạn sẽ được gỡ khỏi danh sách thí sinh và bảng xếp hạng.`))) return false;
  try {
    const body = await api(contestApi(key, '/leave'), { method: 'POST', body: {} });
    alert(t(body?.data?.message || 'Bạn đã rời cuộc thi thành công!'));
    return true;
  } catch (error) {
    alert(t('Không thể rời cuộc thi: ') + reason(error));
    return false;
  }
}

/** The v1 clarifications endpoint fails on every call (it uses fields the model lacks), so this uses /api/v2/clarifications. */
export async function askClarification(contestKey: string, question: string, problemCode: string) {
  await api('/api/v2/clarifications', { method: 'POST', body: { contest: contestKey, question, ...(problemCode ? { problem: problemCode } : {}) } });
}
