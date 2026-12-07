import * as T from 'three';
import { seededRandom } from './geo.mjs';
import { edgeFacing, walls } from './hitec-facade';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

export type Stairs = {direction:MapPoint;width:number;run?:number;along?:number};
type Court = {outline:Ring;rise:number;stairs:Stairs[]};

// Terrace outlines registered to the conservation plans and aerial stone edges.
// Rise is measured from the adjoining paved level, in 10 m map units.
export const sultanQuliCourt: Court = {
  outline:[[-756.97,114.54],[-752.42,114.72],[-752.53,117.70],[-757.14,117.47]],rise:.18,
  stairs:[{direction:[0,1],width:.81,run:.39,along:.36}],
};
export const tombCourts: Partial<Record<string,Court>> = {
  '933350842':{
    outline:[[-760.82,118.87],[-757.00,118.96],[-757.08,121.89],[-760.93,121.77]],rise:.11,
    stairs:[{direction:[0,1],width:.72,run:.27}],
  },
  '356420864':{
    outline:[[-751.42,125.89],[-747.58,126.13],[-747.80,129.74],[-751.64,129.45]],rise:.28,
    stairs:[{direction:[0,-1],width:.83,run:.46},{direction:[0,1],width:.83,run:.46}],
  },
  '933350843':{
    outline:[[-733.62,98.73],[-728.79,99.29],[-729.31,104.56],[-734.32,104.02]],rise:.092,
    stairs:[{direction:[0,1],width:1.04,run:.27},{direction:[1,0],width:.83,run:.23}],
  },
  '253509400':{
    outline:[[-724.13,90.68],[-719.66,91.02],[-719.84,95.06],[-724.48,94.71]],rise:.32,
    stairs:[{direction:[0,1],width:1.02,run:.56},{direction:[1,0],width:.86,run:.53}],
  },
  '253509403':{
    outline:[[-705.26,86.01],[-700.20,86.33],[-700.44,90.57],[-705.52,90.29]],rise:.14,
    stairs:[{direction:[0,1],width:.97,run:.31},{direction:[-1,0],width:.74,run:.28}],
  },
};

const massive = '#9c917e', stone = '#aa9e89', coping = '#bfb19a', slab = '#bdb099';

export function solidCourt(art: SiteArt, outline: Ring, top: number, terraces = true) {
  const bottom=Math.min(...outline.map(([x,z])=>art.floor(x,z)))-.40;
  if(top<=bottom) return;
  const floor=Math.max(bottom,top-.070);
  art.prism(outline,bottom,floor-bottom,massive,stone,[],'granite');
  art.prism(outline,floor,top-floor,coping,slab,[],'granite');
  if(!terraces) return;
  for(const face of walls(art,outline)) {
    face.ledge(.004,.996,top-.113,top-.091,.028,stone);
    face.ledge(.004,.996,top-.067,top-.025,.037,coping);
  }
}

export function terraceSteps(art: SiteArt, outline: Ring, top: number, stair: Stairs, approach?: number) {
  const face=edgeFacing(walls(art,outline),...stair.direction);
  const t=stair.along??.5;
  const [x,,z]=face.point(t,0,stair.run??.37);
  const foot=approach??art.floor(x,z)+.135;
  const rise=top-foot;
  if(rise<=.020) return;
  const count=Math.max(1,Math.ceil(rise/.032));
  const run=Math.max(stair.run??0,count*.032);
  const angle=Math.atan2(face.nx,face.nz);
  for(let i=0; i<count; i++) {
    const [u,,v]=face.point(t,0,run*(1-(i+.5)/count));
    const y=foot+rise*(i+1)/count;
    const bottom=Math.min(art.floor(u,v)-.40,foot-.05);
    art.box(u,v,stair.width,run/count+.013,y-bottom,bottom,stone,angle,'granite');
    art.box(u,v,stair.width+.022,run/count+.019,.017,y-.017,coping,angle,'granite');
  }
}

export function abdullahGarden(art: SiteArt, court: Court, top: number) {
  // The restored lawn above the old parking is a stepped court; the outer earth
  // bank is visible around the square stone platform in the registered aerial.
  const upper:Ring=[[-706.21,85.51],[-700.67,85.84],[-699.49,86.74],[-699.87,91.50],[-706.51,91.15]];
  const lower:Ring=[[-706.66,85.23],[-700.44,85.33],[-698.99,86.54],[-699.44,92.02],[-706.81,91.60]];
  solidCourt(art,lower,top-.34,false);
  solidCourt(art,upper,top-.21,false);
  art.prism(lower,top-.341,.007,'#9e9d76','#acaa7e',[upper],'ground');
  art.prism(upper,top-.211,.009,'#90996d','#a8a57a',[court.outline],'ground');
  terraceSteps(art,lower,top-.34,{direction:[0,1],width:1.04,run:.27});
  terraceSteps(art,upper,top-.21,{direction:[0,1],width:1.04,run:.28},top-.334);
  art.path([[-703.04,92.065],[-702.74,93.05],[-703.05,93.97]],.31,.134,slab);
}

