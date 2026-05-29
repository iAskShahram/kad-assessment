import { readFileSync } from "node:fs";
import { z } from "zod";

const seedFileSchema = z.object({
  users: z.array(z.object({ user_id: z.string(), name: z.string(), token: z.string() })),
  assets: z.array(z.object({ asset_id: z.string() })),
  operations: z.array(z.string()),
});

export interface SeedUser {
  user_id: string;
  name: string;
  token: string;
}

export interface Seed {
  usersByToken: Map<string, SeedUser>;
  assetIds: Set<string>;
  operations: string[];
}

export function parseSeed(raw: unknown): Seed {
  const data = seedFileSchema.parse(raw);
  const usersByToken = new Map<string, SeedUser>();
  for (const u of data.users) usersByToken.set(u.token, u);
  const assetIds = new Set<string>(data.assets.map((a) => a.asset_id));
  return { usersByToken, assetIds, operations: data.operations };
}

export function loadSeed(path: string): Seed {
  return parseSeed(JSON.parse(readFileSync(path, "utf-8")));
}
