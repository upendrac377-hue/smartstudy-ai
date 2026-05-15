import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { DashboardData } from '@/types';
import { getDashboardData } from '@/services/apiData';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, StatCard, Progress, Badge, Button, Skeleton } from '@/components/ui';
import {
  BookOpen, FileText, HelpCircle, Flame, Target, TrendingUp,
  Calendar, ArrowRight, AlertTriangle, CheckCircle2, Clock
} from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getDashboardData()
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load dashboard'); setLoading(false); });
  }, []);

  if (loading) return <DashboardSkeleton />;

  if (!data) return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error || 'Failed to load'}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-4">Please try refreshing the page.</p>
      <button onClick={() => window.location.reload()} className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700 transition-colors">Retry</button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 lg:p-8 text-white relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
        <div className="absolute right-32 bottom-0 w-48 h-48 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative z-10">
          <h1 className="text-2xl lg:text-3xl font-bold mb-2">Good {getTimeOfDay()}! 👋</h1>
          <p className="text-indigo-100 text-lg mb-4">You have a {data.studyStreak}-day study streak. Keep it up!</p>
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" size="sm" onClick={() => navigate('/ai-tutor')}>
              Chat with AI Tutor
            </Button>
            <Button variant="secondary" size="sm" onClick={() => navigate('/quiz')}>
              Take a Quiz
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<BookOpen className="w-6 h-6" />} label="Subjects" value={data.subjects.length} color="indigo" />
        <StatCard icon={<HelpCircle className="w-6 h-6" />} label="Quiz Average" value={`${data.quizStats.avgScore}%`} color="emerald" />
        <StatCard icon={<Flame className="w-6 h-6" />} label="Study Streak" value={`${data.studyStreak} days`} color="amber" />
        <StatCard icon={<CheckCircle2 className="w-6 h-6" />} label="Tasks Done" value={data.totalTasksCompleted} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Subjects Progress */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Subject Progress</CardTitle>
                <CardDescription>Your study progress across subjects</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/subjects')}>View All <ArrowRight className="w-4 h-4" /></Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.subjects.map(subject => (
              <div key={subject.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: subject.color }} />
                    <span className="font-medium text-sm text-slate-900 dark:text-white">{subject.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-500">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {differenceInDays(parseISO(subject.examDate), new Date())}d left
                    </span>
                    <span className="text-sm font-semibold" style={{ color: subject.color }}>{subject.progress}%</span>
                  </div>
                </div>
                <Progress value={subject.progress} color={subject.color} />
              </div>
            ))}
            {data.subjects.length === 0 && (
              <p className="text-center text-sm text-slate-400 py-4">No subjects yet. Create one to get started!</p>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: 'Upload Notes', icon: <FileText className="w-5 h-5" />, path: '/notes', color: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400' },
              { label: 'Take a Quiz', icon: <HelpCircle className="w-5 h-5" />, path: '/quiz', color: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' },
              { label: 'Study Planner', icon: <Calendar className="w-5 h-5" />, path: '/study-planner', color: 'bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400' },
              { label: 'AI Tutor', icon: <TrendingUp className="w-5 h-5" />, path: '/ai-tutor', color: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400' },
            ].map(action => (
              <button
                key={action.label}
                onClick={() => navigate(action.path)}
                className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.color}`}>{action.icon}</div>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{action.label}</span>
                <ArrowRight className="w-4 h-4 ml-auto text-slate-300 group-hover:text-slate-500 transition-colors" />
              </button>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weak Topics */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Weak Topics</CardTitle>
                <CardDescription>Areas that need more attention</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/analytics')}>Details</Button>
            </div>
          </CardHeader>
          <CardContent>
            {data.weakTopics.length > 0 ? (
              <div className="space-y-3">
                {data.weakTopics.slice(0, 5).map((wt, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{wt.topic}</span>
                        <Badge variant={wt.score < 50 ? 'error' : 'warning'}>{wt.score}%</Badge>
                      </div>
                      <p className="text-xs text-slate-400">{wt.subject}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <Target className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                <p className="text-sm text-slate-500">Great job! No weak topics detected.</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Notes */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Notes</CardTitle>
                <CardDescription>Your latest uploaded study materials</CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={() => navigate('/notes')}>View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data.recentNotes.slice(0, 4).map(note => (
                <button
                  key={note.id}
                  onClick={() => navigate(`/notes/${note.id}`)}
                  className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center shrink-0">
                    <FileText className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{note.title}</p>
                    <p className="text-xs text-slate-400">{note.fileType} · {format(parseISO(note.createdAt), 'MMM d, yyyy')}</p>
                  </div>
                  <Badge variant={note.status === 'READY' ? 'success' : 'warning'}>{note.status}</Badge>
                </button>
              ))}
              {data.recentNotes.length === 0 && (
                <p className="text-center text-sm text-slate-400 py-4">No notes yet. Upload your first note!</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Study Plan */}
      {data.activeStudyPlan && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>📋 Active Study Plan</CardTitle>
                <CardDescription>{data.activeStudyPlan.title} — {data.activeStudyPlan.tasks.filter(t => t.status === 'COMPLETED').length}/{data.activeStudyPlan.tasks.length} tasks done</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={() => navigate('/study-planner')}>View Plan</Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 overflow-x-auto pb-2">
              {data.activeStudyPlan.tasks.slice(0, 5).map(task => (
                <div
                  key={task.id}
                  className={`shrink-0 w-52 p-4 rounded-xl border-2 transition-all ${
                    task.status === 'COMPLETED' ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30' :
                    task.status === 'IN_PROGRESS' ? 'border-indigo-200 bg-indigo-50/50 dark:border-indigo-800 dark:bg-indigo-950/30' :
                    'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    {task.status === 'COMPLETED' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                    {task.status === 'IN_PROGRESS' && <Clock className="w-4 h-4 text-indigo-500" />}
                    {task.status === 'PENDING' && <div className="w-4 h-4 rounded-full border-2 border-slate-300 dark:border-slate-600" />}
                    <span className="text-xs font-medium text-slate-500">Day {task.day}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200 line-clamp-2">{task.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{task.duration}h · {task.topic}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-48 rounded-2xl" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="h-64 rounded-2xl lg:col-span-2" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
