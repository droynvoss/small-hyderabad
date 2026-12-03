"""Bake a stable mainland pigment layer from ESA WorldCover 2021 v200 (CC BY 4.0)."""
import gzip
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import rasterio
from rasterio.windows import from_bounds

from worldcover_pigment import SOURCE, coverage, pigments, rgba

root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
output = Path(sys.argv[2]) if len(sys.argv) > 2 else root / "src" / "orr-land-paint.webp"
data = root / "public" / "data"
terrain = json.loads((data / "terrain.json").read_text(encoding="utf-8"))
region = json.loads((data / "region.json").read_text(encoding="utf-8"))
west, north, east, south = (terrain[key] for key in ("xMin", "zMin", "xMax", "zMax"))
size = 768
lon = lambda x: 78.465 + x / 10620
lat = lambda z: 17.405 - z / 11132
with rasterio.Env(GDAL_HTTP_TIMEOUT=35, GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR"), rasterio.open(SOURCE) as source:
    window = from_bounds(lon(west), lat(south), lon(east), lat(north), source.transform)
    cover = source.read(1, window=window, out_shape=(size * 2, size * 2))

def pixels(ring):
    return [((x - west) * size / (east - west), (z - north) * size / (south - north)) for x, z in ring]

rgb, alpha = pigments(cover, (size, size))

# Use recent map outlines whenever they describe managed surfaces or water.
authoritative = {"aerodrome", "apron", "commercial", "industrial", "residential",
                 "pitch", "stadium", "bare_rock", "golf_course"}
features = [p for p in region["parks"] if p.get("k") in authoritative]
features += region["water"]
for district in ("reservoirs", "ramoji"):
    manifest = data / "extensions" / district / "manifest.json.gz"
    if manifest.exists():
        mapped = json.loads(gzip.decompress(manifest.read_bytes()))
        features.extend(p for p in mapped["parks"] if p.get("k") in authoritative)
        features.extend(mapped["water"])
protect = Image.new("L", (size, size))
draw = ImageDraw.Draw(protect)
for feature in features:
    if feature.get("line") or len(feature["p"]) < 3:
        continue
    draw.polygon(pixels(feature["p"]), fill=255)
    for hole in feature.get("holes", []):
        draw.polygon(pixels(hole), fill=0)

# Protect the previous Sentinel-ground treatments and their nearby approach.
for bounds in [(-155, -450, 425, 95), (-65, 272, 264, 625), (-1169, -486, -708, 16),
               (692, -717, 828, -561), (375, -1280, 1000, -665)]:
    x, z, right, bottom = bounds
    draw.rectangle(pixels([(x, z), (right, bottom)]), fill=255)
editable = 1 - np.asarray(protect.filter(ImageFilter.GaussianBlur(1.45)), dtype=np.float32) / 255

park = json.loads((root / "src" / "mrugavani-survey.json").read_text(encoding="utf-8"))
reserve = Image.new("L", (size, size))
ImageDraw.Draw(reserve).polygon(pixels(park["outline"]), fill=255)
forest = coverage((cover == 10) | (cover == 20), (size, size))
tint = np.asarray(reserve.filter(ImageFilter.GaussianBlur(.7)), np.float32) / 255
tint *= (.34 + forest * .31) * editable
alpha *= editable
weight = alpha * (1 - tint)
alpha = weight + tint
rgb = (rgb * weight[:, :, None] + np.array([99, 133, 94]) * tint[:, :, None]) / np.maximum(alpha[:, :, None], .0001)

manasa = json.loads((root / "src" / "manasa-landforms.json").read_text(encoding="utf-8"))
rock_colors = {"weathered": (183, 161, 132), "granite": (169, 158, 140), "scrub": (139, 153, 120)}
for patch in manasa["patches"]:
    mask = Image.new("L", (size, size))
    ImageDraw.Draw(mask).polygon(pixels(patch["p"]), fill=255)
    tint = np.asarray(mask.filter(ImageFilter.GaussianBlur(1.05)), np.float32) / 255
    tint *= patch["strength"] * (.94 - forest * .37) * editable
    base_weight = alpha * (1 - tint)
    alpha = base_weight + tint
    paint = np.array(rock_colors[patch["kind"]])
    rgb = (rgb * base_weight[:, :, None] + paint * tint[:, :, None]) / np.maximum(alpha[:, :, None], .0001)

rgba(rgb, alpha).save(output, "WEBP", quality=68, alpha_quality=48, method=6)
print(f"{output}: {output.stat().st_size:,} bytes")

