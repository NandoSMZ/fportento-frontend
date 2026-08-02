'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '@/lib/actions';
import { getToken, isTokenValid } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Wrench } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (isTokenValid(getToken())) router.replace('/dashboard');
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setPending(true);
    const fd = new FormData(e.currentTarget);
    const result = await loginAction(
      fd.get('username') as string,
      fd.get('password') as string,
    );
    setPending(false);
    if (result.error) {
      setError(result.error);
    } else {
      router.push('/dashboard');
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary)]">
            <Wrench className="h-7 w-7 text-[#0F1115]" />
          </div>
          <div className="text-center">
            <h1 className="text-xl font-semibold text-[var(--text-primary)]">Ferretería</h1>
            <p className="text-[var(--accent-primary)] font-semibold text-sm">Portento</p>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-7 shadow-xl shadow-black/20">
          <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
            Iniciar sesión
          </h2>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Ingresa tus credenciales para continuar
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="username"
              name="username"
              label="Usuario"
              placeholder="admin"
              autoComplete="username"
              required
            />
            <Input
              id="password"
              name="password"
              type="password"
              label="Contraseña"
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />

            {error && (
              <div className="rounded-lg border border-[var(--accent-danger)]/30 bg-[var(--accent-danger)]/10 px-3 py-2">
                <p className="text-sm text-[var(--accent-danger)]">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              className="w-full mt-2"
              size="lg"
              loading={pending}
            >
              {pending ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
