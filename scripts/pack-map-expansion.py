"""Pack a projected OSM expansion into the static map tile format."""

import argparse
import gzip
import json
from collections import defaultdict
from math import dist, floor
from pathlib import Path

from shapely import make_valid
from shapely.geometry import LineString, Point, Polygon, box
from shapely.prepared import prep


TILE = 160
MAJOR = {"motorway", "trunk", "primary", "secondary", "tertiary"}
SOURCE = "OpenStreetMap contributors"


def write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    packed = json.dumps(data, ensure_ascii=False, separators=(",", ":")).encode()
    path.write_bytes(gzip.compress(packed, compresslevel=9, mtime=0))


def rounded(coords):
    return [[round(x, 2), round(z, 2)] for x, z in coords]


def parts(geometry, kind):
    if geometry.is_empty:
        return
    if geometry.geom_type == kind:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for child in geometry.geoms:
            yield from parts(child, kind)


def polygon_records(record, geometry):
    for polygon in parts(geometry, "Polygon"):
        if polygon.area < .08:
            continue
        feature = {**record, "p": rounded(polygon.exterior.coords)}
        if polygon.interiors:
            feature["holes"] = [rounded(inner.coords) for inner in polygon.interiors]
        else:
            feature.pop("holes", None)
        yield feature, polygon


def area(record):
    return make_valid(Polygon(record["p"], record.get("holes", [])))


def restore_west_water(water):
    # OSM way 747900030 was split at the original campus extract's west edge.
    path = Path(__file__).with_name("pata-cheruvu.json")
    lake = json.loads(path.read_text(encoding="utf-8"))
    shoreline = prep(area(lake).buffer(.02))  # Allow for rounding at the old clip line.
    return [feature for feature in water
            if feature.get("line") or not shoreline.covers(area(feature))] + [lake]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("id", choices=["reservoirs", "ramoji", "iit-hyderabad"])
    parser.add_argument("input", type=Path)
    parser.add_argument("--region", type=Path, default=Path("public/data/region.json"))
    parser.add_argument("--out", type=Path, default=Path("public/data/extensions"))
    parser.add_argument("--additional-water", type=Path)
    args = parser.parse_args()
    source = json.loads(args.input.read_text(encoding="utf-8-sig"))
    if args.additional_water:
        source["water"].extend(json.loads(args.additional_water.read_text(encoding="utf-8")))
    base = json.loads(args.region.read_text(encoding="utf-8"))
    city = Polygon(base["boundary"]).buffer(0 if args.id == "iit-hyderabad" else .7)
    west_highway_ends = [
        point for road in base["roads"] if road["k"] == "trunk"
        for point in (road["p"][0], road["p"][-1])
        if -2425 < point[0] < -2418 and -1490 < point[1] < -1480
    ] if args.id == "iit-hyderabad" else []
    city_check = prep(city)
    cells = defaultdict(lambda: {"roads": [], "parks": [], "buildings": []})
    wide_roads, wide_parks, water = [], [], []
    tile_bounds = {}

    def add(kind, record, shape):
        x, z = shape.representative_point().coords[0]
        key = (floor(x / TILE), floor(z / TILE))
        low_x, low_z, high_x, high_z = shape.bounds
        current = tile_bounds.get(key, (low_x, low_z, high_x, high_z))
        tile_bounds[key] = [min(low_x, current[0]), min(low_z, current[1]),
                            max(high_x, current[2]), max(high_z, current[3])]
        cells[key][kind].append(record)

    road_keys = set()
    for road in source["roads"]:
        if len(road["p"]) < 2:
            continue
        # The surveyed service-tagged span uses the same deck profile as its two tertiary approaches.
        if args.id == "reservoirs" and road["k"] == "service" and road.get("y") == 1 and {
            tuple(point) for point in road["p"]
        } == {(-1073.50, 814.42), (-1064.53, 828.62)}:
            road = {**road, "k": "tertiary"}
        shape = LineString(road["p"])
        if city_check.intersects(shape):
            shape = shape.difference(city)
        for line in parts(shape, "LineString"):
            if line.length < .08:
                continue
            points = rounded(line.coords)
            if west_highway_ends and road["k"] == "trunk" and road.get("n") == "NH65":
                for i in (0, -1):
                    endpoint = points[i]
                    nearest = min(west_highway_ends, key=lambda candidate: dist(endpoint, candidate))
                    if dist(endpoint, nearest) < 1.45 and city.boundary.distance(Point(endpoint)) < .05:
                        points[i] = nearest
                line = LineString(points)
            road_key = (road["k"], road.get("y", 0), min(str(points), str(points[::-1])))
            if road_key in road_keys:
                continue
            road_keys.add(road_key)
            visible = {**road, "p": points}
            if road["k"].removesuffix("_link") in MAJOR:
                wide_roads.append(visible)
            # Very long rural ways are mounted with the cell intersecting the
            # camera. Cut them at the cell lines so no small tile owns a highway.
            left, top, right, bottom = line.bounds
            if right-left <= TILE and bottom-top <= TILE:
                add("roads", visible, line)
                continue
            for x in range(floor(left/TILE), floor(right/TILE)+1):
                for z in range(floor(top/TILE), floor(bottom/TILE)+1):
                    for piece in parts(line.intersection(box(x*TILE,z*TILE,(x+1)*TILE,(z+1)*TILE)), "LineString"):
                        if piece.length > .10:
                            add("roads", {**road, "p": rounded(piece.coords)}, piece)

    for building in source["buildings"]:
        if len(building["p"]) < 3:
            continue
        broad = area(building)
        if broad.is_empty or city_check.contains(broad.representative_point()):
            continue
        for feature, polygon in polygon_records(building, broad):
            add("buildings", feature, polygon)

    for ground in source["parks"]:
        if len(ground["p"]) < 3 or ground.get("line"):
            continue
        shape = area(ground)
        if city_check.intersects(shape):
            shape = shape.difference(city)
        for feature, polygon in polygon_records(ground, shape):
            if polygon.area >= 150:
                wide_parks.append(feature)
            if polygon.area < 150 or feature.get("k") in {"park", "forest", "wood", "garden"}:
                add("parks", feature, polygon)

    water_features = restore_west_water(source["water"]) if args.id == "iit-hyderabad" else source["water"]
    for feature in water_features:
        geometry = LineString(feature["p"]) if feature.get("line") else area(feature)
        if city_check.intersects(geometry):
            geometry = geometry.difference(city)
        if feature.get("line"):
            water.extend({**feature, "p":rounded(line.coords)} for line in parts(geometry, "LineString"))
        else:
            water.extend(record for record, _ in polygon_records(feature, geometry))

    destination = args.out / args.id
    tiles = sorted(cells)
    def key(cell):
        return f"{cell[0]}_{cell[1]}"
    for cell in tiles:
        write(destination / f"{key(cell)}.json.gz", cells[cell])
    overview = {
        "overviewBuildings": [building for tile in cells.values() for building in tile["buildings"]
                              if min(point[0] for point in building["p"]) < -3400 or area(building).area > 12]
    } if args.id == "iit-hyderabad" else {}
    write(destination / "manifest.json.gz", {
        "tileSize": TILE, "tiles": {key(cell): tile_bounds[cell] for cell in tiles},
        "roads": wide_roads, "parks": wide_parks, "water": water,
        "buildingCount": sum(len(tile["buildings"]) for tile in cells.values()), "source": SOURCE, **overview,
    })
    print(f"{args.id}: {len(tiles)} tiles, {len(wide_roads)} main road pieces, "
          f"{len(wide_parks)} broad land areas, {len(water)} water features")


if __name__ == "__main__":
    main()
