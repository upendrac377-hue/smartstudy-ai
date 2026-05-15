import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { createAiProvider, createEmbedding, retrieveRelevantChunks, tutorChat } from "@smartstudy/ai";
import { PrismaService } from "../../shared/prisma.service";

@Injectable()
export class AiTutorService {
  private readonly ai = createAiProvider(process.env);

  constructor(private readonly prisma: PrismaService) {}

  async createSession(userId: string, input: { title: string; subjectId?: string }) {
    if (input.subjectId) await this.assertSubjectOwned(userId, input.subjectId);
    return this.prisma.chatSession.create({
      data: {
        userId,
        subjectId: input.subjectId,
        title: input.title.slice(0, 120)
      }
    });
  }

  async chat(userId: string, input: { message: string; subjectId?: string; sessionId?: string }) {
    let session = input.sessionId
      ? await this.prisma.chatSession.findUnique({ where: { id: input.sessionId } })
      : null;
    if (session && session.userId !== userId) throw new ForbiddenException("Invalid chat session");
    if (session?.subjectId && input.subjectId && session.subjectId !== input.subjectId) {
      throw new BadRequestException("Chat session subject does not match the requested subject");
    }
    const subjectId = session?.subjectId ?? input.subjectId;
    if (subjectId) await this.assertSubjectOwned(userId, subjectId);
    if (!session) {
      session = await this.prisma.chatSession.create({
        data: { userId, subjectId, title: input.message.slice(0, 80) }
      });
    }

    const vectorChunks = await this.retrieveByVector(userId, input.message, subjectId);
    const chunks = vectorChunks.length ? [] : await this.prisma.noteChunk.findMany({
      where: { userId, ...(subjectId ? { subjectId } : {}) },
      include: { note: { select: { title: true } } },
      take: 100,
      orderBy: { updatedAt: "desc" }
    });
    const relevant = vectorChunks.length
      ? vectorChunks
      : retrieveRelevantChunks(
          input.message,
          chunks.map((chunk) => ({
            id: chunk.id,
            noteId: chunk.noteId,
            noteTitle: chunk.note.title,
            content: chunk.content
          }))
        );
    const answer = await tutorChat(this.ai, input.message, relevant);
    await this.prisma.chatMessage.createMany({
      data: [
        { sessionId: session.id, role: "USER", content: input.message },
        { sessionId: session.id, role: "ASSISTANT", content: answer.answer, citations: answer.citations as never }
      ]
    });
    return { sessionId: session.id, ...answer };
  }

  sessions(userId: string) {
    return this.prisma.chatSession.findMany({
      where: { userId },
      include: { messages: { orderBy: { createdAt: "asc" }, take: 1 } },
      orderBy: { updatedAt: "desc" }
    });
  }

  async session(userId: string, id: string) {
    const session = await this.prisma.chatSession.findUnique({
      where: { id },
      include: { messages: { orderBy: { createdAt: "asc" } } }
    });
    if (!session) throw new NotFoundException("Session not found");
    if (session.userId !== userId) throw new ForbiddenException("Invalid chat session");
    return session;
  }

  private async retrieveByVector(userId: string, message: string, subjectId?: string) {
    const embedding = await createEmbedding(this.ai, message);
    const vector = `[${embedding.join(",")}]`;
    const subjectFilter = subjectId ? `AND c."subjectId" = $3` : "";
    const rows = await this.prisma.$queryRawUnsafe<
      Array<{ id: string; noteId: string; noteTitle: string; content: string; score: number }>
    >(
      `
      SELECT c.id, c."noteId", n.title as "noteTitle", c.content, 1 - (c.embedding <=> $1::vector) as score
      FROM "NoteChunk" c
      JOIN "Note" n ON n.id = c."noteId"
      WHERE c."userId" = $2 AND c.embedding IS NOT NULL ${subjectFilter}
      ORDER BY c.embedding <=> $1::vector
      LIMIT 5
      `,
      subjectId ? vector : vector,
      userId,
      ...(subjectId ? [subjectId] : [])
    );
    return rows.map((row) => ({
      id: row.id,
      noteId: row.noteId,
      noteTitle: row.noteTitle,
      content: row.content,
      score: row.score
    }));
  }

  private async assertSubjectOwned(userId: string, subjectId: string) {
    const subject = await this.prisma.subject.findUnique({ where: { id: subjectId } });
    if (!subject || subject.userId !== userId) throw new ForbiddenException("Invalid subject");
  }
}
