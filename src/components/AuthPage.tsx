import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { Language, UserProfile } from '../types';
import {
  loginUser,
  resetUserPassword,
  signUpUser,
  updateUserProfile,
  verifyEmailForReset,
} from '../services/storageService';

interface AuthPageProps {
  language: Language;
  user: UserProfile | null;
  scanCount: number;
  taskCount: number;
  onAuthChange: (user: UserProfile | null) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function AuthPage({
  user,
  scanCount,
  taskCount,
  onAuthChange,
  onNotify,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>('login');

  // Shared auth inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [growerType, setGrowerType] = useState<UserProfile['growerType']>('Home Gardener');
  const [location, setLocation] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Password reset verification flow
  const [resetCodeSent, setResetCodeSent] = useState('');
  const [enteredCode, setEnteredCode] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Profile edit state
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editGrowerType, setEditGrowerType] = useState<UserProfile['growerType']>(
    user?.growerType ?? 'Home Gardener'
  );
  const [editLocation, setEditLocation] = useState(user?.location ?? '');

  useEffect(() => {
    setEditName(user?.name ?? '');
    setEditGrowerType(user?.growerType ?? 'Home Gardener');
    setEditLocation(user?.location ?? '');
    setErrorMsg('');
  }, [user]);

  const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    try {
      const profile = await loginUser(email, password);
      onAuthChange(profile);
      setEditName(profile.name);
      setEditGrowerType(profile.growerType);
      setEditLocation(profile.location);
      onNotify('success', `Welcome back, ${profile.name}.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUpSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (name.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const profile = await signUpUser({
        name,
        email,
        password,
        growerType,
        location,
      });
      onAuthChange(profile);
      setEditName(profile.name);
      setEditGrowerType(profile.growerType);
      setEditLocation(profile.location);
      onNotify('success', 'Account created! Your scans and care tasks are now linked.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestResetCode = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!validateEmail(email)) {
      setErrorMsg('Please enter a valid registered email address.');
      return;
    }
    try {
      const code = verifyEmailForReset(email);
      setResetCodeSent(code);
      onNotify('info', 'Verification code generated for password reset.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Account not found.');
    }
  };

  const handleConfirmPasswordReset = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (enteredCode.trim() !== resetCodeSent) {
      setErrorMsg('Verification code does not match.');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    try {
      await resetUserPassword(email, newPassword);
      setResetCodeSent('');
      setEnteredCode('');
      setNewPassword('');
      setPassword('');
      setMode('login');
      onNotify('success', 'Password reset successfully. You can now sign in.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to reset password.');
    }
  };

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!user) return;
    if (editName.trim().length < 2) {
      setErrorMsg('Name must be at least 2 characters.');
      return;
    }
    const updated = updateUserProfile(user.id, {
      name: editName.trim(),
      growerType: editGrowerType,
      location: editLocation.trim() || 'Not specified',
    });
    onAuthChange(updated);
    onNotify('success', 'Profile updated.');
  };

  if (user) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-[#142216] dark:text-[#EFF5F0]">
              Grower Account & Profile
            </h1>
            <p className="mt-1 text-sm text-[#4B5E4D] dark:text-[#9CB0A0]">
              Manage your personal profile and view your saved diagnostic activity.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onAuthChange(null);
              onNotify('info', 'Signed out cleanly.');
            }}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-[#DCE7DC] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#991B1B] hover:bg-[#FEE2E2]/50 dark:border-[#1F2E23] dark:bg-[#121C15] dark:text-[#FCA5A5]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Summary Card */}
          <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] md:col-span-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
                <User className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-[#142216] dark:text-[#EFF5F0]">
                  {user.name}
                </h2>
                <p className="text-xs text-[#4B5E4D] dark:text-[#9CB0A0]">{user.email}</p>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t border-[#E6EFE6] pt-4 text-sm dark:border-[#1F2E23]">
              <div className="flex justify-between">
                <dt className="text-[#4B5E4D] dark:text-[#9CB0A0]">Role</dt>
                <dd className="font-medium text-[#142216] dark:text-[#EFF5F0]">
                  {user.growerType}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4B5E4D] dark:text-[#9CB0A0]">Location</dt>
                <dd className="font-medium text-[#142216] dark:text-[#EFF5F0]">{user.location}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4B5E4D] dark:text-[#9CB0A0]">Saved Scans</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#1B5E20] dark:text-[#81C784]">
                  {scanCount}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4B5E4D] dark:text-[#9CB0A0]">Care Tasks</dt>
                <dd className="font-mono font-semibold tabular-nums text-[#1B5E20] dark:text-[#81C784]">
                  {taskCount}
                </dd>
              </div>
            </dl>
          </div>

          {/* Edit Profile Form */}
          <form
            onSubmit={handleProfileSave}
            className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 dark:border-[#1F2E23] dark:bg-[#121C15] md:col-span-7"
          >
            <h2 className="font-display text-lg font-semibold text-[#142216] dark:text-[#EFF5F0]">
              Profile Settings
            </h2>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/70 p-3 text-xs text-[#991B1B] dark:border-[#991B1B]/60 dark:bg-[#2B1215] dark:text-[#FCA5A5]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                  Full Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                  Grower Category
                </label>
                <select
                  value={editGrowerType}
                  onChange={(e) => setEditGrowerType(e.target.value as UserProfile['growerType'])}
                  className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                >
                  <option value="Home Gardener">Home Gardener</option>
                  <option value="Urban Grower">Urban Grower</option>
                  <option value="Farmer">Farmer</option>
                  <option value="Agronomist">Agronomist</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                  Region / Climate Zone
                </label>
                <input
                  type="text"
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="e.g., Telangana, India"
                  className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B5E20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#DCE7DC] bg-[#FFFFFF] p-6 sm:p-8 dark:border-[#1F2E23] dark:bg-[#121C15]">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#DFF3E3] text-[#1B5E20] dark:bg-[#1B3320] dark:text-[#81C784]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <h1 className="font-display text-2xl font-bold text-[#142216] dark:text-[#EFF5F0]">
            {mode === 'login'
              ? 'Sign In to PlantCare AI'
              : mode === 'signup'
              ? 'Create Grower Account'
              : 'Reset Password'}
          </h1>
        </div>

        {/* Mode Switcher */}
        <div className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-[#F1F6F1] p-1 dark:bg-[#18261B]">
          {[
            { id: 'login', label: 'Sign In' },
            { id: 'signup', label: 'Sign Up' },
            { id: 'reset', label: 'Reset' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id as 'login' | 'signup' | 'reset');
                setErrorMsg('');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-colors ${
                mode === tab.id
                  ? 'bg-[#FFFFFF] text-[#1B5E20] shadow-xs dark:bg-[#223526] dark:text-[#81C784]'
                  : 'text-[#4B5E4D] hover:text-[#142216] dark:text-[#9CB0A0]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/70 p-3 text-xs text-[#991B1B] dark:border-[#991B1B]/60 dark:bg-[#2B1215] dark:text-[#FCA5A5]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'login' && (
          <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="grower@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#1B5E20] py-3 text-sm font-semibold text-white hover:bg-[#144718] disabled:opacity-60 dark:bg-[#2E7D32]"
            >
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignUpSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Anjali Reddy"
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="grower@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                  Grower Type
                </label>
                <select
                  value={growerType}
                  onChange={(e) => setGrowerType(e.target.value as UserProfile['growerType'])}
                  className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                >
                  <option value="Home Gardener">Home Gardener</option>
                  <option value="Urban Grower">Urban Grower</option>
                  <option value="Farmer">Farmer</option>
                  <option value="Agronomist">Agronomist</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                  Location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City / Region"
                  className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-[#1B5E20] py-3 text-sm font-semibold text-white hover:bg-[#144718] disabled:opacity-60 dark:bg-[#2E7D32]"
            >
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        {mode === 'reset' && (
          <div className="mt-5 space-y-4">
            {!resetCodeSent ? (
              <form onSubmit={handleRequestResetCode} className="space-y-4">
                <p className="text-xs leading-relaxed text-[#4B5E4D] dark:text-[#9CB0A0]">
                  Enter your registered email address to generate a 6-digit password reset verification code.
                </p>
                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    Registered Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="grower@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1B5E20] py-3 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
                >
                  <KeyRound className="h-4 w-4" aria-hidden="true" />
                  <span>Generate Reset Code</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmPasswordReset} className="space-y-4">
                <div className="rounded-xl border border-[#A5D6A7] bg-[#DFF3E3]/70 p-3 text-xs text-[#1B5E20] dark:border-[#2E7D32] dark:bg-[#162C1B] dark:text-[#81C784]">
                  Verification Code: <strong className="font-mono text-sm">{resetCodeSent}</strong>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    Enter 6-Digit Code
                  </label>
                  <input
                    type="text"
                    required
                    value={enteredCode}
                    onChange={(e) => setEnteredCode(e.target.value)}
                    placeholder="6-digit code"
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 font-mono text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#394A3B] dark:text-[#B4C5B7]">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="mt-1.5 w-full rounded-xl border border-[#DCE7DC] bg-[#F8FAF5] px-3.5 py-2.5 text-sm text-[#142216] focus:border-[#1B5E20] focus:outline-none dark:border-[#243628] dark:bg-[#0E1710] dark:text-[#EFF5F0]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#1B5E20] py-3 text-sm font-semibold text-white hover:bg-[#144718] dark:bg-[#2E7D32]"
                >
                  Update Password
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResetCodeSent('');
                    setEnteredCode('');
                    setNewPassword('');
                    setErrorMsg('');
                  }}
                  className="w-full text-center text-xs font-medium text-[#4B5E4D] hover:text-[#1B5E20] hover:underline dark:text-[#9CB0A0]"
                >
                  Use a different email
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
