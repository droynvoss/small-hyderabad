"""Keep the surveyed IIT campus and pack the adjoining OpenStreetMap NH 65 corridor."""

import argparse
import gzip
import json
import math
import xml.etree.ElementTree as ET
from pathlib import Path

from shapely import make_valid
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import linemerge, nearest_points, unary_union

roads = {"motorway", "trunk", "primary", "secondary", "tertiary", "residential",
         "living_street", "unclassified", "service", "pedestrian", "footway", "cycleway", "path"}
cover = {"forest", "wood", "grass", "meadow", "orchard", "farmland", "scrub", "park",
         "garden", "pitch", "playground", "recreation_ground", "bare_rock", "residential",
         "industrial", "commercial", "construction", "parking"}
major = {"motorway", "trunk", "primary", "secondary", "tertiary"}
survey_ways = {
    "academic": [1558824992, 1558824993, 1558824994, 1558824995, 1558824996, 1558824997, 1558824998, 1558824999],
    "residences": [616586271, 1259656348, 1259656349, 1259656350, 1478812662, 1478812663, 1478812664],
    "sportsHall": [1312476042], "courts": [1356855517, 1356855518, 1558824990, 1558824991, 1558825003],
    "ground": [1558824989], "gardens": [1558825000, 1558825001], "busBay": [1312476043],
    "divineWord": [626647092],
}


def project(lon, lat):
    return ((lon - 78.465) * 10620, (17.405 - lat) * 11132)


def poly(points):
    return Polygon([project(*point) for point in points])


WEST_LAYOUT = json.loads((Path(__file__).resolve().parents[1] / "src/west-map-layout.json").read_text(encoding="utf-8-sig"))
west, south, east, north = WEST_LAYOUT["bounds"]
survey_limit = poly([(west,south),(east,south),(east,north+.006),(west,north+.006)])
nh65_extent = poly([(78.092, 17.626), (78.150, 17.626), (78.163, 17.611),
                    (78.207, 17.586), (78.258, 17.569), (78.258, 17.520),
                    (78.202, 17.520), (78.147, 17.530), (78.092, 17.557)])
extent = nh65_extent.union(poly(WEST_LAYOUT["opening"]).buffer(115)).intersection(survey_limit)
reservoir_overlap = poly([(78.230,17.368),(78.308,17.368),(78.308,17.428),(78.230,17.428)])
campus = poly([(78.092, 17.626), (78.145, 17.626), (78.145, 17.582),
               (78.125, 17.5794), (78.118, 17.5799), (78.092, 17.5799)])


def parts(geometry, shape):
    if geometry.is_empty:
        return
    if geometry.geom_type == shape:
        yield geometry
    elif hasattr(geometry, "geoms"):
        for child in geometry.geoms:
            yield from parts(child, shape)


def points(coords):
    return [[round(x, 2), round(z, 2)] for x, z in coords]


def area_features(geometry, attrs):
    for polygon in parts(geometry, "Polygon"):
        if polygon.area > .12:
            yield {**attrs, "p": points(polygon.exterior.coords),
                   **({"holes": [points(ring.coords) for ring in polygon.interiors]} if polygon.interiors else {})}


def number(raw, default=0):
    try:
        n = float(raw.split()[0])
        return n if math.isfinite(n) else default
    except (ValueError, IndexError):
        return default


def read_maps(files):
    nodes, ways, relations = {}, {}, {}
    for path in files:
        for _, item in ET.iterparse(path, events=("end",)):
            if item.tag not in {"node", "way", "relation"}:
                continue
            uid = int(item.attrib["id"])
            tags = {t.attrib["k"]: t.attrib["v"] for t in item.findall("tag")}
            if item.tag == "node":
                nodes[uid] = project(float(item.attrib["lon"]), float(item.attrib["lat"]))
            elif item.tag == "way":
                ways[uid] = ([int(n.attrib["ref"]) for n in item.findall("nd")], tags)
            elif tags.get("type") == "multipolygon":
                relations[uid] = ([(int(n.attrib["ref"]), n.attrib["role"]) for n in item.findall("member")
                                   if n.attrib["type"] == "way"], tags)
            item.clear()
    return nodes, ways, relations


def load_packed(path):
    return json.loads(gzip.decompress(path.read_bytes()))


