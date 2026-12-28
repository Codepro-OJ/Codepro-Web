export type Topic = 'contests' | 'problems' | 'submissions' | 'account' | 'shares';

const listeners = new Set<(topics: string[]) => void>();
let started = false;

/** Data-free invalidation stream: data is always fetched again through the API. */
function connect(delay = 1000) {
  const socket = new WebSocket(`${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}/ws/live`);
  let retry: ReturnType<typeof setTimeout> | undefined;
  let stopped = false;
  socket.onopen = () => { delay = 1000; };
  socket.onmessage = event => {
    try {
      const data = JSON.parse(event.data);
      if (data.type === 'invalidate' && Array.isArray(data.topics)) listeners.forEach(listener => listener(data.topics));
    } catch { /* Ignore malformed events. */ }
  };
  socket.onclose = () => {
    if (!stopped) retry = setTimeout(() => connect(Math.min(delay * 2, 30000)), delay);
  };
  window.addEventListener('pagehide', () => {
    stopped = true;
    clearTimeout(retry);
    socket.close();
  }, { once: true });
}

export function onInvalidate(topics: Topic[], callback: () => void): () => void {
  if (!started) {
    started = true;
    connect();
  }
  const listener = (changed: string[]) => { if (topics.some(topic => changed.includes(topic))) callback(); };
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
