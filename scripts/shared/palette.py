"""Theme ink values for the asset pipeline.

Mirrors the design tokens in src/app/globals.css — if a theme changes there,
update it here as well (noted in the site colophon).
"""

THEMES = {
    "gallery": {
        "background": "#f7f4ee",
        "foreground": "#1c1a16",
        "muted": "#ece7dc",
        "muted_foreground": "#686052",
        "accent": "#c9401a",
        "border": "#ddd6c8",
        "canvas": "#f2eee4",
        "inks": ["#1c1a16", "#c9401a", "#d9a441", "#3e5c76", "#8a8775"],
    },
    "darkroom": {
        "background": "#141210",
        "foreground": "#eae4da",
        "muted": "#262220",
        "muted_foreground": "#a39a8e",
        "accent": "#ff4f38",
        "border": "#2e2a26",
        "canvas": "#0e0d0b",
        "inks": ["#eae4da", "#ff4f38", "#ffb03a", "#c26a4a", "#8c8478"],
    },
    "blueprint": {
        "background": "#0f2742",
        "foreground": "#dcebf7",
        "muted": "#1b3a57",
        "muted_foreground": "#93b7d0",
        "accent": "#57c7e8",
        "border": "#24496b",
        "canvas": "#0b1f35",
        "inks": ["#dcebf7", "#57c7e8", "#e8c268", "#6fa8c9", "#ffffff"],
    },
    "riso": {
        "background": "#f8f3e6",
        "foreground": "#23211c",
        "muted": "#efe7d2",
        "muted_foreground": "#6e6856",
        "accent": "#d81b74",
        "border": "#dfd5bb",
        "canvas": "#f3ecdb",
        "inks": ["#2247c5", "#f23d8f", "#ff6c2f", "#00a95c", "#23211c"],
    },
    "ultraviolet": {
        "background": "#160f2b",
        "foreground": "#e9e3f8",
        "muted": "#281c47",
        "muted_foreground": "#ab9fc9",
        "accent": "#c8f94a",
        "border": "#352757",
        "canvas": "#100a22",
        "inks": ["#c8f94a", "#9d7bff", "#ff5edb", "#5ee6ff", "#e9e3f8"],
    },
}

# Anthropic brand (brand-guidelines skill) — used only by branded artifacts.
BRAND = {
    "dark": "#141413",
    "light": "#faf9f5",
    "mid_gray": "#b0aea5",
    "light_gray": "#e8e6dc",
    "orange": "#d97757",
    "blue": "#6a9bcc",
    "green": "#788c5d",
}

ALGORITHMS = [
    ("01", "flow-field", "Flow Field", "Поле потока",
     "Ten thousand strokes following an invisible wind.",
     "Десять тысяч штрихов вслед невидимому ветру."),
    ("02", "particle-drift", "Particle Drift", "Дрейф частиц",
     "Slow snowfall of luminous grains.",
     "Медленный снегопад светящихся зёрен."),
    ("03", "subdivision", "Subdivision", "Разбиение",
     "A page that keeps cutting itself in half.",
     "Страница, которая всё время режет себя пополам."),
    ("04", "interference", "Interference", "Интерференция",
     "Two waves arguing on one sheet.",
     "Две волны спорят на одном листе."),
    ("05", "orbits", "Orbits", "Орбиты",
     "Satellites sketching their own trajectories.",
     "Спутники, зарисовывающие собственные траектории."),
]


def hex_to_rgb(value: str) -> tuple[int, int, int]:
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]
