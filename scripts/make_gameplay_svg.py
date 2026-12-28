#!/usr/bin/env python3
"""Генерация gameplay.svg — иллюстрации тактического поля OneLife.

Запуск: python3 scripts/make_gameplay_svg.py
Результат: public/gameplay.svg (используется в блоке «О игре»
и как заглушка видеогайда).

Схема поля отражает реальные механики игры: гексагональные тайлы,
вода-разделитель, укрепления (+1 к урону/броне), ключевые точки,
лагеря с флагами, артефакты и 4 фракции (цвета — как на лендинге).
"""
import math
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "gameplay.svg"

W, H = 900, 600
R = 30  # радиус гексагона (pointy-top)

FACTIONS = {
    "Люди": "#3b82f6",
    "Эльфы": "#22c55e",
    "Зараженные": "#a855f7",
    "Нежить": "#9ca3af",
}

GRASS_A = "#2e4a2e"
GRASS_B = "#385738"
WATER = "#1c4e6e"
WATER_EDGE = "#2c6e9e"
CAMP = "#4b5563"
FORT = "#7c5a3a"
KEY = "#b45309"
KEY_EDGE = "#fbbf24"

# сетка: 11 строк x 10 колонок
ROWS, COLS = 11, 10
X0, Y0 = 60, 78
DX = math.sqrt(3) * R  # ~51.96
DY = 1.5 * R           # 45

def center(i: int, j: int) -> tuple[float, float]:
    x = X0 + j * DX + (DX / 2 if i % 2 else 0)
    y = Y0 + i * DY
    return x, y

def hex_points(cx: float, cy: float) -> str:
    pts = []
    for k in range(6):
        ang = math.radians(60 * k + 30)
        pts.append(f"{cx + R * math.cos(ang):.1f},{cy + R * math.sin(ang):.1f}")
    return " ".join(pts)

# ── расстановка тайлов (по механикам игры) ──────────────────────────────────
WATER_TILES = {(i, 0) for i in range(ROWS)} | {(3, 1), (4, 1), (0, 8), (0, 9)}
CAMP_BLUE = {(8, 1), (9, 1)}
CAMP_GREEN = {(1, 8), (2, 8)}
KEY_TILES = {(5, 4), (5, 5)}
FORT_TILES = {(3, 3), (7, 6), (6, 2), (2, 5)}

UNITS = {
    "Люди": [(7, 2), (8, 2), (9, 2), (8, 3)],
    "Эльфы": [(1, 7), (2, 7), (3, 7), (4, 8)],
    "Зараженные": [(4, 6), (6, 7)],
    "Нежить": [(5, 2), (7, 3)],
}
ARTIFACTS = [(4, 5), (6, 5)]

def terrain(i: int, j: int) -> str:
    if (i, j) in WATER_TILES:
        return "water"
    if (i, j) in CAMP_BLUE or (i, j) in CAMP_GREEN:
        return "camp"
    if (i, j) in KEY_TILES:
        return "key"
    if (i, j) in FORT_TILES:
        return "fort"
    return "grass"

TILE_STYLE = {
    "grass": (GRASS_A, "#1f3320"),
    "water": (WATER, WATER_EDGE),
    "camp": (CAMP, "#6b7280"),
    "fort": (FORT, "#5c4630"),
    "key": (KEY, KEY_EDGE),
}

parts: list[str] = []
parts.append(
    f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" '
    f'width="{W}" height="{H}" role="img" '
    f'aria-label="Схема тактического поля OneLife: гексы, фракции, артефакты">'
)
parts.append(f'<rect width="{W}" height="{H}" fill="#0d1420"/>')
parts.append(
    '<rect x="40" y="60" width="570" height="505" rx="10" '
    'fill="#0b1120" stroke="#334155" stroke-width="2"/>'
)

# ── тайлы ────────────────────────────────────────────────────────────────────
for i in range(ROWS):
    for j in range(COLS):
        cx, cy = center(i, j)
        fill, stroke = TILE_STYLE[terrain(i, j)]
        opacity = "0.92" if terrain(i, j) == "grass" else "1"
        parts.append(
            f'<polygon points="{hex_points(cx, cy)}" fill="{fill}" '
            f'stroke="{stroke}" stroke-width="2" opacity="{opacity}"/>'
        )

