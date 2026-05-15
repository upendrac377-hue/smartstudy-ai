import type {
  AnalyticsData,
  ChatMessage,
  ChatSession,
  DashboardData,
  Flashcard,
  Note,
  Quiz,
  QuizAttempt,
  StudyPlan,
  Subject,
  User
} from "@/types";
import * as mock from "./mockData";
import { ApiError, apiRequest, clearTokens, getAccessToken, setTokens } from "./apiClient";

function withFallback<T>(operation: () => Promise<T>, fallback: () => Promise<T>): Promise<T> {
  return operation().catch((error) => {
    if (error instanceof ApiError && (error.status !== 401 || getAccessToken())) throw error;
    return fallback();
  });
}

function normalizeSubject(subject: any): Subject {
  return {
    ...subject,
    description: subject.description ?? "",
    examDate: subject.examDate ?? new Date().toISOString(),
    color: subject.color ?? "#6366f1",
    progress: subject.progress ?? 0,
    createdAt: subject.createdAt ?? new Date().toISOString(),
    updatedAt: subject.updatedAt ?? new Date().toISOString()
  };
}

function normalizeNote(note: any): Note {
  return {
    ...note,
    fileType: note.fileType ?? note.mimeType ?? "TXT",
    status: note.status === "UPLOADED" ? "PROCESSING" : note.status,
    keyPoints: note.keyPoints ?? [],
    createdAt: note.createdAt ?? new Date().toISOString(),
    updatedAt: note.updatedAt ?? new Date().toISOString(),
    subject: note.subject ? normalizeSubject(note.subject) : undefined
  };
}

function normalizeQuiz(quiz: any): Quiz {
  return {
    ...quiz,
    questions: (quiz.questions ?? []).map((question: any, index: number) => ({
      id: question.id ?? `${quiz.id}-q-${index}`,
      ...question
    })),
    timeLimit: quiz.timeLimit ?? 15,
    createdAt: quiz.createdAt ?? new Date().toISOString(),
    subject: quiz.subject ? normalizeSubject(quiz.subject) : undefined,
    attempts: (quiz.attempts ?? []).map(normalizeQuizAttempt)
  };
}

function normalizeQuizAttempt(attempt: any): QuizAttempt {
  return {
    ...attempt,
    answers: attempt.answers ?? [],
    timeTaken: Number(attempt.timeTaken ?? attempt.timeTakenSec ?? 0),
    weakTopics: attempt.weakTopics ?? [],
    completedAt: attempt.completedAt ?? attempt.createdAt ?? new Date().toISOString()
  };
}

function normalizeChatSession(session: any): ChatSession {
  return {
    ...session,
    subjectId: session.subjectId ?? "",
    createdAt: session.createdAt ?? new Date().toISOString()
  };
}

function normalizeChatMessage(message: any): ChatMessage {
  const citations = message.sources ?? message.citations ?? [];
  return {
    ...message,
    role: String(message.role).toLowerCase() === "user" ? "user" : "assistant",
    sources: citations.map((source: any) => ({
      chunk: source.chunk ?? source.snippet ?? "",
      noteTitle: source.noteTitle ?? "Study note"
    })),
    createdAt: message.createdAt ?? new Date().toISOString()
  };
}

function normalizePlan(plan: any): StudyPlan {
  return {
    ...plan,
    examDate: plan.examDate ?? new Date().toISOString(),
    hoursPerDay: Number(plan.hoursPerDay ?? 1),
    tasks: (plan.tasks ?? []).map((task: any, index: number) => ({
      id: task.id,
      title: task.title,
      description: task.description ?? "",
      day: task.day ?? index + 1,
      date: task.date ?? new Date().toISOString(),
      duration: Number(task.duration ?? (task.durationMin ? task.durationMin / 60 : 1)),
      status: task.status,
      topic: task.topic ?? "Review"
    })),
    createdAt: plan.createdAt ?? new Date().toISOString(),
    subject: plan.subject ? normalizeSubject(plan.subject) : undefined
  };
}

export function initializeData(): void {
  mock.initializeData();
}

export async function registerUser(email: string, password: string, name: string): Promise<User> {
  return withFallback(async () => {
    const data = await apiRequest<{ user: User; accessToken: string; refreshToken: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name })
    });
    setTokens(data);
    return data.user;
  }, () => mock.registerUser(email, password, name));
}

export async function loginUser(email: string, password: string): Promise<User> {
  return withFallback(async () => {
    const data = await apiRequest<{ user: User; accessToken: string; refreshToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
    setTokens(data);
    return data.user;
  }, () => mock.loginUser(email, password));
}

export async function getCurrentUser(): Promise<User | null> {
  if (!getAccessToken()) return mock.getCurrentUser();
  try {
    return await apiRequest<User>("/auth/me");
  } catch (error) {
    if (error instanceof ApiError) {
      clearTokens();
      return null;
    }
    return mock.getCurrentUser();
  }
}

export async function updateCurrentUser(data: Pick<User, "name" | "email">): Promise<User> {
  return withFallback(async () => apiRequest<User>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(data)
  }), () => mock.updateCurrentUser(data));
}