// The 2022 and 2025 reports show these shoulders on either side of the Bagh
// Baoli–Rose Garden axis. Their outlines and the cut follow the aerial survey.
const cutAxis: Ring=[[-721.24,111.75],[-719.20,111.85],[-713.60,112.00],[-707.95,112.19],[-703.05,112.36],[-698.08,112.58],[-695.33,114.35],[-694.14,115.13]];
const shoulders=[
  {x:-712.78,z:109.78,width:6.29,depth:2.05,rise:.49},
  {x:-712.10,z:114.90,width:6.65,depth:2.38,rise:.65},
];

function shoulderHeight(x: number,z: number) {
  let height=0;
  for(const slope of shoulders) {
    const across=(z-slope.z-(x-slope.x)*.033)/slope.depth;
    const along=(x-slope.x)/slope.width;
    const distance=Math.hypot(along,across);
    if(distance<1) height=Math.max(height,slope.rise*T.MathUtils.smoothstep(1-distance,0,.62));
  }
  return height;
}

export function *buildDeccanRelief(art: SiteArt) {
  // Compact terrain surfaces stop at the original DEM, keeping the site's
  // surrounding buildings, monument levels, perimeter and gates registered.
  const random=seededRandom(19408);
  const green=new T.Color('#899867'),bank=new T.Color('#9b9d76'),rim=new T.Color('#849476'),tint=new T.Color();
  const positions:number[]=[],colors:number[]=[],indices:number[]=[],lift:number[]=[];
  const columns=53,rows=42,west=-720.2,east=-702.2,north=107.25,south=118.5;
  for(let row=0; row<=rows; row++) {
    const z=T.MathUtils.lerp(north,south,row/rows);
    for(let col=0; col<=columns; col++) {
      const x=T.MathUtils.lerp(west,east,col/columns);
      const height=shoulderHeight(x,z);
      const edge=T.MathUtils.smoothstep(Math.min(x-west,east-x,z-north,south-z),0,1.2);
      const distanceToCut=Math.abs(z-111.85-(x+719.20)*.032);
      const fill=Math.max(T.MathUtils.smoothstep(height,0,.18),1-T.MathUtils.smoothstep(distanceToCut,.27,1.37));
      lift.push(edge*(.447*fill+height));
      positions.push(x,art.floor(x,z)-.352+lift[lift.length-1],z);
      tint.copy(bank).lerp(green,T.MathUtils.smoothstep(height,.05,.33))
        .lerp(rim,1-T.MathUtils.smoothstep(lift[lift.length-1],.035,.30))
        .multiplyScalar(.986+.026*random()).toArray(colors,colors.length);
      if(!col||!row)continue;
      const d=row*(columns+1)+col,c=d-1,b=d-columns-1,a=b-1;
      if(Math.max(lift[a],lift[b],lift[c])>.017) indices.push(a,c,b);
      if(Math.max(lift[b],lift[c],lift[d])>.017) indices.push(b,c,d);
    }
    if(row%9===8) yield;
  }
  const mesh=new T.BufferGeometry();
  mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  art.coloredGeometry(mesh,'ground');
  yield;
  // The photographed path stays open down the cut. Keep its tread at ground
  // level and join the existing west/east walks at the two approaches.
  for(let i=1;i<cutAxis.length;i++) {
    const [x,z]=cutAxis[i-1],[u,v]=cutAxis[i];
    const dx=u-x,dz=v-z,length=Math.hypot(dx,dz),parts=Math.ceil(length/.43);
    const px=-dz/length*.24,pz=dx/length*.24;
    const point=(t:number,side:number):Point3=>{
      const a=x+t*dx+side*px,b=z+t*dz+side*pz;
      return [a,art.floor(a,b)+.125,b];
    };
    for(let j=0;j<parts;j++) {
      const t=j/parts,next=(j+1)/parts;
      art.surface([point(t,-1),point(t,1),point(next,1),point(next,-1)],j%3?'#c8bda2':'#c1b59b','ground');
    }
    yield;
  }
}
