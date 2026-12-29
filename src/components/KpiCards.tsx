"use client";

import { i18n } from "@/lib/i18n";
import type { Language } from "@/types/booking";

interface KpiCardsProps {
  lang: Language;
  totalRooms: number;
  availableCount: number;
  activeBookingsCount: number;
  pendingCount: number;
}

export function KpiCards({
  lang,
  totalRooms,
  availableCount,
  activeBookingsCount,
  pendingCount,
}: KpiCardsProps) {
  const t = i18n[lang];

  return (
    <section aria-label="Status Summary" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {t.kpiTotalRooms}
        </p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">{totalRooms}</p>
      </div>
      <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
          {t.kpiAvailable}
        </p>
        <p className="mt-1 text-2xl font-extrabold text-emerald-700">{availableCount}</p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {t.kpiActiveBookings}
        </p>
        <p className="mt-1 text-2xl font-extrabold text-slate-900">{activeBookingsCount}</p>
      </div>
      <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          {t.kpiPending}
        </p>
        <p className="mt-1 text-2xl font-extrabold text-amber-700">{pendingCount}</p>
      </div>
    </section>
  );
}

