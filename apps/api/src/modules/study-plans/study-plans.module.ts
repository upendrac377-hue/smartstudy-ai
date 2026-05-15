import { Module } from "@nestjs/common";
import { StudyPlansController } from "./study-plans.controller";
import { StudyPlansService } from "./study-plans.service";
import { PrismaService } from "../../shared/prisma.service";

@Module({
  controllers: [StudyPlansController],
  providers: [StudyPlansService, PrismaService]
})
export class StudyPlansModule {}

