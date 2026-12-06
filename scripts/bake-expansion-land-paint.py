"""Paint the detached and adjoining map areas from ESA WorldCover and mapped land use."""
import argparse
import gzip
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import rasterio
from rasterio.windows import from_bounds

from worldcover_pigment import PAPER, SOURCE, pigments, rgba


WEST_LAYOUT = json.loads((Path(__file__).resolve().parents[1] / "src/west-map-layout.json").read_text(encoding="utf-8-sig"))
LAYOUTS = {
    "reservoirs": (78.224, 17.263, 78.428, 17.423, 768),
    "ramoji": (78.593, 17.217, 78.713, 17.334, 640),
    "iit-hyderabad": (*WEST_LAYOUT["terrainBounds"], 800),
}
PIGMENT = {
    10: (123, 148, 108), 20: (158, 166, 123), 30: (173, 185, 141),
    40: (172, 177, 125), 50: (181, 174, 158), 60: (187, 170, 147),
    80: (166, 172, 134), 90: (145, 164, 130),
}
MAP_PAINT = {
    "scrub": ((161, 169, 125), .39), "wood": ((122, 149, 107), .72),
    "forest": ((125, 150, 107), .68), "orchard": ((144, 158, 111), .60),
    "farmyard": ((177, 176, 133), .61), "farmland": ((178, 181, 132), .57),
    "meadow": ((171, 184, 140), .60), "grass": ((178, 190, 149), .68),
    "park": ((147, 171, 123), .60), "garden": ((148, 175, 130), .65),
    "bare_rock": ((181, 167, 153), .81), "wetland": ((148, 167, 126), .58),
    "residential": ((187, 174, 153), .61), "commercial": ((182, 175, 163), .75),
    "industrial": ((179, 172, 158), .72), "construction": ((192, 169, 137), .78),
    "parking": ((167, 169, 155), .85), "pitch": ((151, 178, 126), .81),
    "playground": ((187, 169, 133), .74), "recreation_ground": ((161, 179, 132), .65),
}


