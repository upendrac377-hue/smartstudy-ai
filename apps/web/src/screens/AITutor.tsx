import { useState, useEffect, useRef } from 'react';
import type { ChatSession, ChatMessage, Subject } from '@/types';
import { getChatSessions, getChatMessages, createChatSession, sendChatMessage, getSubjects } from '@/services/apiData';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, Button, Select, EmptyState, Skeleton } from '@/components/ui';
import { Send, MessageSquare, Plus, Sparkles, BookOpen, CornerDownLeft, Loader2, FileText, PlusCircle, AlertTriangle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { cleanInput } from '@/utils/sanitize';

export default function AITutor() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [newSubjectId, setNewSubjectId] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addToast } = useToast();

  const loadSessions = () => {
    setLoading(true);
    setError(null);
    Promise.all([getChatSessions(), getSubjects()])
      .then(([s, sub]) => {
        setSessions(s);
        setSubjects(sub);
        if (s.length > 0) {
          setActiveSession(s[0]);
          loadMessages(s[0].id);
        }
        setLoading(false);
      })
      .catch(e => { setError(e instanceof Error ? e.message : 'Failed to load sessions'); setLoading(false); });
  };

  useEffect(loadSessions, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadMessages = async (sessionId: string) => {
    const msgs = await getChatMessages(sessionId);
    setMessages(msgs);
  };

  const handleNewSession = async () => {
    if (!newSubjectId) return;
    const subject = subjects.find(s => s.id === newSubjectId);
    const session = await createChatSession(newSubjectId, `Chat about ${subject?.name || 'General'}`);
    setSessions(prev => [session, ...prev]);
    setActiveSession(session);
    setMessages([]);
    setShowNew(false);
    addToast({ type: 'success', title: 'New chat session created' });
  };

  const handleSend = async () => {
    if (!cleanInput(input) || !activeSession || sending) return;
    const userMsg = cleanInput(input);
    setInput('');
    const tempMsg: ChatMessage = {
      id: 'temp_' + Date.now(), sessionId: activeSession.id, role: 'user',
      content: userMsg, createdAt: new Date().toISOString()
    };
    setMessages(prev => [...prev, tempMsg]);
    setSending(true);
    try {
      const response = await sendChatMessage(activeSession.id, userMsg, activeSession.subjectId);
      setMessages(prev => [...prev, response]);
    } catch {
      addToast({ type: 'error', title: 'Failed to send message' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Sidebar - Sessions */}
      <div className="hidden md:flex flex-col w-72 shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800">
          <Button size="sm" className="w-full" onClick={() => setShowNew(true)}>
            <PlusCircle className="w-4 h-4" /> New Chat
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {sessions.map(session => (
            <button
              key={session.id}
              onClick={() => { setActiveSession(session); loadMessages(session.id); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${
                activeSession?.id === session.id
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{session.title}</p>
                <p className="text-xs text-slate-400">{format(parseISO(session.createdAt), 'MMM d')}</p>
              </div>
            </button>
          ))}
          {sessions.length === 0 && (
            <p className="text-center text-xs text-slate-400 py-4">No chat sessions yet</p>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {activeSession ? (
          <>
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white text-sm">{activeSession.title}</h3>
                <p className="text-xs text-slate-400">AI Tutor · Powered by your notes</p>
              </div>
              <div className="ml-auto md:hidden">
                <Button variant="outline" size="sm" onClick={() => setShowNew(true)}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">AI Tutor Ready</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6">
                    Ask me anything about your study materials. I'll use your notes to provide accurate, contextual answers with citations.
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Explain the key concepts', 'What should I focus on?', 'Generate practice questions', 'Quiz me on this topic'].map(s => (
                      <button
                        key={s}
                        onClick={() => setInput(s)}
                        className="px-3 py-1.5 rounded-full text-xs border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-indigo-300 hover:text-indigo-600 dark:hover:border-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map(msg => (
                <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] ${msg.role === 'user' ? '' : ''}`}>
                    {msg.role === 'assistant' && (
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <Sparkles className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">AI Tutor</span>
                      </div>
                    )}
                    <div className={`rounded-2xl px-4 py-3 ${
                      msg.role === 'user'
                        ? 'bg-indigo-600 text-white rounded-br-md'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-md'
                    }`}>
                      <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                    </div>
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {msg.sources.map((src, i) => (
                          <span key={i} className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400">
                            <FileText className="w-3 h-3" /> {src.noteTitle}
                          </span>
                        ))}
                      </div>
                    )}
                    <p className="text-[10px] text-slate-400 mt-1">{format(parseISO(msg.createdAt), 'h:mm a')}</p>
                  </div>
                </div>
              ))}

              {sending && (
                <div className="flex justify-start">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <div className="w-5 h-5 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                        <Sparkles className="w-3 h-3 text-white" />
                      </div>
                      <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">AI Tutor</span>
                    </div>
                    <div className="bg-slate-100 dark:bg-slate-800 rounded-2xl rounded-bl-md px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                        <span className="text-sm text-slate-500">Thinking...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-end gap-3">
                <div className="flex-1 relative">
                  <textarea
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                    placeholder="Ask your AI tutor anything..."
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
                    rows={1}
                    style={{ minHeight: '44px', maxHeight: '120px' }}
                  />
                  <span className="absolute right-3 bottom-2 text-xs text-slate-400 flex items-center gap-1">
                    <CornerDownLeft className="w-3 h-3" /> to send
                  </span>
                </div>
                <Button onClick={handleSend} disabled={!input.trim() || sending} size="lg">
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <EmptyState
            icon={<BookOpen className="w-8 h-8" />}
            title="Start a conversation"
            description="Create a new chat session to start learning with your AI tutor."
            action={
              <Button onClick={() => setShowNew(true)}>
                <Plus className="w-4 h-4" /> New Chat Session
              </Button>
            }
          />
        )}
      </div>

      {/* New Session Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowNew(false)} />
          <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 w-full max-w-sm">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">New Chat Session</h2>
            <Select
              label="Select Subject"
              value={newSubjectId}
              onChange={e => setNewSubjectId(e.target.value)}
              options={[{ value: '', label: 'Choose a subject...' }, ...subjects.map(s => ({ value: s.id, label: s.name }))]}
            />
            <div className="flex gap-3 mt-4">
              <Button variant="outline" onClick={() => setShowNew(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleNewSession} className="flex-1" disabled={!newSubjectId}>Create</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
