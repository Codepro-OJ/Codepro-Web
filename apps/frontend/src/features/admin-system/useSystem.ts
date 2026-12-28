import { useState } from 'react';
import { useApi } from '@/lib/api';
import { t } from '@/lib/i18n';
import { postSystem, type SystemAction, type SystemState } from './model';

/** Platform switches plus one runner shared by the dashboard, settings and status pages. */
export function useSystem() {
  const system = useApi<{ data: SystemState }>('/api/v2/admin/system');
  const [busy, setBusy] = useState<SystemAction['action'] | null>(null);

  /** Asks `question` first when given; returns true when the server accepted the action. */
  async function run(body: SystemAction, question?: string): Promise<boolean> {
    if (question && !confirm(t(question))) return false;
    setBusy(body.action);
    try {
      const result = await postSystem(body);
      alert(result.data.message);
      void system.reload();
      return true;
    } catch (error) {
      alert(`${t('Lỗi')}: ${(error as Error).message}`);
      return false;
    } finally {
      setBusy(null);
    }
  }

  return { state: system.data?.data, error: system.error, reload: system.reload, busy, run };
}