def unpack(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def paint_infill(source, directory, boundary):
    west, south, east, north = WEST_LAYOUT["paintBounds"]
    width = 480
    height = round(width * (north - south) / (east - west))
    crop = from_bounds(west, south, east, north, source.transform)
    cover = source.read(1, window=crop, out_shape=(height * 2, width * 2))
    pigment = Image.new("RGBA", (width, height), PAPER + (255,))
    pigment.alpha_composite(rgba(*pigments(cover, (width, height))))
    city = Image.new("L", (width, height))
    ImageDraw.Draw(city).polygon([
        ((78.465 + x / 10620 - west) * width / (east - west),
         (north - (17.405 - z / 11132)) * height / (north - south))
        for x, z in boundary], fill=255)
    # The surveyed boundary follows the ORR in places. Blend the two paint
    # sources across the surrounding land so the road cannot read as a color edge.
    outside = 1 - np.asarray(city.filter(ImageFilter.GaussianBlur(29)), dtype=np.float32) / 255
    x = np.clip((width - 1 - np.arange(width)) / (width * .14), 0, 1)
    y = np.clip(np.minimum(np.arange(height), np.arange(height)[::-1]) / (height * .095), 0, 1)
    edge = np.minimum(x[None, :], y[:, None])
    pigment.putalpha(Image.fromarray(np.uint8(255 * outside * edge * edge * (3 - 2 * edge))))
    pigment.save(directory / "terrain-infill.webp", "WEBP", quality=75, alpha_quality=78, method=5)


def paint(source, destination, boundary, area, extra):
    west, south, east, north, width = LAYOUTS[area]
    height = round(width * (north - south) / (east - west))
    window = from_bounds(west, south, east, north, source.transform)
    cover = source.read(1, window=window, out_shape=(height * 2, width * 2))
    if not np.any(cover == 10) or not np.any(cover == 40):
        raise ValueError(f"WorldCover crop does not contain expected land classes for {area}")
    if area == "iit-hyderabad":
        directory = destination / area
        pigment = Image.new("RGBA", (width, height), PAPER + (255,))
        pigment.alpha_composite(rgba(*pigments(cover, (width, height))))
        # Match the main terrain's paper color where the meshes meet.
        blend = np.clip((np.arange(width) - width * .952) / (width * .048), 0, 1)
        blend = blend * blend * (3 - 2 * blend)
        pigment.paste(PAPER + (255,), (0, 0, width, height),
                      Image.fromarray(np.uint8(np.broadcast_to(blend, (height, width)) * 255)))
        path = directory / "terrain-paint.webp"
        pigment.convert("RGB").save(path, "WEBP", quality=76, method=5)
        paint_infill(source, directory, boundary)
        print(f"{area} {width} × {height}: {path.stat().st_size:,} bytes")
        return
    massive = Image.fromarray(np.tile(np.uint8([188, 198, 167]), (height*2, width*2, 1)))
    for key, color in PIGMENT.items():
        massive.paste(color, (0, 0, width*2, height*2), Image.fromarray(np.uint8(cover == key)*255))
    pigment = massive.resize((width, height), Image.Resampling.BOX).filter(ImageFilter.GaussianBlur(.68))

    def pixels(ring):
        return [((78.465+x/10620-west)*width/(east-west), (north-(17.405-z/11132))*height/(north-south))
                for x, z in ring]

    directory = destination / area
    manifest = unpack(directory / "manifest.json.gz")
    features = [*manifest["parks"], *extra]
    for key in manifest["tiles"]:
        features.extend(unpack(directory / f"{key}.json.gz")["parks"])
    for tag, (color, strength) in MAP_PAINT.items():
        mask = Image.new("L", (width, height))
        brush = ImageDraw.Draw(mask)
        for feature in features:
            if feature.get("k") != tag or len(feature.get("p", [])) < 3:
                continue
            brush.polygon(pixels(feature["p"]), fill=int(strength*255))
            for hole in feature.get("holes", []):
                brush.polygon(pixels(hole), fill=0)
        pigment.paste(color, (0, 0, width, height), mask.filter(ImageFilter.GaussianBlur(1.3)))

    keep_city = Image.new("L", (width, height))
    ImageDraw.Draw(keep_city).polygon(pixels(boundary), fill=255)
    outside = 1 - np.asarray(keep_city.filter(ImageFilter.GaussianBlur(8)), np.float32)/255
    x = np.minimum(np.arange(width), np.arange(width)[::-1])/max(1, width*.055)
    y = np.minimum(np.arange(height), np.arange(height)[::-1])/max(1, height*.055)
    edge = np.minimum(np.minimum(x[None,:], y[:,None]), 1)
    pigment.putalpha(Image.fromarray(np.uint8(outside*edge*edge*(3-2*edge)*255)))
    path = directory / "terrain-paint.webp"
    pigment.save(path, "WEBP", quality=76, alpha_quality=68, method=5)
    print(f"{area} {width} × {height}: {path.stat().st_size:,} bytes")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, default=Path("public/data"))
    parser.add_argument("--source", default=SOURCE)
    parser.add_argument("--reservoir-cover", type=Path)
    parser.add_argument("--area", choices=LAYOUTS, action="append")
    args = parser.parse_args()
    boundary = json.loads((args.data/"region.json").read_text(encoding="utf-8"))["boundary"]
    extra = json.loads(args.reservoir_cover.read_text(encoding="utf-8")) if args.reservoir_cover else []
    with rasterio.Env(GDAL_HTTP_TIMEOUT=35, GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR"), rasterio.open(args.source) as source:
        for area in args.area or LAYOUTS:
            paint(source, args.data/"extensions", boundary, area, extra if area=="reservoirs" else [])


if __name__ == "__main__":
    main()
