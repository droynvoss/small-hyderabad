import * as T from 'three';
import type { LandmarkPreviews } from './landmark-preview';
import type { MapPolygon, Region } from './region';
import { districtGroundOutlines, districtGroundPaint } from './district-ground';
import neredmetLandcover from './neredmet-landcover.json';
import yapralLandcover from './yapral-landcover.json';
import bolarumLandcover from './bolarum-landcover.json';
import mainlandPaint from './orr-land-paint.webp';
import annualPaint from './orr-annual-paint.webp';
import { westPaintBounds } from './map-expansions';
import { rgiaWoodlandOutlines } from './rgia-woodland';
import { golcondaGroundWash } from './golconda-landcover';
import { qutbGroundWash } from './qutb-landcover';
import osmaniaGroundWash from './osmania-landcover.json';
import { rockHills } from './rock-hill-survey';
import { jubileeSurvey } from './banjara-access.mjs';

const atlasSize = 2048;
const urbanCellSize = 32;

type LandPaint = { colors: string[]; order: number; opacity?: number };

const landPaint: Record<string, LandPaint> = {
  aerodrome: { colors: ['#abb7a6'], order: 0, opacity: .7 },
  military: { colors: ['#afb6a8'], order: 1, opacity: .65 },
  residential: { colors: ['#d3c9b9', '#d6d0c6', '#b6c8b7'], order: 2, opacity: .54 },
  commercial: { colors: ['#c3c7ca', '#cfcbc1'], order: 3, opacity: .66 },
  industrial: { colors: ['#b5bfc2', '#bec2c2'], order: 3, opacity: .7 },
  apron: { colors: ['#adb1ae'], order: 4 },
  farmland: { colors: ['#b2ba8c', '#b7bb8a', '#acbb8d', '#c7c298'], order: 5 },
  orchard: { colors: ['#a2b18b', '#94aa83', '#a2b68b'], order: 5 },
  meadow: { colors: ['#b6c6a3', '#b8c8a9'], order: 5 },
  scrub: { colors: ['#aead95', '#a5ad94', '#afb19b'], order: 5, opacity: .57 },
  bare_rock: { colors: ['#b2a99d', '#b1a99a'], order: 5, opacity: .68 },
  grass: { colors: ['#78a572', '#81ac7e'], order: 6 },
  recreation_ground: { colors: ['#7da475', '#85a97d'], order: 6 },
  cemetery: { colors: ['#acb9a1', '#a7b3a0'], order: 6 },
  golf_course: { colors: ['#74a269', '#81ae78'], order: 6 },
  garden: { colors: ['#5d884f', '#69955a'], order: 7 },
  park: { colors: ['#598952', '#62905a', '#699459'], order: 7 },
  nature_reserve: { colors: ['#518353', '#5e8a50'], order: 7 },
  forest: { colors: ['#467848', '#51824e', '#487d4b'], order: 8 },
  wood: { colors: ['#508453', '#58885a', '#4d7d4e'], order: 8 },
  pitch: { colors: ['#7ba47b', '#85aa7f'], order: 9 },
  stadium: { colors: ['#a7b4a4'], order: 9 },
  neredmet_reed: { colors: ['#758b67', '#79926e'], order: 6, opacity: .85 },
  neredmet_silt: { colors: ['#aea180', '#b1a68b'], order: 6, opacity: .82 },
  corridor_wood: { colors: ['#6a905f', '#648958', '#6a935b'], order: 1, opacity: .9 },
  corridor_scrub: { colors: ['#a1ad82', '#98a67f'], order: 2, opacity: .85 },
  corridor_dry: { colors: ['#ada393', '#b0a795'], order: 3, opacity: .78 },
  corridor_verge: { colors: ['#a3af8d', '#9fac88'], order: 2, opacity: .68 },
  cantonment_woodland: { colors: ['#819773', '#879c76', '#78916a'], order: 1 },
  cantonment_dry: { colors: ['#aba48f', '#b0a793'], order: 2, opacity: .75 },
  cantonment_grass: { colors: ['#759d63', '#7da46e'], order: 2, opacity: .77 },
};

function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, context: canvas.getContext('2d', { alpha: true })! };
}

function traceRing(context: CanvasRenderingContext2D, points: number[][]) {
  if (points.length < 2) return;
  context.moveTo(points[0][0], points[0][1]);
  for (let index = 1; index < points.length; index++) {
    context.lineTo(points[index][0], points[index][1]);
  }
  context.closePath();
}

function traceArea(context: CanvasRenderingContext2D, feature: MapPolygon) {
  context.beginPath();
  traceRing(context, feature.p);
  for (const hole of feature.holes ?? []) traceRing(context, hole);
}

