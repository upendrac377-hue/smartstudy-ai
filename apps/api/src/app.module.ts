import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { BullModule } from "@nestjs/bullmq";
import { loadEnv } from "@smartstudy/config";
import { PrismaService } from "./shared/prisma.service";
import { AuditService } from "./shared/audit.service";
import { AuthModule } from "./modules/auth/auth.module";
import { SubjectsModule } from "./modules/subjects/subjects.module";
import { NotesModule } from "./modules/notes/notes.module";
import { AiTutorModule } from "./modules/ai-tutor/ai-tutor.module";
import { QuizModule } from "./modules/quiz/quiz.module";
import { StudyPlansModule } from "./modules/study-plans/study-plans.module";
import { AnalyticsModule } from "./modules/analytics/analytics.module";
import { HealthController } from "./modules/health.controller";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ["../../.env", ".env"],
      validate: loadEnv
    }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    BullModule.forRoot({
      connection: { url: process.env.REDIS_URL ?? "redis://localhost:6379" }
    }),
    AuthModule,
    SubjectsModule,
    NotesModule,
    AiTutorModule,
    QuizModule,
    StudyPlansModule,
    AnalyticsModule
  ],
  controllers: [HealthController],
  providers: [
    PrismaService,
    AuditService,
    { provide: APP_GUARD, useClass: ThrottlerGuard }
  ],
  exports: [PrismaService, AuditService]
})
export class AppModule {}
