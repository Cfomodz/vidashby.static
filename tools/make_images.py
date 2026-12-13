#!/usr/bin/env python3
"""Optional helper: regenerates the procedural wallpapers, brand icons,
avatar and Open Graph image under docs/assets and docs/.

The site does not need this to be served; the generated files are committed.
Requires Python 3 with Pillow and NumPy. Run from anywhere:

    python3 tools/make_images.py
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "docs")
WP = os.path.join(ROOT, "assets", "wallpapers")
BRAND = os.path.join(ROOT, "assets", "brand")

MONO_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
SANS_BOLD = "/usr/share/fonts/opentype/inter/Inter-Bold.otf"
SANS = "/usr/share/fonts/opentype/inter/Inter-Medium.otf"


def font(path, size, fallback=None):
    for p in (path, fallback):
        if p and os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def hexrgb(h):
    h = h.lstrip("#")
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], dtype=np.float32)


def ramp(t, stops):
    """Map t in [0,1] through a list of (pos, hex) colour stops."""
    out = np.zeros(t.shape + (3,), dtype=np.float32)
    pos = [p for p, _ in stops]
    cols = [hexrgb(c) for _, c in stops]
    t = np.clip(t, 0, 1)
    for i in range(len(stops) - 1):
        a, b = pos[i], pos[i + 1]
        m = (t >= a) & (t <= b)
        k = ((t - a) / max(b - a, 1e-6))[m]
        k = k * k * (3 - 2 * k)
        out[m] = cols[i] * (1 - k[:, None]) + cols[i + 1] * k[:, None]
    return out


def fluid(w, h, seed, freq=2.2, warp=0.55, octaves=4, swirl=0.0, bands=3.0, stops=None,
          glow=None, angle=0.0):
    rng = np.random.default_rng(seed)
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    s = 1.0 / h
    x = (xs - w / 2) * s
    y = (ys - h / 2) * s
    ca, sa = np.cos(angle), np.sin(angle)
    x, y = x * ca - y * sa, x * sa + y * ca
    if swirl:
        r = np.sqrt(x * x + y * y)
        th = swirl * np.exp(-r * 1.6)
        c, d = np.cos(th), np.sin(th)
        x, y = x * c - y * d, x * d + y * c
    qx, qy = x.copy(), y.copy()
    f = freq
    amp = warp
    for _ in range(octaves):
        p1, p2, p3, p4 = rng.uniform(0, 6.283, 4)
        nx = qx + amp * np.sin(f * qy + p1) * np.cos(f * 0.7 * qx + p2)
        ny = qy + amp * np.cos(f * qx + p3) * np.sin(f * 0.8 * qy + p4)
        qx, qy = nx, ny
        f *= 1.7
        amp *= 0.5
    v = 0.5 + 0.5 * np.sin(bands * qx + 1.3 * qy + rng.uniform(0, 6.28))
    v2 = 0.5 + 0.5 * np.sin(bands * 0.6 * qy - 0.8 * qx + rng.uniform(0, 6.28))
    t = 0.65 * v + 0.35 * v2
    t = t ** 1.6
    img = ramp(t, stops)
    if glow:
        sheen = np.clip((v - 0.86) / 0.14, 0, 1) ** 2
        img = img + sheen[..., None] * hexrgb(glow) * 0.55
    # vignette-ish falloff baked in, keeps the image dark
    r = np.sqrt((xs / w - 0.5) ** 2 * 1.2 + (ys / h - 0.5) ** 2)
    img *= (1.0 - 0.55 * np.clip(r * 1.25, 0, 1) ** 1.8)[..., None]
    # light grain to prevent banding
    img += rng.normal(0, 1.6, img.shape[:2])[..., None]
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), "RGB")


WALLPAPERS = [
    # id, name, seed, kwargs
    ("abyss", "Abyss", 11, dict(freq=2.0, warp=0.6, bands=3.2, swirl=1.2,
        stops=[(0, "#03060f"), (0.45, "#0a1a3d"), (0.8, "#1d4fa8"), (1, "#5d9bff")], glow="#7fb2ff")),
    ("tidewater", "Tidewater", 23, dict(freq=1.4, warp=0.35, bands=5.0, angle=0.35,
        stops=[(0, "#020812"), (0.5, "#0b2547"), (0.85, "#1f6aa8"), (1, "#7ac8ff")], glow="#9ad8ff")),
    ("riptide", "Riptide", 37, dict(freq=2.6, warp=0.7, bands=2.6, swirl=3.0,
        stops=[(0, "#020a0e"), (0.6, "#05242c"), (0.9, "#0c5f6a"), (1, "#3fb8b0")], glow="#8ff5ea")),
    ("ember", "Ember", 41, dict(freq=2.2, warp=0.6, bands=3.0, angle=-0.4,
        stops=[(0, "#0c0204"), (0.5, "#3a0710"), (0.85, "#a3162a"), (1, "#ff6a5a")], glow="#ff9a7a")),
    ("orchid", "Orchid", 53, dict(freq=1.8, warp=0.5, bands=3.6, swirl=1.8,
        stops=[(0, "#0d030b"), (0.5, "#3c0c35"), (0.85, "#b23a8c"), (1, "#ff9ad6")], glow="#ffc2e6")),
    ("nebula", "Nebula", 67, dict(freq=2.4, warp=0.75, bands=2.8, angle=0.9,
        stops=[(0, "#05020c"), (0.6, "#170834"), (0.9, "#4c2196"), (1, "#a37ff0")], glow="#d9c2ff")),
    ("midnight", "Midnight", 71, dict(freq=1.2, warp=0.4, bands=6.0, angle=-0.2,
        stops=[(0, "#02030a"), (0.55, "#0a1230"), (0.88, "#28408c"), (1, "#8aa4ff")], glow="#b5c6ff")),
    ("trench", "Trench", 89, dict(freq=2.0, warp=0.7, bands=3.4, swirl=-2.2,
        stops=[(0, "#01070a"), (0.45, "#062a36"), (0.8, "#0d6480"), (1, "#4fc4e1")], glow="#7fe0f5")),
    ("dusk", "Dusk", 97, dict(freq=1.9, warp=0.65, bands=3.4, angle=0.5,
        stops=[(0, "#08040f"), (0.45, "#24103d"), (0.75, "#7a1f5c"), (1, "#ff7a8a")], glow="#ffb0a0")),
]


def dominant(img):
    small = img.resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    return "#%02x%02x%02x" % small


def make_wallpapers():
    os.makedirs(WP, exist_ok=True)
    out = []
    for wid, name, seed, kw in WALLPAPERS:
        img = fluid(1920, 1080, seed, **kw)
        img.save(os.path.join(WP, wid + ".jpg"), "JPEG", quality=80, optimize=True, progressive=True)
        th = img.resize((480, 270), Image.LANCZOS)
        th.save(os.path.join(WP, wid + "-thumb.jpg"), "JPEG", quality=72, optimize=True, progressive=True)
        out.append((wid, name, dominant(img)))
        print("wallpaper", wid, dominant(img))
    return out


def rounded_mask(size, radius):
    m = Image.new("L", (size, size), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
    return m


def draw_centered(draw, box, text, fnt, fill):
    l, t, r, b = draw.textbbox((0, 0), text, font=fnt)
    x = box[0] + (box[2] - box[0] - (r - l)) / 2 - l
    y = box[1] + (box[3] - box[1] - (b - t)) / 2 - t
    draw.text((x, y), text, font=fnt, fill=fill)


def app_icon(size, safe=False):
    """'DA' in green on a near-black rounded square."""
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    bg = Image.new("RGBA", (s, s), (13, 16, 19, 255))
    # subtle top sheen
    g = Image.linear_gradient("L").resize((s, s)).point(lambda v: int((255 - v) * 0.10))
    sheen = Image.new("RGBA", (s, s), (255, 255, 255, 0))
    sheen.putalpha(g)
    bg = Image.alpha_composite(bg, sheen)
    radius = 0 if safe else int(s * 0.22)
    img.paste(bg, (0, 0), rounded_mask(s, radius) if radius else None)
    d = ImageDraw.Draw(img)
    fnt = font(MONO_BOLD, int(s * (0.36 if safe else 0.46)))
    draw_centered(d, (0, 0, s, s), "DA", fnt, (61, 220, 151, 255))
    return img.resize((size, size), Image.LANCZOS)


def avatar(size=256):
    s = size * 2
    a = np.linspace(0, 1, s, dtype=np.float32)
    t = (a[None, :] + a[:, None]) / 2
    img = ramp(t, [(0, "#3ddc97"), (1, "#0b7a5c")])
    im = Image.fromarray(img.astype(np.uint8), "RGB")
    d = ImageDraw.Draw(im)
    draw_centered(d, (0, 0, s, s), "DA", font(MONO_BOLD, int(s * 0.40)), (13, 16, 19))
    return im.resize((size, size), Image.LANCZOS)


def og_image():
    w, h = 1200, 630
    bg = fluid(w, h, 11, **WALLPAPERS[0][3]).convert("RGBA")
    shade = Image.new("RGBA", (w, h), (0, 0, 0, 120))
    img = Image.alpha_composite(bg, shade)
    d = ImageDraw.Draw(img)
    head = font(SANS_BOLD, 76, MONO_BOLD)
    sub = font(SANS, 30, MONO)
    mono = font(MONO, 28)
    small = font(MONO, 22)
    d.text((80, 170), "Step inside", font=head, fill=(255, 255, 255, 255))
    d.text((80, 260), "vidashbyOS", font=head, fill=(235, 238, 245, 255))
    d.text((80, 372), "David Ashby · Quality, Security & Automation Engineer", font=sub, fill=(255, 255, 255, 215))
    d.text((80, 425), "> hacker by nature, programmer by trade", font=mono, fill=(52, 211, 153, 255))
    d.text((80, 545), "vidashby.com", font=small, fill=(255, 255, 255, 150))
    # monogram tile
    tile = app_icon(120)
    img.alpha_composite(tile, (w - 80 - 120, 80))
    img.convert("RGB").save(os.path.join(ROOT, "og.png"), "PNG", optimize=True)


def main():
    walls = make_wallpapers()
    os.makedirs(BRAND, exist_ok=True)
    avatar(256).save(os.path.join(BRAND, "avatar.png"), "PNG", optimize=True)
    app_icon(96).save(os.path.join(ROOT, "favicon-96x96.png"), "PNG", optimize=True)
    app_icon(180, safe=True).save(os.path.join(ROOT, "apple-touch-icon.png"), "PNG", optimize=True)
    app_icon(192, safe=True).save(os.path.join(ROOT, "icon-192.png"), "PNG", optimize=True)
    app_icon(512, safe=True).save(os.path.join(ROOT, "icon-512.png"), "PNG", optimize=True)
    ico = app_icon(64)
    ico.save(os.path.join(ROOT, "favicon.ico"), sizes=[(16, 16), (32, 32)])
    og_image()
    print("dominant colours:")
    for wid, name, dom in walls:
        print(f'  {{ "id": "{wid}", "name": "{name}", "color": "{dom}" }},')


if __name__ == "__main__":
    main()
