#!/usr/bin/env node
/**
 * Smoke-тест прод-сборки OneLife сайта (без внешних зависимостей).
 *
 * Использование:
 *   npm run build   # сначала собрать проект
 *   npm run smoke
 *
 * Скрипт поднимает `next start` на тестовом порту и проверяет:
 *   - главную страницу, /rules, /privacy, 404, статику;
 *   - /manifest.webmanifest, доступность (skip-link, согласие);
 *   - /api/factions;
 *   - /api/subscribe: валидация, дубликат, запись в JSON-файл,
 *     запрет выгрузки списка без ADMIN_API_KEY и доступ с ключом;
 *   - robots.txt, sitemap.xml, og.png, JSON-LD.
 */
import { spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.env.SMOKE_PORT || 3179);
const BASE = `http://127.0.0.1:${PORT}`;
const ADMIN_KEY = "smoke-admin-key";
/** Один и тот же тестовый адрес на весь прогон — нужен для проверки дубликатов. */
const TEST_EMAIL = `smoke-${Date.now()}@example.com`;

if (!existsSync(path.join(ROOT, ".next", "BUILD_ID"))) {
  console.error("Smoke: нет .next/BUILD_ID — сначала выполните `npm run build`.");
  process.exit(1);
}

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)],
  {
    cwd: ROOT,
    stdio: "ignore",
    env: { ...process.env, ADMIN_API_KEY: ADMIN_KEY },
  }
);

let results;
try {
  await waitForServer();
  results = await runChecks();
} catch (err) {
  console.error("Smoke: сервер не поднялся:", err);
  server.kill("SIGTERM");
  process.exit(1);
}

server.kill("SIGTERM");

const failed = results.filter((r) => !r.pass);
for (const r of results) {
  console.log(`${r.pass ? "PASS" : "FAIL"}  ${r.name}${r.note ? ` — ${r.note}` : ""}`);
}
console.log(`\nSmoke: ${results.length - failed.length}/${results.length} проверок пройдено.`);
process.exit(failed.length === 0 ? 0 : 1);