function paintUrbanDensity(context: CanvasRenderingContext2D, data: Region, bounds: number[]) {
  const [west, north, east, south] = bounds;
  const firstX = Math.floor(west / urbanCellSize);
  const firstZ = Math.floor(north / urbanCellSize);
  const columns = Math.ceil(east / urbanCellSize) - firstX;
  const rows = Math.ceil(south / urbanCellSize) - firstZ;
  const density = makeCanvas(columns, rows);
  const pixels = density.context.createImageData(columns, rows);
  for (const [x, z, weight] of data.urban) {
    const column = x - firstX;
    const row = z - firstZ;
    if (column < 0 || column >= columns || row < 0 || row >= rows) continue;
    const index = 4 * (row * columns + column);
    // Neighbouring blocks share a wash. Let garden suburbs lean sage
    // and built-up blocks lean towards warm stone in the existing atlas.
    const stone = Math.min(1,weight/10);
    const grain = ((Math.imul(x,73856093)^Math.imul(z,19349663))&15)-7;
    pixels.data[index] = 179+stone*31+grain;
    pixels.data[index+1] = 197+stone*6+grain*.6;
    pixels.data[index+2] = 173+stone*21+grain*.85;
    pixels.data[index+3] = Math.min(197,weight*42);
  }
  density.context.putImageData(pixels, 0, 0);
  context.save();
  context.imageSmoothingQuality = 'medium';
  context.drawImage(density.canvas, firstX * urbanCellSize, firstZ * urbanCellSize,
    columns * urbanCellSize, rows * urbanCellSize);
  context.restore();
}

function paintLand(context: CanvasRenderingContext2D, source: MapPolygon[]) {
  const features = source.flatMap(feature => {
    const paint = landPaint[feature.k ?? ''];
    return paint && feature.p.length >= 3 && !feature.line ? [{ feature, paint }] : [];
  }).sort((a, b) => a.paint.order - b.paint.order);
  for (const { feature, paint } of features) {
    const [x, z] = feature.p[0];
    const variant = Math.floor(Math.abs(x * 13.7 + z * 29.1)) % paint.colors.length;
    context.fillStyle = paint.colors[variant];
    context.globalAlpha = paint.opacity ?? 1;
    traceArea(context, feature);
    context.fill('evenodd');
  }
  context.globalAlpha = 1;
}

function softGround(feature: MapPolygon) {
  const paint=landPaint[feature.k??''];
  return !!paint&&paint.order>=5&&paint.order<9;
}

function paintAirportWoodland(context:CanvasRenderingContext2D,bounds:readonly number[]) {
  const [west,north,east,south]=bounds;
  const scaleX=atlasSize/(east-west),scaleZ=atlasSize/(south-north);
  const minX=Math.floor((-600-west)*scaleX)-4,minZ=Math.floor((1776-north)*scaleZ)-4;
  const maxX=Math.ceil((-44-west)*scaleX)+4,maxZ=Math.ceil((1922-north)*scaleZ)+4;
  const {canvas,context:layer}=makeCanvas(maxX-minX,maxZ-minZ);
  layer.setTransform(scaleX,0,0,scaleZ,-west*scaleX-minX,-north*scaleZ-minZ);
  const colors=['#5d7952','#59754c','#627f53','#4c7249'];
  for(const [i,p] of rgiaWoodlandOutlines.entries()){
    layer.fillStyle=colors[i%colors.length];
    traceArea(layer,{p});
    layer.fill();
  }
  context.save();
  context.filter='blur(1.05px)';
  context.globalAlpha=.64;
  context.drawImage(canvas,minX,minZ);
  context.restore();
}

type GroundWash=readonly {outline:MapPolygon["p"];holes?:MapPolygon["holes"];color:string}[];
const universityWashBounds=[-1670,-763,-1240,-305];

// Thin, feathered washes in the existing land atlas. Let the tree-lined
// residential plots read as green groups and the market lanes as warm stone.
function paintNeighbourhoods(context:CanvasRenderingContext2D,bounds:readonly number[]){
  const [west,north,east,south]=bounds;
  context.save();
  context.setTransform(atlasSize/(east-west),0,0,atlasSize/(south-north),0,0);
  for(const [x,z,radius,paint] of [
    [119,135,49,'rgba(220,178,123,.25)'],
    [-612,-281,112,'rgba(133,151,87,.32)'],
    [-556,-241,58,'rgba(185,143,96,.18)'],
    [825,-932,123,'rgba(108,154,97,.35)'],
    [891,-883,49,'rgba(140,161,112,.23)'],
    // Golden Mile and the ORR. A graded earth wash between the compounds,
    // with the darker tree belt following the service road on the north.
    [-1391,54,104,'rgba(194,159,108,.48)'],
    [-1358,33,30,'rgba(183,143,97,.43)'],
    [-1384,14,22,'rgba(97,137,73,.74)'],
    [-1401,9,28,'rgba(125,148,79,.55)'],
    [-1416,68,27,'rgba(137,150,88,.42)'],
    [-1316,116,75,'rgba(162,163,104,.32)'],
    [-1471,91,90,'rgba(184,149,106,.39)'],
  ] as const){
    const u=x-west,v=z-north;
    const wash=context.createRadialGradient(u,v,0,u,v,radius);
    wash.addColorStop(0,paint);
    wash.addColorStop(1,paint.slice(0,paint.lastIndexOf(','))+',0)');
    context.fillStyle=wash;
    context.fillRect(u-radius,v-radius,radius*2,radius*2);
  }
  context.restore();
}

