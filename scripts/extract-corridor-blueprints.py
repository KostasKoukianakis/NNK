"""Extract the supplied 4x3 sheet into clean, consistently tinted WebP cutouts."""

import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


NAMES = [
    "01-welcoming-doctor", "02-nurse-tablet", "03-senior-clinician",
    "04-listening-clinician", "05-emergency-clinician", "06-research-clinician",
    "07-response-trolley", "08-ultrasound", "09-iv-stand", "10-stretcher",
    "11-supply-trolley", "12-sanitiser",
]


def clean_alpha(alpha):
    # Join adjacent contour strokes for noise detection, without thickening the export.
    support = np.asarray(Image.fromarray((alpha > 8).astype("uint8") * 255)
                         .filter(ImageFilter.MaxFilter(3))) > 0
    seen = np.zeros_like(support)
    keep = np.zeros_like(support)
    height, width = support.shape
    for y, x in zip(*np.where(support)):
        if seen[y, x]:
            continue
        seen[y, x] = True
        pending = [(int(y), int(x))]
        component = []
        solid_pixels = 0
        while pending:
            cy, cx = pending.pop()
            component.append((cy, cx))
            solid_pixels += int(alpha[cy, cx] > 8)
            for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
                if 0 <= ny < height and 0 <= nx < width and support[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    pending.append((ny, nx))
        if solid_pixels >= 12:
            yy, xx = zip(*component)
            keep[yy, xx] = True
    return np.where(keep, np.clip((alpha.astype(float) - 8) * 255 / 240, 0, 255), 0).astype("uint8")


def extract(source, destination):
    sheet = Image.open(source).convert("RGBA")
    destination.mkdir(parents=True, exist_ok=True)
    metadata = {}
    for index, name in enumerate(NAMES):
        row, column = divmod(index, 4)
        box = (round(column * sheet.width / 4), round(row * sheet.height / 3),
               round((column + 1) * sheet.width / 4), round((row + 1) * sheet.height / 3))
        tile = sheet.crop(box)
        alpha = Image.fromarray(clean_alpha(np.asarray(tile.getchannel("A"))))
        bounds = alpha.getbbox()
        if bounds is None:
            raise ValueError(f"No visible subject in {name}")
        alpha = alpha.crop(bounds)
        padding = 12
        output = Image.new("RGBA", (alpha.width + padding * 2, alpha.height + padding * 2))
        subject = Image.new("RGBA", alpha.size, (180, 237, 255, 0))
        subject.putalpha(alpha)
        output.paste(subject, (padding, padding))
        output.save(destination / f"{name}.webp", "WEBP", lossless=True, exact=True)
        metadata[name] = {"width": output.width, "height": output.height,
                          "bounds": [padding, padding, padding + alpha.width, padding + alpha.height],
                          "sourceBox": list(box)}
    (destination / "assets.json").write_text(json.dumps(metadata, indent=2) + "\n")
    return metadata


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    print(json.dumps(extract(args.source, args.destination), indent=2))
