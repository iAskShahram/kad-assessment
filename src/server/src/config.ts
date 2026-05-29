import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().default(8000),
  SEED_PATH: z.string().default("../../data/seed.json"),
  CORS_ORIGIN: z.string().default("http://localhost:3000"),
  TRANSITION_TO_RUNNING_SECONDS: z.coerce.number().default(1),
  TRANSITION_TO_TERMINAL_SECONDS: z.coerce.number().default(1),
});

export type AppConfig = z.infer<typeof envSchema>;

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  return envSchema.parse(env);
}
