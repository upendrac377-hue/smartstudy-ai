import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@smartstudy.ai" },
    update: {},
    create: {
      email: "demo@smartstudy.ai",
      name: "Demo Student",
      passwordHash,
      role: "STUDENT"
    }
  });

  const subject = await prisma.subject.upsert({
    where: { userId_name: { userId: user.id, name: "Mathematics" } },
    update: {},
    create: {
      userId: user.id,
      name: "Mathematics",
      description: "Calculus, algebra, and probability review",
      examDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000),
      difficultyLevel: "HARD"
    }
  });

  const note = await prisma.note.create({
    data: {
      userId: user.id,
      subjectId: subject.id,
      title: "Differential Calculus",
      fileName: "differential-calculus.txt",
      mimeType: "text/plain",
      storageKey: "seed/differential-calculus.txt",
      extractedText:
        "Differential calculus studies rates of change. Derivatives measure instantaneous change, slopes of tangent lines, and optimization behavior.",
      summary:
        "Differential calculus focuses on derivatives, rates of change, tangent lines, and optimization.",
      keyPoints: ["Derivatives measure rates of change", "The chain rule handles composite functions"],
      status: "READY",
      chunks: {
        create: [
          {
            userId: user.id,
            subjectId: subject.id,
            chunkIndex: 0,
            content:
              "Derivatives measure instantaneous rates of change and are used for tangent lines and optimization.",
            tokenCount: 18
          }
        ]
      }
    }
  });

  await prisma.flashcard.createMany({
    data: [
      {
        noteId: note.id,
        userId: user.id,
        front: "What does a derivative measure?",
        back: "A derivative measures instantaneous rate of change.",
        difficulty: "EASY"
      },
      {
        noteId: note.id,
        userId: user.id,
        front: "When is the chain rule used?",
        back: "When differentiating composite functions.",
        difficulty: "MEDIUM"
      }
    ],
    skipDuplicates: true
  });

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      action: "seed.completed",
      entity: "System",
      metadata: { demoEmail: user.email, subject: subject.name }
    }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
