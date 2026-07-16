import type { UserInfo, HistoryItem } from './types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';

export class ApiRequestError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function extractErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const raw = await res.text();
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.error === 'string') return parsed.error;
  } catch {
    // backend doesn't always return valid JSON on error paths — fall back below
  }
  return fallback;
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  return res;
}

export async function register(username: string, email: string, password: string): Promise<void> {
  const res = await request('/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
  if (!res.ok) {
    throw new ApiRequestError(await extractErrorMessage(res, 'Не удалось зарегистрироваться'), res.status);
  }
}

export async function login(username: string, password: string): Promise<void> {
  const res = await request('/auth', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) {
    throw new ApiRequestError(await extractErrorMessage(res, 'Неверный логин или пароль'), res.status);
  }
}

export async function getCurrentUser(): Promise<UserInfo | null> {
  let res: Response;
  try {
    res = await request('/get/user', { method: 'GET' });
  } catch {
    // network error / backend unreachable / CORS — treat as "not logged in"
    // rather than hanging the caller forever.
    return null;
  }
  if (!res.ok) return null;
  try {
    return (await res.json()) as UserInfo;
  } catch {
    return null;
  }
}

export async function getHistory(): Promise<HistoryItem[]> {
  const res = await request('/get/history', { method: 'GET' });
  if (!res.ok) {
    throw new ApiRequestError(await extractErrorMessage(res, 'Не удалось загрузить историю'), res.status);
  }
  try {
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export async function deleteHistory(): Promise<void> {
  const res = await request('/del/history', { method: 'DELETE' });
  if (!res.ok) {
    throw new ApiRequestError(await extractErrorMessage(res, 'Не удалось очистить историю'), res.status);
  }
}

export async function updateName(newName: string): Promise<void> {
  const res = await request('/update/name', {
    method: 'PUT',
    body: JSON.stringify({ new_name: newName }),
  });
  if (!res.ok) {
    throw new ApiRequestError(await extractErrorMessage(res, 'Не удалось обновить имя'), res.status);
  }
}

export async function deleteAccount(): Promise<void> {
  const res = await request('/del/user', { method: 'DELETE' });
  if (!res.ok) {
    throw new ApiRequestError(await extractErrorMessage(res, 'Не удалось удалить аккаунт'), res.status);
  }
}

export async function askQuestion(question: string): Promise<string> {
  const res = await request('/search', {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
  const text = await res.text();
  if (!res.ok) {
    throw new ApiRequestError(text || 'Не удалось получить ответ', res.status);
  }
  return text;
}

/**
 * The gateway's LogoutHandler exists in code but is not wired into the router,
 * so there is no real server-side logout yet. We still attempt it (in case it's
 * added later / mounted behind a proxy) and always fall back to clearing local
 * state so the UI behaves correctly either way.
 */
export async function logout(): Promise<void> {
  try {
    await request('/logout', { method: 'POST' });
  } catch {
    // ignore — see note above
  }
}
