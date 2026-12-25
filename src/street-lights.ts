import * as T from 'three';
import type { Road } from './region';

type Elevation = (x: number, z: number) => number;
type Bounds = [number, number, number, number];

const streets = /^(motorway|trunk|primary|secondary|tertiary|residential|living_street)$/;

export function createStreetLights(roads: Road[], bounds: Bounds, elevation: Elevation, fits?:(x:number,z:number)=>boolean) {
  const positions: { x: number; y: number; z: number; sideX: number; sideZ: number }[] = [];
  const [west, north, east, south] = bounds;
  const major = /^(motorway|trunk|primary|secondary|tertiary)$/;
  const lit = roads.filter(road => streets.test(road.k) && !(road.y ?? 0))
    .sort((a, b) => Number(major.test(b.k)) - Number(major.test(a.k)));
  for (const road of lit) {
    const arterial = major.test(road.k);
    const spacing = arterial ? 4 : 6.8;
    const offset = arterial ? 1.12 : .66;
    let carry = ((Math.abs(road.p[0]?.[0] ?? 0) * 13) % 1) * spacing;
    let index = 0;
    for (let i = 1; i < road.p.length; i++) {
      const a = road.p[i - 1], b = road.p[i], dx = b[0] - a[0], dz = b[1] - a[1];
      const length = Math.hypot(dx, dz);
      if (length < .001) continue;
      for (let d = spacing - carry; d < length; d += spacing) {
        const sign = index++ % 2 ? -1 : 1;
        const sideX = -dz / length * sign, sideZ = dx / length * sign;
        const x = a[0] + dx / length * d + sideX * offset;
        const z = a[1] + dz / length * d + sideZ * offset;
        if (x < west || x >= east || z < north || z >= south) continue;
        if (positions.length >= 240) break;
        // Offset from one centreline can land on the adjoining carriageway,
        // a side road, or the wall on the outside of a bend.
        if(fits&&!fits(x,z))continue;
        positions.push({ x, z, sideX, sideZ, y: elevation(x, z) - .05 });
      }
      carry = (carry + length) % spacing;
      if (positions.length >= 240) break;
    }
    if (positions.length >= 240) break;
  }

  const group = new T.Group();
  group.name = 'street-lights';
  group.userData.poles=positions;
  group.visible = false;
  if (!positions.length) return group;

  const poolGeometry = new T.PlaneGeometry(4.9, 4.9).rotateX(-Math.PI / 2);
  const poolMaterial = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    blending: T.AdditiveBlending,
    uniforms: { lightColor: { value: new T.Color('#ffd18b') } },
    vertexShader: `
      varying vec2 spot;
      void main(){
        spot=uv*2.0-1.0;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);
      }`,
    fragmentShader: `
      uniform vec3 lightColor;
      varying vec2 spot;
      void main(){
        float edge=max(0.0,1.0-dot(spot,spot));
        float falloff=edge*edge*edge;
        if(falloff<.004)discard;
        // A warm halo and a smaller, paler reflection share the terrain-aligned pool.
        float core=falloff*falloff;
        gl_FragColor=vec4(mix(lightColor,vec3(1.,.89,.69),core*.48),falloff*(.36+.13*core));
        #include <colorspace_fragment>
      }`,
  });

  const pools = new T.InstancedMesh(poolGeometry, poolMaterial, positions.length);
  pools.renderOrder = 2;
  const poles = new T.InstancedMesh(
    new T.CylinderGeometry(.018,.024,.62,5),
    new T.MeshStandardMaterial({color:'#74746d', roughness:.8}), positions.length,
  );
  const heads = new T.InstancedMesh(
    new T.BoxGeometry(.16,.055,.075),
    new T.MeshBasicMaterial({color:'#ffe6b2'}), positions.length,
  );
  const stamp = new T.Object3D();
  const normal = new T.Vector3();
  const up = new T.Vector3(0,1,0);
  for (const [i, lamp] of positions.entries()) {
    const {x,y,z,sideX,sideZ} = lamp;
    stamp.rotation.set(0,0,0);
    stamp.position.set(x,y+.31,z);
    stamp.updateMatrix();
    poles.setMatrixAt(i,stamp.matrix);
    stamp.rotation.y = Math.atan2(-sideZ,sideX);
    stamp.position.set(x-sideX*.068,y+.65,z-sideZ*.068);
    stamp.updateMatrix();
    heads.setMatrixAt(i,stamp.matrix);
    const px = x - sideX*.54, pz = z - sideZ*.54;
    normal.set(elevation(px-.5,pz)-elevation(px+.5,pz),1,elevation(px,pz-.5)-elevation(px,pz+.5)).normalize();
    stamp.quaternion.setFromUnitVectors(up,normal);
    stamp.position.set(px,elevation(px,pz)+.18,pz);
    stamp.updateMatrix();
    pools.setMatrixAt(i,stamp.matrix);
  }
  group.add(poles,heads,pools);
  return group;
}
