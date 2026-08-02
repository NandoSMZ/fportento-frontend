'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from './sidebar';
import { logoutAction } from '@/lib/actions';
import { Button } from './ui/button';
import { LogOut, Menu, User, X } from 'lucide-react';

interface AdminShellProps {
  username: string;
  children: React.ReactNode;
}

export function AdminShell({ username, children }: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();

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
          <form action={logoutAction}>
            <Button variant="ghost" size="sm" type="submit" className="gap-1.5">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Salir</span>
            </Button>
          </form>
        </div>
      </header>

      <main className="lg:ml-60 pt-14 min-h-screen">
        <div className="p-4 lg:p-6">{children}</div>
      </main>
    </>
  );
}
