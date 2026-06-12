"""Pillow renderers for the five plate motifs.

Simplified ports of the site's p5.js algorithms, deterministic per seed.
Used by the poster generator, the OG cards and the document motifs.
"""

from __future__ import annotations

import math
import random

from PIL import Image, ImageDraw

from .palette import hex_to_rgb


def _rgba(hex_color: str, alpha: int) -> tuple[int, int, int, int]:
    r, g, b = hex_to_rgb(hex_color)
    return (r, g, b, alpha)


class ValueNoise:
    """Smooth 2-D value noise, two octaves — enough wind for a poster."""

    def __init__(self, rng: random.Random, cells: int = 24) -> None:
        self.cells = cells
        self.grid = [
            [rng.random() for _ in range(cells + 2)] for _ in range(cells + 2)
        ]

    def _at(self, gx: int, gy: int) -> float:
        return self.grid[gy % (self.cells + 2)][gx % (self.cells + 2)]

    def sample(self, x: float, y: float) -> float:
        gx, gy = int(x), int(y)
        fx, fy = x - gx, y - gy
        sx = fx * fx * (3 - 2 * fx)
        sy = fy * fy * (3 - 2 * fy)
        top = self._at(gx, gy) * (1 - sx) + self._at(gx + 1, gy) * sx
        bottom = self._at(gx, gy + 1) * (1 - sx) + self._at(gx + 1, gy + 1) * sx
        return top * (1 - sy) + bottom * sy

    def octaves(self, x: float, y: float) -> float:
        return 0.7 * self.sample(x, y) + 0.3 * self.sample(x * 2.7, y * 2.7)


def weighted_ink(rng: random.Random, inks: list[str]) -> str:
    if rng.random() < 0.45:
        return inks[0]
    return inks[rng.randint(1, len(inks) - 1)]


def render_flow(
    img: Image.Image,
    rect: tuple[int, int, int, int],
    inks: list[str],
    rng: random.Random,
    strokes: int = 2600,
) -> None:
    draw = ImageDraw.Draw(img, "RGBA")
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    unit = min(w, h) / 1200
    noise = ValueNoise(rng)
    step = 5.0 * unit
    # Low-frequency currents and long streamlines: wind, not scribble.
    freq = noise.cells * 0.35
    for _ in range(strokes):
        x = rng.uniform(x0, x1)
        y = rng.uniform(y0, y1)
        ink = weighted_ink(rng, inks)
        alpha = rng.randint(20, 44)
        width = max(1, round(rng.uniform(0.7, 1.8) * unit))
        steps = rng.randint(30, 90)
        for _ in range(steps):
            angle = noise.octaves(
                (x - x0) / w * freq,
                (y - y0) / h * freq,
            ) * math.tau * 2.0
            nx = x + math.cos(angle) * step
            ny = y + math.sin(angle) * step
            if not (x0 <= nx <= x1 and y0 <= ny <= y1):
                break
            draw.line([x, y, nx, ny], fill=_rgba(ink, alpha), width=width)
            x, y = nx, ny


def render_waves(
    img: Image.Image,
    rect: tuple[int, int, int, int],
    inks: list[str],
    rng: random.Random,
    sources: int = 3,
    cell: int = 6,
    frequency: float = 1.4,
) -> None:
    draw = ImageDraw.Draw(img)
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    unit = min(w, h) / 1200
    k = frequency * 0.05 / max(unit, 0.2)
    pts = [
        (
            rng.uniform(x0 + 0.2 * w, x1 - 0.2 * w),
            rng.uniform(y0 + 0.2 * h, y1 - 0.2 * h),
            rng.uniform(0, math.tau),
        )
        for _ in range(sources)
    ]
    bands = 7
    fill = 0.42
    # One dominant ink; the second and third appear only on chosen ridges —
    # a printmaker's second pass, not a rainbow.
    band_inks = [inks[0], inks[0], inks[1], inks[0], inks[0], inks[2], inks[0]]
    for yy in range(y0, y1, cell):
        for xx in range(x0, x1, cell):
            v = sum(
                math.sin(math.hypot(xx - sx, yy - sy) * k + ph)
                for sx, sy, ph in pts
            ) / sources
            band = (v * 0.5 + 0.5) * bands
            if band % 1 < fill:
                ink = band_inks[int(band) % bands]
                draw.rectangle([xx, yy, xx + cell, yy + cell], fill=ink)


