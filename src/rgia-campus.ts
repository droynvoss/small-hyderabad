import { edgeFacing, roofEdge, walls, word, type Wall } from './hitec-facade';
import type { Building } from './region';
import type { rgiaBuildingUse } from './rgia-airfield';
import type { Ring, SiteArt } from './site-model-kit';

type Use=NonNullable<ReturnType<typeof rgiaBuildingUse>>;
const trim='#e0ded0',slate='#485d65',blue='#365f78',glass='#527a87';

function arcade(art:SiteArt,face:Wall,y:number) {
  const count=Math.max(1,Math.round(face.length/.57));
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,half=.38/count;
    face.panel(t-half,t+half,y+.09,y+.72,slate,'glass');
    face.panel(t-half*.91,t+half*.91,y+.11,y+.69,glass,'glass',.024);
    face.panel(t-.012/count,t+.012/count,y+.09,y+.72,'#c6a374','metal',.037);
    // The pointed reveal steps out from the window, with a recessed fanlight.
    for(const sign of [-1,1]){
      const edge=t+sign*half;
      art.beam(face.point(edge,y+.06,.045),face.point(edge,y+.73,.045),.048,trim);
      let a=face.point(edge,y+.73,.045);
      for(let j=1;j<=4;j++){
        const u=j/4,b=face.point(t+sign*half*(1-u*u),y+.73+.21*u,.045);
        art.surface([a,b,face.point(t,y+.71,.03)],slate,'glass');
        art.beam(a,b,.039,trim);
        a=b;
      }
    }
  }
}

function loadingDoors(face:Wall,base:number,top:number,use:Use) {
  const bays=use==='hangar'?2:Math.max(2,Math.floor(face.length/.9));
  const cap=top-.36;
  for(let j=0;j<bays;j++){
    const start=(j+.06)/bays,end=(j+.94)/bays;
    face.panel(start,end,base,cap,slate,'metal');
    const lines=use==='hangar'?10:5;
    for(let i=0;i<lines;i++){
      const a=start+i*(end-start)/lines,b=a+(end-start)*.95/lines;
      face.panel(a,b,base+.034,cap-.045,use==='fire'?'#b84b3c':'#9bafb2','metal',.03);
      face.panel(a,b,cap-.32,cap-.17,'#365766','glass',.042);
    }
    if(use==='kitchen')face.ledge(start,end,cap-.08,cap,.28,blue);
  }
}

