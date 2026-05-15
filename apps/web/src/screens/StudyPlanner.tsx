import { useState, useEffect } from 'react';
import type { StudyPlan, Subject } from '@/types';
import { getStudyPlans, generateStudyPlan, updateStudyTask, getSubjects } from '@/services/apiData';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Select, Input, Badge, Progress, EmptyState, Skeleton } from '@/components/ui';
import { Calendar, Plus, Clock, CheckCircle2, Circle, Loader2, Sparkles, ChevronRight, Target, AlertTriangle } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';

export default function StudyPlanner() {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showGen, setShowGen] = useState(false);
  const [genSubject, setGenSubject] = useState('');
  const [genHours, setGenHours] = useState('3');
  const [genExamDate, setGenExamDate] = useState('');
  const [generating, setGenerating] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const { addToast } = useToast();

  const loadData = () => {
    setLoading(true);
    setError(null);
    Promise.all([getStudyPlans(), getSubjects()])
      .then(([p, s]) => {
        setPlans(p);
        setSubjects(s);
        if (p.length > 0 && !expandedPlan) setExpandedPlan(p[0].id);
        setLoading(false);
      })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load study plans'); setLoading(false); });
  };

  useEffect(loadData, []);

  const handleGenerate = async () => {
    if (!genSubject || !genExamDate) return;
    setGenerating(true);
    try {
      const plan = await generateStudyPlan(genSubject, parseFloat(genHours), genExamDate);
      setPlans(prev => [plan, ...prev]);
      setExpandedPlan(plan.id);
      setShowGen(false);
      addToast({ type: 'success', title: 'Study plan generated!', message: `${plan.tasks.length} tasks created.` });
    } catch {
      addToast({ type: 'error', title: 'Failed to generate plan' });
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (planId: string, taskId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
    try {
      const updated = await updateStudyTask(planId, taskId, newStatus);
      setPlans(prev => prev.map(p => p.id === planId ? updated : p));
    } catch {
      addToast({ type: 'error', title: 'Failed to update task' });
    }
  };

  const activePlan = plans.find(p => p.id === expandedPlan);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
      case 'IN_PROGRESS': return <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />;
      default: return <Circle className="w-5 h-5 text-slate-300 dark:text-slate-600" />;
    }
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;

  if (error) return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error}</h3>
      <button onClick={loadData} className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">Retry</button>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Study Planner</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">AI-powered personalized study schedules</p>
        </div>
        <Button onClick={() => setShowGen(true)}><Sparkles className="w-4 h-4" /> Generate Plan</Button>
      </div>

      {showGen && (
        <Card className="border-2 border-indigo-200 dark:border-indigo-800">
          <CardContent className="p-6 space-y-4">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Generate Study Plan</h3>
            <p className="text-sm text-slate-500">AI will create a personalized schedule based on your exam date and available time.</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Select label="Subject" value={genSubject} onChange={e => {
                setGenSubject(e.target.value);
                const sub = subjects.find(s => s.id === e.target.value);
                if (sub) setGenExamDate(format(parseISO(sub.examDate), 'yyyy-MM-dd'));
              }} options={[{ value: '', label: 'Select subject...' }, ...subjects.map(s => ({ value: s.id, label: s.name }))]} />
              <Input label="Exam Date" type="date" value={genExamDate} onChange={e => setGenExamDate(e.target.value)} />
              <Select label="Hours/Day" value={genHours} onChange={e => setGenHours(e.target.value)}
                options={['1', '2', '3', '4', '5', '6'].map(h => ({ value: h, label: `${h} hours` }))} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowGen(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleGenerate} loading={generating} className="flex-1" disabled={!genSubject || !genExamDate}>
                <Sparkles className="w-4 h-4" /> Generate
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {plans.length === 0 && !showGen ? (
        <EmptyState
          icon={<Calendar className="w-8 h-8" />}
          title="No study plans yet"
          description="Generate an AI-powered study plan based on your subjects, exam dates, and available time."
          action={<Button onClick={() => setShowGen(true)}><Sparkles className="w-4 h-4" /> Generate Plan</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Plan List */}
          <div className="space-y-2">
            {plans.map(plan => {
              const completed = plan.tasks.filter(t => t.status === 'COMPLETED').length;
              const total = plan.tasks.length;
              const subject = subjects.find(s => s.id === plan.subjectId);
              return (
                <Card key={plan.id} hover onClick={() => setExpandedPlan(plan.id)} className={expandedPlan === plan.id ? 'ring-2 ring-indigo-500' : ''}>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: subject?.color || '#6366f1' }}>
                        {subject?.name[0] || 'S'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{plan.title}</p>
                        <p className="text-xs text-slate-400">{completed}/{total} tasks · {plan.hoursPerDay}h/day</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                    <Progress value={(completed / total) * 100} color={subject?.color} className="mt-3" />
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Plan Detail */}
          {activePlan && (
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{activePlan.title}</CardTitle>
                      <CardDescription>
                        {activePlan.tasks.filter(t => t.status === 'COMPLETED').length}/{activePlan.tasks.length} tasks completed ·
                        Exam in {differenceInDays(parseISO(activePlan.examDate), new Date())} days · {activePlan.hoursPerDay}h/day
                      </CardDescription>
                    </div>
                    <Badge variant={activePlan.tasks.every(t => t.status === 'COMPLETED') ? 'success' : 'info'}>
                      {Math.round((activePlan.tasks.filter(t => t.status === 'COMPLETED').length / activePlan.tasks.length) * 100)}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  {/* Timeline */}
                  <div className="space-y-1">
                    {(() => {
                      const groupedByDay: Record<number, typeof activePlan.tasks> = {};
                      activePlan.tasks.forEach(t => {
                        groupedByDay[t.day] = groupedByDay[t.day] || [];
                        groupedByDay[t.day].push(t);
                      });
                      return Object.entries(groupedByDay).map(([day, tasks]) => (
                        <div key={day} className="flex gap-4 pb-4">
                          <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                              tasks.every(t => t.status === 'COMPLETED') ? 'bg-emerald-500 text-white' :
                              tasks.some(t => t.status === 'IN_PROGRESS') ? 'bg-indigo-500 text-white' :
                              'bg-slate-200 dark:bg-slate-700 text-slate-500'
                            }`}>
                              {day}
                            </div>
                            <div className="w-0.5 flex-1 bg-slate-200 dark:bg-slate-700 mt-1" />
                          </div>
                          <div className="flex-1 space-y-2 pb-2">
                            <p className="text-xs font-medium text-slate-500 mt-1">
                              <Calendar className="w-3 h-3 inline mr-1" />
                              {tasks[0] ? format(parseISO(tasks[0].date), 'EEEE, MMM d') : `Day ${day}`}
                            </p>
                            {tasks.map(task => (
                              <div
                                key={task.id}
                                className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                                  task.status === 'COMPLETED' ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20' :
                                  task.status === 'IN_PROGRESS' ? 'border-indigo-200 bg-indigo-50/50 dark:border-indigo-800 dark:bg-indigo-950/20' :
                                  'border-slate-200 dark:border-slate-700'
                                }`}
                              >
                                <button onClick={() => handleToggleTask(activePlan.id, task.id, task.status)} className="mt-0.5 shrink-0">
                                  {getStatusIcon(task.status)}
                                </button>
                                <div className="flex-1 min-w-0">
                                  <p className={`text-sm font-medium ${task.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                                    {task.title}
                                  </p>
                                  <p className="text-xs text-slate-400 mt-0.5">{task.description}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <Badge variant="default">{task.topic}</Badge>
                                    <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3" />{task.duration}h</span>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