def preserve(legacy):
    manifest = load_packed(legacy / "manifest.json.gz")
    tiles = [load_packed(legacy / f"{key}.json.gz") for key in manifest["tiles"]]
    return {
        "roads": [road for tile in tiles for road in tile["roads"]
                  if road["k"].removesuffix("_link") not in major],
        "buildings": [building for tile in tiles for building in tile["buildings"]],
        "parks": [*manifest["parks"], *(land for tile in tiles for land in tile["parks"])],
        "water": manifest["water"],
    }


def reservoir_features(folder):
    manifest = load_packed(folder / "manifest.json.gz")
    tiles = [load_packed(folder / f"{key}.json.gz") for key, (west, north, east, south) in manifest["tiles"].items()
             if reservoir_overlap.intersects(Polygon([(west,north),(east,north),(east,south),(west,south)]))]
    records = {
        "roads": [*manifest["roads"], *(road for tile in tiles for road in tile["roads"])],
        "water": [feature for feature in manifest["water"] if not feature.get("line")],
        "buildings": [building for tile in tiles for building in tile["buildings"]],
    }
    roads_by_grade = {}
    for road in records["roads"]:
        shape = LineString(road["p"])
        if reservoir_overlap.intersects(shape):
            key = (road["k"], road.get("y", 0))
            roads_by_grade.setdefault(key, []).append(shape)
    alignments = {key: unary_union(lines) for key, lines in roads_by_grade.items()}
    road_buffers = {key: (shape, shape.buffer(.32, cap_style=2)) for key, shape in alignments.items()}
    occupied = {key: unary_union([make_valid(Polygon(f["p"], f.get("holes", [])))
                                 for f in records[key]]).intersection(reservoir_overlap)
                for key in ("water","buildings")}
    return road_buffers, occupied


def reservoir_road_pieces(line, attrs, existing):
    retained = line
    alignment = existing.get((attrs["k"], attrs["y"]))
    if alignment and reservoir_overlap.intersects(line):
        network, coverage = alignment
        overlap = line.intersection(coverage)
        if overlap.length > min(1.25, line.length * .66):
            retained = line.difference(coverage)
    for part in parts(retained, "LineString"):
        if part.length <= .12:
            continue
        coords = points(part.coords)
        if retained is not line:
            for i in (0, -1):
                endpoint = Point(coords[i])
                if endpoint.distance(network) < .34 and endpoint.distance(line.boundary) > .05:
                    snapped = nearest_points(endpoint, network)[1]
                    coords[i] = points(snapped.coords)[0]
        yield {**attrs, "p": coords}


