import { getSupabaseClient } from './supabaseClient';

export interface ApiConfig {
  baseUrl: string;
  timeoutMs: number;
}

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';

export const apiConfig: ApiConfig = {
  baseUrl: API_BASE_URL.replace(/\/+$/, ''),
  timeoutMs: 10000,
};

async function getAuthHeader(): Promise<Record<string, string>> {
  const supabase = getSupabaseClient();
  if (!supabase) return {};
  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

export async function apiRequest<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), apiConfig.timeoutMs);
  const authHeader = await getAuthHeader();

  try {
    const response = await fetch(`${apiConfig.baseUrl}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...authHeader,
        ...(options?.headers ?? {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      let detail = response.statusText;
      try {
        const body = (await response.json()) as {
          error?: { message?: string };
        };
        if (body?.error?.message) detail = body.error.message;
      } catch {
        // Use HTTP statusText fallback
      }
      throw new Error(`API ${response.status}: ${detail}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

export async function checkBackendHealth(): Promise<boolean> {
  try {
    await apiRequest<{ status: string }>('/health');
    return true;
  } catch {
    return false;
  }
}
