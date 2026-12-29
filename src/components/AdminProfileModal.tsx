"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Save, ShieldCheck, UserCog, X } from "lucide-react";
import { i18n } from "@/lib/i18n";
import { isValidEmail } from "@/lib/privacy";
import type { AuthAccount, AuthUser, Language } from "@/types/booking";

interface AdminProfileModalProps {
  lang: Language;
  isOpen: boolean;
  currentUser: AuthUser;
  accounts: AuthAccount[];
  onClose: () => void;
  onSaveProfile: (updated: {
    name: string;
    identifier: string;
    email: string;
    unit: string;
    newPassword?: string;
  }) => void;
}

export function AdminProfileModal({
  lang,
  isOpen,
  currentUser,
  accounts,
  onClose,
  onSaveProfile,
}: AdminProfileModalProps) {
  const t = i18n[lang];

  const [name, setName] = useState(currentUser.name);
  const [identifier, setIdentifier] = useState(currentUser.identifier);
  const [email, setEmail] = useState(currentUser.email);
  const [unit, setUnit] = useState(currentUser.unit[lang]);
  const [newPassword, setNewPassword] = useState("");
  const [feedback, setFeedback] = useState<{ type: "error" | "success"; msg: string } | null>(
    null
  );

  useEffect(() => {
    if (!isOpen) return;
    setName(currentUser.name);
    setIdentifier(currentUser.identifier);
    setEmail(currentUser.email);
    setUnit(currentUser.unit[lang]);
    setNewPassword("");
    setFeedback(null);
  }, [isOpen, currentUser, lang]);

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
    const cleanPw = newPassword.trim();

    if (!cleanName || !cleanId || !cleanEmail || !cleanUnit) {
      setFeedback({ type: "error", msg: t.profErrMissing });
      return;
    }

    if (!isValidEmail(cleanEmail)) {
      setFeedback({ type: "error", msg: t.profErrEmail });
      return;
    }

    const duplicate = accounts.some(
      (a) =>
        a.id !== currentUser.id &&
        (a.identifier.toLowerCase() === cleanId.toLowerCase() ||
          a.email.toLowerCase() === cleanEmail)
    );
    if (duplicate) {
      setFeedback({ type: "error", msg: t.profErrDuplicate });
      return;
    }

    if (cleanPw && cleanPw.length < 6) {
      setFeedback({ type: "error", msg: t.profErrPassword });
      return;
    }

    onSaveProfile({
      name: cleanName,
      identifier: cleanId,
      email: cleanEmail,
      unit: cleanUnit,
      newPassword: cleanPw || undefined,
    });
    setNewPassword("");
    setFeedback({ type: "success", msg: t.profSuccessSaved });
  }

  return (
    <div
      id="admin-profile-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prof-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-[fadeIn_0.15s_ease-out]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 border-b-4 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <UserCog className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 id="prof-modal-title" className="text-base sm:text-lg font-bold">
                {t.profModalTitle}
              </h3>
              <p className="text-xs text-slate-300">{t.profModalSubtitle}</p>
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              {currentUser.name} ({currentUser.identifier})
            </span>
          </div>

          {feedback && (
            <div
              id="prof-feedback-alert"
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
              htmlFor="prof-name"
              className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
            >
              {t.profNameLabel}
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="prof-id"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.profIdLabel}
              </label>
              <input
                id="prof-id"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
              />
            </div>
            <div>
              <label
                htmlFor="prof-unit"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.profUnitLabel}
              </label>
              <input
                id="prof-unit"
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="prof-email"
              className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
            >
              {t.profEmailLabel}
            </label>
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="prof-password"
              className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
            >
              {t.profNewPasswordLabel}
            </label>
            <input
              id="prof-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={t.profNewPasswordPlaceholder}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              {t.accClose}
            </button>
            <button
              id="prof-save-btn"
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-colors cursor-pointer shadow-sm"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{t.profSaveBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
