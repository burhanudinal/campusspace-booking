"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { authenticateUser } from "@/lib/auth";
import { i18n } from "@/lib/i18n";
import type { AuthAccount, AuthUser, Language } from "@/types/booking";

interface LoginViewProps {
  lang: Language;
  accounts: AuthAccount[];
  logoutNotice: boolean;
  onLoginSuccess: (user: AuthUser) => void;
}

export function LoginView({ lang, accounts, logoutNotice, onLoginSuccess }: LoginViewProps) {
  const t = i18n[lang];
  const [identifier, setIdentifier] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const res = authenticateUser(identifier, password, accounts);
    if (!res.ok) {
      if (res.reason === "missing") {
        setErrorMsg(t.loginErrorMissing);
      } else {
        setErrorMsg(t.loginErrorInvalid);
      }
      return;
    }
    setErrorMsg(null);
    onLoginSuccess(res.user);
  }

  return (
    <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Unified Login Card */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden flex flex-col">
          <div className="px-6 py-6 bg-slate-900 text-white border-b-4 border-blue-600">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold mb-2 bg-blue-500/20 text-blue-200 border border-blue-400/30">
              <Lock className="w-3.5 h-3.5" />
              <span>{t.loginUnifiedBadge}</span>
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              {t.loginTitle}
            </h2>
            <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
              {t.loginSubtitle}
            </p>
          </div>

          <div className="p-6 space-y-5 flex-1 flex flex-col justify-center">
            {logoutNotice && !errorMsg && (
              <div
                id="logout-notice"
                className="rounded-xl p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{t.logoutSuccessNotice}</span>
              </div>
            )}

            {errorMsg && (
              <div
                id="login-error-alert"
                role="alert"
                className="rounded-xl p-3 bg-rose-50 border border-rose-300 text-rose-900 text-xs font-semibold flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
                >
                  {t.loginUnifiedIdentifierLabel}
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.loginIdentifierStudentPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
                >
                  {t.loginPasswordLabel}
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.loginPasswordPlaceholder}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
                />
              </div>

              <button
                id="login-submit-btn"
                type="submit"
                className="w-full py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer bg-slate-900 hover:bg-blue-700 text-white mt-2"
              >
                <KeyRound className="w-4 h-4" />
                <span>{t.loginUnifiedSubmit}</span>
              </button>
            </form>
          </div>
        </section>

        {/* Right: Role Info & Access Notice */}
        <aside className="lg:col-span-5 rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col justify-between gap-5 shadow-sm">
          <div className="space-y-4">
            {/* Student Summary */}
            <div className="rounded-xl bg-white border border-blue-200 p-4 space-y-2">
              <div className="flex items-center gap-2 text-blue-900 font-bold text-xs">
                <GraduationCap className="w-4 h-4 text-blue-600 shrink-0" />
                <span>{t.loginPermTitleStudent}</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-600">
                {t.loginPermListStudent.slice(0, 3).map((perm) => (
                  <li key={perm} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Admin Summary */}
            <div className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-2 text-white">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{t.loginPermTitleAdmin}</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-slate-300">
                {t.loginPermListAdmin.slice(0, 3).map((perm) => (
                  <li key={perm} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                    <span>{perm}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl p-4 border border-slate-300 bg-white text-xs space-y-1.5 text-slate-700">
            <div className="flex items-center gap-1.5 font-bold text-slate-900">
              <Lock className="w-3.5 h-3.5 text-blue-600" />
              <span>{t.loginAccessNoticeTitle}</span>
            </div>
            <p className="leading-relaxed text-[11px]">{t.loginAccessNoticeDesc}</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
