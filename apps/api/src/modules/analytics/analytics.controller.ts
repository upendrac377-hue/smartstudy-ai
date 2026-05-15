import { Controller, Get, UseGuards } from "@nestjs/common";
import type { AuthUser } from "@smartstudy/types";
import { CurrentUser } from "../../shared/current-user.decorator";
import { JwtAuthGuard } from "../../shared/jwt-auth.guard";
import { AnalyticsService } from "./analytics.service";

@UseGuards(JwtAuthGuard)
@Controller("analytics")
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get("dashboard")
  dashboard(@CurrentUser() user: AuthUser) {
    return this.analytics.dashboard(user.id);
  }

  @Get("progress")
  progress(@CurrentUser() user: AuthUser) {
    return this.analytics.progress(user.id);
  }

  @Get("weak-topics")
  weakTopics(@CurrentUser() user: AuthUser) {
    return this.analytics.weakTopics(user.id);
  }
}
