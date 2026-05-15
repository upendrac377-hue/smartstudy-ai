import { z } from "zod";

const placeholderSecrets = new Set([
  "change-me-access-secret-1",
  "change-me-refresh-secret",
  "change-me-access-secret-for-local-dev",
  "change-me-refresh-secret-for-local-dev",
  "dev-access-secret-change-me-24",
  "dev-refresh-secret-change-me-24"
]);

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_ACCESS_TTL: z.string().default("15m"),
  JWT_REFRESH_TTL: z.string().default("30d"),
  API_PORT: z.coerce.number().default(4000),
  WEB_ORIGIN: z.string().url().default("http://localhost:3000"),
  TRUST_PROXY: z.coerce.boolean().default(false),
  UPLOAD_DIR: z.string().default("./uploads"),
  MAX_UPLOAD_MB: z.coerce.number().default(25),
  AI_PROVIDER: z.enum(["openai-compatible", "mock"]).default("mock"),
  OPENAI_COMPATIBLE_BASE_URL: z.string().url().default("https://api.openai.com/v1"),
  OPENAI_API_KEY: z.string().optional(),
  AI_CHAT_MODEL: z.string().default("gpt-4o-mini"),
  AI_EMBEDDING_MODEL: z.string().default("text-embedding-3-small")
}).superRefine((env, ctx) => {
  if (env.NODE_ENV !== "production") return;
  if (placeholderSecrets.has(env.JWT_ACCESS_SECRET)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["JWT_ACCESS_SECRET"], message: "Use a unique production access-token secret" });
  }
  if (placeholderSecrets.has(env.JWT_REFRESH_SECRET)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["JWT_REFRESH_SECRET"], message: "Use a unique production refresh-token secret" });
  }
  if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["JWT_REFRESH_SECRET"], message: "Refresh-token secret must differ from access-token secret" });
  }
  if (env.AI_PROVIDER === "openai-compatible" && !env.OPENAI_API_KEY) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["OPENAI_API_KEY"], message: "OPENAI_API_KEY is required in production when AI_PROVIDER is openai-compatible" });
  }
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  return envSchema.parse(source);
}
