import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import type { AuthUser } from "@smartstudy/types";
import { CurrentUser } from "../../shared/current-user.decorator";
import { JwtAuthGuard } from "../../shared/jwt-auth.guard";
import { AiTutorService } from "./ai-tutor.service";
import { ChatDto, CreateChatSessionDto } from "./ai-tutor.dto";

@UseGuards(JwtAuthGuard)
@Controller("ai")
export class AiTutorController {
  constructor(private readonly tutor: AiTutorService) {}

  @Post("chat")
  chat(@CurrentUser() user: AuthUser, @Body() dto: ChatDto) {
    return this.tutor.chat(user.id, dto);
  }

  @Post("sessions")
  createSession(@CurrentUser() user: AuthUser, @Body() dto: CreateChatSessionDto) {
    return this.tutor.createSession(user.id, dto);
  }

  @Get("sessions")
  sessions(@CurrentUser() user: AuthUser) {
    return this.tutor.sessions(user.id);
  }

  @Get("sessions/:id")
  session(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.tutor.session(user.id, id);
  }
}
