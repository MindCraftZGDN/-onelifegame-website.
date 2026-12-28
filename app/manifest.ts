import type { MetadataRoute } from "next";

/**
 * Веб-манифест (PWA): сайт можно добавить на главный экран телефона.
 * Логотип — SVG, поэтому иконка одна (масштабируется на любой размер).
 * Отдаётся Next.js на маршруте /manifest.webmanifest.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OneLife — тактическая PvP игра в мире средневекового фэнтези",
    short_name: "OneLife",
    description:
      "Сайт настольной игры OneLife: правила, фракции, механики и подписка на новости.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0f14",
    theme_color: "#0b0f14",
    lang: "ru",
    icons: [
      {
        src: "/logo.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