# блики на воде
for (i, j) in sorted(WATER_TILES)[:6]:
    cx, cy = center(i, j)
    parts.append(
        f'<path d="M {cx - 12:.1f} {cy - 4:.1f} q 6 -5 12 0 q 6 5 12 0" '
        f'fill="none" stroke="#7dd3fc" stroke-width="1.5" opacity="0.5"/>'
    )

# укрепление — небольшой вал
for (i, j) in FORT_TILES:
    cx, cy = center(i, j)
    parts.append(
        f'<rect x="{cx - 10:.1f}" y="{cy - 10:.1f}" width="20" height="20" '
        f'rx="3" fill="none" stroke="#d9c7ab" stroke-width="2" opacity="0.8"/>'
    )

# ключевая точка — свечение
for (i, j) in KEY_TILES:
    cx, cy = center(i, j)
    parts.append(
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="12" fill="none" '
        f'stroke="{KEY_EDGE}" stroke-width="2" opacity="0.9"/>'
    )
    parts.append(
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="4" fill="{KEY_EDGE}"/>'
    )

# ── артефакты (ромбы) ────────────────────────────────────────────────────────
for (i, j) in ARTIFACTS:
    cx, cy = center(i, j)
    parts.append(
        f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="15" fill="#fbbf24" opacity="0.15"/>'
    )
    parts.append(
        f'<rect x="{cx - 8:.1f}" y="{cy - 8:.1f}" width="16" height="16" '
        f'fill="#fbbf24" stroke="#92400e" stroke-width="1.5" '
        f'transform="rotate(45 {cx:.1f} {cy:.1f})"/>'
    )

# ── флаги на лагерях ────────────────────────────────────────────────────────
for (i, j) in sorted(CAMP_BLUE) + sorted(CAMP_GREEN):
    cx, cy = center(i, j)
    parts.append(
        f'<line x1="{cx:.1f}" y1="{cy + 10:.1f}" x2="{cx:.1f}" y2="{cy - 14:.1f}" '
        f'stroke="#e5e7eb" stroke-width="2"/>'
    )
    parts.append(
        f'<polygon points="{cx:.1f},{cy - 14:.1f} {cx + 16:.1f},{cy - 9:.1f} '
        f'{cx:.1f},{cy - 4:.1f}" fill="#dc2626"/>'
    )

# ── юниты ────────────────────────────────────────────────────────────────────
def unit_glyph(faction: str, cx: float, cy: float) -> str:
    c = f"{cx:.1f}"
    cyf = f"{cy:.1f}"
    if faction == "Люди":  # меч
        return (
            f'<path d="M {float(c) - 6} {float(cyf) + 6} L {float(c) + 6} {float(cyf) - 6}" '
            f'stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>'
            f'<path d="M {float(c) - 4} {float(cyf) - 2} L {float(c) + 2} {float(cyf) - 8}" '
            f'stroke="#fff" stroke-width="2" stroke-linecap="round"/>'
        )
    if faction == "Эльфы":  # стрела
        return (
            f'<polygon points="{float(c) + 7},{float(cyf) - 7} {float(c) - 1},{float(cyf) - 1} '
            f'{float(c) + 1},{float(cyf) + 1}" fill="#fff"/>'
            f'<path d="M {float(c) - 6} {float(cyf) + 6} L {float(c) + 1} {float(cyf) - 1}" '
            f'stroke="#fff" stroke-width="2" stroke-linecap="round"/>'
        )
    if faction == "Зараженные":  # наросты
        return (
            f'<circle cx="{float(c) - 4}" cy="{float(cyf)}" r="2.6" fill="#fff"/>'
            f'<circle cx="{float(c) + 3}" cy="{float(cyf) - 4}" r="2.2" fill="#fff"/>'
            f'<circle cx="{float(c) + 4}" cy="{float(cyf) + 4}" r="1.8" fill="#fff"/>'
        )
    # Нежить — череп
    return (
        f'<circle cx="{float(c)}" cy="{float(cyf) - 1}" r="4.6" fill="#fff"/>'
        f'<rect x="{float(c) - 3}" y="{float(cyf) + 2}" width="6" height="4" '
        f'rx="1.5" fill="#fff"/>'
        f'<circle cx="{float(c) - 1.8}" cy="{float(cyf) - 1.5}" r="1.2" fill="#334155"/>'
        f'<circle cx="{float(c) + 1.8}" cy="{float(cyf) - 1.5}" r="1.2" fill="#334155"/>'
    )

