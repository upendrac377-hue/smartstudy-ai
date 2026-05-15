import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../shared/prisma.service";

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async dashboard(userId: string) {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const [subjects, notes, attempts, plans, completedTasks, completedToday] = await Promise.all([
      this.prisma.subject.findMany({ where: { userId }, include: { _count: { select: { notes: true, quizzes: true } } } }),
      this.prisma.note.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
      this.prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20 }),
      this.prisma.studyPlan.findMany({ where: { userId }, include: { tasks: true, subject: true }, orderBy: { createdAt: "desc" }, take: 1 }),
      this.prisma.studyTask.findMany({
        where: { status: "COMPLETED", studyPlan: { userId } },
        select: { updatedAt: true }
      }),
      this.prisma.studyTask.count({
        where: { status: "COMPLETED", updatedAt: { gte: startOfToday }, studyPlan: { userId } }
      })
    ]);
    const scores = attempts.map((attempt) => Math.round((attempt.score / attempt.totalQuestions) * 100));
    const weakTopics = attempts.flatMap((attempt) => attempt.weakTopics as string[]);
    const weakTopicCounts = new Map<string, number>();
    weakTopics.forEach((topic) => weakTopicCounts.set(topic, (weakTopicCounts.get(topic) ?? 0) + 1));
    return {
      subjects,
      recentNotes: notes,
      quizStats: {
        total: attempts.length,
        avgScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
        bestScore: scores.length ? Math.max(...scores) : 0
      },
      weakTopics: [...weakTopicCounts.entries()].map(([topic, count]) => ({
        topic,
        score: Math.max(0, 100 - count * 20),
        subject: ""
      })),
      activeStudyPlan: plans[0] ?? null,
      studyStreak: this.calculateStudyStreak(completedTasks.map((task) => task.updatedAt)),
      completedTasksToday: completedToday,
      totalTasksCompleted: completedTasks.length
    };
  }

  async progress(userId: string) {
    const attempts = await this.prisma.quizAttempt.findMany({ where: { userId }, orderBy: { createdAt: "asc" } });
    return attempts.map((attempt) => ({ date: attempt.createdAt, score: Math.round((attempt.score / attempt.totalQuestions) * 100) }));
  }

  async weakTopics(userId: string) {
    const attempts = await this.prisma.quizAttempt.findMany({ where: { userId } });
    const counts = new Map<string, number>();
    attempts.flatMap((attempt) => attempt.weakTopics as string[]).forEach((topic) => counts.set(topic, (counts.get(topic) ?? 0) + 1));
    return [...counts.entries()].map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count);
  }

  private calculateStudyStreak(dates: Date[]) {
    const days = new Set(dates.map((date) => date.toISOString().slice(0, 10)));
    let streak = 0;
    const cursor = new Date();
    while (days.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }
}
