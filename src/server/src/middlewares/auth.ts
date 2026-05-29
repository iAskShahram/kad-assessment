import type { NextFunction, Request, RequestHandler, Response } from "express";
import { UnauthorizedError } from "../utils/errors.js";
import type { SeedUser } from "../seed.js";

export function createAuthMiddleware(usersByToken: Map<string, SeedUser>): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.header("authorization") ?? "";
    const match = header.match(/^Bearer (.+)$/);
    const token = match?.[1];
    const user = token ? usersByToken.get(token) : undefined;
    if (!user) {
      next(new UnauthorizedError("Missing or invalid Authorization header"));
      return;
    }
    req.user = { user_id: user.user_id };
    next();
  };
}
