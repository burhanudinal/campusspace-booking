"use client";

import { useEffect } from "react";
import { ClipboardCheck, PlayCircle, ShieldCheck, X } from "lucide-react";
import { i18n } from "@/lib/i18n";
import type { Language, QAResults, Room } from "@/types/booking";

interface QAModalProps {
  lang: Language;
  isOpen: boolean;
  rooms: Room[];
  qaResults: QAResults;
  onOpen: () => void;
  onClose: () => void;
  onRunConflictTest: () => void;
  onRunPrivacyTest: () => void;
  onRunBookingCancelTest: () => void;
  onRunAuthRoleTest: () => void;
  onRunAll: () => void;
}

export function QAModal({
  lang,
  isOpen,
  rooms,
  qaResults,
  onOpen,
  onClose,
  onRunConflictTest,
  onRunPrivacyTest,
  onRunBookingCancelTest,
  onRunAuthRoleTest,
  onRunAll,
}: QAModalProps) {
  const t = i18n[lang];
  const passedCount = Object.values(qaResults).filter((r) => r.status === "pass").length;
  const totalCount = 4;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.name[lang] ?? roomId;

  const cases = [
    {
      id: "tc1" as const,
      title: t.tc1Title,
      desc: t.tc1Desc,
      btnLabel: t.tc1RunBtn,
      onRun: onRunConflictTest,
      logs:
        qaResults.tc1.status !== "idle" && qaResults.tc1.meta
          ? t.tc1PassLog(
              getRoomName(qaResults.tc1.meta.roomId),
              qaResults.tc1.meta.slot,
              qaResults.tc1.meta.capturedMsg
            )
          : [],
    },
    {
      id: "tc2" as const,
      title: t.tc2Title,
      desc: t.tc2Desc,
      btnLabel: t.tc2RunBtn,
      onRun: onRunPrivacyTest,
      logs:
        qaResults.tc2.status !== "idle" && qaResults.tc2.meta
          ? t.tc2PassLog(qaResults.tc2.meta.maskedNim, qaResults.tc2.meta.maskedEmail)
          : [],
    },
    {
      id: "tc3" as const,
      title: t.tc3Title,
      desc: t.tc3Desc,
      btnLabel: t.tc3RunBtn,
      onRun: onRunBookingCancelTest,
      logs:
        qaResults.tc3.status !== "idle" && qaResults.tc3.meta
          ? t.tc3PassLog(getRoomName(qaResults.tc3.meta.roomId), qaResults.tc3.meta.slot)
          : [],
    },
    {
      id: "tc4" as const,
      title: t.tc4Title,
      desc: t.tc4Desc,
      btnLabel: t.tc4RunBtn,
      onRun: onRunAuthRoleTest,
      logs:
        qaResults.tc4.status !== "idle" && qaResults.tc4.meta
          ? t.tc4PassLog(qaResults.tc4.meta.studentId, qaResults.tc4.meta.adminId)
          : [],
    },
  ];

  return (
    <>
      {/* Floating QA Button */}
      <button
        id="qa-floating-btn"
        type="button"
        onClick={onOpen}
        className="qa-pulse fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-slate-900 hover:bg-blue-900 text-white text-xs sm:text-sm font-bold shadow-xl border border-slate-700 transition-transform hover:scale-105 cursor-pointer"
      >
        <ClipboardCheck className="w-4 h-4 text-emerald-400" />
        <span>{t.qaButtonLabel}</span>
        <span
          id="qa-floating-badge"
          className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
            passedCount === totalCount
              ? "bg-emerald-500 text-slate-950"
              : "bg-slate-800 text-slate-200 border border-slate-600"
          }`}
        >
          {passedCount > 0 ? `${passedCount}/${totalCount} PASS` : `0/${totalCount}`}
        </span>
      </button>

      {/* Modal */}
      {isOpen && (
        <div
          id="qa-modal"
          className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qa-modal-title"
        >
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-2xl w-full overflow-hidden animate-[fadeIn_0.15s_ease-out]">
            {/* Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 id="qa-modal-title" className="text-base sm:text-lg font-bold">
                    {t.qaModalTitle}
                  </h3>
                  <p className="text-xs text-slate-300">{t.qaModalSubtitle}</p>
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

            {/* Toolbar */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div id="qa-summary-text" className="text-xs font-semibold text-slate-700">
                {t.qaSummary(passedCount, totalCount)}
              </div>
              <button
                id="qa-run-all-btn"
                type="button"
                onClick={onRunAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>{t.qaRunAll}</span>
              </button>
            </div>

            {/* Cases */}
            <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
              {cases.map((c) => {
                const res = qaResults[c.id];
                const badge =
                  res.status === "pass"
                    ? { label: t.qaStatusPass, cls: "bg-emerald-100 text-emerald-800 border-emerald-300" }
                    : res.status === "fail"
                    ? { label: t.qaStatusFail, cls: "bg-rose-100 text-rose-800 border-rose-300" }
                    : { label: t.qaStatusIdle, cls: "bg-slate-100 text-slate-600 border-slate-300" };

                const cardBorder =
                  res.status === "pass"
                    ? "border-emerald-300 bg-emerald-50/30"
                    : res.status === "fail"
                    ? "border-rose-300 bg-rose-50/30"
                    : "border-slate-200 bg-white";

                return (
                  <div key={c.id} className={`rounded-xl border p-4 transition-all ${cardBorder}`}>
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex-1 min-w-[220px]">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-bold text-slate-900">{c.title}</h4>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold border ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">{c.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={c.onRun}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-blue-900 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
                      >
                        {c.btnLabel}
                      </button>
                    </div>

                    {c.logs.length > 0 && (
                      <ul className="mt-3 pt-3 border-t border-slate-200 space-y-1 text-xs font-mono text-slate-700 bg-white/80 rounded-lg p-3 border">
                        {c.logs.map((line) => (
                          <li key={line}>{line}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
              <p className="text-[11px] text-slate-500">{t.qaTip}</p>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                {t.qaClose}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

