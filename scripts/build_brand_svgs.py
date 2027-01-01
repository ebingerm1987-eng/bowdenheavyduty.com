#!/usr/bin/env python3
"""Build the Bowden Heavy Duty slogan graphics from the repo's own font files.

Every piece of text is converted to vector outlines (Archivo Black for display,
Inter 700 for the small caps lines), so the graphics render identically on every
device — including as CSS background images, where web fonts are not available.
The mark is the owner's real logo (assets/photos/logo/bowden-heavy-duty-real-logo.webp),
embedded as a small PNG so each SVG is self-contained.

Outputs:
  assets/slogan-lockup.svg   horizontal slogan lockup used by .page-hero-bg.bhd-branded
  assets/slogan-card.svg     1200x630 shareable slogan card (social posts, GBP, print)

Optional dev tooling, not part of CI (run only when the slogan, logo, or fonts change):
  python3 -m venv /tmp/fontenv && /tmp/fontenv/bin/pip install fonttools brotli uharfbuzz
  (ImageMagick `convert` is used once to downscale the logo WebP to an embedded PNG)
  /tmp/fontenv/bin/python scripts/build_brand_svgs.py
  node scripts/render_brand_pngs.cjs      # rasterizes the PNG copies with @resvg/resvg-js
"""
from __future__ import annotations

import base64
from io import BytesIO
from pathlib import Path
import subprocess
import sys
import tempfile

try:
    import uharfbuzz as hb
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.pens.transformPen import TransformPen
    from fontTools.ttLib import TTFont
    from fontTools.varLib.instancer import instantiateVariableFont
except ImportError as exc:  # pragma: no cover - tooling guard
    sys.exit(f"missing dependency ({exc}); see the docstring for the venv one-liner")

ROOT = Path(__file__).resolve().parents[1]
FONTS = ROOT / "assets" / "fonts"
ASSETS = ROOT / "assets"
REAL_LOGO = ASSETS / "photos" / "logo" / "bowden-heavy-duty-real-logo.webp"

SLOGAN = "We\u2019re already on the way."
BRAND = "Bowden Heavy Duty"

# Site palette (assets/style.css :root)
WHITE = "#ffffff"
RED = "#dc2626"
AMBER = "#fbbf24"
SLATE = "#94a3b8"
NAVY = "#111827"


def fmt(value: float) -> str:
    text = f"{value:.2f}".rstrip("0").rstrip(".")
    return "0" if text in ("-0", "") else text


class Face:
    """A static font face that can shape text (HarfBuzz) and emit SVG outlines (fontTools)."""

    def __init__(self, filename: str, variations: dict | None = None):
        font = TTFont(FONTS / filename)
        if variations and "fvar" in font:
            font = instantiateVariableFont(font, variations, inplace=False)
        font.flavor = None  # woff2 -> plain sfnt so HarfBuzz can read it
        buffer = BytesIO()
        font.save(buffer)
        data = buffer.getvalue()
        self.font = TTFont(BytesIO(data))
        self.upm = self.font["head"].unitsPerEm
        self.glyph_order = self.font.getGlyphOrder()
        self.glyph_set = self.font.getGlyphSet()
        self.hb_font = hb.Font(hb.Face(data))
        self.hb_font.scale = (self.upm, self.upm)
        hb.ot_font_set_funcs(self.hb_font)

    def measure(self, text: str, size: float, tracking: float = 0.0) -> float:
        return self.text_path(text, size, 0, 0, tracking)[1]

    def text_path(self, text: str, size: float, x: float, y: float, tracking: float = 0.0):
        """Return (svg_path_d, advance_width) for `text` with its baseline at (x, y)."""
        buf = hb.Buffer()
        buf.add_str(text)
        buf.guess_segment_properties()
        hb.shape(self.hb_font, buf, {"kern": True, "liga": True})
        scale = size / self.upm
        pen = SVGPathPen(self.glyph_set, ntos=fmt)
        cursor = x
        for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
            name = self.glyph_order[info.codepoint]
            transform = (scale, 0, 0, -scale, cursor + pos.x_offset * scale, y - pos.y_offset * scale)
            self.glyph_set[name].draw(TransformPen(pen, transform))
            cursor += pos.x_advance * scale + tracking
        width = cursor - x - (tracking if text else 0)
        return pen.getCommands(), width

    def fit(self, text: str, size: float, max_width: float, tracking: float = 0.0) -> float:
        """Largest size <= `size` whose advance width fits in max_width."""
        width = self.measure(text, size, tracking)
        return size if width <= max_width else round(size * max_width / width, 2)


def path(d: str, fill: str, extra: str = "") -> str:
    return f'<path d="{d}" fill="{fill}"{extra}/>'


def logo_data_uri(pixels: int = 192) -> str:
    """The real logo, downscaled and palette-quantized (about 8 KB) for embedding."""
    with tempfile.TemporaryDirectory() as tmp:
        out = Path(tmp) / "logo.png"
        subprocess.run(
            ["convert", str(REAL_LOGO), "-resize", f"{pixels}x{pixels}", "-strip", "-colors", "64", f"PNG8:{out}"],
            check=True,
        )
        return "data:image/png;base64," + base64.b64encode(out.read_bytes()).decode("ascii")


def logo(x: float, y: float, size: float, data_uri: str) -> str:
    return f'<image href="{data_uri}" x="{fmt(x)}" y="{fmt(y)}" width="{fmt(size)}" height="{fmt(size)}"/>'


