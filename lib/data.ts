export type FactionColor = "blue" | "green" | "purple" | "gray";

export interface Faction {
  name: string;
  color: FactionColor;
  icon: string;
  description: string;
  /** Арт фракции в public/art/ (восстанавливается командой `npm run art`). */
  art: string;
  artAlt: string;
}

export const factions: Faction[] = [
  {
    name: "Люди",
    color: "blue",
    icon: "🛡️",
    description: "Благородные рыцари и искусные стратеги",
    art: "/art/art-humans-heroes.jpg",
    artAlt: "Арт фракции Люди: герои-приключенцы с посохами и доспехами на фоне мрачного замка",
  },
  {
    name: "Эльфы",
    color: "green",
    icon: "🏹",
    description: "Мастера лука и магии природы",
    art: "/art/art-elves-queen.jpg",
    artAlt: "Арт фракции Эльфы: эльфийская королева в серебряных доспехах на фоне леса",
  },
  {
    name: "Зараженные",
    color: "purple",
    icon: "👹",
    description: "Ужасающие создания, несущие хаос",
    art: "/art/art-infected-monster.jpg",
    artAlt: "Арт фракции Заражённые: грибной монстр с фиолетовой шляпкой на троне из корней",
  },
  {
    name: "Нежить",
    color: "gray",
    icon: "💀",
    description: "Бессмертные воины темной магии",
    art: "/art/art-undead-lich.jpg",
    artAlt: "Арт фракции Нежить: скелет-лич в синем плаще на троне в готической библиотеке",
  },
];

/**
 * URL YouTube-плеера видеогайда OneLife.
 * Задаётся через env-переменную NEXT_PUBLIC_VIDEO_EMBED_URL
 * (например, "https://www.youtube.com/embed/<ID>", где ID — 11 символов).
 * Если переменная не задана, экспортируется пустая строка: лендинг
 * в этом случае показывает заглушку вместо плеера.
 * (Значение из старого README не использовано намеренно: там был
 * некорректный идентификатор длиной 33 символа.)
 */
export const VIDEO_EMBED_URL = process.env.NEXT_PUBLIC_VIDEO_EMBED_URL ?? "";