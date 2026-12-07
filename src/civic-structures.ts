import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { project } from './geo.mjs';
import type { SiteLightAnchor } from './site-model-kit';

type ElevationAt = (x: number, z: number) => number;
type Point3 = [number, number, number];
type Part = { geometry: T.BufferGeometry; color: string };

const WORLD_METRES = 10;
const WEST_BRIDGE_AXIS = project(78.38804565,17.43124325);
const EAST_BRIDGE_AXIS = project(78.3921422,17.4322781);
const HALF_LENGTH = 435 / (2 * WORLD_METRES);
const HALF_WIDTH = 25.8 / (2 * WORLD_METRES);
const HALF_MAIN_SPAN = 233.85 / (2 * WORLD_METRES);
const DECK_AT_APPROACH = .65;
const PYLON_HEIGHT = 2.8 * 1.3;
export const SANJEEVAIAH_FLAG = {lon:78.4731065,lat:17.4294913};

function box(length: number, height: number, width: number, x: number, y: number, z: number, color: string): Part {
  return {geometry:new T.BoxGeometry(length,height,width).translate(x,y,z),color};
}

function cylinder(top: number, bottom: number, height: number, x: number, y: number, z: number, color: string, sides = 12): Part {
  return {geometry:new T.CylinderGeometry(top,bottom,height,sides).translate(x,y,z),color};
}

function rod(from: Point3, to: Point3, radius: number, color: string): Part {
  const start = new T.Vector3(...from), end = new T.Vector3(...to);
  const along = end.clone().sub(start);
  const rotation = new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),along.clone().normalize());
  const center = start.addScaledVector(along,.5);
  const geometry = new T.CylinderGeometry(radius,radius,along.length(),5)
    .applyQuaternion(rotation).translate(center.x,center.y,center.z);
  return {geometry,color};
}

function solid(parts: Part[], luminous=false) {
  const color = new T.Color();
  const meshes = parts.map(part => {
    const geometry = part.geometry.index ? part.geometry.toNonIndexed() : part.geometry;
    if (geometry !== part.geometry) part.geometry.dispose();
    geometry.deleteAttribute('uv');
    color.set(part.color);
    const values = new Float32Array(geometry.getAttribute('position').count * 3);
    for (let i=0; i<values.length; i+=3) color.toArray(values,i);
    geometry.setAttribute('color',new T.BufferAttribute(values,3));
    return geometry;
  });
  const geometry = mergeGeometries(meshes)!;
  for (const mesh of meshes) mesh.dispose();
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
  const material=luminous?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):
    new T.MeshStandardMaterial({vertexColors:true,roughness:.89});
  return new T.Mesh(geometry,material);
}

