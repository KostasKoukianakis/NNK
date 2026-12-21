"""Build a static dot-matrix fallback from the user-supplied hand sheet."""

from pathlib import Path
import math

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[1]
MEDIA = ROOT / "public/media/nursing"
WIDTH, HEIGHT = 1600, 560
INK = (4, 74, 179, 255)
LEVELS = (.26, .52, .78, 1)


def smooth(start, end, value):
    t = max(0, min(1, (value - start) / (end - start)))
    return t * t * (3 - 2 * t)


def build():
    sheet = Image.open(MEDIA / "kindred-hands-sheet.webp").convert("L")
    photo = Image.new("L", (WIDTH, HEIGHT), 255)
    hand_width = round(WIDTH * .53)
    hand_height = round(hand_width * .4 * sheet.height / (.47 * sheet.width))
    centre_y = HEIGHT * .52
    for side, crop_x in enumerate((0, .53)):
        tile = sheet.crop((round(crop_x * sheet.width), round(.06 * sheet.height),
                           round((crop_x + .47) * sheet.width), round(.46 * sheet.height)))
        tile = tile.resize((hand_width, hand_height), Image.Resampling.LANCZOS)
        x = -WIDTH * .045 if side == 0 else WIDTH - hand_width + WIDTH * .045
        photo.paste(tile, (round(x), round(centre_y - hand_height / 2)))

    step = max(5, WIDTH / 205)
    row_step = step * 2.05
    cols, rows = math.ceil(WIDTH / step), math.ceil(HEIGHT / row_step)
    field = photo.resize((cols, rows), Image.Resampling.BILINEAR)
    output = Image.new("RGBA", (WIDTH * 2, HEIGHT * 2))
    draw = ImageDraw.Draw(output)
    for j in range(rows):
        for i in range(cols):
            value = max(0, min(1, (1 - field.getpixel((i, j)) / 255 - .16) / .42))
            value *= smooth(.025, .075, abs((i + .5) / cols - .5))
            candidates = [level for level in LEVELS if value >= level - .13]
            if not candidates:
                continue
            level = candidates[-1]
            radius = step * .46 * (.38 if level == LEVELS[0] else level)
            x, y = (i + .5) * step, (j + .5) * row_step
            draw.ellipse(tuple(round(n * 2) for n in (x - radius, y - radius, x + radius, y + radius)), fill=INK)

    output = output.resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
    destination = MEDIA / "kindred-hands-blueprint.webp"
    output.save(destination, "WEBP", quality=90, method=6)
    print(f"Built {destination.relative_to(ROOT)} ({destination.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
