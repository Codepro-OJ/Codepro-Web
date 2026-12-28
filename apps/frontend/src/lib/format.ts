export const formatTime = (seconds: unknown) => seconds != null ? `${Math.round(Number(seconds) * 1000)} ms` : '—';
/** Submission.memory is in kilobytes; memory of one test case is in megabytes. */
export const formatMemory = (kilobytes: unknown) => formatTestMemory(kilobytes != null ? Number(kilobytes) / 1024 : null);
export const formatTestMemory = (megabytes: unknown) => megabytes != null ? `${Number(megabytes).toFixed(1)} MB` : '—';
/** Scores are floats in the API: 6.666666666666667 -> 6.67. */
export const formatPoints = (points: unknown) => points != null ? String(Math.round(Number(points) * 100) / 100) : '—';
export const formatDate = (value?: string | null) => value ? new Date(value).toLocaleString('vi-VN') : '—';

/** Query parameter of the current page. Call it inside components, never at module level. */
export const query = (name: string) => new URLSearchParams(location.search).get(name) || '';

/** Adds a classic script once and waits for it (MathJax, Monaco). */
const scripts = new Map<string, Promise<void>>();
export function loadScript(src: string): Promise<void> {
  let pending = scripts.get(src);
  if (!pending) {
    pending = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve();
      script.onerror = () => { scripts.delete(src); reject(new Error(`Không tải được ${src}`)); };
      document.head.append(script);
    });
    scripts.set(src, pending);
  }
  return pending;
}
