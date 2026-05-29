import type { CreateJobInput } from "@/types/job";

const ISO_UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|\+00:00)$/;
const FIFTEEN_MIN_MS = 15 * 60_000;
const FOUR_HOURS_MS = 4 * 60 * 60_000;
const ISO_EXAMPLE = "2026-05-19T14:00:00.000Z";

export function validateCreateJob(input: CreateJobInput): string | null {
  if (!input.asset_id.trim()) return "Asset ID is required.";

  const operation = input.operation.trim();
  if (!operation) return "Operation is required.";
  if (input.operation.length > 64) {
    return "Operation must be at most 64 characters.";
  }

  if (!input.start_time.trim()) return "Start time is required.";
  if (!input.end_time.trim()) return "End time is required.";
  if (!ISO_UTC.test(input.start_time)) {
    return `Start time must be an ISO-8601 UTC timestamp (e.g. ${ISO_EXAMPLE}).`;
  }
  if (!ISO_UTC.test(input.end_time)) {
    return `End time must be an ISO-8601 UTC timestamp (e.g. ${ISO_EXAMPLE}).`;
  }

  const start = Date.parse(input.start_time);
  const end = Date.parse(input.end_time);
  if (Number.isNaN(start)) return "Start time is not a valid date.";
  if (Number.isNaN(end)) return "End time is not a valid date.";
  if (!(start < end)) return "Start time must be before end time.";
  if (!(start > Date.now())) return "Start time must be in the future.";

  const duration = end - start;
  if (duration < FIFTEEN_MIN_MS || duration > FOUR_HOURS_MS) {
    return "Duration must be between 15 minutes and 4 hours.";
  }

  return null;
}
