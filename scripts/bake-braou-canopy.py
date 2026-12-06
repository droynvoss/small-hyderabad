"""Estimate canopy centres around BRAOU from WRI/Meta CHMv2 (CC BY 4.0)."""

import json
import math
from pathlib import Path
import runpy

import rasterio
from rasterio.merge import merge
from rasterio.warp import transform_bounds


kbr = runpy.run_path(str(Path(__file__).with_name("bake-kbr-canopy.py")))
west, north, east, south = -783, -344, -702, -266
lon0, lat1 = kbr["world_to_degrees"](west, north)
lon1, lat0 = kbr["world_to_degrees"](east, south)


def tile(lon, lat):
    x = int((lon + 180) / 360 * 1024)
    y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 1024)
    return "".join(str(((x >> shift) & 1) + 2 * ((y >> shift) & 1)) for shift in range(9, -1, -1))


extent = transform_bounds("EPSG:4326", "EPSG:3857", lon0, lat0, lon1, lat1)
tiles = sorted({tile(lon, lat) for lon in (lon0, lon1) for lat in (lat0, lat1)})
with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_TIMEOUT="35"):
    bands, grid = merge([kbr["BUCKET"] + key + ".tif" for key in tiles],
                        bounds=extent, nodata=255, masked=True)
heights = bands[0].filled(0)
heights[heights > 48] = 0
trees = []
for row, col, height, radius in kbr["crown_candidates"](heights):
    mx, my = grid * (col + .5, row + .5)
    lon = math.degrees(mx / 6378137)
    lat = math.degrees(math.atan(math.sinh(my / 6378137)))
    x, z = round((lon - 78.465) * 10620, 2), round((17.405 - lat) * 11132, 2)
    if west <= x < east and north <= z < south:
        trees.append([x, z, min(height, 24), round(radius * 100)])
print(f"{len(trees)} canopy candidates in {', '.join(tiles)}")
if not trees:
    raise RuntimeError("No valid canopy candidates")
Path("src/braou-canopy.json").write_text(json.dumps(trees, separators=(",", ":")) + "\n")
