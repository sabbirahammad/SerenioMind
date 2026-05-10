import { api } from "./api";

export interface CommunityPost {
  id: number;
  content: string;
  created_at: string;
}

export const communityApi = {
  list: () => api.get<CommunityPost[]>("/api/community/posts"),
  create: (content: string) => api.post<{ message: string }>("/api/community/posts", { content }),
};
