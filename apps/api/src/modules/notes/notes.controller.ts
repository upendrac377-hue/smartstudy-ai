import { Body, Controller, Get, Param, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { AuthUser } from "@smartstudy/types";
import { CurrentUser } from "../../shared/current-user.decorator";
import { JwtAuthGuard } from "../../shared/jwt-auth.guard";
import { NotesService } from "./notes.service";
import { UploadNoteDto } from "./notes.dto";

@UseGuards(JwtAuthGuard)
@Controller("notes")
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  upload(@CurrentUser() user: AuthUser, @Body() dto: UploadNoteDto, @UploadedFile() file: Express.Multer.File) {
    return this.notes.upload(user.id, dto, file);
  }

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.notes.list(user.id);
  }

  @Get(":id")
  get(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.notes.getOwned(user.id, id);
  }

  @Post(":id/summarize")
  summarize(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.notes.summarize(user.id, id);
  }

  @Post(":id/flashcards")
  flashcards(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.notes.flashcards(user.id, id);
  }

  @Post(":id/embed")
  embed(@CurrentUser() user: AuthUser, @Param("id") id: string) {
    return this.notes.embed(user.id, id);
  }
}
