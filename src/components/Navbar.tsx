"use client";

import { useEffect, useRef, useState } from "react";
import {
  Building2,
  ChevronDown,
  GraduationCap,
  LogOut,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
} from "lucide-react";
import { i18n } from "@/lib/i18n";
import type { AuthUser, Language } from "@/types/booking";

interface NavbarProps {
  lang: Language;
  currentUser: AuthUser | null;
  onChangeLang: (lang: Language) => void;
  onOpenRooms?: () => void;
  onOpenAccounts?: () => void;
  onOpenProfile?: () => void;
  onLogout: () => void;
}

export function Navbar({
  lang,
  currentUser,
  onChangeLang,
  onOpenRooms,
  onOpenAccounts,
  onOpenProfile,
  onLogout,
}: NavbarProps) {
  const t = i18n[lang];
  const isId = lang === "id";
  const isAdmin = currentUser?.role === "admin";
  const [settingsOpen, setSettingsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!settingsOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSettingsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [settingsOpen]);

  function openAction(fn?: () => void) {
    setSettingsOpen(false);
    fn?.();
  }

  return (
    <header className="sticky top-0 z-30 bg-slate-900 text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3 py-3">
          {/* Brand */}
          <div className="flex items-center gap-3 min-w-0 shrink">
            <div
              className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center shadow-inner border border-blue-400/40 shrink-0"
              aria-hidden="true"
            >
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight text-white">
                  {t.appTitle}
                </h1>
                <span className="hidden lg:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold bg-blue-500/20 text-blue-200 border border-blue-400/30 shrink-0">
                  Next.js MVP
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-300 truncate">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          {/* Right Single-Row Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Compact User Pill */}
            {currentUser && (
              <div
                id="active-user-badge"
                className={`hidden md:flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${
                  isAdmin
                    ? "bg-amber-500/15 border-amber-400/40 text-amber-200"
                    : "bg-blue-500/15 border-blue-400/40 text-blue-100"
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                ) : (
                  <GraduationCap className="w-3.5 h-3.5 text-blue-300 shrink-0" />
                )}
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold uppercase shrink-0 ${
                    isAdmin
                      ? "bg-amber-500 text-slate-950"
                      : "bg-blue-600 text-white"
                  }`}
                >
                  {isAdmin ? t.loggedInAsAdmin : t.loggedInAsStudent}
                </span>
                <span className="hidden xl:inline max-w-[190px] truncate text-slate-100">
                  {currentUser.name}
                </span>
                <span className="font-mono text-[11px] opacity-80 shrink-0">
                  ({currentUser.identifier})
                </span>
              </div>
            )}

            {/* Admin Settings Dropdown */}
            {currentUser && isAdmin && (onOpenProfile || onOpenRooms || onOpenAccounts) && (
              <div className="relative" ref={menuRef}>
                <button
                  id="admin-settings-btn"
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={settingsOpen}
                  onClick={() => setSettingsOpen((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-400/40 transition-colors cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{t.settingsBtn}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${
                      settingsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {settingsOpen && (
                  <div
                    id="admin-settings-menu"
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-xl bg-white border border-slate-200 shadow-xl py-1.5 z-50 text-slate-800 animate-[fadeIn_0.15s_ease-out]"
                  >
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {currentUser.name}
                      </p>
                      <p className="text-[11px] font-mono text-slate-500 truncate">
                        {currentUser.identifier} • {currentUser.email}
                      </p>
                    </div>

                    {onOpenProfile && (
                      <button
                        id="admin-profile-btn"
                        type="button"
                        role="menuitem"
                        onClick={() => openAction(onOpenProfile)}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-100 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <UserCog className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{t.profileBtn}</span>
                      </button>
                    )}

                    {onOpenRooms && (
                      <button
                        id="manage-rooms-btn"
                        type="button"
                        role="menuitem"
                        onClick={() => openAction(onOpenRooms)}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-100 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                        <span>{t.manageRoomsBtn}</span>
                      </button>
                    )}

                    {onOpenAccounts && (
                      <button
                        id="manage-accounts-btn"
                        type="button"
                        role="menuitem"
                        onClick={() => openAction(onOpenAccounts)}
                        className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-100 flex items-center gap-2.5 transition-colors cursor-pointer"
                      >
                        <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{t.manageAccountsBtn}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Bilingual Switcher */}
            <div
              className="flex items-center bg-slate-800 p-1 rounded-lg border border-slate-700"
              role="group"
              aria-label="Language Switcher"
            >
              <button
                type="button"
                aria-pressed={isId}
                onClick={() => onChangeLang("id")}
                className={`px-2 py-1 rounded-md text-xs font-bold tracking-wide transition-all cursor-pointer ${
                  isId
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                ID
              </button>
              <span className="text-slate-600 text-xs select-none px-0.5">|</span>
              <button
                type="button"
                aria-pressed={!isId}
                onClick={() => onChangeLang("en")}
                className={`px-2 py-1 rounded-md text-xs font-bold tracking-wide transition-all cursor-pointer ${
                  !isId
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                EN
              </button>
            </div>

            {currentUser && (
              <button
                id="logout-btn"
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition-colors cursor-pointer shadow-sm"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.logoutBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
