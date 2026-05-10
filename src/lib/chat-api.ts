import { api } from "./api";

export type Sender = "user" | "assistant";
export type SessionFlow = "discovery" | "active_support" | "crisis";

export interface ChatMessage {
  id: number;
  sender: Sender;
  content: string;
  audio_url?: string | null;
  is_voice?: boolean;
  voice_duration_ms?: number;
  suggested_replies?: string[] | null;
  suggested_buttons?: string[] | null;
  metadata?: Record<string, unknown> | null;
  created_at: string;
}

export interface ChatSession {
  id: number;
  title: string | null;
  status: string;
  current_flow?: SessionFlow | null;
  created_at: string;
}

export interface SendMessageResponse {
  user_message: ChatMessage;
  assistant_message: ChatMessage;
  audio_base64?: string | null;
  transcription?: string | null;
}

export interface UploadableAudio {
  uri: string;
  name?: string;
  type?: string;
}

export interface TranscribeResponse {
  transcription: string;
  filename?: string;
  content_type?: string;
}

export const chatApi = {
  getSessions: () => api.get<ChatSession[]>("/api/chat/sessions"),
  createSession: (title?: string) => api.post<ChatSession>("/api/chat/sessions", { title: title ?? null }),
  deleteSession: (sessionId: number) => api.delete(`/api/chat/sessions/${sessionId}/`),
  getMessages: (sessionId: number) => api.get<ChatMessage[]>(`/api/chat/sessions/${sessionId}/messages`),
  sendText: (sessionId: number, content: string) =>
    api.post<SendMessageResponse>(`/api/chat/sessions/${sessionId}/messages`, { content }),
  sendAudio: (sessionId: number, audio: UploadableAudio, content?: string) => {
    const data = new FormData();
    const file: Record<string, string> = {
      uri: audio.uri,
      name: audio.name ?? "recording.m4a",
    };
    if (audio.type) file.type = audio.type;
    data.append("audio", file as any);
    if (content) data.append("content", content);
    return api.postForm<SendMessageResponse>(`/api/chat/sessions/${sessionId}/messages`, data);
  },
  transcribeAudio: (audio: UploadableAudio) => {
    const data = new FormData();
    const file: Record<string, string> = {
      uri: audio.uri,
      name: audio.name ?? "recording.m4a",
    };
    if (audio.type) file.type = audio.type;
    data.append("audio", file as any);
    return api.postForm<TranscribeResponse>("/api/voice/transcribe/", data);
  },
};
