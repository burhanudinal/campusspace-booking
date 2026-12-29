"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Pencil,
  Plus,
  Save,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { i18n } from "@/lib/i18n";
import { isSlotBlockingStatus } from "@/lib/schedule";
import type { Booking, Language, Room } from "@/types/booking";

interface RoomManagerModalProps {
  lang: Language;
  isOpen: boolean;
  rooms: Room[];
  bookings: Booking[];
  onClose: () => void;
  onAddRoom: (room: Room) => void;
  onUpdateRoom: (room: Room) => void;
  onDeleteRoom: (roomId: string) => void;
}

export function RoomManagerModal({
  lang,
  isOpen,
  rooms,
  bookings,
  onClose,
  onAddRoom,
  onUpdateRoom,
  onDeleteRoom,
}: RoomManagerModalProps) {
  const t = i18n[lang];

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [building, setBuilding] = useState("");
  const [roomType, setRoomType] = useState<Room["type"]>("lab");
  const [capacity, setCapacity] = useState("");
  const [facilitiesText, setFacilitiesText] = useState("");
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

  function resetForm() {
    setEditingId(null);
    setName("");
    setBuilding("");
    setRoomType("lab");
    setCapacity("");
    setFacilitiesText("");
  }

  function startEdit(room: Room) {
    setEditingId(room.id);
    setName(room.name[lang]);
    setBuilding(room.building[lang]);
    setRoomType(room.type);
    setCapacity(String(room.capacity));
    setFacilitiesText(room.facilities[lang].join(", "));
    setFeedback(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanBuilding = building.trim();
    const parsedCap = Number.parseInt(capacity, 10);
    const facilities = facilitiesText
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (!cleanName || !cleanBuilding || !capacity.trim() || facilities.length === 0) {
      setFeedback({ type: "error", msg: t.roomErrMissing });
      return;
    }

    if (Number.isNaN(parsedCap) || parsedCap < 1) {
      setFeedback({ type: "error", msg: t.roomErrCapacity });
      return;
    }

    if (editingId) {
      const existing = rooms.find((r) => r.id === editingId);
      const updatedRoom: Room = {
        id: editingId,
        name: { id: cleanName, en: cleanName },
        building: { id: cleanBuilding, en: cleanBuilding },
        type: roomType,
        capacity: parsedCap,
        facilities: {
          id: facilities,
          en: existing && lang === "id" ? facilities : facilities,
        },
      };
      onUpdateRoom(updatedRoom);
      setFeedback({ type: "success", msg: t.roomSuccessUpdated(cleanName) });
      resetForm();
      return;
    }

    const newRoom: Room = {
      id: `room-${Date.now()}`,
      name: { id: cleanName, en: cleanName },
      building: { id: cleanBuilding, en: cleanBuilding },
      type: roomType,
      capacity: parsedCap,
      facilities: { id: facilities, en: facilities },
    };
    onAddRoom(newRoom);
    setFeedback({ type: "success", msg: t.roomSuccessAdded(cleanName) });
    resetForm();
  }

  function handleDelete(room: Room) {
    const activeCount = bookings.filter(
      (b) => b.roomId === room.id && isSlotBlockingStatus(b.status)
    ).length;

    if (activeCount > 0) {
      setFeedback({
        type: "error",
        msg: t.roomErrHasActiveBookings(room.name[lang], activeCount),
      });
      return;
    }

    onDeleteRoom(room.id);
    if (editingId === room.id) resetForm();
    setFeedback({ type: "success", msg: t.roomSuccessDeleted(room.name[lang]) });
  }

  function getTypeLabel(type: Room["type"]) {
    if (type === "lab") return t.roomTypeLab;
    if (type === "classroom") return t.roomTypeClassroom;
    return t.roomTypeHall;
  }

  return (
    <div
      id="room-manager-modal"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="room-modal-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-5xl w-full overflow-hidden animate-[fadeIn_0.15s_ease-out]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-4 border-b-4 border-amber-500">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 id="room-modal-title" className="text-base sm:text-lg font-bold">
                {t.roomModalTitle}
              </h3>
              <p className="text-xs text-slate-300">{t.roomModalSubtitle}</p>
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
          {/* Form Create / Update */}
          <form onSubmit={handleSubmit} className="lg:col-span-5 space-y-3.5" noValidate>
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              {editingId ? (
                <Pencil className="w-4 h-4 text-amber-600" />
              ) : (
                <Plus className="w-4 h-4 text-blue-700" />
              )}
              <h4>{editingId ? t.roomFormEditTitle : t.roomFormAddTitle}</h4>
            </div>

            {feedback && (
              <div
                id="room-feedback-alert"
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
                htmlFor="rm-name"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.roomNameLabel}
              </label>
              <input
                id="rm-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.roomNamePlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="rm-building"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.roomBuildingLabel}
              </label>
              <input
                id="rm-building"
                type="text"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder={t.roomBuildingPlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="rm-type"
                  className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                >
                  {t.roomTypeLabel}
                </label>
                <select
                  id="rm-type"
                  value={roomType}
                  onChange={(e) => setRoomType(e.target.value as Room["type"])}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
                >
                  <option value="lab">{t.roomTypeLab}</option>
                  <option value="classroom">{t.roomTypeClassroom}</option>
                  <option value="hall">{t.roomTypeHall}</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="rm-capacity"
                  className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
                >
                  {t.roomCapacityLabel}
                </label>
                <input
                  id="rm-capacity"
                  type="number"
                  min={1}
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  placeholder={t.roomCapacityPlaceholder}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="rm-facilities"
                className="block text-[11px] font-bold uppercase tracking-wide text-slate-700 mb-1"
              >
                {t.roomFacilitiesLabel}
              </label>
              <textarea
                id="rm-facilities"
                rows={2}
                value={facilitiesText}
                onChange={(e) => setFacilitiesText(e.target.value)}
                placeholder={t.roomFacilitiesPlaceholder}
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white text-slate-900 resize-none"
              />
            </div>

            <div className="flex gap-2">
              <button
                id="rm-submit-btn"
                type="submit"
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm ${
                  editingId
                    ? "bg-amber-500 hover:bg-amber-600 text-slate-950"
                    : "bg-slate-900 hover:bg-blue-900 text-white"
                }`}
              >
                {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingId ? t.roomUpdateSubmit : t.roomAddSubmit}</span>
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setFeedback(null);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  {t.roomCancelEdit}
                </button>
              )}
            </div>
          </form>

          {/* Rooms List */}
          <div className="lg:col-span-7 space-y-3">
            <h4 className="text-sm font-bold text-slate-900">
              {t.roomListTitle} ({rooms.length})
            </h4>

            <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200">
              {rooms.map((room) => {
                const activeCount = bookings.filter(
                  (b) => b.roomId === room.id && isSlotBlockingStatus(b.status)
                ).length;
                const isEditing = editingId === room.id;

                return (
                  <div
                    key={room.id}
                    className={`p-3.5 flex flex-wrap items-start justify-between gap-3 transition-colors ${
                      isEditing ? "bg-amber-50/70" : "bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="space-y-1.5 flex-1 min-w-[200px]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900">
                          {room.name[lang]}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
                          {getTypeLabel(room.type)}
                        </span>
                        {activeCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                            {t.roomActiveBookingsCount(activeCount)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 flex items-center gap-2 flex-wrap">
                        <span>{room.building[lang]}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          <Users className="w-3 h-3 text-slate-400" />
                          {room.capacity} {t.capacityUnit}
                        </span>
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {room.facilities[lang].map((f) => (
                          <span
                            key={f}
                            className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="inline-flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(room)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>{t.roomEditBtn}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(room)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-white hover:bg-rose-50 border border-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>{t.roomDeleteBtn}</span>
                      </button>
                    </div>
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
