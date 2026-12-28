import { useState } from 'react';
import { Footer } from '@/components/Footer';
import { Navbar } from '@/components/Navbar';
import { LIST_CSS, SubmissionList } from '@/features/submissions/SubmissionList';
import { getUsername, loginUrl } from '@/lib/auth';
import type { PageMeta } from '@/lib/page';

export const meta: PageMeta = { title: 'Bài nộp của tôi - Online Judge', bodyClass: 'page-wrapper', css: LIST_CSS };

export default function MySubmissions() {
  const [username] = useState(getUsername);
  if (username) return <SubmissionList title="Bài nộp của tôi" icon="user" user={username} userFilter={false} />;
  return (
    <>
      <Navbar />
      <main className="list-container">
        <p role="status" style={{ textAlign: 'center', padding: '4rem 1rem', color: 'var(--color-text-muted)' }}>
          Bạn cần <a href={loginUrl()} className="sub-link">đăng nhập</a> để xem bài nộp của mình.
        </p>
      </main>
      <Footer />
    </>
  );
}
