import type { Citation, DifficultyLevel, FlashcardDraft, QuizQuestion, StudyPlanTaskDraft, TutorAnswer } from "@smartstudy/types";

export interface AiProvider {
  completeJson<T>(prompt: string, fallback: T): Promise<T>;
  completeText(prompt: string, fallback: string): Promise<string>;
  embed(text: string): Promise<number[]>;
}

export interface RetrievedChunk {
  id: string;
  noteId: string;
  noteTitle: string;
  content: string;
  score?: number;
}

export class MockAiProvider implements AiProvider {
  async completeJson<T>(_prompt: string, fallback: T): Promise<T> {
    return fallback;
  }

  async completeText(_prompt: string, fallback: string): Promise<string> {
    return fallback;
  }

  async embed(text: string): Promise<number[]> {
    const vector = new Array(1536).fill(0);
    for (let i = 0; i < text.length; i += 1) {
      vector[i % vector.length] += text.charCodeAt(i) / 255;
    }
    return vector;
  }
}

export class OpenAiCompatibleProvider implements AiProvider {
  constructor(
    private readonly options: {
      apiKey?: string;
      baseUrl: string;
      chatModel: string;
      embeddingModel: string;
    }
  ) {}

  private get enabled() {
    return Boolean(this.options.apiKey);
  }

  async completeJson<T>(prompt: string, fallback: T): Promise<T> {
    if (!this.enabled) return fallback;
    const text = await this.completeText(`${prompt}\nReturn only valid JSON.`, JSON.stringify(fallback));
    try {
      return JSON.parse(text) as T;
    } catch {
      return fallback;
    }
  }

  async completeText(prompt: string, fallback: string): Promise<string> {
    if (!this.enabled) return fallback;
    const response = await fetch(`${this.options.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: this.options.chatModel,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.2
      })
    });
    if (!response.ok) return fallback;
    const json = (await response.json()) as { choices?: Array<{ message?: { content?: string } }> };
    return json.choices?.[0]?.message?.content ?? fallback;
  }

  async embed(text: string): Promise<number[]> {
    if (!this.enabled) return new MockAiProvider().embed(text);
    const response = await fetch(`${this.options.baseUrl}/embeddings`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ model: this.options.embeddingModel, input: text })
    });
    if (!response.ok) return new MockAiProvider().embed(text);
    const json = (await response.json()) as { data?: Array<{ embedding: number[] }> };
    return json.data?.[0]?.embedding ?? new MockAiProvider().embed(text);
  }
}

export function createAiProvider(env: {
  AI_PROVIDER?: string;
  OPENAI_API_KEY?: string;
  OPENAI_COMPATIBLE_BASE_URL?: string;
  AI_CHAT_MODEL?: string;
  AI_EMBEDDING_MODEL?: string;
}): AiProvider {
  if (env.AI_PROVIDER === "mock" || !env.OPENAI_API_KEY) return new MockAiProvider();
  return new OpenAiCompatibleProvider({
    apiKey: env.OPENAI_API_KEY,
    baseUrl: env.OPENAI_COMPATIBLE_BASE_URL ?? "https://api.openai.com/v1",
    chatModel: env.AI_CHAT_MODEL ?? "gpt-4o-mini",
    embeddingModel: env.AI_EMBEDDING_MODEL ?? "text-embedding-3-small"
  });
}

export async function summarizeNotes(provider: AiProvider, text: string) {
  return provider.completeText(
    `Summarize these study notes with concise academic language:\n${text.slice(0, 12000)}`,
    "These notes introduce the key concepts, definitions, and practice areas students should review before attempting quizzes."
  );
}

export async function generateFlashcards(provider: AiProvider, text: string): Promise<FlashcardDraft[]> {
  return provider.completeJson(
    `Create 8 flashcards from these notes:\n${text.slice(0, 12000)}`,
    [
      { front: "What is the main concept?", back: "The central concept explained in the uploaded notes.", difficulty: "EASY" },
      { front: "What should be practiced?", back: "Practice the core definitions, formulas, and examples.", difficulty: "MEDIUM" }
    ] satisfies FlashcardDraft[]
  );
}

export async function generateQuiz(provider: AiProvider, text: string, difficulty: DifficultyLevel): Promise<QuizQuestion[]> {
  return provider.completeJson(
    `Generate 10 ${difficulty} MCQs from these notes. Include topic and explanation:\n${text.slice(0, 12000)}`,
    [
      {
        question: "Which statement best summarizes the material?",
        options: ["A core idea from the notes", "An unrelated claim", "A formatting detail", "A file name"],
        correctIndex: 0,
        explanation: "The correct answer reflects the main learning objective.",
        difficulty,
        topic: "Core concepts"
      }
    ] satisfies QuizQuestion[]
  );
}

export async function generateStudyPlan(
  provider: AiProvider,
  input: { subject: string; examDate?: string; weakTopics: string[]; hoursPerDay: number }
): Promise<StudyPlanTaskDraft[]> {
  return provider.completeJson(
    `Create a daily and weekly study plan for ${input.subject}. Exam: ${input.examDate}. Weak topics: ${input.weakTopics.join(", ")}. Hours/day: ${input.hoursPerDay}.`,
    input.weakTopics.concat("Review").slice(0, 7).map((topic, index) => ({
      title: `Study ${topic}`,
      description: `Review notes, practice questions, and self-test on ${topic}.`,
      topic,
      date: new Date(Date.now() + index * 24 * 60 * 60 * 1000).toISOString(),
      durationMin: Math.max(30, Math.round(input.hoursPerDay * 60))
    }))
  );
}

export async function createEmbedding(provider: AiProvider, text: string) {
  return provider.embed(text);
}

export function retrieveRelevantChunks(query: string, chunks: RetrievedChunk[], limit = 5): RetrievedChunk[] {
  const terms = new Set(query.toLowerCase().split(/\W+/).filter(Boolean));
  return chunks
    .map((chunk) => {
      const haystack = chunk.content.toLowerCase();
      const score = [...terms].reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
      return { ...chunk, score };
    })
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, limit);
}

export async function tutorChat(provider: AiProvider, question: string, chunks: RetrievedChunk[]): Promise<TutorAnswer> {
  const citations: Citation[] = chunks.map((chunk) => ({
    noteId: chunk.noteId,
    noteTitle: chunk.noteTitle,
    chunkId: chunk.id,
    snippet: chunk.content.slice(0, 280)
  }));
  const context = chunks.map((chunk) => `[${chunk.noteTitle}] ${chunk.content}`).join("\n\n");
  const answer = await provider.completeText(
    `Answer the student using only this context. Include clear reasoning and cite source snippets.\nQuestion: ${question}\nContext:\n${context}`,
    `Based on your notes, the most relevant point is: ${chunks[0]?.content.slice(0, 240) ?? "I need more study material to answer this accurately."}`
  );
  return { answer, citations };
}
