import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCESS_TOKEN_KEY = "mhs_access_token";
const REFRESH_TOKEN_KEY = "mhs_refresh_token";
const API_BASE_URL_KEY = "mhs_api_base_url";
const DEFAULT_BASE_URL = "https://mentalhealth-production-fb51.up.railway.app";

function normalizeBaseUrl(url?: string | null) {
  const raw = (url ?? DEFAULT_BASE_URL).trim() || DEFAULT_BASE_URL;
  return raw.replace(/\/$/, "").replace(/\/api$/, "");
}

export async function getStoredApiBaseUrl() {
  const value = await AsyncStorage.getItem(API_BASE_URL_KEY);
  return normalizeBaseUrl(value);
}

export async function setStoredApiBaseUrl(url: string) {
  await AsyncStorage.setItem(API_BASE_URL_KEY, normalizeBaseUrl(url));
}

export async function getAccessToken() {
  return AsyncStorage.getItem(ACCESS_TOKEN_KEY);
}

export async function setTokens(access: string, refresh?: string | null) {
  await AsyncStorage.setItem(ACCESS_TOKEN_KEY, access);
  if (refresh) {
    await AsyncStorage.setItem(REFRESH_TOKEN_KEY, refresh);
  }
}

export async function clearTokens() {
  await AsyncStorage.multiRemove([ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY]);
}

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.status = status;
    this.data = data;
  }
}

function extractApiErrorMessage(data: unknown, status: number) {
  if (data && typeof data === "object") {
    if ("detail" in data) {
      return String((data as { detail: unknown }).detail);
    }

    const firstEntry = Object.entries(data as Record<string, unknown>)[0];
    if (firstEntry) {
      const [key, value] = firstEntry;
      if (Array.isArray(value) && value.length > 0) {
        return `${key}: ${String(value[0])}`;
      }
      if (typeof value === "string" && value) {
        return `${key}: ${value}`;
      }
    }
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return `Request failed (${status})`;
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  isFormData?: boolean;
};

export async function apiFetch<T = unknown>(path: string, options: RequestOptions = {}) {
  const { method = "GET", body, isFormData = false } = options;
  const baseUrl = await getStoredApiBaseUrl();
  const token = await getAccessToken();
  const headers: Record<string, string> = {};

  if (token) headers.Authorization = `Bearer ${token}`;

  let payload: BodyInit | string | undefined;
  if (body !== undefined) {
    if (isFormData) {
      payload = body as BodyInit;
    } else {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }
  }

  const url = `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: payload });
  } catch (error) {
    throw new ApiError("Could not reach the server. Check the API base URL.", 0, error);
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json().catch(() => null) : await res.text();

  if (res.status === 401) {
    await clearTokens();
  }

  if (!res.ok) {
    const detail = extractApiErrorMessage(data, res.status);
    throw new ApiError(detail, res.status, data);
  }

  return data as T;
}

export const api = {
  get: <T = unknown>(path: string) => apiFetch<T>(path, { method: "GET" }),
  post: <T = unknown>(path: string, body?: unknown) => apiFetch<T>(path, { method: "POST", body }),
  patch: <T = unknown>(path: string, body?: unknown) => apiFetch<T>(path, { method: "PATCH", body }),
  delete: <T = unknown>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
  postForm: <T = unknown>(path: string, body: FormData) =>
    apiFetch<T>(path, { method: "POST", body, isFormData: true }),
};
