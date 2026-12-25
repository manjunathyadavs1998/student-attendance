export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(response: Response, body: unknown) {
    const message = typeof body === 'object' && body && 'message' in body ? body.message : body;
    super(
      typeof message === 'string' && message.trim()
        ? message
        : `HTTP ${response.status} ${response.statusText}`.trim(),
    );
    this.name = 'ApiError';
    this.status = response.status;
    this.body = body;
  }
}

interface ApiOptions extends RequestInit {
  // Accept the typed query interfaces in types/api without requiring an index signature.
  params?: object;
}

/** Pass a path relative to the API prefix, e.g. apiFetch<Student[]>('/students', { params }). */
export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const { params, ...init } = options;
  const base = (import.meta.env.VITE_API_URL?.trim() || '/api').replace(/\/+$/, '');
  const url = new URL(`${base}/${path.replace(/^\/+/, '')}`, window.location.origin);
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value != null) url.searchParams.set(key, String(value));
  }

  // Forward the caller's signal and let network failures and cancellation propagate.
  const response = await fetch(url, init);
  if (!response.ok) {
    const text = await response.text();
    let body: unknown = text;
    try {
      body = JSON.parse(text);
    } catch {
      // Plain text and empty error responses still carry a useful HTTP status.
    }
    throw new ApiError(response, body);
  }

  if (response.status === 204 || response.status === 205) return undefined as T;
  return response.json();
}
