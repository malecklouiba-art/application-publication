import { useAuthStore } from '@/store/auth-store';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  skipAuth?: boolean;
}

let refreshPromise: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const { refreshToken, setSession, clear } = useAuthStore.getState();
  if (!refreshToken) return false;

  const response = await fetch(`${API_URL}/api/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    clear();
    return false;
  }

  const tokens = (await response.json()) as { accessToken: string; refreshToken: string };
  setSession(tokens);
  return true;
}

async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { message?: string | string[] };
    if (Array.isArray(data.message)) return data.message.join(', ');
    if (data.message) return data.message;
  } catch {
    // response had no JSON body
  }
  return response.statusText || 'Une erreur est survenue';
}

// Retries once after a silent token refresh on 401 — shared by both the JSON
// and multipart-upload request paths below.
async function fetchWithAuthRetry(
  doFetch: () => Promise<Response>,
  skipAuth?: boolean,
): Promise<Response> {
  let response = await doFetch();

  if (response.status === 401 && !skipAuth) {
    refreshPromise ??= refreshSession().finally(() => {
      refreshPromise = null;
    });
    const refreshed = await refreshPromise;
    if (refreshed) {
      response = await doFetch();
    }
  }

  return response;
}

async function toResult<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new ApiError(response.status, await parseErrorMessage(response));
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, skipAuth, headers, ...rest } = options;

  const doFetch = async (): Promise<Response> => {
    const accessToken = useAuthStore.getState().accessToken;
    return fetch(`${API_URL}${path}`, {
      ...rest,
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken && !skipAuth ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  };

  const response = await fetchWithAuthRetry(doFetch, skipAuth);
  return toResult<T>(response);
}

// multipart/form-data upload — no Content-Type header, so the browser sets
// the multipart boundary itself.
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const doFetch = async (): Promise<Response> => {
    const accessToken = useAuthStore.getState().accessToken;
    return fetch(`${API_URL}${path}`, {
      method: 'POST',
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
      body: formData,
    });
  };

  const response = await fetchWithAuthRetry(doFetch);
  return toResult<T>(response);
}
