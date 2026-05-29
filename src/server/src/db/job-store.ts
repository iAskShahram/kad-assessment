import { randomUUID } from "node:crypto";
import { jobSchema, type CreateJobInput, type Job, type JobState } from "../schemas/job.schema.js";

interface Record {
  job: Job;
  userId: string;
  seq: number;
}

export interface JobStore {
  create(input: CreateJobInput, userId: string): Job;
  getForUser(id: string, userId: string): Job | null;
  listForUser(userId: string): Job[];
  applyTransition(id: string, state: JobState, errorMessage: string | null): Job | null;
}

const TERMINAL: ReadonlySet<JobState> = new Set<JobState>(["COMPLETED", "FAILED"]);

export function createJobStore(): JobStore {
  const records = new Map<string, Record>();
  let seqCounter = 0;

  return {
    create(input, userId) {
      const now = new Date().toISOString();
      const job: Job = jobSchema.parse({
        id: randomUUID(),
        asset_id: input.asset_id,
        operation: input.operation,
        start_time: input.start_time,
        end_time: input.end_time,
        state: "PENDING",
        error_message: null,
        created_at: now,
        updated_at: now,
      });
      records.set(job.id, { job, userId, seq: seqCounter++ });
      return job;
    },

    getForUser(id, userId) {
      const rec = records.get(id);
      if (!rec || rec.userId !== userId) return null;
      return rec.job;
    },

    listForUser(userId) {
      return [...records.values()]
        .filter((r) => r.userId === userId)
        .sort(
          (a, b) =>
            b.job.created_at.localeCompare(a.job.created_at) || b.seq - a.seq,
        )
        .map((r) => r.job);
    },

    applyTransition(id, state, errorMessage) {
      const rec = records.get(id);
      if (!rec || TERMINAL.has(rec.job.state)) return null;
      const job: Job = jobSchema.parse({
        ...rec.job,
        state,
        error_message: errorMessage,
        updated_at: new Date().toISOString(),
      });
      records.set(id, { job, userId: rec.userId, seq: rec.seq });
      return job;
    },
  };
}
