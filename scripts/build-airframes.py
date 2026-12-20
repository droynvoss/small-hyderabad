"""Bake open airliners into src/airframe-meshes.json (run from repo root).
Python 3.12: pip install numpy==2.5.5 scipy==1.18.1 trimesh==5.2.5 shapely==2.2.0
Only needed to change geometry. Keep artwork independent of these sources.
"""
from collections import defaultdict
from pathlib import Path
import json
import tempfile
from urllib.request import urlretrieve

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import shapely as sh
import trimesh

CACHE = Path(tempfile.gettempdir()) / 'rgia-airframes'
OUTPUT = Path('src/airframe-meshes.json')
AMV = 'https://raw.githubusercontent.com/amvlab/aircraft-models/91d835e8e851b2317fe79af291c9fed6153fd525/models/'
BLUE = 'https://raw.githubusercontent.com/oktal3700/bluebell/71d530a6dabf6165a2a4f13455942000aa0bb2b0/'
# X-Plane index ranges exclude moving gear, which the map deploys separately.
BLUEBELL = {
    'A321': ('BB_Airbus/A321/A321_AAR', [(0, 6441), (8529, 8649)]),
    'B77W': ('BB_Boeing/B77W/B77W_AAL', [(0, 54), (3294, 9753)]),
    'AT72': ('BB_Props/AT72/AT72_AIZ', [(0, 5916), (8325, 8901)]),
    'E145': ('BB_Jets/E145/E145_AMX', [(0, 6069), (7254, 7572), (7728, 7824)]),
    'E175': ('BB_Jets/E175/E170_ACA', [(0, 5466)]),
}


def download(name, url):
    target = CACHE / name
    if not target.exists():
        CACHE.mkdir(exist_ok=True)
        urlretrieve(url, target)
    return target


def source(code):
    if code in BLUEBELL:
        path, ranges = BLUEBELL[code]
        lines = download(code+'.obj', BLUE+path+'.obj').read_text().splitlines()
        v = np.array([l.split()[1:4] for l in lines if l.startswith('VT ')], float)
        ids = np.array([i for l in lines if l.startswith('IDX') for i in l.split()[1:]], int)
        faces = np.concatenate([ids[a:b] for a, b in ranges]).reshape(-1, 3)[:, ::-1]
        v[:, ::2] *= -1
    else:
        mesh = trimesh.load(download(code+'.glb', AMV+code+'_nologo.glb'), force='mesh', process=False)
        v, faces = mesh.vertices[:, [2, 1, 0]].copy(), mesh.faces
        v[:, 2] *= -1
        if v[v[:, 1].argmax(), 2] > np.mean(v[:, 2]):
            v[:, ::2] *= -1
    v -= (v.min(0)+v.max(0))/2
    # Weld UV seams before identifying the fuselage, fin, nacelles and fans.
    _, inverse = np.unique(v.round(3), axis=0, return_inverse=True)
    x, y, z = inverse.ravel()[faces].T
    edges = coo_matrix((np.ones(len(x)*2), (np.r_[x, y], np.r_[y, z])), shape=(inverse.max()+1,)*2)
    labels = connected_components(edges, directed=False)[1][x]
    order = sorted(set(labels), key=lambda label: -np.count_nonzero(labels == label))
    return [v[faces[labels == label]] for label in order]


# Pinned donor component numbers, vertical cabin datum, radius and approximate
# door stations (fraction of length from nose). A single fin is rebuilt below.
# (datum, radius, fin, engines, fans, discarded extras, doors)
FLEET = {
    'A320': (-2.35, 1.98, 10, [1, 2], [11, 12, 15, 16], [], [.12, .46, .49, .815]),
    'A321': (-2.45, 1.98, 4, [1, 2], [22, 43, 51], [], [.106, .315, .61, .838]),
    'B737': (-3.2, 1.91, 7, [1, 2], [8, 9], [], [.11, .446, .476, .813]),
    'B77W': (-3.79, 3.14, 14, [1, 2, 5, 6], [23, 63], [], [.095, .285, .478, .665, .836]),
    'B787': (-3.49, 2.95, 5, [3, 4], [16, 17], [], [.116, .303, .615, .806]),
    'A350': (-3.23, 3.15, 6, [1, 2], [15, 16], [], [.106, .295, .603, .823]),
    'A380': (-13.65, 8.72, 5, [1, 2, 3, 4], [6, 7, 8, 9, 20, 21], [], [.097, .28, .455, .65, .83]),
    'AT72': (-1.84, 1.36, 5, [3, 4], [6, 7, *range(20, 32)], [17, 19], [.199, .737]),
    'E145': (-1.19, 1.2, 6, [1, 2], [14, 27], [5], [.158, .499, .674]),
    'E175': (-2.1, 1.58, 13, [1, 2, 5, 6], [26, 37], [], [.136, .769]),
}

