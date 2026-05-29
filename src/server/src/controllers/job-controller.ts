import type { Request, Response } from "express";
import type { JobStore } from "../db/job-store.js";
import type { StateMachine } from "../jobs/state-machine.js";
import { createJobShapeSchema, validateBusinessRules } from "../schemas/job.schema.js";
import { BadRequestError, NotFoundError } from "../utils/errors.js";

export interface JobController {
  create(req: Request, res: Response): void;
  list(req: Request, res: Response): void;
  get(req: Request, res: Response): void;
}

export function createJobController(deps: {
  store: JobStore;
  assetIds: Set<string>;
  stateMachine: StateMachine;
}): JobController {
  const { store, assetIds, stateMachine } = deps;
  return {
    create(req, res) {
      const parsed = createJobShapeSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new BadRequestError(parsed.error.issues[0]?.message ?? "Invalid request body");
      }
      validateBusinessRules(parsed.data, { assetIds, now: Date.now() });
      const userId = req.user!.user_id;
      const job = store.create(parsed.data, userId);
      stateMachine.schedule(job, userId);
      res.status(201).json(job);
    },
    list(req, res) {
      res.status(200).json(store.listForUser(req.user!.user_id));
    },
    get(req, res) {
      const id = req.params.id;
      const job = store.getForUser(typeof id === "string" ? id : "", req.user!.user_id);
      if (!job) throw new NotFoundError("Job not found");
      res.status(200).json(job);
    },
  };
}
