import { pointInPolygon, project } from './geo.mjs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import footprints from './icrisat-footprints.json';

type Style = keyof typeof profiles;

const profiles = {
  headquarters: { height: 1.23, floors: 2, wall: '#ad9d89', top: '#c6bdb0' },
  'administration-wing': { height: .89, floors: 2, wall: '#b7a99a', top: '#d8d0bf' },
  arcade: { height: .39, floors: 1, wall: '#b4af9f', top: '#c8c4b6' },
  lab: { height: .87, floors: 2, wall: '#a68d7a', top: '#c1b5a4' },
  'research-wing': { height: 1.04, floors: 2, wall: '#cab9a3', top: '#ded5c2' },
  glasshouse: { height: .43, floors: 1, wall: '#80908b', top: '#658284' },
  gatehouse: { height: .47, floors: 1, wall: '#a3907b', top: '#a8ae9d' },
};

const trim = '#d1c5b0';
const glass = '#576f6f';
const canopyColors = ['#56704f', '#6d8356', '#5b7957', '#7a8955', '#557351'];

// Coordinates measured against the World Imagery overview, campus crop and gate crop.
const overhead = (x: number, y: number) => project(78.263 + x * .023 / 1300, 17.522 - y * .019 / 1074) as MapPoint;
const campus = (x: number, y: number) => project(78.2707 + x * .0091 / 1456, 17.5146 - y * .0055 / 880) as MapPoint;
const entrance = (x: number, y: number) => project(78.2779 + x * .0031 / 930, 17.5193 - y * .0028 / 840) as MapPoint;

function placeBlock(art: SiteArt, outline: Ring, style: Style, index: number) {
  const profile = profiles[style];
  const f = frame(outline);
  const ground = art.floor(f.x, f.z);
  const base = Math.min(ground - .075, ...outline.map(([x, z]) => art.floor(x, z) - .065));
  const top = ground + profile.height;
  art.prism(outline, base, top - base, profile.wall, profile.top);
  const faces = walls(art, outline);

  if (style === 'glasshouse') {
    for (const face of faces) {
      face.panel(.02, .98, ground + .095, top - .052, '#6d8d8e', 'glass');
      const bays = Math.max(1, Math.floor(face.length / .53));
      for (let i = 1; i < bays; i++) face.panel((i - .033) / bays, (i + .033) / bays, ground + .071, top - .044, '#a0a99a');
      face.ledge(.015, .985, top - .056, top + .013, .042, '#8a9d9b');
    }
    for (const v of [-.30, 0, .30]) {
      const left = f.at(-f.w * .44, v * f.d), right = f.at(f.w * .44, v * f.d);
      if ([left, right].every(point => pointInPolygon(...point, outline))) {
        art.beam([left[0], top + .053, left[1]], [right[0], top + .053, right[1]], .040, '#a2ae9f');
      }
    }
    return;
  }

  for (const face of faces) {
    if (face.length < .26) continue;
    const bays = Math.max(1, Math.round(face.length / (style === 'research-wing' ? .49 : .61)));
    const step = (profile.height - .17) / profile.floors;
    for (let level = 0; level < profile.floors; level++) {
      const y = ground + .11 + step * level;
      for (let i = 0; i < bays; i++) {
        const left = (i + .12) / bays, right = (i + .87) / bays;
        face.panel(left, right, y, y + step * .74, glass, 'glass');
        face.ledge(left, right, y - .034, y - .013, .042, trim);
        if ((index * 11 + i * 5 + level * 3) % 17 < 3) {
          face.panel(left + .09 / bays, right - .07 / bays, y + .018, y + step * .64, '#e1ce9f', 'window-light', .023);
        }
        if (style === 'headquarters' || style === 'administration-wing') {
          face.ledge((i + .026) / bays, (i + .113) / bays, y - .053, y + step * .85, .065, '#c7bfad');
        }
      }
    }
    if (face.length > .55) face.ledge(.015, .985, top - .12, top - .007, .071, trim);
  }
  roofEdge(art, outline, top + .026, '#b6ad9e', .052);
  if (f.w > 2.8 && f.d > 1.1 && pointInPolygon(f.x, f.z, outline)) {
    equipment(art, f, 0, 0, Math.min(1, f.w * .35), Math.min(.42, f.d * .31), top + .014, .13);
  }

  if (style === 'headquarters') {
    const front = edgeFacing(faces, 0, -1);
    const center = front.point(.45, ground, .36);
    const portico = yard(art, center[0], center[2], -Math.atan2(front.nx, front.nz));
    const width = Math.min(2.64, front.length * .59);
    const deck = portico.grade(0, .17);
    portico.box(0, .03, width + .14, .72, .105, deck + .71, '#c4b8a7');
    for (const t of [-.41, -.19, .19, .41]) {
      const [x, z] = portico.at(width * t, .29);
      const footing = art.floor(x, z);
      art.box(x, z, .083, .114, deck + .74 - footing, footing, '#d4cabb');
    }
    for (let step = 0; step < 3; step++) {
      const z = .37 + step * .083;
      portico.box(0, z, width + step * .086, .084, .038, portico.grade(0, z) + .092 - step * .030, '#c2b4a0');
    }
    word(front, 'ICRISAT', .45, deck + .946, .061, '#638456', false, .085);
    for (const t of [.24, .66]) {
      const [x, , z] = front.point(t, 0, .42);
      art.lamp(x, z, deck + .685);
    }
  }
}

