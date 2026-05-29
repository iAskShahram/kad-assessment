import { Router, type RequestHandler } from "express";
import type { JobController } from "../controllers/job-controller.js";

export function createJobRoutes(controller: JobController, auth: RequestHandler): Router {
  const router = Router();
  router.use(auth);
  router.post("/jobs", controller.create);
  router.get("/jobs", controller.list);
  router.get("/jobs/:id", controller.get);
  return router;
}