function deckSurface(sections: number[], profile: (x: number) => Point3[], color: string): Part {
  const vertices: number[] = [];
  let from = profile(sections[0]);
  for (const x of sections.slice(1)) {
    const to = profile(x);
    for (let i=1; i<from.length; i++) vertices.push(...from[i-1],...from[i],...to[i],...from[i-1],...to[i],...to[i-1]);
    from=to;
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  return {geometry,color};
}

/** Geographic cable-stayed section, aligned to the mean of the mapped carriageways. */
export function createDurgamBridge(elevationAt: ElevationAt) {
  const group = new T.Group();
  group.name = 'durgam-bridge';
  const [westX,westZ] = WEST_BRIDGE_AXIS, [eastX,eastZ] = EAST_BRIDGE_AXIS;
  const centerX = (westX + eastX) / 2, centerZ = (westZ + eastZ) / 2;
  const length = Math.hypot(eastX - westX,eastZ - westZ);
  const dx = (eastX - westX) / length, dz = (eastZ - westZ) / length;
  const groundAt = (along: number) => elevationAt(centerX + along * dx,centerZ + along * dz);
  const westY = groundAt(-HALF_LENGTH) + DECK_AT_APPROACH;
  const eastY = groundAt(HALF_LENGTH) + DECK_AT_APPROACH;
  const centerY = (westY + eastY) / 2;
  const localDeck = (along: number) => T.MathUtils.lerp(westY,eastY,(along + HALF_LENGTH) / (2 * HALF_LENGTH))
    - centerY + .16 * (1 - (along / HALF_LENGTH) ** 2);
  group.position.set(centerX,centerY,centerZ);
  group.rotation.y = -Math.atan2(dz,dx);
  const alongAt = (x: number,z: number) => (x - centerX) * dx + (z - centerZ) * dz;
  const coversRoad = (x: number,z: number) => Math.abs(alongAt(x,z)) <= HALF_LENGTH + 1e-6
    && Math.abs((z - centerZ) * dx - (x - centerX) * dz) < 3;
  const deckHeightAt = (x: number,z: number) => coversRoad(x,z) ? centerY + localDeck(alongAt(x,z)) : undefined;
  const approachAt = (x:number,z:number) => {
    const along=alongAt(x,z);
    const over=Math.abs(along)-HALF_LENGTH;
    const across=Math.abs((z-centerZ)*dx-(x-centerX)*dz);
    if(over<-.12||over>=8.5||across>3.4)return;
    const end=Math.sign(along)*HALF_LENGTH;
    return {
      height:centerY+localDeck(end)+.012,
      mix:1-T.MathUtils.smoothstep(over,0,8.5),
    };
  };

  const sections = Array.from({length:55},(_,i) => 2 * HALF_LENGTH * i / 54 - HALF_LENGTH);
  const concrete = '#d8dedc', light = '#e8ece9', trim = '#527c95';
  const parts: Part[] = [deckSurface(sections,x => {
    const y = localDeck(x);
    // Deepest at the pylons, narrowing toward each span's centre.
    const depth = .25 + .34 * Math.exp(-((Math.abs(Math.abs(x) - HALF_MAIN_SPAN) / 4.8) ** 2));
    return [[x,y,-HALF_WIDTH],[x,y,HALF_WIDTH],[x,y-.14,HALF_WIDTH],[x,y-.23,.84],
      [x,y-depth,.52],[x,y-depth,-.52],[x,y-.23,-.84],[x,y-.14,-HALF_WIDTH],[x,y,-HALF_WIDTH]];
  },concrete),deckSurface(sections,x => [[x,localDeck(x)+.012,-1.08],[x,localDeck(x)+.012,1.08]],'#717a80')];

  const lighting:Part[]=[],lights:SiteLightAnchor[]=[],glowPositions:number[]=[],glowColors:number[]=[];
  const glowColor=new T.Color('#ffd9a3');
  const paintLamp=(x:number,side:number)=>{
    const z=side*.70;
    const vertex=(along:number,across:number,strength:number)=>{
      glowPositions.push(along,localDeck(along)+.019,across);
      glowColors.push(glowColor.r,glowColor.g,glowColor.b,strength);
    };
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6,b=(i+1)*Math.PI/6;
      vertex(x,z,.23);
      vertex(x+Math.cos(a)*1.16,z+Math.sin(a)*.53,0);
      vertex(x+Math.cos(b)*1.16,z+Math.sin(b)*.53,0);
    }
  };
  const lampAnchor=(x:number,z:number,y:number)=>lights.push({
    position:[centerX+dx*x-dz*z,centerY+y,centerZ+dz*x+dx*z],range:4.1,power:6.1,
  });
  for(let x=-HALF_LENGTH+.96;x<HALF_LENGTH;x+=2.65){
    const y=localDeck(x);
    for(const side of [-1,1]){
      const z=side*1.23,head=side*.98;
      parts.push(cylinder(.016,.021,.68,x,y+.38,z,'#8b9ba2',8));
      parts.push(rod([x,y+.715,z],[x,y+.765,head],.014,'#89979b'));
      parts.push(box(.14,.047,.083,x,y+.767,head,'#90a0a5'));
      lighting.push(box(.112,.016,.071,x,y+.743,head,'#ffe5b3'));
      paintLamp(x,side);
      if(side===1)lampAnchor(x,0,y+.73);
    }
  }

  const longitudinal = (a: number,b: number,y: number,z: number,radius: number,color: string) =>
    rod([a,localDeck(a)+y,z],[b,localDeck(b)+y,z],radius,color);
  for (const side of [-1,1]) {
    const edge = side * (HALF_WIDTH - .025);
    const inner = side * 1.06;
    parts.push(deckSurface(sections,x => [[x,localDeck(x)+.047,Math.min(edge,inner)],[x,localDeck(x)+.047,Math.max(edge,inner)]],'#bbc4c7'));
    for (let i=0;i<sections.length-1;i++) {
      parts.push(longitudinal(sections[i],sections[i+1],.26,edge,.028,trim));
      parts.push(longitudinal(sections[i],sections[i+1],.13,edge,.012,'#a9bec5'));
      lighting.push(longitudinal(sections[i],sections[i+1],.055,edge+.008*side,.014,'#98dacf'));
    }
    for (let x=-HALF_LENGTH+.22;x<HALF_LENGTH;x+=.8) {
      parts.push(box(.047,.27,.053,x,localDeck(x)+.139,edge,trim));
    }
    for (let x=-HALF_LENGTH+.5;x<HALF_LENGTH-.5;x+=1.5) {
      parts.push(box(.57,.014,.041,x,localDeck(x)+.022,side*.61,'#dde6e5'));
    }
  }
  for (let i=0;i<sections.length-1;i++) parts.push(longitudinal(sections[i],sections[i+1],.09,0,.065,light));
  for (const support of [-1,1]) {
    const x = support * HALF_MAIN_SPAN;
    const y = localDeck(x);
    const foot = Math.min(groundAt(x) - centerY - .32,y-1.45);
    parts.push(box(1.36,.24,1.76,x,foot+.12,0,'#99a9aa'));
    parts.push(box(.96,y-foot-.16,1.26,x,(foot+y-.16)/2,0,concrete));
    // The twin single-plane pylons taper up from a reinforced concrete median.
    const shaft = new T.CylinderGeometry(.26,.49,PYLON_HEIGHT,4).rotateY(Math.PI/4).scale(1,.99,.8)
      .translate(x,y+PYLON_HEIGHT/2,0);
    parts.push({geometry:shaft,color:light});
    const wash=shaft.clone().translate(-x,-y-PYLON_HEIGHT/2,0).scale(1.012,1,1.014)
      .translate(x,y+PYLON_HEIGHT/2,0);
    lighting.push({geometry:wash,color:support<0?'#b393d0':'#a5c8e5'});
    lighting.push(box(.25,.05,.24,x,y+PYLON_HEIGHT+.305,0,'#e9d4f0'));
    parts.push(box(.94,.32,.76,x,y+.14,0,concrete));
    parts.push(box(.33,.24,.31,x,y+PYLON_HEIGHT+.09,0,trim));
    parts.push(box(.24,.11,.23,x,y+PYLON_HEIGHT+.235,0,'#b5ccd4'));
    for (const side of [-1,1]) {
      parts.push(box(.13,.91,.025,x,y+PYLON_HEIGHT*.71,side*.199,trim));
      for (let i=0;i<13;i++) {
        const t = i / 12;
        const anchorX = x + side * (1.52 + 7.9 * t);
        const anchorY = localDeck(anchorX) + .17;
        const topY = y + PYLON_HEIGHT * (.63 + .32 * t);
        const top:Point3=[x+side*.16,topY,0],anchor:Point3=[anchorX,anchorY,0];
        parts.push(rod(top,anchor,.0195,i%2 ? '#dbe7e9' : '#a9c2cd'));
        const colors=side<0?['#b08feb','#778ee0','#71b9e1']:['#729fda','#79d1df','#92cfb6'];
        lighting.push(rod(top,anchor,.0225,colors[Math.floor(i/4.5)]));
        parts.push(box(.13,.14,.13,anchorX,anchorY-.045,0,trim));
      }
    }
  }
  const model = solid(parts);
  model.name = 'Concrete deck and 52 stay cables';
  const night=solid(lighting,true);
  night.name='Cable fan, pylon and roadway lighting';
  const pools=new T.BufferGeometry();
  pools.setAttribute('position',new T.Float32BufferAttribute(glowPositions,3));
  pools.setAttribute('color',new T.Float32BufferAttribute(glowColors,4));
  // Bake the light on the deck for the entire span, with nearby fixtures sharing the real light pool.
  const deckGlow=new T.Mesh(pools,new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,
  }));
  deckGlow.name='Lamp pools along the bridge deck';
  night.add(deckGlow);
  night.visible=false;
  group.add(model,night);
  return {group,coversRoad,deckHeightAt,approachAt,lights,setNight:(enabled:boolean)=>{night.visible=enabled;}};
}

