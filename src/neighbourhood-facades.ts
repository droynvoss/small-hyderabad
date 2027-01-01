import { quarterBounds } from './illustrated-quarter.ts';
import { Color, SRGBColorSpace, TextureLoader, type Texture } from 'three';
import { pavementWidth, smoothRoad } from './road-layout.mjs';
import { shelterOverlaps } from './street-margins.mjs';
import type { RoadClearance } from './road-clearance';
import type { Building, Road } from './region';
import type { Facade } from './building-art';

// Centre and half-extents in map coordinates, ground-floor shop mix, limewash and roof tones.
// Signage evokes the trade of the street, without assigning names to unsurveyed businesses.
const districts=[
  ['abids',...quarterBounds.abids,92,0xe7ceab,0xa9987b],
  ['dilsukh',635,409,145,72,85,0xe6c0a1,0xac9589],
  ['ameerpet',-186,-364,84,89,87,0xcbd4d3,0x949ba1],
  ['jubilee',...quarterBounds.jubilee,31,0xeaded0,0xa97c64],
  ['kphb',-719,-974,180,126,66,0xe8d8bf,0xb0b6b3],
  ['begum',59,345,66,60,94,0xc9a477,0x937d69],
  ['banjara',-294,-155,139,107,42,0xe0cfc5,0xb59787],
  ['old',111,508,154,117,83,0xe7c191,0xaf906d],
  ['sainikpuri',...quarterBounds.sainikpuri,64,0xe1dcc4,0xbab096],
  // The optional final column picks an existing family of illustrated bays.
  // Small areas take precedence over the wider washes that follow them.
  ['chikkadpally',321,42,52,45,67,0xf0cc98,0xb99375,4],
  ['himayatnagar',268,43,75,63,61,0xeac9b1,0xb6a998,4],
  ['rtc',337,-24,70,57,88,0xe5aa8e,0xa88476,1],
  ['musheerabad',373,-148,69,107,70,0xe9c198,0xab9586,5],
  ['secunderabad',...quarterBounds.secunderabad,84,0xf1d6af,0xac8976,0],
  ['begumpet',36,-421,111,54,53,0xcadbd8,0x8f9eaa,2],
  ['tarnaka',...quarterBounds.tarnaka,50,0xe4d6b7,0xbba38e,8],
  ['habsiguda',808,-164,91,69,57,0xd4ded3,0x94aca8,4],
  ['uppal',996,65,80,135,64,0xe5bd97,0xb49082,4],
  ['malakpet',371,337,135,76,78,0xe3b68e,0xa88273,5],
  ['kothapet',828,473,77,81,71,0xf0d1ac,0xb09888,1],
  ['lbnagar',881,610,92,88,75,0xedc5a1,0xa99791,4],
  ['moosapet',-423,-761,84,134,66,0xe8c6ab,0x999b9b,4],
  ['erragadda',-327,-545,72,112,70,0xe2c8af,0x9c9689,2],
  ['miyapur',-961,-1016,103,81,57,0xdbd8ca,0xa9afb8,4],
  ['yusufguda',-388,-335,101,60,59,0xe9c6a6,0xb8977d,4],
  ['madhapur',-756,-403,130,83,47,0xcad9d7,0x93a6af,3],
  ['hitec',-890,-467,99,76,32,0xd9ded8,0x8899a7,3],
  ['ranigunj',...quarterBounds.ranigunj,86,0xf2c6a1,0xb4836d,0],
  ['sanjeevaiah',...quarterBounds.sanjeevaiah,34,0xf1e3c1,0xbca38c,8],
  ['somajiguda',...quarterBounds.somajiguda,46,0xe4e4cf,0x9daab0,2],
  ['saifabad',...quarterBounds.saifabad,50,0xf4e4c4,0xad9584,3],
  ['kavadiguda',...quarterBounds.kavadiguda,45,0xf1cfa8,0xb39078,4],
  ['khairatabad',-50,-72,62,119,60,0xe6cfb4,0xada093,0],
] as const;
type District=typeof districts[number];
const paints=districts.map(d=>[new Color(d[6]),new Color(d[7])]);

