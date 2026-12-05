import * as T from 'three';
import type { MapPolygon, Region } from './region';
import { districtGroundOutlines, districtGroundPaint } from './district-ground';
import neredmetLandcover from './neredmet-landcover.json';
import yapralLandcover from './yapral-landcover.json';
import bolarumLandcover from './bolarum-landcover.json';
import mainlandPaint from './orr-land-paint.webp';

const atlasSize = 2048;
const urbanCellSize = 32;

type LandPaint = { colors: string[]; order: number; opacity?: number };

const landPaint: Record<string, LandPaint> = {
  aerodrome: { colors: ['#b3bfab'], order: 0 },
  military: { colors: ['#b5bbac'], order: 1 },
  residential: { colors: ['#c4c3ba', '#c6c4bb', '#bfc2bb'], order: 2, opacity: 0.7 },
  commercial: { colors: ['#bfc0ba', '#c3c1b8'], order: 3 },
  industrial: { colors: ['#b6bbb7', '#b8bcb8'], order: 3 },
  apron: { colors: ['#adb1ae'], order: 4 },
  farmland: { colors: ['#b4bf9c', '#b8c39f', '#aebd9b', '#c3c7a8'], order: 5 },
  orchard: { colors: ['#a9b998', '#9fb595', '#a9bc99'], order: 5 },
  meadow: { colors: ['#b6c6a3', '#b8c8a9'], order: 5 },
  scrub: { colors: ['#b9c5aa', '#b0bfa4', '#b4c0a8'], order: 5 },
  bare_rock: { colors: ['#b3b0a8', '#b6b2a9'], order: 5 },
  grass: { colors: ['#aebf9c', '#b1c4a5'], order: 6 },
  recreation_ground: { colors: ['#a9bd9a', '#adbea0'], order: 6 },
  cemetery: { colors: ['#acb9a1', '#a7b3a0'], order: 6 },
  golf_course: { colors: ['#a0b98f', '#a9c497'], order: 6 },
  garden: { colors: ['#91ac8a', '#9ab394'], order: 7 },
  park: { colors: ['#8fb087', '#94b58b', '#9abb94'], order: 7 },
  nature_reserve: { colors: ['#94ae90', '#94ae89'], order: 7 },
  forest: { colors: ['#7da381', '#83a889', '#7a9e80'], order: 8 },
  wood: { colors: ['#8ba78b', '#8fae94', '#88a489'], order: 8 },
  pitch: { colors: ['#93b093', '#a7ba9c'], order: 9 },
  stadium: { colors: ['#a7b4a4'], order: 9 },
  neredmet_reed: { colors: ['#758b67', '#79926e'], order: 6, opacity: .85 },
  neredmet_silt: { colors: ['#aea180', '#b1a68b'], order: 6, opacity: .82 },
  corridor_wood: { colors: ['#80936e', '#798f6c', '#82976e'], order: 1, opacity: .9 },
  corridor_scrub: { colors: ['#a1ad82', '#98a67f'], order: 2, opacity: .85 },
  corridor_dry: { colors: ['#b3a481', '#b8aa87'], order: 3, opacity: .87 },
  corridor_verge: { colors: ['#a3af8d', '#9fac88'], order: 2, opacity: .68 },
  cantonment_woodland: { colors: ['#819773', '#879c76', '#78916a'], order: 1 },
  cantonment_dry: { colors: ['#afa87c', '#b8aa82'], order: 2, opacity: .84 },
  cantonment_grass: { colors: ['#9baf79', '#a2b180'], order: 2, opacity: .77 },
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
    pixels.data[index] = 201;
    pixels.data[index + 1] = 194;
    pixels.data[index + 2] = 185;
    pixels.data[index + 3] = Math.min(160, weight * 30);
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

export function createTerrainArt(data: Region, bounds: [number, number, number, number]): T.CanvasTexture {
  const { canvas, context } = makeCanvas(atlasSize, atlasSize);
  const [west, north, east, south] = bounds;
  const xScale = atlasSize / (east - west);
  const zScale = atlasSize / (south - north);

  context.fillStyle = '#c1cdb2';
  context.fillRect(0, 0, atlasSize, atlasSize);
  context.save();
  context.setTransform(xScale, 0, 0, zScale, -west * xScale, -north * zScale);
  paintUrbanDensity(context, data, bounds);
  paintLand(context, data.parks);
  paintLand(context, bolarumLandcover);
  paintLand(context, yapralLandcover);
  paintLand(context, neredmetLandcover);
  for(const region of districtGroundOutlines){
    context.globalAlpha=.58;
    context.fillStyle=districtGroundPaint[region.k??''];
    traceArea(context,region);
    context.fill('evenodd');
  }
  context.globalAlpha=1;
  context.restore();

  context.globalCompositeOperation = 'soft-light';
  addPigment(context, 44, 23, 705);
  addPigment(context, 384, 14, 3029);

  const texture = new T.CanvasTexture(canvas);
  texture.name = 'Painted Hyderabad land cover';
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export async function addMainlandPaint(texture:T.CanvasTexture,signal:AbortSignal) {
  const image=new Image();
  image.decoding='async';
  image.fetchPriority='low';
  image.src=mainlandPaint;
  await image.decode();
  if(signal.aborted)return false;
  const canvas=texture.image as HTMLCanvasElement;
  const context=canvas.getContext('2d')!;
  context.save();
  context.globalCompositeOperation='source-over';
  context.drawImage(image,0,0,canvas.width,canvas.height);
  context.globalCompositeOperation='soft-light';
  context.globalAlpha=.56;
  addPigment(context,44,23,705);
  context.restore();
  texture.needsUpdate=true;
  return true;
}
