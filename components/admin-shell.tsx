'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from './sidebar';
import { logoutAction } from '@/lib/actions';
import { getToken, getUsernameFromToken } from '@/lib/auth';
import { Button } from './ui/button';
import { LogOut, Menu, User, X } from 'lucide-react';

interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [username, setUsername] = useState('admin');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const token = getToken();
    if (token) setUsername(getUsernameFromToken(token));
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  return (
    <>
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header className="fixed top-0 left-0 lg:left-60 right-0 h-14 flex items-center justify-between px-4 border-b border-[var(--border)] bg-[var(--bg-surface)] z-10">
        <button
          className="lg:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] transition-colors"
          onClick={() => setSidebarOpen((v) => !v)}
          aria-label="Abrir menú"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <div className="hidden lg:block" />

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]">
              <User className="h-4 w-4" />
            </div>
            <span className="hidden sm:block text-sm text-[var(--text-secondary)]">
              {username}
            </span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5"
            onClick={() => { logoutAction(); router.push('/login'); }}
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Salir</span>
          </Button>
        </div>
      </header>

      <main className="lg:ml-60 pt-14 min-h-screen">
        <div className="p-4 lg:p-6">{children}</div>
      </main>
    </>
  );
}
