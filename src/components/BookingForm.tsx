"use client";

import type { FormEvent, RefObject } from "react";
import { AlertTriangle, Calendar, CheckCircle2, Info, Lock, X } from "lucide-react";
import { getPurposeText, i18n } from "@/lib/i18n";
import { findConflict, timeToMinutes } from "@/lib/schedule";
import type { AlertState, Booking, BookingFormValues, Language, Room } from "@/types/booking";

interface BookingFormProps {
  lang: Language;
  rooms: Room[];
  bookings: Booking[];
  form: BookingFormValues;
  alert: AlertState;
  nameInputRef: RefObject<HTMLInputElement | null>;
  onChangeField: <K extends keyof BookingFormValues>(field: K, value: BookingFormValues[K]) => void;
  onSubmit: (e: FormEvent) => void;
  onDismissAlert: () => void;
}

export function resolveAlertContent(
  alert: AlertState,
  lang: Language,
  rooms: Room[]
): { style: string; iconType: "error" | "success" | "info"; title: string; msg: string } | null {
  if (!alert) return null;
  const t = i18n[lang];
  const getRoomName = (roomId?: string) =>
    rooms.find((r) => r.id === roomId)?.name[lang] ?? roomId ?? "";

  if (alert.type === "conflict") {
    return {
      style: "bg-rose-50 border-rose-400 text-rose-950",
      iconType: "error",
      title: t.alertConflictTitle,
      msg: t.alertConflictMsg(
        getRoomName(alert.roomId),
        alert.date,
        alert.startTime,
        alert.endTime,
        alert.conflict
      ),
    };
  }

  if (alert.type === "error") {
    const map = {
      consent: [t.alertConsentTitle, t.alertConsentMsg],
      missing: [t.alertMissingFieldsTitle, t.alertMissingFieldsMsg],
      invalidEmail: [t.alertInvalidEmailTitle, t.alertInvalidEmailMsg],
      invalidTime: [t.alertInvalidTimeTitle, t.alertInvalidTimeMsg],
    };
    const [title, msg] = map[alert.key];
    return {
      style: "bg-rose-50 border-rose-400 text-rose-950",
      iconType: "error",
      title,
      msg,
    };
  }

  if (alert.type === "success") {
    if (alert.key === "successStudent") {
      return {
        style: "bg-emerald-50 border-emerald-400 text-emerald-950",
        iconType: "success",
        title: t.alertSuccessTitle,
        msg: t.alertSuccessMsgStudent(
          getRoomName(alert.roomId),
          alert.date ?? "",
          alert.startTime ?? "",
          alert.endTime ?? ""
        ),
      };
    }
    if (alert.key === "successAdmin") {
      return {
        style: "bg-emerald-50 border-emerald-400 text-emerald-950",
        iconType: "success",
        title: t.alertSuccessTitle,
        msg: t.alertSuccessMsgAdmin(
          getRoomName(alert.roomId),
          alert.date ?? "",
          alert.startTime ?? "",
          alert.endTime ?? ""
        ),
      };
    }
    return {
      style: "bg-emerald-50 border-emerald-400 text-emerald-950",
      iconType: "success",
      title: t.alertApprovedTitle,
      msg: t.alertApprovedMsg(getRoomName(alert.roomId)),
    };
  }

  if (alert.type === "info") {
    if (alert.key === "cancelled") {
      return {
        style: "bg-blue-50 border-blue-300 text-blue-950",
        iconType: "info",
        title: t.alertCancelledTitle,
        msg: t.alertCancelledMsg(
          getRoomName(alert.roomId),
          alert.date ?? "",
          alert.startTime ?? "",
          alert.endTime ?? ""
        ),
      };
    }
    if (alert.key === "rejected") {
      return {
        style: "bg-slate-100 border-slate-300 text-slate-900",
        iconType: "info",
        title: t.alertRejectedTitle,
        msg: t.alertRejectedMsg(getRoomName(alert.roomId)),
      };
    }
    return {
      style: "bg-blue-50 border-blue-300 text-blue-950",
      iconType: "info",
      title: t.alertResetTitle,
      msg: t.alertResetMsg,
    };
  }

  return null;
}

