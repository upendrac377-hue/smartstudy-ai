import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import Redis from "ioredis";
import { PrismaService } from "../shared/prisma.service";

@Controller("health")
export class HealthController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  health() {
    return this.liveness();
  }

  @Get("live")
  liveness() {
    return { status: "ok", service: "smartstudy-api", timestamp: new Date().toISOString() };
  }

  @Get("ready")
  async readiness() {
    const checks = {
      database: await this.checkDatabase(),
      redis: await this.checkRedis()
    };
    const healthy = Object.values(checks).every((check) => check === "ok");
    if (!healthy) throw new ServiceUnavailableException({ status: "error", checks });
    return { status: "ok", checks, service: "smartstudy-api", timestamp: new Date().toISOString() };
  }

  private async checkDatabase() {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return "ok" as const;
    } catch {
      return "error" as const;
    }
  }

  private async checkRedis() {
    const redis = new Redis(process.env.REDIS_URL ?? "redis://localhost:6379", {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false
    });
    try {
      await redis.connect();
      await redis.ping();
      return "ok" as const;
    } catch {
      return "error" as const;
    } finally {
      redis.disconnect();
    }
  }
}
