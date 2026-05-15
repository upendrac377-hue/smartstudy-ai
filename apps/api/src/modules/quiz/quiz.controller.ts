import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import type { AuthUser } from "@smartstudy/types";
import { CurrentUser } from "../../shared/current-user.decorator";
import { JwtAuthGuard } from "../../shared/jwt-auth.guard";
import { GenerateQuizDto, SubmitAttemptDto } from "./quiz.dto";
import { QuizService } from "./quiz.service";

@UseGuards(JwtAuthGuard)
@Controller("quiz")
export class QuizController {
  constructor(private readonly quiz: QuizService) {}

  @Post("generate")
  generate(@CurrentUser() user: AuthUser, @Body() dto: GenerateQuizDto) {
    return this.quiz.generate(user.id, dto);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.quiz.list(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.quiz.getOwned(user.id, id);
  }

  @Post(":id/attempt")
  attempt(@CurrentUser() user: AuthUser, @Param("id") id: string, @Body() dto: SubmitAttemptDto) {
    return this.quiz.attempt(user.id, id, dto.answers, dto.timeTaken);
  }
}
