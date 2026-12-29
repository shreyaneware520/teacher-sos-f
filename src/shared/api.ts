const ORIGIN = String(import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export const API_ORIGIN = ORIGIN;

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

let token: string | null = null;
let onUnauthorized: (() => void) | undefined;
const listeners = new Set<() => void>();

export const setToken = (value: string | null) => { token = value; };
export const setUnauthorizedHandler = (handler?: () => void) => { onUnauthorized = handler; };

/** Tells every open list to reload after something was saved. */
export const notifyDataChanged = () => listeners.forEach((listener) => listener());
export function subscribeToData(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

type Options = { method?: string; body?: unknown; signal?: AbortSignal };

export async function api<T = any>(path: string, { method = 'GET', body, signal }: Options = {}): Promise<T> {
  const isForm = body instanceof FormData;
  const sentToken = token;
  const headers: Record<string, string> = {};
  if (sentToken) headers.Authorization = `Bearer ${sentToken}`;
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';

  const timeout = AbortSignal.timeout(isForm ? 90_000 : 30_000);
  let response: Response;
  let data: any;
  try {
    response = await fetch(`${ORIGIN}/api${path}`, {
      method, headers,
      body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout
    });
    const text = await response.text();
    try { data = JSON.parse(text); } catch { data = text; }
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(timeout.aborted
      ? 'The school server took too long to respond. Please try again.'
      : 'Cannot reach the school server. Check your internet connection and try again.', 0);
  }
  if (!response.ok) {
    if (response.status === 401 && sentToken && sentToken === token) onUnauthorized?.();
    throw new ApiError(data?.error || `Request failed with status ${response.status}.`, response.status);
  }
  return data as T;
}

/** Older records hold paths on the backend instead of full links. */
export const fileUrl = (path?: string | null) => (!path ? undefined : path.startsWith('http') ? path : `${ORIGIN}${path}`);

export const errorText = (error: unknown, fallback = 'Something went wrong. Please try again.') =>
  error instanceof Error && error.message ? error.message : fallback;

/** Saves something, then refreshes every open list. */
export async function save<T = any>(method: 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<T> {
  const result = await api<T>(path, { method, body });
  notifyDataChanged();
  return result;
}
