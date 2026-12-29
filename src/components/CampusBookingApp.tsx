"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AccountManagerModal } from "@/components/AccountManagerModal";
import { AdminProfileModal } from "@/components/AdminProfileModal";
import { BookingForm, resolveAlertContent } from "@/components/BookingForm";
import { BookingsTable } from "@/components/BookingsTable";
import { KpiCards } from "@/components/KpiCards";
import { LoginView } from "@/components/LoginView";
import { Navbar } from "@/components/Navbar";
import { QAModal } from "@/components/QAModal";
import { RoleBanner } from "@/components/RoleBanner";
import { RoomCatalog } from "@/components/RoomCatalog";
import { RoomManagerModal } from "@/components/RoomManagerModal";
import { DEMO_ACCOUNTS, ROOMS_DATA, createInitialBookings } from "@/data/mockData";
import { authenticateUser } from "@/lib/auth";
import { i18n } from "@/lib/i18n";
import { isValidEmail, maskEmail, maskStudentId } from "@/lib/privacy";
import {
  addDaysISO,
  findConflict,
  getTodayISO,
  isSlotBlockingStatus,
  timeToMinutes,
} from "@/lib/schedule";
import type {
  AlertState,
  AuthAccount,
  AuthUser,
  Booking,
  BookingFormValues,
  BookingTab,
  Language,
  QAResults,
  Room,
  RoomFilter,
} from "@/types/booking";

const INITIAL_QA: QAResults = {
  tc1: { status: "idle" },
  tc2: { status: "idle" },
  tc3: { status: "idle" },
  tc4: { status: "idle" },
};

function createDefaultForm(): BookingFormValues {
  return {
    name: "",
    nim: "",
    email: "",
    roomId: "",
    date: "",
    startTime: "",
    endTime: "",
    purpose: "",
    consent: false,
  };
}