export async function logoutUser(): Promise<void> {
  await withFallback(() => apiRequest("/auth/logout", { method: "POST", body: JSON.stringify({}) }), () => mock.logoutUser());
  clearTokens();
}

export async function getSubjects(): Promise<Subject[]> {
  return withFallback(async () => (await apiRequest<any[]>("/subjects")).map(normalizeSubject), mock.getSubjects);
}

export async function getSubject(id: string): Promise<Subject | null> {
  return withFallback(async () => normalizeSubject(await apiRequest(`/subjects/${id}`)), () => mock.getSubject(id));
}

export async function createSubject(data: Omit<Subject, "id" | "userId" | "progress" | "createdAt" | "updatedAt">): Promise<Subject> {
  return withFallback(async () => normalizeSubject(await apiRequest("/subjects", { method: "POST", body: JSON.stringify(data) })), () => mock.createSubject(data));
}

export async function updateSubject(id: string, data: Partial<Subject>): Promise<Subject> {
  return withFallback(async () => normalizeSubject(await apiRequest(`/subjects/${id}`, { method: "PATCH", body: JSON.stringify(data) })), () => mock.updateSubject(id, data));
}

export async function deleteSubject(id: string): Promise<void> {
  return withFallback(() => apiRequest(`/subjects/${id}`, { method: "DELETE" }), () => mock.deleteSubject(id));
}

export async function getNotes(subjectId?: string): Promise<Note[]> {
  return withFallback(async () => (await apiRequest<any[]>("/notes")).filter((note) => !subjectId || note.subjectId === subjectId).map(normalizeNote), () => mock.getNotes(subjectId));
}

export async function getNote(id: string): Promise<Note | null> {
  return withFallback(async () => normalizeNote(await apiRequest(`/notes/${id}`)), () => mock.getNote(id));
}

export async function uploadNote(file: File, subjectId: string): Promise<Note> {
  return withFallback(async () => {
    const body = new FormData();
    body.append("file", file);
    body.append("subjectId", subjectId);
    body.append("title", file.name.replace(/\.[^.]+$/, ""));
    return normalizeNote(await apiRequest("/notes/upload", { method: "POST", body }));
  }, () => mock.uploadNote(file, subjectId));
}

export async function summarizeNote(id: string): Promise<string> {
  return withFallback(async () => (await apiRequest<Note>(`/notes/${id}/summarize`, { method: "POST" })).summary ?? "", () => mock.summarizeNote(id));
}

export async function generateFlashcardsForNote(id: string): Promise<Flashcard[]> {
  return withFallback(() => apiRequest<Flashcard[]>(`/notes/${id}/flashcards`, { method: "POST" }), () => mock.generateFlashcardsForNote(id));
}

export async function getFlashcards(noteId: string): Promise<Flashcard[]> {
  const note = await getNote(noteId);
  return (note as any)?.flashcards ?? mock.getFlashcards(noteId);
}

export async function getQuizzes(subjectId?: string): Promise<Quiz[]> {
  return withFallback(async () => (await apiRequest<any[]>("/quiz")).filter((quiz) => !subjectId || quiz.subjectId === subjectId).map(normalizeQuiz), () => mock.getQuizzes(subjectId));
}

export async function getQuiz(id: string): Promise<Quiz | null> {
  return withFallback(async () => normalizeQuiz(await apiRequest(`/quiz/${id}`)), () => mock.getQuiz(id));
}

export async function generateQuiz(subjectId: string, difficulty: string): Promise<Quiz> {
  return withFallback(async () => normalizeQuiz(await apiRequest("/quiz/generate", { method: "POST", body: JSON.stringify({ subjectId, difficulty }) })), () => mock.generateQuiz(subjectId, difficulty));
}

export async function submitQuizAttempt(quizId: string, answers: number[], timeTaken: number): Promise<QuizAttempt> {
  return withFallback(async () => normalizeQuizAttempt(await apiRequest(`/quiz/${quizId}/attempt`, { method: "POST", body: JSON.stringify({ answers, timeTaken }) })), () => mock.submitQuizAttempt(quizId, answers, timeTaken));
}

export async function getQuizAttempts(quizId?: string): Promise<QuizAttempt[]> {
  return withFallback(async () => {
    if (quizId) {
      const quiz = await apiRequest<any>(`/quiz/${quizId}`);
      return (quiz.attempts ?? []).map(normalizeQuizAttempt);
    }
    const quizzes = await apiRequest<any[]>("/quiz");
    return quizzes.flatMap((quiz) => (quiz.attempts ?? []).map(normalizeQuizAttempt));
  }, () => mock.getQuizAttempts(quizId));
}

