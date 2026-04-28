import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskFlow — Kanban Proje Yönetimi",
  description: "Sürükle-bırak destekli modern Kanban proje yönetim tahtası. Görevlerinizi kolayca organize edin.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
