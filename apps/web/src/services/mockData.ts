import { format, subDays, addDays } from 'date-fns';
import type {
  User, Subject, Note, Quiz, QuizQuestion, QuizAttempt,
  ChatSession, ChatMessage, StudyPlan, StudyTask, Flashcard,
  DashboardData, AnalyticsData
} from '@/types';

const STORAGE_KEYS = {
  USERS: 'ss_users',
  CURRENT_USER: 'ss_current_user',
  SUBJECTS: 'ss_subjects',
  NOTES: 'ss_notes',
  QUIZZES: 'ss_quizzes',
  QUIZ_ATTEMPTS: 'ss_quiz_attempts',
  CHAT_SESSIONS: 'ss_chat_sessions',
  CHAT_MESSAGES: 'ss_chat_messages',
  STUDY_PLANS: 'ss_study_plans',
  FLASHCARDS: 'ss_flashcards',
  INITIALIZED: 'ss_initialized',
};

function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

function delay(ms: number = 300): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function getFromStorage<T>(key: string, fallback: T): T {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function setToStorage<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Seed Data ───────────────────────────────────────────────────────────────

const DEMO_USER: User = {
  id: 'usr_demo001',
  email: 'demo@smartstudy.ai',
  name: 'Alex Johnson',
  role: 'STUDENT',
  avatarUrl: '',
  createdAt: new Date().toISOString(),
};

const SUBJECT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#ef4444', '#14b8a6'];

const SEED_SUBJECTS: Subject[] = [
  {
    id: 'subj_01', userId: 'usr_demo001', name: 'Mathematics',
    description: 'Calculus, Linear Algebra, and Probability Theory for final exams',
    examDate: addDays(new Date(), 21).toISOString(), difficultyLevel: 'HARD',
    color: '#6366f1', progress: 65, createdAt: subDays(new Date(), 30).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'subj_02', userId: 'usr_demo001', name: 'Physics',
    description: 'Mechanics, Thermodynamics, and Electromagnetism',
    examDate: addDays(new Date(), 28).toISOString(), difficultyLevel: 'MEDIUM',
    color: '#3b82f6', progress: 42, createdAt: subDays(new Date(), 25).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'subj_03', userId: 'usr_demo001', name: 'Computer Science',
    description: 'Data Structures, Algorithms, and Operating Systems',
    examDate: addDays(new Date(), 35).toISOString(), difficultyLevel: 'MEDIUM',
    color: '#10b981', progress: 78, createdAt: subDays(new Date(), 20).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'subj_04', userId: 'usr_demo001', name: 'Biology',
    description: 'Cell Biology, Genetics, and Evolution',
    examDate: addDays(new Date(), 14).toISOString(), difficultyLevel: 'EASY',
    color: '#f59e0b', progress: 30, createdAt: subDays(new Date(), 15).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'subj_05', userId: 'usr_demo001', name: 'Chemistry',
    description: 'Organic Chemistry, Chemical Bonding, and Thermodynamics',
    examDate: addDays(new Date(), 42).toISOString(), difficultyLevel: 'HARD',
    color: '#ec4899', progress: 55, createdAt: subDays(new Date(), 10).toISOString(), updatedAt: new Date().toISOString()
  },
];

const SEED_NOTES: Note[] = [
  {
    id: 'note_01', userId: 'usr_demo001', subjectId: 'subj_01',
    title: 'Differential Calculus', fileName: 'differential_calculus.pdf',
    fileType: 'PDF', extractedText: 'Differential calculus is a subfield of calculus concerned with the study of the rates at which quantities change...',
    summary: 'This note covers the fundamental concepts of differential calculus including limits, derivatives, and their applications. Key topics include the power rule, chain rule, product rule, and quotient rule for differentiation.',
    keyPoints: ['The derivative measures the rate of change of a function', 'Power rule: d/dx(x^n) = nx^(n-1)', 'Chain rule for composite functions', 'Applications include optimization and related rates'],
    status: 'READY',
    createdAt: subDays(new Date(), 10).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'note_02', userId: 'usr_demo001', subjectId: 'subj_01',
    title: 'Integral Calculus', fileName: 'integral_calculus.pdf',
    fileType: 'PDF', extractedText: 'Integral calculus is the study of integrals and their properties...',
    summary: 'Comprehensive coverage of integral calculus: definite and indefinite integrals, integration techniques including substitution, integration by parts, and partial fractions.',
    keyPoints: ['Indefinite integrals represent antiderivatives', 'Definite integrals calculate area under curves', 'Integration by parts formula', 'Applications in physics and engineering'],
    status: 'READY',
    createdAt: subDays(new Date(), 8).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'note_03', userId: 'usr_demo001', subjectId: 'subj_02',
    title: 'Newton\'s Laws of Motion', fileName: 'newtons_laws.docx',
    fileType: 'DOCX', extractedText: 'Newton\'s three laws of motion form the foundation of classical mechanics...',
    summary: 'Detailed explanation of Newton\'s three laws of motion with practical examples, mathematical formulations, and real-world applications in engineering.',
    keyPoints: ['First law: Law of Inertia', 'Second law: F = ma', 'Third law: Action-Reaction pairs', 'Free body diagrams for problem solving'],
    status: 'READY',
    createdAt: subDays(new Date(), 7).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'note_04', userId: 'usr_demo001', subjectId: 'subj_03',
    title: 'Binary Trees & Graphs', fileName: 'data_structures.txt',
    fileType: 'TXT', extractedText: 'Binary trees are hierarchical data structures where each node has at most two children...',
    summary: 'Complete guide to binary trees, BST operations, tree traversals (inorder, preorder, postorder), AVL trees, and graph algorithms including BFS and DFS.',
    keyPoints: ['Binary tree properties and types', 'BST insertion, deletion, search operations', 'Tree traversal algorithms', 'Graph representations: adjacency list vs matrix'],
    status: 'READY',
    createdAt: subDays(new Date(), 5).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'note_05', userId: 'usr_demo001', subjectId: 'subj_03',
    title: 'Sorting Algorithms', fileName: 'sorting_algo.pdf',
    fileType: 'PDF', extractedText: 'Sorting algorithms arrange elements in a particular order...',
    summary: 'Analysis of major sorting algorithms: Bubble Sort, Insertion Sort, Merge Sort, Quick Sort, and Heap Sort with time complexity analysis.',
    keyPoints: ['O(n log n) vs O(n²) comparison', 'Stable vs unstable sorting', 'In-place vs out-of-place algorithms', 'Choosing the right algorithm for your use case'],
    status: 'READY',
    createdAt: subDays(new Date(), 3).toISOString(), updatedAt: new Date().toISOString()
  },
  {
    id: 'note_06', userId: 'usr_demo001', subjectId: 'subj_04',
    title: 'Cell Structure & Function', fileName: 'cell_biology.pdf',
    fileType: 'PDF', extractedText: 'Cells are the basic structural and functional units of life...',
    summary: 'Overview of cell theory, prokaryotic vs eukaryotic cells, organelle functions, cell membrane structure, and cellular transport mechanisms.',
    keyPoints: ['Cell theory principles', 'Organelle functions in eukaryotic cells', 'Cell membrane structure (fluid mosaic model)', 'Passive and active transport'],
    status: 'READY',
    createdAt: subDays(new Date(), 2).toISOString(), updatedAt: new Date().toISOString()
  },
];

const SEED_QUIZ_QUESTIONS: Record<string, QuizQuestion[]> = {
  subj_01: [
    { id: 'q_m1', question: 'What is the derivative of f(x) = x³?', options: ['3x', '3x²', 'x²', '3x³'], correctIndex: 1, explanation: 'Using the power rule: d/dx(x^n) = nx^(n-1), so d/dx(x³) = 3x²', difficulty: 'EASY', topic: 'Derivatives' },
    { id: 'q_m2', question: 'Which rule is used to differentiate f(g(x))?', options: ['Product Rule', 'Chain Rule', 'Quotient Rule', 'Power Rule'], correctIndex: 1, explanation: 'The chain rule is used for composite functions: (f∘g)\'(x) = f\'(g(x))·g\'(x)', difficulty: 'MEDIUM', topic: 'Derivatives' },
    { id: 'q_m3', question: 'What is ∫2x dx?', options: ['x²', 'x² + C', '2x² + C', 'x + C'], correctIndex: 1, explanation: '∫2x dx = x² + C by the power rule of integration', difficulty: 'EASY', topic: 'Integration' },
    { id: 'q_m4', question: 'The Second Fundamental Theorem of Calculus states that:', options: ['Integration is the reverse of differentiation', 'F\'(x) = f(x) implies ∫f(x)dx = F(x) + C', 'd/dx[∫ₐˣf(t)dt] = f(x)', 'The integral of a continuous function is differentiable'], correctIndex: 2, explanation: 'The Second FTC states that d/dx[∫ₐˣf(t)dt] = f(x)', difficulty: 'HARD', topic: 'Integration' },
    { id: 'q_m5', question: 'What is the limit of sin(x)/x as x approaches 0?', options: ['0', '1', '∞', 'Undefined'], correctIndex: 1, explanation: 'This is a fundamental limit: lim(x→0) sin(x)/x = 1', difficulty: 'MEDIUM', topic: 'Limits' },
  ],
  subj_02: [
    { id: 'q_p1', question: 'Newton\'s First Law is also known as:', options: ['Law of Acceleration', 'Law of Inertia', 'Law of Action-Reaction', 'Law of Gravity'], correctIndex: 1, explanation: 'Newton\'s First Law states that an object at rest stays at rest unless acted upon by an external force - the Law of Inertia.', difficulty: 'EASY', topic: 'Mechanics' },
    { id: 'q_p2', question: 'What is the SI unit of force?', options: ['Joule', 'Newton', 'Pascal', 'Watt'], correctIndex: 1, explanation: 'The Newton (N) is the SI unit of force, defined as kg·m/s²', difficulty: 'EASY', topic: 'Mechanics' },
    { id: 'q_p3', question: 'The work-energy theorem states:', options: ['Work = Force × Distance', 'W = ΔKE', 'Energy is always conserved', 'Power = Work/Time'], correctIndex: 1, explanation: 'The work-energy theorem states that the net work done on an object equals its change in kinetic energy: W = ΔKE', difficulty: 'MEDIUM', topic: 'Energy' },
    { id: 'q_p4', question: 'What is the formula for kinetic energy?', options: ['mgh', '½mv²', 'Fd', 'mv'], correctIndex: 1, explanation: 'Kinetic energy KE = ½mv² where m is mass and v is velocity', difficulty: 'EASY', topic: 'Energy' },
    { id: 'q_p5', question: 'In projectile motion, the horizontal component of velocity:', options: ['Increases with time', 'Decreases with time', 'Remains constant', 'Doubles every second'], correctIndex: 2, explanation: 'In projectile motion (neglecting air resistance), the horizontal component of velocity remains constant because there is no horizontal acceleration.', difficulty: 'MEDIUM', topic: 'Kinematics' },
  ],
  subj_03: [
    { id: 'q_c1', question: 'What is the time complexity of binary search?', options: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], correctIndex: 1, explanation: 'Binary search halves the search space each step, giving O(log n) time complexity.', difficulty: 'EASY', topic: 'Algorithms' },
    { id: 'q_c2', question: 'In a BST, the left child of a node always has a value:', options: ['Greater than the node', 'Less than the node', 'Equal to the node', 'Random'], correctIndex: 1, explanation: 'In a Binary Search Tree, the left child always has a value less than its parent node.', difficulty: 'EASY', topic: 'Data Structures' },
    { id: 'q_c3', question: 'Which sorting algorithm has O(n log n) average case and is in-place?', options: ['Merge Sort', 'Quick Sort', 'Bubble Sort', 'Selection Sort'], correctIndex: 1, explanation: 'Quick Sort has O(n log n) average case time complexity and sorts in-place.', difficulty: 'MEDIUM', topic: 'Algorithms' },
    { id: 'q_c4', question: 'A stack follows which principle?', options: ['FIFO', 'LIFO', 'Random Access', 'Priority'], correctIndex: 1, explanation: 'A stack follows the Last In, First Out (LIFO) principle.', difficulty: 'EASY', topic: 'Data Structures' },
    { id: 'q_c5', question: 'What is the worst-case time complexity of Quick Sort?', options: ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], correctIndex: 1, explanation: 'Quick Sort\'s worst case is O(n²) when the pivot is always the smallest or largest element.', difficulty: 'MEDIUM', topic: 'Algorithms' },
  ],
};

