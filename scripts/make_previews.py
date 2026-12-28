#!/usr/bin/env python3
"""Миниатюры фото прототипа для VLM-анализа (быстрее и дешевле полных копий)."""
import os
from PIL import Image

SRC = os.path.join(os.path.dirname(__file__), "..", "photos-src")
DST = os.path.join(SRC, "previews")
os.makedirs(DST, exist_ok=True)

for name in sorted(os.listdir(SRC)):
    if not name.startswith("photo-") or not name.endswith(".bin"):
        continue
    path = os.path.join(SRC, name)
    with Image.open(path) as im:
        im = im.convert("RGB")
        im.thumbnail((640, 640))
        out = os.path.join(DST, name.replace(".bin", ".jpg"))
        im.save(out, "JPEG", quality=70)
        print(out, im.size)
