import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Subject } from '@/types';
import { getSubjects, createSubject, deleteSubject } from '@/services/apiData';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, Button, Badge, Modal, Input, Select, Progress, EmptyState, ConfirmDialog } from '@/components/ui';
import { Plus, BookOpen, Trash2, Calendar, Target, Clock, Edit, Search, AlertTriangle } from 'lucide-react';
import { format, parseISO, differenceInDays } from 'date-fns';
import { cleanInput } from '@/utils/sanitize';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6', '#f97316', '#06b6d4'];

export default function Subjects() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', description: '', examDate: '', difficultyLevel: 'MEDIUM', color: COLORS[0] });
  const [creating, setCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const loadSubjects = () => {
    setLoading(true);
    setError(null);
    getSubjects()
      .then(s => { setSubjects(s); setLoading(false); })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load subjects'); setLoading(false); });
  };

  useEffect(loadSubjects, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!cleanInput(form.name)) return;
    setCreating(true);
    try {
      await createSubject({
        name: cleanInput(form.name), description: cleanInput(form.description),
        examDate: form.examDate || new Date().toISOString(),
        difficultyLevel: form.difficultyLevel as 'EASY' | 'MEDIUM' | 'HARD',
        color: form.color,
      });
      addToast({ type: 'success', title: 'Subject created', message: `"${form.name}" has been added.` });
      setShowModal(false);
      setForm({ name: '', description: '', examDate: '', difficultyLevel: 'MEDIUM', color: COLORS[Math.floor(Math.random() * COLORS.length)] });
      loadSubjects();
    } catch {
      addToast({ type: 'error', title: 'Error', message: 'Failed to create subject.' });
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteSubject(deleteTarget.id);
      addToast({ type: 'success', title: 'Deleted', message: `"${deleteTarget.name}" has been removed.` });
      setDeleteTarget(null);
      loadSubjects();
    } catch {
      addToast({ type: 'error', title: 'Failed to delete subject' });
    } finally {
      setDeleting(false);
    }
  };

  const filtered = subjects.filter(s => s.name.toLowerCase().includes(search.toLowerCase()));

  const diffBadge = (d: string) => d === 'EASY' ? 'success' : d === 'MEDIUM' ? 'warning' : 'error';

  if (error && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error}</h3>
        <button onClick={loadSubjects} className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Subjects</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your study subjects and track progress</p>
        </div>
        <Button onClick={() => setShowModal(true)}><Plus className="w-4 h-4" /> New Subject</Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search subjects..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        />
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(subject => (
            <Card key={subject.id} hover onClick={() => navigate(`/subjects/${subject.id}`)}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: subject.color }}>
                      {subject.name[0]}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-white">{subject.name}</h3>
                      <Badge variant={diffBadge(subject.difficultyLevel)}>{subject.difficultyLevel}</Badge>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={e => { e.stopPropagation(); navigate(`/subjects/${subject.id}`); }} aria-label={`Edit ${subject.name}`} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={e => { e.stopPropagation(); setDeleteTarget({ id: subject.id, name: subject.name }); }} aria-label={`Delete ${subject.name}`} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/50 text-slate-400 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2 mb-4">{subject.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {differenceInDays(parseISO(subject.examDate), new Date())}d to exam</span>
                  <span className="font-semibold" style={{ color: subject.color }}>{subject.progress}%</span>
                </div>
                <Progress value={subject.progress} color={subject.color} />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : !loading ? (
        <EmptyState
          icon={<BookOpen className="w-8 h-8" />}
          title="No subjects yet"
          description="Create your first subject to start organizing your study materials."
          action={<Button onClick={() => setShowModal(true)}><Plus className="w-4 h-4" /> Create Subject</Button>}
        />
      ) : null}

      {/* Create Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title="Create New Subject">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Subject Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Mathematics" required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Exam Date" type="date" value={form.examDate} onChange={e => setForm(f => ({ ...f, examDate: e.target.value }))} />
            <Select label="Difficulty" value={form.difficultyLevel} onChange={e => setForm(f => ({ ...f, difficultyLevel: e.target.value }))} options={[{ value: 'EASY', label: 'Easy' }, { value: 'MEDIUM', label: 'Medium' }, { value: 'HARD', label: 'Hard' }]} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Color</label>
            <div className="flex gap-2">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))} aria-label={`Select color ${c}`} className={`w-8 h-8 rounded-lg transition-all ${form.color === c ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' : 'hover:scale-105'}`} style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <Input label="Description" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of the subject..." />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => setShowModal(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={creating} className="flex-1">Create Subject</Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={`Delete "${deleteTarget?.name}"?`}
        message="This will permanently delete the subject and all associated notes and quizzes. This action cannot be undone."
        confirmLabel="Delete Subject"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
