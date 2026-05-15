import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Note, Flashcard } from '@/types';
import { getNote, summarizeNote, generateFlashcardsForNote, getFlashcards } from '@/services/apiData';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, Tabs, Skeleton, EmptyState } from '@/components/ui';
import { ArrowLeft, FileText, Sparkles, BookOpen, RotateCcw, ChevronLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function NoteDetail() {
  const { id } = useParams<{ id: string }>();
  const [note, setNote] = useState<Note | null>(null);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState('summary');
  const [summarizing, setSummarizing] = useState(false);
  const [generatingFC, setGeneratingFC] = useState(false);
  const [fcIndex, setFcIndex] = useState(0);
  const [fcFlipped, setFcFlipped] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const loadNote = () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    Promise.all([getNote(id), getFlashcards(id)])
      .then(([n, fc]) => {
        setNote(n);
        setFlashcards(fc);
        setLoading(false);
      })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load note'); setLoading(false); });
  };

  useEffect(loadNote, [id]);

  const handleSummarize = async () => {
    if (!id) return;
    setSummarizing(true);
    try {
      const summary = await summarizeNote(id);
      setNote(n => n ? { ...n, summary } : n);
      addToast({ type: 'success', title: 'Summary generated!' });
    } catch {
      addToast({ type: 'error', title: 'Failed to generate summary' });
    } finally {
      setSummarizing(false);
    }
  };

  const handleFlashcards = async () => {
    if (!id) return;
    setGeneratingFC(true);
    try {
      const fc = await generateFlashcardsForNote(id);
      setFlashcards(fc);
      setTab('flashcards');
      addToast({ type: 'success', title: `${fc.length} flashcards created!` });
    } catch {
      addToast({ type: 'error', title: 'Failed to generate flashcards' });
    } finally {
      setGeneratingFC(false);
    }
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-32 rounded-2xl" /><Skeleton className="h-64 rounded-2xl" /></div>;

  if (error || !note) return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-950/50 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">{error || 'Note not found'}</h3>
      <button onClick={() => navigate('/notes')} className="mt-4 px-4 py-2 bg-indigo-600 text-white text-sm rounded-xl hover:bg-indigo-700">Back to Notes</button>
    </div>
  );

  const noteReady = note.status === 'READY';

  return (
    <div className="space-y-6">
      <button onClick={() => navigate('/notes')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-indigo-600 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Notes
      </button>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <FileText className="w-8 h-8 text-indigo-500" />
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{note.title}</h1>
              <p className="text-sm text-slate-400">{note.fileType} · {format(parseISO(note.createdAt), 'MMM d, yyyy')}</p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleSummarize} loading={summarizing} disabled={!noteReady}>
            <Sparkles className="w-4 h-4" /> Summarize
          </Button>
          <Button size="sm" onClick={handleFlashcards} loading={generatingFC} disabled={!noteReady}>
            <BookOpen className="w-4 h-4" /> Flashcards
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs
        tabs={[
          { id: 'summary', label: 'Summary', icon: <Sparkles className="w-4 h-4" /> },
          { id: 'content', label: 'Full Text', icon: <FileText className="w-4 h-4" /> },
          { id: 'flashcards', label: `Flashcards (${flashcards.length})`, icon: <BookOpen className="w-4 h-4" /> },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>AI Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {note.summary ? (
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{note.summary}</p>
              ) : (
                <EmptyState
                  icon={<Sparkles className="w-8 h-8" />}
                  title="No summary yet"
                  description="Generate an AI summary of your notes to quickly review key concepts."
                  action={<Button size="sm" onClick={handleSummarize} loading={summarizing} disabled={!noteReady}><Sparkles className="w-4 h-4" /> Generate Summary</Button>}
                />
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Key Points</CardTitle>
            </CardHeader>
            <CardContent>
              {note.keyPoints && note.keyPoints.length > 0 ? (
                <ul className="space-y-2">
                  {note.keyPoints.map((kp, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="text-indigo-500 shrink-0">•</span>
                      {kp}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-400">Key points will be generated with the summary.</p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'content' && (
        <Card>
          <CardHeader>
            <CardTitle>Extracted Text</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{note.extractedText}</p>
          </CardContent>
        </Card>
      )}

      {tab === 'flashcards' && (
        flashcards.length > 0 ? (
          <div className="max-w-xl mx-auto">
            <div className="text-center mb-4">
              <span className="text-sm text-slate-500">{fcIndex + 1} of {flashcards.length}</span>
            </div>
            <div
              className="min-h-[280px] cursor-pointer perspective-1000"
              onClick={() => setFcFlipped(!fcFlipped)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setFcFlipped(!fcFlipped); } }}
              role="button"
              tabIndex={0}
              aria-label={fcFlipped ? 'Flashcard showing answer. Press to show question.' : 'Flashcard showing question. Press to reveal answer.'}
            >
              <div className={`relative w-full min-h-[280px] transition-transform duration-500 preserve-3d ${fcFlipped ? 'rotate-y-180' : ''}`}>
                {/* Front */}
                <div className="absolute inset-0 w-full min-h-[280px] rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 p-8 flex flex-col items-center justify-center text-center text-white shadow-xl backface-hidden">
                  <p className="text-xs uppercase tracking-wide text-indigo-200 mb-4">Question</p>
                  <p className="text-xl font-semibold">{flashcards[fcIndex].front}</p>
                  <p className="text-xs text-indigo-200 mt-6">Click or press Enter to flip</p>
                </div>
                {/* Back */}
                <div className="absolute inset-0 w-full min-h-[280px] rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-200 dark:border-indigo-800 p-8 flex flex-col items-center justify-center text-center shadow-xl backface-hidden rotate-y-180">
                  <p className="text-xs uppercase tracking-wide text-indigo-500 mb-4">Answer</p>
                  <p className="text-lg font-medium text-slate-900 dark:text-white">{flashcards[fcIndex].back}</p>
                  <Badge className="mt-4" variant={flashcards[fcIndex].difficulty === 'EASY' ? 'success' : flashcards[fcIndex].difficulty === 'MEDIUM' ? 'warning' : 'error'}>
                    {flashcards[fcIndex].difficulty}
                  </Badge>
                  <p className="text-xs text-slate-400 mt-4">Click or press Enter to flip back</p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4 mt-4">
              <Button variant="outline" size="sm" onClick={() => { setFcIndex(Math.max(0, fcIndex - 1)); setFcFlipped(false); }} disabled={fcIndex === 0}>
                <ChevronLeft className="w-4 h-4" /> Previous
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setFcFlipped(!fcFlipped); }}>
                <RotateCcw className="w-4 h-4" /> Flip
              </Button>
              <Button variant="outline" size="sm" onClick={() => { setFcIndex(Math.min(flashcards.length - 1, fcIndex + 1)); setFcFlipped(false); }} disabled={fcIndex === flashcards.length - 1}>
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={<BookOpen className="w-8 h-8" />}
            title="No flashcards yet"
            description="Generate AI-powered flashcards from this note to test your knowledge."
            action={<Button size="sm" onClick={handleFlashcards} loading={generatingFC} disabled={!noteReady}><Sparkles className="w-4 h-4" /> Generate Flashcards</Button>}
          />
        )
      )}
    </div>
  );
}
