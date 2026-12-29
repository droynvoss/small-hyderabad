import type { Region } from './region';

type Bounds = Region['meta']['bounds'];
type Features = Pick<Region, 'parks' | 'water'> & {roads:Readonly<Region['roads']>};
type Scope = 'city' | 'regional';

const roadClasses = /^(?:primary|secondary|trunk)(?:_link)?$/;
const margin = 5;

export class Minimap {
  private bases = new Map<Scope, HTMLCanvasElement>();
  private frame = '';

  constructor(private canvas: HTMLCanvasElement) {}

  invalidate() {
    this.bases.clear();
    this.frame = '';
  }

  draw(scope: Scope, bounds: Bounds, x: number, z: number, angle: number, span: number, features: () => Features[]) {
    const width = this.canvas.clientWidth, height = this.canvas.clientHeight;
    if (!width || !height) return;
    const pixelRatio = Math.min(2, window.devicePixelRatio || 1);
    // Camera damping can move the marker by thousandths of a canvas pixel.
    // Quantize the cache key only. Actual marker coordinates stay precise.
    const step = Math.max(bounds[2]-bounds[0],bounds[3]-bounds[1]) / (4*pixelRatio*Math.max(width,height));
    const frame = [scope, width, height, pixelRatio, Math.round(x/step), Math.round(z/step),
      Math.round(angle*pixelRatio*Math.max(width,height)*2), Math.round(span/step)].join(',');
    if (frame === this.frame) return;

    // Keep both minimap canvases CPU-backed to avoid GPU raster context loss beside the WebGL map.
    const ctx = this.canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    this.frame = frame;
    const pixelWidth = Math.round(width * pixelRatio), pixelHeight = Math.round(height * pixelRatio);
    if (this.canvas.width !== pixelWidth) this.canvas.width = pixelWidth;
    if (this.canvas.height !== pixelHeight) this.canvas.height = pixelHeight;

    const [west, north, east, south] = bounds;
    const mapWidth = east - west, mapHeight = south - north;
    const c = Math.cos(angle), s = Math.sin(angle);
    const rotatedWidth = mapWidth * Math.abs(c) + mapHeight * Math.abs(s);
    const rotatedHeight = mapWidth * Math.abs(s) + mapHeight * Math.abs(c);
    const scale = Math.min((width - 2 * margin) / rotatedWidth, (height - 2 * margin) / rotatedHeight);
    const dx = x - (west + east) / 2, dy = z - (north + south) / 2;
    const markerX = width / 2 + (dx * c - dy * s) * scale;
    const markerY = height / 2 + (dx * s + dy * c) * scale;

    let base = this.bases.get(scope);
    if (!base) {
      base = this.buildBase(bounds, features());
      this.bases.set(scope, base);
    }
    ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    ctx.fillStyle = '#d8e1e6';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(angle);
    ctx.drawImage(base, -mapWidth * scale / 2, -mapHeight * scale / 2, mapWidth * scale, mapHeight * scale);
    ctx.restore();

    const viewWidth = span * scale, viewHeight = viewWidth / 1.4;
    ctx.fillStyle = 'rgba(255,255,243,.28)';
    ctx.strokeStyle = '#405b4d';
    ctx.lineWidth = .8;
    ctx.fillRect(markerX - viewWidth / 2, markerY - viewHeight / 2, viewWidth, viewHeight);
    ctx.strokeRect(markerX - viewWidth / 2, markerY - viewHeight / 2, viewWidth, viewHeight);
    ctx.beginPath();
    ctx.arc(markerX, markerY, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#355d4d';
    ctx.fill();
  }

  private buildBase([west, north, east, south]: Bounds, areas: Features[]) {
    const canvas = document.createElement('canvas');
    const scale = 384 / Math.max(east - west, south - north);
    canvas.width = Math.ceil((east - west) * scale);
    canvas.height = Math.ceil((south - north) * scale);
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    const scaleX = canvas.width / (east - west), scaleY = canvas.height / (south - north);
    const path = (points: number[][]) => {
      ctx.beginPath();
      for (const [x, z] of points) ctx.lineTo((x - west) * scaleX, (z - north) * scaleY);
    };

    ctx.fillStyle = '#a3b8a7';
    for (const { parks } of areas) for (const park of parks) {
      path(park.p);
      ctx.fill();
    }
    ctx.strokeStyle = '#a9b4bd';
    ctx.lineWidth = 1;
    for (const { roads } of areas) for (const road of roads) {
      if (!roadClasses.test(road.k)) continue;
      path(road.p);
      ctx.stroke();
    }
    ctx.fillStyle = ctx.strokeStyle = '#6c9cae';
    for (const { water } of areas) for (const feature of water) {
      path(feature.p);
      if (feature.line) ctx.stroke();
      else ctx.fill();
    }
    return canvas;
  }
}
