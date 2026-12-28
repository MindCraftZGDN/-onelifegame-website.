/**
 * Публичный адрес сайта: используется в метаданных (canonical,
 * og:image), robots.txt и sitemap.xml. Задаётся через
 * NEXT_PUBLIC_SITE_URL (см. .env.example), по умолчанию — localhost.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000";