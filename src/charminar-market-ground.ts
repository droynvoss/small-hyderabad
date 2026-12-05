import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import survey from './old-city-survey.json';
import type { Point3, Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Edge = [MapPoint, MapPoint];
type Station = {
  center:MapPoint;
  normal:MapPoint;
  width:[number,number];
  distance:number;
};
type Route = { points:Ring; market:boolean };

const paving = {
  market: ['#a8947f','#b29d86','#b5a18a','#a48c75','#af9b85'],
  spine: ['#b2aa9a','#b6af9f','#aca799','#b9b1a2','#b1a99b'],
  red: ['#a07e68','#ab866d','#a4836c','#b18c73'],
  kerb: ['#b8ab96','#b4a591','#b0a18f'],
};
const clothes=['#a65443','#658980','#596c81','#cead72','#a4768c','#ddd1b4'];
const joint='#928c7f';
const plazaHeight=.148;
const marketHeight=.137;

function footprintEdges():Edge[] {
  return [...survey.zones.slice(0,3).flat(),survey.farasha]
    .filter(({p})=>p.some(([x,z])=>x>72&&x<109&&z>462&&z<485))
    .flatMap(({p})=>p.slice(1).map((point,i):Edge=>[p[i] as MapPoint,point as MapPoint]));
}

function clearWidth([x,z]:MapPoint,[nx,nz]:MapPoint,max:number,edges:Edge[]) {
  let nearest=max+.04;
  for(const [[ax,az],[bx,bz]] of edges){
    if(Math.min(ax,bx)>x+nearest||Math.max(ax,bx)<x-nearest||
      Math.min(az,bz)>z+nearest||Math.max(az,bz)<z-nearest)continue;
    const dx=bx-ax,dz=bz-az,det=nx*dz-nz*dx;
    if(Math.abs(det)<.00001)continue;
    const crossDistance=((ax-x)*dz-(az-z)*dx)/det;
    const along=((ax-x)*nz-(az-z)*nx)/det;
    if(crossDistance>0&&crossDistance<nearest&&along>=0&&along<=1)nearest=crossDistance;
  }
  return Math.max(.11,nearest-.04);
}

function routeStations({points,market}:Route,edges:Edge[]):Station[] {
  const sampled:MapPoint[]=[points[0]];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[endX,endZ]=points[i];
    const parts=Math.max(1,Math.ceil(Math.hypot(endX-x,endZ-z)/(market?.69:.71)));
    for(let step=1;step<=parts;step++) {
      const t=step/parts;
      sampled.push([x+(endX-x)*t,z+(endZ-z)*t]);
    }
  }
  let distance=0;
  return sampled.map((center,i)=>{
    const before=sampled[Math.max(0,i-1)],after=sampled[Math.min(i+1,sampled.length-1)];
    const dx=after[0]-before[0],dz=after[1]-before[1],length=Math.hypot(dx,dz);
    const normal:MapPoint=[-dz/length,dx/length];
    distance+=Math.hypot(center[0]-before[0],center[1]-before[1]);
    const cap=market?.54:Math.abs(center[1]-473.45)<.70?.46:.62;
    return {center,normal,distance,width:[
      clearWidth(center,[-normal[0],-normal[1]],cap,edges),
      clearWidth(center,normal,cap,edges),
    ]};
  });
}

function at(station:Station,lateral:number):MapPoint {
  return [
    station.center[0]+station.normal[0]*lateral,
    station.center[1]+station.normal[1]*lateral,
  ];
}

function pavingMesh(art:SiteArt) {
  const positions:number[]=[],colors:number[]=[];
  const palette=new Map<string,number[]>();
  const vertex=([x,z]:MapPoint,offset:number):Point3=>[x,art.floor(x,z)+offset,z];
  return {
    quad(a:MapPoint,b:MapPoint,c:MapPoint,d:MapPoint,offset:number,swatch:string){
      const tint=palette.get(swatch)??new Color(swatch).toArray();
      palette.set(swatch,tint);
      const [av,bv,cv,dv]=[a,b,c,d].map(p=>vertex(p,offset));
      const faceUp=(b[1]-a[1])*(c[0]-a[0])>(b[0]-a[0])*(c[1]-a[1]);
      if(faceUp)positions.push(...av,...bv,...cv,...av,...cv,...dv);
      else positions.push(...av,...dv,...cv,...av,...cv,...bv);
      for(let i=0;i<6;i++)colors.push(...tint);
    },
    finish(){
      const geometry=new BufferGeometry();
      geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
      geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
      geometry.computeVertexNormals();
      art.coloredGeometry(geometry,'ground');
    },
  };
}

function person(art:SiteArt,[x,z]:MapPoint,offset:number,seed:number,angle:number) {
  const y=art.floor(x,z)+offset;
  const dx=Math.cos(angle)*.021,dz=-Math.sin(angle)*.021;
  art.box(x-dx,z-dz,.023,.028,.063,y,'#514b48',angle);
  art.box(x+dx,z+dz,.023,.028,.058,y,'#514b48',angle);
  art.box(x,z,.074,.043,.083,y+.053,clothes[seed%clothes.length],angle);
  art.rock(x,z,.027,.038,y+.141,seed%2?'#a57c61':'#846450');
}

