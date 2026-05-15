import { useState, useEffect, useRef, useCallback } from 'react';
import type { Subject, Quiz, QuizAttempt, QuizQuestion } from '@/types';
import { getSubjects, generateQuiz, submitQuizAttempt, getQuizzes, getQuizAttempts } from '@/services/apiData';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, Button, Select, Badge, Progress, EmptyState, Tabs, Skeleton } from '@/components/ui';
import { HelpCircle, Play, Clock, CheckCircle, XCircle, ArrowRight, ArrowLeft, Trophy, Target, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';

type View = 'list' | 'generate' | 'taking' | 'result';

export default function Quiz() {
  const [view, setView] = useState<View>('list');
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState('quizzes');

  // Generate form
  const [genSubject, setGenSubject] = useState('');
  const [genDifficulty, setGenDifficulty] = useState('MEDIUM');
  const [generating, setGenerating] = useState(false);

  // Active quiz
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const answersRef = useRef<number[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const activeQuizRef = useRef<Quiz | null>(null);

  // Result
  const [lastAttempt, setLastAttempt] = useState<QuizAttempt | null>(null);

  const { addToast } = useToast();

  // Keep refs in sync
  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { activeQuizRef.current = activeQuiz; }, [activeQuiz]);

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([getSubjects(), getQuizzes(), getQuizAttempts()])
      .then(([s, q, a]) => {
        setSubjects(s);
        setQuizzes(q.sort((x, y) => new Date(y.createdAt).getTime() - new Date(x.createdAt).getTime()));
        setAttempts(a);
        setLoading(false);
      })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load quizzes'); setLoading(false); });
  };

  useEffect(loadData, []);

  const handleFinish = useCallback(async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const quiz = activeQuizRef.current;
    if (!quiz) return;
    try {
      const currentAnswers = answersRef.current;
      const timeTaken = (quiz.timeLimit * 60) - timeLeft;
      const attempt = await submitQuizAttempt(quiz.id, currentAnswers, Math.max(0, timeTaken));
      setLastAttempt(attempt);
      setView('result');
      addToast({ type: attempt.score >= attempt.totalQuestions * 0.7 ? 'success' : 'warning', title: `Score: ${attempt.score}/${attempt.totalQuestions}` });
    } catch {
      addToast({ type: 'error', title: 'Failed to submit quiz' });
    }
  }, [timeLeft, addToast]);

  useEffect(() => {
    if (view === 'taking' && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [view, handleFinish]);

  const handleGenerate = async () => {
    if (!genSubject) return;
    setGenerating(true);
    try {
      const quiz = await generateQuiz(genSubject, genDifficulty);
      setActiveQuiz(quiz);
      setAnswers(new Array(quiz.questions.length).fill(-1));
      setQIndex(0);
      setTimeLeft(quiz.timeLimit * 60);
      setView('taking');
      addToast({ type: 'success', title: 'Quiz generated!' });
    } catch {
      addToast({ type: 'error', title: 'Failed to generate quiz' });
    } finally {
      setGenerating(false);
    }
  };

  const startExistingQuiz = (quiz: Quiz) => {
    setActiveQuiz(quiz);
    setAnswers(new Array(quiz.questions.length).fill(-1));
    setQIndex(0);
    setTimeLeft(quiz.timeLimit * 60);
    setView('taking');
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getSubjectColor = (id: string) => subjects.find(s => s.id === id)?.color || '#6366f1';

  // ─── Generate View ──────────────────────────────────────
  if (view === 'generate') {
    return (
      <div className="max-w-lg mx-auto space-y-6">
        <button onClick={() => setView('list')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <Card>
          <CardContent className="p-6 space-y-5">
            <div className="text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-7 h-7 text-white" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Generate Quiz</h2>
              <p className="text-sm text-slate-500 mt-1">AI will create personalized questions from your notes</p>
            </div>
            <Select label="Subject" value={genSubject} onChange={e => setGenSubject(e.target.value)}
              options={[{ value: '', label: 'Select a subject...' }, ...subjects.map(s => ({ value: s.id, label: s.name }))]} />
            <Select label="Difficulty" value={genDifficulty} onChange={e => setGenDifficulty(e.target.value)}
              options={[{ value: 'EASY', label: '🟢 Easy' }, { value: 'MEDIUM', label: '🟡 Medium' }, { value: 'HARD', label: '🔴 Hard' }]} />
            <Button onClick={handleGenerate} loading={generating} className="w-full" size="lg" disabled={!genSubject}>
              <Play className="w-4 h-4" /> Generate Quiz
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ─── Taking View ────────────────────────────────────────
  if (view === 'taking' && activeQuiz) {
    const q = activeQuiz.questions[qIndex];
    const answered = answers.filter(a => a !== -1).length;
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Progress */}
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">Question {qIndex + 1} of {activeQuiz.questions.length}</span>
          <div className="flex items-center gap-4">
            <span className="text-slate-500">{answered}/{activeQuiz.questions.length} answered</span>
            <span className={`font-mono font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-slate-700 dark:text-slate-300'}`}>
              <Clock className="w-4 h-4 inline mr-1" />{formatTime(timeLeft)}
            </span>
          </div>
        </div>
        <Progress value={(answered / activeQuiz.questions.length) * 100} />
        <div className="flex gap-2 flex-wrap">
          {activeQuiz.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => setQIndex(i)}
              className={`w-9 h-9 rounded-lg text-xs font-medium transition-all ${
                i === qIndex ? 'bg-indigo-600 text-white' :
                answers[i] !== -1 ? 'bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400' :
                'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Question */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Badge variant={q.difficulty === 'EASY' ? 'success' : q.difficulty === 'MEDIUM' ? 'warning' : 'error'}>{q.difficulty}</Badge>
              <Badge variant="purple">{q.topic}</Badge>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">{q.question}</h3>
            <div className="space-y-3">
              {q.options.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    const newAnswers = [...answers];
                    newAnswers[qIndex] = i;
                    setAnswers(newAnswers);
                  }}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    answers[qIndex] === i
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300'
                      : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                      answers[qIndex] === i ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-slate-300 dark:border-slate-600'
                    }`}>
                      {String.fromCharCode(65 + i)}
                    </div>
                    <span className="text-sm font-medium">{opt}</span>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setQIndex(Math.max(0, qIndex - 1))} disabled={qIndex === 0}>
            <ArrowLeft className="w-4 h-4" /> Previous
          </Button>
          {qIndex < activeQuiz.questions.length - 1 ? (
            <Button onClick={() => setQIndex(qIndex + 1)}>
              Next <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button onClick={handleFinish} variant={answered === activeQuiz.questions.length ? 'success' : 'primary'}>
              <CheckCircle className="w-4 h-4" /> Finish Quiz
            </Button>
          )}
        </div>
      </div>
    );
  }

  // ─── Result View ────────────────────────────────────────
  if (view === 'result' && lastAttempt && activeQuiz) {
    const pct = Math.round((lastAttempt.score / lastAttempt.totalQuestions) * 100);
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="overflow-hidden">
          <div className={`p-8 text-center text-white ${pct >= 70 ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : pct >= 50 ? 'bg-gradient-to-br from-amber-500 to-orange-600' : 'bg-gradient-to-br from-red-500 to-pink-600'}`}>
            <Trophy className="w-16 h-16 mx-auto mb-3 opacity-90" />
            <h2 className="text-3xl font-bold">{pct}%</h2>
            <p className="text-lg opacity-90 mt-1">{lastAttempt.score}/{lastAttempt.totalQuestions} correct</p>
            <p className="text-sm opacity-75 mt-2">Time: {formatTime(lastAttempt.timeTaken)}</p>
          </div>
          <CardContent className="p-6">
            {lastAttempt.weakTopics.length > 0 && (
              <div className="mb-6 p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800">
                <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="font-semibold text-sm">Weak Topics Detected</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {lastAttempt.weakTopics.map((t, i) => (
                    <Badge key={i} variant="warning">{t}</Badge>
                  ))}
                </div>
              </div>
            )}
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Review Answers</h3>
            <div className="space-y-4">
              {activeQuiz.questions.map((q, i) => (
                <QuestionReview key={q.id} question={q} userAnswer={lastAttempt.answers[i]} index={i} />
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-3">
          <Button variant="outline" onClick={() => { setView('list'); loadData(); }} className="flex-1">
            <ArrowLeft className="w-4 h-4" /> Back to Quizzes
          </Button>
          <Button onClick={() => startExistingQuiz(activeQuiz)} className="flex-1">
            <RotateCcw className="w-4 h-4" /> Retry Quiz
          </Button>
        </div>
      </div>
    );
  }

  // ─── List View ──────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error}</h3>
        <button onClick={loadData} className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Quizzes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Test your knowledge with AI-generated quizzes</p>
        </div>
        <Button onClick={() => setView('generate')}><Sparkles className="w-4 h-4" /> Generate Quiz</Button>
      </div>

      <Tabs
        tabs={[
          { id: 'quizzes', label: 'All Quizzes', icon: <HelpCircle className="w-4 h-4" /> },
          { id: 'history', label: 'History', icon: <Target className="w-4 h-4" /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-32 rounded-2xl" />
        </div>
      ) : tab === 'quizzes' ? (
        quizzes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quizzes.map(quiz => (
              <Card key={quiz.id} hover>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{quiz.title}</h3>
                      <p className="text-xs text-slate-400 mt-1">{quiz.questions.length} questions · {quiz.timeLimit} min</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={quiz.difficulty === 'EASY' ? 'success' : quiz.difficulty === 'MEDIUM' ? 'warning' : 'error'}>{quiz.difficulty}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getSubjectColor(quiz.subjectId) }} />
                    <span className="text-xs text-slate-500">{getSubjectName(quiz.subjectId)}</span>
                  </div>
                  <Button size="sm" className="w-full" onClick={() => startExistingQuiz(quiz)}>
                    <Play className="w-4 h-4" /> Start Quiz
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<HelpCircle className="w-8 h-8" />}
            title="No quizzes yet"
            description="Generate your first AI-powered quiz to test your knowledge."
            action={<Button onClick={() => setView('generate')}><Sparkles className="w-4 h-4" /> Generate Quiz</Button>}
          />
        )
      ) : attempts.length > 0 ? (
        <div className="space-y-3">
          {attempts.map(attempt => {
            const quiz = quizzes.find(q => q.id === attempt.quizId);
            const pct = Math.round((attempt.score / attempt.totalQuestions) * 100);
            return (
              <Card key={attempt.id}>
                <CardContent className="flex items-center gap-4 p-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg text-white ${pct >= 70 ? 'bg-emerald-500' : pct >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}>
                    {pct}%
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 dark:text-white">{quiz?.title || 'Quiz'}</p>
                    <p className="text-xs text-slate-400">{attempt.score}/{attempt.totalQuestions} correct · {formatTime(attempt.timeTaken)}</p>
                    {attempt.weakTopics.length > 0 && (
                      <div className="flex gap-1 mt-1">
                        {attempt.weakTopics.map((t, i) => <Badge key={i} variant="warning">{t}</Badge>)}
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-slate-400">{format(parseISO(attempt.completedAt), 'MMM d')}</span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Target className="w-8 h-8" />}
          title="No attempts yet"
          description="Complete a quiz to see your history and track progress."
        />
      )}
    </div>
  );
}

function QuestionReview({ question, userAnswer, index }: { question: QuizQuestion; userAnswer: number; index: number }) {
  const correct = userAnswer === question.correctIndex;
  return (
    <div className={`p-4 rounded-xl border-2 ${correct ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20' : 'border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/20'}`}>
      <div className="flex items-start gap-2 mb-3">
        {correct ? <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />}
        <div>
          <p className="text-sm font-medium text-slate-900 dark:text-white">Q{index + 1}: {question.question}</p>
        </div>
      </div>
      <div className="ml-7 space-y-1.5">
        {question.options.map((opt, i) => (
          <div key={i} className={`text-sm px-3 py-1.5 rounded-lg ${
            i === question.correctIndex ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 font-medium' :
            i === userAnswer && !correct ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 line-through' :
            'text-slate-500'
          }`}>
            {String.fromCharCode(65 + i)}. {opt}
            {i === question.correctIndex && ' ✓'}
            {i === userAnswer && !correct && ' ✗'}
          </div>
        ))}
      </div>
      <p className="ml-7 mt-2 text-xs text-slate-500 italic">{question.explanation}</p>
    </div>
  );
}
