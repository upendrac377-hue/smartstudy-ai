import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { createAiProvider, generateStudyPlan } from "@smartstudy/ai";
import { PrismaService } from "../../shared/prisma.service";

@Injectable()
export class StudyPlansService {
  private readonly ai = createAiProvider(process.env);

  constructor(private readonly prisma: PrismaService) {}

  async generate(userId: string, input: { subjectId: string; examDate?: string; hoursPerDay: number; weakTopics?: string[] }) {
    const subject = await this.prisma.subject.findUnique({ where: { id: input.subjectId } });
    if (!subject || subject.userId !== userId) throw new ForbiddenException("Invalid subject");
    const tasks = await generateStudyPlan(this.ai, {
      subject: subject.name,
      examDate: input.examDate ?? subject.examDate?.toISOString(),
      weakTopics: input.weakTopics ?? [],
      hoursPerDay: input.hoursPerDay
    });
    return this.prisma.studyPlan.create({
      data: {
        userId,
        subjectId: subject.id,
        title: `${subject.name} study plan`,
        examDate: input.examDate ? new Date(input.examDate) : subject.examDate,
        hoursPerDay: input.hoursPerDay,
        weakTopics: input.weakTopics ?? [],
        tasks: {
          create: tasks.map((task) => ({
            title: task.title,
            description: task.description,
            topic: task.topic,
            date: new Date(task.date),
            durationMin: task.durationMin
          }))
        }
      },
      include: { tasks: true, subject: true }
    });
  }

  list(userId: string) {
    return this.prisma.studyPlan.findMany({ where: { userId }, include: { tasks: true, subject: true }, orderBy: { createdAt: "desc" } });
  }

  async updateTask(userId: string, planId: string, taskId: string, status: "PENDING" | "IN_PROGRESS" | "COMPLETED") {
    const plan = await this.prisma.studyPlan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException("Study plan not found");
    if (plan.userId !== userId) throw new ForbiddenException("Invalid study plan");
    const task = await this.prisma.studyTask.findFirst({ where: { id: taskId, studyPlanId: planId } });
    if (!task) throw new NotFoundException("Study task not found");
    await this.prisma.studyTask.update({ where: { id: taskId }, data: { status } });
    return this.prisma.studyPlan.findUniqueOrThrow({ where: { id: planId }, include: { tasks: true, subject: true } });
  }
}
