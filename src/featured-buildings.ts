import * as T from 'three';
import { buffer, polygon } from './map-geometry';
import { applyIllustratedMaterial } from './illustrated-material';
import type { Building } from './region';

const inorbitFootprint = '0edd573e-b8d2-4cff-bfe8-a9473ad4eab1';

export function buildFeaturedBuilding(building: Building, ground: number) {
  if (building.id !== inorbitFootprint) return;
  const outline = building.p.slice(0, -1);
  const top = ground + (building.estimatedHeight ?? 2.65);
  const center = new T.Vector2(-831.6, -329);
  const geometry = new Map<string, number[]>();
  const batch = (color: string) => {
    let positions = geometry.get(color);
    if (!positions) geometry.set(color, positions = []);
    return positions;
  };

  const wallPanel = (a: number[], b: number[], bottom: number, upper: number, color: string) => {
    batch(color).push(
      a[0], bottom, a[1], a[0], upper, a[1], b[0], upper, b[1],
      a[0], bottom, a[1], b[0], upper, b[1], b[0], bottom, b[1],
    );
  };

  const sandstone = '#cbb18d';
  const trim = '#e2cba9';
  const glass = '#526e76';
  const reflection = '#839195';
  const mullion = '#b9b6aa';

  for (let i = 0; i < outline.length; i++) {
    const a = outline[i], b = outline[(i + 1) % outline.length];
    const westFront = Math.min(a[0], b[0]) < -835 || Math.max(a[1], b[1]) > -323;
    const step = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const outward = (point: number[], amount: number) => [
      point[0] + (point[0] - center.x) * amount,
      point[1] + (point[1] - center.y) * amount,
    ];
    wallPanel(a, b, ground - .32, ground + .48, '#9a8e79');
    wallPanel(a, b, ground + .48, top, sandstone);
    for (const floor of [.71, 1.25, 1.80]) {
      const faceA = outward(a, .004), faceB = outward(b, .004);
      wallPanel(faceA, faceB, ground + floor, ground + floor + .30, westFront ? glass : '#8c8270');
      wallPanel(faceA, faceB, ground + floor + .30, ground + floor + .34, trim);
      if (!westFront) continue;
      const bays = Math.max(1, Math.round(step / .32));
      for (let j = 0; j < bays; j++) {
        const interpolate = (ratio: number) => [T.MathUtils.lerp(a[0], b[0], ratio), T.MathUtils.lerp(a[1], b[1], ratio)];
        const x = outward(interpolate(j / bays), .005);
        const y = outward(interpolate((j + .055) / bays), .005);
        wallPanel(x, y, ground + floor, ground + floor + .30, mullion);
        if ((i + j) % 5 === 1) {
          const edge = outward(interpolate((j + .32) / bays), .005);
          wallPanel(y, edge, ground + floor + .13, ground + floor + .30, reflection);
        }
      }
    }
    const eaveA = outward(a, .01), eaveB = outward(b, .01);
    wallPanel(eaveA, eaveB, top - .10, top + .09, trim);
  }

  polygon(batch('#a7a397'), outline, top);
  // Broad glazed entrance on the rounded drop-off side.
  const entry = [[-836.20,-318.08],[-835.58,-317.87],[-834.70,-317.93],[-834.08,-318.12]];
  for (let i = 1; i < entry.length; i++) {
    const a = entry[i - 1], b = entry[i];
    wallPanel(a, b, ground + .1, ground + .88, glass);
    wallPanel(a, b, ground + .89, ground + 1.04, '#d7c4a8');
  }
  polygon(batch('#c4b49d'), [...entry, [-834.03,-319.10],[-836.29,-319.18]], ground + 1.04);

  const group = new T.Group();
  group.name = 'Inorbit Mall';
  for (const [color, positions] of geometry) {
    const material=new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide});
    applyIllustratedMaterial(material,color===glass||color===reflection?.46:.96);
    const mesh = new T.Mesh(buffer(positions),material);
    group.add(mesh);
  }
  return group;
}
