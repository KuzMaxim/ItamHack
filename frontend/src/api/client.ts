import { QueryClient } from '@tanstack/react-query';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Token storage
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  if (token) {
    authToken = token;
    localStorage.setItem('auth_token', token);
    console.log('[Auth] Token saved to localStorage');
  } else {
    authToken = null;
    localStorage.removeItem('auth_token');
    console.log('[Auth] Token removed from localStorage');
  }
};

export const getAuthToken = (): string | null => {
  // Всегда читаем из localStorage для актуальности
  const token = localStorage.getItem('auth_token');
  if (token) {
    authToken = token; // Обновляем переменную для синхронизации
  }
  return token;
};

export const getRefreshToken = (): string | null => {
  return localStorage.getItem('refresh_token');
};

export const setRefreshToken = (token: string | null) => {
  if (token) {
    localStorage.setItem('refresh_token', token);
  } else {
    localStorage.removeItem('refresh_token');
  }
};

// Refresh token function
export const refreshAccessToken = async (): Promise<string | null> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    setAuthToken(data.access_token);
    setRefreshToken(data.refresh_token);
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data.access_token;
  } catch {
    return null;
  }
};

// Initialize token from Telegram WebApp
export const initFromTelegram = (): string | null => {
  const tg = window.Telegram?.WebApp;
  if (tg?.initData) {
    // In production, you'd exchange initData for a JWT token
    // For now, we'll use initData as the token
    setAuthToken(tg.initData);
    return tg.initData;
  }
  return null;
};

// API Client
class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = getAuthToken();
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
      console.log(`[API] Token present: ${token.substring(0, 20)}...`);
    } else {
      console.log('[API] No token available');
    }

    try {
      const url = `${this.baseUrl}${endpoint}`;
      console.log(`[API] ${options.method || 'GET'} ${url}`);
      const response = await fetch(url, {
        ...options,
        headers,
      });

      if (!response.ok) {
        // Если 401 или 403, пробуем обновить токен (только для не-auth endpoints)
        if ((response.status === 401 || response.status === 403) && token && !endpoint.includes('/auth/')) {
          console.log(`[API] Got ${response.status}, trying to refresh token...`);
          const newToken = await refreshAccessToken();
          if (newToken) {
            console.log('[API] Token refreshed, retrying request');
            // Повторяем запрос с новым токеном
            (headers as Record<string, string>)['Authorization'] = `Bearer ${newToken}`;
            const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, {
              ...options,
              headers,
            });
            if (retryResponse.ok) {
              return retryResponse.json();
            }
            // Если повторный запрос тоже не удался, пробуем еще раз с новым токеном
            const errorData = await retryResponse.json().catch(() => ({ message: 'Request failed' }));
            console.error(`[API] Retry failed: ${endpoint}`, errorData);
            throw new Error(errorData.message || errorData.detail || `HTTP ${retryResponse.status}`);
          } else {
            console.log('[API] Token refresh failed, clearing tokens');
            // Если refresh не удался - очищаем токены
            setAuthToken(null);
            setRefreshToken(null);
            localStorage.removeItem('user');
          }
        }
        const error = await response.json().catch(() => ({ message: 'Request failed' }));
        console.error(`[API] Request failed: ${endpoint}`, error);
        throw new Error(error.message || error.detail || `HTTP ${response.status}`);
      }

      const data = await response.json();
      console.log(`[API] Request successful: ${endpoint}`);
      return data;
    } catch (error: any) {
      // Обработка сетевых ошибок (failed to fetch, CORS, etc.)
      if (error instanceof TypeError && error.message.includes('fetch')) {
        throw new Error(
          `Не удалось подключиться к серверу. Проверьте, что API запущен на ${this.baseUrl}`
        );
      }
      throw error;
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  // POST request
  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PATCH request
  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);

// Query Client configuration
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: 2,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 1,
    },
  },
});
