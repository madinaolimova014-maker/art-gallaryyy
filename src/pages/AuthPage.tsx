import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { useGallery } from '../context/GalleryContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import { getErrorMessage } from '../lib/api.ts';

type Mode = 'login' | 'register' | 'claim-admin';

export function AuthPage() {
  const { login, register, claimAdmin, adminSetupRequired, envAdminPasscodeConfigured } = useAuth();
  const { notify } = useGallery();
  const { t } = usePreferences();
  const navigate = useNavigate();

  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const minPass = mode === 'claim-admin' ? 8 : mode === 'register' ? 6 : 1;

    if (mode !== 'login' && trimmedName.length < 2) {
      setError('Full name must be at least 2 characters.');
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < minPass) {
      setError(`Password must be at least ${minPass} character${minPass === 1 ? '' : 's'}.`);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login(trimmedEmail, password);
        notify(`Welcome back, ${user.name}.`, 'success');
        navigate(user.role === 'ADMIN' ? '/admin' : '/profile');
      } else if (mode === 'register') {
        const user = await register(trimmedName, trimmedEmail, password);
        notify(`Account created. Welcome, ${user.name}.`, 'success');
        navigate('/profile');
      } else {
        const user = await claimAdmin(trimmedName, trimmedEmail, password);
        notify(`Administrator account claimed for ${user.name}.`, 'success');
        navigate('/admin');
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Authentication failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="watercolor-paper flex min-h-[76vh] items-center justify-center px-5 py-16">
      <div className="w-full max-w-[460px] rounded-[24px] border border-[#dad1c1] bg-[#f8f5ee]/95 p-7 shadow-lg dark:border-[#2e3129] dark:bg-[#1c1e1a]/95 dark:shadow-[0_16px_48px_rgba(0,0,0,0.45)] sm:p-9">
        <p className="text-center font-script text-3xl text-[#53634f] dark:text-[#c9a863]">
          {t('brand')}
        </p>
        <h1 className="mt-1 text-center font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
          {mode === 'login'
            ? t('auth.memberSignIn')
            : mode === 'register'
            ? t('auth.createAccount')
            : t('auth.firstRunTitle')}
        </h1>
        <p className="mt-1.5 text-center text-[13.5px] text-[#666055] dark:text-[#a8a296]">
          {mode === 'claim-admin'
            ? 'Claim the single administrator account to unlock the curatorial console. This setup locks permanently once claimed.'
            : t('auth.sub')}
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 flex gap-1 rounded-full border border-[#d6ccb9] bg-[#f1ebe0] p-1 dark:border-[#32352c] dark:bg-[#23251f]">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`flex-1 rounded-full py-1.5 text-[12.5px] font-medium transition-colors ${
              mode === 'login'
                ? 'bg-white text-[#2b2823] shadow-sm dark:bg-[#c9a863] dark:text-[#181612]'
                : 'text-[#666055] dark:text-[#a8a296]'
            }`}
          >
            {t('auth.signIn')}
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`flex-1 rounded-full py-1.5 text-[12.5px] font-medium transition-colors ${
              mode === 'register'
                ? 'bg-white text-[#2b2823] shadow-sm dark:bg-[#c9a863] dark:text-[#181612]'
                : 'text-[#666055] dark:text-[#a8a296]'
            }`}
          >
            {t('auth.register')}
          </button>
          {adminSetupRequired && (
            <button
              type="button"
              onClick={() => { setMode('claim-admin'); setError(null); }}
              className={`flex-1 rounded-full py-1.5 text-[12.5px] font-medium transition-colors ${
                mode === 'claim-admin'
                  ? 'bg-[#53634f] text-white shadow-sm dark:bg-[#c9a863] dark:text-[#181612]'
                  : 'text-[#53634f] dark:text-[#c9a863]'
              }`}
            >
              {t('auth.adminSetup')}
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {mode !== 'login' && (
            <label className="block">
              <span className="text-[12.5px] font-medium text-[#4d483f] dark:text-[#bfb9ac]">
                {t('auth.fullName')}
              </span>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Clara Moreau"
                className="mt-1 w-full rounded-xl border border-[#cfc5b2] bg-white px-4 py-2.5 text-[14px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176] dark:focus:border-[#c9a863]"
              />
            </label>
          )}

          <label className="block">
            <span className="text-[12.5px] font-medium text-[#4d483f] dark:text-[#bfb9ac]">
              {t('auth.email')}
            </span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="visitor@artmuseum.org"
              className="mt-1 w-full rounded-xl border border-[#cfc5b2] bg-white px-4 py-2.5 text-[14px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176] dark:focus:border-[#c9a863]"
            />
          </label>

          <label className="block">
            <span className="text-[12.5px] font-medium text-[#4d483f] dark:text-[#bfb9ac]">
              {mode === 'claim-admin'
                ? `${t('auth.password')} (8+)`
                : mode === 'register'
                ? `${t('auth.password')} (6+)`
                : t('auth.password')}
            </span>
            <input
              type="password"
              required
              minLength={mode === 'claim-admin' ? 8 : mode === 'register' ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-[#cfc5b2] bg-white px-4 py-2.5 text-[14px] text-[#2b2823] focus:border-[#53634f] focus:outline-none dark:border-[#32352c] dark:bg-[#22241f] dark:text-[#f0ebe0] dark:placeholder:text-[#868176] dark:focus:border-[#c9a863]"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-[#d8b4af] bg-[#f8ecea] px-3 py-2 text-[13px] text-[#842f26] dark:border-[#6e3a34] dark:bg-[#321e1c] dark:text-[#f2aba3]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#53634f] py-2.5 text-[14px] font-medium text-[#f8f5ee] transition-colors hover:bg-[#42503e] disabled:opacity-50 dark:bg-[#c9a863] dark:text-[#181612] dark:hover:bg-[#dfc17e]"
          >
            {submitting
              ? '…'
              : mode === 'login'
              ? t('auth.signIn')
              : mode === 'register'
              ? t('auth.createAccount')
              : t('auth.claimBtn')}
          </button>
        </form>

        {adminSetupRequired && mode !== 'claim-admin' && (
          <button
            type="button"
            onClick={() => setMode('claim-admin')}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[#c9d4c4] bg-[#eef2eb] px-4 py-2.5 text-[12.5px] font-medium text-[#3d4d39] hover:bg-[#e3ebe0] dark:border-[#4b4228] dark:bg-[#28241a] dark:text-[#dfc17e] dark:hover:bg-[#332e21]"
          >
            <ShieldCheck className="h-4 w-4" />
            {t('auth.noAdminBanner')}
          </button>
        )}

        {envAdminPasscodeConfigured && mode === 'login' && (
          <p className="mt-4 text-center text-[12px] text-[#666055] dark:text-[#a8a296]">
            Administrator sign-in is enabled with the configured environment passcode.
          </p>
        )}
      </div>
    </div>
  );
}
