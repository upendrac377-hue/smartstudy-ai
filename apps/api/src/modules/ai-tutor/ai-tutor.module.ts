import { Module } from "@nestjs/common";
import { AiTutorController } from "./ai-tutor.controller";
import { AiTutorService } from "./ai-tutor.service";
import { PrismaService } from "../../shared/prisma.service";

@Module({
  controllers: [AiTutorController],
  providers: [AiTutorService, PrismaService]
})
export class AiTutorModule {}