# Longitudinal station (fraction of half-length) and height (in radii) inside
# each wing box. A stretch keeps the same relative mounting point.
SOCKETS = {
    'A320': (-.046, -.43), 'A321': (-.017, -.52), 'B737': (-.035, -.47),
    'B77W': (-.035, -.47), 'B787': (-.055, -.37), 'A350': (-.055, -.59),
    'A380': (-.055, -.59), 'AT72': (-.06, -.85), 'E145': (-.105, -.94), 'E175': (-.02, -.67),
}


def half(triangles):
    """Clip through the center, not by centroid. Mirror at runtime."""
    for face in triangles:
        if face[:, 0].max() <= 0:
            continue
        if face[:, 0].min() >= 0:
            yield face
            continue
        points = []
        for i, p in enumerate(face):
            q = face[i-1]
            if (p[0] > 0) != (q[0] > 0):
                points.append(q+(p-q)*(q[0]/(q[0]-p[0])))
            if p[0] > 0:
                points.append(p)
        for i in range(2, len(points)):
            yield np.array([points[0], points[i-1], points[i]])


# Project diagonally onto the nose so the windscreen continues around both sides.
PROJECTION = np.array([[.65, 0], [0, 1], [-1, 0]])


def openings(code, skin, length, r, doors):
    # The first and last stations mark the limits of the occupied cabin.
    wide = code in ('A350', 'B787', 'B77W', 'A380')
    pitch = (.81 if wide else .775) * (2.4 if code == 'A380' else 1)
    for row in ([-.18, .48] if code == 'A380' else [.14]):
        for a, b in zip(doors, doors[1:]):
            count = round((b-a)*length/pitch)-1
            for j in range(1, count+1):
                u = (a+(b-a)*j/(count+1)-.5)*length+.64*r
                w = pitch*(.25 if code == 'B787' else .219)
                h = w*1.36
                yield sh.Polygon([(u+dx*w, r*row+dy*h) for dx, dy in
                                  [(-1, -.53), (-.6, -1), (.6, -1), (1, -.53),
                                   (1, .53), (.6, 1), (-.6, 1), (-1, .53)]])
    # Fit the inner post to the actual nose profile at both pane heights.
    center = np.array([p for face in skin for p in face if p[0] < .0001 and p[2] > length*.26])
    def crown(y):
        points = center[center[:, 1].argsort()]
        return -np.interp(r*y, points[:, 1], points[:, 2])+.048*r
    lo, hi = (-.055, .19) if code == 'A380' else (.16, .46)
    l, h = crown(lo), crown(hi)
    for pane in [[(l, lo), (l+.59*r, lo-.035), (h+.5*r, hi), (h, hi)],
                 [(l+.64*r, lo-.04), (l+1.1*r, lo-.05), (h+.93*r, hi-.01), (h+.55*r, hi)],
                 [(l+1.15*r, lo-.05), (l+1.46*r, lo+.03), (h+1.15*r, hi-.04), (h+.98*r, hi-.01)]]:
        yield sh.Polygon([(u, y*r) for u, y in pane])


def door_lines(length, radius, doors):
    for station in doors:
        u = length*(station-.5)+radius*.625
        w = min(radius*.23, length*.011)
        h = min(radius*.53, length*.024)
        if .4 < station < .55:
            h *= .63
        outline = sh.box(u-w*.68, -h*.84, u+w*.68, h*.84).buffer(w*.32, quad_segs=2)
        yield outline.difference(outline.buffer(-w*.085))


def glaze(parts, skin, windows, radius, seams, mask):
    """Cut the actual donor facets, then bevel the reveal down to recessed glass."""
    tree = sh.STRtree(windows+seams)
    for face in skin:
        uv = face @ PROJECTION
        matrix = np.column_stack([uv, np.ones(3)])
        polygon = sh.Polygon(uv)
        hits = tree.query(polygon, predicate='intersects')
        if not len(hits) or np.linalg.det(matrix) < 1e-7:
            parts['body'].append(face)
            continue
        inverse = np.linalg.solve(matrix, face)
        def lift(coords):
            return np.column_stack([coords, np.ones(len(coords))]) @ inverse
        def triangles(p):
            for t in sh.constrained_delaunay_triangles(p).geoms:
                yield sh.get_coordinates(t)[:3][::-1]
        for i in hits:
            if i >= len(windows):
                seam = seams[i-len(windows)]
                parts['seam'].extend(lift(t) for t in triangles(polygon.intersection(seam)))
                polygon = polygon.difference(seam)
                continue
            window = windows[i]
            cut = polygon.intersection(window)
            boundary = polygon.intersection(window.boundary)
            polygon = polygon.difference(window)
            origin = np.array(window.centroid.coords[0])
            def inset(coords):
                # The same linear offset on both sides of each donor edge.
                return lift(coords)+((origin-coords)*.17) @ np.array([[.4, 0, -.74], [0, 1, 0]]) - radius*np.array([.015, 0, .00975])
            for tri in triangles(cut):
                parts['glass'].append(inset(tri))
            for segment in sh.get_parts(boundary):
                coords = sh.get_coordinates(segment)
                for a, b in zip(coords, coords[1:]):
                    p, q = lift([a, b])
                    s, t = inset([a, b])
                    part = 'fan' if mask and i >= len(windows)-3 else 'rim'
                    parts[part].extend([[p, q, t], [p, t, s]])
        parts['body'].extend(lift(t) for t in triangles(polygon))


