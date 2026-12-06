import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, SRGBColorSpace } from 'three';
import type { Wall } from './hitec-facade';
import type { Point3, SiteArt } from './site-model-kit';

const plates = ['lime', 'stone', 'rust', 'blue', 'grille', 'bangles', 'pearls', 'terrace'] as const;
type Plate = typeof plates[number];
const size = 256;
let atlas: CanvasTexture | undefined;

export function oldCityPaintAtlas() {
  if (atlas) return atlas;
  const canvas = document.createElement('canvas');
  canvas.width = size * 4;
  canvas.height = size * 2;
  const ink = canvas.getContext('2d')!;
  const fill = (x: number, y: number, w: number, h: number, color: string) => {
    ink.fillStyle = color;
    ink.fillRect(x, y, w, h);
  };
  const stroke = (color: string, width: number, points: [number,number][]) => {
    ink.beginPath();
    ink.moveTo(...points[0]);
    for (const p of points.slice(1)) ink.lineTo(...p);
    ink.strokeStyle = color;
    ink.lineWidth = width;
    ink.stroke();
  };
  const flecks = (seed: number, light: string, dark: string) => {
    for (let i = 0; i < 720; i++) {
      const x = (i * 193 + i * i * 19 + seed) % 256;
      const y = (i * 107 + i * i * 31 + seed * 11) % 256;
      fill(x, y, 1 + i % 4, 1 + i % 2, i % 3 ? light : dark);
    }
  };

  plates.forEach((plate, index) => {
    ink.save();
    ink.translate(index % 4 * size, Math.floor(index / 4) * size);
    ink.beginPath();
    ink.rect(0, 0, size, size);
    ink.clip();
    if (plate === 'stone' || plate === 'terrace' || plate === 'lime') {
      const tones = plate === 'stone' ? ['#aaa093','#b8a88f','#c1ae95','#a69b8b']
        : plate === 'terrace' ? ['#ba9c7f','#c2aa8b','#c4ac90','#ab947f']
          : ['#d9cdb6','#d2c4ab','#e0d1b7','#c6baa5'];
      fill(0, 0, size, size, tones[0]);
      const course = plate === 'stone' ? 37 : 65;
      for (let y = 0, row = 0; y < size; y += course, row++) {
        for (let x = row % 2 ? -40 : 0, col = 0; x < size; x += 80, col++) {
          fill(x + 1, y + 1, 79, course - 1, tones[(row * 3 + col * 7) % tones.length]);
          if (plate !== 'lime') {
            stroke('#7264515c', 2.4, [[x,y + course - 1],[x + 40,y + course],[x + 80,y + course - 1]]);
            stroke('#f9e9c479', 2, [[x + 2,y + 4],[x + 74,y + 2]]);
          }
        }
      }
      flecks(index, '#fff2cb45', '#52463732');
      for (let i = 0; i < 24; i++) {
        const x = (31 + i * 53) % size, y = (17 + i * 41) % size;
        stroke(i % 3 ? '#f5dab447' : '#72645145', 1.8 + i % 4, [[x,y],[x + 12,y - 2],[x + 31,y - 1]]);
      }
    } else if (plate === 'rust' || plate === 'blue') {
      const rust = plate === 'rust';
      fill(0, 0, size, size, rust ? '#a57554' : '#64777d');
      for (let y = 5; y < size; y += 13) {
        fill(0, y, size, 3, rust ? '#684c3d' : '#43525a');
        fill(0, y + 3, size, 2, rust ? '#c49d76' : '#8caaab');
      }
      fill(12, 0, 8, size, rust ? '#694a39' : '#455862');
      fill(237, 0, 8, size, rust ? '#725243' : '#455862');
      fill(115, 204, 26, 6, '#242c2a');
      flecks(index, '#f4dda542', '#352d3259');
    } else if (plate === 'grille') {
      fill(0, 0, size, size, '#343c38');
      fill(26, 10, 204, 233, '#232c2d');
      for (let x = 29; x < 230; x += 17) {
        stroke('#767b68', 4, [[x,9],[x + 1,246]]);
        stroke('#a7a38b', 1.2, [[x - 1,12],[x,241]]);
      }
      for (let y = 29; y < 250; y += 39) fill(12, y, 232, 4, '#555644');
      flecks(index, '#e5c99e3c', '#171d1f59');
    } else {
      const bangles = plate === 'bangles';
      const lacquer = ['#d68b44','#bf4e57','#d1b778','#5a9984','#a85e83','#698faa'];
      fill(0, 0, size, size, '#302b30');
      for (let row = 0; row < 4; row++) {
        const y = 43 + row * 51;
        fill(16, y + 24, 224, 5, row % 2 ? '#b38d60' : '#d0a36d');
        fill(16, y + 29, 224, 3, '#1b2123');
        for (let col = 0; col < 9; col++) {
          const x = 27 + col * 25;
          if (bangles) {
            for (let b = 0; b < 4; b++) {
              ink.beginPath();
              ink.ellipse(x + (row + col) % 4, y + b * 5, 9, 5, -.13, 0, 2 * Math.PI);
              ink.strokeStyle = lacquer[(row * 2 + col + b) % lacquer.length];
              ink.lineWidth = 2.8;
              ink.stroke();
            }
          } else {
            fill(x - 6, y + 3, 14, 19, col % 2 ? '#857965' : '#ad9879');
            for (let bead = 0; bead < 8; bead++) {
              const a = bead * Math.PI / 7;
              fill(x + Math.cos(a) * 7, y + 4 + Math.sin(a) * 13, 3, 3, bead % 3 ? '#f7e9cf' : '#c7ab81');
            }
          }
        }
      }
      for (const x of [21, 75, 183, 233]) fill(x, 18, 9, 5, '#ffe7af');
      stroke('#e3ccac60', 2, [[33,249],[72,11]]);
      stroke('#e3ccac60', 3, [[158,247],[197,14]]);
    }
    ink.restore();
  });
  atlas = new CanvasTexture(canvas);
  atlas.name = 'Old City painted surfaces';
  atlas.colorSpace = SRGBColorSpace;
  atlas.anisotropy = 4;
  return atlas;
}

export class OldCityPaint {
  private readonly positions: number[] = [];
  private readonly colors: number[] = [];
  private readonly uvs: number[] = [];

  quad(points: [Point3, Point3, Point3, Point3], plate: Plate, tint = '#ffffff') {
    const index = plates.indexOf(plate);
    const left = (index % 4 + .021) / 4, right = (index % 4 + .979) / 4;
    const bottom = 1 - (Math.floor(index / 4) + .979) / 2, top = bottom + .479;
    const uv = [[left,bottom],[right,bottom],[right,top],[left,top]];
    const rgb = new Color(tint).toArray();
    for (const i of [0,1,2,0,2,3]) {
      this.positions.push(...points[i]);
      this.colors.push(...rgb);
      this.uvs.push(...uv[i]);
    }
  }

  wall(face: Wall, a: number, b: number, bottom: number, top: number, depth: number, plate: Plate, tint?: string) {
    const [left,right] = face.textDirection > 0 ? [a,b] : [b,a];
    this.quad([face.point(left,bottom,depth),face.point(right,bottom,depth),
      face.point(right,top,depth),face.point(left,top,depth)],plate,tint);
  }

  finish(art: SiteArt) {
    if (!this.positions.length) return;
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(this.positions,3));
    geometry.setAttribute('color', new Float32BufferAttribute(this.colors,3));
    geometry.setAttribute('uv', new Float32BufferAttribute(this.uvs,2));
    geometry.computeVertexNormals();
    art.coloredGeometry(geometry,'old-city-paint');
  }
}
