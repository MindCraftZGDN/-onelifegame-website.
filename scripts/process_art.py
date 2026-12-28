#!/usr/bin/env python3
"""
Обработка арта OneLife: выбранные изображения из photos-src/ превращаются
в web-friendly JPEG в public/art/ (макс. сторона 1400px, качество 82).

Соответствие файлов фракциям подобрано по VLM-описаниям (см.
photos-src/captions/). Оригиналы остаются в photos-src/ (не в git).
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
SRC = os.path.join(ROOT, "photos-src")
DST = os.path.join(ROOT, "public", "art")
os.makedirs(DST, exist_ok=True)

# (исходник, имя в public/art)
SELECTED = [
    ("photo-05.bin", "art-elves-queen.jpg"),        # эльфийская королева
    ("photo-20.bin", "art-elves-archer.jpg"),       # лесной лучник
    ("photo-13.bin", "art-humans-heroes.jpg"),      # герои у замка
    ("photo-11.bin", "art-humans-shaman.jpg"),      # шаман в золотой маске
    ("photo-06.bin", "art-infected-creature.jpg"), # гнилое древо-существо
    ("photo-03.bin", "art-infected-monster.jpg"),   # грибной монстр
    ("photo-02.bin", "art-undead-lich.jpg"),       # лич на троне
    ("photo-04.bin", "art-undead-necromancer.jpg"), # скелет-некромант
    ("photo-09.bin", "field-pvp.jpg"),             # PvP-раскладка поля
    ("photo-18.bin", "field-scheme.jpg"),          # цветовая схема поля
]

MAX_SIDE = 1400

for src_name, out_name in SELECTED:
    src = os.path.join(SRC, src_name)
    with Image.open(src) as im:
        im = im.convert("RGB")
        im.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
        out = os.path.join(DST, out_name)
        im.save(out, "JPEG", quality=82, optimize=True)
        kb = os.path.getsize(out) // 1024
        print(f"{out_name}: {im.size[0]}x{im.size[1]}, {kb} КБ")
