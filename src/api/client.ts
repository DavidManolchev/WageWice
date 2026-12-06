const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, '');
const TIMEOUT_MS = 15000;

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function serverReason(text: string) {
  let reason = text.trim();
  try {
    const parsed = JSON.parse(reason);
    if (typeof parsed === 'string') reason = parsed;
    else if (parsed && typeof parsed.message === 'string') reason = parsed.message;
  } catch {
  }
  return reason.length > 160 ? `${reason.slice(0, 160)}…` : reason;
}

function messageForStatus(status: number, reason: string) {
  if (status === 404) return 'The requested item was not found.';
  if (status === 429) return 'Too many requests. Please wait a moment and try again.';
  if (status >= 500) return 'The server is not responding right now. Please try again later.';
  return reason
    ? `Request failed with status ${status}: ${reason}`
    : `Request failed with status ${status}.`;
}

async function request<T>(path: string, method: Method = 'GET', body?: unknown): Promise<T> {
  if (!API_URL) {
    throw new ApiError('API URL is missing. Add EXPO_PUBLIC_API_URL to your .env file.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(
      controller.signal.aborted
        ? 'The server took too long to respond. Please try again.'
        : 'Could not reach the server. Check your internet connection.',
    );
  } finally {
    clearTimeout(timer);
  }

  if (!response.ok) {
    const reason = serverReason(await response.text().catch(() => ''));
    if (__DEV__) {
      console.warn(`[api] ${method} ${path} -> ${response.status}`, reason);
    }
    throw new ApiError(messageForStatus(response.status, reason), response.status);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, 'POST', body),
  put: <T>(path: string, body: unknown) => request<T>(path, 'PUT', body),
  delete: <T>(path: string) => request<T>(path, 'DELETE'),
};

export function isNotFound(error: unknown) {
  return error instanceof ApiError && error.status === 404;
}

export function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong. Please try again.';
}