const SEED_QUIZZES: Quiz[] = [
  {
    id: 'quiz_01', userId: 'usr_demo001', subjectId: 'subj_01',
    title: 'Calculus Fundamentals', questions: SEED_QUIZ_QUESTIONS.subj_01,
    difficulty: 'MEDIUM', timeLimit: 15, createdAt: subDays(new Date(), 5).toISOString()
  },
  {
    id: 'quiz_02', userId: 'usr_demo001', subjectId: 'subj_02',
    title: 'Mechanics Review', questions: SEED_QUIZ_QUESTIONS.subj_02,
    difficulty: 'EASY', timeLimit: 10, createdAt: subDays(new Date(), 3).toISOString()
  },
  {
    id: 'quiz_03', userId: 'usr_demo001', subjectId: 'subj_03',
    title: 'Data Structures & Algorithms', questions: SEED_QUIZ_QUESTIONS.subj_03,
    difficulty: 'MEDIUM', timeLimit: 12, createdAt: subDays(new Date(), 1).toISOString()
  },
];

const SEED_QUIZ_ATTEMPTS: QuizAttempt[] = [
  { id: 'attempt_01', quizId: 'quiz_01', userId: 'usr_demo001', answers: [1, 1, 1, 2, 1], score: 5, totalQuestions: 5, timeTaken: 480, weakTopics: [], completedAt: subDays(new Date(), 5).toISOString() },
  { id: 'attempt_02', quizId: 'quiz_01', userId: 'usr_demo001', answers: [1, 0, 1, 0, 1], score: 3, totalQuestions: 5, timeTaken: 360, weakTopics: ['Integration'], completedAt: subDays(new Date(), 3).toISOString() },
  { id: 'attempt_03', quizId: 'quiz_02', userId: 'usr_demo001', answers: [1, 1, 1, 1, 2], score: 5, totalQuestions: 5, timeTaken: 300, weakTopics: [], completedAt: subDays(new Date(), 3).toISOString() },
  { id: 'attempt_04', quizId: 'quiz_02', userId: 'usr_demo001', answers: [1, 0, 1, 1, 0], score: 3, totalQuestions: 5, timeTaken: 420, weakTopics: ['Energy'], completedAt: subDays(new Date(), 2).toISOString() },
  { id: 'attempt_05', quizId: 'quiz_03', userId: 'usr_demo001', answers: [1, 1, 1, 1, 0], score: 4, totalQuestions: 5, timeTaken: 540, weakTopics: ['Algorithms'], completedAt: subDays(new Date(), 1).toISOString() },
  { id: 'attempt_06', quizId: 'quiz_01', userId: 'usr_demo001', answers: [1, 1, 1, 2, 1], score: 5, totalQuestions: 5, timeTaken: 420, weakTopics: [], completedAt: subHours(new Date(), 6).toISOString() },
];

