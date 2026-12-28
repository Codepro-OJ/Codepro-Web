import { useState } from 'react';
import { api, ApiError } from '@/lib/api';
import { t } from '@/lib/i18n';

/** Stylesheets of the legacy contest-admin pages; the gateway injected theme.css and icons.css first. */
export const CA_CSS = [
  '/frontend/css/global/theme.css', '/frontend/css/global/icons.css',
  '/frontend/css/global/reset.css', '/frontend/css/global/variables.css', '/frontend/css/global/typography.css',
  '/frontend/css/global/common.css', '/frontend/css/global/icons.css', '/frontend/css/components/navbar.css',
  '/frontend/css/contest-admin/contest-admin.css', '/frontend/css/global/theme.css', '/frontend/css/global/site-refresh.css',
  '/frontend/css/pages/contest-admin-layout.css',
];

export type ContestStatus = 'RUNNING' | 'UPCOMING' | 'FINISHED';

/** Body of every /api/v1/contest-admin response. */
export interface Envelope<T> {
  status: number;
  data: T;
  message?: string;
  error?: string;
  count?: number;
}

/** Contest key from ?contest= (gateway redirect), ?key=, ?id= or /admin/contests/:key/. Empty when missing. */
export function readContestKey(): string {
  const params = new URLSearchParams(location.search);
  const fromPath = location.pathname.match(/\/admin\/contests\/([^/]+)/)?.[1];
  return params.get('contest') || params.get('key') || params.get('id') || (fromPath ? decodeURIComponent(fromPath) : '');
}

export const caApi = (key: string, path = '') => `/api/v1/contest-admin/contests/${encodeURIComponent(key)}${path}`;
export const acApi = (key: string, path = '') => `/api/v1/admin/contests/${encodeURIComponent(key)}/anti-cheat${path}`;
export const adminHref = (key: string, section: string) => `/admin/contests/${encodeURIComponent(key)}/${section}`;

export function statusOf(start: string, end: string): ContestStatus {
  const now = Date.now();
  if (now < Date.parse(start)) return 'UPCOMING';
  return now <= Date.parse(end) ? 'RUNNING' : 'FINISHED';
}

/** DRF validation errors arrive as {field: [message]}; take the first readable message. */
export function errorText(error: unknown): string {
  if (!(error instanceof ApiError)) return error instanceof Error ? error.message : String(error);
  const values = error.body && typeof error.body === 'object' ? Object.values(error.body).flat() : [];
  const detail = values.find((value): value is string => typeof value === 'string' && value.length > 0);
  return error.status === 400 && detail ? detail : error.message;
}

/** Header badge listens so freeze/unfreeze on any page refreshes it. */
const contestChanges = new EventTarget();
export const notifyContestChanged = () => contestChanges.dispatchEvent(new Event('change'));
export function onContestChanged(listener: () => void) {
  contestChanges.addEventListener('change', listener);
  return () => contestChanges.removeEventListener('change', listener);
}

/**
 * Runs one write request at a time and shows the server's reply in an alert, as the legacy pages did.
 * `busy` names the running action so its button can be disabled.
 */
export function useAction() {
  const [busy, setBusy] = useState<string | null>(null);
  async function run(id: string, request: () => Promise<{ message?: string } | void>): Promise<boolean> {
    setBusy(id);
    try {
      const body = await request();
      if (body && body.message) alert(t(body.message));
      return true;
    } catch (error) {
      alert(t(errorText(error)));
      return false;
    } finally {
      setBusy(null);
    }
  }
  return { busy, run };
}

