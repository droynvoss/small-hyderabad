"""Bake the KBR pilot's canopy estimates into the map's regular tile grid.

Requires numpy and rasterio. Run from the repository root with Python.
Source: Meta and World Resources Institute (2026), CHMv2, CC BY 4.0.
Source imagery for CHM © 2016 Vantor. The canopy data represent estimates.
"""
import json
import math
from collections import defaultdict
from pathlib import Path

import numpy as np
import rasterio
from rasterio.merge import merge
from rasterio.warp import transform_bounds

BOUNDS = (-572, -306, -402, -132)
BUCKET = ("https://dataforgood-fb-data.s3.us-east-1.amazonaws.com/"
          "forests/v2/global/dinov3_global_chm_v2_ml3/chm/")
TILES = ("1233013312", "1233013313")


def world_to_degrees(x, z):
    return 78.465 + x / 10620, 17.405 - z / 11132


def crown_candidates(heights):
    # A canopy maximum is a candidate crown centre, not a surveyed trunk.
    # Dense stands keep local gaps and roughly one centre per crown-width.
    h, w = heights.shape
    stride = 8
    candidates = []
    for row in range(0, h, stride):
        for col in range(0, w, stride):
            patch = heights[row:row + stride, col:col + stride]
            dr, dc = np.unravel_index(patch.argmax(), patch.shape)
            r, c = row + int(dr), col + int(dc)
            height = int(heights[r, c])
            if height < 3:
                continue
            canopy = heights[max(0, r-4):r+5, max(0, c-4):c+5]
            area = np.count_nonzero(canopy >= max(2, height * .48))
            if area < 6:
                continue
            # Use supporting crown pixels to size the canopy, limiting
            # the influence of neighbouring crowns in continuous woodland.
            radius = min(.78, max(.23, math.sqrt(area / math.pi) * .111))
            candidates.append((height, r, c, radius))
    occupied = np.zeros((h, w), dtype=bool)
    for height, r, c, radius in sorted(candidates, reverse=True):
        if occupied[r, c]:
            continue
        gap = max(11, round(radius * 19))
        r0, c0 = max(0, r-gap), max(0, c-gap)
        r1, c1 = min(h, r+gap+1), min(w, c+gap+1)
        rr, cc = np.ogrid[r0:r1, c0:c1]
        occupied[r0:r1, c0:c1] |= (rr-r)**2 + (cc-c)**2 <= gap**2
        yield r, c, height, radius


def inside(x, z, ring):
    result = False
    for (a, b), (c, d) in zip(ring, [*ring[1:], ring[0]]):
        if (b > z) != (d > z) and x < a + (c - a) * (z - b) / (d - b):
            result = not result
    return result


def path_clearance(x, z, paths):
    best = 1.2
    for path in paths:
        for (a, b), (c, d) in zip(path, path[1:]):
            if x < min(a, c) - best or x > max(a, c) + best:
                continue
            if z < min(b, d) - best or z > max(b, d) + best:
                continue
            dx, dz = c - a, d - b
            t = max(0, min(1, ((x-a)*dx + (z-b)*dz) / (dx*dx + dz*dz))) if dx or dz else 0
            best = min(best, math.hypot(x-a-t*dx, z-b-t*dz))
    return best


def bake():
    west, north, east, south = BOUNDS
    lon0, lat1 = world_to_degrees(west, north)
    lon1, lat0 = world_to_degrees(east, south)
    extent = transform_bounds("EPSG:4326", "EPSG:3857", lon0, lat0, lon1, lat1)
    urls = [BUCKET + key + ".tif" for key in TILES]
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_TIMEOUT="30"):
        data, grid = merge(urls, bounds=extent, nodata=255, masked=True)
    heights = data[0].filled(0)
    print(f"Valid raster coverage: {data[0].count() / data[0].size:.1%}")
    heights[heights > 48] = 0
    tile_size = json.loads(Path("public/data/region.json").read_text(encoding="utf8"))["meta"]["tileSize"]
    by_tile = defaultdict(list)
    park = json.loads(Path("src/city-landmark-survey.json").read_text(encoding="utf8"))["kbr"]
    grounds = [park["shapes"][0], *park["water"]]
    for row, col, height, radius in crown_candidates(heights):
        mx, my = grid * (col + .5, row + .5)
        lon = math.degrees(mx / 6378137)
        lat = math.degrees(math.atan(math.sinh(my / 6378137)))
        x, z = round((lon - 78.465) * 10620, 2), round((17.405 - lat) * 11132, 2)
        if (west <= x < east and north <= z < south
                and not any(inside(x, z, ring) for ring in grounds)):
            radius = min(radius, path_clearance(x, z, park["paths"]) - .31)
            if radius < .22:
                continue
            by_tile[f"{math.floor(x / tile_size)}_{math.floor(z / tile_size)}"].append(
                [x, z, min(height, 24), round(radius * 100)])
    output = Path("public/data/kbr-canopy")
    output.mkdir(exist_ok=True)
    for tile, points in sorted(by_tile.items()):
        (output / f"{tile}.json").write_text(json.dumps(points, separators=(",", ":")) + "\n", encoding="utf8")
        print(tile, len(points))
    print(f"{sum(map(len, by_tile.values()))} canopy candidates in {len(by_tile)} tiles")


if __name__ == "__main__":
    bake()

