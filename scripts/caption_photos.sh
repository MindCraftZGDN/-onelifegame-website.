#!/bin/bash
# VLM-описания всех фото прототипа (z-ai vision CLI, ответы в JSON).
set -u
cd "$(dirname "$0")/../photos-src/previews"
OUT=../captions
mkdir -p "$OUT"
PROMPT='Это фото прототипа настольной игры OneLife (тактическая PvP игра: гексагональное поле из тайлов, фишки юнитов, карты, кубики D4, флаги, артефакты). Ответь строго в 3 строках:
ТЕГ: ПОЛЕ|КОРОБКА|КОМПОНЕНТЫ|АРТ|ДРУГОЕ
ОПИСАНИЕ: одно предложение по-русски, что именно видно
ДЛЯ_САЙТА: ДА|НЕТ и почему (кратко)'
for f in photo-*.jpg; do
  n="${f%.jpg}"
  if [ ! -s "../captions/$n.json" ]; then
    z-ai vision -p "$PROMPT" -i "$f" -o "../captions/$n.json" >/dev/null 2>&1 || echo "FAIL $f"
  fi
done
echo done
