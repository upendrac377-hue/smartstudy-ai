import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Subject, Note, Quiz } from '@/types';
import { getSubject, getNotes, getQuizzes } from '@/services/apiData';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Progress, Badge, Button, Skeleton, Tabs } from '@/components/ui';
import { ArrowLeft, BookOpen, FileText, HelpCircle, Calendar, Target, Clock, AlertTriangle } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';

export default function SubjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [subject, setSubject] = useState<Subject | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState('notes');
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;
    Promise.all([getSubject(id), getNotes(id), getQuizzes(id)])
      .then(([s, n, q]) => {
        setSubject(s);
        setNotes(n);
        setQuizzes(q);
        setLoading(false);
      })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load subject'); setLoading(false); });
  }, [id]);

  if (loading) return <div className="space-y-4"><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;
  if (error || !subject) return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error || 'Subject not found'}</h3>
      <button onClick={() => navigate('/subjects')} className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">Back to Subjects</button>
    </div>
  );

  const diffColor = subject.difficultyLevel === 'EASY' ? 'success' : subject.difficultyLevel === 'MEDIUM' ? 'warning' : 'error';

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/subjects')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Subjects
      </button>

      {/* Header */}
      <div className="bg-gradient-to-r rounded-2xl p-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${subject.color}20, ${subject.color}10)` }}>
        <div className="absolute right-4 top-4 w-32 h-32 rounded-full opacity-10" style={{ backgroundColor: subject.color }} />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-xl" style={{ backgroundColor: subject.color }}>
                  {subject.name[0]}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{subject.name}</h1>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant={diffColor}>{subject.difficultyLevel}</Badge>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> Exam in {differenceInDays(parseISO(subject.examDate), new Date())} days
                    </span>
                  </div>
                </div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-3 max-w-xl">{subject.description}</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold" style={{ color: subject.color }}>{subject.progress}%</p>
              <p className="text-xs text-slate-500">Progress</p>
            </div>
          </div>
          <div className="mt-4">
            <Progress value={subject.progress} color={subject.color} className="h-3" />
          </div>
          <div className="flex gap-6 mt-4">
            <span className="text-xs text-slate-500 flex items-center gap-1"><FileText className="w-3 h-3" /> {notes.length} Notes</span>
            <span className="text-xs text-slate-500 flex items-center gap-1"><HelpCircle className="w-3 h-3" /> {quizzes.length} Quizzes</span>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Target className="w-3 h-3" /> Exam: {format(parseISO(subject.examDate), 'MMM d, yyyy')}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'notes', label: 'Notes', icon: <FileText className="w-4 h-4" /> },
          { id: 'quizzes', label: 'Quizzes', icon: <HelpCircle className="w-4 h-4" /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'notes' && (
        <div className="space-y-3">
          {notes.length > 0 ? notes.map(note => (
            <Card key={note.id} hover onClick={() => navigate(`/notes/${note.id}`)}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-indigo-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">{note.title}</p>
                  <p className="text-xs text-slate-400">{note.fileType} · {format(parseISO(note.createdAt), 'MMM d, yyyy')}</p>
                </div>
                <Badge variant={note.status === 'READY' ? 'success' : 'warning'}>{note.status}</Badge>
              </CardContent>
            </Card>
          )) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No notes for this subject yet.</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/notes')}>Upload Notes</Button>
            </div>
          )}
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="space-y-3">
          {quizzes.length > 0 ? quizzes.map(quiz => (
            <Card key={quiz.id} hover onClick={() => navigate(`/quiz`)}>
              <CardContent className="flex items-center gap-4 p-4">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 flex items-center justify-center shrink-0">
                  <HelpCircle className="w-5 h-5 text-emerald-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 dark:text-white">{quiz.title}</p>
                  <p className="text-xs text-slate-400">{quiz.questions.length} questions · {quiz.timeLimit} min</p>
                </div>
                <Badge variant={quiz.difficulty === 'EASY' ? 'success' : quiz.difficulty === 'MEDIUM' ? 'warning' : 'error'}>{quiz.difficulty}</Badge>
              </CardContent>
            </Card>
          )) : (
            <div className="text-center py-12">
              <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No quizzes yet. Generate one!</p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate('/quiz')}>Create Quiz</Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