const SEED_CHAT_SESSIONS: ChatSession[] = [
  { id: 'sess_01', userId: 'usr_demo001', subjectId: 'subj_01', title: 'Help with Integration', createdAt: subDays(new Date(), 2).toISOString() },
  { id: 'sess_02', userId: 'usr_demo001', subjectId: 'subj_03', title: 'Understanding Graph Algorithms', createdAt: subDays(new Date(), 1).toISOString() },
];

const SEED_CHAT_MESSAGES: ChatMessage[] = [
  { id: 'msg_01', sessionId: 'sess_01', role: 'user', content: 'Can you explain integration by parts?', createdAt: subDays(new Date(), 2).toISOString() },
  { id: 'msg_02', sessionId: 'sess_01', role: 'assistant', content: 'Integration by parts is a technique based on the product rule for differentiation. The formula is:\n\n**∫u dv = uv - ∫v du**\n\n**Steps:**\n1. Choose u and dv from your integrand\n2. Find du (differentiate u) and v (integrate dv)\n3. Apply the formula\n\n**Example:** ∫x·eˣ dx\n- Let u = x → du = dx\n- Let dv = eˣ dx → v = eˣ\n- Result: x·eˣ - ∫eˣ dx = x·eˣ - eˣ + C\n\n**Pro tip:** Use the LIATE rule (Logarithmic, Inverse trig, Algebraic, Trig, Exponential) to choose u.', sources: [{ chunk: 'Integration by parts formula...', noteTitle: 'Integral Calculus' }], createdAt: subDays(new Date(), 2).toISOString() },
  { id: 'msg_03', sessionId: 'sess_01', role: 'user', content: 'When should I use substitution vs integration by parts?', createdAt: subDays(new Date(), 2).toISOString() },
  { id: 'msg_04', sessionId: 'sess_01', role: 'assistant', content: 'Great question! Here\'s a quick guide:\n\n**Use Substitution when:**\n- You see a function and its derivative in the integrand\n- The integrand is a composition of functions\n- Example: ∫2x·cos(x²) dx\n\n**Use Integration by Parts when:**\n- The integrand is a product of different types of functions\n- No obvious substitution exists\n- Example: ∫x·sin(x) dx\n\n**Quick test:** If you can spot a clear inner function (like x² in the example above), try substitution first. If the integrand is just two different functions multiplied together (like x·sin(x)), go with integration by parts.', sources: [{ chunk: 'Choosing integration techniques...', noteTitle: 'Integral Calculus' }], createdAt: subDays(new Date(), 2).toISOString() },
];