def build(code):
    datum, r, fin, engines, fans, skip, doors = FLEET[code]
    groups = source(code)
    length = 2*groups[0][:, :, 2].max()
    span = 2*max(g[:, :, 0].max() for g in groups)
    parts = defaultdict(list)
    for idx, g in enumerate(groups):
        g[:, :, 1] -= datum
        if idx == fin or idx in skip:
            continue
        if code == 'A320' and idx not in (0, 9, 13, 14, 19):
            # Shift the wing assembly aft to center the load behind the CG.
            g[:, :, 2] -= .04*length
        if idx == 0:
            body = []
            for f in half(g):
                # Two GLBs share wing-root vertices with the fuselage.
                (body if f[:, 0].max() < r*1.32 else parts['wing']).append(f)
            glaze(parts, body, list(openings(code, body, length, r, doors)), r,
                  list(door_lines(length, r, doors)), code == 'A350')
        elif idx in engines:
            low, high = g[:, :, 2].min(), g[:, :, 2].max()
            middle = (g.max((0, 1))+g.min((0, 1)))/2
            for f in half(g):
                center = f.mean(0)
                n = np.cross(f[1]-f[0], f[2]-f[0])
                facing = np.dot(n[:2], (center-middle)[:2])
                depth = (center[2]-low)/(high-low)
                part = 'fan' if facing < 0 else 'metal' if depth > .92 or depth < .14 else 'engine'
                if code in ('E145', 'E175') and facing >= 0:
                    part = 'metal' if f[:, 2].min() > low+.83*(high-low) else 'engine'
                parts[part].append(f)
        else:
            parts['fan' if idx in fans else 'wing'].extend(half(g))
    # One centered airfoil replaces the original fin, its rudder and tip caps.
    donor = groups[fin].reshape(-1, 3)
    base = donor[donor[:, 1] < r*1.23]
    top = donor[donor[:, 1] > donor[:, 1].max()*.94]
    root_back = base[:, 2].min()
    root_front = max(base[:, 2].max(), root_back+.13*length)
    tip_front = top[:, 2].max()
    tip_back = max(top[:, 2].min(), tip_front-.068*length)
    previous = None
    for v in [0, .12, .28, .65, .98, 1]:
        y = .44*r + v*(donor[:, 1].max()-.44*r)
        front = (1-v)*root_front + v*tip_front - min(v*5, 1)*(1-v)*length*.03
        back = (1-v)*root_back + v*tip_back
        profile = [np.array([x*r*.14*(1-.7*v) if v < 1 else 0, y, front*(1-u)+back*u])
                   for u, x in [(0, 0), (.045, .6), (.26, 1), (.72, .5), (.76, .36), (1, 0)]]
        if previous:
            for a, b, c, d in zip(previous, previous[1:], profile[1:], profile):
                parts['fin'].extend([[a, b, c], [a, c, d]])
        previous = profile
    # A single welded port side, grouped by surface rather than source pigment.
    vertices, index, sections, seen = {}, [], {}, set()
    for part, faces in parts.items():
        start = len(index)
        xyz = np.rint(np.array(faces)*[10000/span, 10000/length, 10000/length]).astype(int)
        # Keep the cockpit center post intact after rounding and mirroring.
        xyz[:, :, 0] = np.maximum(0, xyz[:, :, 0])
        for face in xyz.tolist():
            key = tuple(sorted(map(tuple, face)))
            if len(set(key)) != 3 or key in seen or not any(p[0] for p in face):
                continue
            seen.add(key)
            index.extend(vertices.setdefault(tuple(p), len(vertices)) for p in face)
        sections[part] = len(index)-start
    print(code, len(vertices), sections)
    return dict(xyz=[v for p in vertices for v in p], index=index, sections=sections,
                radius=round(r/length, 6), halfWidth=round(r/span, 6), socket=SOCKETS[code])


if __name__ == '__main__':
    meshes = {code: build(code) for code in FLEET}
    meshes['c172'] = json.loads(OUTPUT.read_text())['c172']
    OUTPUT.write_text(json.dumps(meshes, separators=(',', ':'))+'\n')
