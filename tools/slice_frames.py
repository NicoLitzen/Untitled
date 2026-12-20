"""Slice the generated source sheets into aligned, transparent frames.

Usage (from the repo root):  python tools/slice_frames.py
Needs: pip install pillow numpy scipy
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
SHEETS_DIR = ROOT / "assets" / "source-sheets"
FRAMES_DIR = ROOT / "assets" / "frames"

# Output canvas (px) and the row where every ground line ends up
SIZE = 640
BASELINE = 560

# Ink colour and the grey range that maps to transparent / full ink
INK = (26, 26, 34)
WHITE_POINT = 235
BLACK_POINT = 30

# Frames where the ground line is not centred under the figure: anchor on the whole drawing instead
BBOX_ANCHOR = {"stop-05", "stop-06", "stop-07"}

# Sheet file, phase name, scale that matches the leg width of the walk sheet
SHEETS = [
    ("walk", "walk.png", 1.00),
    ("stop", "stop-turn.png", 1.18),
    ("pickup", "pickup.png", 1.24),
    ("leave", "leave.png", 1.00),
]


def find_boxes(gray):
    """Find one bounding box per drawing, ordered row by row."""
    mask = ndi.binary_dilation(gray < 225, iterations=12)
    labels, _ = ndi.label(mask)
    boxes = []
    for ys, xs in ndi.find_objects(labels):
        if (ys.stop - ys.start) * (xs.stop - xs.start) > 5000:
            boxes.append((ys.start, ys.stop, xs.start, xs.stop))
    boxes.sort(key=lambda b: (round(b[0] / 200), b[2]))
    return boxes


def make_frame(gray, box, scale, use_bbox=False):
    """Turn one drawing into a transparent SIZE x SIZE frame."""
    y0, y1, x0, x1 = box
    crop = gray[y0:y1, x0:x1].astype(float)
    ink = crop < 225
    bottom = np.where(ink.any(axis=1))[0].max()
    ground = np.where(ink[max(0, bottom - 2):bottom + 1].any(axis=0))[0]
    centre_x = (ground.min() + ground.max()) / 2
    if use_bbox:
        columns = np.where(ink.any(axis=0))[0]
        centre_x = (columns.min() + columns.max()) / 2

    alpha = np.clip((WHITE_POINT - crop) / (WHITE_POINT - BLACK_POINT), 0, 1)
    alpha = alpha[: bottom + 1]
    rgba = np.zeros(alpha.shape + (4,), dtype=np.uint8)
    rgba[..., :3] = INK
    rgba[..., 3] = (alpha * 255).astype(np.uint8)

    img = Image.fromarray(rgba, "RGBA")
    w, h = round(img.width * scale), round(img.height * scale)
    img = img.resize((w, h), Image.LANCZOS)

    left = round(SIZE / 2 - centre_x * scale)
    top = BASELINE - h
    assert left >= 0 and left + w <= SIZE and top >= 0, "frame does not fit canvas"
    canvas = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    canvas.paste(img, (left, top))
    return canvas


def main():
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    frames = []
    for phase, filename, scale in SHEETS:
        gray = np.array(Image.open(SHEETS_DIR / filename).convert("L"))
        for i, box in enumerate(find_boxes(gray), start=1):
            frame_id = f"{phase}-{i:02d}"
            out = FRAMES_DIR / f"{frame_id}.webp"
            make_frame(gray, box, scale, frame_id in BBOX_ANCHOR).save(out, "WEBP", quality=90, alpha_quality=100, method=6)
            frames.append({"id": frame_id, "file": f"assets/frames/{frame_id}.webp", "phase": phase})
    data = {"size": SIZE, "baseline": BASELINE, "frames": frames}
    (ROOT / "data" / "frames.json").write_text(json.dumps(data, indent=2) + "\n")
    print(f"{len(frames)} frames written")


if __name__ == "__main__":
    main()