const SEED_STUDY_PLANS: StudyPlan[] = [
  {
    id: 'plan_01', userId: 'usr_demo001', subjectId: 'subj_01',
    title: 'Mathematics Exam Preparation', examDate: addDays(new Date(), 21).toISOString(),
    hoursPerDay: 3, createdAt: subDays(new Date(), 5).toISOString(),
    tasks: [
      { id: 'task_01', title: 'Review Limits & Continuity', description: 'Go through chapter 1 and practice problems', day: 1, date: format(new Date(), 'yyyy-MM-dd'), duration: 2, status: 'COMPLETED', topic: 'Limits' },
      { id: 'task_02', title: 'Practice Derivative Rules', description: 'Power rule, chain rule, product rule exercises', day: 1, date: format(new Date(), 'yyyy-MM-dd'), duration: 1, status: 'IN_PROGRESS', topic: 'Derivatives' },
      { id: 'task_03', title: 'Integration Techniques', description: 'Substitution, by parts, partial fractions', day: 2, date: format(addDays(new Date(), 1), 'yyyy-MM-dd'), duration: 2, status: 'PENDING', topic: 'Integration' },
      { id: 'task_04', title: 'Solve Integration Problems', description: 'Practice set from textbook chapters 5-6', day: 2, date: format(addDays(new Date(), 1), 'yyyy-MM-dd'), duration: 1, status: 'PENDING', topic: 'Integration' },
      { id: 'task_05', title: 'Differential Equations', description: 'First-order ODEs and applications', day: 3, date: format(addDays(new Date(), 2), 'yyyy-MM-dd'), duration: 2, status: 'PENDING', topic: 'Differential Equations' },
      { id: 'task_06', title: 'Practice Quiz - Full Syllabus', description: 'Take a timed practice exam', day: 3, date: format(addDays(new Date(), 2), 'yyyy-MM-dd'), duration: 1, status: 'PENDING', topic: 'Mixed' },
      { id: 'task_07', title: 'Review Weak Areas', description: 'Focus on topics with lowest quiz scores', day: 4, date: format(addDays(new Date(), 3), 'yyyy-MM-dd'), duration: 3, status: 'PENDING', topic: 'Review' },
    ]
  },
];

const SEED_FLASHCARDS: Flashcard[] = [
  { id: 'fc_01', noteId: 'note_01', front: 'What is the power rule for differentiation?', back: 'd/dx(xⁿ) = n·xⁿ⁻¹', difficulty: 'EASY' },
  { id: 'fc_02', noteId: 'note_01', front: 'What is the chain rule?', back: 'If y = f(g(x)), then dy/dx = f\'(g(x))·g\'(x)', difficulty: 'MEDIUM' },
  { id: 'fc_03', noteId: 'note_01', front: 'What is L\'Hôpital\'s Rule?', back: 'If lim f(x)/g(x) is 0/0 or ∞/∞, then lim f(x)/g(x) = lim f\'(x)/g\'(x)', difficulty: 'HARD' },
  { id: 'fc_04', noteId: 'note_02', front: 'What is the fundamental theorem of calculus?', back: 'If F\'(x) = f(x), then ∫ₐᵇf(x)dx = F(b) - F(a)', difficulty: 'MEDIUM' },
  { id: 'fc_05', noteId: 'note_03', front: 'State Newton\'s Second Law', back: 'F = ma (Force equals mass times acceleration)', difficulty: 'EASY' },
  { id: 'fc_06', noteId: 'note_04', front: 'What is the time complexity of searching in a BST?', back: 'Average: O(log n), Worst case: O(n) when tree is unbalanced', difficulty: 'MEDIUM' },
];

function subHours(date: Date, hours: number): Date {
  const d = new Date(date);
  d.setHours(d.getHours() - hours);
  return d;
}

// ─── Initialize ──────────────────────────────────────────────────────────────

export function initializeData(): void {
  if (getFromStorage(STORAGE_KEYS.INITIALIZED, false)) return;
  setToStorage(STORAGE_KEYS.USERS, [DEMO_USER]);
  setToStorage(STORAGE_KEYS.SUBJECTS, SEED_SUBJECTS);
  setToStorage(STORAGE_KEYS.NOTES, SEED_NOTES);
  setToStorage(STORAGE_KEYS.QUIZZES, SEED_QUIZZES);
  setToStorage(STORAGE_KEYS.QUIZ_ATTEMPTS, SEED_QUIZ_ATTEMPTS);
  setToStorage(STORAGE_KEYS.CHAT_SESSIONS, SEED_CHAT_SESSIONS);
  setToStorage(STORAGE_KEYS.CHAT_MESSAGES, SEED_CHAT_MESSAGES);
  setToStorage(STORAGE_KEYS.STUDY_PLANS, SEED_STUDY_PLANS);
  setToStorage(STORAGE_KEYS.FLASHCARDS, SEED_FLASHCARDS);
  setToStorage(STORAGE_KEYS.INITIALIZED, true);
}

