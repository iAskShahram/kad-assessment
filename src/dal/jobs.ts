import type { CreateJobInput, Job } from "@/types/job";
import { apiRequest } from "./utils";

export const Jobs = {
  list: async (signal?: AbortSignal): Promise<Job[]> => {
    return apiRequest<Job[]>("/api/jobs", { signal });
  },
  get: async (id: string, signal?: AbortSignal): Promise<Job> => {
    return apiRequest<Job>(`/api/jobs/${encodeURIComponent(id)}`, { signal });
  },
  create: async (input: CreateJobInput): Promise<Job> => {
    return apiRequest<Job>("/api/jobs", { method: "POST", body: input });
  },
};
