import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "App Transcript - Transkripsi Cepat & Presisi",
  description: "Transkripsi video & audio otomatis dari YouTube, TikTok, IG, Twitter/X, FB, dan upload MP4",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="antialiased min-h-screen flex flex-col font-sans">
        {children}
      </body>
    </html>
  );
}
