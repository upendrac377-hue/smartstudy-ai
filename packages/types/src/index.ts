export type Role = "STUDENT" | "ADMIN";
export type DifficultyLevel = "EASY" | "MEDIUM" | "HARD";
export type StudyTaskStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface QuizQuestion {
  id?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: DifficultyLevel;
  topic: string;
}

export interface Citation {
  noteId: string;
  noteTitle: string;
  chunkId: string;
  snippet: string;
}

export interface TutorAnswer {
  answer: string;
  citations: Citation[];
}

export interface FlashcardDraft {
  front: string;
  back: string;
  difficulty: DifficultyLevel;
}

export interface StudyPlanTaskDraft {
  title: string;
  description: string;
  topic: string;
  date: string;
  durationMin: number;
}

