import * as T from 'three';
import { pointInPolygon } from './geo.mjs';

type Footprint = number[][];
type Bounds = { minX: number; maxX: number; minZ: number; maxZ: number };
type BuildingTile = { walls: number[]; uv: number[]; wallStyles: number[]; wallColors: number[]; roofs: number[]; roofColors: number[] };
const ATLAS_SIZE = 1024;
const CELL = 128;
const VARIANTS = 8;
const HOUSE_WINDOWS = ['#687472', '#65817d', '#53696d', '#66787a'];
const AWNINGS = ['#a95e46', '#547d75', '#bb9952', '#8e6951'];
const white = new T.Color('#ffffff');
const detailColor = new T.Color();
let paintedFacades: T.CanvasTexture | undefined;

/** Painted, repeatable bays for Deccan townhouses, apartments, shops, sheds and glazed towers. */
function facadeAtlas(): T.CanvasTexture {
  if (paintedFacades) return paintedFacades;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = ATLAS_SIZE;
  const context = canvas.getContext('2d')!;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    context.fillStyle = color;
    context.fillRect(x, y, w, h);
  };
  for (let type = 0; type < 6; type++) {
    for (let variant = 0; variant < VARIANTS; variant++) {
      context.save();
      context.translate(variant * CELL, type * CELL);
      rect('#fffdfa', 0, 0, CELL, CELL);
      rect('#e5e1d7', 0, 104, CELL, 13);
      rect('#cac5b9', 0, 113, CELL, 3);
      rect('#f2eee2', 0, 118, CELL, 10);
      const shade = HOUSE_WINDOWS[variant % HOUSE_WINDOWS.length];
      if (type === 4) {
        rect('#92b2b6', 0, 5, CELL, 102);
        rect('#718f99', 0, 62, CELL, 48);
        for (let pane = 0; pane < 4; pane++) {
          rect(pane % 2 ? '#a4c1c1' : '#8da7aa', pane * 32 + 4, 10, 24, 84);
          rect('#5d7887', pane * 32 + 22, 11, 6, 88);
          rect('#d9ded6', pane * 32 + 1, 5, 3, 108);
        }
        rect('#bdcac7', 0, 100, CELL, 9);
        rect('#e3e5dd', 0, 4, CELL, 5);
      } else if (type === 5) {
        rect('#c4c9bd', 0, 8, CELL, 106);
        for (let x = 4; x < CELL; x += 8) rect('#aaada3', x, 10, 2, 103);
        rect('#b4c9c6', 14, 21, 100, 20);
        for (let x = 21; x < 113; x += 15) rect('#718483', x, 24, 11, 14);
        if (variant % 3 === 0) {
          rect('#9d9d90', 28, 54, 72, 60);
          for (let y = 57; y < 114; y += 7) rect('#c1c1b6', 31, y, 66, 2);
        }
      } else {
        const balcony = type === 2;
        const shop = type === 3;
        const x = type === 0 ? 33 : 22;
        const w = CELL - x * 2;
        const y = shop ? 35 : type === 0 ? 40 : 25;
        const h = shop ? 77 : type === 0 ? 52 : 66;
        rect('#ece5d7', x - 5, y - 6, w + 10, h + 14);
        rect('#bdbcb0', x, y, w, h + 2);
        rect(shade, x + 4, y + 4, w - 8, h - 6);
        rect('#a7aca0', x + 6, y + 5, (w - 12) * .5, h * .39);
        rect('#aeb7ac', x + w / 2 - 1, y + 1, 3, h - 3);
        rect('#d2d0ba', x + 1, y + h * .5, w - 2, 3);
        if (balcony) {
          rect('#8a9388', x - 13, y + h - 17, w + 26, 20);
          for (let i = x - 8; i < x + w + 11; i += 11) rect('#ddd9c9', i, y + h - 15, 3, 22);
          rect('#f4eee0', x - 13, y + h + 2, w + 28, 8);
          rect('#bcb7a9', x - 13, y + h + 10, w + 28, 4);
        } else if (!shop) {
          rect('#cbc1ac', x - 7, y + h + 2, w + 14, 4);
          rect('#f7ecda', x - 7, y + h + 1, w + 14, 2);
          if (variant % 3 === 1) {
            rect('#a8aaa0', 99, 75, 20, 16);
            for (let f = 2; f < 15; f += 4) rect('#717a71', 102, 75 + f, 13, 1);
          }
        }
        if (shop) {
          const awning = AWNINGS[variant % AWNINGS.length];
          rect('#7b6652', 10, 28, 108, 17);
          rect(awning, 8, 24, 112, 14);
          for (let stripe = 14; stripe < 115; stripe += 19) rect('#e4d3a6', stripe, 24, 7, 14);
          rect('#b3b6a0', 2, 109, 124, 11);
        } else if (variant % 2 === 1) {
          rect('#ddd7ca', 0, 9, CELL, 4);
          rect('#f6f1e4', 0, 4, CELL, 5);
        }
      }
      // Gentle printed stipple breaks up the clean fill without adding scene geometry.
      for (let dot = 0; dot < 62; dot++) {
        const x = (dot * 31 + variant * 23 + type) % CELL;
        const y = (dot * 73 + type * 11) % CELL;
        rect('rgba(113,91,70,.12)', x, y, dot % 4 ? 1 : 2, 1);
      }
      context.restore();
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  paintedFacades = texture;
  return paintedFacades;
}

export function disposeArchitectureAtlas(){
  paintedFacades?.dispose();
  paintedFacades = undefined;
}

function geometry(positions: number[], colors: number[], uv?: number[]) {
  const result = new T.BufferGeometry();
  result.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  result.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  if (uv) result.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  result.computeVertexNormals();
  result.computeBoundingSphere();
  return result;
}

function wallQuad(
  tile: BuildingTile, a: number[], b: number[], top: number, bottom: number,
  template: number, variant: number, color: T.Color, bays: number, levels: number,
) {
  tile.walls.push(
    a[0], bottom, a[1], a[0], top, a[1], b[0], top, b[1],
    a[0], bottom, a[1], b[0], top, b[1], b[0], bottom, b[1],
  );
  tile.uv.push(0, 0, 0, levels, bays, levels, 0, 0, bays, levels, bays, 0);
  for (let i = 0; i < 6; i++) {
    tile.wallStyles.push(variant, template);
    tile.wallColors.push(color.r, color.g, color.b);
  }
}

function facadeMaterial() {
  const material = new T.MeshStandardMaterial({
    map: facadeAtlas(), vertexColors: true, roughness: .96, side: T.DoubleSide,
  });
  // Repeat painted windows in the shader so a house wall and a tower wall both use two triangles.
  material.onBeforeCompile = shader => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 wallStyle;\nvarying vec2 vWallStyle;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvWallStyle = wallStyle;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vWallStyle;')
      .replace('#include <map_fragment>', `
        vec2 cell = floor(vMapUv);
        vec2 motif = fract(vMapUv);
        float variant = mod(vWallStyle.x + cell.x * 3.0 + cell.y, 8.0);
        float type = vWallStyle.y == 3.0 && cell.y > 0.0 ? 1.0 : vWallStyle.y;
        vec2 atlas = vec2(variant, 7.0 - type) * 0.125 + (motif * 122.0 + 3.0) / 1024.0;
        // Explicit gradients avoid wrapping artefacts at bay edges and keep mipmaps stable.
        diffuseColor *= textureGrad(map, atlas, dFdx(vMapUv) * .11914, dFdy(vMapUv) * .11914);
      `);
  };
  material.customProgramCacheKey = () => 'hyderabad-facade-atlas-v1';
  return material;
}

