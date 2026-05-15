import { Module } from "@nestjs/common";
import { SubjectsController } from "./subjects.controller";
import { SubjectsService } from "./subjects.service";
import { PrismaService } from "../../shared/prisma.service";
import { AuditService } from "../../shared/audit.service";

@Module({
  controllers: [SubjectsController],
  providers: [SubjectsService, PrismaService, AuditService],
  exports: [SubjectsService]
})
export class SubjectsModule {}