def build_lockup(display: Face, caps: Face, logo_uri: str) -> tuple[str, int, int]:
    height = 132
    logo_size = 96
    text_x = 16 + logo_size + 22

    slogan_size = 36
    slogan_d, slogan_w = display.text_path(SLOGAN, slogan_size, text_x, 68, tracking=-0.3)

    caps_size = 12
    caps_tracking = caps_size * 0.14
    brand_d, brand_w = caps.text_path(BRAND.upper(), caps_size, text_x, 108, caps_tracking)
    gap = 12
    tag_x = text_x + brand_w + gap
    tag_d, tag_w = caps.text_path("24/7 MOBILE HEAVY-DUTY REPAIR", caps_size, tag_x, 108, caps_tracking)

    width = int(round(max(text_x + slogan_w, tag_x + tag_w) + 22))
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" '
        f'aria-labelledby="bhd-slogan-title">'
        f"<title id=\"bhd-slogan-title\">Bowden Heavy Duty — We're already on the way. 24/7 mobile heavy-duty repair.</title>"
        + logo(16, 18, logo_size, logo_uri)
        + path(slogan_d, WHITE)
        + f'<rect x="{fmt(text_x)}" y="84" width="30" height="4" rx="2" fill="{RED}"/>'
        + path(brand_d, AMBER)
        + path(tag_d, SLATE)
        + "</svg>\n"
    )
    return svg, width, height


def build_card(display: Face, caps: Face, logo_uri: str) -> str:
    width, height = 1200, 630
    margin = 80
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" width="{width}" height="{height}" '
        'role="img" aria-labelledby="bhd-card-title">',
        "<title id=\"bhd-card-title\">Bowden Heavy Duty — We're already on the way. 24/7 mobile heavy-duty repair, "
        "dispatched from Youngstown, FL along I-10 from Pensacola to Tallahassee. Call (850) 740-8081.</title>",
        "<defs>"
        '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b1019"/><stop offset="1" stop-color="#172332"/></linearGradient>'
        '<radialGradient id="glow" cx="0.86" cy="0.58" r="0.5"><stop offset="0" stop-color="#b6302b" stop-opacity="0.26"/><stop offset="1" stop-color="#b6302b" stop-opacity="0"/></radialGradient>'
        '<pattern id="hatch" width="52" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">'
        '<rect width="1" height="52" fill="#edbd68" fill-opacity="0.07"/></pattern>'
        "</defs>",
        f'<rect width="{width}" height="{height}" fill="url(#bg)"/>',
        f'<rect width="{width}" height="{height}" fill="url(#hatch)"/>',
        f'<rect width="{width}" height="{height}" fill="url(#glow)"/>',
        f'<rect x="0" y="0" width="{width}" height="8" fill="{RED}"/>',
    ]

    # Header lockup, same as the site header: real logo + brand name + tagline
    logo_size = 92
    parts.append(logo(margin, 56, logo_size, logo_uri))
    name_x = margin + logo_size + 24
    name_d, _ = display.text_path(BRAND, 34, name_x, 104, tracking=-0.5)
    parts.append(path(name_d, WHITE))
    tag_d, _ = caps.text_path("MOBILE HEAVY-DUTY REPAIR", 14, name_x, 132, 14 * 0.18)
    parts.append(path(tag_d, SLATE))

    # Slogan, two lines, with a red rule on the left
    max_w = width - margin - 112 - margin
    line1, line2 = "We\u2019re already", "on the way."
    size = min(display.fit(line1, 112, max_w, -1.5), display.fit(line2, 112, max_w, -1.5))
    base1, base2 = 352, 352 + size * 1.02
    parts.append(f'<rect x="{margin}" y="{fmt(base1 - size * 0.72)}" width="10" height="{fmt(base2 - base1 + size * 0.72)}" fill="{RED}"/>')
    d1, _ = display.text_path(line1, size, margin + 32, base1, tracking=-1.5)
    d2, _ = display.text_path(line2, size, margin + 32, base2, tracking=-1.5)
    parts.append(path(d1, WHITE))
    parts.append(path(d2, AMBER))

    # Footer: dispatch line left, coverage line right
    label_d, _ = caps.text_path("24/7 DISPATCH", 15, margin, 548, 15 * 0.2)
    parts.append(path(label_d, AMBER))
    phone_d, _ = display.text_path("(850) 740-8081", 40, margin - 1, 592, tracking=-0.5)
    parts.append(path(phone_d, WHITE))
    coverage = "YOUNGSTOWN, FL  \u00b7  I-10 PENSACOLA TO TALLAHASSEE"
    cov_w = caps.measure(coverage, 15, 15 * 0.14)
    cov_d, _ = caps.text_path(coverage, 15, width - margin - cov_w, 588, 15 * 0.14)
    parts.append(path(cov_d, SLATE))

    parts.append("</svg>\n")
    return "".join(parts)


def main() -> None:
    display = Face("archivo-black-v5.3.1-latin-400-normal.woff2")
    caps = Face("inter-v5.3.1-latin-wght-normal.woff2", {"wght": 700})

    logo_uri = logo_data_uri()

    lockup, width, height = build_lockup(display, caps, logo_uri)
    (ASSETS / "slogan-lockup.svg").write_text(lockup, encoding="utf-8")
    (ASSETS / "slogan-card.svg").write_text(build_card(display, caps, logo_uri), encoding="utf-8")
    print(f"wrote assets/slogan-lockup.svg ({width}x{height}, aspect-ratio {width} / {height}) and assets/slogan-card.svg (1200x630)")


if __name__ == "__main__":
    main()
