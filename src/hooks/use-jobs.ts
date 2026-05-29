"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { useAuthToken } from "@/contexts/auth-token-context";
import { ApiError, createJobSocket, Jobs } from "@/dal";
import type { CreateJobInput, Job, JobUpdateEvent } from "@/types/job";

export type SubmitResult = { ok: true } | { ok: false; error: string };

export interface UseJobs {
  jobs: Job[];
  loading: boolean;
  loadError: string | null;
  submit: (input: CreateJobInput) => Promise<SubmitResult>;
}

export function useJobs(): UseJobs {
  const router = useRouter();
  const { token, setToken, ready } = useAuthToken();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const handleUnauthorized = useCallback(() => {
    setToken(null);
    router.replace("/login?reason=unauthorized");
  }, [setToken, router]);

  useEffect(() => {
    if (!ready || !token) return;
    const controller = new AbortController();
    Jobs.list(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setJobs(data);
        setLoadError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.isUnauthorized) {
          handleUnauthorized();
          return;
        }
        setLoadError("Could not load jobs. Please retry.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [ready, token, handleUnauthorized]);

  useEffect(() => {
    if (!ready || !token) return;
    const socket = createJobSocket(token);
    const onUpdate = (payload: JobUpdateEvent) => {
      setJobs((prev) =>
        prev.map((job) =>
          job.id === payload.job_id
            ? {
                ...job,
                state: payload.state,
                error_message: payload.error_message,
                updated_at: payload.timestamp,
              }
            : job,
        ),
      );
    };
    socket.on("job_update", onUpdate);
    socket.on("connect_error", (err) => {
      if (err.message === "unauthorized") handleUnauthorized();
    });
    return () => {
      socket.off("job_update", onUpdate);
      socket.disconnect();
    };
  }, [ready, token, handleUnauthorized]);

  const submit = useCallback(
    async (input: CreateJobInput): Promise<SubmitResult> => {
      try {
        const job = await Jobs.create(input);
        setJobs((prev) => [job, ...prev]);
        return { ok: true };
      } catch (err: unknown) {
        if (err instanceof ApiError) {
          if (err.isUnauthorized) {
            handleUnauthorized();
            return {
              ok: false,
              error: "Session expired. Please sign in again.",
            };
          }
          return { ok: false, error: err.message };
        }
        return { ok: false, error: "Could not reach the server. Please retry." };
      }
    },
    [handleUnauthorized],
  );

  return { jobs, loading, loadError, submit };
}
