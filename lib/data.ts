export type FactionColor = "blue" | "green" | "purple" | "gray";

export interface Faction {
  name: string;
  color: FactionColor;
  icon: string;
  description: string;
}

export const factions: Faction[] = [
  {
    name: "Люди",
    color: "blue",
    icon: "🛡️",
    description: "Благородные рыцари и искусные стратеги",
  },
  {
    name: "Эльфы",
    color: "green",
    icon: "🏹",
    description: "Мастера лука и магии природы",
  },
  {
    name: "Зараженные",
    color: "purple",
    icon: "👹",
    description: "Ужасающие создания, несущие хаос",
  },
  {
    name: "Нежить",
    color: "gray",
    icon: "💀",
    description: "Бессмертные воины темной магии",
  },
];

/**
 * ID видео в YouTube-плеере лендинга.
 * TODO: заменить на корректный идентификатор видеогайда OneLife
 * (текущее значение перенесено из старого README без изменений).
 */
export const VIDEO_EMBED_URL =
  "https://www.youtube.com/embed/17Cx3yuCHH6BerbPiwakwhLEfCLBJK7ne";