function tricolour() {
  const width=384, height=256;
  const rgba = new Uint8Array(width*height*4);
  const bands = [[19,136,8],[255,255,255],[255,153,51]];
  const navy = [0,0,128];
  const radius = height*.144;
  const spokeAngle = Math.PI / 12;
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    const band = bands[Math.floor(y*3/height)];
    const cx=x+.5-width/2, cy=y+.5-height/2;
    const r=Math.hypot(cx,cy);
    let ink=0;
    if (r<=radius+1) {
      const angle=Math.atan2(cy,cx)/spokeAngle;
      const spoke=Math.abs(angle-Math.round(angle))*spokeAngle*r;
      const rim=Math.abs(r-radius+2);
      ink=Math.max(T.MathUtils.clamp(2.6-rim,0,1),T.MathUtils.clamp(4.4-r,0,1),
        r<radius-2 ? T.MathUtils.clamp(1.4-spoke-r/radius*.52,0,1) : 0);
    }
    const offset=(x+y*width)*4;
    for (let channel=0;channel<3;channel++) rgba[offset+channel]=Math.round(T.MathUtils.lerp(band[channel],navy[channel],ink));
    rgba[offset+3]=255;
  }
  const texture=new T.DataTexture(rgba,width,height,T.RGBAFormat);
  texture.colorSpace=T.SRGBColorSpace;
  texture.generateMipmaps=true;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.needsUpdate=true;
  return texture;
}

