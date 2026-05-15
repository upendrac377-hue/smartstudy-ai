import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import type { AuthUser } from "@smartstudy/types";
import { CurrentUser } from "../../shared/current-user.decorator";
import { JwtAuthGuard } from "../../shared/jwt-auth.guard";
import { GenerateStudyPlanDto, UpdateTaskDto } from "./study-plans.dto";
import { StudyPlansService } from "./study-plans.service";

@UseGuards(JwtAuthGuard)
@Controller("study-plans")
export class StudyPlansController {
  constructor(private readonly plans: StudyPlansService) {}

  @Post("generate")
  generate(@CurrentUser() user: AuthUser, @Body() dto: GenerateStudyPlanDto) {
    return this.plans.generate(user.id, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.plans.list(user.id);
  }

  @Patch(":id/task/:taskId")
  updateTask(@CurrentUser() user: AuthUser, @Param("id") id: string, @Param("taskId") taskId: string, @Body() dto: UpdateTaskDto) {
    return this.plans.updateTask(user.id, id, taskId, dto.status);
  }
}

