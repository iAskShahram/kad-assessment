import { z } from "zod";
import { UnprocessableError } from "../utils/errors.js";

// ISO-8601 UTC with a `Z` or `+00:00` suffix; must also be a real date.
const isoUtc = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|\+00:00)$/,
    "must be an ISO-8601 UTC timestamp",
  )
  .refine((s) => !Number.isNaN(Date.parse(s)), "must be a valid timestamp");

export const jobStateSchema = z.enum(["PENDING", "RUNNING", "COMPLETED", "FAILED"]);

export const createJobShapeSchema = z.object({
  asset_id: z.string(),
  operation: z.string(),
  start_time: isoUtc,
  end_time: isoUtc,
});

export const jobSchema = z.object({
  id: z.string(),
  asset_id: z.string(),
  operation: z.string(),
  start_time: z.string(),
  end_time: z.string(),
  state: jobStateSchema,
  error_message: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export type JobState = z.infer<typeof jobStateSchema>;
export type CreateJobInput = z.infer<typeof createJobShapeSchema>;
export type Job = z.infer<typeof jobSchema>;

export interface JobUpdateEvent {
  job_id: string;
  state: JobState;
  error_message: string | null;
  timestamp: string;
}

const FIFTEEN_MIN_MS = 15 * 60_000;
const FOUR_HOURS_MS = 4 * 60 * 60_000;

export function validateBusinessRules(
  input: CreateJobInput,
  ctx: { assetIds: Set<string>; now: number },
): void {
  if (!ctx.assetIds.has(input.asset_id)) {
    throw new UnprocessableError("asset_id does not exist");
  }
  const op = input.operation.trim();
  if (op.length === 0) throw new UnprocessableError("operation must be a non-empty string");
  if (input.operation.length > 64) {
    throw new UnprocessableError("operation must be at most 64 characters");
  }
  const start = Date.parse(input.start_time);
  const end = Date.parse(input.end_time);
  if (!(start < end)) throw new UnprocessableError("start_time must be before end_time");
  if (!(start > ctx.now)) throw new UnprocessableError("start_time must be in the future");
  const duration = end - start;
  if (duration < FIFTEEN_MIN_MS || duration > FOUR_HOURS_MS) {
    throw new UnprocessableError("duration must be between 15 minutes and 4 hours");
  }
}
