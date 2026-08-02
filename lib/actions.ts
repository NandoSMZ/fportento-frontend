'use server';

import { redirect } from 'next/navigation';
import { setTokenCookie, clearTokenCookie } from './auth';

export async function loginAction(
  _prevState: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string } | null> {
  const username = formData.get('username') as string;
  const password = formData.get('password') as string;

  if (!username || !password) {
    return { error: 'Usuario y contraseña son requeridos' };
  }

  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001'}/auth/login`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
        cache: 'no-store',
      },
    );

    if (!res.ok) {
      return { error: 'Credenciales inválidas' };
    }

    const data = await res.json();
    await setTokenCookie(data.access_token);
  } catch {
    return { error: 'Error de conexión con el servidor' };
  }

  redirect('/dashboard');
}

export async function logoutAction(): Promise<void> {
  await clearTokenCookie();
  redirect('/login');
}
