import { yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import { corridorBoundary, corridorWalks } from './nampally-layout';
import { createPedestrians } from './site-pedestrians';
import type { SiteCoverage } from './site-detail-fade';
import type { CitySite } from './city-site-places';
import type { NampallyKey } from './nampally-places';
import surveyed from './nampally-frontages.json';

type CorridorPart=keyof typeof corridorWalks;
const tone=['#d1bb9e','#c6b5a6','#a8aca0','#c7ab98','#c4baab','#c9c1ad'];
const canopy=['#9b6659','#657f7d','#a9865b','#657d6d','#827489'];
const business=['TEA','BAKERY','PHARMACY','SNACKS','GENERAL STORE','TEXTILES'];

function nearestRoute(x:number,z:number,paths:Ring[]){
  let best=Infinity,dx=0,dz=0;
  for(const route of paths){
    for(let i=1;i<route.length;i++){
      const [ax,az]=route[i-1],[bx,bz]=route[i],u=bx-ax,v=bz-az;
      const t=Math.max(0,Math.min(1,((x-ax)*u+(z-az)*v)/(u*u+v*v)));
      const a=ax+t*u-x,b=az+t*v-z,ds=a*a+b*b;
      if(ds>=best)continue;
      best=ds;dx=a;dz=b;
    }
  }
  return {dx,dz,distance:Math.sqrt(best)};
}

function storefront(art:SiteArt,polygon:Ring,height:number,part:CorridorPart,index:number){
  const [x,z]=middle(polygon),f=frame(polygon),y=art.floor(x,z);
  const location=nearestRoute(x,z,corridorWalks[part]);
  const floors=height?Math.max(1,Math.round(height/3.55)):1+(index*7%3)+(f.d>1.5&&index%3===0?1:0);
  const top=y+.41*floors+.17,plaster=tone[index%tone.length],accent=canopy[index%canopy.length];
  art.prism(polygon,y-.15,top-y+.15,plaster,'#adab9e');
  const faces=walls(art,polygon);
  roofEdge(art,polygon,top,'#c4bdb0',.063);
  const front=edgeFacing(faces,location.dx,location.dz);
  for(const face of faces){
    if(face.length<.34)continue;
    const bays=Math.max(1,Math.round(face.length/.48));
    const bay=face.length/bays;
    const active=face===front&&location.distance<4&&face.length>.62;
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,a=t-.36/bays,b=t+.36/bays;
      if(active){
        const open=(i+index)%4!==1;
        face.panel(a,b,y+.04,y+.30,open?'#746f63':'#8a8479',open?'glass':'solid',.012);
        if(open)face.panel(a+.015,b-.015,y+.26,y+.284,'#e0b679','window-light',.017);
        face.ledge(a,b,y+.327,y+.385,.058,accent);
        face.ledge(a,b,y+.297,y+.329,.101,accent);
        if(bay>.32&&i%3===0){
          word(face,business[(i+index)%business.length],t,y+.357,.013,'#efe2c7',false,.077);
        }
      }
      for(let floor=1;floor<floors;floor++){
        const base=y+.42*floor+.10;
        face.panel(t-.27/bays,t+.27/bays,base,base+.205,'#697874',
          (floor+i+index)%4===0?'window-light':'glass',.013);
        face.ledge(t-.33/bays,t+.33/bays,base-.021,base+.015,.034,'#d9ceba');
        face.ledge(t-.029/bays,t+.029/bays,base,base+.205,.026,plaster);
      }
    }
    if(face===front){
      face.ledge(0,1,y+.401,y+.429,.032,'#d8c9b2');
      face.ledge(0,1,top-.111,top-.072,.026,accent);
    }
  }
  if(f.w>1.05&&f.d>.63){
    const [a,b]=f.at(f.w*.22,-f.d*.21);
    art.box(a,b,.23,.19,.17,top,'#8d8e81',f.angle);
    art.cylinder(a,b,.080,.108,top+.17,'#6e726b',8);
  }
}

function crossing(art:SiteArt,x:number,z:number,turn:number,span:number){
  const q=yard(art,x,z,turn);
  for(let i=0;i<7;i++){
    const v=(i-3)*span/7;
    art.grade(q.rectangle(0,v,.37,.049),.121,'#ddd6c2');
  }
}

function pavers(art:SiteArt,path:Ring,index:number){
  const width=index===0?.33:.38;
  art.path(path,width+.064,.058,'#aaa498');
  art.path(path,width,.071,index%2===0?'#b8ad9b':'#b8b3a4');
}

function perimeter(art:SiteArt){
  const cap='#d2c9b1', base='#b7af9a',steel='#4c5d50';
  for(const path of corridorBoundary){
    for(let i=1;i<path.length;i++){
      const [ax,az]=path[i-1],[bx,bz]=path[i],dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
      const count=Math.max(1,Math.ceil(length/.86));
      for(let j=0;j<count;j++){
        const t=j/count,next=(j+1)/count;
        const a:[number,number]=[ax+t*dx,az+t*dz],b:[number,number]=[ax+next*dx,az+next*dz];
        const ya=art.floor(...a),yb=art.floor(...b);
        for(const [h,w,color] of [[.095,.137,base],[.188,.112,cap],[.352,.027,steel]] as const){
          art.beam([a[0],ya+h,a[1]],[b[0],yb+h,b[1]],w,color,w);
        }
        art.box(...a,.145,.147,.351,ya,base);
        art.box(...a,.171,.172,.033,ya+.337,cap);
        for(let s=1;s<5;s++){
          const f=s/5,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;
          art.box(x,z,.017,.017,.193,art.floor(x,z)+.183,steel);
        }
      }
    }
  }
}

const lampPoints:Record<CorridorPart,Ring>={
  fair:[[77.26,201.91],[75.44,198.20],[69.91,190.07],[64.51,182.08],[58.35,173.43],[55.56,168.93],[51.69,156.74]],
  station:[[31.6,149.39],[39.42,144.86],[48.93,142.64],[54.16,119.66]],
  gardens:[[61.22,100.36],[60.85,90.86],[59.94,81.89],[58.97,72.79],[58.46,59.92],[53.14,53.04]],
};

function* corridor(art:SiteArt,part:CorridorPart){
  for(const [i,path] of corridorWalks[part].entries())pavers(art,path,i);
  for(const [x,z] of lampPoints[part])poleLight(art,x,z,.78);
  if(part==='gardens')perimeter(art);
  if(part==='station'){
    crossing(art,40.4,144.79,-1.42,.64);
    crossing(art,45.88,142.57,-.09,.60);
  }
  yield;
  const rows=surveyed[part] as [string,Ring,number][];
  for(const [i,[,polygon,height]] of rows.entries()){
    storefront(art,polygon,height,part,i);
    if(i%5===4)yield;
  }
}

export const nampallyBuilders:Record<NampallyKey,(art:SiteArt)=>Generator<void,void,unknown>>={
  'nampally:fair':art=>corridor(art,'fair'),
  'nampally:station':art=>corridor(art,'station'),
  'nampally:gardens':art=>corridor(art,'gardens'),
};

export function createNampallyActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  const part=site.key.slice('nampally:'.length) as CorridorPart;
  const walks=corridorWalks[part].filter(path=>Math.hypot(path.at(-1)![0]-path[0][0],path.at(-1)![1]-path[0][1])>3.0);
  const crowd=createPedestrians(art,site.center,coverage,walks.map((path,i)=>({
    path,count:i%3===0?3:2,speed:.12+i%3*.01,offset:.073,
  })));
  return {...crowd,maxSpan:73};
}