export function neighbourhoodAt(x:number,z:number){
  if(x<-1064||x>1076||z<-1100||z>698)return -1;
  // Keep the hand-authored streets around Charminar.
  if(z>414&&z<467&&x>58&&x<147)return -1;
  for(let i=0;i<districts.length;i++){
    const d=districts[i],dx=x-d[1],dz=z-d[2];
    if(Math.abs(dx)<d[3]&&Math.abs(dz)<d[4]&&(dx/d[3])**2+(dz/d[4])**2<1)return i;
  }
  return -1;
}

export function neighbourhoodNameAt(x:number,z:number){
  const district=neighbourhoodAt(x,z);
  return district<0?undefined:districts[district][0];
}

// Reuse the tile's corrected roads. No city-wide scan or work in the render loop.
type Segment={x:number;z:number;dx:number;dz:number;len:number;r:number;lane:boolean};
const roadCells=new WeakMap<Road[],Map<number,Segment[]>>();
const cell=(x:number)=>Math.floor(x/8);
const key=(i:number,j:number)=>i*65536+j;
const range=4.35;

// Only the garden districts use side lanes to orient residential entries.
// Leave those roads out of the arterial retail mix everywhere.
export function residentialLane(id:string|undefined){
  return id==='ranigunj'||id==='sanjeevaiah'||id==='somajiguda'||id==='saifabad'||id==='kavadiguda'||
    id==='secunderabad'||id==='sainikpuri'||id==='jubilee'||id==='himayatnagar'||
    id==='tarnaka'||id==='habsiguda'||id==='chikkadpally'||id==='yusufguda'||id==='begumpet';
}
const gardenAreas=districts.filter(([id])=>residentialLane(id));
export function illustratedBlock(x:number,z:number){
  const id=neighbourhoodNameAt(x,z);
  return residentialLane(id)||id==='abids';
}
function gardenDistrict([x,z]:number[]){
  for(const d of gardenAreas){
    if(Math.abs(x-d[1])<d[3]+range&&Math.abs(z-d[2])<d[4]+range)return true;
  }
  return false;
}
// The through-traffic graph omits quiet lanes. Keep these only in the
// residential frontage lookup, away from the vehicle and road-trimming graph.
export function frontageRoads(edges:Road[],roads:Road[],west:number,north:number,size:number){
  if(!gardenAreas.some(([,x,z,w,h])=>west<x+w+range&&west+size>x-w-range&&north<z+h+range&&north+size>z-h-range))return edges;
  const lanes=roads.filter(r=>(r.k==='residential'||r.k==='unclassified')&&!r.y&&r.p.some(p=>
    p[0]>=west-range&&p[0]<=west+size+range&&p[1]>=north-range&&p[1]<=north+size+range&&gardenDistrict(p)));
  return lanes.length?[...edges,...lanes]:edges;
}

