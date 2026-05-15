import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { createAiProvider, generateQuiz } from "@smartstudy/ai";
import type { QuizQuestion } from "@smartstudy/types";
import { PrismaService } from "../../shared/prisma.service";

@Injectable()
export class QuizService {
  private readonly ai = createAiProvider(process.env);

  constructor(private readonly prisma: PrismaService) {}

  async generate(userId: string, input: { subjectId: string; noteId?: string; difficulty: "EASY" | "MEDIUM" | "HARD" }) {
    const subject = await this.prisma.subject.findUnique({ where: { id: input.subjectId } });
    if (!subject || subject.userId !== userId) throw new ForbiddenException("Invalid subject");
    if (input.noteId) {
      const note = await this.prisma.note.findUnique({ where: { id: input.noteId } });
      if (!note || note.userId !== userId || note.subjectId !== input.subjectId) {
        throw new ForbiddenException("Invalid note");
      }
    }
    const notes = await this.prisma.note.findMany({
      where: { userId, subjectId: input.subjectId, status: "READY", ...(input.noteId ? { id: input.noteId } : {}) }
    });
    if (input.noteId && notes.length === 0) throw new ConflictException("Note is still processing");
    const source = notes.map((note) => note.extractedText).join("\n\n").trim();
    if (!source) throw new BadRequestException("Upload and process notes before generating a quiz");
    const questions = await generateQuiz(this.ai, source, input.difficulty);
    return this.prisma.quiz.create({
      data: {
        userId,
        subjectId: input.subjectId,
        noteId: input.noteId,
        title: `${subject.name} ${input.difficulty.toLowerCase()} quiz`,
        difficulty: input.difficulty,
        questions: questions as object
      }
    });
  }

  list(userId: string) {
    return this.prisma.quiz.findMany({
      where: { userId },
      include: { subject: true, attempts: { orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" }
    });
  }

  async getOwned(userId: string, id: string) {
    const quiz = await this.prisma.quiz.findUnique({ where: { id }, include: { attempts: { orderBy: { createdAt: "desc" } } } });
    if (!quiz) throw new NotFoundException("Quiz not found");
    if (quiz.userId !== userId) throw new ForbiddenException("Invalid quiz");
    return quiz;
  }

  async attempt(userId: string, id: string, answers: number[], timeTakenSec?: number) {
    const quiz = await this.getOwned(userId, id);
    const questions = quiz.questions as unknown as QuizQuestion[];
    if (answers.length !== questions.length) {
      throw new BadRequestException(`Expected ${questions.length} answers`);
    }
    const correct = questions.reduce((sum, question, index) => sum + (answers[index] === question.correctIndex ? 1 : 0), 0);
    const weakTopics = questions.filter((question, index) => answers[index] !== question.correctIndex).map((question) => question.topic);
    return this.prisma.quizAttempt.create({
      data: { quizId: id, userId, answers, score: correct, totalQuestions: questions.length, weakTopics, timeTakenSec }
    });
  }
}