function avenue(art: SiteArt) {
  const [ax, az] = overhead(686, 461);
  const [bx, bz] = entrance(249, 489);
  const length = Math.hypot(bx - ax, bz - az);
  const nx = -(bz - az) / length, nz = (bx - ax) / length;
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 17; i++) {
      const t = i / 18;
      const offset = side * (1.15 + .16 * (i % 3));
      const x = ax + t * (bx - ax) + nx * offset, z = az + t * (bz - az) + nz * offset;
      art.tree(x, z, 1.30 + .12 * (i % 4), canopyColors[i % canopyColors.length], true);
      if (i % 4 === 2) poleLight(art, x - .28 * nx * side, z - .28 * nz * side, .76);
    }
  }

  const [roundX, roundZ] = overhead(680.5, 469.5);
  art.grade(oval(roundX, roundZ, .97, .89, 16), .032, '#798c58');
  art.tree(roundX, roundZ, 1.15, '#678052');
  for (const [u, v] of [[572, 180], [633, 201], [737, 191], [821, 168], [790, 306], [452, 276], [531, 212], [595, 169], [784, 353], [760, 382]]) {
    const [x, z] = campus(u, v);
    poleLight(art, x, z, .63);
  }
}

function gate(art: SiteArt) {
  const [x, z] = entrance(254, 398);
  const ground = art.floor(x, z);
  art.profile(x, z, ground, [[0, 0], [.36, 0], [.335, .10], [.24, .29], [.22, 2.48], [.27, 2.66],
    [.53, 3.18], [.94, 3.97], [.96, 4.07], [.90, 4.11], [0, 4.11]], '#bfb49e', 20);
  art.cylinder(x, z, .90, .032, ground + 4.106, '#a99f8a', 24);
  art.cylinder(x + .06, z - .15, .14, .118, ground + 4.121, '#beb9a6', 12);
  for (const a of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    art.cylinder(x + .78 * Math.cos(a), z + .78 * Math.sin(a), .019, .20, ground + 4.11, '#726f61', 6);
  }

  const [rx, rz] = entrance(298, 432);
  const frame = yard(art, rx, rz, -2.50);
  const y = frame.grade(0, 0);
  frame.box(0, 0, 2.58, .48, .105, y + .60, '#e1d9c3');
  for (const side of [-1, 1]) {
    const spread = side * 1.19;
    const p = frame.at(spread, .03);
    art.cylinder(p[0], p[1], .045, y + .60 - art.floor(...p), art.floor(...p), '#c8c1ad', 6);
    art.lamp(p[0], p[1], y + .569);
  }
  const banner = edgeFacing(walls(art, frame.rectangle(0, 0, 2.58, .48)), .65, -.75);
  word(banner, 'ICRISAT', .5, y + .655, .034, '#527451');

  const [sx, sz] = entrance(291, 364);
  const plaque = yard(art, sx, sz, -2.50);
  const footing = plaque.grade(0, 0);
  const plinth = plaque.rectangle(0, 0, 1.37, .16);
  art.prism(plinth, footing, .29, '#98766a', '#b59680');
  const front = edgeFacing(walls(art, plinth), .51, -.82);
  front.panel(.14, .86, footing + .065, footing + .249, '#e8e0c9');
  word(front, 'ICRISAT', .5, footing + .157, .029, '#5b7d59');
  art.uplight(...plaque.at(-.355, .232), 1.9, 4.2);
  art.uplight(...plaque.at(.355, .232), 1.9, 4.2);
}