def convert(files, legacy, reservoirs):
    nodes, ways, relations = read_maps(files)
    data = preserve(legacy)
    known_roads, occupied = reservoir_features(reservoirs)
    surrounding = extent.difference(campus)
    def route(uid):
        refs = ways[uid][0]
        return [nodes[ref] for ref in refs] if all(ref in nodes for ref in refs) else []

    legacy_add = dict(data)
    for key in ("roads", "buildings", "parks", "water"):
        data[key] = []
        for record in legacy_add[key]:
            if key == "roads" or record.get("line"):
                shape = LineString(record["p"]).intersection(campus)
                data[key].extend({**record, "p": points(line.coords)} for line in parts(shape, "LineString"))
            else:
                shape = make_valid(Polygon(record["p"], record.get("holes", []))).intersection(campus)
                data[key].extend(area_features(shape, record))

    def polygon_record(uid, tags, shape):
        shape = make_valid(shape).intersection(surrounding)
        if shape.is_empty:
            return
        name = tags.get("name:en", tags.get("name", ""))
        label = {"n": name} if name else {}
        building = tags.get("building", "")
        water = (tags.get("natural") == "water" or tags.get("landuse") in {"basin", "reservoir"}
                 or tags.get("waterway") == "riverbank")
        land = tags.get("leisure", tags.get("landuse", tags.get("natural", "")))
        if tags.get("amenity") == "parking":
            land = "parking"
        if uid == 1558824989:
            land = "pitch"
        if uid in {626647091, 1558825002}:
            building = ""
            land = "grass"
        if building and building not in {"no", "ruins"}:
            if reservoir_overlap.intersects(shape) and shape.intersection(occupied["buildings"]).area > shape.area * .56:
                return
            levels = number(tags.get("building:levels", ""))
            for item in area_features(shape.simplify(.07, preserve_topology=True), label):
                area = Polygon(item["p"]).area
                h = number(tags.get("height", "")) / 10 or levels * .33 or (.62 if area > 13 else .42)
                data["buildings"].append({**item, "id": f"osm-{uid}", "k": building, "h": min(h, 20)})
        elif water or land in cover:
            if water and reservoir_overlap.intersects(shape) and shape.intersection(occupied["water"]).area > shape.area * .58:
                return
            key = "water" if water else "parks"
            data[key].extend(area_features(shape.simplify(.16, preserve_topology=True),
                                             {**label, "k": "water" if water else land}))

    relation_members = set()
    for uid, (members, tags) in relations.items():
        relevant = [key for key in ("building", "water", "natural", "waterway", "leisure", "landuse") if key in tags]
        if not relevant:
            continue
        outer = [LineString(coords) for way, role in members if way in ways and role!="inner" and len(coords := route(way)) > 1]
        inner = [LineString(coords) for way, role in members if way in ways and role=="inner" and len(coords := route(way)) > 1]
        if not outer:
            continue
        shells = [Polygon(line) for line in parts(linemerge(outer), "LineString") if line.is_ring]
        holes = [Polygon(line) for line in parts(linemerge(inner), "LineString") if line.is_ring]
        if shells:
            relation_members.update(way for way, _ in members)
            polygon_record(-uid, tags, unary_union([shell.buffer(0) for shell in shells])
                           .difference(unary_union([hole.buffer(0) for hole in holes])))

    work_zone = LineString(route(1475507676)).buffer(.45, cap_style=2)
    bypass = LineString(route(1273629723)).buffer(.52)
    data["parks"].extend(area_features(work_zone.difference(bypass), {"k":"construction"}))

    for uid, (_, tags) in ways.items():
        coords = route(uid)
        if len(coords) < 2:
            continue
        road = tags.get("highway", "")
        kind = road.removesuffix("_link")
        if kind in roads and tags.get("area")!="yes":
            line = LineString(coords[::-1] if tags.get("oneway") == "-1" else coords)
            region = extent if kind in major else surrounding
            # Drop duplicate private driveways inside the detailed campus footprint.
            height = int(number(tags.get("layer", "")))
            if not height:
                height = int(tags.get("bridge") not in (None,"no")) - int(tags.get("tunnel") not in (None,"no"))
            attrs = {"k": road, "y": height}
            if tags.get("oneway") in {"yes", "1", "-1"} or tags.get("junction") == "roundabout":
                attrs["oneway"] = True
            ref = tags.get("ref", "").replace(" ", "")
            if ref or tags.get("name:en", tags.get("name")):
                attrs["n"] = ref or tags.get("name:en", tags.get("name"))
            if road == "trunk" and ref == "" and line.length > 1:
                x,z = line.interpolate(.5, normalized=True).coords[0]
                if project(78.183,17.55)[0]<x<project(78.214,17.55)[0] and project(78.2,17.558)[1]<z<project(78.2,17.544)[1]:
                    attrs["n"] = "NH65"
            data["roads"].extend(reservoir_road_pieces(line.intersection(region), attrs, known_roads))
        elif tags.get("waterway") in {"stream","river","canal"} and tags.get("tunnel") not in {"yes","culvert"}:
            for part in parts(LineString(coords).intersection(surrounding), "LineString"):
                if part.length > .3:
                    data["water"].append({"k": tags["waterway"], "line":True, "p":points(part.coords)})
        if uid not in relation_members and len(coords) > 3 and coords[0] == coords[-1]:
            polygon_record(uid, tags, Polygon(coords))
    survey = {key:[points(route(uid)) for uid in uids] for key,uids in survey_ways.items()}
    return data, survey


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("osm", type=Path, nargs="+")
    parser.add_argument("--legacy", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--survey", type=Path, required=True)
    parser.add_argument("--reservoirs", type=Path, default=Path("public/data/extensions/reservoirs"))
    args = parser.parse_args()
    data, survey = convert(args.osm, args.legacy, args.reservoirs)
    for file, payload in ((args.output,data),(args.survey,survey)):
        file.write_text(json.dumps(payload, ensure_ascii=False, separators=(",",":"))+"\n",encoding="utf-8")
    print({key:len(features) for key,features in data.items()})


if __name__ == "__main__":
    main()
