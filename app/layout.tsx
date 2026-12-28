import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "OneLife — тактическая PvP игра в мире средневекового фэнтези",
    template: "%s — OneLife",
  },
  description:
    "OneLife — тактическая PvP игра для 2–4 игроков, сочетающая элементы карточных и настольных игр в сеттинге средневекового фэнтези. Управляйте отрядом из 6 фигур и приведите свою фракцию к победе.",
  keywords: [
    "OneLife",
    "настольная игра",
    "тактическая игра",
    "PvP",
    "фэнтези",
    "стратегия",
    "карты",
    "фракции",
    "купить настольную игру",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "OneLife — тактическая PvP игра",
    description:
      "2–4 игрока · 60–120 минут · Возраст 12+. Смена дня и ночи, уникальные фракции, артефакты силы.",
    url: "/",
    type: "website",
    locale: "ru_RU",
    siteName: "OneLife",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "OneLife — тактическая PvP игра в мире средневекового фэнтези",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OneLife — тактическая PvP игра",
    description: "2–4 игрока · 60–120 минут · Возраст 12+.",
    images: ["/og.png"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0f14",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Аналитика подключается только если задан ID Метрики в env
  // (см. .env.example) — без него в HTML не попадает ничего.
  const metrikaId = process.env.NEXT_PUBLIC_YANDEX_METRICA_ID?.trim();

  return (
    <html lang="ru">
      <body className="antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-red-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-md"
        >
          Перейти к содержимому
        </a>
        {children}
        {metrikaId && (
          <Script id="yandex-metrica" strategy="afterInteractive">
            {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,"script","https://mc.yandex.ru/metrika/tag.js","ym");ym(${metrikaId},"init",{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`}
          </Script>
        )}
      </body>
    </html>
  );
}
