"use client";

import { Clock, Search, Users } from "lucide-react";
import { i18n } from "@/lib/i18n";
import { findConflict, isSlotBlockingStatus, timeToMinutes } from "@/lib/schedule";
import type { Booking, Language, Room, RoomFilter } from "@/types/booking";

interface RoomCatalogProps {
  lang: Language;
  rooms: Room[];
  bookings: Booking[];
  selectedRoomId: string;
  checkedDate: string;
  checkedStart: string;
  checkedEnd: string;
  searchQuery: string;
  roomFilter: RoomFilter;
  onSearchChange: (q: string) => void;
  onFilterChange: (f: RoomFilter) => void;
  onSelectRoom: (roomId: string) => void;
}

export function RoomCatalog({
  lang,
  rooms,
  bookings,
  selectedRoomId,
  checkedDate,
  checkedStart,
  checkedEnd,
  searchQuery,
  roomFilter,
  onSearchChange,
  onFilterChange,
  onSelectRoom,
}: RoomCatalogProps) {
  const t = i18n[lang];
  const query = searchQuery.trim().toLowerCase();

  const filteredRooms = rooms.filter((room) => {
    const conflict = findConflict(bookings, room.id, checkedDate, checkedStart, checkedEnd);
    const isBooked = Boolean(conflict);

    if (roomFilter === "available" && isBooked) return false;
    if (roomFilter === "booked" && !isBooked) return false;
    if (!query) return true;

    const searchable = [room.name[lang], room.building[lang], ...room.facilities[lang]]
      .join(" ")
      .toLowerCase();
    return searchable.includes(query);
  });

  const filters: { key: RoomFilter; label: string }[] = [
    { key: "all", label: t.filterAll },
    { key: "available", label: t.filterAvailable },
    { key: "booked", label: t.filterBooked },
  ];

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900">{t.catalogHeading}</h2>
          <p className="text-xs text-slate-600 mt-0.5">{t.catalogSubheading}</p>
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold">
          <Clock className="w-3.5 h-3.5 text-blue-300" />
          <span>
            {t.slotIndicatorPrefix} {checkedDate} ({checkedStart}–{checkedEnd})
          </span>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="px-5 py-3 border-b border-slate-100 bg-white flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label={t.searchPlaceholder}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white text-slate-900"
          />
        </div>
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-lg border border-slate-200">
          {filters.map((f) => {
            const active = roomFilter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => onFilterChange(f.key)}
                className={`px-2.5 py-1 rounded-md text-xs transition-all cursor-pointer ${
                  active
                    ? "font-bold bg-slate-900 text-white shadow-sm"
                    : "font-semibold text-slate-600 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredRooms.length === 0 ? (
          <div className="col-span-full py-8 text-center text-sm text-slate-500">
            {t.noRoomsMatch}
          </div>
        ) : (
          filteredRooms.map((room) => {
            const conflict = findConflict(bookings, room.id, checkedDate, checkedStart, checkedEnd);
            const isBooked = Boolean(conflict);
            const isSelected = room.id === selectedRoomId;

            const dayBookings = bookings
              .filter(
                (b) =>
                  b.roomId === room.id &&
                  b.date === checkedDate &&
                  isSlotBlockingStatus(b.status)
              )
              .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

            return (
              <article
                key={room.id}
                className={`rounded-xl border bg-white p-4 flex flex-col justify-between gap-3.5 transition-all shadow-sm ${
                  isSelected
                    ? "border-blue-600 ring-2 ring-blue-600/20"
                    : isBooked
                    ? "border-rose-200 hover:border-rose-300"
                    : "border-slate-200 hover:border-emerald-400"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 leading-snug">
                        {room.name[lang]}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{room.building[lang]}</p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border shrink-0 ${
                        isBooked
                          ? "bg-rose-100 text-rose-800 border-rose-300"
                          : "bg-emerald-100 text-emerald-800 border-emerald-300"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isBooked ? "bg-rose-600" : "bg-emerald-600"
                        }`}
                      />
                      {isBooked ? t.statusBooked : t.statusAvailable}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>
                      {room.capacity} {t.capacityUnit}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {room.facilities[lang].map((f) => (
                      <span
                        key={f}
                        className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <p className="text-[11px] font-semibold text-slate-500 mb-1">
                      {t.bookedSlotsLabel}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {dayBookings.length > 0 ? (
                        dayBookings.map((b) => (
                          <span
                            key={b.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-rose-50 text-rose-800 border border-rose-200"
                          >
                            {b.startTime}–{b.endTime}
                          </span>
                        ))
                      ) : (
                        <span className="text-[11px] text-emerald-700 font-medium">
                          {t.noBookedSlots}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectRoom(room.id)}
                  className={`w-full py-2 px-3 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-blue-700 text-white"
                      : "bg-slate-900 hover:bg-blue-900 text-white"
                  }`}
                >
                  {isSelected ? t.selectedRoomBtn : t.selectRoomBtn}
                </button>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

