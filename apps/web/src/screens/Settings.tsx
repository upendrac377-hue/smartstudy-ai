import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/contexts/ToastContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, Button, Input, Avatar, ConfirmDialog } from '@/components/ui';
import { User, Sun, Moon, Monitor, Bell, Shield, Trash2, Save, Camera } from 'lucide-react';
import { cleanInput } from '@/utils/sanitize';
import { rateLimiter } from '@/utils/rateLimiter';

const SETTINGS_KEY = 'ss_settings';

type StoredSettings = {
  notifications: boolean;
  studyReminders: boolean;
  weeklyReport: boolean;
};

function loadStoredSettings(): StoredSettings {
  if (typeof window === 'undefined') return { notifications: true, studyReminders: true, weeklyReport: true };
  try {
    return {
      notifications: true,
      studyReminders: true,
      weeklyReport: true,
      ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
    };
  } catch {
    return { notifications: true, studyReminders: true, weeklyReport: true };
  }
}

export default function Settings() {
  const { user, updateProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState(() => loadStoredSettings().notifications);
  const [studyReminders, setStudyReminders] = useState(() => loadStoredSettings().studyReminders);
  const [weeklyReport, setWeeklyReport] = useState(() => loadStoredSettings().weeklyReport);

  // Password state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Delete account confirmation dialog
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
    setEmail(user?.email || '');
  }, [user?.name, user?.email]);

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ notifications, studyReminders, weeklyReport }));
  }, [notifications, studyReminders, weeklyReport]);

  const handleSave = async () => {
    const trimmedName = cleanInput(name);
    const trimmedEmail = cleanInput(email);
    if (trimmedName.length < 2) {
      addToast({ type: 'error', title: 'Name is too short', message: 'Please enter at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      addToast({ type: 'error', title: 'Invalid email', message: 'Please enter a valid email address.' });
      return;
    }
    if (!rateLimiter.isAllowed('save-profile', 2000)) {
      addToast({ type: 'warning', title: 'Please wait', message: 'You are saving too frequently.' });
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: trimmedName, email: trimmedEmail });
      addToast({ type: 'success', title: 'Settings saved', message: 'Your profile has been updated.' });
    } catch (error) {
      addToast({ type: 'error', title: 'Could not save settings', message: error instanceof Error ? error.message : 'Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword) {
      addToast({ type: 'error', title: 'Missing fields', message: 'Please fill in both password fields.' });
      return;
    }
    if (newPassword.length < 8) {
      addToast({ type: 'error', title: 'Password too short', message: 'New password must be at least 8 characters.' });
      return;
    }
    setUpdatingPassword(true);
    try {
      // Mock password update — in production this calls the API
      await new Promise(resolve => setTimeout(resolve, 800));
      setCurrentPassword('');
      setNewPassword('');
      addToast({ type: 'success', title: 'Password updated', message: 'Your password has been changed successfully.' });
    } catch {
      addToast({ type: 'error', title: 'Failed to update password', message: 'Please check your current password and try again.' });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      // Mock delete — in production this calls the API
      await new Promise(resolve => setTimeout(resolve, 600));
      addToast({ type: 'info', title: 'Account deletion requested', message: 'Your account will be deleted within 30 days. Contact support to cancel.' });
      setShowDeleteConfirm(false);
    } catch {
      addToast({ type: 'error', title: 'Failed to process request' });
    }
  };

  const handleChangeAvatar = () => {
    addToast({ type: 'info', title: 'Coming soon', message: 'Avatar upload will be available in a future update.' });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Update your personal information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar name={name} size="lg" />
            <div>
              <Button variant="outline" size="sm" onClick={handleChangeAvatar}>
                <Camera className="w-4 h-4" /> Change Avatar
              </Button>
              <p className="text-xs text-slate-400 mt-1">JPG, PNG. Max 2MB.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
            <Input label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <Button onClick={handleSave} size="sm" loading={saving}><Save className="w-4 h-4" /> Save Changes</Button>
        </CardContent>
      </Card>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how SmartStudy AI looks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {[
              { id: 'light', label: 'Light', icon: <Sun className="w-5 h-5" /> },
              { id: 'dark', label: 'Dark', icon: <Moon className="w-5 h-5" /> },
              { id: 'auto', label: 'System', icon: <Monitor className="w-5 h-5" /> },
            ].map(t => (
              <button
                key={t.id}
                onClick={() => setTheme(t.id === 'auto' ? 'system' : t.id as 'light' | 'dark')}
                aria-label={`Switch to ${t.label} theme`}
                className={`flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                  (t.id === theme) || (t.id === 'auto' && theme === 'system')
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div className={`${(t.id === theme) || (t.id === 'auto' && theme === 'system') ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>{t.icon}</div>
                <span className={`text-sm font-medium ${(t.id === theme) || (t.id === 'auto' && theme === 'system') ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-600 dark:text-slate-400'}`}>{t.label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Manage your notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[
            { label: 'Push Notifications', desc: 'Receive browser notifications for study reminders', value: notifications, setter: setNotifications },
            { label: 'Study Reminders', desc: 'Get daily reminders to study based on your plan', value: studyReminders, setter: setStudyReminders },
            { label: 'Weekly Report', desc: 'Receive a weekly summary of your progress', value: weeklyReport, setter: setWeeklyReport },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">{item.label}</p>
                <p className="text-xs text-slate-400">{item.desc}</p>
              </div>
              <button
                role="switch"
                aria-checked={item.value}
                aria-label={item.label}
                onClick={() => item.setter(!item.value)}
                className={`w-11 h-6 rounded-full transition-all duration-200 ${item.value ? 'bg-indigo-600' : 'bg-slate-200 dark:bg-slate-700'}`}
              >
                <div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${item.value ? 'translate-x-5.5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Security */}
      <Card>
        <CardHeader>
          <CardTitle>Security</CardTitle>
          <CardDescription>Manage your security settings</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input label="Current Password" type="password" placeholder="••••••••" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
          <Input label="New Password" type="password" placeholder="••••••••" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
          <Button variant="outline" size="sm" onClick={handleUpdatePassword} loading={updatingPassword} disabled={!currentPassword || !newPassword}>
            <Shield className="w-4 h-4" /> Update Password
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="text-red-600">Danger Zone</CardTitle>
          <CardDescription>Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
            Once you delete your account, all of your data including notes, quizzes, and study plans will be permanently removed. This action cannot be undone.
          </p>
          <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
            <Trash2 className="w-4 h-4" /> Delete Account
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteAccount}
        title="Delete Account?"
        message="This will permanently delete your account and all associated data. This action cannot be undone."
        confirmLabel="Delete Account"
        variant="danger"
      />
    </div>
  );
}
