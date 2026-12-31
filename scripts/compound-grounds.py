"""Bake campus walls and planting. Run at repository root with Python + Shapely 2.
The inferred outlines are landscape design envelopes, not cadastral data.
"""
import gzip
import json
import math
import random
import subprocess
import sys
from pathlib import Path

import numpy as np
from shapely import STRtree, prepare, union_all, contains_xy, get_coordinates, line_interpolate_point
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import linemerge, nearest_points

DATA = Path('public/data')
SRC = Path('src')


def read(key):
    return json.loads((SRC / (key + '.json')).read_bytes())


def poly(ring):
    return Polygon(ring).buffer(0)


def lines(shape):
    if shape.is_empty:
        return
    if shape.geom_type in ('LineString', 'LinearRing'):
        yield shape
    elif hasattr(shape, 'geoms'):
        for part in shape.geoms:
            yield from lines(part)


def pack(coords):
    points = []
    for x,z in coords:
        p = [round(x, 2),round(z, 2)]
        if not points or p!=points[-1]:
            points.append(p)
    return points


def paths(shape, length):
    parts = list(lines(shape))
    if len(parts) > 1:
        parts = lines(linemerge(parts))
    return [pack(p.coords) for p in parts if p.length > length]


sites = {}
existing = read('campus-infill-layouts')


def register(key, blocks, parcel=None, extra=(), gate=None, local=False):
    buildings = union_all([poly(r) for r in blocks])
    occupied = union_all([buildings, *extra])
    if parcel:
        area = poly(parcel).union(occupied.buffer(.38))
    else:
        # Keep the boundary close to the buildings on small urban lots.
        margin = 1.08 if local else 2.12
        area = occupied.convex_hull.buffer(margin, join_style='mitre', mitre_limit=1.45)
    sites[key] = (area, occupied, gate, local)


lake_sites = read('lakes-survey')['towers']
for key, plan in lake_sites.items():
    register(key, [t['p'] for t in plan['towers']], plan['parcel'])

for key, plan in read('west-campus-survey').items():
    if key in existing or key.startswith(('uoh-', 'malla-reddy-', 'chaitanya-bharathi-', 'mahatma-gandhi-')):
        continue  # Sub-buildings and separately modelled academic grounds.
    extra = [box(x-w*.6, z-d*.52, x+w*.6, z+d*.52) for x,z,w,d in plan.get('fields', [])]
    extra += [box(x-w-.16,z-d-.12,x+w+.16,z+d+.12) for x,z,w,d in plan.get('pools', [])]
    if plan.get('screen'):
        extra.append(poly(plan['screen']))
    register(key, [b['p'] for b in plan['blocks']], extra=extra, gate=plan.get('gate'))

for key, plan in read('kukatpally-survey').items():
    if not key.startswith('blocks-'):
        register('kukatpally:'+key, [b['p'] for b in plan['buildings']])

for key in ('elixir', 'lanco', 'ubuntu', 'zenon'):
    blocks = read('khajaguda-building-survey')[key]
    register(key, [b['p'] for b in blocks])

for key, parts in read('nanakramguda-surrounds-footprints').items():
    if key != 'wipro':  # Existing purpose-built gate, drives and planting.
        register(key, [b['p'] for b in parts])

bhooja = read('city-site-geometry')['bhooja']
register('bhooja', bhooja['shapes'], bhooja['grounds'][0])

for key, plan in existing.items():
    if plan.get('blocks') and not plan.get('walls'):
        register(key, [b[0] for b in plan['blocks']], local=True)

# Query only tiles touched by these sites, including the reservoir expansion.
reservoirs = json.loads(gzip.decompress((DATA / 'extensions/reservoirs/manifest.json.gz').read_bytes()))
tiles = {'tiles': set(), 'buildings': set(), 'extensions/reservoirs': set()}
for area, *_ in sites.values():
    x, z, a, b = area.buffer(6).bounds
    for folder, keys in tiles.items():
        # The western extension uses a different grid from the core city.
        size = reservoirs['tileSize'] if folder == 'extensions/reservoirs' else 200
        for u in range(math.floor(x/size), math.floor(a/size)+1):
            for v in range(math.floor(z/size), math.floor(b/size)+1):
                keys.add(f'{u}_{v}')

region = json.loads((DATA / 'region.json').read_bytes())
roads = json.loads((DATA / 'road-centerlines.json').read_bytes()) + region['roads'] + reservoirs['roads']
# The water renderer strokes open streams, canals and rivers as strips.
obstacles = []
for w in region['water']:
    if w.get('line') and len(w['p'])>=2:
        width = {'river':2.5,'canal':1.25}.get(w['k'],.63)
        obstacles.append(LineString(w['p']).buffer(width*.5))
    elif len(w['p'])>=3:
        obstacles.append(poly(w['p']))
