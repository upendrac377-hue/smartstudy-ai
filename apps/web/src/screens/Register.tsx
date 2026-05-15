import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { Button, Input, Card, CardContent } from '@/components/ui';
import { GraduationCap, Mail, Lock, User, ArrowRight } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Name is required';
    if (!email.trim()) e.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) e.email = 'Invalid email format';
    if (!password) e.password = 'Password is required';
    else if (password.length < 8) e.password = 'Password must be at least 8 characters';
    if (password !== confirm) e.confirm = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await register(email, password, name);
      addToast({ type: 'success', title: 'Account created!', message: 'Welcome to SmartStudy AI.' });
      navigate('/dashboard');
    } catch (err: unknown) {
      setErrors({ email: err instanceof Error ? err.message : 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-32 left-16 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-24 right-16 w-80 h-80 bg-teal-400/20 rounded-full blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <GraduationCap className="w-7 h-7" />
            </div>
            <span className="text-2xl font-bold">SmartStudy AI</span>
          </div>
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Start Your<br />
            <span className="text-emerald-200">Learning Journey</span>
          </h1>
          <p className="text-lg text-emerald-200 leading-relaxed max-w-md">
            Join thousands of students using AI to study more effectively. Get personalized study plans, interactive quizzes, and an AI tutor that knows your material.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">SmartStudy AI</span>
          </div>

          <Card className="border-0 shadow-xl dark:shadow-none dark:border dark:border-slate-800">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Create account</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Start learning smarter today</p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" icon={<User className="w-4 h-4" />} error={errors.name} />
                <Input label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" icon={<Mail className="w-4 h-4" />} error={errors.email} />
                <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" icon={<Lock className="w-4 h-4" />} error={errors.password} />
                <Input label="Confirm Password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="••••••••" icon={<Lock className="w-4 h-4" />} error={errors.confirm} />
                <Button type="submit" loading={loading} className="w-full" size="lg">
                  Create Account <ArrowRight className="w-4 h-4" />
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{' '}
                <Link to="/login" className="text-emerald-600 hover:text-emerald-700 font-semibold">Sign in</Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