function handcart(art:SiteArt,[x,z]:MapPoint,offset:number,seed:number,angle:number) {
  const y=art.floor(x,z)+offset,dx=Math.cos(angle),dz=-Math.sin(angle);
  art.box(x,z,.085,.17,.063,y+.023,'#67594a',angle);
  art.box(x,z,.108,.185,.021,y+.088,clothes[seed%clothes.length],angle);
  for(let i=-1;i<=1;i++)art.box(x-dz*i*.043,z+dx*i*.043,.066,.028,.015,y+.109,
    clothes[(seed+i+3)%clothes.length],angle);
  for(const side of [-1,1])art.rock(x+dx*.049*side,z+dz*.049*side,.028,.049,y,'#4e4b42');
}

function lamp(art:SiteArt,[x,z]:MapPoint,offset:number) {
  const y=art.floor(x,z)+offset;
  art.cylinder(x,z,.016,.39,y,'#5f635b',6,.012);
  art.box(x,z,.053,.049,.027,y+.377,'#f8d598',0,'lamp');
  art.box(x,z,.063,.059,.014,y+.404,'#5f635b');
  art.glow(x,z,y+.393,1.7,4.5);
}

function* layRoute(art:SiteArt,route:Route,edges:Edge[]) {
  const stations=routeStations(route,edges);
  const slabs=pavingMesh(art),offset=route.market?marketHeight:.139;
  const center=route.market?paving.market:paving.spine;
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i],tint=(i*7+Math.floor(i/3))%center.length;
    for(const side of [-1,1] as const){
      const sideIndex=side===-1?0:1,wa=a.width[sideIndex],wb=b.width[sideIndex];
      const split=(i+side)%3===0?.32:.42,end=route.market?.71:.82;
      const strip=(left:number,right:number,color:string)=>slabs.quad(
        at(a,wa*(side===1?left:-right)),at(b,wb*(side===1?left:-right)),
        at(b,wb*(side===1?right:-left)),at(a,wa*(side===1?right:-left)),offset,color,
      );
      strip(0,split,center[(tint+side+center.length)%center.length]);
      strip(split,end,center[(tint+side+1+center.length)%center.length]);
      strip(end,1,route.market?paving.red[i%paving.red.length]:paving.kerb[i%paving.kerb.length]);
      if(i%3===0&&Math.min(wa,wb)>.23){
        const lo=at(b,side*wb*.11),hi=at(b,side*wb*.97);
        const [x,z]=a.center,[bx,bz]=b.center,len=Math.hypot(x-bx,z-bz);
        if(len>.03){
          const dx=(x-bx)/len*.014,dz=(z-bz)/len*.014;
          slabs.quad(lo,[lo[0]+dx,lo[1]+dz],[hi[0]+dx,hi[1]+dz],hi,offset+.004,joint);
        }
      }
      if(i%10===3+side&&i<stations.length-3&&b.distance>1.7&&Math.abs(b.center[1]-473.45)>.9&&wb>.36){
        const angle=Math.atan2(-b.normal[1],b.normal[0]);
        person(art,at(b,side*wb*.78),offset,i,angle);
        if(route.market&&i%20===3+side&&wb>.45)
          handcart(art,at(a,side*wa*.84),offset,i,angle);
        if(!route.market&&i%20===3+side&&wb>.50)lamp(art,at(b,side*wb*.98),offset);
      }
    }
    if(i%14===0)yield;
  }
  slabs.finish();
}

export function* buildCharminarMarketGround(art:SiteArt,paths:{circle:Ring;bazaar:Ring;kamanRoad:Ring}) {
  art.grade(paths.circle,plazaHeight,'#b8b0a1');
  for(const scale of [.83,.91]){
    const rim=paths.circle.map(([x,z]):MapPoint=>[102.42+(x-102.42)*scale,483.03+(z-483.03)*scale]);
    art.path(rim,.043,plazaHeight+.008,scale>.9?'#9e9789':'#c4bbab');
  }
  for(const p of [[100.05,481.27],[101.32,480.24],[104.08,480.48],[104.91,481.24],
    [100.10,484.29],[101.45,485.44],[103.65,485.49],[104.90,484.37]] as MapPoint[]){
    const y=art.floor(...p)+plazaHeight;
    art.cylinder(...p,.041,.091,y,'#6d6b5c',6,.029);
    art.cylinder(...p,.030,.016,y+.091,'#a59a81',6,.029);
  }
  lamp(art,[100.61,484.98],plazaHeight);
  lamp(art,[105.12,484.51],plazaHeight);
  person(art,[100.19,483.48],plazaHeight,2,1.3);
  person(art,[101.49,484.91],plazaHeight,1,.3);
  person(art,[104.35,482.01],plazaHeight,0,-1.4);
  person(art,[104.68,482.16],plazaHeight,4,1.4);
  yield;
  const edges=footprintEdges();
  const west:Ring=[...paths.bazaar,[99.56,482.42]];
  yield* layRoute(art,{points:west,market:true},edges);
  const north:Ring=[[102.68,479.74],[103.02,478.13],...paths.kamanRoad.slice(0,4),[106.18,463.55]];
  yield* layRoute(art,{points:north,market:false},edges);
}
