import { pointInPolygon } from './geo.mjs';
import { doorOn } from './heritage-district-kit';
import { roofEdge, word, type Wall } from './hitec-facade';
import type { OldCityPaint } from './old-city-painted-surfaces';
import type { MapPoint } from './transit-data';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import paths from './old-city-paths.json';

const palettes = {
  mint: { wall:'#8ba79a', shadow:'#425c56', trim:'#ded4af', roof:'#acaa90', cloth:'#446f6e', stripe:'#ead1a4' },
  rose: { wall:'#c68e78', shadow:'#663f43', trim:'#f0d1ab', roof:'#b69278', cloth:'#ad4f42', stripe:'#f0c993' },
  ochre: { wall:'#c2a279', shadow:'#645343', trim:'#efe1be', roof:'#bd9f80', cloth:'#ad7147', stripe:'#e4c69b' },
  lime: { wall:'#dad4bc', shadow:'#59635d', trim:'#ede7ce', roof:'#b5b9a7', cloth:'#436b86', stripe:'#bdd0c6' },
  stone: { wall:'#b7a186', shadow:'#5c5344', trim:'#dbcaab', roof:'#ae997c', cloth:'#4a677c', stripe:'#dcba80' },
};
type Palette = keyof typeof palettes;
type RouteFrontage = { palette: Palette; bazaar: boolean; seed: number };
const bazaarPalette: Palette[] = ['mint','ochre','rose','lime','stone'];
const roadPalette: Palette[] = ['lime','stone','ochre','lime','mint'];

export function routeFrontage(zone: number, id: string, center: MapPoint, facing: MapPoint, kind: string): RouteFrontage | undefined {
  const [x,z] = center;
  if (id.startsWith('kaman-infill-')) {
    if (kind === 'lane') return;
    return { palette:kind === 'arcade'?'stone':'lime', bazaar:false, seed:Math.round(x*47+z*113) };
  }
  const seed = Number.parseInt(id.slice(0,6),16);
  if (zone === 0 && kind === 'market' && x > 73.8 && x < 99.45 && Math.hypot(x-facing[0],z-facing[1]) < 2.05) {
    return { palette:bazaarPalette[seed % bazaarPalette.length], bazaar:true, seed };
  }
  if (zone !== 1 || z < 461.15 || z > 479.63) return;
  // The shop fronts face the existing mapped road and fountain. A block can
  // have another frontage on a side lane, so require both to be near the route.
  const road = paths.kamanRoad;
  for (let i = 1; i <= 4; i++) {
    const [a,b] = road[i-1], [c,d] = road[i];
    const dx = c-a, dz = d-b;
    const along = Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
    const px = a+along*dx, pz = b+along*dz;
    if (Math.hypot(x-px,z-pz) < 2.85 && Math.hypot(facing[0]-px,facing[1]-pz) < 1.72) {
      const palette = z < 466 ? x < 106 ? 'lime' : 'stone' : roadPalette[seed % roadPalette.length];
      return { palette, bazaar:false, seed };
    }
  }
}

export const routePalette = (frontage: RouteFrontage) => palettes[frontage.palette];

function textileAwning(art: SiteArt, face: Wall, a: number, b: number, y: number, reach: number, cloth: string, stripe?: string) {
  const count = stripe ? 5 : 1;
  for (let i = 0; i < count; i++) {
    const left = a+(b-a)*i/count, right = a+(b-a)*(i+1)/count;
    const drape = y-.032-(i%3)*.006;
    const hue = i%2 && stripe ? stripe : cloth;
    const top = [face.point(left,y,.009),face.point(left,drape,reach),face.point(right,drape,reach),face.point(right,y,.009)];
    art.surface(face.textDirection < 0 ? top.reverse() : top,hue);
    face.panel(left,right,drape-.027,drape,hue,'solid',reach);
  }
  face.panel(a,b,y-.063,y-.056,'#54463e','solid',reach+.002);
}