export function CampusBookingApp() {
  const [today] = useState<string>(() => getTodayISO());
  const [lang, setLang] = useState<Language>("id");
  const [rooms, setRooms] = useState<Room[]>(() => [...ROOMS_DATA]);
  const [roomModalOpen, setRoomModalOpen] = useState<boolean>(false);
  const [accounts, setAccounts] = useState<AuthAccount[]>(() => [...DEMO_ACCOUNTS]);
  const [accountModalOpen, setAccountModalOpen] = useState<boolean>(false);
  const [profileModalOpen, setProfileModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [logoutNotice, setLogoutNotice] = useState<boolean>(false);
  const [bookings, setBookings] = useState<Booking[]>(() => createInitialBookings(today));
  const [nextBookingNum, setNextBookingNum] = useState<number>(105);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [roomFilter, setRoomFilter] = useState<RoomFilter>("all");
  const [bookingTab, setBookingTab] = useState<BookingTab>("active");
  const [form, setForm] = useState<BookingFormValues>(() => createDefaultForm());
  const [alert, setAlert] = useState<AlertState>(null);
  const [qaOpen, setQaOpen] = useState<boolean>(false);
  const [qaResults, setQaResults] = useState<QAResults>(INITIAL_QA);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const t = i18n[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === "id"
        ? "CampusSpace — Aplikasi Peminjaman Ruang Kelas & Laboratorium"
        : "CampusSpace — Campus Room & Lab Booking App";
  }, [lang]);

  const role = currentUser?.role ?? "student";

  const checkedDate = form.date || today;
  const checkedStart = form.startTime || "09:00";
  const checkedEnd = form.endTime || "11:00";

  const availableCount = rooms.filter(
    (room) => !findConflict(bookings, room.id, checkedDate, checkedStart, checkedEnd)
  ).length;
  const activeBookingsCount = bookings.filter((b) => isSlotBlockingStatus(b.status)).length;
  const pendingCount = bookings.filter((b) => b.status === "pending").length;

  function handleLoginSuccess(user: AuthUser) {
    setCurrentUser(user);
    setLogoutNotice(false);
    setAlert(null);
    setBookingTab(user.role === "admin" ? "all" : "active");
    setForm(createDefaultForm());
  }

  function handleLogout() {
    setCurrentUser(null);
    setLogoutNotice(true);
    setAlert(null);
    setQaOpen(false);
    setAccountModalOpen(false);
    setProfileModalOpen(false);
    setRoomModalOpen(false);
    setForm(createDefaultForm());
  }

  function handleAddRoom(newRoom: Room) {
    setRooms((prev) => [...prev, newRoom]);
  }

  function handleUpdateRoom(updatedRoom: Room) {
    setRooms((prev) =>
      prev.map((r) => (r.id === updatedRoom.id ? updatedRoom : r))
    );
  }

  function handleDeleteRoom(roomId: string) {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    setForm((prev) => (prev.roomId === roomId ? { ...prev, roomId: "" } : prev));
  }

  function handleSaveAdminProfile(updated: {
    name: string;
    identifier: string;
    email: string;
    unit: string;
    newPassword?: string;
  }) {
    if (!currentUser) return;
    const prevUser = currentUser;
    const nextUnit = { id: updated.unit, en: updated.unit };

    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === currentUser.id
          ? {
              ...acc,
              name: updated.name,
              identifier: updated.identifier,
              email: updated.email,
              unit: nextUnit,
              password: updated.newPassword ?? acc.password,
            }
          : acc
      )
    );

    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            name: updated.name,
            identifier: updated.identifier,
            email: updated.email,
            unit: nextUnit,
          }
        : null
    );

    setForm((prev) => ({
      ...prev,
      name: prev.name === prevUser.name ? updated.name : prev.name,
      nim: prev.nim === prevUser.identifier ? updated.identifier : prev.nim,
      email: prev.email === prevUser.email ? updated.email : prev.email,
    }));
  }

  function handleAddAccount(account: AuthAccount) {
    setAccounts((prev) => [...prev, account]);
  }

  function handleDeleteAccount(id: string) {
    if (currentUser?.id === id) return;
    setAccounts((prev) => prev.filter((a) => a.id !== id));
  }

  function handleChangeField<K extends keyof BookingFormValues>(
    field: K,
    value: BookingFormValues[K]
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function handleSelectRoom(roomId: string) {
    setForm((prev) => ({ ...prev, roomId }));
    const card = document.getElementById("booking-form-card");
    card?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    nameInputRef.current?.focus({ preventScroll: true });
  }

  function evaluateSubmission(
    values: BookingFormValues,
    currentBookings: Booking[],
    bookingIdNum: number
  ):
    | {
        ok: false;
        reason: "consent" | "missing" | "invalidEmail" | "invalidTime" | "conflict";
        alert: AlertState;
      }
    | { ok: true; booking: Booking; alert: AlertState } {
    const name = values.name.trim();
    const nim = values.nim.trim();
    const email = values.email.trim();
    const purpose = values.purpose.trim();

    if (!values.consent) {
      return { ok: false, reason: "consent", alert: { type: "error", key: "consent" } };
    }
    if (
      !name ||
      !nim ||
      !email ||
      !values.roomId ||
      !values.date ||
      !values.startTime ||
      !values.endTime ||
      !purpose
    ) {
      return { ok: false, reason: "missing", alert: { type: "error", key: "missing" } };
    }
    if (!isValidEmail(email)) {
      return { ok: false, reason: "invalidEmail", alert: { type: "error", key: "invalidEmail" } };
    }
    if (timeToMinutes(values.startTime) >= timeToMinutes(values.endTime)) {
      return { ok: false, reason: "invalidTime", alert: { type: "error", key: "invalidTime" } };
    }

    const conflict = findConflict(
      currentBookings,
      values.roomId,
      values.date,
      values.startTime,
      values.endTime
    );
    if (conflict) {
      return {
        ok: false,
        reason: "conflict",
        alert: {
          type: "conflict",
          roomId: values.roomId,
          date: values.date,
          startTime: values.startTime,
          endTime: values.endTime,
          conflict,
        },
      };
    }

    const newBooking: Booking = {
      id: `BK-${bookingIdNum}`,
      roomId: values.roomId,
      borrowerName: name,
      nim,
      email,
      date: values.date,
      startTime: values.startTime,
      endTime: values.endTime,
      purpose,
      status: role === "admin" ? "approved" : "pending",
    };

    return {
      ok: true,
      booking: newBooking,
      alert: {
        type: "success",
        key: role === "admin" ? "successAdmin" : "successStudent",
        roomId: values.roomId,
        date: values.date,
        startTime: values.startTime,
        endTime: values.endTime,
      },
    };
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const result = evaluateSubmission(form, bookings, nextBookingNum);
    setAlert(result.alert);
    if (result.ok) {
      setBookings((prev) => [result.booking, ...prev]);
      setNextBookingNum((n) => n + 1);
    }
  }

  function handleCancelBooking(id: string) {
    const target = bookings.find((b) => b.id === id);
    if (!target) return;
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b))
    );
    setAlert({
      type: "info",
      key: "cancelled",
      roomId: target.roomId,
      date: target.date,
      startTime: target.startTime,
      endTime: target.endTime,
    });
  }

  function handleApproveBooking(id: string) {
    if (role !== "admin") return;
    const target = bookings.find((b) => b.id === id);
    if (!target) return;
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "approved" } : b))
    );
    setAlert({ type: "success", key: "approved", roomId: target.roomId });
  }

  function handleRejectBooking(id: string) {
    if (role !== "admin") return;
    const target = bookings.find((b) => b.id === id);
    if (!target) return;
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "rejected" } : b))
    );
    setAlert({ type: "info", key: "rejected", roomId: target.roomId });
  }

  // QA Test Case Runners
  function runConflictTest() {
    let workingBookings = bookings;
    let target = workingBookings.find((b) => isSlotBlockingStatus(b.status));
    let usedNextNum = nextBookingNum;

    if (!target) {
      const seed: Booking = {
        id: `BK-${usedNextNum}`,
        roomId: "lab-kom-1",
        borrowerName: "Varzo",
        nim: "123456789",
        email: "varzo@webmail.uad.ac.id",
        date: today,
        startTime: "09:00",
        endTime: "11:00",
        purpose: {
          id: "Praktikum Pemrograman Web Lanjut",
          en: "Advanced Web Programming Practicum",
        },
        status: "approved",
      };
      workingBookings = [seed, ...workingBookings];
      usedNextNum += 1;
      setBookings(workingBookings);
      setNextBookingNum(usedNextNum);
      target = seed;
    }

    const testForm: BookingFormValues = {
      name: "Ahmad Fauzi (QA Test)",
      nim: "2300018111",
      email: "ahmad.fauzi@webmail.uad.ac.id",
      roomId: target.roomId,
      date: target.date,
      startTime: target.startTime,
      endTime: target.endTime,
      purpose: "Simulasi Bentrok Jadwal (QA Auto-Test)",
      consent: true,
    };

    setForm(testForm);
    const res = evaluateSubmission(testForm, workingBookings, usedNextNum);
    setAlert(res.alert);

    const resolvedAlert = resolveAlertContent(res.alert, lang, rooms);
    const passed = !res.ok && res.reason === "conflict" && Boolean(resolvedAlert);

    setQaResults((prev) => ({
      ...prev,
      tc1: {
        status: passed ? "pass" : "fail",
        meta: {
          roomId: target.roomId,
          slot: `${target.date} ${target.startTime}–${target.endTime}`,
          capturedMsg: resolvedAlert?.msg ?? "",
        },
      },
    }));
  }

  function runPrivacyTest() {
    const unconsentedForm: BookingFormValues = { ...form, consent: false };
    const gateCheck = evaluateSubmission(unconsentedForm, bookings, nextBookingNum);
    const maskedNim = maskStudentId("123456789");
    const maskedEmail = maskEmail("varzo@webmail.uad.ac.id");

    const passed =
      !gateCheck.ok &&
      gateCheck.reason === "consent" &&
      maskedNim === "123456***" &&
      maskedEmail === "var***@webmail.uad.ac.id";

    setQaResults((prev) => ({
      ...prev,
      tc2: {
        status: passed ? "pass" : "fail",
        meta: { maskedNim, maskedEmail },
      },
    }));
  }

  function runBookingCancelTest() {
    const testDate = addDaysISO(today, 2);
    const testRoom = "rk-301";
    const testStart = "14:00";
    const testEnd = "16:00";

    const validForm: BookingFormValues = {
      name: "QA Verifier",
      nim: "2300018999",
      email: "qa.verifier@webmail.uad.ac.id",
      roomId: testRoom,
      date: testDate,
      startTime: testStart,
      endTime: testEnd,
      purpose: "QA Lifecycle Verification",
      consent: true,
    };

    const submitRes = evaluateSubmission(validForm, bookings, nextBookingNum);
    let lockedWhileActive = false;
    let releasedAfterCancel = false;

    if (submitRes.ok) {
      const withNewBooking = [submitRes.booking, ...bookings];
      lockedWhileActive = Boolean(
        findConflict(withNewBooking, testRoom, testDate, testStart, testEnd)
      );
      const afterCancel = withNewBooking.map((b) =>
        b.id === submitRes.booking.id ? { ...b, status: "cancelled" as const } : b
      );
      releasedAfterCancel =
        findConflict(afterCancel, testRoom, testDate, testStart, testEnd) === null;

      setBookings(afterCancel);
      setNextBookingNum((n) => n + 1);
      setAlert({
        type: "info",
        key: "cancelled",
        roomId: testRoom,
        date: testDate,
        startTime: testStart,
        endTime: testEnd,
      });
    }

    const passed = submitRes.ok && lockedWhileActive && releasedAfterCancel;
    setQaResults((prev) => ({
      ...prev,
      tc3: {
        status: passed ? "pass" : "fail",
        meta: {
          roomId: testRoom,
          slot: `${testDate} ${testStart}–${testEnd}`,
        },
      },
    }));
  }

  function runAuthRoleTest() {
    const studentAcc = DEMO_ACCOUNTS.find((a) => a.role === "student")!;
    const adminAcc = DEMO_ACCOUNTS.find((a) => a.role === "admin")!;

    const invalidAttempt = authenticateUser(studentAcc.email, "wrong-password", accounts);
    const studentLogin = authenticateUser(studentAcc.identifier, studentAcc.password, accounts);
    const adminLogin = authenticateUser(adminAcc.identifier, adminAcc.password, accounts);

    const blockedInvalid = !invalidAttempt.ok && invalidAttempt.reason === "invalidCredentials";
    const passed =
      blockedInvalid &&
      studentLogin.ok &&
      studentLogin.user.role === "student" &&
      adminLogin.ok &&
      adminLogin.user.role === "admin";

    setQaResults((prev) => ({
      ...prev,
      tc4: {
        status: passed ? "pass" : "fail",
        meta: {
          blockedCrossLogin: blockedInvalid,
          studentId: studentAcc.identifier,
          adminId: adminAcc.identifier,
        },
      },
    }));
  }

  function runAllQATests() {
    runPrivacyTest();
    runBookingCancelTest();
    runAuthRoleTest();
    runConflictTest();
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <Navbar
        lang={lang}
        currentUser={currentUser}
        onChangeLang={setLang}
        onOpenRooms={() => setRoomModalOpen(true)}
        onOpenAccounts={() => setAccountModalOpen(true)}
        onOpenProfile={() => setProfileModalOpen(true)}
        onLogout={handleLogout}
      />

      {!currentUser ? (
        <LoginView
          lang={lang}
          accounts={accounts}
          logoutNotice={logoutNotice}
          onLoginSuccess={handleLoginSuccess}
        />
      ) : (
        <>
          <RoleBanner lang={lang} role={role} />

          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            <KpiCards
              lang={lang}
              totalRooms={rooms.length}
              availableCount={availableCount}
              activeBookingsCount={activeBookingsCount}
              pendingCount={pendingCount}
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-6">
                <RoomCatalog
                  lang={lang}
                  rooms={rooms}
                  bookings={bookings}
                  selectedRoomId={form.roomId}
                  checkedDate={checkedDate}
                  checkedStart={checkedStart}
                  checkedEnd={checkedEnd}
                  searchQuery={searchQuery}
                  roomFilter={roomFilter}
                  onSearchChange={setSearchQuery}
                  onFilterChange={setRoomFilter}
                  onSelectRoom={handleSelectRoom}
                />

                <BookingsTable
                  lang={lang}
                  role={role}
                  bookings={bookings}
                  rooms={rooms}
                  bookingTab={bookingTab}
                  onChangeTab={setBookingTab}
                  onCancel={handleCancelBooking}
                  onApprove={handleApproveBooking}
                  onReject={handleRejectBooking}
                />
              </div>

              <aside className="lg:col-span-5 lg:sticky lg:top-20">
                <BookingForm
                  lang={lang}
                  rooms={rooms}
                  bookings={bookings}
                  form={form}
                  alert={alert}
                  nameInputRef={nameInputRef}
                  onChangeField={handleChangeField}
                  onSubmit={handleSubmit}
                  onDismissAlert={() => setAlert(null)}
                />
              </aside>
            </div>
          </main>

          <QAModal
            lang={lang}
            isOpen={qaOpen}
            rooms={rooms}
            qaResults={qaResults}
            onOpen={() => setQaOpen(true)}
            onClose={() => setQaOpen(false)}
            onRunConflictTest={runConflictTest}
            onRunPrivacyTest={runPrivacyTest}
            onRunBookingCancelTest={runBookingCancelTest}
            onRunAuthRoleTest={runAuthRoleTest}
            onRunAll={runAllQATests}
          />

          {role === "admin" && (
            <>
              <RoomManagerModal
                lang={lang}
                isOpen={roomModalOpen}
                rooms={rooms}
                bookings={bookings}
                onClose={() => setRoomModalOpen(false)}
                onAddRoom={handleAddRoom}
                onUpdateRoom={handleUpdateRoom}
                onDeleteRoom={handleDeleteRoom}
              />
              <AccountManagerModal
                lang={lang}
                isOpen={accountModalOpen}
                currentUser={currentUser}
                accounts={accounts}
                onClose={() => setAccountModalOpen(false)}
                onAddAccount={handleAddAccount}
                onDeleteAccount={handleDeleteAccount}
              />
              <AdminProfileModal
                lang={lang}
                isOpen={profileModalOpen}
                currentUser={currentUser}
                accounts={accounts}
                onClose={() => setProfileModalOpen(false)}
                onSaveProfile={handleSaveAdminProfile}
              />
            </>
          )}
        </>
      )}

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>{t.footerLeft}</span>
          <span>{t.footerRight}</span>
        </div>
      </footer>
    </div>
  );
}