function index(roads:Road[]){
  const cells=new Map<number,Segment[]>();
  for(const road of roads){
    if(road.y)continue;
    const lane=road.k==='residential'||road.k==='unclassified';
    if(!lane&&!['trunk','primary','secondary','tertiary'].includes(road.k))continue;
    if(lane&&!road.p.some(gardenDistrict))continue;
    const r=pavementWidth(road)*.5,path=smoothRoad(road.p,r*2);
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i],len=Math.hypot(u-x,v-z);
      if(len<.001)continue;
      const edge={x,z,dx:(u-x)/len,dz:(v-z)/len,len,r,lane};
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

type Style={id:District[0]|'street';roadX:number;roadZ:number;face:number[];profile:number;awning:boolean};
// Loaded only when a tile actually contains decorated walls. The material
// stays valid while the plate is in flight or if a slow connection fails.
export const streetPlate={value:null as Texture|null};
export const streetPlateReady={value:0};
function requestPlate(){
  if(streetPlate.value||typeof document==='undefined')return;
  const url=new URL('./street-fronts.webp',import.meta.url).href;
  streetPlate.value=new TextureLoader().load(url,()=>{streetPlateReady.value=1;});
  streetPlate.value.colorSpace=SRGBColorSpace;
  streetPlate.value.anisotropy=2;
}

const homes=/^(apartments|residential|house|detached|bungalow)$/;
const trades=/^(retail|commercial|shop|supermarket|mall)$/;
const plaster=[0xe7c795,0xc9dcd1,0xeddfbe,0xcedce2,0xe1b9ab,0xd4cfb5].map(c=>new Color(c));
// Pair washed plaster and muted roof colours across a short run of houses.
const lanePaint=[0xe4a789,0x93c3b7,0xc1cde4,0xf0e3d0,0xefce98,0xa7bfca,0xe8c2bf,0xf2efda].map(c=>new Color(c));
// A family of painted elevations for ordinary blocks. The profile occupies
// the unused range above the street atlas. Named shopfronts keep their slots.
const finishes=[
  {code:40,wall:[0xf0c282,0xe49b71,0xffe4af,0xd9a991],roof:[0xcd996d,0xeac998]}, // Deccan lime
  {code:41,wall:[0xffddaa,0xa7d7c3,0xf6b293,0xf6e8c6],roof:[0xbe8464,0xe8caa4]}, // cantonment
  {code:42,wall:[0xffebca,0xe9ac87,0xe0d5bf,0x9ec9bd],roof:[0xdbab86,0xf6d6ab]}, // hill villas
  {code:43,wall:[0xb8d7df,0x90bbcd,0xe1e9db,0x96bcca],roof:[0x9eafb9,0xc5d2d3]}, // glass
  {code:44,wall:[0xffd692,0xffb99c,0xa5d9cd,0xc0cdea],roof:[0xebc295,0xdadbc3]}, // terraces
].map(f=>({code:f.code,wall:f.wall.map(c=>new Color(c)),roof:f.roof.map(c=>new Color(c))}));

function localFinish(x:number,z:number,f:Facade,seed:number,wall:Color,roof:Color,canPaintRoof:boolean){
  // An irregular fringe makes the changes gradual through adjoining blocks.
  const fringe=(seed%23-11)*.017;
  const within=(a:number,b:number,w:number,d:number)=>((x-a)/w)**2+((z-b)/d)**2<1+fringe;
  const family=f.finish===7?3:
    f.floors<=4&&within(115,543,261,219)?0:
    f.floors<=5&&within(343,-399,212,152)?1:
    f.floors<=5&&within(-472,-225,268,156)?2:4;
  const finish=finishes[family];
  f.elevation=finish.code;
  // Give the street a related base paint with the occasional accent house.
  const row=(Math.floor(x/7)*13+Math.floor(z/8)*7)>>>0;
  wall.lerp(finish.wall[(row+(seed%3===0?1:0))%4],family===4?.31:.49);
  if(canPaintRoof)roof.lerp(finish.roof[(row+seed)%2],family===4?.22:.38);
  if(family===0||family===1)f.bayWidth=.37+.022*(seed%3);
}

const millRoof=[0x6d96b2,0xb5b9b6,0x809599,0xc98d72].map(c=>new Color(c));

// An appearance hint only. Never change the footprint, mapped use or number of
// floors. Finish codes 5–7 use the remaining slots in the existing wall attribute.
function dressBlock(b:Building,x:number,z:number,h:number,seed:number,wall:Color,roof:Color,f:Facade){
  const kind=b.k??'yes',unknown=kind==='yes'||kind==='building';
  if(b.facadeColor||b.facadeMaterial||(!unknown&&!homes.test(kind)&&kind!=='office'&&f.profile!==4))return;
  const west=x< -690&&x> -1510&&z> -610&&z< -35; // Madhapur through Gachibowli
  const works=x> -560&&x< -146&&z> -1260&&z< -520; // Jeedimetla / Balanagar
  const gardens=x>670&&x<1220&&z> -1130&&z< -585; // Sainikpuri through ECIL
  let area=0;
  if(unknown&&((works&&h<=1.4)||(west&&h>=1.8))){
    // Centred signed area avoids treating long, narrow outbuildings as factories.
    const ring=b.p;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const a=ring[j],c=ring[i];
      area+=(a[0]-x)*(c[1]-z)-(a[1]-z)*(c[0]-x);
    }
    area=Math.abs(area)*.5;
  }
  // Small shifts shared by a block keep neighbouring terraces related.
  // Taper the tints across districts, leaving mapped finishes untouched.
  if(gardens||works||west){
    const block=(Math.floor(x/11)*7+Math.floor(z/11)*13)&3;
    const edge=gardens?Math.min(x-670,1220-x,z+1130,-585-z):
      works?Math.min(x+560,-146-x,z+1260,-520-z):Math.min(x+1510,-690-x,z+610,-35-z);
    const weight=Math.min(1,edge/63);
    const tint=gardens?plaster[block]:millRoof[west?block%3:block];
    wall.lerp(tint,weight*(gardens?.32:west?.25:.16));
    if(!b.roofColor&&!b.roofMaterial)roof.lerp(tint,weight*(gardens?.14:.24));
  }
  if(f.profile===4||(works&&area>7.5&&h<=1.4&&!b.levels)){
    f.profile=4;
    f.bayWidth=.56;
    if(!b.roofColor&&!b.roofMaterial)roof.lerp(millRoof[seed%4],.7);
    return;
  }
  if(kind==='office'||(west&&area>11&&h>=1.8&&seed%5<3)){
    f.profile=2;
    f.bayWidth=.35;
    f.finish=7;
  }else{
    const apartment=kind==='apartments'||(f.floors>=4&&kind!=='bungalow'&&kind!=='detached');
    f.bayWidth=apartment?.34:.29+(seed%4)*.021;
    f.finish=apartment?6:5;
    const block=(Math.floor(x/6)*31+Math.floor(z/6)*17)>>>0;
    const row=lanePaint[(block+(seed%5===0?3:0))%lanePaint.length];
    wall.lerp(plaster[seed%6],gardens?.43:apartment?.21:.30).lerp(row,apartment?.19:.32);
    if(!b.roofMaterial&&!b.roofColor)roof.lerp(row,.14);
  }
  localFinish(x,z,f,seed,wall,roof,!b.roofMaterial&&!b.roofColor);
  f.materialKey=f.floors*8+f.finish+(f.materialKey%1);
}