/** Monumental tricolour with a fixed hoist and a softly rippling free edge. */
export function createSanjeevaiahFlag(elevationAt: ElevationAt) {
  const group = new T.Group();
  group.name = 'sanjeevaiah';
  const [x,z] = project(SANJEEVAIAH_FLAG.lon,SANJEEVAIAH_FLAG.lat);
  group.position.set(x,elevationAt(x,z)-.07,z);
  group.rotation.y = .16;
  const legibilityScale = 1.55;
  const mast = 88.7 / WORLD_METRES * legibilityScale;
  const width = 32.9184 / WORLD_METRES * legibilityScale;
  const height = width * 2 / 3;
  const stand = solid([
    cylinder(1.33,1.37,.20,0,.08,0,'#8f9290',28),
    cylinder(1.04,1.12,.23,0,.263,0,'#d6dbd9',28),
    cylinder(.59,.66,.25,0,.49,0,'#b7bfc0',24),
    cylinder(.11,.205,.48,0,.72,0,'#778a90'),
    cylinder(.074,.135,mast-.9,0,(mast+.9)/2,0,'#d3dbdd'),
    cylinder(.082,.082,.040,0,mast-.055,0,'#c2ccce'),
  ]);
  stand.name = 'Monumental flag mast';
  const geometry = new T.PlaneGeometry(width,height,32,9);
  const positions = geometry.getAttribute('position') as T.BufferAttribute;
  const uv = geometry.getAttribute('uv');
  positions.setUsage(T.DynamicDrawUsage);
  const rest = positions.array.slice();
  const cloth = new T.Mesh(geometry,new T.MeshStandardMaterial({
    map:tricolour(),side:T.DoubleSide,roughness:.98,emissive:'#21343d',emissiveIntensity:.18,
  }));
  cloth.position.set(width/2+.056,mast-height/2-.06,0);
  cloth.name = 'Indian national tricolour';
  group.add(stand,cloth);
  let previous = NaN;
  function update(timeSeconds: number) {
    if (!group.visible || timeSeconds === previous) return;
    previous = timeSeconds;
    for (let i=0;i<positions.count;i++) {
      const baseX=rest[i*3], baseY=rest[i*3+1];
      const u=uv.getX(i);
      const flow=11.5*u-2.55*timeSeconds+.68*baseY;
      const fold=.51*Math.sin(flow)*u + .17*Math.sin(flow*1.72+.8)*u*u;
      const lift=.12*Math.sin(flow-.75)*u-.27*u*u;
      positions.setXYZ(i,baseX-.135*u*u*(1+Math.cos(flow)),baseY+lift,fold);
    }
    positions.needsUpdate=true;
    geometry.computeVertexNormals();
  }
  geometry.computeBoundingBox();
  geometry.boundingBox?.expandByScalar(.8);
  geometry.boundingSphere=geometry.boundingBox?.getBoundingSphere(new T.Sphere()) ?? null;
  update(0);
  return {group,update};
}
