"""Build a static, ORR-clipped map from an OSM PBF and relation 5634923/full.json.

Usage: python scripts/build-region.py extract.osm.pbf orr.json public/data
Dependencies: osmium, shapely. Input data is ODbL 1.0.
"""
import gzip
import json
import math
import sys
from collections import Counter, OrderedDict
from datetime import datetime, timezone
from pathlib import Path

import osmium
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, unary_union
from shapely.prepared import prep

TILE = 200
MAJOR = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary'}
STREETS = MAJOR | {'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'tertiary_link', 'residential', 'living_street', 'unclassified', 'service', 'pedestrian', 'footway', 'cycleway', 'path'}
COVER = {'forest', 'wood', 'grass', 'meadow', 'orchard', 'farmland', 'residential', 'industrial', 'commercial', 'recreation_ground', 'scrub', 'military', 'cemetery', 'park', 'garden', 'nature_reserve', 'golf_course', 'pitch', 'stadium', 'apron', 'aerodrome', 'sand', 'bare_rock'}


LOCALITY_KINDS = {'city', 'town', 'village', 'suburb', 'quarter', 'neighbourhood'}
NON_LOCALITY_TAGS = ('shop', 'office', 'craft', 'amenity', 'tourism', 'building')
# Confirmed source nodes tagged as neighbourhoods even though they describe individual premises.
NON_LOCALITY_NAMES = {
    'anjaneya towers',
    'school',
    'studiorigin - interior designer in hyderabad',
    'vayun meadows by anantha infra',
}


def locality_name(tags):
    if tags.get('place') not in LOCALITY_KINDS:
        return None
    if any(tags.get(key) not in (None, '', 'no') for key in NON_LOCALITY_TAGS):
        return None
    name = (tags.get('name:en') or tags.get('name') or '').strip()
    if not name or ' '.join(name.casefold().split()) in NON_LOCALITY_NAMES:
        return None
    return name


def project(lon, lat):
    return (lon - 78.465) * 10620, (17.405 - lat) * 11132


def read_boundary(path):
    elements = json.loads(path.read_text(encoding='utf-8'))['elements']
    nodes = {e['id']: project(e['lon'], e['lat']) for e in elements if e['type'] == 'node'}
    ways = {e['id']: e['nodes'] for e in elements if e['type'] == 'way'}
    main = [LineString([nodes[n] for n in ways[m['ref']]]) for m in elements[-1]['members'] if m['role'] == 'forward']
    merged = linemerge(main)
    rings = [line for line in merged.geoms if line.is_ring and line.length > 10000]
    if len(rings) != 2:
        raise ValueError(f'Expected two closed ORR carriageways; found {len(rings)}')
    outer = max((Polygon(line) for line in rings), key=lambda polygon: polygon.area).buffer(0)
    return outer, rings


def coords(sequence):
    return [[round(x, 2), round(z, 2)] for x, z in sequence]


def parts(shape, kind):
    if shape.geom_type == kind and not shape.is_empty:
        yield shape
    elif hasattr(shape, 'geoms'):
        for item in shape.geoms:
            yield from parts(item, kind)


def area_feature(shape, kind, name=None):
    result = {'p': coords(shape.exterior.coords), 'k': kind}
    if shape.interiors:
        result['holes'] = [coords(ring.coords) for ring in shape.interiors if Polygon(ring).area > .15]
    if name:
        result['n'] = name
    return result


class Export(osmium.SimpleHandler):
    def __init__(self, boundary, output):
        super().__init__()
        self.boundary = boundary.buffer(.7)
        self.inside = prep(self.boundary)
        self.bounds = self.boundary.bounds
        self.tiles = output / 'tiles'
        self.tiles.mkdir(parents=True, exist_ok=True)
        self.spool = output.parent.parent / '.cache' / 'tile-spool'
        self.spool.mkdir(parents=True, exist_ok=True)
        self.handles = OrderedDict()
        self.tiles_seen = set()
        self.counts = Counter()
        self.urban = Counter()
        self.overview = {k: [] for k in ('roads', 'water', 'parks', 'rail', 'buildings', 'places')}
        self.names = {}

    def in_bounds(self, x, z):
        a, b, c, d = self.bounds
        return a <= x <= c and b <= z <= d

    def position(self, located):
        return project(located.lon, located.lat)

    def tile_write(self, kind, feature, x, z):
        key = f'{math.floor(x / TILE)}_{math.floor(z / TILE)}'
        if key not in self.handles:
            if len(self.handles) >= 48:
                _, previous = self.handles.popitem(last=False)
                previous.close()
            mode = 'a' if key in self.tiles_seen else 'w'
            self.handles[key] = (self.spool / f'{key}.jsonl').open(mode, encoding='utf-8')
            self.tiles_seen.add(key)
        self.handles.move_to_end(key)
        self.handles[key].write(json.dumps([kind, feature], ensure_ascii=False, separators=(',', ':')) + '\n')
        self.counts[kind] += 1

    def add_name(self, name, kind, x, z):
        if not name or len(name) > 100:
            return
        self.names.setdefault((name.casefold(), kind), [name, kind, round(x, 1), round(z, 1)])

    def node(self, node):
        name = locality_name(node.tags)
        if not name:
            return
        x, z = self.position(node.location)
        if self.in_bounds(x, z) and self.inside.covers(Point(x, z)):
            self.add_name(name, 'Neighbourhood', x, z)
            self.overview['places'].append({'n': name, 'p': [round(x, 1), round(z, 1)], 'k': node.tags['place']})

    def way(self, way):
        tags = way.tags
        road = tags.get('highway')
        railway = tags.get('railway') == 'rail'
        water = tags.get('waterway') in {'river', 'canal', 'stream'}
        runway = tags.get('aeroway') in {'runway', 'taxiway'}
        if not (road in STREETS or railway or water or runway):
            return
        if not any(node.location.valid() and self.in_bounds(*self.position(node.location)) for node in way.nodes):
            return
        points = [self.position(node.location) for node in way.nodes if node.location.valid()]
        if len(points) < 2:
            return
        shape = LineString(points).simplify(.09 if road in STREETS else .25)
        if not self.inside.covers(shape):
            shape = self.boundary.intersection(shape)
        name = tags.get('name:en') or tags.get('name')
        try:
            level = max(0, min(3, int(tags.get('layer', '0'))))
        except ValueError:
            level = 0
        if tags.get('bridge') in ('yes', 'viaduct'):
            level = max(1, level)
        for line in parts(shape, 'LineString'):
            if line.length < .15:
                continue
            center = line.interpolate(.5, normalized=True)
            self.add_name(name, 'Street' if road else 'Map feature', center.x, center.y)
            k = road or tags.get('waterway') or tags.get('aeroway') or 'rail'
            if road in MAJOR or water or railway or runway:
                table = 'water' if water else 'rail' if railway else 'roads'
                if not (water and k == 'stream' and line.length < 10):
                    feature = {'p': coords(line.simplify(.38).coords), 'k': k}
                    if name and water:
                        feature['n'] = name
                    if water:
                        feature['line'] = True
                    if level:
                        feature['y'] = level
                    self.overview[table].append(feature)
            if road in STREETS:
                self.split_street(line, k, level)

    def split_street(self, line, kind, level):
        a, b, c, d = line.bounds
        if math.floor(a / TILE) == math.floor(c / TILE) and math.floor(b / TILE) == math.floor(d / TILE):
            self.tile_write('roads', {'p': coords(line.coords), 'k': kind, **({'y': level} if level else {})}, a, b)
            return
        for tx in range(math.floor(a / TILE), math.floor(c / TILE) + 1):
            for tz in range(math.floor(b / TILE), math.floor(d / TILE) + 1):
                cell = box(tx * TILE, tz * TILE, (tx + 1) * TILE, (tz + 1) * TILE)
                for section in parts(cell.intersection(line), 'LineString'):
                    self.tile_write('roads', {'p': coords(section.coords), 'k': kind, **({'y': level} if level else {})}, (tx + .5) * TILE, (tz + .5) * TILE)

    def area(self, area):
        tags = area.tags
        building = tags.get('building') or tags.get('building:part')
        land = tags.get('leisure') or tags.get('landuse') or tags.get('natural') or tags.get('aeroway')
        water = tags.get('natural') == 'water' or tags.get('landuse') == 'reservoir' or tags.get('waterway') == 'riverbank'
        if not (building or water or land in COVER):
            return
        for outer in area.outer_rings():
            points = [self.position(node.location) for node in outer if node.location.valid()]
            if len(points) < 4:
                continue
            a, b, c, d = min(p[0] for p in points), min(p[1] for p in points), max(p[0] for p in points), max(p[1] for p in points)
            x0, z0, x1, z1 = self.bounds
            if a > x1 or b > z1 or c < x0 or d < z0:
                continue
            name = tags.get('name:en') or tags.get('name')
            holes = [[self.position(node.location) for node in ring if node.location.valid()] for ring in area.inner_rings(outer)]
            shape = Polygon(points, [hole for hole in holes if len(hole) >= 4])
            if not shape.is_valid:
                shape = shape.buffer(0)
            if not self.inside.covers(shape):
                shape = self.boundary.intersection(shape)
            minimum_area = .045 if building else .12 if water else .5
            for part in parts(shape, 'Polygon'):
                if part.area < minimum_area:
                    continue
                center = part.representative_point()
                x, z = center.x, center.y
                self.add_name(name, 'Building' if building else 'Water' if water else 'Park or area', x, z)
                if building:
                    feature = area_feature(part.simplify(.075, preserve_topology=True), building)
                    try:
                        height = float(tags.get('height', '').split()[0]) / 10
                    except (ValueError, IndexError):
                        try:
                            height = float(tags.get('building:levels', '0')) * .3
                        except ValueError:
                            height = 0
                    feature['h'] = round(min(max(0, height), 35), 2)
                    self.tile_write('buildings', feature, x, z)
                    self.urban[(math.floor(x / 32), math.floor(z / 32))] += part.area
                else:
                    table = 'water' if water else 'parks'
                    feature = area_feature(part.simplify(.22, preserve_topology=True), 'water' if water else land, name)
                    if part.area > (2.5 if water else 8):
                        self.overview[table].append(feature)
                    if not water and land not in {'residential', 'industrial', 'commercial', 'farmland', 'military'}:
                        self.tile_write('parks', feature, x, z)

    def finish(self, output, boundary, rings):
        for handle in self.handles.values():
            handle.close()
        for key in sorted(self.tiles_seen):
            data = {k: [] for k in ('roads', 'buildings', 'parks')}
            with (self.spool / f'{key}.jsonl').open(encoding='utf-8') as handle:
                for row in handle:
                    kind, feature = json.loads(row)
                    data[kind].append(feature)
            with gzip.open(self.tiles / f'{key}.json.gz', 'wt', encoding='utf-8', compresslevel=6) as handle:
                json.dump(data, handle, ensure_ascii=False, separators=(',', ':'))
        road_count = self.counts['roads']
        self.overview['meta'] = {'source': 'OpenStreetMap contributors via Geofabrik', 'license': 'ODbL-1.0', 'fetched': datetime.now(timezone.utc).isoformat(), 'boundaryRelation': 5634923, 'buildingCount': self.counts['buildings'], 'streetSegments': road_count, 'tileSize': TILE, 'tileFormat': 'gzip', 'tiles': sorted(self.tiles_seen), 'bounds': list(boundary.bounds)}
        self.overview['boundary'] = coords(boundary.simplify(.4).exterior.coords)
        self.overview['orr'] = [coords(ring.simplify(.22).coords) for ring in rings]
        self.overview['urban'] = [[x, z, min(6, math.ceil(area / 75))] for (x, z), area in self.urban.items() if area > 12]
        write(output / 'region.json', self.overview)
        # Keep source capitalization from overriding the curated map labels.
        campuses = json.loads((Path(__file__).resolve().parents[1] / 'src/campus-infill-index.json').read_text(encoding='utf8'))
        for campus in campuses.values():
            title = campus.get('title', '')
            if 'School' not in title or 'center' not in campus:
                continue
            for name in (title, title.replace('St. ', 'St ')):
                row = self.names.get((name.casefold(), 'Building'))
                if row and math.dist(row[2:], campus['center']) < 3:
                    row[0] = title
        # Replaced by surveyed landmarks. Match both name and parcel so that
        # future branches elsewhere retain their search results.
        # Bommarillu is one frontage west of Cycle World in Miyapur.
        restaurant = self.names.get(('bommarillu restaurant', 'Building'))
        if restaurant and tuple(restaurant[2:]) == (-1077.6, -1014.7):
            restaurant[2:] = [-1080.3, -1014.8]
        stale_buildings = {
            ('apollo pharmacy', -1411.3, -985),
            ('SAREENIKETRHAN SHOPPING MALL', 1361.6, -14.6),
            ('PC Jeweller', 1085.4, 37.6),
            ('HDFC', 937.3, 612.7),
            ('swagath grand', 939.6, -860.8),
            ('Remedy Hospital', -725.6, -1006.8),
            ('Remedy Hosptials', -705.9, -998.4),
            ('DCB Bank', -1472.3, -998.1),
            ('Smiline Dental Hospital', -854.4, -612.7),
            ('Hotel Amaravathi', 379.7, -629),
            ('Kotak Mahindra Bank', 1085.1, 41.7),
        }
        write(output / 'search.json', [
            [name, kind, x, z] for name, kind, x, z in self.names.values()
            if name != 'Manju Cinema' and (kind != 'Building' or (name, x, z) not in stale_buildings)
        ])
        print(f'{len(self.tiles_seen)} tiles; {self.counts}; {len(self.names)} named features', flush=True)


def write(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')


if __name__ == '__main__':
    extract, relation, destination = map(Path, sys.argv[1:4])
    boundary, rings = read_boundary(relation)
    print(f'ORR boundary prepared, {boundary.area / 10000:.0f} km²', flush=True)
    export = Export(boundary, destination)
    export.apply_file(str(extract), locations=True, idx='flex_mem')
    export.finish(destination, boundary, rings)
