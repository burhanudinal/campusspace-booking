import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusSpace — Aplikasi Peminjaman Ruang Kelas & Laboratorium",
  description:
    "Campus Room & Lab Booking App prototype built with Next.js, Tailwind CSS, bilingual ID/EN support, schedule conflict prevention, and built-in data privacy masking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="antialiased font-sans">{children}</body>
    </html>
  );
}