export function neighbourhoodStyle(building:Building,x:number,z:number,height:number,seed:number,
    wall:Color,roof:Color,roads?:Road[],facade?:Facade):Style|undefined {
  if(height<.31||building.holes?.length||z>414&&z<467&&x>58&&x<147)return;
  if(facade)dressBlock(building,x,z,height,seed,wall,roof,facade);
  if(facade?.profile===4||facade?.finish===7)return;
  const district=neighbourhoodAt(x,z);
  const kind=building.k??'yes',residential=homes.test(kind),commercial=trades.test(kind);
  if(!residential&&!commercial&&kind!=='yes'&&kind!=='building')return;
  const id=district<0?'street':districts[district][0];
  let retail=46;
  if(district>=0){
    const [,cx,cz,rx,rz,mix]=districts[district];
    retail=mix;
    const weight=Math.min(1,4*(1-((x-cx)/rx)**2-((z-cz)/rz)**2));
    const tint=id==='old'?weight*.13:weight;
    if(!building.facadeColor&&!building.facadeMaterial)wall.lerp(paints[district][0],tint*(.32+(seed%5)*.068));
    if(!building.roofColor&&!building.roofMaterial)roof.lerp(paints[district][1],tint*(.24+(seed%4)*.072));
    if(seed%101>=100*weight)return;
  }else if(!facade||residential||building.facadeColor||building.facadeMaterial||
      (!commercial&&(seed%100>=retail||height>2.1)))return;
  // Preserve the surveyed elevation. A replacement atlas would hide it.
  if(!roads?.length||building.facadeColor||building.facadeMaterial)return;
  const edges=(roadCells.get(roads)??index(roads)).get(key(cell(x),cell(z)));
  const garden=residentialLane(id);
  const villa=id==='banjara'||garden;
  const localHome=!commercial&&(villa||id==='kphb'||id==='old')&&height<3.5;
  if(!edges&&!localHome)return;
  const deepLot=garden&&localHome&&id in quarterBounds;
  let distance=deepLot?range*range:3.6*3.6,roadX=x,roadZ=z,r=0,lane=false;
  if(edges)for(const edge of edges){
    if(edge.lane&&(!garden||!localHome))continue;
    const along=Math.min(edge.len,Math.max(0,(x-edge.x)*edge.dx+(z-edge.z)*edge.dz));
    const u=edge.x+along*edge.dx,v=edge.z+along*edge.dz,d=(u-x)**2+(v-z)**2;
    if(d<distance){distance=d;roadX=u;roadZ=v;r=edge.r;lane=edge.lane;}
  }
  const shop=r>0&&!lane&&!residential&&(commercial||seed%100<retail);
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
    if(gap>(deepLot?2.1:1.55)||gap<-.04||toward<=score)continue;
    score=toward;face=a;end=b;margin=gap;
  }
  if(!face)return;
  // Unsurveyed corridors use anonymous glazed/shuttered bays. No projecting
  // geometry, business names, extra textures or per-shop draw calls.
  if(district<0)return {id,roadX,roadZ,face,profile:3,awning:false};
  requestPlate();
  const home=id==='old'?4:id==='kphb'||id==='himayatnagar'||height>1.65?3:
    id==='banjara'||id==='jubilee'||id==='somajiguda'||id==='sanjeevaiah'?2:seed%2;
  const trade=districts[district][8]??district;
  const profile=shop?10+trade*3+(seed%3):5+home;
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

