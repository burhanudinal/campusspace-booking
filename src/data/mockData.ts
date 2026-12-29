import type { AuthAccount, Booking, Room } from "@/types/booking";
import { addDaysISO, getTodayISO } from "@/lib/schedule";

export const DEMO_ACCOUNTS: AuthAccount[] = [
  {
    id: "usr-student-1",
    role: "student",
    name: "Varzo",
    identifier: "123456789",
    email: "varzo@webmail.uad.ac.id",
    password: "student123",
    unit: {
      id: "Teknik Informatika • Mahasiswa",
      en: "Informatics Engineering • Student",
    },
  },
  {
    id: "usr-admin-1",
    role: "admin",
    name: "Muhamad Burhanudin Al Bachtiar",
    identifier: "ADM-LAB-01",
    email: "admin.lab@uad.ac.id",
    password: "admin123",
    unit: {
      id: "Koordinator Lab Terpadu",
      en: "Integrated Lab Coordinator",
    },
  },
];

export const ROOMS_DATA: Room[] = [
  {
    id: "lab-kom-1",
    name: { id: "Lab Komputer 1", en: "Computer Lab 1" },
    building: { id: "Gedung Lab Terpadu Lt. 2", en: "Integrated Lab Bldg, 2F" },
    capacity: 40,
    type: "lab",
    facilities: {
      id: ["40 PC Core i7", "Proyektor 4K", "AC Sentral", "Wi-Fi 6 & LAN"],
      en: ["40 Core i7 PCs", "4K Projector", "Central AC", "Wi-Fi 6 & LAN"],
    },
  },
  {
    id: "rk-301",
    name: { id: "Ruang Kelas 301", en: "Classroom 301" },
    building: { id: "Gedung Utama Lt. 3", en: "Main Building, 3F" },
    capacity: 50,
    type: "classroom",
    facilities: {
      id: ['Smart TV 75"', "Papan Tulis Kaca", "AC Ganda", "Audio Ruang"],
      en: ['75" Smart TV', "Glass Whiteboard", "Dual AC", "Room Audio"],
    },
  },
  {
    id: "lab-jaringan",
    name: { id: "Lab Jaringan & Keamanan", en: "Network & Security Lab" },
    building: { id: "Gedung Lab Terpadu Lt. 3", en: "Integrated Lab Bldg, 3F" },
    capacity: 30,
    type: "lab",
    facilities: {
      id: ["Rak Cisco Router", "30 Workstation", "Server Lokal", "Gigabit Switch"],
      en: ["Cisco Router Rack", "30 Workstations", "Local Server", "Gigabit Switch"],
    },
  },
  {
    id: "aula-mini",
    name: { id: "Aula Mini Kampus", en: "Mini Campus Auditorium" },
    building: { id: "Gedung Rektorat Lt. 1", en: "Rectorate Bldg, 1F" },
    capacity: 120,
    type: "hall",
    facilities: {
      id: ["Panggung & Podium", "LED Videotron", "Sound System Pro", "4 Mikrofon Nirkabel"],
      en: ["Stage & Podium", "LED Videotron", "Pro Sound System", "4 Wireless Mics"],
    },
  },
];

export function createInitialBookings(today: string = getTodayISO()): Booking[] {
  const tomorrow = addDaysISO(today, 1);
  return [
    {
      id: "BK-101",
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
    },
    {
      id: "BK-102",
      roomId: "lab-jaringan",
      borrowerName: "Nadia Putri Pratiwi",
      nim: "2200018142",
      email: "nadia.putri@webmail.uad.ac.id",
      date: today,
      startTime: "09:30",
      endTime: "11:30",
      purpose: {
        id: "Simulasi Routing OSPF & VLAN",
        en: "OSPF & VLAN Routing Simulation",
      },
      status: "pending",
    },
    {
      id: "BK-103",
      roomId: "rk-301",
      borrowerName: "Rizky Pratama Wijaya",
      nim: "2100018055",
      email: "rizky.pratama@webmail.uad.ac.id",
      date: today,
      startTime: "13:00",
      endTime: "15:00",
      purpose: {
        id: "Presentasi Proposal Proyek Tugas Akhir",
        en: "Capstone Project Proposal Presentation",
      },
      status: "approved",
    },
    {
      id: "BK-104",
      roomId: "aula-mini",
      borrowerName: "Siti Rahmawati",
      nim: "2300018210",
      email: "siti.rahma@webmail.uad.ac.id",
      date: tomorrow,
      startTime: "08:00",
      endTime: "12:00",
      purpose: {
        id: "Seminar Nasional Keamanan Siber Mahasiswa",
        en: "National Student Cybersecurity Seminar",
      },
      status: "approved",
    },
  ];
}
