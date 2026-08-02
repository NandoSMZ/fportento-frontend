import { cookies } from 'next/headers';
import { AdminShell } from '@/components/admin-shell';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  let username = 'admin';
  if (token) {
    try {
      const payload = JSON.parse(
        Buffer.from(token.split('.')[1], 'base64').toString(),
      );
      username = payload.username ?? 'admin';
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <AdminShell username={username}>{children}</AdminShell>
    </div>
  );
}