// ─── Auth API ────────────────────────────────────────────────────────────────

export async function registerUser(email: string, password: string, name: string): Promise<User> {
  await delay(500);
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  if (users.find(u => u.email === email)) throw new Error('Email already registered');
  const user: User = { id: generateId(), email, name, role: 'STUDENT', createdAt: new Date().toISOString() };
  users.push(user);
  setToStorage(STORAGE_KEYS.USERS, users);
  setToStorage(STORAGE_KEYS.CURRENT_USER, user);
  return user;
}

export async function loginUser(email: string, _password: string): Promise<User> {
  await delay(500);
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  const user = users.find(u => u.email === email);
  if (!user) throw new Error('Invalid email or password');
  setToStorage(STORAGE_KEYS.CURRENT_USER, user);
  return user;
}

export async function getCurrentUser(): Promise<User | null> {
  await delay(100);
  return getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
}

export async function updateCurrentUser(data: Pick<User, 'name' | 'email'>): Promise<User> {
  await delay(300);
  const currentUser = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  if (!currentUser) throw new Error('No current user');
  const users = getFromStorage<User[]>(STORAGE_KEYS.USERS, []);
  const duplicate = users.find(u => u.email === data.email && u.id !== currentUser.id);
  if (duplicate) throw new Error('Email already registered');
  const updated = { ...currentUser, name: data.name, email: data.email };
  setToStorage(STORAGE_KEYS.USERS, users.map(u => u.id === updated.id ? updated : u));
  setToStorage(STORAGE_KEYS.CURRENT_USER, updated);
  return updated;
}

export async function logoutUser(): Promise<void> {
  await delay(100);
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
}

// ─── Subjects API ────────────────────────────────────────────────────────────

export async function getSubjects(): Promise<Subject[]> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  return getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []).filter(s => s.userId === user?.id);
}

export async function getSubject(id: string): Promise<Subject | null> {
  await delay();
  return getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []).find(s => s.id === id) || null;
}

export async function createSubject(data: Omit<Subject, 'id' | 'userId' | 'progress' | 'createdAt' | 'updatedAt'>): Promise<Subject> {
  await delay(400);
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const subject: Subject = { ...data, id: generateId(), userId: user?.id || '', progress: 0, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  const subjects = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []);
  subjects.push(subject);
  setToStorage(STORAGE_KEYS.SUBJECTS, subjects);
  return subject;
}

export async function updateSubject(id: string, data: Partial<Subject>): Promise<Subject> {
  await delay(300);
  const subjects = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []);
  const idx = subjects.findIndex(s => s.id === id);
  if (idx === -1) throw new Error('Subject not found');
  subjects[idx] = { ...subjects[idx], ...data, updatedAt: new Date().toISOString() };
  setToStorage(STORAGE_KEYS.SUBJECTS, subjects);
  return subjects[idx];
}

export async function deleteSubject(id: string): Promise<void> {
  await delay(300);
  const subjects = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []);
  setToStorage(STORAGE_KEYS.SUBJECTS, subjects.filter(s => s.id !== id));
}

// ─── Notes API ───────────────────────────────────────────────────────────────

export async function getNotes(subjectId?: string): Promise<Note[]> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  let notes = getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []).filter(n => n.userId === user?.id);
  if (subjectId) notes = notes.filter(n => n.subjectId === subjectId);
  return notes;
}

export async function getNote(id: string): Promise<Note | null> {
  await delay();
  return getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []).find(n => n.id === id) || null;
}

export async function uploadNote(file: File, subjectId: string): Promise<Note> {
  await delay(1000);
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const note: Note = {
    id: generateId(), userId: user?.id || '', subjectId,
    title: file.name.replace(/\.[^.]+$/, ''),
    fileName: file.name, fileType: file.name.split('.').pop()?.toUpperCase() || 'TXT',
    extractedText: `Extracted content from ${file.name}. This document covers key concepts and definitions relevant to the subject matter. It includes detailed explanations, examples, and practice problems for comprehensive study preparation.`,
    status: 'READY',
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
  };
  const notes = getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []);
  notes.push(note);
  setToStorage(STORAGE_KEYS.NOTES, notes);
  return note;
}

export async function summarizeNote(id: string): Promise<string> {
  await delay(1500);
  const notes = getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []);
  const note = notes.find(n => n.id === id);
  if (!note) throw new Error('Note not found');
  const summary = `This document provides a comprehensive overview of ${note.title}. The key themes include fundamental definitions, practical applications, and problem-solving techniques. The material is structured to build understanding progressively, starting from basic concepts and advancing to more complex topics. Students should focus on mastering the core principles outlined in each section before moving to practice exercises.`;
  note.summary = summary;
  setToStorage(STORAGE_KEYS.NOTES, notes);
  return summary;
}

export async function generateFlashcardsForNote(id: string): Promise<Flashcard[]> {
  await delay(2000);
  const note = getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []).find(n => n.id === id);
  if (!note) throw new Error('Note not found');
  const newFlashcards: Flashcard[] = [
    { id: generateId(), noteId: id, front: `What is the main topic of "${note.title}"?`, back: note.title, difficulty: 'EASY' },
    { id: generateId(), noteId: id, front: `Define the key concept from ${note.title}`, back: 'The fundamental principle underlying this topic involves the systematic application of core theoretical frameworks to solve practical problems.', difficulty: 'MEDIUM' },
    { id: generateId(), noteId: id, front: `What are the practical applications discussed in ${note.title}?`, back: 'Applications include real-world problem solving, optimization scenarios, and analytical reasoning in both academic and professional contexts.', difficulty: 'MEDIUM' },
    { id: generateId(), noteId: id, front: `Explain the problem-solving methodology from ${note.title}`, back: 'The methodology follows: 1) Identify the problem type, 2) Apply relevant formulas/rules, 3) Verify the solution, 4) Consider edge cases.', difficulty: 'HARD' },
  ];
  const flashcards = getFromStorage<Flashcard[]>(STORAGE_KEYS.FLASHCARDS, []);
  flashcards.push(...newFlashcards);
  setToStorage(STORAGE_KEYS.FLASHCARDS, flashcards);
  return newFlashcards;
}