for faction, tiles in UNITS.items():
    color = FACTIONS[faction]
    for (i, j) in tiles:
        cx, cy = center(i, j)
        parts.append(
            f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="14" fill="{color}" '
            f'stroke="#f9fafb" stroke-width="2.5"/>'
        )
        parts.append(unit_glyph(faction, cx, cy))

# ── табло день/ночь ──────────────────────────────────────────────────────────
parts.append(
    '<rect x="640" y="70" width="240" height="64" rx="10" '
    'fill="#1f2937" stroke="#4b5563" stroke-width="2"/>'
)
parts.append('<line x1="760" y1="78" x2="760" y2="126" stroke="#4b5563" stroke-width="2"/>')
# солнце (день, активная фаза)
parts.append('<circle cx="700" cy="102" r="14" fill="#fbbf24"/>')
for k in range(8):
    ang = math.radians(45 * k)
    x1, y1 = 700 + 18 * math.cos(ang), 102 + 18 * math.sin(ang)
    x2, y2 = 700 + 24 * math.cos(ang), 102 + 24 * math.sin(ang)
    parts.append(
        f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" '
        f'stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>'
    )
# луна (ночь)
parts.append('<circle cx="820" cy="102" r="13" fill="#cbd5e1"/>')
parts.append('<circle cx="825" cy="98" r="11" fill="#1f2937"/>')

# ── легенда фракций ──────────────────────────────────────────────────────────
parts.append(
    '<rect x="640" y="150" width="240" height="178" rx="10" '
    'fill="#1f2937" stroke="#4b5563" stroke-width="2"/>'
)
parts.append(
    '<text x="652" y="176" font-family="DejaVu Sans, Arial, sans-serif" '
    'font-size="15" fill="#9ca3af">Фракции</text>'
)
y = 205
for name, color in FACTIONS.items():
    parts.append(f'<circle cx="663" cy="{y - 5}" r="8" fill="{color}"/>')
    parts.append(
        f'<text x="680" y="{y}" font-family="DejaVu Sans, Arial, sans-serif" '
        f'font-size="14" fill="#e5e7eb">{name}</text>'
    )
    y += 30

# ── подпись ──────────────────────────────────────────────────────────────────
parts.append(
    '<text x="876" y="372" text-anchor="end" font-family="DejaVu Sans, Arial, sans-serif" '
    'font-size="26" font-weight="bold" fill="#e5e7eb">OneLife</text>'
)
parts.append(
    '<text x="876" y="396" text-anchor="end" font-family="DejaVu Sans, Arial, sans-serif" '
    'font-size="13" fill="#9ca3af">тактическое поле</text>'
)
parts.append(
    '<text x="876" y="560" text-anchor="end" font-family="DejaVu Sans, Arial, sans-serif" '
    'font-size="12" fill="#6b7280">8 победных очков — победа</text>'
)
parts.append("</svg>")

svg = "\n".join(parts)
OUT.write_text(svg, encoding="utf-8")

# самопроверка: валидный XML и юниты не стоят на воде
ET.fromstring(svg)
for faction, tiles in UNITS.items():
    for (i, j) in tiles:
        assert terrain(i, j) in ("grass", "fort", "key", "camp"), (faction, i, j)

print(f"saved: {OUT} ({OUT.stat().st_size} bytes)")
print("units:", {f: len(t) for f, t in UNITS.items()})
print("OK")
