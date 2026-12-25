import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import { usePreferences } from '../context/PreferencesContext.tsx';
import type { Role } from '../types.ts';

export function AuthGuard({
  children,
  roles,
}: {
  children: ReactNode;
  roles?: Role[];
}) {
  const { user, loading } = useAuth();
  const { t } = usePreferences();

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center px-6">
        <p className="font-serif text-xl text-[#666055] dark:text-[#a7a194]">…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#d6ccb9] bg-[#f1ebe0] dark:border-[#383b32] dark:bg-[#22251e]">
          <Lock className="h-6 w-6 text-[#53634f] dark:text-[#c9a863]" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
          {t('auth.memberSignIn')}
        </h1>
        <p className="mt-2 text-[14.5px] text-[#666055] dark:text-[#a7a194]">
          {t('auth.sub')}
        </p>
        <Link
          to="/auth"
          className="mt-6 rounded-full bg-[#53634f] px-6 py-2.5 text-[14px] font-medium text-[#f8f5ee] hover:bg-[#435140] dark:bg-[#c9a863] dark:text-[#181612]"
        >
          {t('nav.signIn')}
        </Link>
      </div>
    );
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#d8b4af] bg-[#f8ecea] dark:border-[#6e3a34] dark:bg-[#2b1a18]">
          <Lock className="h-6 w-6 text-[#842f26] dark:text-[#f0a59c]" />
        </div>
        <h1 className="mt-5 font-serif text-3xl font-medium text-[#2b2823] dark:text-[#f0ebe0]">
          {t('nav.adminDashboard')}
        </h1>
        <p className="mt-2 text-[14.5px] text-[#666055] dark:text-[#a7a194]">
          {user.role}
        </p>
        <Link
          to="/"
          className="mt-6 rounded-full border border-[#d6ccb9] bg-[#f8f5ee] px-6 py-2.5 text-[14px] font-medium text-[#2b2823] hover:bg-[#ebe4d5] dark:border-[#383b32] dark:bg-[#1f211c] dark:text-[#f0ebe0]"
        >
          {t('nav.home')}
        </Link>
      </div>
    );
  }

  return <>{children}</>;
}
