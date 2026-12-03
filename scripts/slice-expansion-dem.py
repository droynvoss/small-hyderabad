"""Resample the Copernicus GLO-30 GeoTIFF onto a terrain grid for the westward extension."""

import argparse
import gzip
import json
from pathlib import Path

import numpy as np
from PIL import Image


WEST_LAYOUT = json.loads((Path(__file__).resolve().parents[1] / "src/west-map-layout.json").read_text(encoding="utf-8-sig"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tif", type=Path)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--bounds", type=float, nargs=4, metavar=("WEST", "SOUTH", "EAST", "NORTH"),
                        default=WEST_LAYOUT["terrainBounds"])
    args = parser.parse_args()
    west, south, east, north = args.bounds
    width, height = max(2, round((east-west)*3600)+1), max(2, round((north-south)*3600)+1)
    with Image.open(args.tif) as source:
        sx, sy, _ = source.tag_v2[33550]
        _, _, _, tx, ty, _ = source.tag_v2[33922]
        area = source.tag_v2.get(34735, ())
        # RasterPixelIsPoint locates the tie point on the first pixel centre.
        pixel_is_point = any(area[i:i+4] == (1025, 0, 1, 2) for i in range(4, len(area), 4))
        shift = 0 if pixel_is_point else .5
        x = (np.linspace(west, east, width)-tx)/sx-shift
        y = (ty-np.linspace(north, south, height))/sy-shift
        left, top, right, bottom = int(x[0]), int(y[0]), int(x[-1])+2, int(y[-1])+2
        if left < 0 or top < 0 or right > source.width or bottom > source.height:
            raise ValueError("DEM does not cover the requested bounds")
        image = np.asarray(source.crop((left, top, right, bottom)))
    x -= left
    y -= top
    i, j = x.astype(int), y.astype(int)
    a, b = x-i, (y-j)[:, None]
    upper = image[j[:, None], i]*(1-a)+image[j[:, None], i+1]*a
    lower = image[j[:, None]+1, i]*(1-a)+image[j[:, None]+1, i+1]*a
    pixels = np.round((upper*(1-b)+lower*b-300)*10).astype("int32")
    padded = np.pad(pixels, ((1, 0), (1, 0)))
    delta = pixels-padded[1:, :-1]-padded[:-1, 1:]+padded[:-1, :-1]
    zigzag = (delta << 1) ^ (delta >> 31)
    data = (zigzag & 255).astype("uint8").tobytes()+(zigzag >> 8).astype("uint8").tobytes()
    args.destination.mkdir(parents=True, exist_ok=True)
    asset = args.destination/"terrain.delta.gz"
    asset.write_bytes(gzip.compress(data, mtime=0))
    metadata = {
        "width": width, "height": height, "xMin": (west-78.465)*10620, "xMax": (east-78.465)*10620,
        "zMin": (17.405-north)*11132, "zMax": (17.405-south)*11132, "elevationOffsetMeters": 300,
        "elevationUnitMeters": .1, "demUrl": f"extensions/{args.destination.name}/{asset.name}",
        "demEncoding": "delta-gzip", "demSource": "Copernicus GLO-30 / WorldDEM-30",
    }
    (args.destination/"terrain.json").write_text(json.dumps(metadata, separators=(",", ":"))+"\n", encoding="utf-8")
    print(f"{width} × {height}, {pixels.min()/10+300:.1f}–{pixels.max()/10+300:.1f} m, {asset.stat().st_size:,} bytes")


if __name__ == "__main__":
    main()
