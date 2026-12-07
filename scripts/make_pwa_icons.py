#!/usr/bin/env python3
"""Генерирует PWA-иконки из public/favicon.svg.

Обычные: icon-192.png, icon-512.png (как есть, скруглённый квадрат).
Полноформатные (без прозрачных углов): maskable-512.png, apple-touch-icon.png —
iOS и Android сами скругляют углы, фон должен заливать весь квадрат.
"""
import cairosvg
from PIL import Image
import io
import os

SRC = "/home/z/my-project/public/favicon.svg"
OUT_DIR = "/home/z/my-project/public/icons"
BG = (28, 33, 40)  # #1c2128 — как фон иконки в SVG

os.makedirs(OUT_DIR, exist_ok=True)


def render_png(size: int) -> Image.Image:
    """Рендерит SVG в PNG заданного размера (RGBA)."""
    png = cairosvg.svg2png(url=SRC, output_width=size, output_height=size)
    return Image.open(io.BytesIO(png)).convert("RGBA")


def full_bleed(size: int) -> Image.Image:
    """Иконка на сплошном квадратном фоне (для maskable / apple-touch)."""
    icon = render_png(size)
    canvas = Image.new("RGBA", (size, size), BG + (255,))
    canvas.alpha_composite(icon)
    return canvas


# Обычные иконки (прозрачные углы допустимы)
render_png(192).save(os.path.join(OUT_DIR, "icon-192.png"))
render_png(512).save(os.path.join(OUT_DIR, "icon-512.png"))
# Полноформатные
full_bleed(512).save(os.path.join(OUT_DIR, "maskable-512.png"))
full_bleed(180).save(os.path.join(OUT_DIR, "apple-touch-icon.png"))

for name in sorted(os.listdir(OUT_DIR)):
    p = os.path.join(OUT_DIR, name)
    im = Image.open(p)
    print(f"{name}: {im.size[0]}x{im.size[1]}, {os.path.getsize(p)} bytes")
