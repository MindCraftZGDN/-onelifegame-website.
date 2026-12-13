import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OneLife — тактическая PvP игра в мире средневекового фэнтези",
  description:
    "OneLife — тактическая PvP игра для 2–4 игроков, сочетающая элементы карточных и настольных игр в сеттинге средневекового фэнтези. Управляйте отрядом из 6 фигур и приведите свою фракцию к победе.",
  keywords: ["OneLife", "настольная игра", "тактическая игра", "PvP", "фэнтези"],
  openGraph: {
    title: "OneLife — тактическая PvP игра",
    description:
      "2–4 игрока · 60–120 минут · Возраст 12+. Смена дня и ночи, уникальные фракции, артефакты силы.",
    type: "website",
    locale: "ru_RU",
    siteName: "OneLife",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f14",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
