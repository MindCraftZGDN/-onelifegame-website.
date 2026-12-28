#!/usr/bin/env python3
"""Генерация Open Graph-изображения 1200x630 для лендинга OneLife.

Запуск: python3 scripts/make_og.py
Результат: public/og.png
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og.png"
OUT.parent.mkdir(parents=True, exist_ok=True)

W, H = 1200, 630
BG_TOP = (11, 15, 20)      # #0b0f14
BG_BOTTOM = (22, 28, 36)
RED = (220, 38, 38)        # #dc2626
RED_DARK = (153, 27, 27)   # #991b1b
WHITE = (245, 245, 245)
GRAY = (156, 163, 175)     # #9ca3af
HEX_LINE = (32, 41, 52)

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"

# ── фон с вертикальным градиентом ────────────────────────────────────────────
img = Image.new("RGB", (W, H), BG_TOP)
draw = ImageDraw.Draw(img)
for y in range(H):
    t = y / (H - 1)
    color = tuple(int(a + (b - a) * t) for a, b in zip(BG_TOP, BG_BOTTOM))
    draw.line([(0, y), (W, y)], fill=color)

# ── сетка гексагонов (отсылка к игровому полю) ───────────────────────────────
hex_r = 64  # радиус гексагона
dx = 1.5 * hex_r
dy = math.sqrt(3) * hex_r
random.seed(7)
for col in range(-1, int(W / dx) + 2):
    for row in range(-1, int(H / dy) + 2):
        cx = col * dx
        cy = row * dy + (dy / 2 if col % 2 else 0)
        if random.random() < 0.55:
            continue  # редкая сетка живее сплошной
        pts = []
        for i in range(6):
            ang = math.pi / 3 * i + math.pi / 6
            pts.append((cx + hex_r * math.cos(ang), cy + hex_r * math.sin(ang)))
        draw.polygon(pts, outline=HEX_LINE, width=2)

# ── красная плашка-подложка под заголовок ────────────────────────────────────
pad = 56
bar_top, bar_bottom = 150, 470
draw.rectangle([0, bar_top, W, bar_top + 4], fill=RED)
draw.rectangle([0, bar_bottom - 4, W, bar_bottom], fill=RED)

font_title = ImageFont.truetype(FONT_BOLD, 150)
font_sub = ImageFont.truetype(FONT_REG, 40)
font_badge = ImageFont.truetype(FONT_BOLD, 30)

def center_text(text, font, y, fill, shadow=None):
    bbox = draw.textbbox((0, 0), text, font=font)
    tw = bbox[2] - bbox[0]
    x = (W - tw) // 2 - bbox[0]
    if shadow:
        draw.text((x + 4, y + 4), text, font=font, fill=shadow)
    draw.text((x, y), text, font=font, fill=fill)
    return bbox

center_text("OneLife", font_title, 168, RED, shadow=(10, 10, 12))
center_text(
    "Тактическая PvP игра в мире средневекового фэнтези",
    font_sub,
    360,
    WHITE,
)

badge = "2–4 игрока   ·   60–120 минут   ·   12+   ·   4 фракции"
center_text(badge, font_badge, 545, GRAY)

# акцентный гекс с логотипной точкой слева и справа от плашки
for cx in (90, W - 90):
    pts = []
    for i in range(6):
        ang = math.pi / 3 * i + math.pi / 6
        pts.append((cx + 34 * math.cos(ang), 310 + 34 * math.sin(ang)))
    draw.polygon(pts, outline=RED, width=5)

img.save(OUT, "PNG", optimize=True)

# самопроверка: размер и «неб пустоту»
from PIL import ImageStat

stat = ImageStat.Stat(img.convert("L"))
extrema = img.convert("L").getextrema()
print(f"saved: {OUT}")
print(f"size: {img.size}, bytes: {OUT.stat().st_size}")
print(f"extrema: {extrema}, stddev: {stat.stddev[0]:.1f}")
assert img.size == (W, H), "неверный размер"
assert OUT.stat().st_size > 20000, "файл слишком мал — похоже, пустой"
assert stat.stddev[0] > 10, "изображение выглядит однотонным"
print("OK")
