import { ConflictException, ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { PrismaService } from "../../shared/prisma.service";
import { AuditService } from "../../shared/audit.service";
import { CreateSubjectDto, UpdateSubjectDto } from "./subjects.dto";

@Injectable()
export class SubjectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async create(userId: string, dto: CreateSubjectDto) {
    try {
      const subject = await this.prisma.subject.create({
        data: {
          userId,
          name: dto.name,
          description: dto.description,
          examDate: dto.examDate ? new Date(dto.examDate) : undefined,
          difficultyLevel: dto.difficultyLevel
        }
      });
      await this.audit.log({ userId, action: "subject.create", entity: "Subject", entityId: subject.id });
      return subject;
    } catch (error) {
      this.rethrowKnownError(error);
    }
  }

  list(userId: string) {
    return this.prisma.subject.findMany({
      where: { userId },
      include: { _count: { select: { notes: true, quizzes: true, studyPlans: true } } },
      orderBy: { updatedAt: "desc" }
    });
  }

  async getOwned(userId: string, id: string) {
    const subject = await this.prisma.subject.findUnique({ where: { id } });
    if (!subject) throw new NotFoundException("Subject not found");
    if (subject.userId !== userId) throw new ForbiddenException("You cannot access this subject");
    return subject;
  }

  async update(userId: string, id: string, dto: UpdateSubjectDto) {
    await this.getOwned(userId, id);
    let subject;
    try {
      subject = await this.prisma.subject.update({
        where: { id },
        data: {
          name: dto.name,
          description: dto.description,
          examDate: dto.examDate ? new Date(dto.examDate) : undefined,
          difficultyLevel: dto.difficultyLevel
        }
      });
    } catch (error) {
      this.rethrowKnownError(error);
    }
    await this.audit.log({ userId, action: "subject.update", entity: "Subject", entityId: id });
    return subject;
  }

  async remove(userId: string, id: string) {
    await this.getOwned(userId, id);
    await this.prisma.subject.delete({ where: { id } });
    await this.audit.log({ userId, action: "subject.delete", entity: "Subject", entityId: id });
    return { ok: true };
  }

  private rethrowKnownError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new ConflictException("A subject with this name already exists");
    }
    throw error;
  }
}