// Follow the tile footprint, including recesses and courts, rather than
// fitting a rectangular second shell around each wing.
export function buildAirportBlock(art:SiteArt,b:Building,use:Use) {
  const ring=b.p as Ring,facades=walls(art,ring);
  if(!facades.length)return;
  const levels=ring.map(([x,z])=>art.floor(x,z)),low=Math.min(...levels)-.035,y=Math.max(...levels)+.039;
  const front=edgeFacing(facades,0,use==='lounge'||use==='departures'?-1:1);
  const small=use==='utility'||Math.max(...facades.map(f=>f.length))<1.05;
  const office=use==='tower'||use==='office',terminal=use==='departures'||use==='lounge';
  const floors=use==='tower'?6:use==='departures'?2:use==='office'?Math.max(2,Math.round((b.h||b.estimatedHeight||.9)/.36)):1;
  const h=small?.33:office?floors*.376+.21:use==='hangar'?2.18:terminal?1.54:use==='workshop'?.72:1.05;
  const top=y+h,band=use==='fire'?'#ac4337':use==='lounge'?'#896441':office?'#274959':blue;
  art.prism(ring,low,top-low,use==='lounge'?'#dcc6a1':office?'#aebfc0':'#c1c8c2',small?'#809397':'#cdd0c6',b.holes as Ring[]|undefined);
  if(small){
    for(const face of facades){
      if(face.length<.27)continue;
      face.panel(.09,.92,y+.126,y+.252,glass,'glass');
      face.panel(0,1,top-.05,top,trim);
    }
    front.panel(.13,.70,y+.018,top-.065,slate,'metal',.021);
    if(front.length>.42)front.panel(.18,.64,y+.135,y+.23,'#729297','glass',.028);
    return;
  }
  roofEdge(art,ring,top+.027,trim,.068);
  for(const face of facades){
    if(face.length<.24)continue;
    face.panel(0,1,top-.23,top-.044,band,'metal');
    if(use==='lounge'){
      if(face.length>.45)arcade(art,face,y+.06);
      face.ledge(0,1,top-.35,top-.30,.096,trim);
    }else if(office||terminal){
      const step=(h-.21)/floors,panes=Math.max(1,Math.round(face.length/(office?.4:.52)));
      for(let k=0;k<floors;k++){
        const sill=y+step*k;
        face.panel(0,1,sill+.049,sill+step-.037,slate,'glass');
        for(let i=0;i<panes;i++){
          face.panel((i+.045)/panes,(i+.96)/panes,sill+.068,sill+step-.06,
            (i+k*3)%5===1?'#70929a':glass,'glass',.025);
          if((i+3*k)%11===0)face.panel((i+.08)/panes,(i+.93)/panes,sill+.083,sill+step-.08,'#cead7e','window-light',.034);
        }
        face.ledge(0,1,sill+step-.036,sill+step,.055,trim);
      }
      if(face.length>2.5)for(let i=1;i<panes;i+=4)face.ledge((i-.06)/panes,(i+.06)/panes,y,top-.23,.077,trim);
    }else if(face===front&&use!=='retail'){
      loadingDoors(face,y,top,use);
    }else{
      const bays=Math.ceil(face.length/.63);
      for(let i=0;i<bays;i++)face.panel((i+.075)/bays,(i+.925)/bays,top-.51,top-.29,glass,'glass');
    }
  }
  // Roof equipment follows the longest facade so it stays on the wing
  // even when the building's centre is in an open courtyard.
  const longest=facades.reduce((a,b)=>a.length>b.length?a:b);
  const turn=Math.atan2(longest.nx,longest.nz);
  for(let j=0;j<Math.floor(longest.length/1.45);j++){
    const [x,,z]=longest.point((.71+j)*1.45/longest.length,top,-.37);
    art.box(x,z,.57,.31,.12,top,'#9ba7a4',turn,'metal');
    art.box(x,z,.49,.23,.022,top+.12,'#5b7277',turn,'metal');
  }
  if(terminal){
    const [cx,,cz]=front.point(.5,top,-2.14);
    const spacing=use==='lounge'?.78:1.08;
    for(let i=-2;i<=2;i++){
      const x=cx+i*spacing;
      art.box(x,cz,.49,1.30,.065,top,'#a2b0af');
      art.box(x,cz,.40,1.20,.04,top+.065,'#658692',0,'glass');
      for(const offset of [-.33,0,.33])art.box(x,cz+offset,.45,.023,.016,top+.105,trim);
    }
  }
  const sign=use==='tower'?'GMR AERO TOWERS':use==='departures'?'INTERNATIONAL DEPARTURES':
    use==='lounge'?'GENERAL AVIATION':use==='retail'?'DECATHLON':use==='fire'?'FIRE AND RESCUE':
    b.n==='Air India Engineering Services Limited'?'AIR INDIA ENGINEERING':use==='kitchen'?b.n?.toUpperCase():undefined;
  if(sign)word(front,sign,.5,top-.133,Math.min(.029,front.length*.84/(sign.length*4)),trim,false,.038,'lamp');
  if(terminal||use==='tower'||use==='retail'){
    const w=Math.min(front.length*.56,2.55),reach=use==='lounge'?.69:.44;
    front.ledge(.5-w*.5/front.length,.5+w*.5/front.length,y+.62,y+.70,reach,trim);
    front.panel(.5-.38/front.length,.5+.38/front.length,y,y+.60,slate,'glass',.096);
    for(const s of [-1,1]){
      const [x,,z]=front.point(.5+s*w*.43,y,reach-.065);
      const floor=art.floor(x,z);
      art.cylinder(x,z,.052,y+.62-floor,floor,trim,8);
      art.cylinder(x,z,.078,.091,y+.535,band,8);
    }
  }
}
