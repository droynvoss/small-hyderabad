import { Color, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { pavementWidth, smoothRoad } from './road-layout.mjs';
import { shelterOverlaps } from './street-margins.mjs';
import type { RoadClearance } from './road-clearance';
import type { Building, Road } from './region';

// Centre and half-extents in map coordinates, ground-floor shop mix, limewash and roof tones.
// Signage evokes the trade of the street, without assigning names to unsurveyed businesses.
const districts=[
  ['abids',160,193,112,84,92,0xe7ceab,0xa9987b],
  ['dilsukh',635,409,145,72,85,0xe6c0a1,0xac9589],
  ['ameerpet',-186,-364,84,89,87,0xcbd4d3,0x949ba1],
  ['jubilee',-582,-292,151,128,31,0xeaded0,0xa97c64],
  ['kphb',-719,-974,180,126,66,0xe8d8bf,0xb0b6b3],
  ['begum',59,345,66,60,94,0xc9a477,0x937d69],
  ['banjara',-294,-155,139,107,42,0xe0cfc5,0xb59787],
  ['old',111,508,154,117,83,0xe7c191,0xaf906d],
] as const;
type District=typeof districts[number];
const paints=districts.map(d=>[new Color(d[6]),new Color(d[7])]);

export function neighbourhoodAt(x:number,z:number){
  if(x<-899||x>780||z<-1100||z>625)return -1;
  // Keep the hand-authored streets around Charminar.
  if(z>414&&z<467&&x>58&&x<147)return -1;
  for(let i=0;i<districts.length;i++){
    const d=districts[i],dx=x-d[1],dz=z-d[2];
    if(Math.abs(dx)<d[3]&&Math.abs(dz)<d[4]&&(dx/d[3])**2+(dz/d[4])**2<1)return i;
  }
  return -1;
}

// Reuse the tile's corrected roads. No city-wide scan or work in the render loop.
type Segment={x:number;z:number;dx:number;dz:number;len:number;r:number};
const roadCells=new WeakMap<Road[],Map<number,Segment[]>>();
const cell=(x:number)=>Math.floor(x/8);
const key=(i:number,j:number)=>i*65536+j;
const range=3.6;

function index(roads:Road[]){
  const cells=new Map<number,Segment[]>();
  for(const road of roads){
    if(road.y||!['trunk','primary','secondary','tertiary'].includes(road.k))continue;
    const r=pavementWidth(road)*.5,path=smoothRoad(road.p,r*2);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z);
      if(len<.001)continue;
      const edge={x,z,dx:(u-x)/len,dz:(v-z)/len,len,r};
      for(let a=cell(Math.min(x,u)-range);a<=cell(Math.max(x,u)+range);a++){
        for(let b=cell(Math.min(z,v)-range);b<=cell(Math.max(z,v)+range);b++){
          const k=key(a,b),list=cells.get(k);
          if(list)list.push(edge);else cells.set(k,[edge]);
        }
      }
    }
  }
  roadCells.set(roads,cells);
  return cells;
}

type Style={id:District[0];roadX:number;roadZ:number;face:number[];profile:number;awning:boolean};
// Loaded only when a tile actually contains decorated walls. The material
// stays valid while the plate is in flight or if a slow connection fails.
export const streetPlate={value:null as Texture|null};
export const streetPlateReady={value:0};
function requestPlate(){
  if(streetPlate.value||typeof document==='undefined')return;
  const url=new URL('./street-fronts.webp',import.meta.url).href;
  streetPlate.value=new TextureLoader().load(url,()=>{streetPlateReady.value=1;});
  streetPlate.value.colorSpace=SRGBColorSpace;
}

const homes=/^(apartments|residential|house|detached|bungalow)$/;
const trades=/^(retail|commercial|shop|supermarket|mall|office|warehouse)$/;