function roofBox(tile: BuildingTile, x: number, y: number, z: number, w: number, h: number, d: number, color: T.Color, angle = 0) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const corners = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]
    .map(([a, b]) => [x + a * cos - b * sin, z + a * sin + b * cos]);
  const add = (i: number, height: number, shade: number) => {
    tile.roofs.push(corners[i][0], height, corners[i][1]);
    tile.roofColors.push(color.r * shade, color.g * shade, color.b * shade);
  };
  for (const i of [0, 2, 1, 0, 3, 2]) add(i, y + h, 1.05);
  for (let side = 0; side < 4; side++) {
    const next = (side + 1) % 4;
    for (const [i, top] of [[side, 0], [side, 1], [next, 1], [side, 0], [next, 1], [next, 0]]) {
      add(i, y + top * h, side % 2 ? .89 : .99);
    }
  }
}

function roofDetails(tile: BuildingTile, footprint: Footprint, bounds: Bounds, roof: number, color: T.Color, kind: number, seed: number) {
  const {minX, maxX, minZ, maxZ} = bounds;
  const w = maxX - minX, d = maxZ - minZ;
  const x = (minX + maxX) / 2, z = (minZ + maxZ) / 2;
  const size = Math.min(w, d);
  if (size < .7 || !pointInPolygon(x, z, footprint)) return;
  const inside = (cx: number, cz: number, rx: number, rz: number) =>
    [-1, 1].every(i => [-1, 1].every(j => pointInPolygon(cx + i * rx, cz + j * rz, footprint)));

  if (kind !== 5 && footprint.length <= 9 && (size > 2.4 || seed % 5 === 0)) {
    detailColor.copy(color).lerp(white, .22);
    for (let i = 0; i < footprint.length; i++) {
      const a = footprint[i], b = footprint[(i + 1) % footprint.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < .32 || length > 28) continue;
      roofBox(tile, (a[0] + b[0]) / 2, roof - .03, (a[1] + b[1]) / 2, length, kind === 4 ? .22 : .10, .10, detailColor, Math.atan2(dz, dx));
    }
  }
  if (seed % 5 === 0 && kind < 4 && inside(x, z, size * .28, size * .28)) {
    detailColor.set(seed % 2 === 0 ? '#ae7b59' : '#b68c68');
    roofBox(tile, x, roof, z, size * .54, Math.min(size * .18, .38), size * .54, detailColor);
  } else if (seed % 3 !== 0 && inside(x, z, size * .18, size * .2)) {
    detailColor.copy(color).multiplyScalar(.82);
    roofBox(tile, x, roof, z, Math.min(.85, size * .35), Math.min(.68, size * .25), Math.min(1.05, size * .4), detailColor);
    if (kind < 4 && seed % 2 === 0 && inside(x + size * .23, z, .22, .22)) {
      detailColor.set('#394949');
      roofBox(tile, x + size * .23, roof, z, .33, .27, .32, detailColor);
      detailColor.set('#697b76');
      roofBox(tile, x + size * .23, roof + .27, z, .34, .045, .34, detailColor);
    }
  }
  if (kind >= 4 && size > 2.5) {
    for (const offset of [-.24, .24]) {
      const equipmentX = x + size * offset;
      if (!inside(equipmentX, z - size * .22, .28, .35)) continue;
      detailColor.set('#87958c');
      roofBox(tile, equipmentX, roof, z - size * .22, .55, .27, .65, detailColor);
      detailColor.set('#617574');
      roofBox(tile, equipmentX, roof + .27, z - size * .22, .41, .045, .48, detailColor);
    }
  }
}

