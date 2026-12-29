"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { i18n } from "@/lib/i18n";
import { isValidEmail } from "@/lib/privacy";
import type { AuthAccount, AuthUser, Language, UserRole } from "@/types/booking";

interface AccountManagerModalProps {
  lang: Language;
  isOpen: boolean;
  currentUser: AuthUser;
  accounts: AuthAccount[];
  onClose: () => void;
  onAddAccount: (account: AuthAccount) => void;
  onDeleteAccount: (id: string) => void;
}

export function AccountManagerModal({
  lang,
  isOpen,
  currentUser,
  accounts,
  onClose,
  onAddAccount,
  onDeleteAccount,
}: AccountManagerModalProps) {
  const t = i18n[lang];

  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [email, setEmail] = useState("");
  const [unit, setUnit] = useState("");
  const [role, setRole] = useState<UserRole>("student");
  const [password, setPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; msg: string } | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanId = identifier.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanUnit = unit.trim();
    const cleanPw = password.trim();

    if (!cleanName || !cleanId || !cleanEmail || !cleanUnit || !cleanPw) {
      setFeedback({ type: "error", msg: t.accErrMissing });
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setFeedback({ type: "error", msg: t.accErrEmail });
      return;
    }

    if (cleanPw.length < 6) {
      setFeedback({ type: "error", msg: t.accErrPassword });
      return;
    }

    const exists = accounts.some(
      (a) =>
        a.identifier.toLowerCase() === cleanId.toLowerCase() ||
        a.email.toLowerCase() === cleanEmail
    );
    if (exists) {
      setFeedback({ type: "error", msg: t.accErrDuplicate });
      return;
    }

    const newAcc: AuthAccount = {
      id: `usr-${Date.now()}`,
      role,
      name: cleanName,
      identifier: cleanId,
      email: cleanEmail,
      password: cleanPw,
      unit: {
        id: cleanUnit,
        en: cleanUnit,
      },
    };

    onAddAccount(newAcc);
    setFeedback({ type: "success", msg: t.accSuccessAdded(cleanName) });
    setName("");
    setIdentifier("");
    setEmail("");
    setUnit("");
    setRole("student");
    setPassword("");
  }

  function handleDelete(acc: AuthAccount) {
    onDeleteAccount(acc.id);
    setFeedback({ type: "success", msg: t.accSuccessDeleted(acc.name) });
  }

  return (
    <div
      id="account-manager-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="acc-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-4xl w-full overflow-hidden animate-[fadeIn_0.15s_ease-out]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 border-b-4 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <Users className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 id="acc-modal-title" className="text-base sm:text-lg font-bold">
                {t.accModalTitle}
              </h3>
              <p className="text-xs text-slate-300">{t.accModalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-h-[72vh] overflow-y-auto">
          {/* Register Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-3.5" noValidate>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <UserPlus className="w-4 h-4 text-blue-700" />
              <h4>{t.accFormTitle}</h4>
            </div>

            {feedback && (
              <div
                id="acc-feedback-alert"
                className={`rounded-lg p-3 border text-xs font-semibold flex items-start gap-2 ${
                  feedback.type === "error"
                    ? "bg-rose-50 border-rose-300 text-rose-900"
                    : "bg-emerald-50 border-emerald-300 text-emerald-900"
                }`}
              >
                {feedback.type === "error" ? (
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <span>{feedback.msg}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="acc-name"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.accNameLabel}
              </label>
              <input
                id="acc-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.accNamePlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="acc-id"
                  className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                >
                  {t.accIdLabel}
                </label>
                <input
                  id="acc-id"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.accIdPlaceholder}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
                />
              </div>
              <div>
                <label
                  htmlFor="acc-role"
                  className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                >
                  {t.accRoleLabel}
                </label>
                <select
                  id="acc-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
                >
                  <option value="student">{t.accRoleStudent}</option>
                  <option value="admin">{t.accRoleAdmin}</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="acc-email"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.accEmailLabel}
              </label>
              <input
                id="acc-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.accEmailPlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="acc-unit"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.accUnitLabel}
              </label>
              <input
                id="acc-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder={t.accUnitPlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="acc-password"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.accPasswordLabel}
              </label>
              <input
                id="acc-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.accPasswordPlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
              />
            </div>

            <button
              id="acc-submit-btn"
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-blue-900 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
            >
              <UserPlus className="w-4 h-4" />
              <span>{t.accSubmitBtn}</span>
            </button>
          </form>

          {/* Registered Accounts List */}
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900">
                {t.accListTitle} ({accounts.length})
              </h4>
            </div>

            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
              {accounts.map((acc) => {
                const isSelf = acc.id === currentUser.id;
                const isAccAdmin = acc.role === "admin";

                return (
                  <div
                    key={acc.id}
                    className="p-3.5 bg-white hover:bg-slate-50 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 min-w-[200px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900">{acc.name}</span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isAccAdmin
                              ? "bg-amber-100 text-amber-900 border-amber-300"
                              : "bg-blue-100 text-blue-900 border-blue-300"
                          }`}
                        >
                          {isAccAdmin ? (
                            <ShieldCheck className="w-3 h-3" />
                          ) : (
                            <GraduationCap className="w-3 h-3" />
                          )}
                          {isAccAdmin ? t.accRoleAdmin : t.accRoleStudent}
                        </span>
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            {t.accCurrentBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-mono text-slate-700">
                        {acc.identifier} • {acc.email}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {acc.unit[lang]} • Password: ••••••••
                      </p>
                    </div>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleDelete(acc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-white hover:bg-rose-50 border border-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{t.accDeleteBtn}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            {t.accClose}
          </button>
        </div>
      </div>
    </div>
  );
}
