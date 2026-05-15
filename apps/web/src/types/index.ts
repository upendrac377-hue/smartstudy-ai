export type Role = 'STUDENT' | 'ADMIN';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type TaskStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  avatarUrl?: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  userId: string;
  name: string;
  description: string;
  examDate: string;
  difficultyLevel: Difficulty;
  color: string;
  progress: number;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  fileName: string;
  fileType: string;
  extractedText: string;
  summary?: string;
  keyPoints?: string[];
  status: 'UPLOADING' | 'PROCESSING' | 'READY' | 'ERROR';
  createdAt: string;
  updatedAt: string;
  subject?: Subject;
}

export interface NoteChunk {
  id: string;
  noteId: string;
  content: string;
  chunkIndex: number;
  embedding?: number[];
}

export interface Flashcard {
  id: string;
  noteId: string;
  front: string;
  back: string;
  difficulty: Difficulty;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: Difficulty;
  topic: string;
}

export interface Quiz {
  id: string;
  userId: string;
  subjectId: string;
  noteId?: string;
  title: string;
  questions: QuizQuestion[];
  difficulty: Difficulty;
  timeLimit: number;
  createdAt: string;
  subject?: Subject;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  userId: string;
  answers: number[];
  score: number;
  totalQuestions: number;
  timeTaken: number;
  weakTopics: string[];
  completedAt: string;
  quiz?: Quiz;
}

export interface ChatSession {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: { chunk: string; noteTitle: string }[];
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  userId: string;
  subjectId: string;
  title: string;
  examDate: string;
  hoursPerDay: number;
  tasks: StudyTask[];
  createdAt: string;
  subject?: Subject;
}

export interface StudyTask {
  id: string;
  title: string;
  description: string;
  day: number;
  date: string;
  duration: number;
  status: TaskStatus;
  topic: string;
}

export interface DashboardData {
  subjects: Subject[];
  recentNotes: Note[];
  quizStats: { total: number; avgScore: number; bestScore: number };
  weakTopics: { topic: string; score: number; subject: string }[];
  activeStudyPlan?: StudyPlan;
  studyStreak: number;
  completedTasksToday: number;
  totalTasksCompleted: number;
}

export interface AnalyticsData {
  quizScoreTrend: { date: string; score: number }[];
  subjectPerformance: { subject: string; score: number; quizzes: number }[];
  weakTopics: { topic: string; score: number; subject: string }[];
  studyStreak: { date: string; minutes: number }[];
  completedTasks: { date: string; count: number }[];
  totalQuizzes: number;
  avgScore: number;
  totalStudyHours: number;
  totalFlashcards: number;
}

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
}