export async function sendChatMessage(sessionId: string, content: string, subjectId: string): Promise<ChatMessage> {
  return withFallback<ChatMessage>(async () => {
    const answer = await apiRequest<any>("/ai/chat", { method: "POST", body: JSON.stringify({ sessionId, subjectId, message: content }) });
    return { id: crypto.randomUUID(), sessionId: answer.sessionId, role: "assistant", content: answer.answer, sources: answer.citations, createdAt: new Date().toISOString() };
  }, () => mock.sendChatMessage(sessionId, content, subjectId));
}

export async function createChatSession(subjectId: string, title: string): Promise<ChatSession> {
  return withFallback(async () => {
    return normalizeChatSession(await apiRequest("/ai/sessions", { method: "POST", body: JSON.stringify({ subjectId, title }) }));
  }, () => mock.createChatSession(subjectId, title));
}

export async function getChatSessions(): Promise<ChatSession[]> {
  return withFallback(async () => (await apiRequest<any[]>("/ai/sessions")).map(normalizeChatSession), mock.getChatSessions);
}

export async function getChatMessages(sessionId: string): Promise<ChatMessage[]> {
  return withFallback(async () => ((await apiRequest<any>(`/ai/sessions/${sessionId}`)).messages ?? []).map(normalizeChatMessage), () => mock.getChatMessages(sessionId));
}

export async function getStudyPlans(): Promise<StudyPlan[]> {
  return withFallback(async () => (await apiRequest<any[]>("/study-plans")).map(normalizePlan), mock.getStudyPlans);
}

export async function generateStudyPlan(subjectId: string, hoursPerDay: number, examDate: string, weakTopics?: string[]): Promise<StudyPlan> {
  return withFallback(async () => normalizePlan(await apiRequest("/study-plans/generate", { method: "POST", body: JSON.stringify({ subjectId, hoursPerDay, examDate, weakTopics }) })), () => mock.generateStudyPlan(subjectId, hoursPerDay, examDate, weakTopics));
}

export async function updateStudyTask(planId: string, taskId: string, status: string): Promise<StudyPlan> {
  return withFallback(async () => normalizePlan(await apiRequest(`/study-plans/${planId}/task/${taskId}`, { method: "PATCH", body: JSON.stringify({ status }) })), () => mock.updateStudyTask(planId, taskId, status));
}

export async function getDashboardData(): Promise<DashboardData> {
  return withFallback<DashboardData>(async () => {
    const dashboard = await apiRequest<any>("/analytics/dashboard");
    const activeStudyPlan = dashboard.activeStudyPlan ? normalizePlan(dashboard.activeStudyPlan) : undefined;
    return {
      subjects: (dashboard.subjects ?? []).map(normalizeSubject),
      recentNotes: (dashboard.recentNotes ?? []).map(normalizeNote),
      quizStats: {
        total: dashboard.quizStats?.total ?? 0,
        avgScore: dashboard.quizStats?.avgScore ?? 0,
        bestScore: dashboard.quizStats?.bestScore ?? 0
      },
      weakTopics: (dashboard.weakTopics ?? []).map((topic: any) => ({
        topic: topic.topic,
        score: Number(topic.score ?? 0),
        subject: topic.subject ?? ""
      })),
      activeStudyPlan,
      studyStreak: Number(dashboard.studyStreak ?? 0),
      completedTasksToday: Number(dashboard.completedTasksToday ?? 0),
      totalTasksCompleted: Number(dashboard.totalTasksCompleted ?? dashboard.completedTasksCount ?? 0)
    };
  }, mock.getDashboardData);
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  return withFallback<AnalyticsData>(async () => {
    const [progress, weakTopics, dashboard] = await Promise.all([
      apiRequest<any[]>("/analytics/progress"),
      apiRequest<any[]>("/analytics/weak-topics"),
      apiRequest<any>("/analytics/dashboard")
    ]);
    return {
      quizScoreTrend: progress.map((item) => ({ date: new Date(item.date).toLocaleDateString(), score: item.score })),
      subjectPerformance: dashboard.subjects?.map((subject: Subject) => ({ subject: subject.name, score: subject.progress ?? 0, quizzes: 0 })) ?? [],
      weakTopics: weakTopics.map((topic) => ({ topic: topic.topic, score: Math.max(0, 100 - topic.count * 20), subject: "" })),
      studyStreak: [] as AnalyticsData["studyStreak"],
      completedTasks: [] as AnalyticsData["completedTasks"],
      totalQuizzes: dashboard.quizStats?.total ?? 0,
      avgScore: dashboard.quizStats?.avgScore ?? 0,
      totalStudyHours: 0,
      totalFlashcards: 0
    };
  }, mock.getAnalyticsData);
}
