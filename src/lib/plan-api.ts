import { api } from "./api";

export interface DailyTask {
  day: number;
  title: string;
  description: string;
  is_completed: boolean;
  category?: string | null;
  total_days?: number | null;
}

export interface PlanCategory {
  id: number;
  name: string;
  description?: string | null;
}

export const FALLBACK_CATEGORIES: PlanCategory[] = [
  { id: 1, name: "Anxiety Relief", description: "Grounding, breathing, and gentle reframing for anxious days." },
  { id: 2, name: "Low Mood", description: "Small, kind actions to lift the weight a little." },
  { id: 3, name: "Better Sleep", description: "Wind-down rituals and a calmer relationship with rest." },
  { id: 4, name: "Self-Compassion", description: "Practices for speaking to yourself with more warmth." },
];

export const planApi = {
  getDaily: () => api.get<DailyTask>("/api/plan/daily"),
  completeDaily: () => api.post<{ message: string }>("/api/plan/daily", {}),
  activateCategory: (categoryId: number) => api.post<{ message: string; plan_id: number }>(`/api/plan/activate/${categoryId}`, {}),
};
