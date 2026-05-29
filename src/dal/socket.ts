import { io, type Socket } from "socket.io-client";

import type { JobUpdateEvent } from "@/types/job";
import { BACKEND_URL } from "./utils";

export interface ServerToClientEvents {
  job_update: (payload: JobUpdateEvent) => void;
}

export type ClientToServerEvents = Record<string, never>;

export type JobSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function createJobSocket(token: string): JobSocket {
  const socket: JobSocket = io(BACKEND_URL, {
    query: { token },
    transports: ["websocket", "polling"],
  });
  return socket;
}
