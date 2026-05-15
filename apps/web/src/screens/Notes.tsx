import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Note, Subject } from '@/types';
import { getNotes, getSubjects, uploadNote } from '@/services/apiData';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, Button, Badge, Select, EmptyState, Skeleton } from '@/components/ui';
import { Upload, FileText, Plus, Search, File, FileCheck, Sparkles, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([getNotes(), getSubjects()])
      .then(([n, s]) => {
        setNotes(n.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        setSubjects(s);
        setLoading(false);
      })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load notes'); setLoading(false); });
  };

  useEffect(load, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length || !selectedSubject) {
      addToast({ type: 'warning', title: 'Select a subject first' });
      return;
    }
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        await uploadNote(file, selectedSubject);
      }
      addToast({ type: 'success', title: 'Notes uploaded', message: `${files.length} file(s) queued for processing.` });
      setShowUpload(false);
      load();
    } catch {
      addToast({ type: 'error', title: 'Upload failed' });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const filtered = notes
    .filter(n => !filterSubject || n.subjectId === filterSubject)
    .filter(n => n.title.toLowerCase().includes(search.toLowerCase()));

  const getSubjectName = (id: string) => subjects.find(s => s.id === id)?.name || 'Unknown';
  const getSubjectColor = (id: string) => subjects.find(s => s.id === id)?.color || '#6366f1';

  if (error && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
          <AlertTriangle className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error}</h3>
        <button onClick={load} className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Notes</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload and manage your study materials</p>
        </div>
        <Button onClick={() => setShowUpload(true)}><Plus className="w-4 h-4" /> Upload Notes</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>
        <Select
          value={filterSubject} onChange={e => setFilterSubject(e.target.value)}
          options={[{ value: '', label: 'All Subjects' }, ...subjects.map(s => ({ value: s.id, label: s.name }))]}
        />
      </div>

      {/* Upload Area */}
      {showUpload && (
        <Card className="border-2 border-dashed border-indigo-300 dark:border-indigo-700 bg-indigo-50/50 dark:bg-indigo-950/20">
          <CardContent className="p-6">
            <div className="space-y-4">
              <Select
                label="Select Subject"
                value={selectedSubject}
                onChange={e => setSelectedSubject(e.target.value)}
                options={[{ value: '', label: 'Choose a subject...' }, ...subjects.map(s => ({ value: s.id, label: s.name }))]}
              />
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-950/30 transition-all"
              >
                <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Click to upload files</p>
                <p className="text-xs text-slate-400 mt-1">Supports PDF, DOCX, TXT</p>
                <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" multiple className="hidden" onChange={handleUpload} />
              </div>
              {uploading && (
                <div className="flex items-center justify-center gap-2 text-sm text-indigo-600 dark:text-indigo-400">
                  <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                  Processing your notes...
                </div>
              )}
              <Button variant="outline" size="sm" onClick={() => setShowUpload(false)} className="w-full">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-48 rounded-2xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(note => (
            <Card key={note.id} hover onClick={() => navigate(`/notes/${note.id}`)}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {note.fileType === 'PDF' ? <File className="w-8 h-8 text-red-500" /> :
                     note.fileType === 'DOCX' ? <FileText className="w-8 h-8 text-blue-500" /> :
                     <FileCheck className="w-8 h-8 text-emerald-500" />}
                    <Badge variant={note.status === 'READY' ? 'success' : 'warning'}>{note.status}</Badge>
                  </div>
                  {note.summary && <Sparkles className="w-4 h-4 text-amber-500" />}
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1 line-clamp-1">{note.title}</h3>
                <p className="text-xs text-slate-400 mb-3">{note.fileType} · {format(parseISO(note.createdAt), 'MMM d, yyyy')}</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getSubjectColor(note.subjectId) }} />
                  <span className="text-xs text-slate-500">{getSubjectName(note.subjectId)}</span>
                </div>
                {note.keyPoints && (
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-500">{note.keyPoints.length} key points extracted</p>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FileText className="w-8 h-8" />}
          title="No notes yet"
          description="Upload your study materials to generate summaries, flashcards, and quizzes."
          action={<Button onClick={() => setShowUpload(true)}><Upload className="w-4 h-4" /> Upload Notes</Button>}
        />
      )}
    </div>
  );
}
