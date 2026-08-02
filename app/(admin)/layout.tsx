import { AuthGuard } from '@/components/auth-guard';
import { AdminShell } from '@/components/admin-shell';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--bg-base)]">
      <AuthGuard>
        <AdminShell>{children}</AdminShell>
      </AuthGuard>
    </div>
  );
}
