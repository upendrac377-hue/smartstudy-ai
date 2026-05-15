import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, PayloadTooLargeException } from "@nestjs/common";
import { InjectQueue } from "@nestjs/bullmq";
import { Queue } from "bullmq";
import { PrismaService } from "../../shared/prisma.service";
import { AuditService } from "../../shared/audit.service";
import { createAiProvider, createEmbedding, generateFlashcards, summarizeNotes } from "@smartstudy/ai";
import { FileProcessingService } from "./file-processing.service";
import { LocalStorageService } from "./storage.service";

@Injectable()
export class NotesService {
  private readonly ai = createAiProvider(process.env);

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly files: FileProcessingService,
    private readonly storage: LocalStorageService,
    @InjectQueue("notes") private readonly notesQueue: Queue
  ) {}

  async upload(userId: string, dto: { subjectId: string; title: string }, file: Express.Multer.File) {
    if (!file) throw new BadRequestException("A note file is required");
    const maxBytes = Number(process.env.MAX_UPLOAD_MB ?? 25) * 1024 * 1024;
    if (file.size > maxBytes) throw new PayloadTooLargeException(`File exceeds ${process.env.MAX_UPLOAD_MB ?? 25}MB limit`);
    this.files.assertSupported(file.mimetype);
    const subject = await this.prisma.subject.findUnique({ where: { id: dto.subjectId } });
    if (!subject || subject.userId !== userId) throw new ForbiddenException("Invalid subject");
    const stored = await this.storage.save(file, `users/${userId}/subjects/${dto.subjectId}`);
    const note = await this.prisma.note.create({
      data: {
        userId,
        subjectId: dto.subjectId,
        title: dto.title,
        fileName: file.originalname,
        mimeType: file.mimetype,
        storageKey: stored.path,
        extractedText: "",
        status: "PROCESSING"
      }
    });
    await this.notesQueue.add("process-note", { noteId: note.id }, { attempts: 3, backoff: { type: "exponential", delay: 5000 } });
    await this.audit.log({ userId, action: "note.upload", entity: "Note", entityId: note.id });
    return note;
  }

  list(userId: string) {
    return this.prisma.note.findMany({ where: { userId }, include: { subject: true }, orderBy: { updatedAt: "desc" } });
  }

  async getOwned(userId: string, id: string) {
    const note = await this.prisma.note.findUnique({ where: { id }, include: { chunks: true, flashcards: true, subject: true } });
    if (!note) throw new NotFoundException("Note not found");
    if (note.userId !== userId) throw new ForbiddenException("You cannot access this note");
    return note;
  }

  async summarize(userId: string, id: string) {
    const note = await this.getOwned(userId, id);
    this.assertReady(note.status, note.extractedText);
    const summary = await summarizeNotes(this.ai, note.extractedText);
    return this.prisma.note.update({ where: { id }, data: { summary } });
  }

  async flashcards(userId: string, id: string) {
    const note = await this.getOwned(userId, id);
    this.assertReady(note.status, note.extractedText);
    const cards = await generateFlashcards(this.ai, note.extractedText);
    await this.prisma.$transaction(async (tx) => {
      await tx.flashcard.deleteMany({ where: { noteId: id, userId } });
      await tx.flashcard.createMany({
        data: cards.map((card) => ({ noteId: id, userId, ...card }))
      });
    });
    return this.prisma.flashcard.findMany({ where: { noteId: id, userId } });
  }

  async embed(userId: string, id: string) {
    const note = await this.getOwned(userId, id);
    this.assertReady(note.status, note.extractedText);
    for (const chunk of note.chunks) {
      const embedding = await createEmbedding(this.ai, chunk.content);
      const vector = `[${embedding.join(",")}]`;
      await this.prisma.$executeRawUnsafe(`UPDATE "NoteChunk" SET embedding = $1::vector WHERE id = $2`, vector, chunk.id);
    }
    await this.audit.log({ userId, action: "note.embed", entity: "Note", entityId: id });
    return { ok: true, chunks: note.chunks.length };
  }

  private assertReady(status: string, extractedText: string) {
    if (status !== "READY" || !extractedText.trim()) {
      throw new ConflictException("Note is still processing");
    }
  }
}
