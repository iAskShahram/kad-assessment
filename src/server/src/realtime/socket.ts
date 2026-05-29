import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import type { SeedUser } from "../seed.js";
import type { JobUpdateEvent } from "../schemas/job.schema.js";
import { logger } from "../logger.js";

export type Emitter = (userId: string, payload: JobUpdateEvent) => void;

export function authorizeHandshake(
  usersByToken: Map<string, SeedUser>,
  token: string | string[] | undefined,
): string | null {
  if (typeof token !== "string") return null;
  return usersByToken.get(token)?.user_id ?? null;
}

export function createSocketServer(
  httpServer: HttpServer,
  opts: { corsOrigin: string; usersByToken: Map<string, SeedUser> },
): { io: Server; emit: Emitter } {
  const io = new Server(httpServer, {
    cors: { origin: opts.corsOrigin, methods: ["GET", "POST"] },
  });

  io.use((socket, next) => {
    const userId = authorizeHandshake(opts.usersByToken, socket.handshake.query.token);
    if (!userId) {
      next(new Error("unauthorized"));
      return;
    }
    socket.data.userId = userId;
    next();
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId as string;
    void socket.join(`user:${userId}`);
    logger.info({ userId }, "socket connected");
  });

  const emit: Emitter = (userId, payload) => {
    io.to(`user:${userId}`).emit("job_update", payload);
  };

  return { io, emit };
}
