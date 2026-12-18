import React from 'react';
import {
  ArrowLeft,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { GLASS_BTN_LIGHT, GLASS_BTN_PRIMARY } from '../lib/buttonStyles';
import type { StaffAccessGrant } from '../types';
import { BrandLogo } from './BrandLogo';

export interface VerifiedAdminSession {
  email: string;
  isOwner: boolean;
  staffGrant?: StaffAccessGrant | null;
}

interface AdminLoginProps {
  studioName: string;
  authLoading: boolean;
  authError: string | null;
  signedInEmail: string | null;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onBackToWebsite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  studioName,
  authLoading,
  authError,
  signedInEmail,
  onGoogleSignIn,
  onSignOut,
  onBackToWebsite,
}) => {
  return (
    <div className="min-h-screen bg-[#F5F1EB] text-[#181412] flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-7xl w-full mx-auto flex flex-wrap items-center justify-between gap-3 py-2">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackToWebsite();
          }}
          className="inline-flex items-center gap-2.5 sm:gap-3 min-w-0"
        >
          <BrandLogo size="sm" />
          <span className="font-display text-lg sm:text-2xl font-semibold text-[#181412] truncate">
            {studioName}
          </span>
        </a>

        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onBackToWebsite();
          }}
          className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 ${GLASS_BTN_LIGHT}`}
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Website
        </a>
      </div>

      <main className="max-w-md w-full mx-auto my-8 bg-white border border-stone-200 rounded-2xl shadow-sm p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200/80 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#831835] mb-3.5">
          <Lock className="w-3.5 h-3.5" />
          <span>Google Admin Access Only</span>
        </div>

        <h1 className="font-display text-3xl font-semibold text-[#181412] mb-2">
          Studio Admin Sign In
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mb-6">
          Sign in with an authorized Google account.
        </p>

        {authError && (
          <div
            role="alert"
            className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 leading-relaxed"
          >
            <p className="font-semibold inline-flex items-center gap-1.5 mb-1 text-red-950">
              <ShieldAlert className="w-4 h-4 text-red-700 shrink-0" />
              Access Denied
            </p>
            <p>{authError}</p>
            {signedInEmail && (
              <button
                type="button"
                onClick={onSignOut}
                className="mt-2.5 underline font-semibold cursor-pointer text-red-900"
              >
                Sign out ({signedInEmail})
              </button>
            )}
          </div>
        )}

        <div className="space-y-4">
          <button
            type="button"
            disabled={authLoading}
            onClick={onGoogleSignIn}
            className={`w-full py-3.5 px-5 rounded-xl text-sm font-semibold disabled:opacity-60 cursor-pointer flex items-center justify-center gap-2.5 ${GLASS_BTN_PRIMARY}`}
          >
            <ShieldCheck className="w-4 h-4" />
            {authLoading ? 'Verifying Google Account...' : 'Sign In with Google'}
          </button>
        </div>
      </main>

      <div className="text-center text-xs text-stone-500">
        © {new Date().getFullYear()} {studioName} · Madurai
      </div>
    </div>
  );
};
