import type { JobStore } from "../db/job-store.js";
import type { Emitter } from "../realtime/socket.js";
import type { Job, JobUpdateEvent } from "../schemas/job.schema.js";

const FAULT_ASSET = "asset-fault";
const FAULT_MESSAGE = "Simulated failure (asset-fault)";

export interface StateMachine {
  schedule(job: Job, userId: string): void;
}

export function createStateMachine(deps: {
  store: JobStore;
  emit: Emitter;
  runningSeconds: number;
  terminalSeconds: number;
}): StateMachine {
  const { store, emit, runningSeconds, terminalSeconds } = deps;

  function emitFor(userId: string, job: Job): void {
    const payload: JobUpdateEvent = {
      job_id: job.id,
      state: job.state,
      error_message: job.error_message,
      timestamp: job.updated_at,
    };
    emit(userId, payload);
  }

  return {
    schedule(job, userId) {
      setTimeout(() => {
        const running = store.applyTransition(job.id, "RUNNING", null);
        if (!running) return;
        emitFor(userId, running);

        setTimeout(() => {
          const isFault = job.asset_id === FAULT_ASSET;
          const terminal = store.applyTransition(
            job.id,
            isFault ? "FAILED" : "COMPLETED",
            isFault ? FAULT_MESSAGE : null,
          );
          if (!terminal) return;
          emitFor(userId, terminal);
        }, terminalSeconds * 1000);
      }, runningSeconds * 1000);
    },
  };
}