export function BookingForm({
  lang,
  rooms,
  bookings,
  form,
  alert,
  nameInputRef,
  onChangeField,
  onSubmit,
  onDismissAlert,
}: BookingFormProps) {
  const t = i18n[lang];
  const alertContent = resolveAlertContent(alert, lang, rooms);

  const hasCompleteSlot = Boolean(form.roomId && form.date && form.startTime && form.endTime);
  const invalidTime =
    Boolean(form.startTime && form.endTime) &&
    timeToMinutes(form.startTime) >= timeToMinutes(form.endTime);

  const liveConflict =
    hasCompleteSlot && !invalidTime
      ? findConflict(bookings, form.roomId, form.date, form.startTime, form.endTime)
      : null;

  return (
    <section
      id="booking-form-card"
      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold">{t.formHeading}</h2>
          <p className="text-xs text-slate-300 mt-0.5">{t.formSubheading}</p>
        </div>
        <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center shrink-0">
          <Calendar className="w-5 h-5 text-blue-400" />
        </div>
      </div>

      <form onSubmit={onSubmit} className="p-5 space-y-4" noValidate>
        {/* Alert Banner */}
        {alertContent && (
          <div
            id="form-alert"
            className={`rounded-xl p-3.5 border text-sm ${alertContent.style}`}
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-start gap-2.5">
              {alertContent.iconType === "success" ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : alertContent.iconType === "info" ? (
                <Info className="w-5 h-5 text-blue-700 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="font-bold text-xs sm:text-sm">{alertContent.title}</p>
                <p className="text-xs mt-1 leading-relaxed">{alertContent.msg}</p>
              </div>
              <button
                type="button"
                onClick={onDismissAlert}
                className="opacity-60 hover:opacity-100 cursor-pointer p-0.5"
                aria-label="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Name */}
        <div>
          <label
            htmlFor="input-name"
            className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
          >
            {t.labelName}
          </label>
          <input
            ref={nameInputRef}
            id="input-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => onChangeField("name", e.target.value)}
            placeholder={t.placeholderName}
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
          />
        </div>

        {/* NIM & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="input-nim"
              className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
            >
              {t.labelNim}
            </label>
            <input
              id="input-nim"
              type="text"
              required
              value={form.nim}
              onChange={(e) => onChangeField("nim", e.target.value)}
              placeholder={t.placeholderNim}
              className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
            />
          </div>
          <div>
            <label
              htmlFor="input-email"
              className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
            >
              {t.labelEmail}
            </label>
            <input
              id="input-email"
              type="email"
              required
              value={form.email}
              onChange={(e) => onChangeField("email", e.target.value)}
              placeholder={t.placeholderEmail}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
            />
          </div>
        </div>

        {/* Room */}
        <div>
          <label
            htmlFor="input-room"
            className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
          >
            {t.labelRoom}
          </label>
          <select
            id="input-room"
            required
            value={form.roomId}
            onChange={(e) => onChangeField("roomId", e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900 font-medium"
          >
            <option value="">{t.placeholderRoom}</option>
            {rooms.map((room) => {
              const conflict = findConflict(
                bookings,
                room.id,
                form.date,
                form.startTime,
                form.endTime
              );
              const statusTag = conflict ? t.statusBooked : t.statusAvailable;
              return (
                <option key={room.id} value={room.id}>
                  {room.name[lang]} ({room.capacity} {t.capacityUnit}) — {statusTag}
                </option>
              );
            })}
          </select>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label
              htmlFor="input-date"
              className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
            >
              {t.labelDate}
            </label>
            <input
              id="input-date"
              type="date"
              required
              value={form.date}
              onChange={(e) => onChangeField("date", e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
            />
          </div>
          <div>
            <label
              htmlFor="input-start"
              className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
            >
              {t.labelStart}
            </label>
            <input
              id="input-start"
              type="time"
              required
              value={form.startTime}
              onChange={(e) => onChangeField("startTime", e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
            />
          </div>
          <div>
            <label
              htmlFor="input-end"
              className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
            >
              {t.labelEnd}
            </label>
            <input
              id="input-end"
              type="time"
              required
              value={form.endTime}
              onChange={(e) => onChangeField("endTime", e.target.value)}
              className="w-full px-3 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
            />
          </div>
        </div>

        {/* Live Slot Preview */}
        {invalidTime ? (
          <div className="rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2 border bg-amber-50 border-amber-300 text-amber-900">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>{t.livePreviewInvalidTime}</span>
          </div>
        ) : !hasCompleteSlot ? (
          <div className="rounded-lg px-3 py-2 text-xs font-medium flex items-center gap-2 border bg-slate-50 border-slate-200 text-slate-600">
            <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
            <span>{t.livePreviewPrompt}</span>
          </div>
        ) : liveConflict ? (
          <div className="rounded-lg px-3 py-2 text-xs font-semibold flex items-start gap-2 border bg-rose-50 border-rose-300 text-rose-900">
            <span className="w-2 h-2 rounded-full bg-rose-600 mt-1 shrink-0" />
            <span>
              {t.livePreviewConflict} {liveConflict.startTime}–{liveConflict.endTime} (
              {getPurposeText(liveConflict, lang)})
            </span>
          </div>
        ) : (
          <div className="rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2 border bg-emerald-50 border-emerald-300 text-emerald-900">
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
            <span>{t.livePreviewAvailable}</span>
          </div>
        )}

        {/* Purpose */}
        <div>
          <label
            htmlFor="input-purpose"
            className="block text-xs font-bold uppercase tracking-wide text-slate-700 mb-1.5"
          >
            {t.labelPurpose}
          </label>
          <textarea
            id="input-purpose"
            rows={2}
            required
            value={form.purpose}
            onChange={(e) => onChangeField("purpose", e.target.value)}
            placeholder={t.placeholderPurpose}
            className="w-full px-3.5 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900 resize-none"
          />
        </div>

        {/* Built-in Privacy Consent Notice */}
        <div className="rounded-xl bg-slate-50 border border-slate-300 p-3.5 space-y-2.5">
          <div className="flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-blue-700 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-900">{t.privacyNoticeTitle}</p>
              <p className="text-[11px] leading-relaxed text-slate-600 mt-0.5">
                {t.privacyNoticeDesc}
              </p>
            </div>
          </div>
          <label
            htmlFor="input-consent"
            className="flex items-start gap-2.5 cursor-pointer pt-1 border-t border-slate-200 select-none"
          >
            <input
              id="input-consent"
              type="checkbox"
              checked={form.consent}
              onChange={(e) => onChangeField("consent", e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-400 text-blue-700 focus:ring-blue-600 cursor-pointer shrink-0"
            />
            <span className="text-xs font-semibold text-slate-800 leading-snug">
              {t.consentLabel}
            </span>
          </label>
        </div>

        {/* Submit */}
        <button
          id="submit-booking-btn"
          type="submit"
          disabled={!form.consent}
          className={`w-full py-3 px-4 rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 ${
            form.consent
              ? "shadow-sm bg-slate-900 hover:bg-blue-900 text-white cursor-pointer"
              : "bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{t.submitBtn}</span>
        </button>
      </form>
    </section>
  );
}

