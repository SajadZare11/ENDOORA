"""Generate Endoora browser favicons, Apple Touch icon, and PWA icons from endoora-mark.png."""
from __future__ import annotations

import os
from PIL import Image, ImageDraw, ImageFilter


ROOT_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
WEB_DIR = os.path.join(ROOT_DIR, "apps", "web")
SOURCE_MARK_PATH = os.path.join(WEB_DIR, "public", "images", "endoora-mark.png")
APP_DIR = os.path.join(WEB_DIR, "app")
PUBLIC_ICONS_DIR = os.path.join(WEB_DIR, "public", "icons")

WHITE_BG = (255, 255, 255, 255)


def load_cropped_mark(path: str) -> Image.Image:
    """Load the transparent Endoora mark and crop to its visible alpha bounding box."""
    mark = Image.open(path).convert("RGBA")
    alpha = mark.getchannel("A")
    visible_mask = alpha.point(lambda p: 255 if p > 15 else 0)
    bbox = visible_mask.getbbox()
    if bbox:
        mark = mark.crop(bbox)
    return mark


def make_badge_icon(
    mark: Image.Image,
    size: int,
    *,
    rounded: bool = True,
    corner_ratio: float = 0.22,
    mark_scale: float = 0.76,
    sharpen_small: bool = False,
) -> Image.Image:
    """Render the Endoora mark centered inside a crisp white rounded or full square."""
    # Supersample at 4x for smooth antialiased rounded corners and crisp downsampling
    ss = max(4, 256 // max(size, 1)) if size <= 64 else 2
    hi = size * ss

    canvas = Image.new("RGBA", (hi, hi), (0, 0, 0, 0))
    if rounded:
        mask = Image.new("L", (hi, hi), 0)
        draw = ImageDraw.Draw(mask)
        radius = int(round(hi * corner_ratio))
        draw.rounded_rectangle([(0, 0), (hi - 1, hi - 1)], radius=radius, fill=255)
        bg = Image.new("RGBA", (hi, hi), WHITE_BG)
        canvas.paste(bg, (0, 0), mask)
    else:
        canvas.paste(WHITE_BG, (0, 0, hi, hi))

    # Scale mark preserving aspect ratio to fit within mark_scale * hi
    max_dim = int(round(hi * mark_scale))
    mw, mh = mark.size
    scale = min(max_dim / mw, max_dim / mh)
    target_w = max(1, int(round(mw * scale)))
    target_h = max(1, int(round(mh * scale)))
    resized_mark = mark.resize((target_w, target_h), Image.Resampling.LANCZOS)

    offset_x = (hi - target_w) // 2
    offset_y = (hi - target_h) // 2
    canvas.alpha_composite(resized_mark, dest=(offset_x, offset_y))

    out = canvas.resize((size, size), Image.Resampling.LANCZOS)
    if sharpen_small and size <= 48:
        # Gentle unsharp mask keeps the blue door, doorknob, and E-bars crisp in 16px/32px tabs
        rgb = out.convert("RGB").filter(ImageFilter.UnsharpMask(radius=0.6, percent=95, threshold=2))
        r, g, b = rgb.split()
        out = Image.merge("RGBA", (r, g, b, out.getchannel("A")))
    return out


def make_svg() -> str:
    """Crisp vector SVG icon: white rounded square with the Endoora open door + E mark."""
    return """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <linearGradient id="endooraDoor" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#004DA8" />
      <stop offset="100%" stop-color="#00317A" />
    </linearGradient>
    <linearGradient id="endooraBars" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#389BFF" />
      <stop offset="100%" stop-color="#1E7CE8" />
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="112" fill="#FFFFFF" />
  <g transform="translate(88, 62)">
    <!-- Open Door -->
    <path d="M 14 58 C 14 48 20 42 30 38 L 154 6 C 164 3 172 10 172 20 L 172 368 C 172 378 164 384 154 381 L 30 330 C 20 326 14 318 14 308 Z" fill="url(#endooraDoor)" />
    <!-- Doorknob -->
    <circle cx="131" cy="194" r="16" fill="#FFFFFF" />
    <!-- Top Flourish -->
    <path d="M 196 66 C 228 56 266 44 294 14 L 294 36 C 294 48 286 58 274 63 L 206 86 Z" fill="url(#endooraBars)" opacity="0.88" />
    <!-- Top E Bar -->
    <path d="M 206 108 C 206 96 213 88 224 84 L 302 58 C 314 54 322 60 322 72 L 322 108 C 322 120 314 130 302 134 L 206 164 Z" fill="url(#endooraBars)" />
    <!-- Middle E Bar -->
    <path d="M 206 192 L 304 166 C 314 163 320 169 320 180 L 320 212 C 320 223 313 231 302 234 L 206 254 Z" fill="url(#endooraBars)" />
    <!-- Bottom E Bar -->
    <path d="M 206 282 L 306 270 C 316 269 322 276 322 287 L 322 332 C 322 341 315 347 306 346 L 206 332 Z" fill="url(#endooraBars)" />
  </g>
</svg>
"""


def main() -> None:
    if not os.path.exists(SOURCE_MARK_PATH):
        raise FileNotFoundError(f"Source brand mark not found: {SOURCE_MARK_PATH}")

    os.makedirs(PUBLIC_ICONS_DIR, exist_ok=True)
    mark = load_cropped_mark(SOURCE_MARK_PATH)

    # 1. Multi-size favicon.ico in apps/web/app/ (served at /favicon.ico by Next.js)
    ico_sizes = [16, 32, 48]
    ico_frames = [
        make_badge_icon(mark, s, rounded=True, corner_ratio=0.22, mark_scale=0.80, sharpen_small=True)
        for s in ico_sizes
    ]
    favicon_path = os.path.join(APP_DIR, "favicon.ico")
    ico_frames[-1].save(
        favicon_path,
        format="ICO",
        sizes=[(s, s) for s in ico_sizes],
        append_images=ico_frames[:-1],
    )

    # 2. Next.js App Router PNG icon (apps/web/app/icon.png)
    app_icon = make_badge_icon(mark, 512, rounded=True, corner_ratio=0.22, mark_scale=0.76)
    app_icon.save(os.path.join(APP_DIR, "icon.png"), format="PNG", optimize=True)

    # 3. Apple Touch Icon (apps/web/app/apple-icon.png) — solid full-bleed white square for iOS masking
    apple_icon = make_badge_icon(mark, 180, rounded=False, mark_scale=0.72).convert("RGB")
    apple_icon.save(os.path.join(APP_DIR, "apple-icon.png"), format="PNG", optimize=True)

    # 4. PWA & manifest icons (apps/web/public/icons/)
    icon_192 = make_badge_icon(mark, 192, rounded=True, corner_ratio=0.22, mark_scale=0.76)
    icon_192.save(os.path.join(PUBLIC_ICONS_DIR, "icon-192.png"), format="PNG", optimize=True)

    icon_512 = make_badge_icon(mark, 512, rounded=True, corner_ratio=0.22, mark_scale=0.76)
    icon_512.save(os.path.join(PUBLIC_ICONS_DIR, "icon-512.png"), format="PNG", optimize=True)

    # Maskable icon: full-bleed white background with mark inside 80% safe circle
    icon_maskable = make_badge_icon(mark, 512, rounded=False, mark_scale=0.60).convert("RGB")
    icon_maskable.save(os.path.join(PUBLIC_ICONS_DIR, "icon-maskable.png"), format="PNG", optimize=True)

    with open(os.path.join(PUBLIC_ICONS_DIR, "icon.svg"), "w", encoding="utf-8") as f:
        f.write(make_svg())

    print("Generated Endoora icons:")
    print(f"  - {favicon_path}")
    print(f"  - {os.path.join(APP_DIR, 'icon.png')}")
    print(f"  - {os.path.join(APP_DIR, 'apple-icon.png')}")
    print(f"  - {os.path.join(PUBLIC_ICONS_DIR, 'icon-192.png')}")
    print(f"  - {os.path.join(PUBLIC_ICONS_DIR, 'icon-512.png')}")
    print(f"  - {os.path.join(PUBLIC_ICONS_DIR, 'icon-maskable.png')}")
    print(f"  - {os.path.join(PUBLIC_ICONS_DIR, 'icon.svg')}")


if __name__ == "__main__":
    main()
