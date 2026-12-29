import type { Booking, BookingStatus } from "@/types/booking";

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseISO: string, days: number): string {
  const [y, m, d] = baseISO.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + days);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

export function timeToMinutes(hhmm: string): number {
  if (!hhmm || !hhmm.includes(":")) return -1;
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function isSlotBlockingStatus(status: BookingStatus): boolean {
  return status === "approved" || status === "pending";
}

export function findConflict(
  bookings: Booking[],
  roomId: string,
  date: string,
  startTime: string,
  endTime: string
): Booking | null {
  const reqStart = timeToMinutes(startTime);
  const reqEnd = timeToMinutes(endTime);
  if (reqStart < 0 || reqEnd < 0 || reqStart >= reqEnd) return null;

  return (
    bookings.find((b) => {
      if (b.roomId !== roomId || b.date !== date) return false;
      if (!isSlotBlockingStatus(b.status)) return false;
      const bStart = timeToMinutes(b.startTime);
      const bEnd = timeToMinutes(b.endTime);
      return reqStart < bEnd && reqEnd > bStart;
    }) ?? null
  );
}

