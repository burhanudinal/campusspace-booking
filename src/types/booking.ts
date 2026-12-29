export type Language = "id" | "en";
export type UserRole = "student" | "admin";
export type RoomFilter = "all" | "available" | "booked";
export type BookingTab = "active" | "all";
export type BookingStatus = "approved" | "pending" | "rejected" | "cancelled";

export interface LocalizedText {
  id: string;
  en: string;
}

export interface AuthAccount {
  id: string;
  role: UserRole;
  name: string;
  identifier: string;
  email: string;
  password: string;
  unit: LocalizedText;
}

export type AuthUser = Omit<AuthAccount, "password">;

export interface Room {
  id: string;
  name: LocalizedText;
  building: LocalizedText;
  capacity: number;
  type: "lab" | "classroom" | "hall";
  facilities: {
    id: string[];
    en: string[];
  };
}

export interface Booking {
  id: string;
  roomId: string;
  borrowerName: string;
  nim: string;
  email: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string | LocalizedText;
  status: BookingStatus;
}

export interface BookingFormValues {
  name: string;
  nim: string;
  email: string;
  roomId: string;
  date: string;
  startTime: string;
  endTime: string;
  purpose: string;
  consent: boolean;
}

export type AlertState =
  | { type: "conflict"; roomId: string; date: string; startTime: string; endTime: string; conflict: Booking }
  | { type: "error"; key: "consent" | "missing" | "invalidEmail" | "invalidTime" }
  | { type: "success"; key: "successStudent" | "successAdmin" | "approved"; roomId: string; date?: string; startTime?: string; endTime?: string }
  | { type: "info"; key: "cancelled" | "rejected" | "reset"; roomId?: string; date?: string; startTime?: string; endTime?: string }
  | null;

export type QATestStatus = "idle" | "pass" | "fail";

export interface QAResults {
  tc1: {
    status: QATestStatus;
    meta?: { roomId: string; slot: string; capturedMsg: string };
  };
  tc2: {
    status: QATestStatus;
    meta?: { maskedNim: string; maskedEmail: string };
  };
  tc3: {
    status: QATestStatus;
    meta?: { roomId: string; slot: string };
  };
  tc4: {
    status: QATestStatus;
    meta?: { blockedCrossLogin: boolean; studentId: string; adminId: string };
  };
}
