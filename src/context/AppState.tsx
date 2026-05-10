import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Linking, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { ApiError, apiFetch, clearTokens, getAccessToken, getStoredApiBaseUrl, setStoredApiBaseUrl, setTokens } from "../lib/api";
import { toAuthUser, type AuthUser } from "../lib/auth";
import { chatApi, type ChatMessage, type ChatSession, type UploadableAudio } from "../lib/chat-api";
import { communityApi, type CommunityPost } from "../lib/community-api";
import { FALLBACK_CATEGORIES, planApi, type DailyTask, type PlanCategory } from "../lib/plan-api";
import { profileApi, type UserProfile } from "../lib/profile-api";

export type ReflectionEntry = {
  id: string;
  question: string;
  answer: string;
  createdAt: string;
};

export type WorryItem = {
  id: string;
  text: string;
  parked: boolean;
};

export type AppUpdateInfo = {
  platform: "android" | "ios";
  currentVersion: string;
  latestVersion: string;
  minimumSupportedVersion: string;
  forceUpdate: boolean;
  updateMessage: string;
  storeUrl: string;
};

type AppContextValue = {
  hydrated: boolean;
  loading: boolean;
  error: string | null;
  user: AuthUser | null;
  profile: UserProfile | null;
  apiBaseUrl: string;
  planCategories: PlanCategory[];
  dailyTask: DailyTask | null;
  chatSessions: ChatSession[];
  activeChatId: number | null;
  activeChatMessages: ChatMessage[];
  communityPosts: CommunityPost[];
  reflections: ReflectionEntry[];
  worries: WorryItem[];
  appUpdate: AppUpdateInfo | null;
  setError: (value: string | null) => void;
  configureApi: (baseUrl: string) => Promise<void>;
  signInWithTokens: (access: string, refresh?: string) => Promise<void>;
  openGoogleSignIn: () => Promise<void>;
  dismissAppUpdate: () => void;
  openStoreUpdate: () => Promise<void>;
  checkAppVersion: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshAll: () => Promise<void>;
  createChat: () => Promise<void>;
  selectChat: (id: number) => Promise<void>;
  deleteChat: (id: number) => Promise<void>;
  sendMessage: (text: string) => Promise<void>;
  sendVoiceMessage: (audio: UploadableAudio, transcript?: string) => Promise<void>;
  addCommunityPost: (content: string) => Promise<void>;
  sendLove: (id: number) => void;
  activatePlan: (categoryId: number) => Promise<void>;
  completeToday: () => Promise<void>;
  saveReflection: (question: string, answer: string) => void;
  addWorry: (text: string) => void;
  parkWorry: (id: string) => void;
  clearParkedWorries: () => void;
  updateProfile: (payload: { firstName: string; lastName: string; emergencyNumber: string }) => Promise<void>;
};

const REFLECTIONS_KEY = "serenio-reflections-mobile";
const WORRIES_KEY = "sereniomind-worry-parking-lot-mobile";
const DEFAULT_REMOTE_API_BASE_URL = "https://mentalhealth-production-fb51.up.railway.app";

type VersionCheckResponse = {
  latest_version: string;
  minimum_supported_version: string;
  force_update: boolean;
  update_message?: string;
  store_url?: string;
};

function normalizeBaseUrl(url?: string | null) {
  return (url ?? "").replace(/\/$/, "").replace(/\/api$/, "");
}

function getCurrentAppVersion() {
  return (
    (Constants.expoConfig as any)?.version ??
    (Constants as any)?.manifest2?.extra?.expoClient?.version ??
    (Constants as any)?.manifest?.version ??
    "1.0.0"
  );
}

function compareVersions(a: string, b: string) {
  const aParts = a.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const bParts = b.split(".").map((part) => Number.parseInt(part, 10) || 0);
  const maxLength = Math.max(aParts.length, bParts.length);

  for (let index = 0; index < maxLength; index += 1) {
    const left = aParts[index] ?? 0;
    const right = bParts[index] ?? 0;
    if (left > right) return 1;
    if (left < right) return -1;
  }

  return 0;
}

