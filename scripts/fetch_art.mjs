#!/usr/bin/env node
/**
 * Загрузка исходников арта OneLife из GitHub user-attachments
 * (см. scripts/art.manifest.json и docs/design-references.md).
 *
 * Скачивает только отсутствующие файлы в photos-src/ — уже скачанные
 * не трогает, поэтому повторные запуски быстрые и офлайн-безопасные.
 * Нарезка в public/art/ выполняется scripts/process_art.py (PIL).
 *
 * Использование: npm run art  (node fetch + python process)
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "photos-src");
const manifest = JSON.parse(
  readFileSync(path.join(ROOT, "scripts", "art.manifest.json"), "utf8")
);

mkdirSync(SRC_DIR, { recursive: true });

let downloaded = 0;
let skipped = 0;
let failed = 0;

for (const asset of manifest.assets) {
  const target = path.join(SRC_DIR, asset.file);
  if (existsSync(target) && existsSync(path.join(ROOT, "public", "art", asset.output))) {
    skipped++;
    continue;
  }
  try {
    process.stdout.write(`fetch ${asset.output} … `);
    const res = await fetch(asset.url, {
      redirect: "follow",
      headers: { "user-agent": "onelife-website-art-fetch" },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 1024) throw new Error(`слишком маленький файл (${buf.length} Б)`);
    const { writeFileSync } = await import("node:fs");
    writeFileSync(target, buf);
    console.log(`${Math.round(buf.length / 1024)} КБ`);
    downloaded++;
  } catch (err) {
    console.error(`FAIL: ${err.message}`);
    failed++;
  }
}

console.log(
  `Art: скачано ${downloaded}, уже было ${skipped}, ошибок ${failed} из ${manifest.assets.length}`
);
if (failed > 0) {
  console.error(
    "Art: не удалось загрузить часть ассетов. Проверьте доступ к github.com/user-attachments."
  );
  process.exit(1);
}