def render_subdivision(
    img: Image.Image,
    rect: tuple[int, int, int, int],
    inks: list[str],
    rng: random.Random,
    depth: int = 5,
) -> None:
    draw = ImageDraw.Draw(img, "RGBA")
    x0, y0, x1, y1 = rect
    unit = min(x1 - x0, y1 - y0) / 1200
    gutter = 5 * unit

    def plan(x: float, y: float, w: float, h: float, level: int) -> None:
        min_side = 60 * unit
        if level >= depth or (level > 1 and rng.random() < 0.16) or (
            w < min_side and h < min_side
        ):
            r = rng.random()
            ink = weighted_ink(rng, inks)
            if r < 0.26:
                draw.rectangle([x, y, x + w, y + h], fill=ink)
            elif r < 0.56:
                gap = rng.uniform(6, 12) * unit
                yy = y + gap
                while yy < y + h:
                    draw.line([x, yy, x + w, yy], fill=_rgba(ink, 210),
                              width=max(1, round(1.6 * unit)))
                    yy += gap
            elif r < 0.74:
                draw.rectangle([x, y, x + w, y + h], outline=_rgba(ink, 190),
                               width=max(1, round(1.8 * unit)))
            return
        vertical = w > h if w != h else rng.random() < 0.5
        t = min(0.8, max(0.2, 0.5 + (rng.random() - 0.5) * 0.45))
        if vertical:
            cut = w * t
            plan(x, y, cut - gutter / 2, h, level + 1)
            plan(x + cut + gutter / 2, y, w - cut - gutter / 2, h, level + 1)
        else:
            cut = h * t
            plan(x, y, w, cut - gutter / 2, level + 1)
            plan(x, y + cut + gutter / 2, w, h - cut - gutter / 2, level + 1)

    plan(x0, y0, x1 - x0, y1 - y0, 0)


def render_drift(
    img: Image.Image,
    rect: tuple[int, int, int, int],
    inks: list[str],
    rng: random.Random,
    grains: int = 420,
    steps: int = 280,
) -> None:
    draw = ImageDraw.Draw(img, "RGBA")
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    unit = min(w, h) / 1200
    noise = ValueNoise(rng)
    particles = [
        {
            "x": rng.uniform(x0, x1),
            "y": rng.uniform(y0 - 0.1 * h, y0 + 0.66 * h),
            "vx": rng.uniform(-0.3, 0.3) * unit,
            "vy": rng.uniform(0, 0.6) * unit,
            "ink": weighted_ink(rng, inks),
            "w": max(1, round(rng.uniform(1.0, 2.4) * unit)),
        }
        for _ in range(grains)
    ]
    for step in range(steps):
        for g in particles:
            lateral = (
                noise.octaves(
                    (g["x"] - x0) / w * 18, (g["y"] - y0) / h * 18 + step * 0.01
                ) - 0.5
            ) * 1.6 * unit
            depth = (g["y"] - y0) / h
            g["vx"] = (g["vx"] + lateral) * 0.92
            g["vy"] = (g["vy"] + 0.5 * unit * (1 - 0.75 * depth * depth)) * 0.9
            nx, ny = g["x"] + g["vx"], g["y"] + g["vy"]
            draw.line([g["x"], g["y"], nx, ny], fill=_rgba(g["ink"], 20),
                      width=g["w"])
            g["x"] = x0 + (nx - x0) % w
            g["y"] = min(ny, y1 - 2 * unit)


def render_orbits(
    img: Image.Image,
    rect: tuple[int, int, int, int],
    inks: list[str],
    rng: random.Random,
    rotors: int = 3,
    steps: int = 2200,
) -> None:
    draw = ImageDraw.Draw(img, "RGBA")
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    unit = min(w, h) / 1200
    cx, cy = x0 + w / 2, y0 + h / 2
    max_r = min(w, h) * 0.42
    remaining = max_r
    chain = []
    for i in range(rotors):
        radius = remaining if i == rotors - 1 else remaining * rng.uniform(0.4, 0.65)
        remaining -= radius
        chain.append(
            {
                "radius": radius,
                "freq": (rng.randint(1, 7) + (rng.random() - 0.5) * 0.12)
                * (1 if rng.random() < 0.5 else -1),
                "phase": rng.uniform(0, math.tau),
            }
        )
    dt = 0.012
    damping = 0.12 / steps
    prev = None
    for step in range(steps):
        t = step * dt
        decay = math.exp(-damping * t * 60)
        x = cx + sum(r["radius"] * decay * math.cos(r["freq"] * t + r["phase"]) for r in chain)
        y = cy + sum(r["radius"] * decay * math.sin(r["freq"] * t + r["phase"]) for r in chain)
        if prev:
            ink = inks[int(step / steps * len(inks) * 1.999) % len(inks)]
            draw.line([prev[0], prev[1], x, y], fill=_rgba(ink, 105),
                      width=max(1, round(1.2 * unit)))
        prev = (x, y)


RENDERERS = {
    "flow-field": render_flow,
    "particle-drift": render_drift,
    "subdivision": render_subdivision,
    "interference": render_waves,
    "orbits": render_orbits,
}
