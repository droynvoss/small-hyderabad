"""Bake the zoo's estimated tree crowns from Meta and WRI CHMv2 imagery.

Run with NumPy and rasterio from the repository root. The canopy estimates
are CC BY 4.0. Source imagery © 2016 Vantor. Crown centres approximate
canopy placement and do not locate individual trunks or identify species.
"""

import gzip
import json
import math
import runpy
from pathlib import Path

import rasterio
from rasterio.windows import from_bounds
from rasterio.warp import transform_bounds


def building_rings(bounds):
    west, north, east, south = bounds
    meta = json.loads(Path("public/data/region.json").read_text(encoding="utf8"))["meta"]
    size = meta["tileSize"]
    for tile_x in range(math.floor(west / size), math.floor(east / size) + 1):
        for tile_z in range(math.floor(north / size), math.floor(south / size) + 1):
            for folder in ("tiles", "buildings"):
                path = Path(f"public/data/{folder}/{tile_x}_{tile_z}.json.gz")
                if not path.is_file():
                    continue
                with gzip.open(path, "rt", encoding="utf8") as handle:
                    records = json.load(handle)["buildings"]
                for building in records:
                    ring = building["p"]
                    x, z = zip(*ring)
                    box = (min(x), min(z), max(x), max(z))
                    if box[2] >= west and box[0] <= east and box[3] >= north and box[1] <= south:
                        yield box, ring


def bake():
    shared = runpy.run_path(str(Path(__file__).with_name("bake-kbr-canopy.py")))
    survey = json.loads(Path("src/city-site-geometry.json").read_text(encoding="utf8"))["zoo"]
    grounds, water = survey["grounds"][0], survey["water"]
    x, z = zip(*grounds)
    bounds = min(x), min(z), max(x), max(z)
    footprints = list(building_rings(bounds))
    lon0, lat0 = shared["world_to_degrees"](bounds[0], bounds[3])
    lon1, lat1 = shared["world_to_degrees"](bounds[2], bounds[1])
    extent = transform_bounds("EPSG:4326", "EPSG:3857", lon0, lat0, lon1, lat1)
    url = shared["BUCKET"] + "1233013313.tif"
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_TIMEOUT="30"):
        with rasterio.open(url) as source:
            window = from_bounds(*extent, source.transform).round_offsets().round_lengths()
            grid = source.window_transform(window)
            heights = source.read(1, window=window, masked=True).filled(0)
    heights[heights > 35] = 0
    inside = shared["inside"]
    result = []
    occupied = {}
    pitch = 2.3
    for row, col, height, radius in shared["crown_candidates"](heights):
        mx, my = grid * (col + .5, row + .5)
        lon = math.degrees(mx / 6378137)
        lat = math.degrees(math.atan(math.sinh(my / 6378137)))
        x = round((lon - 78.465) * 10620, 2)
        z = round((17.405 - lat) * 11132, 2)
        if not inside(x, z, grounds) or any(inside(x, z, ring) for ring in water):
            continue
        if any(w <= x <= e and n <= z <= s and inside(x, z, ring) for (w, n, e, s), ring in footprints):
            continue
        col, row = math.floor(x / pitch), math.floor(z / pitch)
        neighbours = (p for dz in (-1, 0, 1) for dx in (-1, 0, 1)
                      for p in occupied.get((col + dx, row + dz), []))
        if any(math.hypot(x - a, z - b) < pitch for a, b in neighbours):
            continue
        occupied.setdefault((col, row), []).append((x, z))
        result.append([x, z, min(height, 24), round(radius * 100)])
    if len(result) < 100:
        raise RuntimeError("Unexpectedly thin canopy coverage. Check CHM bounds and source.")
    Path("src/zoo-canopy.json").write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf8")
    print(f"Wrote {len(result)} satellite-derived crown candidates")


if __name__ == "__main__":
    bake()
