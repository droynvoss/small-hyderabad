"""Bake open airliners into public/data/airframe-meshes.json (run from repo root).
Python 3.12: pip install numpy==2.5.5 scipy==1.18.1 trimesh==5.2.5 shapely==2.2.0 fast-simplification==0.1.12 pillow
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
OUTPUT = Path('public/data/airframe-meshes.json')
AMV = 'https://raw.githubusercontent.com/amvlab/aircraft-models/91d835e8e851b2317fe79af291c9fed6153fd525/models/'
BLUE = 'https://raw.githubusercontent.com/oktal3700/bluebell/71d530a6dabf6165a2a4f13455942000aa0bb2b0/'
# X-Plane index ranges exclude moving gear, which the map deploys separately.
BLUEBELL = {
    'LJ45': ('BB_GA/LJ45/LJ45_B-3988', [(0, 4263), (5532, 6024)]),
    'H25B': ('BB_GA/H25B/H25B_N228TM', [(0, 4788), (6372, 7158)]),
    'BE20': ('BB_GA/BE20/BE20_BGT', [(0, 5058), (7314, 8256), (8328, 8796)]),
    'CRJ2': ('BB_Jets/CRJ2/CRJ2_ACA', [(0, 5739), (6621, 6735)]),
    'A321': ('BB_Airbus/A321/A321_AAR', [(0, 6441), (8529, 8649)]),
    'A333': ('BB_Airbus/A333/A333_AAL', [(864, 6150)]),
    'B744': ('BB_Boeing/B744/B744_AAA', [(0, 6744)]),
    'B763': ('BB_Boeing/B763/B763_AAL', [(0, 5316)]),
    'B752': ('BB_Boeing/B752/B752_AAL', [(0, 4920)]),
    'B77W': ('BB_Boeing/B77W/B77W_AAL', [(0, 54), (3294, 9753)]),
    'DH8D': ('BB_Props/DH8D/DH8D_ACA', [(0, 4923), (7245, 7803), (8127, 8685)]),
    'AT72': ('BB_Props/AT72/AT72_AIZ', [(0, 5916), (8325, 8901)]),
    'E35L': ('BB_Jets/E135/E135_BMI', [(0, 6105), (7290, 7740), (7764, 7860), (7908, 7968)]),
    'E145': ('BB_Jets/E145/E145_AMX', [(0, 6069), (7254, 7572), (7728, 7824)]),
    'E175': ('BB_Jets/E175/E170_ACA', [(0, 5466)]),
}


def download(name, url):
    target = CACHE / name
    if not target.exists():
        CACHE.mkdir(exist_ok=True)
        urlretrieve(url, target)
    return target


# BlenderCommunityHead's Sketchfab Citation, via the CC BY 4.0 archive.
# Strip the extended gear, weld texture seams and reduce the exterior once.
def citation():
    import fast_simplification
    url = ('https://raw.githubusercontent.com/bilawalsidhu/gods-eye-view/'
           'e7707d9a0f34d9fbffc300023c319f95caa5be30/public/models/citation2.glb')
    scene = trimesh.load(download('citation2.glb', url), process=False)
    mesh = next(g for g in scene.geometry.values() if isinstance(g, trimesh.Trimesh))
    mesh = trimesh.Trimesh(mesh.vertices, mesh.faces, process=True)
    mesh.update_faces(mesh.triangles[:, :, 1].min(1) > -1.97)
    mesh.remove_unreferenced_vertices()
    v, f = fast_simplification.simplify(mesh.vertices.copy(), mesh.faces.copy(), target_count=2850)
    v = v[:, [2, 1, 0]].copy()
    v[:, 2] *= -1
    v[:, ::2] -= (v.min(0)[::2]+v.max(0)[::2])/2
    faces = v[f]
    x, y, z = faces.mean(1).T
    engine = (abs(x) > 1.075) & (abs(x) < 2.36) & (z < -.45) & (z > -4.52) & (y > -1.15)
    fin = (z < -4.55) & (y > .07) & (abs(x) < .18)
    wing = (abs(x) > 1.03) | ((y > 1.98) & (abs(x) > .17))
    return [faces[~(engine | fin | wing)], faces[engine & (x > 0)], faces[fin], faces[wing & ~engine]]


def source(code):
    if code == 'C550':
        return citation()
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
    'LJ45': (-1.03, 1.01, 4, [2, 3], [24], [15, 19], [.237, .654]),
    'H25B': (-.94, 1.02, 4, [1, 2], [20], [], [.224, .628]),
    'CRJ2': (-1.22, 1.32, 6, [1, 2], [19, 21], [], [.172, .625]),
    'BE20': (-.58, .82, 15, [1, 2], [20, 23, 24, 27], [], [.224, .598]),
    'C550': (-.84, .99, 2, [1], [], [], [.242, .609]),
    'A320': (-2.35, 1.98, 10, [1, 2], [11, 12, 15, 16], [], [.12, .46, .49, .815]),
    # Discard the one-sided tip fence. The runtime fits a closed fence or neo sharklet.
    'A321': (-2.45, 1.98, 4, [1, 2], [22, 43, 51], [26], [.106, .315, .61, .838]),
    'B737': (-3.2, 1.91, 7, [1, 2], [8, 9], [], [.11, .446, .476, .813]),
    'B752': (-3.17, 1.86, 6, [1, 2], [15, 16, 17, 21, 22, 23], [], [.10, .275, .61, .81]),
    'A333': (-3.53, 2.82, 3, [1, 2], [16, 24], [], [.095, .29, .615, .835]),
    'B744': (-4.77, 3.25, 11, [1, 2, 3, 4, 5, 6, 7, 8], [14, 15, 16, 17], [], [.08, .28, .49, .655, .847]),
    'B763': (-3.58, 2.52, 7, [1, 2], [8, 9], [], [.097, .304, .618, .839]),
    'B77W': (-3.79, 3.14, 14, [1, 2, 5, 6], [23, 63], [], [.095, .285, .478, .665, .836]),
    'B787': (-3.49, 2.95, 5, [3, 4], [16, 17], [], [.116, .303, .615, .806]),
    'A350': (-3.23, 3.15, 6, [1, 2], [15, 16], [], [.106, .295, .603, .823]),
    'A380': (-13.65, 8.72, 5, [1, 2, 3, 4], [6, 7, 8, 9, 20, 21], [], [.097, .28, .455, .65, .83]),
    'DH8D': (-1.99, 1.345, 3, [], list(range(8, 20)), [20, 21, 22, 31, 32], [.147, .791]),
    'AT72': (-1.84, 1.36, 5, [3, 4], [6, 7, *range(20, 32)], [17, 19], [.199, .737]),
    'E35L': (-1.19, 1.2, 10, [1, 2], [24, 29, 40, 41], [14], [.173, .617]),
    'E145': (-1.19, 1.2, 6, [1, 2], [14, 27], [5], [.158, .499, .674]),
    'E175': (-2.1, 1.58, 13, [1, 2, 5, 6], [26, 37], [], [.136, .769]),
}

# Longitudinal station (fraction of half-length) and height (in radii) inside
# each wing box. A stretch keeps the same relative mounting point.
SOCKETS = {
    'LJ45': (-.124, -.73), 'H25B': (-.09, -.71), 'C550': (-.14, -.79),
    'CRJ2': (-.087, -.71), 'BE20': (.25, -.84),
    'A320': (-.046, -.43), 'A321': (-.017, -.52), 'B737': (-.035, -.47),
    'B744': (-.06, -.55), 'A333': (-.045, -.52), 'B763': (-.04, -.47),
    'B752': (-.055, -.47), 'B77W': (-.035, -.47), 'B787': (-.055, -.37), 'A350': (-.055, -.59),
    'E35L': (-.105, -.94),
    'A380': (-.055, -.59), 'DH8D': (-.068, .07), 'AT72': (-.06, -.85), 'E145': (-.105, -.94), 'E175': (-.02, -.67),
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


# Cabin count and half-size (including gasket), then windscreen sill,
# header and aft post on each nose. Heights are relative to cabin radius.
EXECUTIVE = {
    'LJ45': (6, .245, .30, .29, .80, 2.38),
    'H25B': (6, .22, .275, .26, .73, 2.08),
    'BE20': (5, .20, .215, .43, .88, 1.55),
    'C550': (6, .218, .275, .35, .82, 1.76),
    'CRJ2': (10, .255, .335, .26, .59, 2.45),
    'E35L': (11, .206, .26, .22, .66, 2.30),
}


def executive_glazing(code, skin, length, span, r, doors):
    count, w, h, lo, hi, back = EXECUTIVE[code]
    step = (doors[1]-doors[0])*length/(count+1)
    first = (doors[0]-.5)*length+step+.64*r
    y = .205*r
    windows = [sh.box(first+i*step-w, y-h, first+i*step+w, y+h) for i in range(count)]
    center = sorted((p[1], -p[2]) for face in skin for p in face
                    if p[0] < .0001 and p[2] > length*.26 and p[1] >= 0)
    bottom, top = np.interp([lo*r, hi*r], *zip(*center))
    end = bottom+back
    if code != 'CRJ2':
        # Run the texture up to the symmetry plane. The painted center
        # mullion spans the two halves. CRJ already has its own windshield.
        # Follow the divider with a mesh edge. Interpolating its UVs across
        # a long diagonal otherwise kinks the post on steeply raked glass.
        sill = (bottom+(end-bottom)*.455, lo*r)
        header = (top+(end-top)*.5, hi*r)
        windows.extend([sh.Polygon([(bottom-.12, lo*r), sill, header, (top-.12, hi*r)]),
                        sh.Polygon([sill, (end, lo*r), (end, hi*r), header])])
    # Compact projection in packed donor units, independent of final stretch.
    def packed(*values):
        return [round(float(v)*10000/length, 3) for v in values]
    return windows, dict(slope=round(float(.65*span/length), 7),
                         cabin=packed(first, step, w, y, h),
                         screen=packed(bottom, top, end, lo*r, hi*r))


def openings(code, skin, length, r, doors):
    # The first and last stations mark the limits of the occupied cabin.
    wide = code in ('A333', 'B744', 'B763', 'A350', 'B787', 'B77W', 'A380')
    pitch = (.81 if wide else .775) * (2.4 if code == 'A380' else 1)
    decks = [(.14, doors)]
    if code == 'A380':
        decks = [(-.18, doors), (.48, doors)]
    if code == 'B744' and doors:
        decks.append((.99, [.144, .286]))
    for row, exits in decks:
        for a, b in zip(exits, exits[1:]):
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
    # Cut the lower sill and header directly into each nose, including freighters. The A380 flight
    # deck sits between the two cabin rows, just above the main deck.
    lo, hi, width = {'A380': (.03, .202, .73),
                     'B744': (.94, 1.12, .62),
                     'B737': (.14, .362, .79)}.get(code, (.195, .43, .8) if wide else (.19, .44, .86))
    t = width*r
    l, h = crown(lo), crown(hi)
    for pane in [[(l, lo), (l+.59*t, lo-.035), (h+.5*t, hi), (h, hi)],
                 [(l+.64*t, lo-.04), (l+1.1*t, lo-.05), (h+.93*t, hi-.01), (h+.55*t, hi)],
                 [(l+1.15*t, lo-.05), (l+1.46*t, lo+.03), (h+1.15*t, hi-.04), (h+.98*t, hi-.01)]]:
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


def glaze(parts, skin, windows, radius, seams, mask, cabin_count=0):
    """Split donor facets for filtered paint or recessed airliner windows."""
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
            if cabin_count:
                # Keep the atlas patches flush. A physical bevel here would
                # outline the rectangular texture around each oval window.
                part = 'pane' if i < cabin_count else 'glass'
                parts[part].extend(lift(t) for t in triangles(cut))
                polygon = polygon.difference(window)
                continue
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


def legacy_winglet(parts, span):
    # The ERJ 135 donor has flat tips. Sweep and taper a closed airfoil
    # from inside its tip cap out to the Legacy's 21.17 m span.
    previous = None
    for u, v in [(0, 0), (.28, .08), (.48, .26), (1, 1)]:
        x = span/2-.09 + u*(21.17-span+.18)/2
        y = -.695 + 1.08*v
        front, chord = -2.58-.91*v, .68-.38*v
        profile = [np.array([x+a*.04*(1-v), y-a*.018, front-b*chord])
                   for a, b in [(0, 0), (1, .27), (.55, .77), (0, 1),
                                (-.55, .77), (-1, .27), (0, 0)]]
        if previous:
            for a, b, c, d in zip(previous, previous[1:], profile[1:], profile):
                parts['wing'].extend([[a, b, c], [a, c, d]])
        previous = profile


def build(code, freight=False):
    datum, r, fin, engines, fans, skip, doors = FLEET[code]
    groups = source(code)
    length = 2*groups[0][:, :, 2].max()
    glazing = None
    native_fin = code in EXECUTIVE and code != 'E35L'
    if native_fin:
        # Keep the measured stabilizer, winglet and rudder shapes of each donor.
        length = 2*max(abs(g[:, :, 2]).max() for g in groups)
    span = 2*max(g[:, :, 0].max() for g in groups)
    parts = defaultdict(list)
    if code == 'E35L':
        legacy_winglet(parts, span)
        span = 21.17
    for idx, g in enumerate(groups):
        g[:, :, 1] -= datum
        if code == 'CRJ2' and idx == 8:
            # The CRJ donor has a separate pane covering a real opening.
            parts['glass'].extend(half(g))
            continue
        if code == 'LJ45':
            g[:, :, 0][abs(g[:, :, 0]) < .004] = 0
        if idx == fin and native_fin:
            parts['fin'].extend(half(g))
        if idx == fin or idx in skip:
            continue
        if code == 'A320' and idx not in (0, 9, 13, 14, 19):
            # Shift the wing assembly aft to center the load behind the CG.
            g[:, :, 2] -= .04*length
        if idx == 0:
            body = []
            for f in half(g):
                # Two GLBs share wing-root vertices with the fuselage.
                if f[:, 0].max() < r*1.32:
                    body.append(f)
                elif code == 'DH8D' and np.max(np.abs(f[:, 0]-4.45)) < .86:
                    # The Q400 nacelles share vertices with the high wing.
                    parts['fan' if f[:, 2].mean() > 5.28 else 'engine'].append(f)
                else:
                    parts['wing'].append(f)
            # On the Legacy the aft station limits the glazing only.
            if freight:
                # Keep the windscreen and crew entry, omit all cabin cutouts.
                glaze(parts, body, list(openings(code, body, length, r, [])), r,
                      list(door_lines(length, r, doors[:1])), False)
            elif code in EXECUTIVE:
                windows, glazing = executive_glazing(code, body, length, span, r, doors)
                glaze(parts, body, windows, r, list(door_lines(length, r, doors[:1])),
                      False, EXECUTIVE[code][0])
            else:
                glaze(parts, body, list(openings(code, body, length, r, doors)), r,
                      list(door_lines(length, r, doors)), code == 'A350')
        elif code == 'BE20' and idx in (22, 35, 37):
            # Windscreen wiper socket, arm and blade.
            parts['fan'].extend(half(g))
        elif idx in engines:
            if code == 'C550':
                # The Citation's nacelles and pylons share a shell with the
                # fuselage. Do not treat the inboard fairings as intake fans.
                for f in half(g):
                    x, y, z = f.mean(0)
                    inside = np.hypot(x-1.27, y-.58) < .375
                    part = 'fan' if z > -2.64 and inside else 'metal' if z > -2.10 else 'engine'
                    parts[part].append(f)
                continue
            low, high = g[:, :, 2].min(), g[:, :, 2].max()
            middle = (g.max((0, 1))+g.min((0, 1)))/2
            for f in half(g):
                center = f.mean(0)
                n = np.cross(f[1]-f[0], f[2]-f[0])
                facing = np.dot(n[:2], (center-middle)[:2])
                # Test the full panel against the intake/exhaust rings. Centroids
                # put the two triangles of the same panel in different colours.
                front = f[:, 2].min() >= low+.88*(high-low)
                back = f[:, 2].max() <= low+(.51 if code == 'A320' else .18)*(high-low)
                part = 'fan' if facing < 0 else 'metal' if front or back else 'engine'
                if code in ('E35L', 'E145', 'E175') and facing >= 0:
                    part = 'metal' if f[:, 2].min() > low+.83*(high-low) else 'engine'
                parts[part].append(f)
        else:
            parts['fan' if idx in fans else 'wing'].extend(half(g))
    if not native_fin:
        rebuild_fin(groups[fin], parts, r, length)
    mesh = pack(code, parts, r, length, span)
    if glazing:
        mesh['glazing'] = glazing
    return mesh


def rebuild_fin(group, parts, r, length):
    # One centered airfoil replaces the original fin, its rudder and tip caps.
    donor = group.reshape(-1, 3)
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


def pack(code, parts, r, length, span):
    # A single welded port side, grouped by surface rather than source pigment.
    vertices, index, sections, seen = {}, [], {}, set()
    for part, faces in parts.items():
        start = len(index)
        xyz = np.rint(np.array(faces)*[10000/span, 10000/length, 10000/length]).astype(int)
        # Keep the cockpit center post intact after rounding and mirroring.
        xyz[:, :, 0] = np.maximum(0, xyz[:, :, 0])
        # Quantization can collapse a narrow bevel to three collinear
        # points even when the vertex indices are distinct.
        area = np.cross(xyz[:, 1]-xyz[:, 0], xyz[:, 2]-xyz[:, 0])
        for face in xyz[np.any(area, axis=1)].tolist():
            key = tuple(sorted(map(tuple, face)))
            if len(set(key)) != 3 or key in seen or not any(p[0] for p in face):
                continue
            seen.add(key)
            index.extend(vertices.setdefault(tuple(p), len(vertices)) for p in face)
        sections[part] = len(index)-start
    print(code, len(vertices), sections)
    # Keep identical quantized coordinates, but store small successive
    # changes on each axis and in the triangle stream for better compression.
    xyz = [v for p in vertices for v in p]
    for values, stride in [(xyz, 3), (index, 1)]:
        for i in range(len(values)-1, stride-1, -1):
            values[i] -= values[i-stride]
    return dict(xyz=xyz, index=index, delta=True, sections=sections,
                radius=round(r/length, 6), halfWidth=round(r/span, 6), socket=SOCKETS[code])


if __name__ == '__main__':
    meshes = {code: build(code) for code in FLEET}
    for code in ('A321', 'B752', 'B737', 'B77W', 'A333', 'B744', 'B763'):
        meshes[code+'F'] = build(code, True)
    meshes['c172'] = json.loads(OUTPUT.read_text())['c172']
    OUTPUT.write_text(json.dumps(meshes, separators=(',', ':'))+'\n', newline='\n')