export async function getFlashcards(noteId: string): Promise<Flashcard[]> {
  await delay();
  return getFromStorage<Flashcard[]>(STORAGE_KEYS.FLASHCARDS, []).filter(f => f.noteId === noteId);
}

// ─── Quiz API ────────────────────────────────────────────────────────────────

export async function getQuizzes(subjectId?: string): Promise<Quiz[]> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  let quizzes = getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []).filter(q => q.userId === user?.id);
  if (subjectId) quizzes = quizzes.filter(q => q.subjectId === subjectId);
  return quizzes;
}

export async function getQuiz(id: string): Promise<Quiz | null> {
  await delay();
  return getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []).find(q => q.id === id) || null;
}

export async function generateQuiz(subjectId: string, difficulty: string, count: number = 5): Promise<Quiz> {
  await delay(2000);
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const subject = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []).find(s => s.id === subjectId);
  const templates = SEED_QUIZ_QUESTIONS[subjectId] || SEED_QUIZ_QUESTIONS.subj_01;
  const questions: QuizQuestion[] = templates.slice(0, count).map((q, i) => ({
    ...q, id: generateId(),
    difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
    question: q.question
  }));
  const quiz: Quiz = {
    id: generateId(), userId: user?.id || '', subjectId,
    title: `${subject?.name || 'General'} Quiz - ${format(new Date(), 'MMM d')}`,
    questions, difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD',
    timeLimit: count * 3, createdAt: new Date().toISOString(), subject
  };
  const quizzes = getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []);
  quizzes.push(quiz);
  setToStorage(STORAGE_KEYS.QUIZZES, quizzes);
  return quiz;
}

export async function submitQuizAttempt(quizId: string, answers: number[], timeTaken: number): Promise<QuizAttempt> {
  await delay(500);
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const quiz = getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []).find(q => q.id === quizId);
  if (!quiz) throw new Error('Quiz not found');
  const score = answers.reduce((acc, ans, i) => acc + (ans === quiz.questions[i]?.correctIndex ? 1 : 0), 0);
  const weakTopics = quiz.questions
    .filter((q, i) => answers[i] !== q.correctIndex)
    .map(q => q.topic);
  const attempt: QuizAttempt = {
    id: generateId(), quizId, userId: user?.id || '', answers, score,
    totalQuestions: quiz.questions.length, timeTaken, weakTopics,
    completedAt: new Date().toISOString(), quiz
  };
  const attempts = getFromStorage<QuizAttempt[]>(STORAGE_KEYS.QUIZ_ATTEMPTS, []);
  attempts.push(attempt);
  setToStorage(STORAGE_KEYS.QUIZ_ATTEMPTS, attempts);
  return attempt;
}

export async function getQuizAttempts(quizId?: string): Promise<QuizAttempt[]> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  let attempts = getFromStorage<QuizAttempt[]>(STORAGE_KEYS.QUIZ_ATTEMPTS, []).filter(a => a.userId === user?.id);
  if (quizId) attempts = attempts.filter(a => a.quizId === quizId);
  return attempts.sort((a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime());
}

// ─── AI Tutor API ────────────────────────────────────────────────────────────

const AI_RESPONSES: Record<string, string> = {
  default: "I'd be happy to help you understand this concept better. Based on your study materials, here's what I can tell you:\n\nThe key principle here involves understanding the fundamental relationship between the concepts you're studying. Let me break it down:\n\n1. **Core Concept**: The fundamental idea builds upon foundational knowledge\n2. **Application**: You can apply this using the step-by-step methodology\n3. **Practice**: Try working through example problems to reinforce understanding\n\nWould you like me to go deeper into any specific aspect?",
  calculus: "Let me help you with calculus! Based on your notes:\n\n**Key Concepts:**\n- **Limits** describe the behavior of a function as it approaches a specific point\n- **Derivatives** measure the instantaneous rate of change\n- **Integrals** compute accumulated quantities (area under curves)\n\n**Connection:** The Fundamental Theorem of Calculus links differentiation and integration — they're essentially inverse operations.\n\n**Study Tip:** Practice identifying which technique to use:\n- Power rule for polynomial terms\n- Chain rule for composite functions\n- Integration by parts for products of functions",
  physics: "Here's a breakdown based on your physics notes:\n\n**Newton's Laws Framework:**\n1. **First Law** — Objects maintain their state unless acted upon by a force\n2. **Second Law** — F = ma is your workhorse equation\n3. **Third Law** — Every action has an equal and opposite reaction\n\n**Problem-Solving Strategy:**\n1. Draw a free-body diagram\n2. Identify all forces acting on the object\n3. Apply Newton's Second Law in each coordinate direction\n4. Solve the resulting system of equations",
  algorithm: "Let me explain this algorithm concept:\n\n**Time Complexity Analysis:**\n- Understanding Big-O notation is crucial for comparing algorithms\n- Common complexities: O(1) < O(log n) < O(n) < O(n log n) < O(n²)\n\n**Data Structure Selection:**\n- Need fast lookups? Use a Hash Table (O(1) average)\n- Need sorted data? Use a BST (O(log n) operations)\n- Need FIFO order? Use a Queue\n- Need LIFO order? Use a Stack\n\n**Pro Tip:** Always consider the average AND worst case when analyzing algorithms for production use.",
  biology: "Based on your biology notes, here's a comprehensive overview:\n\n**Cell Biology Essentials:**\n- Cells are the fundamental units of life\n- Prokaryotic cells lack a nucleus; eukaryotic cells have one\n- Key organelles: mitochondria (energy), ribosomes (protein synthesis), nucleus (DNA)\n\n**Cell Membrane (Fluid Mosaic Model):**\n- Phospholipid bilayer with embedded proteins\n- Selectively permeable\n- Facilitates transport: passive (no energy) vs active (requires ATP)",
};

