"""Makes the small copies of the photos in public/images that phones download,
and src/data/photoSizes.ts, which tells the site which copies exist.

Run after adding or replacing a photo:  python3 scripts/photos.py
Needs Pillow (pip install pillow). Photos without copies still work, only larger.
"""
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
IMAGES = ROOT / 'public/images'
WIDTHS = [240, 480, 720, 960]
SKIP = {'seedpro-logo.jpg', 'seedpro-banner.jpg'}

sizes = {}
for path in sorted(IMAGES.rglob('*.jpg')):
    rel = path.relative_to(IMAGES)
    if rel.parts[0] in ('small', 'share') or path.name in SKIP:
        continue
    image = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    sizes[f'/images/{rel.as_posix()}'] = image.size
    for width in WIDTHS:
        if width >= image.width:
            continue
        copy = image.resize((width, round(image.height * width / image.width)), Image.LANCZOS)
        target = IMAGES / 'small' / str(width) / rel.with_suffix('.webp')
        target.parent.mkdir(parents=True, exist_ok=True)
        copy.save(target, 'WEBP', quality=74, method=6)

lines = '\n'.join(f"  '{src}': [{w}, {h}]," for src, (w, h) in sizes.items())
(ROOT / 'src/data/photoSizes.ts').write_text(f"""// Written by scripts/photos.py. Do not edit by hand.

/** Widths of the small copies in public/images/small. */
export const PHOTO_WIDTHS = {WIDTHS}

/** Each photo's own width and height. */
export const PHOTO_SIZES: Record<string, [number, number]> = {{
{lines}
}}
""")
print(len(sizes), 'photos')