export function neighbourhoodStyle(building:Building,x:number,z:number,height:number,seed:number,
    wall:Color,roof:Color,roads?:Road[]):Style|undefined {
  const district=neighbourhoodAt(x,z);
  if(district<0||height<.31||building.holes?.length)return;
  const kind=building.k??'yes',residential=homes.test(kind),commercial=trades.test(kind);
  if(!residential&&!commercial&&kind!=='yes'&&kind!=='building')return;
  const [id,cx,cz,rx,rz,retail]=districts[district];
  const weight=Math.min(1,4*(1-((x-cx)/rx)**2-((z-cz)/rz)**2));
  if(!building.facadeColor&&!building.facadeMaterial)wall.lerp(paints[district][0],weight*(.32+(seed%5)*.068));
  if(!building.roofColor&&!building.roofMaterial)roof.lerp(paints[district][1],weight*(.24+(seed%4)*.072));
  if(!roads?.length||seed%101>=100*weight)return;
  const edges=(roadCells.get(roads)??index(roads)).get(key(cell(x),cell(z)));
  const villa=id==='banjara'||id==='jubilee';
  const localHome=!commercial&&(villa||id==='kphb'||id==='old')&&height<3.5;
  if(!edges&&!localHome)return;
  let distance=range*range,roadX=x,roadZ=z,r=0;
  if(edges)for(const edge of edges){
    const along=Math.min(edge.len,Math.max(0,(x-edge.x)*edge.dx+(z-edge.z)*edge.dz));
    const u=edge.x+along*edge.dx,v=edge.z+along*edge.dz,d=(u-x)**2+(v-z)**2;
    if(d<distance){distance=d;roadX=u;roadZ=v;r=edge.r;}
  }
  const shop=r>0&&!residential&&(commercial||seed%100<retail);
  if(!shop&&!localHome)return;
  const ring=building.p;
  let face:number[]|undefined,end:number[]|undefined,score=0,margin=0;
  // Footprints have clockwise winding in x/z. Reject side walls, backs and
  // interior recesses. One continuous street elevation per building at most.
  for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1];
    const len2=dx*dx+dz*dz;
    if(len2<.52||len2>100)continue;
    const across=(a[0]-x)*-dz+(a[1]-z)*dx;
    if(across<=0)continue;
    if(!r){
      if(len2>score){score=len2;face=a;}
      continue;
    }
    const toward=(roadX-x)*-dz+(roadZ-z)*dx;
    if(toward<=across||toward*toward<.54*distance*len2)continue;
    const gap=(toward-across)/Math.sqrt(len2)-r;
    if(gap>1.55||gap<-.04||toward<=score)continue;
    score=toward;face=a;end=b;margin=gap;
  }
  if(!face)return;
  requestPlate();
  const home=id==='old'?4:id==='kphb'||height>1.55?3:id==='banjara'?2:seed%2;
  const profile=shop?10+district*3+(seed%3):5+home;
  let awning=false;
  if(shop&&end&&edges&&margin>.34&&seed%5<3){
    // A second carriageway, bend or intersection can be closer to one end
    // of the frontage than the centre-line projection used to select it.
    const dx=end[0]-face[0],dz=end[1]-face[1],len=Math.hypot(dx,dz);
    const shade={x:(face[0]+end[0])*.5,z:(face[1]+end[1])*.5,dx:dx/len,dz:dz/len};
    awning=len<4.8&&!edges.some(edge=>shelterOverlaps(shade,edge,len*.43,.1));
  }
  return {id,roadX,roadZ,face,profile,awning};
}

export function streetFace(style:Style,a:number[],_b:number[],profile:number){
  return style.face===a?style.profile:profile;
}

const canvas=[0xb24d3c,0xe8bf70,0x347572,0x475887,0x887150].map(c=>new Color(c));

/** A shallow folded shade in the existing wall batch. Match the slope of
 * the ground-floor sign and leave both corners free of the return walls. */
export function appendAwning(style:Style,profile:number,a:number[],b:number[],y1:number,y2:number,
  top:number,floors:number,positions:number[],colors:number[],facades:number[],clearance?:RoadClearance){
  if(!clearance||!style.awning||profile<10||Math.abs(y1-y2)>.11)return;
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  if(length>4.8||length<.78||(top-Math.max(y1,y2))/floors<.35)return;
  const nx=-dz/length,nz=dx/length;
  const l=a[0]+dx*.08,m=a[1]+dz*.08,u=b[0]-dx*.08,v=b[1]-dz*.08;
  const left=y1+(top-y1)*.72/floors,right=y2+(top-y2)*.72/floors;
  const shade=canvas[Math.floor(profile)%canvas.length];
  const x=nx*.095,z=nz*.095;
  // The host wall itself is .095 units away. Overlapping probes along
  // the outer seam also catch narrow adjoining walls and acute corners.
  const steps=Math.ceil(length*.84/.08);
  for(let i=0;i<=steps;i++){
    const t=i/steps;
    if(clearance.nearbyDistance(l+x+(u-l)*t,m+z+(v-m)*t,-Infinity,.092)<.092)return;
  }
  positions.push(l,left,m,l+x,left-.035,m+z,u+x,right-.035,v+z,
    l,left,m,u+x,right-.035,v+z,u,right,v);
  for(let i=0;i<6;i++){colors.push(shade.r,shade.g,shade.b);facades.push(0,0,0,0);}
}