// Tree belts between the Financial District campuses. Leave the scraped
// construction plots beside Google and south of the office road exposed.
const financialLandcover:GroundWash=[
  {color:'#709567',outline:[[-1383,-117],[-1369,-147],[-1350,-140],[-1363,-112]]},
  {color:'#7b9b71',outline:[[-1379,-191],[-1368,-203],[-1351,-191],[-1362,-169],[-1381,-176]]},
  {color:'#749966',outline:[[-1360,-166],[-1349,-186],[-1341,-185],[-1336,-173],[-1326,-169],
    [-1317,-168],[-1292,-152],[-1303,-132],[-1328,-143],[-1337,-152]]},
  {color:'#65885c',outline:[[-1329,-146],[-1317,-165],[-1307,-159],[-1297,-149],[-1306,-135]]},
  {color:'#81a273',outline:[[-1330,-104],[-1337,-118],[-1330,-134],[-1319,-131],[-1305,-124],[-1317,-103]]},
  {color:'#809d70',outline:[[-1328,-172],[-1323,-196],[-1311,-199],[-1309,-183],[-1319,-168]]},
  {color:'#8da77d',outline:[[-1303,-175],[-1294,-191],[-1280,-187],[-1273,-181],[-1287,-168],[-1297,-170]]},
  {color:'#719766',outline:[[-1285,-149],[-1279,-162],[-1267,-153],[-1253,-166],[-1242,-164],
    [-1253,-150],[-1269,-138],[-1284,-126],[-1287,-128],[-1276,-141]]},
  {color:'#83a074',outline:[[-1300,-132],[-1294,-128],[-1283,-125],[-1286,-114],[-1294,-121],[-1306,-126]]},
];

function paintVerges(context:CanvasRenderingContext2D,bounds:readonly number[],previews:LandmarkPreviews){
  paintGroundWash(context,bounds,[-1385,-204,-1240,-101],financialLandcover,.87);
  // One soft impression in the existing atlas. The mesh above it retains
  // the exact property edge. No extra geometry or per-frame texture reads.
  context.save();
  context.fillStyle='#68945f';
  context.globalAlpha=.64;
  context.filter='blur(1.1px)';
  context.fill(previews.lawnPath(bounds,atlasSize),'evenodd');
  context.restore();
}

function paintHeritageGround(context:CanvasRenderingContext2D,bounds:readonly number[],universityWash?:GroundWash) {
  paintNeighbourhoods(context,bounds);
  paintGroundWash(context,bounds,[-746,202,-646,283],golcondaGroundWash);
  paintGroundWash(context,bounds,[-770,73,-685,139],qutbGroundWash);
  paintGroundWash(context,bounds,[598,-225,780,94],osmaniaGroundWash,.92);
  if(universityWash)paintGroundWash(context,bounds,universityWashBounds,universityWash,.64);
  for(const hill of rockHills)paintGroundWash(context,bounds,hill.bounds,hill.paint,.97);
  const {bounds:parkBounds,paint}=jubileeSurvey.rockGarden;
  paintGroundWash(context,bounds,parkBounds,paint,.94);
}

function paintGroundWash(context:CanvasRenderingContext2D,bounds:readonly number[],
  [left,top,right,bottom]:readonly number[],wash:GroundWash,opacity=.86) {
  const [west,north,east,south]=bounds;
  const sx=atlasSize/(east-west),sz=atlasSize/(south-north);
  const x=Math.floor((left-west)*sx)-3,z=Math.floor((top-north)*sz)-3;
  const {canvas,context:local}=makeCanvas(Math.ceil((right-west)*sx)+3-x,Math.ceil((bottom-north)*sz)+3-z);
  local.setTransform(sx,0,0,sz,-west*sx-x,-north*sz-z);
  for(const {outline,holes,color} of wash){
    local.fillStyle=color;
    traceArea(local,{p:outline,holes});
    local.fill('evenodd');
  }
  context.save();
  context.filter='blur(0.85px)';
  context.globalAlpha=opacity;
  context.drawImage(canvas,x,z);
  context.restore();
}

