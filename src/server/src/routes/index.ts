import { Router, type RequestHandler } from "express";
import { healthController } from "../controllers/health-controller.js";
import { createJobRoutes } from "./job-routes.js";
import type { JobController } from "../controllers/job-controller.js";

export function createRoutes(controller: JobController, auth: RequestHandler): Router {
  const router = Router();
  router.get("/health", healthController);
  router.use("/api", createJobRoutes(controller, auth));
  return router;
}