async function waitForServer(timeoutMs = 30000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/`);
      if (res.ok) return;
    } catch {
      // сервер ещё не готов
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`timeout ${timeoutMs}ms`);
}

async function runChecks() {
  const checks = [
    {
      name: "GET / — главная отвечает 200 и содержит hero-заголовок",
      run: async () => {
        const res = await fetch(`${BASE}/`);
        const text = await res.text();
        return [
          res.status === 200 && text.includes("Добро пожаловать в OneLife"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET / — JSON-LD (BoardGame + FAQPage) в HTML",
      run: async () => {
        const res = await fetch(`${BASE}/`);
        const text = await res.text();
        return [
          text.includes("application/ld+json") &&
            text.includes("BoardGame") &&
            text.includes("FAQPage"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /rules — страница правил с разделами и шапкой",
      run: async () => {
        const res = await fetch(`${BASE}/rules`);
        const text = await res.text();
        return [
          res.status === 200 &&
            text.includes("Цель игры") &&
            text.includes("Артефакты силы") &&
            text.includes("Правила игры") &&
            text.includes("Распечатать обзор правил"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /privacy — страница политики конфиденциальности",
      run: async () => {
        const res = await fetch(`${BASE}/privacy`);
        const text = await res.text();
        return [
          res.status === 200 &&
            text.includes("Политика конфиденциальности") &&
            text.includes("Как отписаться"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /manifest.webmanifest — PWA-манифест",
      run: async () => {
        const res = await fetch(`${BASE}/manifest.webmanifest");
        const json = await res.json();
        return [
          res.status === 200 &&
            json.short_name === "OneLife" &&
            String(json.name).startsWith("OneLife") &&
            Boolean(json.icons),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET / — доступность: skip-link, согласие, ссылка на /privacy",
      run: async () => {
        const res = await fetch(`${BASE}/`);
        const text = await res.text();
        return [
          text.includes("Перейти к содержимому") &&
            text.includes("Я согласен на обработку") &&
            text.includes('href="/privacy"'),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /api/factions — 4 фракции, JSON корректный",
      run: async () => {
        const res = await fetch(`${BASE}/api/factions`);
        const json = await res.json();
        return [
          res.status === 200 &&
            Array.isArray(json) &&
            json.length === 4 &&
            json[0]?.name === "Люди",
          `status ${res.status}, фракций: ${Array.isArray(json) ? json.length : "?"}`,
        ];
      },
    },
    {
      name: "POST /api/subscribe — валидный email сохраняется",
      run: async () => {
        const res = await postSubscribe(TEST_EMAIL);
        const json = await res.json();
        return [
          res.status === 200 && json.ok === true && json.duplicate === false && json.persisted === true,
          `status ${res.status}, ${JSON.stringify(json)}`,
        ];
      },
    },
    {
      name: "POST /api/subscribe — повторный email помечается duplicate",
      run: async () => {
        const res = await postSubscribe(TEST_EMAIL);
        const json = await res.json();
        return [res.status === 200 && json.duplicate === true, `status ${res.status}`];
      },
    },
    {
      name: "POST /api/subscribe — невалидный email даёт 400",
      run: async () => {
        const res = await postSubscribe("не-email");
        const json = await res.json();
        return [res.status === 400 && json.error === "INVALID_EMAIL", `status ${res.status}`];
      },
    },
    {
      name: "POST /api/subscribe — битый JSON даёт 400",
      run: async () => {
        const res = await fetch(`${BASE}/api/subscribe`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: "{oops",
        });
        return [res.status === 400, `status ${res.status}`];
      },
    },
    {
      name: "JSON-файл подписчиков создан и содержит тестовый email",
      run: async () => {
        const file = path.join(ROOT, ".data", "subscribers.json");
        const raw = readFileSync(file, "utf8");
        return [raw.includes(TEST_EMAIL), file];
      },
    },
    {
      name: "GET /api/subscribe без ключа — 401",
      run: async () => {
        const res = await fetch(`${BASE}/api/subscribe`);
        return [res.status === 401, `status ${res.status}`];
      },
    },
    {
      name: "GET /api/subscribe с ADMIN_API_KEY — список и count",
      run: async () => {
        const res = await fetch(`${BASE}/api/subscribe`, {
          headers: { authorization: `Bearer ${ADMIN_KEY}` },
        });
        const json = await res.json();
        return [
          res.status === 200 && json.ok === true && json.count >= 1,
          `status ${res.status}, count ${json.count}`,
        ];
      },
    },
    {
      name: "GET /robots.txt — доступен, ссылка на sitemap",
      run: async () => {
        const res = await fetch(`${BASE}/robots.txt`);
        const text = await res.text();
        return [res.status === 200 && text.includes("Sitemap"), `status ${res.status}`];
      },
    },
    {
      name: "GET /sitemap.xml — валидный urlset, включая /privacy",
      run: async () => {
        const res = await fetch(`${BASE}/sitemap.xml`);
        const text = await res.text();
        return [
          res.status === 200 &&
            text.includes("<urlset") &&
            text.includes("/privacy"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /og.png — Open Graph картинка (PNG)",
      run: async () => {
        const res = await fetch(`${BASE}/og.png`);
        return [
          res.status === 200 && (res.headers.get("content-type") || "").includes("image/png"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /logo.svg — статика доступна",
      run: async () => {
        const res = await fetch(`${BASE}/logo.svg`);
        return [res.status === 200, `status ${res.status}`];
      },
    },
    {
      name: "GET /art/*.jpg — арты фракций и схемы поля (npm run art)",
      run: async () => {
        const res = await fetch(`${BASE}/art/art-undead-lich.jpg`);
        return [
          res.status === 200 &&
            (res.headers.get("content-type") || "").includes("image/jpeg"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET / — галерея «Арт игры» на главной",
      run: async () => {
        const res = await fetch(`${BASE}/`);
        const text = await res.text();
        return [
          // src картинок next/image URL-энкодится (%2Fart%2F...), поэтому ищем имя файла
          text.includes("Арт игры") && text.includes("art-elves-queen.jpg"),
          `status ${res.status}`,
        ];
      },
    },
    {
      name: "GET /no-such-page — 404",
      run: async () => {
        const res = await fetch(`${BASE}/no-such-page");
        return [res.status === 404, `status ${res.status}`];
      },
    },
  ];

  const results = [];
  for (const check of checks) {
    try {
      const [pass, note] = await check.run();
      results.push({ name: check.name, pass, note });
    } catch (err) {
      results.push({ name: check.name, pass: false, note: String(err) });
    }
  }
  return results;
}

function postSubscribe(email) {
  return fetch(`${BASE}/api/subscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });
}