async function fetchVersionCheck(baseUrl: string, platform: "android" | "ios", version: string) {
  const normalizedBaseUrl = normalizeBaseUrl(baseUrl) || DEFAULT_REMOTE_API_BASE_URL;
  const endpoint = `${normalizedBaseUrl}/api/app/version-check/?platform=${platform}&version=${encodeURIComponent(version)}`;
  const response = await fetch(endpoint);
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : await response.text();

  if (!response.ok) {
    const message =
      isJson && data && typeof data === "object" && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data as VersionCheckResponse;
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.round(Math.random() * 1000)}`;
}

function guessExpoHostApiBaseUrl() {
  const hostUri =
    (Constants.expoConfig as any)?.hostUri ??
    (Constants as any)?.manifest2?.extra?.expoClient?.hostUri ??
    (Constants as any)?.manifest?.debuggerHost ??
    "";
  if (!hostUri || typeof hostUri !== "string") {
    return Platform.OS === "android" ? "http://10.0.2.2:8000" : "http://localhost:8000";
  }
  const host = hostUri.split(":")[0];
  if (!host || host === "localhost" || host === "127.0.0.1") {
    return Platform.OS === "android" ? "http://10.0.2.2:8000" : "http://localhost:8000";
  }
  return `http://${host}:8000`;
}

function extractTokensFromUrl(rawUrl: string) {
  try {
    const parsed = new URL(rawUrl);
    return {
      access: parsed.searchParams.get("access") ?? undefined,
      refresh: parsed.searchParams.get("refresh") ?? undefined,
      error: parsed.searchParams.get("error") ?? undefined,
    };
  } catch {
    return {};
  }
}

async function fetchRemoteAuthUrl() {
  const response = await fetch(`${DEFAULT_REMOTE_API_BASE_URL}/api/google/auth-url/?platform=mobile`);
  const isJson = response.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : await response.text();

  if (!response.ok) {
    const message =
      isJson && data && typeof data === "object" && "detail" in data
        ? String((data as { detail: unknown }).detail)
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }

  return data as { auth_url: string };
}