function grounds(art: SiteArt) {
  const [pitchX, pitchZ] = campus(902, 489);
  art.grade(oval(pitchX, pitchZ, 6.17, 7.25, 36, .11), .022, '#a49c70');
  const cricket = yard(art, pitchX, pitchZ, -.018);
  art.grade(cricket.rectangle(0, 0, 1.05, 5.9), .043, '#b3a381');
  for (const end of [-2.5, 2.5]) art.path([cricket.at(-.37, end), cricket.at(.37, end)], .022, .052, '#ccc197');

  const courtyards = [
    [553, 202, 1.36, 1.37], [765, 221, .83, 1.26], [555, 315, .78, 1.09],
    [493, 315, .53, 1.27], [692, 399, 1.30, .58], [775, 291, .91, .61],
    [490, 433, .54, 2.17], [632, 610, .67, .87], [1095, 429, .79, 1.47],
  ];
  for (const [i, [u, v, rx, rz]] of courtyards.entries()) {
    const [x, z] = campus(u, v);
    art.grade(oval(x, z, rx, rz, 16), .032, '#819363');
    art.tree(x, z, .94 + (i % 4) * .15, canopyColors[i % canopyColors.length]);
  }
  for (const [i, [x, y]] of [[494, 135], [530, 133], [573, 128], [621, 125], [653, 129],
    [758, 115], [793, 113], [830, 104], [894, 96], [937, 94], [977, 110], [1029, 118],
    [809, 400], [810, 455], [811, 499], [810, 540], [845, 610], [1033, 494], [1060, 530],
    [746, 619], [480, 511], [474, 566], [471, 610], [477, 702], [767, 689], [770, 731]].entries()) {
    art.tree(...campus(x, y), 1.03 + .16 * (i % 5), canopyColors[i % canopyColors.length]);
  }
}

const plots: { outline: Ring; soil: string; crop: string; rows: number }[] = [
  { outline: [[568, 179], [634, 166], [697, 196], [555, 217]], soil: '#72825a', crop: '#8c986a', rows: 11 },
  { outline: [[589, 238], [628, 260], [612, 286], [573, 266]], soil: '#a48162', crop: '#aa946f', rows: 13 },
  { outline: [[670, 332], [692, 351], [650, 409], [619, 383]], soil: '#7e8663', crop: '#a1a17a', rows: 12 },
  { outline: [[737, 304], [771, 327], [730, 370], [689, 358]], soil: '#a58c62', crop: '#878952', rows: 8 },
  { outline: [[888, 255], [934, 288], [899, 328], [857, 299]], soil: '#a78160', crop: '#b49368', rows: 17 },
  { outline: [[941, 293], [1000, 331], [979, 357], [904, 333]], soil: '#947e58', crop: '#a68d62', rows: 15 },
  { outline: [[902, 339], [974, 362], [986, 425], [911, 423]], soil: '#8e805b', crop: '#8c9469', rows: 14 },
  { outline: [[459, 714], [566, 711], [568, 807], [461, 810]], soil: '#9d805d', crop: '#848a56', rows: 17 },
  { outline: [[576, 711], [621, 710], [624, 807], [579, 808]], soil: '#778051', crop: '#9aa261', rows: 9 },
  { outline: [[639, 708], [802, 703], [806, 803], [643, 808]], soil: '#886d57', crop: '#a78962', rows: 22 },
  { outline: [[823, 703], [984, 698], [988, 801], [824, 804]], soil: '#9c7857', crop: '#b7976d', rows: 22 },
  { outline: [[644, 821], [807, 815], [813, 917], [647, 922]], soil: '#a78662', crop: '#a69267', rows: 22 },
  { outline: [[825, 816], [984, 811], [989, 913], [826, 917]], soil: '#8f865c', crop: '#8a9662', rows: 22 },
];

