import { authApi } from './api';
import { setToken, clearToken } from './auth';

export async function loginAction(username: string, password: string): Promise<{ error?: string }> {
  try {
    const res = await authApi.login(username, password);
    setToken(res.data.access_token);
    return {};
  } catch {
    return { error: 'Credenciales inválidas' };
  }
}

export function logoutAction(): void {
  clearToken();
}