export async function sendChatMessage(sessionId: string, content: string, subjectId: string): Promise<ChatMessage> {
  await delay(1500);
  const lowerContent = content.toLowerCase();
  let responseText = AI_RESPONSES.default;
  if (lowerContent.includes('calcul') || lowerContent.includes('derivat') || lowerContent.includes('integrat') || lowerContent.includes('limit')) {
    responseText = AI_RESPONSES.calculus;
  } else if (lowerContent.includes('physics') || lowerContent.includes('newton') || lowerContent.includes('force') || lowerContent.includes('motion')) {
    responseText = AI_RESPONSES.physics;
  } else if (lowerContent.includes('algorithm') || lowerContent.includes('data structure') || lowerContent.includes('sort') || lowerContent.includes('tree') || lowerContent.includes('graph')) {
    responseText = AI_RESPONSES.algorithm;
  } else if (lowerContent.includes('biology') || lowerContent.includes('cell') || lowerContent.includes('genetic') || lowerContent.includes('dna')) {
    responseText = AI_RESPONSES.biology;
  }
  const noteTitle = getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []).find(n => n.subjectId === subjectId)?.title || 'your notes';
  const assistantMsg: ChatMessage = {
    id: generateId(), sessionId, role: 'assistant', content: responseText,
    sources: [{ chunk: 'Relevant section from study material...', noteTitle }],
    createdAt: new Date().toISOString()
  };
  const userMsg: ChatMessage = {
    id: generateId(), sessionId, role: 'user', content,
    createdAt: new Date().toISOString()
  };
  const messages = getFromStorage<ChatMessage[]>(STORAGE_KEYS.CHAT_MESSAGES, []);
  messages.push(userMsg, assistantMsg);
  setToStorage(STORAGE_KEYS.CHAT_MESSAGES, messages);
  return assistantMsg;
}

export async function createChatSession(subjectId: string, title: string): Promise<ChatSession> {
  await delay(200);
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const session: ChatSession = { id: generateId(), userId: user?.id || '', subjectId, title, createdAt: new Date().toISOString() };
  const sessions = getFromStorage<ChatSession[]>(STORAGE_KEYS.CHAT_SESSIONS, []);
  sessions.push(session);
  setToStorage(STORAGE_KEYS.CHAT_SESSIONS, sessions);
  return session;
}

