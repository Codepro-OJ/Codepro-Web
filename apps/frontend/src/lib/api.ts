import { useCallback, useEffect, useRef, useState } from 'react';
import { getToken } from './auth';
import { onInvalidate, type Topic } from './live';

export class ApiError extends Error {
  constructor(message: string, readonly status: number, readonly body: any = null) {
    super(message);
  }
}

function fallbackMessage(status: number): string {
  if (status === 401) return 'Bạn cần đăng nhập để thực hiện thao tác này.';
  if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.';
  if (status === 404) return 'Không tìm thấy dữ liệu bạn yêu cầu.';
  if (status === 429) return 'Bạn thao tác quá nhanh. Vui lòng đợi một lát rồi thử lại.';
  if (status >= 500) return 'Máy chủ đang gặp sự cố. Vui lòng thử lại sau ít phút.';
  return `Yêu cầu chưa thành công (mã lỗi ${status}). Vui lòng thử lại.`;
}

function serverMessage(body: any): string {
  const candidates = [body?.error?.message, body?.error, body?.message, body?.detail];
  return candidates.find(value => typeof value === 'string' && value) || '';
}

/** Session, token and CSRF headers. Use api() unless the response is not JSON. */
export function authHeaders(): Record<string, string> {
  const csrf = document.cookie.match(/(?:^|;\s*)(?:csrftoken|csrf_token)=([^;]+)/);
  const token = getToken();
  return {
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...(csrf ? { 'X-CSRFToken': decodeURIComponent(csrf[1]) } : {}),
  };
}

/** Returns the whole JSON body as the server sent it; throws ApiError on any failure. */
export async function api<T = any>(
  path: string, options: { method?: string; body?: unknown; signal?: AbortSignal } = {},
): Promise<T> {
  const { method = 'GET', body, signal } = options;
  const isForm = body instanceof FormData;
  let response: Response;
  try {
    response = await fetch(path, {
      method, signal, credentials: 'include',
      headers: {
        Accept: 'application/json', ...authHeaders(),
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
      },
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError('Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.', 0);
  }
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(serverMessage(data) || fallbackMessage(response.status), response.status, data);
  return data as T;
}

/** Loads `path` (null = skip), reloads on demand and when a live topic changes. */
export function useApi<T = any>(path: string | null, topics: Topic[] = []) {
  const [state, setState] = useState<{ data: T | null; error: ApiError | null; loading: boolean }>(
    { data: null, error: null, loading: path !== null });
  const current = useRef<AbortController | null>(null);

  const reload = useCallback(async () => {
    current.current?.abort();
    if (path === null) return setState({ data: null, error: null, loading: false });
    const controller = current.current = new AbortController();
    setState(previous => ({ ...previous, loading: true }));
    try {
      const data = await api<T>(path, { signal: controller.signal });
      if (!controller.signal.aborted) setState({ data, error: null, loading: false });
    } catch (error) {
      if (!controller.signal.aborted) setState({ data: null, error: error as ApiError, loading: false });
    }
  }, [path]);

  useEffect(() => {
    void reload();
    return () => current.current?.abort();
  }, [reload]);

  const topicKey = topics.join();
  useEffect(() => (topicKey ? onInvalidate(topicKey.split(',') as Topic[], reload) : undefined), [topicKey, reload]);

  return { ...state, reload };
}
