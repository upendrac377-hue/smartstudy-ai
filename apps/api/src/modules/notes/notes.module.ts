import { Module, UnsupportedMediaTypeException } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { BullModule } from "@nestjs/bullmq";
import { NotesController } from "./notes.controller";
import { NotesService } from "./notes.service";
import { FileProcessingService } from "./file-processing.service";
import { LocalStorageService } from "./storage.service";
import { NotesProcessor } from "./notes.processor";
import { PrismaService } from "../../shared/prisma.service";
import { AuditService } from "../../shared/audit.service";

const allowedMimeTypes = new Set([
  "text/plain",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
]);

@Module({
  imports: [
    MulterModule.register({
      dest: process.env.UPLOAD_DIR ?? "./uploads",
      limits: { fileSize: Number(process.env.MAX_UPLOAD_MB ?? 25) * 1024 * 1024 },
      fileFilter: (_request, file, callback) => {
        if (!allowedMimeTypes.has(file.mimetype)) {
          callback(new UnsupportedMediaTypeException("Only PDF, DOCX, and TXT files are supported"), false);
          return;
        }
        callback(null, true);
      }
    }),
    BullModule.registerQueue({ name: "notes" })
  ],
  controllers: [NotesController],
  providers: [NotesService, NotesProcessor, FileProcessingService, LocalStorageService, PrismaService, AuditService],
  exports: [NotesService]
})
export class NotesModule {}
