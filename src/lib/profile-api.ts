import { api } from "./api";

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  emergency_number: string | null;
  date_joined: string;
}

export const profileApi = {
  get: () => api.get<UserProfile>("/api/profile/"),
  update: (payload: { first_name?: string; last_name?: string; emergency_number?: string }) =>
    api.patch<UserProfile>("/api/profile/", payload),
};