// Trial blocks west of the campus follow the slight skew of the farm roads.
const westFields: Ring[] = [
  [[-2105.9,-1215.9],[-2085.8,-1216.7],[-2084.7,-1185.5],[-2105,-1184.9]],
  [[-2084.1,-1216.7],[-2063.4,-1217.4],[-2062.5,-1186.2],[-2083.2,-1185.5]],
  [[-2105,-1183.2],[-2084.4,-1183.9],[-2083.9,-1162.9],[-2104,-1162.3]],
  [[-2082.7,-1183.9],[-2062.7,-1184.4],[-2061.8,-1163.6],[-2082.1,-1162.9]],
  [[-2103.5,-1160.9],[-2083.7,-1161.4],[-2083.5,-1151.9],[-2098.2,-1151.7]],
  [[-2082.1,-1161.3],[-2062,-1162],[-2061.6,-1154.4],[-2081.8,-1153]],
  [[-2096.9,-1150],[-2083.4,-1150.4],[-2082.9,-1140.4],[-2091.9,-1140.1]],
  [[-2081.7,-1150.3],[-2061.8,-1150.8],[-2061.6,-1141.1],[-2081.5,-1140.7]],
  [[-2081.2,-1139.3],[-2061.7,-1139.7],[-2060.9,-1119.9],[-2080.7,-1119.1]],
];

function field(art: SiteArt, shape:Ring, soil:string, crop:string, rows:number) {
  const [a, b, c, d] = shape;
  art.grade(shape, .025, soil);
  const rowPoint = (left: MapPoint, right: MapPoint, fraction: number): MapPoint => [
    left[0] + (right[0] - left[0]) * fraction, left[1] + (right[1] - left[1]) * fraction,
  ];
  for (let i = 1; i <= rows; i++) {
    const t = i / (rows + 1);
    art.path([rowPoint(a, b, t), rowPoint(d, c, t)], i % 4 === 0 ? .21 : .095, .039, crop);
  }
}

function lakeBank(art: SiteArt) {
  const upperBasin: Ring = [[478, 249], [490, 243], [518, 248], [546, 263], [574, 283], [622, 326],
    [625, 335], [612, 351], [597, 364], [571, 348], [532, 328], [510, 315], [501, 302], [496, 275], [487, 262]];
  art.water(upperBasin.map(([x, y]) => overhead(x, y)), .036, '#658d83');
  const causeway: Ring = [[469, 263], [479, 272], [487, 293], [490, 311], [498, 323], [523, 339],
    [555, 355], [582, 372], [592, 379]];
  for (let i = 1; i < causeway.length - 1; i++) {
    const [x, z] = overhead(...causeway[i]);
    art.tree(x, z, .86 + .10 * (i % 3), canopyColors[i % canopyColors.length]);
  }
  for (const [i, [x, y]] of [[398, 414], [412, 421], [446, 425], [474, 432], [495, 435], [526, 447],
    [548, 431], [576, 398], [609, 381], [644, 336], [638, 321]].entries()) {
    art.tree(...overhead(x, y), .62 + .13 * (i % 4), canopyColors[i % canopyColors.length]);
  }
  art.path([[584, 384], [594, 379], [606, 368], [626, 343], [636, 331]].map(([x, y]) => overhead(x, y)), .19, .053, '#b3a387');
}

export function* icrisatCampus(art: SiteArt) {
  for (const [index, part] of footprints.entries()) {
    placeBlock(art, part.p as Ring, part.style as Style, index);
    if (index % 3 === 1) yield;
  }
  avenue(art);
  gate(art);
  yield;
  grounds(art);
  lakeBank(art);
  yield;
  for (const plot of plots) {
    field(art,plot.outline.map(([x,y])=>overhead(x,y)),plot.soil,plot.crop,plot.rows);
    yield;
  }
  for(const [i,shape] of westFields.entries()){
    const palette=plots[(i*3+2)%plots.length];
    field(art,shape,palette.soil,palette.crop,i<4?18:10);
    yield;
  }
}
