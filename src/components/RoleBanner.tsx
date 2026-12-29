"use client";

import { Eye, Lock } from "lucide-react";
import { i18n } from "@/lib/i18n";
import type { Language, UserRole } from "@/types/booking";

interface RoleBannerProps {
  lang: Language;
  role: UserRole;
}

export function RoleBanner({ lang, role }: RoleBannerProps) {
  const t = i18n[lang];
  const isStudent = role === "student";

  return (
    <div
      className={`border-b transition-colors ${
        isStudent
          ? "bg-blue-50 border-blue-200 text-blue-950"
          : "bg-amber-50 border-amber-200 text-amber-950"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
              isStudent ? "bg-blue-600" : "bg-amber-500"
            }`}
          />
          <span>{isStudent ? t.roleBannerStudent : t.roleBannerAdmin}</span>
        </div>

        <div
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-semibold border ${
            isStudent
              ? "bg-emerald-100 text-emerald-900 border-emerald-300"
              : "bg-slate-900 text-amber-300 border-slate-700"
          }`}
        >
          {isStudent ? <Lock className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          <span>{isStudent ? t.privacyPillMasked : t.privacyPillAdmin}</span>
        </div>
      </div>
    </div>
  );
}

