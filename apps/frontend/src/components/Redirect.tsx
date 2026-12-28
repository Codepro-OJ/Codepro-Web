import { useEffect } from 'react';

/** Page that only forwards to another URL. */
export function Redirect({ to }: { to: string }) {
  useEffect(() => { location.replace(to); }, [to]);
  return <p role="status" style={{ textAlign: 'center', padding: '4rem 1rem' }}>Đang chuyển hướng...</p>;
}