function addPigment(context: CanvasRenderingContext2D, size: number, contrast: number, seed: number) {
  const grain = makeCanvas(size, size);
  const pixels = grain.context.createImageData(size, size);
  let state = seed;
  for (let offset = 0; offset < pixels.data.length; offset += 4) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const tone = 128 + ((state / 4294967296) - 0.5) * contrast;
    pixels.data[offset] = tone;
    pixels.data[offset + 1] = tone;
    pixels.data[offset + 2] = tone;
    pixels.data[offset + 3] = 255;
  }
  grain.context.putImageData(pixels, 0, 0);
  context.drawImage(grain.canvas, 0, 0, atlasSize, atlasSize);
}

export function createTerrainArt(data: Region, bounds: [number, number, number, number], previews:LandmarkPreviews): T.CanvasTexture {
  const { canvas, context } = makeCanvas(atlasSize, atlasSize);
  const [west, north, east, south] = bounds;
  const xScale = atlasSize / (east - west);
  const zScale = atlasSize / (south - north);

  context.fillStyle = '#c5c6b7';
  context.fillRect(0, 0, atlasSize, atlasSize);
  context.save();
  context.setTransform(xScale, 0, 0, zScale, -west * xScale, -north * zScale);
  paintUrbanDensity(context, data, bounds);
  paintLand(context, data.parks.filter(feature=>!softGround(feature)));
  context.restore();

  const district=makeCanvas(atlasSize,atlasSize);
  district.context.setTransform(xScale,0,0,zScale,-west*xScale,-north*zScale);
  paintLand(district.context,[...data.parks.filter(softGround),...bolarumLandcover,...yapralLandcover,...neredmetLandcover]);
  for(const region of districtGroundOutlines){
    district.context.globalAlpha=.76;
    district.context.fillStyle=districtGroundPaint[region.k??''];
    traceArea(district.context,region);
    district.context.fill('evenodd');
  }
  context.save();
  context.filter='blur(5px)';
  context.globalAlpha=.79;
  context.drawImage(district.canvas,0,0);
  context.restore();

  paintAirportWoodland(context,bounds);
  paintHeritageGround(context,bounds);
  paintVerges(context,bounds,previews);
  context.globalCompositeOperation = 'soft-light';
  addPigment(context, 44, 23, 705);
  addPigment(context, 384, 19, 3029);

  const texture = new T.CanvasTexture(canvas);
  texture.name = 'Painted Hyderabad land cover';
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

async function loadPaint(source: string) {
  const image=new Image();
  image.decoding='async';
  image.fetchPriority='low';
  image.src=source;
  await image.decode();
  return image;
}

export async function addMainlandPaint(texture:T.CanvasTexture,signal:AbortSignal,bounds:readonly number[],previews:LandmarkPreviews) {
  const revision=import.meta.env.WEST_MAP_REVISION;
  const westInfill=`${import.meta.env.BASE_URL}data/extensions/iit-hyderabad/terrain-infill.webp${revision?`?v=${revision}`:''}`;
  const [base,west,annual,university]=await Promise.allSettled([
    loadPaint(mainlandPaint),loadPaint(westInfill),loadPaint(annualPaint),import('./uoh-campus-landcover.json'),
  ]);
  if(signal.aborted)return false;
  const hasMainlandPaint=[base,west,annual].some(paint=>paint.status==='fulfilled');
  const universityWash=university.status==='fulfilled'?university.value.default:undefined;
  if(!hasMainlandPaint&&!universityWash)return false;
  const canvas=texture.image as HTMLCanvasElement;
  const context=canvas.getContext('2d')!;
  context.save();
  context.globalCompositeOperation='source-over';
  if(base.status==='fulfilled')context.drawImage(base.value,0,0,canvas.width,canvas.height);
  if(west.status==='fulfilled'){
    const [x0,z0,x1,z1]=bounds,[left,top,right,bottom]=westPaintBounds;
    const sx=canvas.width/(x1-x0),sz=canvas.height/(z1-z0);
    context.drawImage(west.value,(left-x0)*sx,(top-z0)*sz,(right-left)*sx,(bottom-top)*sz);
  }
  if(annual.status==='fulfilled')context.drawImage(annual.value,0,0,canvas.width,canvas.height);
  if(hasMainlandPaint){
    paintAirportWoodland(context,bounds);
    paintHeritageGround(context,bounds,universityWash);
    paintVerges(context,bounds,previews);
    context.globalCompositeOperation='soft-light';
    context.globalAlpha=.56;
    addPigment(context,44,23,705);
    addPigment(context,384,19,3029);
  }else if(universityWash){
    paintGroundWash(context,bounds,universityWashBounds,universityWash,.64);
  }
  context.restore();
  texture.needsUpdate=true;
  return true;
}