# Retire small anonymous massings inside the group of towers, preserving
# named buildings, surveyed heights and separately modelled landmark IDs.
groups = {k:{'ids':set()} for k,s in sites.items() if not s[3]}
keys = list(groups)
cores = STRtree([sites[k][1].convex_hull for k in keys])
for folder, keys_in_folder in tiles.items():
    for key in sorted(keys_in_folder):
        file = DATA / folder / (key+'.json.gz')
        if not file.exists():
            continue
        tile = json.loads(gzip.decompress(file.read_bytes()))
        roads.extend(tile.get('roads', []))
        for obj in tile.get('buildings', []) + tile.get('parks', []):
            if folder == 'extensions/reservoirs' and obj.get('k') in ('commercial','residential','construction') and 'id' not in obj:
                continue
            if len(obj['p']) >= 3 and obj.get('k') not in ('grass', 'park', 'garden', 'wood', 'forest'):
                p = poly(obj['p'])
                if (obj.get('id') and obj.get('k')=='yes' and not any(obj.get(k) for k in ('n','h','levels'))
                        and p.area < 4 and len(matches:=cores.query(p,predicate='within'))):
                    groups[keys[min(matches)]]['ids'].add(obj['id'])
                else:
                    obstacles.append(p)

# Match the actual renderer widths without hardcoding a second road classification.
widths = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {pavementWidth} from './src/road-layout.mjs';
const kinds = JSON.parse(process.argv[1]);
console.log(JSON.stringify(Object.fromEntries(kinds.map(k=>[k,pavementWidth({k})]))));
""", json.dumps(sorted({r.get('k','') for r in roads}))]))
routes = [r for r in roads if len(r['p']) > 1]
streets = STRtree([LineString(r['p']) for r in routes])
blocks = STRtree(obstacles + [s[1] for s in sites.values()])


def nearby(area):
    query = area.buffer(6)
    land = union_all(blocks.geometries.take(blocks.query(query, predicate='intersects')))
    asphalt = []
    for i in streets.query(query, predicate='intersects'):
        r = routes[i]
        width = r.get('pavement', widths[r.get('k','')])
        asphalt.append(streets.geometries[i].intersection(query).buffer(width*.5+.085, quad_segs=3))
    return land, union_all(asphalt)


def gate_cut(edge, street, hint, solid, local):
    # Choose a clear straight span facing the nearest approach.
    target = Point(*hint[:2]) if hint else street
    best = None
    width = .48 if local else .88
    for a,b in zip(edge.coords, list(edge.coords)[1:]):
        run = LineString([a,b])
        if run.length < width+.16:
            continue
        p = nearest_points(run, target)[0] if not target.is_empty else run.centroid
        d = min(run.length-width/2-.08, max(width/2+.08, run.project(p)))
        portal = LineString([run.interpolate(d-width/2),run.interpolate(d+width/2)])
        mid = portal.centroid
        score = mid.distance(target) if not target.is_empty else -run.length
        if best is None or score < best[0]:
            if portal.distance(solid) > .11:
                best = (score, portal)
    if not best and not local:
        return gate_cut(edge,street,hint,solid,True)
    return best[1] if best else None


def fit_ring(area, blocked, occupied, surveyed):
    # Least-cost closed walk through a strip on either side of the parcel.
    # Penalise turns, leaving the survey, and especially crossing obstructions.
    edge = area.exterior
    count = math.ceil(edge.length/.18)
    step = np.arange(count) * (edge.length/count)
    def sample(d):
        return get_coordinates(line_interpolate_point(edge, (step+d)%edge.length))

    tangent = sample(.60)-sample(-.60)
    normal = tangent[:,::-1]*[-1,1]
    normal /= np.maximum(np.linalg.norm(normal,axis=1)[:,None],1e-6)
    offsets = np.arange(-9 if surveyed else -17,10 if surveyed else 18)*.137
    coords = sample(0)[:,None,:]+normal[:,None,:]*offsets[None,:,None]
    def inside(geom):
        prepare(geom)
        return contains_xy(geom,coords[:,:,0],coords[:,:,1])

    cost = 18*inside(blocked.buffer(.095)) + 36*inside(occupied.buffer(.38)) + abs(offsets)*(.72 if surveyed else .27)
    # Solve for each possible starting offset simultaneously. Backtrack the
    # cheapest route ending at that same offset, then simplify before export.
    n = len(offsets)
    penalty = np.abs(offsets[:,None]-offsets)*6
    penalty += penalty**2*.39
    total = np.where(np.eye(n),0,1e6)
    history = []
    for row in cost:
        options = total[:,:,None]+penalty
        history.append(options.argmin(axis=1).astype('uint8'))
        total = options.min(axis=1)+row
    start = index = total.diagonal().argmin()
    ring = []
    for samples,previous in zip(coords[::-1],history[::-1]):
        ring.append(samples[index])
        index = previous[start,index]
    shape = Polygon(ring).buffer(0)
    if shape.geom_type!='Polygon':
        shape = max(shape.geoms,key=lambda g:g.area)
    return Polygon(shape.exterior).simplify(.085)


def build(key, area, occupied, hint, local):
    buildings, road = nearby(area)
    gardens = []
    if key == 'bhooja':
        gardens = [poly([[-936.45,-314.6],[-933.1,-315],[-929.45,-284.9],[-932.98,-284.38]]).buffer(.38),
                   box(-943,-315.7,-940.3,-314.1),box(-928.7,-283.7,-925.4,-281.7)]
    if key=='allu-cinemas':
        gardens.append(occupied.buffer(.83))
    if key in ('acropolis','centaurus','sohini','bsrOne','bsrTwo','jyothi','vamsiram','kapil'):
        gardens.append(occupied.buffer(.6))
    # Existing houses stay on their own side of the fence. A drive entering the
    # lot breaks the frontage at its crossing, never along both sides of the drive.
    outside = union_all([g for g in getattr(buildings, 'geoms', [buildings])
                         if g.intersects(area.buffer(1.5)) and not g.intersects(occupied) and not area.contains(g)])
    protected = buildings.buffer(.235, quad_segs=2)
    solid = union_all([protected, occupied.buffer(.29),*gardens])
    search = area.buffer(4)  # maximum fit offset, entry apron and wall thickness
    foreign = union_all([outside.buffer(.39, quad_segs=2), *[p for p in reserved if p.intersects(search)]])
    # Fit a continuous ring. Compare offsets both inside and outside service
    # drives so a road running parallel to a wall does not leave a long gap.
    blocked = union_all([solid, road.buffer(.13), foreign.buffer(-.035)])
    parcel = fit_ring(area,blocked,occupied,key in lake_sites or key=='bhooja')
    if key=='rajapushpa-regalia-kokapet':
        # Keep the southeast corner on the near shoulder of the divided road.
        parcel = parcel.intersection(poly([[-1328,176],[-1303,176],[-1303,188.33],
            [-1308.67,189.00],[-1317.22,191.24],[-1328,192.5]]))
    if key=='zenon':
        # Keep the compound east of the stream and the curving link road.
        parcel = parcel.intersection(poly([[-1134.96,-40],[-1134.96,-26],[-1134.25,-23],
            [-1133.6,-19.6],[-1135.55,-16.6],[-1135.55,5],[-1130.66,15],
            [-1130,21],[-1100,21],[-1100,-40]]))
    edge = LineString(parcel.exterior.coords)
    gate = gate_cut(edge, road, hint, blocked, local)
    cut = gate.buffer(.006) if gate else Polygon()
    walls = paths(edge.difference(union_all([blocked,cut])), .28)
    if not walls and local:
        # Tiny urban plots can have only a short road-facing frontage.
        # Do not cut an entire segment away just to fit a gate.
        gate = None
        walls = paths(edge.difference(blocked), .18)
    if not walls:
        # Stay close to the walls of landlocked buildings.
        parcel = occupied.convex_hull.buffer(.36,join_style='mitre')
        edge = LineString(parcel.exterior.coords)
        walls = paths(edge.difference(blocked),.16)
        if not walls:
            return None
    wall = union_all([LineString(p) for p in walls])
    entry = []
    if gate:
        # Include the full lane through the opening in the planting exclusion.
        a,b = gate.coords
        dx,dz = (b[1]-a[1])/gate.length,(a[0]-b[0])/gate.length
        x,z = gate.centroid.coords[0]
        line = LineString([(x-dx*1.7,z-dz*1.7),(x+dx*1.7,z+dz*1.7)])
        entry = paths(line.intersection(parcel.buffer(.65)).difference(union_all([solid,road,wall,foreign]).buffer(gate.length*.39)),.35)
        # Include end posts, not just the wall centreline, at sharp corners.
        half_width = min(gate.length*.34, gate.length/2-.11)
        if any(LineString(p).distance(wall) <= half_width+.1 for p in entry):
            entry = paths(union_all([LineString(p) for p in entry]).difference(wall.buffer(half_width+.11)), .35)
        entry = [p for p in entry if LineString(p).distance(gate.centroid)<.02]
    # Keep the planted walk continuous where space permits.
    walk = []
    if not local and parcel.area>80:
        ring = parcel.buffer(-.88, join_style='mitre').boundary
        walk = paths(ring.difference(union_all([solid,road,foreign]).buffer(.28)).difference(wall.buffer(.21)),2.2)
    trail = union_all([LineString(p) for p in walk+entry])
    clearance = union_all([solid,road,foreign,trail.buffer(.14),gate.buffer(.28) if gate else Polygon(),
                           *[LineString(p).buffer(.41) for p in entry]])
    assert wall.distance(buildings) > .18 and (road.is_empty or wall.distance(road)>.09), key
    if entry:
        assert LineString(entry[0]).distance(wall)>gate.length*.34, key
    if walk:
        assert all(LineString(p).distance(wall)>.17 for p in walk), key
    if gate:
        assert gate.distance(buildings)>.22, key
    return plant(key,parcel,clearance,local,edge,walls,gate,entry,walk)


def plant(key,parcel,clearance,local,edge,walls,gate,entry,walk):
    size = .27 if local else .46
    # Leave room for the end posts as well as the tree crown.
    free = parcel.buffer(-size-.10).difference(clearance.buffer(size))
    if free.area<2:
        size = .26
        free = parcel.buffer(-size-.10).difference(clearance.buffer(size))
    prepare(free)
    randomizer = random.Random(key)
    trees = []
    x,z,a,b = free.bounds
    budget = min(18 if local else 86, max(6, round(parcel.length*.62)))
    for i in range(0 if free.is_empty else budget*65):
        if i < budget*10:
            # Sample the two sides of the walk first, then the interior gardens.
            p = edge.interpolate(randomizer.random(), normalized=True)
            u,v = p.x+randomizer.uniform(-2,2),p.y+randomizer.uniform(-2,2)
        else:
            u,v = randomizer.uniform(x,a),randomizer.uniform(z,b)
        u,v = round(u,2),round(v,2)
        if free.contains(Point(u,v)) and all((c-u)**2+(d-v)**2>(.36 if size<.4 else 1.07) for c,d in trees):
            trees.append([u,v])
            if len(trees)==budget:
                break
    assert all(parcel.contains(Point(t)) and Point(t).distance(clearance)>size-.02 for t in trees), key
    if not local:
        groups[key]['ring'] = pack(parcel.buffer(.47).simplify(.22).exterior.coords[:-1])
        print(key, len(trees), round(sum(LineString(p).length for p in walls)/edge.length*100), 'gate' if gate else '-',len(walk))
    approaches = [LineString(p).buffer(.38) for p in entry]
    if walls:
        reserved.append(union_all([parcel,*approaches]).buffer(.26))
    lawns = []
    if not local:
        # Fit planted courts to open ground. Leave a bare apron at the towers
        # and avoid disconnected slivers between footpaths and road kerbs.
        pockets = free.buffer(-.17,quad_segs=2).buffer(.38,quad_segs=2)
        for part in sorted(getattr(pockets,'geoms',[pockets]),key=lambda p:-p.area):
            if part.area<2 or len(lawns)>=10:
                break
            garden = part.simplify(.115)
            if not parcel.buffer(-.11).contains(garden) or garden.intersects(clearance):
                continue
            lawn = [pack(r.coords[:-1]) for r in [garden.exterior,*garden.interiors]]
            if all(len(r)>=3 for r in lawn) and Polygon(lawn[0],lawn[1:]).is_valid:
                lawns.append(lawn)
    return dict(lawns=lawns,small=size<.4, walls=walls, trees=trees, gate=pack(gate.coords) if gate else [], entry=entry, walk=walk)


reserved = []
output = {key:p for key,site in sites.items() if (p:=build(key,*site))}
print('No clear frontage:', sorted(sites.keys()-output.keys()))
# Only fill unused garden pockets in the separately drawn school compounds.
# Keep their own walls, gates, courts and approach lanes.
for key, plan in existing.items():
    if not plan.get('walls') or not plan.get('blocks') or plan.get('trees') or plan.get('courts'):
        continue
    runs = union_all([LineString(p) for p in plan['walls']])
    parcel = runs.convex_hull
    if parcel.geom_type!='Polygon':
        continue
    buildings, road = nearby(parcel)
    clearance = union_all([buildings.buffer(.25),road,runs.buffer(.13),
        *[poly(p[0]).buffer(.28) for p in plan['blocks']],
        *[p for p in reserved if p.intersects(parcel)],
        *[Point(t).buffer(.15) for t in plan.get('lights',[])],
        *[LineString(p).buffer(plan.get('driveWidth',.441)/2+.06) for p in plan.get('paths',[])]])
    planting = plant(key,parcel,clearance,True,parcel.exterior,[],None,[],[])
    if planting['trees']:
        output[key] = planting


def check_clearance(plans):
    """Check the rounded, exported geometry, including neighbouring entrances."""
    envelopes = []
    names = list(plans)
    for key in names:
        plan = plans[key]
        walls = union_all([LineString(run) for run in plan['walls']]).buffer(.09)
        gate = LineString(plan['gate'])
        frontage = walls.union(gate.buffer(.09))
        crowns = union_all([Point(p) for p in plan['trees']]).buffer(.23 if plan['small'] else .415)
        grass = union_all([Polygon(r[0],r[1:]) for r in plan['lawns']])
        walks = union_all([LineString(p) for p in plan['walk']]).buffer(.10)
        apron = union_all([LineString(p).buffer(min(gate.length*.34,gate.length/2-.11))
                           for p in plan['entry']])
        assert frontage.disjoint(grass) and frontage.disjoint(crowns), key
        assert walls.disjoint(walks) and walls.disjoint(apron), key
        envelopes.append(union_all([frontage,crowns,grass,walks,apron]))
    index = STRtree(envelopes)
    for i,shape in enumerate(envelopes):
        for j in index.query(shape, predicate='intersects'):
            assert i==j, (names[i],names[j])


# Golden Mile Plot 1. Keep the full frontage on the same side of the
# junction as the towers. Coordinates are relative to the two road axes.
def trilight_grounds():
    c = 1 / math.hypot(1, .41)
    s = c * .41

    def line(*points):
        return [[round(-1375.36+u*c-v*s, 3), round(35.92+u*s+v*c, 3)] for u,v in points]

    outline = line((-21,-1.94), (-19.45,-9.4), (-16.45,-8.53), (-4.21,-11.37),
                   (-1.73,-11.48), (-1.62,-2.35), (-2.06,-1.94))
    gate = line((-14.16,-1.94), (-12.88,-1.94))
    grounds = dict(small=False, gate=gate, walls=[[gate[0], *outline, gate[1]]],
        entry=[line((-13.52,-.08), (-13.52,-6.65))],
        walk=[line((-16.62,-3.8), (-16.62,-2.85), (-5.05,-2.85), (-5.05,-5.22)),
              line((-10.83,-2.85), (-10.83,-3.59)),
              line((-13.52,-6.65), (-13.52,-7.92), (-8,-7.92), (-8,-2.85))],
        lawns=[[line((-20.47,-2.42), (-19.17,-8.74), (-19.09,-7.57), (-19.09,-2.42))],
               [line((-7.42,-2.29), (-5.62,-2.29), (-5.62,-2.55), (-7.42,-2.55))],
               [line((-4.64,-2.32), (-4.64,-4.81), (-2.25,-4.81), (-2.25,-2.32))],
               [line((-12.37,-8.22), (-4.28,-10.87), (-2.32,-10.87), (-2.32,-9.34), (-7.3,-9.34))]],
        trees=line(*[(-19.98+.22*i,-2.66-i) for i in range(5)],
                   (-18.21,-2.66), (-17.33,-2.66),
                   (-4.12,-3.04), (-3.12,-3.04), (-4.12,-4.12), (-3.12,-4.12),
                   *[(-2.39,-5.14-i) for i in range(6)],
                   *[(-3.49-i,-10.46+.235*i) for i in range(7)],
                   (-10.45,-8.69), (-11.45,-8.58)))
    return outline, grounds


groups['the-trilight-kokapet']['ring'], output['the-trilight-kokapet'] = trilight_grounds()
check_clearance(output)
for group in groups.values():
    group['ids'] = sorted(group['ids'])
if '--kokapet' in sys.argv:
    # Preserve hand-drawn grounds outside the district when doing a local bake.
    district = box(-1720, -40, -1270, 202)
    def merge(name, plans):
        result = read(name)
        for key, plan in plans.items():
            if key in sites and district.contains(sites[key][1].centroid):
                result[key] = plan
        return result
    output = merge('compound-grounds', output)
    groups = merge('compound-infill', groups)

for name, data in [('compound-grounds',output), ('compound-infill',groups)]:
    raw = json.dumps(data, separators=(',', ':'))+'\n'
    file = SRC / (name+'.json')
    if '--check' in sys.argv:
        assert raw == file.read_text(), 'Regenerate '+name
    else:
        file.write_text(raw, newline='\n')
print(len(output), 'sites', sum(len(p['trees']) for p in output.values()), 'trees')