export function drawRouteFront(art: SiteArt, paint: OldCityPaint, face: Wall, bottom: number, top: number,
  frontage: RouteFrontage, reach: number) {
  const { bazaar, palette, seed } = frontage;
  const color = routePalette(frontage);
  const [x,,z] = face.point(.5,bottom,.027);
  const plinth = Math.min(top-.30,Math.max(bottom+.042,art.floor(x,z)+.117));
  const h = top-plinth;
  const bays = Math.max(1,Math.min(5,Math.round(face.length/(bazaar?.60:.73))));
  const ground = Math.min(.31,h*.59);
  const fascia = plinth+ground;
  const stone = palette === 'stone';
  const upper = top-fascia;
  if (upper > .15) paint.wall(face,.012,.988,fascia+.070,top-.027,.006,stone?'stone':'lime',stone?'#ffffff':color.wall);
  face.ledge(.02,.98,plinth-.018,plinth+.010,.037,stone?'#746456':'#9d8873');
  face.panel(.019,.981,fascia+.017,fascia+.044,color.trim,'solid',.034);
  for (let i = 0; i < bays; i++) {
    const a = (i+.055)/bays, b = (i+.945)/bays, mid = (a+b)/2;
    const w = b-a, index = seed+i*17;
    const open = index%5 !== 1 && index%7 !== 4;
    const display = bazaar ? 'bangles' : 'pearls';
    const openingTop = fascia-.064;
    const faceDepth = .021;
    face.panel(a,b,plinth,fascia,color.shadow,'solid',faceDepth);
    const low = open ? plinth+.074 : plinth+.014;
    paint.wall(face,a+w*.055,b-w*.055,low,openingTop,faceDepth+.006,
      open?display:index%2?'rust':'blue');
    if (open) {
      const counter = low-.009;
      face.ledge(a+.008,b-.008,plinth+.012,counter,Math.min(reach*.65,.091),color.trim);
      face.panel(a+w*.20,b-w*.20,counter-.030,counter-.011,color.shadow,'solid',Math.min(reach*.65,.091)+.002);
      face.panel(a+w*.07,b-w*.07,openingTop-.005,openingTop+.004,'#efd6a2','lamp',.032);
      if (index%4 === 0) {
        const [x,,z] = face.point(mid,openingTop,Math.min(.083,reach*.65));
        art.glow(x,z,openingTop,1.05,2.2);
      }
    }
    face.ledge(a,a+w*.053,plinth,fascia,.035,color.trim);
    face.ledge(b-w*.053,b,plinth,fascia,.035,color.wall);
    if (reach > .047) {
      const cloth = stone && i%2 ? '#6a7864' : color.cloth;
      textileAwning(art,face,a,b,openingTop+.035,Math.min(reach,bazaar?.166:.138),cloth,bazaar?color.stripe:undefined);
    }
    const sign = index%4 === 0 ? (bazaar?'BANGLES':'PEARLS') : '';
    face.panel(a,b,fascia-.008,fascia+.037,color.shadow,'solid',.041);
    if (sign && face.length*w > .28) {
      word(face,sign,mid,fascia+.014,Math.min(.0063,face.length*w/(sign.length*5.6)),color.trim,false,.044);
    } else {
      face.panel(a+w*.16,b-w*.20,fascia+.011,fascia+.018,color.trim,'solid',.043);
    }

    if (upper < .27) continue;
    const sill = fascia+.116, windowHeight = Math.min(.288,upper-.146);
    if (stone) doorOn(art,face,mid,sill,face.length*w*.70,windowHeight,color.trim,color.shadow,'round');
    const inset = stone ? .22 : .13;
    const rectangular = stone ? windowHeight*.61 : windowHeight;
    face.ledge(a+w*inset-.009,b-w*inset+.009,sill-.024,sill+.004,.041,color.trim);
    face.panel(a+w*inset,b-w*inset,sill,sill+rectangular,color.shadow,'solid',.038);
    paint.wall(face,a+w*inset,b-w*inset,sill+.010,sill+rectangular-.008,.041,'grille');
    if (!stone && upper > .65) {
      face.panel(a+w*.18,b-w*.18,top-.227,top-.093,color.shadow,'solid',.021);
      face.ledge(a+w*.16,b-w*.16,top-.242,top-.218,.040,color.trim);
      face.panel(mid-.011/bays,mid+.011/bays,top-.226,top-.097,color.trim,'solid',.026);
    }
  }
  face.ledge(0,1,top-.040,top+.009,.059,color.shadow);
  face.ledge(.015,.985,top-.016,top+.015,.069,color.trim);
}

export function drawRouteTerrace(art: SiteArt, paint: OldCityPaint, face: Wall, ring: Ring, top: number, frontage: RouteFrontage) {
  const color = routePalette(frontage);
  const { seed } = frontage;
  roofEdge(art,ring,top+.037,color.trim,.048);
  const points = (a: number,b: number,near: number,far: number,y: number): [Point3,Point3,Point3,Point3] =>
    [face.point(a,y,-near),face.point(b,y,-near),face.point(b,y,-far),face.point(a,y,-far)];
  const inside = (corners: Point3[]) => corners.every(([x,,z]) => pointInPolygon(x,z,ring));
  const patch = points(.08,.92,.067,Math.min(.65,face.length*.54),top+.006);
  if (inside(patch)) paint.quad(patch,'terrace',seed%3===0?'#dbd7cd':'#fff4e3');
  const head = points(.57,.83,.15,.35,top);
  if (seed%3 !== 1 && face.length > .67 && inside(head)) {
    const shell = head.map(([x,,z]):MapPoint => [x,z]);
    art.prism(shell,top,.14,color.shadow,color.wall);
    const lid = points(.563,.837,.14,.36,top+.145);
    paint.quad(lid,'lime');
  }
  const [tx,,tz] = face.point(.31,top,-.24);
  const feet = points(.24,.38,.16,.32,top);
  if (seed%4 !== 3 && face.length > .68 && inside(feet)) {
    art.box(tx,tz,.13,.13,.033,top,'#9e8974');
    art.cylinder(tx,tz,.064,.084,top+.033,seed%2?'#3d5055':'#736257',8);
    art.cylinder(tx,tz,.067,.019,top+.117,'#8f8675',8);
  }
}
