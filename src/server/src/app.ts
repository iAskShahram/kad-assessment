import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import type { SeedUser } from "./seed.js";
import type { JobStore } from "./db/job-store.js";
import type { StateMachine } from "./jobs/state-machine.js";
import { createAuthMiddleware } from "./middlewares/auth.js";
import { errorHandler } from "./middlewares/error-handler.js";
import { requestLogger } from "./middlewares/request-logger.js";
import { createJobController } from "./controllers/job-controller.js";
import { createRoutes } from "./routes/index.js";
import dotenv from "dotenv";

dotenv.config();

export interface AppDeps {
  usersByToken: Map<string, SeedUser>;
  assetIds: Set<string>;
  store: JobStore;
  stateMachine: StateMachine;
  corsOrigin?: string;
  enableRequestLog?: boolean;
}

export function createApp(deps: AppDeps): Express {
  const app = express();

  app.use(
    cors({
      origin: deps.corsOrigin ?? "http://localhost:3000",
      methods: ["GET", "POST", "OPTIONS"],
      allowedHeaders: ["Authorization", "Content-Type"],
    }),
  );
  app.use(helmet());
  app.use(compression());
  app.use(express.json());
  if (deps.enableRequestLog) app.use(requestLogger);

  const auth = createAuthMiddleware(deps.usersByToken);
  const controller = createJobController({
    store: deps.store,
    assetIds: deps.assetIds,
    stateMachine: deps.stateMachine,
  });

  app.use(createRoutes(controller, auth));
  app.use(errorHandler);

  return app;
}