export async function getChatSessions(): Promise<ChatSession[]> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  return getFromStorage<ChatSession[]>(STORAGE_KEYS.CHAT_SESSIONS, [])
    .filter(s => s.userId === user?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getChatMessages(sessionId: string): Promise<ChatMessage[]> {
  await delay();
  return getFromStorage<ChatMessage[]>(STORAGE_KEYS.CHAT_MESSAGES, [])
    .filter(m => m.sessionId === sessionId)
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

// ─── Study Plans API ─────────────────────────────────────────────────────────

export async function getStudyPlans(): Promise<StudyPlan[]> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  return getFromStorage<StudyPlan[]>(STORAGE_KEYS.STUDY_PLANS, []).filter(p => p.userId === user?.id);
}

export async function generateStudyPlan(subjectId: string, hoursPerDay: number, examDate: string, weakTopics?: string[]): Promise<StudyPlan> {
  await delay(2000);
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const subject = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []).find(s => s.id === subjectId);
  const exam = new Date(examDate);
  const today = new Date();
  const daysUntil = Math.max(1, Math.ceil((exam.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));
  const topics = weakTopics?.length ? weakTopics : ['Chapter Review', 'Practice Problems', 'Weak Areas', 'Mock Test', 'Final Review'];
  const tasks: StudyTask[] = [];
  for (let day = 0; day < Math.min(daysUntil, 7); day++) {
    const topic = topics[day % topics.length];
    const date = format(addDays(today, day), 'yyyy-MM-dd');
    tasks.push({
      id: generateId(), title: `Study: ${topic}`,
      description: `Focus on ${topic}. Review materials, practice problems, and quiz yourself.`,
      day: day + 1, date, duration: Math.min(hoursPerDay, 3), status: day === 0 ? 'IN_PROGRESS' : 'PENDING', topic
    });
    if (hoursPerDay > 1.5) {
      tasks.push({
        id: generateId(), title: `Practice Quiz: ${topic}`,
        description: `Take a short quiz on ${topic} to test your understanding.`,
        day: day + 1, date, duration: 0.5, status: day === 0 ? 'PENDING' : 'PENDING', topic
      });
    }
  }
  const plan: StudyPlan = {
    id: generateId(), userId: user?.id || '', subjectId,
    title: `${subject?.name || 'Subject'} Study Plan`, examDate, hoursPerDay,
    tasks, createdAt: new Date().toISOString(), subject
  };
  const plans = getFromStorage<StudyPlan[]>(STORAGE_KEYS.STUDY_PLANS, []);
  plans.push(plan);
  setToStorage(STORAGE_KEYS.STUDY_PLANS, plans);
  return plan;
}

export async function updateStudyTask(planId: string, taskId: string, status: string): Promise<StudyPlan> {
  await delay(200);
  const plans = getFromStorage<StudyPlan[]>(STORAGE_KEYS.STUDY_PLANS, []);
  const plan = plans.find(p => p.id === planId);
  if (!plan) throw new Error('Study plan not found');
  const task = plan.tasks.find(t => t.id === taskId);
  if (!task) throw new Error('Task not found');
  task.status = status as 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  setToStorage(STORAGE_KEYS.STUDY_PLANS, plans);
  return plan;
}

// ─── Analytics API ───────────────────────────────────────────────────────────

export async function getDashboardData(): Promise<DashboardData> {
  await delay();
  const user = getFromStorage<User | null>(STORAGE_KEYS.CURRENT_USER, null);
  const subjects = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []).filter(s => s.userId === user?.id);
  const notes = getFromStorage<Note[]>(STORAGE_KEYS.NOTES, []).filter(n => n.userId === user?.id);
  const attempts = getFromStorage<QuizAttempt[]>(STORAGE_KEYS.QUIZ_ATTEMPTS, []).filter(a => a.userId === user?.id);
  const plans = getFromStorage<StudyPlan[]>(STORAGE_KEYS.STUDY_PLANS, []).filter(p => p.userId === user?.id);
  const activePlan = plans[0];
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const completedToday = activePlan?.tasks.filter(t => t.status === 'COMPLETED' && t.date === todayStr).length || 0;
  const totalCompleted = activePlan?.tasks.filter(t => t.status === 'COMPLETED').length || 0;
  const scores = attempts.map(a => (a.score / a.totalQuestions) * 100);
  const allWeakTopics = attempts.flatMap(a => a.weakTopics);
  const weakTopicCounts: Record<string, { count: number; subject: string }> = {};
  allWeakTopics.forEach(t => {
    weakTopicCounts[t] = weakTopicCounts[t] || { count: 0, subject: subjects[0]?.name || '' };
    weakTopicCounts[t].count++;
  });
  const weakTopics = Object.entries(weakTopicCounts)
    .map(([topic, data]) => ({ topic, score: Math.max(0, 100 - data.count * 25), subject: data.subject }))
    .sort((a, b) => a.score - b.score);
  return {
    subjects, recentNotes: notes.slice(-5).reverse(),
    quizStats: {
      total: attempts.length,
      avgScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      bestScore: scores.length ? Math.round(Math.max(...scores)) : 0,
    },
    weakTopics, activeStudyPlan: activePlan,
    studyStreak: 7, completedTasksToday: completedToday, totalTasksCompleted: totalCompleted,
  };
}

export async function getAnalyticsData(): Promise<AnalyticsData> {
  await delay();
  const attempts = getFromStorage<QuizAttempt[]>(STORAGE_KEYS.QUIZ_ATTEMPTS, [])
    .filter(a => a.userId === 'usr_demo001')
    .sort((a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime());
  const subjects = getFromStorage<Subject[]>(STORAGE_KEYS.SUBJECTS, []);
  const quizScoreTrend = attempts.map(a => ({
    date: format(new Date(a.completedAt), 'MMM d'),
    score: Math.round((a.score / a.totalQuestions) * 100)
  }));
  const subjectMap: Record<string, { scores: number; count: number; name: string }> = {};
  attempts.forEach(a => {
    const quiz = getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []).find(q => q.id === a.quizId);
    if (quiz) {
      const subj = subjects.find(s => s.id === quiz.subjectId);
      const name = subj?.name || 'Unknown';
      subjectMap[quiz.subjectId] = subjectMap[quiz.subjectId] || { scores: 0, count: 0, name };
      subjectMap[quiz.subjectId].scores += (a.score / a.totalQuestions) * 100;
      subjectMap[quiz.subjectId].count++;
    }
  });
  const subjectPerformance = Object.values(subjectMap).map(s => ({
    subject: s.name, score: Math.round(s.scores / s.count), quizzes: s.count
  }));
  const weakTopicsMap: Record<string, { count: number; subject: string }> = {};
  attempts.forEach(a => {
    const quiz = getFromStorage<Quiz[]>(STORAGE_KEYS.QUIZZES, []).find(q => q.id === a.quizId);
    const subj = quiz ? subjects.find(s => s.id === quiz.subjectId)?.name || '' : '';
    a.weakTopics.forEach(t => {
      weakTopicsMap[t] = weakTopicsMap[t] || { count: 0, subject: subj };
      weakTopicsMap[t].count++;
    });
  });
  const weakTopics = Object.entries(weakTopicsMap).map(([topic, data]) => ({
    topic, score: Math.max(0, 100 - data.count * 25), subject: data.subject
  }));
  const studyStreak = Array.from({ length: 7 }, (_, i) => ({
    date: format(subDays(new Date(), 6 - i), 'EEE'),
    minutes: [45, 60, 30, 90, 75, 55, 80][i]
  }));
  const completedTasks = Array.from({ length: 7 }, (_, i) => ({
    date: format(subDays(new Date(), 6 - i), 'MMM d'),
    count: [2, 3, 1, 4, 2, 3, 2][i]
  }));
  return {
    quizScoreTrend, subjectPerformance, weakTopics, studyStreak, completedTasks,
    totalQuizzes: attempts.length,
    avgScore: attempts.length ? Math.round(attempts.reduce((a, b) => a + (b.score / b.totalQuestions) * 100, 0) / attempts.length) : 0,
    totalStudyHours: 24,
    totalFlashcards: getFromStorage<Flashcard[]>(STORAGE_KEYS.FLASHCARDS, []).length,
  };
}
