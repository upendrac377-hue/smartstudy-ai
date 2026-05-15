import { Processor, WorkerHost } from "@nestjs/bullmq";
import { Job } from "bullmq";
import { createAiProvider, createEmbedding, generateFlashcards, summarizeNotes } from "@smartstudy/ai";
import { PrismaService } from "../../shared/prisma.service";
import { FileProcessingService } from "./file-processing.service";

@Processor("notes")
export class NotesProcessor extends WorkerHost {
  private readonly ai = createAiProvider(process.env);

  constructor(
    private readonly prisma: PrismaService,
    private readonly files: FileProcessingService
  ) {
    super();
  }

  async process(job: Job<{ noteId: string }>) {
    const note = await this.prisma.note.findUnique({ where: { id: job.data.noteId } });
    if (!note) return;

    try {
      const extractedText = await this.files.extractText(note.storageKey, note.mimeType);
      const chunks = this.files.chunkText(extractedText);
      const summary = await summarizeNotes(this.ai, extractedText);
      const cards = await generateFlashcards(this.ai, extractedText);

      await this.prisma.$transaction(async (tx) => {
        await tx.noteChunk.deleteMany({ where: { noteId: note.id } });
        await tx.flashcard.deleteMany({ where: { noteId: note.id } });
        await tx.note.update({
          where: { id: note.id },
          data: {
            extractedText,
            summary,
            keyPoints: summary
              .split(/[.\n]/)
              .map((line) => line.trim())
              .filter(Boolean)
              .slice(0, 6),
            status: "READY"
          }
        });
        await tx.noteChunk.createMany({
          data: chunks.map((content, chunkIndex) => ({
            noteId: note.id,
            userId: note.userId,
            subjectId: note.subjectId,
            content,
            chunkIndex,
            tokenCount: Math.ceil(content.length / 4)
          }))
        });
        await tx.flashcard.createMany({
          data: cards.map((card) => ({ noteId: note.id, userId: note.userId, ...card }))
        });
      });

      const createdChunks = await this.prisma.noteChunk.findMany({ where: { noteId: note.id } });
      for (const chunk of createdChunks) {
        const embedding = await createEmbedding(this.ai, chunk.content);
        await this.prisma.$executeRawUnsafe(
          `UPDATE "NoteChunk" SET embedding = $1::vector WHERE id = $2`,
          `[${embedding.join(",")}]`,
          chunk.id
        );
      }
    } catch (error) {
      await this.prisma.note.update({ where: { id: note.id }, data: { status: "ERROR" } });
      throw error;
    }
  }
}

