import { logoutAction } from '@/lib/actions';
import { Button } from './ui/button';
import { getToken } from '@/lib/auth';
import { LogOut, User } from 'lucide-react';

export async function Topbar() {
  const token = await getToken();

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
    <header className="fixed top-0 left-60 right-0 h-14 flex items-center justify-between px-6 border-b border-[var(--border)] bg-[var(--bg-surface)] z-10">
      <div />
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]">
            <User className="h-4 w-4" />
          </div>
          <span className="text-sm text-[var(--text-secondary)]">{username}</span>
        </div>
        <form action={logoutAction}>
          <Button variant="ghost" size="sm" type="submit" className="gap-1.5">
            <LogOut className="h-4 w-4" />
            Salir
          </Button>
        </form>
      </div>
    </header>
  );
}
