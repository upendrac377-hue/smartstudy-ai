import { describe, expect, it } from "vitest";
import { loadEnv } from "./index";

const baseEnv = {
  NODE_ENV: "production",
  DATABASE_URL: "postgresql://user:password@example.com:5432/smartstudy?schema=public",
  REDIS_URL: "redis://example.com:6379",
  JWT_ACCESS_SECRET: "access-secret-with-more-than-thirty-two-characters",
  JWT_REFRESH_SECRET: "refresh-secret-with-more-than-thirty-two-characters",
  WEB_ORIGIN: "https://app.example.com",
  AI_PROVIDER: "mock"
};

describe("production environment validation", () => {
  it("rejects placeholder JWT secrets in production", () => {
    expect(() =>
      loadEnv({
        ...baseEnv,
        JWT_ACCESS_SECRET: "change-me-access-secret-1",
        JWT_REFRESH_SECRET: "change-me-refresh-secret"
      })
    ).toThrow();
  });

  it("rejects matching access and refresh secrets in production", () => {
    expect(() =>
      loadEnv({
        ...baseEnv,
        JWT_ACCESS_SECRET: baseEnv.JWT_ACCESS_SECRET,
        JWT_REFRESH_SECRET: baseEnv.JWT_ACCESS_SECRET
      })
    ).toThrow();
  });

  it("requires an API key for the OpenAI-compatible provider in production", () => {
    expect(() =>
      loadEnv({
        ...baseEnv,
        AI_PROVIDER: "openai-compatible"
      })
    ).toThrow();
  });

  it("accepts a complete production environment", () => {
    expect(loadEnv(baseEnv).NODE_ENV).toBe("production");
  });
});