function isDeletedSessionError(err: unknown) {
  if (!(err instanceof ApiError)) return false;
  const details = typeof err.data === "string" ? err.data : err.message;
  return err.status === 404 || /ChatSession|DoesNotExist|session/i.test(details);
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiBaseUrl, setApiBaseUrl] = useState(DEFAULT_REMOTE_API_BASE_URL);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [dailyTask, setDailyTask] = useState<DailyTask | null>(null);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [activeChatId, setActiveChatId] = useState<number | null>(null);
  const [activeChatMessages, setActiveChatMessages] = useState<ChatMessage[]>([]);
  const [communityPosts, setCommunityPosts] = useState<CommunityPost[]>([]);
  const [reflections, setReflections] = useState<ReflectionEntry[]>([]);
  const [worries, setWorries] = useState<WorryItem[]>([]);
  const [appUpdate, setAppUpdate] = useState<AppUpdateInfo | null>(null);

  useEffect(() => {
    (async () => {
      let token: string | null = null;
      try {
        const guessedBase = guessExpoHostApiBaseUrl();
        const configuredBase = normalizeBaseUrl((Constants.expoConfig as any)?.extra?.apiBaseUrl as string | undefined);
        const [storedBase, savedToken, savedReflections, savedWorries] = await Promise.all([
          getStoredApiBaseUrl(),
          getAccessToken(),
          AsyncStorage.getItem(REFLECTIONS_KEY),
          AsyncStorage.getItem(WORRIES_KEY),
        ]);
        token = savedToken;
        const normalizedStoredBase = normalizeBaseUrl(storedBase);
        const initialBase =
          normalizedStoredBase ||
          configuredBase ||
          guessedBase ||
          DEFAULT_REMOTE_API_BASE_URL;
        setApiBaseUrl(initialBase);
        if (initialBase !== normalizedStoredBase) {
          await setStoredApiBaseUrl(initialBase);
        }
        if (savedReflections) setReflections(JSON.parse(savedReflections) as ReflectionEntry[]);
        if (savedWorries) setWorries(JSON.parse(savedWorries) as WorryItem[]);
      } finally {
        setHydrated(true);
      }

      if (token) {
        setLoading(true);
        bootstrapFromToken()
          .catch(async (err) => {
            await clearTokens().catch(() => undefined);
            setUser(null);
            setProfile(null);
            setChatSessions([]);
            setActiveChatId(null);
            setActiveChatMessages([]);
            setError(err instanceof ApiError ? err.message : "Session restore failed.");
          })
          .finally(() => {
            setLoading(false);
          });
      }
    })();
  }, []);

  useEffect(() => {
    const applyUrl = async (url: string | null) => {
      if (!url) return;
      const { access, refresh, error } = extractTokensFromUrl(url);
      if (error) {
        setError("Google sign-in failed. Please try again.");
        return;
      }
      if (access) {
        try {
          await setStoredApiBaseUrl(DEFAULT_REMOTE_API_BASE_URL);
          setApiBaseUrl(DEFAULT_REMOTE_API_BASE_URL);
          await setTokens(access, refresh ?? null);
          await bootstrapFromToken();
        } catch (err) {
          setError(err instanceof ApiError ? err.message : "Sign-in completed but profile sync failed.");
        }
      }
    };

    Linking.getInitialURL().then(applyUrl).catch(() => undefined);
    const sub = Linking.addEventListener("url", ({ url }) => {
      applyUrl(url).catch(() => undefined);
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(REFLECTIONS_KEY, JSON.stringify(reflections)).catch(() => undefined);
  }, [reflections, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(WORRIES_KEY, JSON.stringify(worries)).catch(() => undefined);
  }, [worries, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    if (Platform.OS !== "android" && Platform.OS !== "ios") return;

    checkAppVersion().catch(() => undefined);
  }, [hydrated, apiBaseUrl]);

  async function withApiError<T>(fn: () => Promise<T>) {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function bootstrapFromToken() {
    const nextProfile = await profileApi.get();
    setProfile(nextProfile);
    setUser(toAuthUser(nextProfile));

    const [sessions, posts] = await Promise.all([
      chatApi.getSessions().catch(() => [] as ChatSession[]),
      communityApi.list().catch(() => [] as CommunityPost[]),
    ]);
    setChatSessions(sessions);
    setCommunityPosts(posts);

    try {
      const task = await planApi.getDaily();
      setDailyTask(task);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
        setDailyTask(null);
      } else {
        throw err;
      }
    }

    if (sessions[0]) {
      setActiveChatId(sessions[0].id);
      const messages = await chatApi.getMessages(sessions[0].id);
      setActiveChatMessages(messages);
    } else {
      setActiveChatId(null);
      setActiveChatMessages([]);
    }
  }

  async function checkAppVersion() {
    const platform = Platform.OS === "android" ? "android" : Platform.OS === "ios" ? "ios" : null;
    if (!platform) return;

    try {
      const currentVersion = getCurrentAppVersion();
      const response = await fetchVersionCheck(apiBaseUrl, platform, currentVersion);
      const latestVersion = response.latest_version ?? currentVersion;
      const minimumSupportedVersion = response.minimum_supported_version ?? currentVersion;
      const needsForceUpdate =
        Boolean(response.force_update) || compareVersions(currentVersion, minimumSupportedVersion) < 0;
      const hasNewerVersion = compareVersions(currentVersion, latestVersion) < 0;

      if (!needsForceUpdate && !hasNewerVersion) {
        setAppUpdate(null);
        return;
      }

      setAppUpdate({
        platform,
        currentVersion,
        latestVersion,
        minimumSupportedVersion,
        forceUpdate: needsForceUpdate,
        updateMessage: response.update_message?.trim() || "A new version is available.",
        storeUrl:
          response.store_url?.trim() ||
          "https://play.google.com/store/apps/details?id=com.sabbir321.sereniomindmobile",
      });
    } catch {
      // Version check should never block app usage on network/API failures.
    }
  }

  const value = useMemo<AppContextValue>(() => ({
    hydrated,
    loading,
    error,
    user,
    profile,
    apiBaseUrl,
    planCategories: FALLBACK_CATEGORIES,
    dailyTask,
    chatSessions,
    activeChatId,
    activeChatMessages,
    communityPosts,
    reflections,
    worries,
    appUpdate,
    setError,
    configureApi: async (baseUrl: string) => {
      const nextUrl = baseUrl.trim() || guessExpoHostApiBaseUrl() || DEFAULT_REMOTE_API_BASE_URL;
      await setStoredApiBaseUrl(nextUrl);
      setApiBaseUrl(nextUrl.replace(/\/$/, "").replace(/\/api$/, ""));
    },
    signInWithTokens: async (access: string, refresh?: string) =>
      withApiError(async () => {
        await setStoredApiBaseUrl(DEFAULT_REMOTE_API_BASE_URL);
        setApiBaseUrl(DEFAULT_REMOTE_API_BASE_URL);
        await setTokens(access.trim(), refresh?.trim() || null);
        await bootstrapFromToken();
      }),
    openGoogleSignIn: async () =>
      withApiError(async () => {
        const response = await fetchRemoteAuthUrl();
        await Linking.openURL(response.auth_url);
      }),
    dismissAppUpdate: () => {
      setAppUpdate((current) => (current?.forceUpdate ? current : null));
    },
    openStoreUpdate: async () => {
      if (!appUpdate?.storeUrl) return;
      await Linking.openURL(appUpdate.storeUrl);
    },
    checkAppVersion,
    signOut: async () =>
      withApiError(async () => {
        await clearTokens();
        setUser(null);
        setProfile(null);
        setDailyTask(null);
        setChatSessions([]);
        setActiveChatId(null);
        setActiveChatMessages([]);
        setCommunityPosts([]);
        setError(null);
      }),
    refreshAll: async () => withApiError(async () => bootstrapFromToken()),
    createChat: async () =>
      withApiError(async () => {
        const session = await chatApi.createSession();
        const sessions = await chatApi.getSessions();
        setChatSessions(sessions);
        setActiveChatId(session.id);
        setActiveChatMessages([]);
      }),
    selectChat: async (id: number) =>
      withApiError(async () => {
        const messages = await chatApi.getMessages(id);
        setActiveChatId(id);
        setActiveChatMessages(messages);
      }),
    deleteChat: async (id: number) =>
      withApiError(async () => {
        await chatApi.deleteSession(id);
        const sessions = await chatApi.getSessions();
        setChatSessions(sessions);
        const nextId = activeChatId === id ? sessions[0]?.id ?? null : activeChatId;
        setActiveChatId(nextId);
        if (nextId) {
          const messages = await chatApi.getMessages(nextId);
          setActiveChatMessages(messages);
        } else if (activeChatId === id) {
          setActiveChatMessages([]);
        }
      }),
    sendMessage: async (text: string) =>
      withApiError(async () => {
        let sessionId = activeChatId;
        const createAndActivateSession = async () => {
          const session = await chatApi.createSession(text.slice(0, 30));
          setActiveChatId(session.id);
          setActiveChatMessages([]);
          return session.id;
        };

        if (sessionId) {
          const sessions = await chatApi.getSessions();
          if (!sessions.some((session) => session.id === sessionId)) {
            sessionId = null;
          }
        }

        if (!sessionId) {
          sessionId = await createAndActivateSession();
        }

        let response;
        try {
          response = await chatApi.sendText(sessionId, text);
        } catch (err) {
          if (!isDeletedSessionError(err)) throw err;
          sessionId = await createAndActivateSession();
          response = await chatApi.sendText(sessionId, text);
        }

        const assistantMessage = {
          ...response.assistant_message,
          audio_url: response.audio_base64
            ? `data:audio/mp3;base64,${response.audio_base64}`
            : response.assistant_message.audio_url,
        };
        const sessions = await chatApi.getSessions();
        setChatSessions(sessions);
        setActiveChatId(sessionId);
        setActiveChatMessages((current) => [...current, response.user_message, assistantMessage]);
      }),
    sendVoiceMessage: async (audio: UploadableAudio, transcript?: string) =>
      withApiError(async () => {
        let sessionId = activeChatId;
        const createAndActivateSession = async () => {
          const session = await chatApi.createSession(transcript?.slice(0, 30));
          setActiveChatId(session.id);
          setActiveChatMessages([]);
          return session.id;
        };

        if (sessionId) {
          const sessions = await chatApi.getSessions();
          if (!sessions.some((session) => session.id === sessionId)) {
            sessionId = null;
          }
        }

        if (!sessionId) {
          sessionId = await createAndActivateSession();
        }

        let response;
        try {
          response = await chatApi.sendAudio(sessionId, audio, transcript);
        } catch (err) {
          if (!isDeletedSessionError(err)) throw err;
          sessionId = await createAndActivateSession();
          response = await chatApi.sendAudio(sessionId, audio, transcript);
        }

        const assistantMessage = {
          ...response.assistant_message,
          audio_url: response.audio_base64
            ? `data:audio/mp3;base64,${response.audio_base64}`
            : response.assistant_message.audio_url,
        };
        const sessions = await chatApi.getSessions();
        setChatSessions(sessions);
        setActiveChatId(sessionId);
        setActiveChatMessages((current) => [...current, response.user_message, assistantMessage]);
      }),
    addCommunityPost: async (content: string) =>
      withApiError(async () => {
        await communityApi.create(content);
        const posts = await communityApi.list();
        setCommunityPosts(posts);
      }),
    sendLove: (_id: number) => {
      // Backend has no love endpoint yet; keep UI action local-only.
    },
    activatePlan: async (categoryId: number) =>
      withApiError(async () => {
        await planApi.activateCategory(categoryId);
        const task = await planApi.getDaily();
        setDailyTask(task);
      }),
    completeToday: async () =>
      withApiError(async () => {
        await planApi.completeDaily();
        const task = await planApi.getDaily().catch((err) => {
          if (err instanceof ApiError && (err.status === 404 || err.status === 400)) return null;
          throw err;
        });
        setDailyTask(task);
      }),
    saveReflection: (question: string, answer: string) => {
      const entry = { id: makeId("reflection"), question, answer, createdAt: new Date().toISOString() };
      setReflections((current) => [entry, ...current].slice(0, 20));
    },
    addWorry: (text: string) => {
      const entry = { id: makeId("worry"), text, parked: false };
      setWorries((current) => [entry, ...current]);
    },
    parkWorry: (id: string) => {
      setWorries((current) => current.map((item) => (item.id === id ? { ...item, parked: true } : item)));
    },
    clearParkedWorries: () => {
      setWorries((current) => current.filter((item) => !item.parked));
    },
    updateProfile: async ({ firstName, lastName, emergencyNumber }) =>
      withApiError(async () => {
        const nextProfile = await profileApi.update({
          first_name: firstName,
          last_name: lastName,
          emergency_number: emergencyNumber || undefined,
        });
        setProfile(nextProfile);
        setUser(toAuthUser(nextProfile));
      }),
  }), [
    hydrated,
    loading,
    error,
    user,
    profile,
    apiBaseUrl,
    appUpdate,
    dailyTask,
    chatSessions,
    activeChatId,
    activeChatMessages,
    communityPosts,
    reflections,
    worries,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppState must be used within AppProvider");
  return context;
}