const linen=new Color('#f9e0b0');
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
  // Some traders use two-tone canvas with a narrow hanging valance.
  // Bake the colours into the wall batch to avoid texture switches.
  if(profile%3===0){
    const panels=length<1.8?5:9;
    const stitch=(i:number,edge:number,c:Color)=>{
      const t=i/panels,h=left+(right-left)*t;
      const tone=edge===0?.74:edge===1?1.12:.62;
      positions.push(l+(u-l)*t+(edge?x:0),h-(edge===0?0:edge===1?.035:.067),m+(v-m)*t+(edge?z:0));
      colors.push(c.r*tone,c.g*tone,c.b*tone);
      facades.push(0,0,0,0);
    };
    for(let i=0;i<panels;i++){
      const c=i%2?linen:shade;
      for(let j=0;j<2;j++){
        stitch(i,j,c);stitch(i,j+1,c);stitch(i+1,j+1,c);
        stitch(i,j,c);stitch(i+1,j+1,c);stitch(i+1,j,c);
      }
    }
    return;
  }
  positions.push(l,left,m,l+x,left-.035,m+z,u+x,right-.035,v+z,
    l,left,m,u+x,right-.035,v+z,u,right,v);
  // Darken the seam under the lintel while leaving a sun-bleached hem.
  for(let i=0;i<6;i++){
    const tone=i===0||i===3||i===5?.71:1.17;
    colors.push(shade.r*tone,shade.g*tone,shade.b*tone);
    facades.push(0,0,0,0);
  }
}