function buildingStyle(kind: string | undefined, height: number, w: number, d: number, x: number, z: number, seed: number) {
  const industrial = /industrial|warehouse|shed|hangar|factory/.test(kind ?? '');
  const commercial = /commercial|office|retail/.test(kind ?? '');
  const westernCorridor = x < -570 && z < 160;
  if (industrial || height < 3.6 && w * d > 115) return 5;
  if (height > 8 || commercial && height > 4.8 || westernCorridor && height > 5) return 4;
  if (commercial || height < 2.2 && z > 270 && x > -140 && x < 430 && seed % 4 < 2) return 3;
  if (height > 2.5 || /apartments|flats/.test(kind ?? '')) return 2;
  return seed % 2;
}

export class ArchitectureDetails {
  private readonly tile: BuildingTile = {walls: [], uv: [], wallStyles: [], wallColors: [], roofs: [], roofColors: []};

  add(footprint: Footprint, height: number, color: T.Color, kind: string | undefined, bounds: Bounds) {
    const {minX, maxX, minZ, maxZ} = bounds;
    const x = (minX + maxX) / 2, z = (minZ + maxZ) / 2;
    const w = maxX - minX, d = maxZ - minZ;
    if (height < .64 || Math.min(w, d) < .48 || footprint.length > 37) return;
    const seed = (Math.abs(Math.imul(Math.round(x * 73), 11787) ^ Math.imul(Math.round(z * 43), 7919))) >>> 0;
    const style = buildingStyle(kind, height, w, d, x, z, seed);
    const tile = this.tile;
    const roof = height + .16;
    if (seed % 7 < 4) roofDetails(tile, footprint, bounds, roof, color, style, seed);
    const winding = footprint.reduce((area, a, i) => {
      const b = footprint[(i + 1) % footprint.length];
      return area + a[0] * b[1] - b[0] * a[1];
    }, 0) < 0 ? -1 : 1;
    const levels = Math.min(14, Math.max(1, Math.round(height / (style === 5 ? 3.1 : style === 4 ? .86 : 1.06))));
    const variant = seed % VARIANTS;
    const tint = detailColor.copy(color);
    for (let edge = 0; edge < footprint.length; edge++) {
      const a = footprint[edge], b = footprint[(edge + 1) % footprint.length];
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz);
      if (length < .44) continue;
      const bays = Math.min(18, Math.max(1, Math.round(length / (style === 4 ? 3.1 : style === 5 ? 4.7 : 1.25))));
      const offset = .013 * winding / length;
      const outwardX = dz * offset, outwardZ = -dx * offset;
      wallQuad(tile, [a[0] + outwardX, a[1] + outwardZ], [b[0] + outwardX, b[1] + outwardZ],
        roof, .15, style, (variant + edge) % VARIANTS, tint, bays, levels);
    }
  }

  build() {
    const root = new T.Group();
    root.name = 'Painted facades and rooftops';
    const tile = this.tile;
    if (tile.walls.length) {
      const facade = geometry(tile.walls, tile.wallColors, tile.uv);
      facade.setAttribute('wallStyle', new T.Float32BufferAttribute(tile.wallStyles, 2));
      const mesh = new T.Mesh(facade, facadeMaterial());
      mesh.name = 'Facade detail';
      root.add(mesh);
    }
    if (tile.roofs.length) {
      const roof = new T.MeshStandardMaterial({vertexColors: true, roughness: .95, side: T.DoubleSide});
      const mesh = new T.Mesh(geometry(tile.roofs, tile.roofColors), roof);
      mesh.name = 'Roof detail';
      root.add(mesh);
    }
    return root;
  }
}
