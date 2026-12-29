"use client";

import { Lock, ShieldCheck } from "lucide-react";
import { getPurposeText, i18n } from "@/lib/i18n";
import { maskEmail, maskStudentId } from "@/lib/privacy";
import { isSlotBlockingStatus } from "@/lib/schedule";
import type { Booking, BookingTab, Language, Room, UserRole } from "@/types/booking";

interface BookingsTableProps {
  lang: Language;
  role: UserRole;
  bookings: Booking[];
  rooms: Room[];
  bookingTab: BookingTab;
  onChangeTab: (tab: BookingTab) => void;
  onCancel: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
}

export function BookingsTable({
  lang,
  role,
  bookings,
  rooms,
  bookingTab,
  onChangeTab,
  onCancel,
  onApprove,
  onReject,
}: BookingsTableProps) {
  const t = i18n[lang];
  const isMasked = role === "student";
  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  const list =
    bookingTab === "active"
      ? bookings.filter((b) => isSlotBlockingStatus(b.status))
      : bookings;

  const getRoomName = (roomId: string) =>
    rooms.find((r) => r.id === roomId)?.name[lang] ?? roomId;

  const statusConfig = {
    approved: {
      label: t.statusApproved,
      cls: "bg-emerald-100 text-emerald-800 border-emerald-300",
    },
    pending: {
      label: t.statusPending,
      cls: "bg-amber-100 text-amber-800 border-amber-300",
    },
    rejected: {
      label: t.statusRejected,
      cls: "bg-rose-100 text-rose-800 border-rose-300",
    },
    cancelled: {
      label: t.statusCancelled,
      cls: "bg-slate-100 text-slate-600 border-slate-300",
    },
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-base sm:text-lg font-bold text-slate-900">{t.bookingsHeading}</h2>
            {role === "admin" && pendingCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {t.adminPendingQueueBadge(pendingCount)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-0.5">{t.bookingsSubheading}</p>
        </div>
        <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => onChangeTab("active")}
            className={`px-3 py-1 rounded-md text-xs transition-all cursor-pointer ${
              bookingTab === "active"
                ? "font-bold bg-slate-900 text-white shadow-sm"
                : "font-semibold text-slate-700 hover:text-slate-900"
            }`}
          >
            {t.tabActive}
          </button>
          <button
            type="button"
            onClick={() => onChangeTab("all")}
            className={`px-3 py-1 rounded-md text-xs transition-all cursor-pointer ${
              bookingTab === "all"
                ? "font-bold bg-slate-900 text-white shadow-sm"
                : "font-semibold text-slate-700 hover:text-slate-900"
            }`}
          >
            {t.tabAll}
          </button>
        </div>
      </div>

      {/* Privacy Notice Bar */}
      <div
        className={`px-5 py-2.5 border-b text-xs flex items-center gap-2 font-medium ${
          isMasked
            ? "border-emerald-200 bg-emerald-50/80 text-emerald-900"
            : "border-amber-200 bg-amber-50/80 text-amber-950"
        }`}
      >
        {isMasked ? (
          <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
        ) : (
          <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0" />
        )}
        <span>{isMasked ? t.tablePrivacyStudent : t.tablePrivacyAdmin}</span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
              <th className="py-3 px-4">{t.thRoom}</th>
              <th className="py-3 px-4">{t.thBorrower}</th>
              <th className="py-3 px-4">{t.thPurpose}</th>
              <th className="py-3 px-4">{t.thStatus}</th>
              <th className="py-3 px-4 text-right">{t.thAction}</th>
            </tr>
          </thead>
          <tbody id="bookings-tbody" className="divide-y divide-slate-200 text-sm">
            {list.map((b) => {
              const displayNim = isMasked ? maskStudentId(b.nim) : b.nim;
              const displayEmail = isMasked ? maskEmail(b.email) : b.email;
              const badge = statusConfig[b.status];

              return (
                <tr key={b.id} className="hover:bg-slate-50/90 transition-colors align-top">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-slate-900 text-xs sm:text-sm">
                      {getRoomName(b.roomId)}
                    </div>
                    <div className="text-xs text-slate-600 font-mono mt-0.5">
                      {b.date} • {b.startTime}–{b.endTime}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">{b.id}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900 text-xs sm:text-sm">
                      {b.borrowerName}
                    </div>
                    <div className="text-xs font-mono text-slate-700 mt-0.5" data-masked={isMasked}>
                      {displayNim}
                    </div>
                    <div className="text-xs text-slate-500 break-all" data-masked={isMasked}>
                      {displayEmail}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-700 max-w-[180px]">
                    {getPurposeText(b, lang)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right whitespace-nowrap">
                    {role === "admin" && b.status === "pending" ? (
                      <div className="inline-flex items-center gap-1.5 justify-end">
                        <button
                          type="button"
                          onClick={() => onApprove(b.id)}
                          className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                        >
                          {t.btnApprove}
                        </button>
                        <button
                          type="button"
                          onClick={() => onReject(b.id)}
                          className="px-2.5 py-1 rounded-md text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer"
                        >
                          {t.btnReject}
                        </button>
                      </div>
                    ) : isSlotBlockingStatus(b.status) ? (
                      <div className="inline-flex items-center gap-2 justify-end">
                        {role === "student" && b.status === "pending" && (
                          <span className="text-[11px] font-medium text-amber-700 hidden sm:inline">
                            {t.studentPendingHint}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => onCancel(b.id)}
                          className="px-2.5 py-1 rounded-md text-xs font-bold bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 transition-colors cursor-pointer"
                        >
                          {t.btnCancel}
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {list.length === 0 && (
        <div className="p-8 text-center text-sm text-slate-500">{t.noBookings}</div>
      )}
    </section>
  );
}

