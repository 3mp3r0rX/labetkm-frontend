const API_BASE_URL = "/api/v1";
const DEFAULT_TIMEOUT = 30000;

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = "ApiError";
  }
}

let isRefreshing = false;
let refreshQueue: Array<(ok: boolean) => void> = [];

async function attemptTokenRefresh(): Promise<boolean> {
  if (isRefreshing) {
    return new Promise((resolve) => refreshQueue.push(resolve));
  }
  isRefreshing = true;
  try {
    const res = await fetch(`${API_BASE_URL}/authentication/refresh`, {
      method: "POST",
      credentials: "include",
    });
    const ok = res.ok;
    refreshQueue.forEach((cb) => cb(ok));
    refreshQueue = [];
    return ok;
  } catch {
    refreshQueue.forEach((cb) => cb(false));
    refreshQueue = [];
    return false;
  } finally {
    isRefreshing = false;
  }
}

async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit & { skipContentType?: boolean; timeout?: number; _isRetry?: boolean }
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  const timeout = options?.timeout ?? DEFAULT_TIMEOUT;

  const headers: HeadersInit = {};
  if (!options?.skipContentType) {
    headers["Content-Type"] = "application/json";
  }
  if (options?.headers) {
    Object.assign(headers, options.headers);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  const config: RequestInit = {
    ...options,
    headers,
    signal: controller.signal,
    credentials: "include",
  };

  try {
    const response = await fetch(url, config);
    clearTimeout(timeoutId);

    if (response.status === 401 && !options?._isRetry) {
      const refreshed = await attemptTokenRefresh();
      if (refreshed) {
        return apiRequest<T>(endpoint, { ...options, _isRetry: true });
      }
      // Refresh failed — dispatch event so AuthContext can clear state
      window.dispatchEvent(new Event("auth:expired"));
      throw new ApiError(401, "Session expired. Please log in again.");
    }

    if (!response.ok) {
      let errorMessage = "Request failed";
      try {
        const errorText = await response.text();
        if (process.env.NODE_ENV !== "production") {
          console.error(`API Error [${endpoint}]: Status ${response.status}`, errorText);
        }
        try {
          const errorData = JSON.parse(errorText);
          errorMessage = errorData.message || errorData.error || errorMessage;
        } catch {
          errorMessage = errorText || errorMessage;
        }
      } catch {
        errorMessage = "Unable to connect to server";
      }
      throw new ApiError(response.status, errorMessage);
    }

    const text = await response.text();
    if (!text) return undefined as T;
    return JSON.parse(text);
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === "AbortError") {
      throw new ApiError(408, "Request timed out. Please try again.");
    }
    throw error;
  }
}

export { apiRequest, ApiError, API_BASE_URL };
