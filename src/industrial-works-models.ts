import { perimeter } from './campus-arrivals';
import { pointInPolygon } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { edgeFacing, equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { Campus, IndustrialWorksKey } from './industrial-works-places';
import survey from './industrial-works-plans.json';

type Pad=[x:number,z:number,angle:number];
type Block=[outline:Ring,height:number,type:'shed'|'bay'|'annex'|'office'|'mill',main:boolean];
type Layout={ring:Ring;blocks:Block[];drives:Ring[];gate:MapPoint;target:MapPoint;
  trees:Ring;boundary:Ring[];parking:Pad[];extra:Pad[]};
const plans=survey as unknown as Record<Campus,Layout>;

// The compound and lane geometry comes from the city survey. Roof profiles,
// planting and exterior equipment are illustrative. References for the sites:
// https://tgdairy.telangana.gov.in/keycontacts.php?c=2
// https://manikchandgroup.com/manikchand-roller-flour-mills.html?pg=bu&sid=rfm
// https://tsocmms.nic.in/TLNPCB/industryRegMaster/show/41650
// https://astramwp.com/astra-rafael-comsys/
// https://www.yellowpages.net/phone-91-9247047850-door-warehouse-Hyderabad-INEN4441599.html
// https://www.indiacustomercare.com/telangana-state-road-transport-corporation-tsrtc-enquiry-numbers
const finish:Record<Campus,[string,string,string,string,number]>={
  miyapur:['TGSRTC','#a93633','#e0d6bd','#779dab',1.884],
  aero:['SVAPL','#354b68','#dadde3','#abc3d3',1.692],
  astra:['ASTRA MICROWAVE','#2164a0','#eef0e8','#90abb9',1.539],
  mill:['MANIKCHAND','#983d32','#e2c699','#b29c83',-.596],
  dairy:['VIJAYA DAIRY','#147a9e','#f3eddf','#80aec9',2.421],
  godrej:['GODREJ','#324e72','#d7dbd9','#83aac1',2.942],
};

function plaque(w:Wall,key:Campus,y:number,h:number){
  const [name,trim]=finish[key];
  const size=Math.min(w.length*.92,(key==='dairy'||key==='miyapur'?1.21:3.55)*h);
  const half=size*.5/w.length;
  w.ledge(.5-half,.5+half,y-h*.5,y+h*.5,.081,'#fcfbf7');
  w.panel(.5-half,.5+half,y-h*.5,y-h*.45,trim,'metal',.084);
  facadeMark(w,name,.5,y,size*.92,h*.86,.092,trim);
}

function portal(art:SiteArt,k:Campus,p:Layout){
  const [,trim,,,angle]=finish[k],q=yard(art,...p.gate,-angle);
  const y=Math.max(q.grade(-.55,0),q.grade(.55,0))+.59;
  for(const u of [-.55,.55]){
    const ground=q.grade(u,0);
    q.box(u,0,.093,.26,y-ground,ground,'#e8deca');
    q.box(u,.14,.051,.025,.34,y-.39,trim);
    q.box(u,.16,.022,.012,.27,y-.34,'#ffdda7','lamp');
  }
  const board=q.rectangle(0,0,1.43,.37);
  art.prism(board,y,.285,trim);
  for(const w of walls(art,board))if(w.length>1)plaque(w,k,y+.141,.279);
  art.glow(...p.gate,y-.04,1.7,2.45);
}

function loadingDoor(w:Wall,t:number,y:number,h:number,trim:string){
  const {panel,ledge,length:l}=w;
  const half=Math.min(.41,l*.31)/l,a=t-half,b=t+half;
  const height=Math.min(h*.63,.55);
  panel(a,b,y,y+height,'#253943','solid',.041);
  for(let j=0;j<6;j++){
    const low=y+height*(.48+.083*j);
    panel(a,b,low,low+height*.076,'#99abb2','metal',.045);
  }
  for(const u of [a,b]){
    ledge(u-.021/l,u+.021/l,y,y+height,.058,'#41494d');
    for(const v of [.052,.127])panel(u-.02/l,u+.02/l,y+v,y+v+.037,'#f9bd41','solid',.064);
  }
  ledge(a-.023/l,b+.023/l,y+height,y+height+.042,.18,trim);
}

function pitched(art:SiteArt,f:ReturnType<typeof frame>,y:number,paint:string){
  const n=Math.max(1,Math.round(f.d/2.05)),d=f.d/n;
  const at=(u:number,v:number,h:number):[number,number,number]=>{
    const [x,z]=f.at(u*f.w,v);
    return [x,y+h,z];
  };
  for(let j=0;j<n;j++){
    const v=-f.d*.5+d*(j+.5),rise=Math.min(.24,d*.124);
    for(const side of [-1,1]){
      const edge=v+side*d*.5;
      art.surface([at(-.5,edge,0),at(.5,edge,0),at(.5,v,rise),at(-.5,v,rise)],side<0?paint:'#b8c9ce','metal');
      for(const u of [-.5,.5])art.surface([at(u,edge,0),at(u,v,rise),at(u,v,0)],paint);
      const count=Math.max(3,Math.floor(f.w/.68));
      for(let i=1;i<count;i++){
        const u=i/count-.5;
        art.beam(at(u,edge,0),at(u,v,rise),.017,'#d8e2dd');
        if(i%2)continue;
        const b=u+.36/count;
        art.surface([at(u,edge,.008),at(b,edge,.008),at(b,v,rise+.008),at(u,v,rise+.008)],'#e4f2ed','glass');
      }
    }
    art.beam(at(-.5,v,rise),at(.5,v,rise),.038,'#dfe5dd');
  }
}

function* block(art:SiteArt,k:Campus,[ring,h,kind,main]:Block){
  const [,trim,paint,roof]=finish[k],f=frame(ring);
  const levels=ring.map(p=>art.floor(...p)),y=Math.max(...levels)+.056,base=Math.min(...levels)-.035;
  const top=y+h,office=kind==='office',annex=kind==='annex';
  art.prism(ring,base,y-base,'#918f85');
  art.prism(ring,y,h,paint,roof);
  const faces=walls(art,ring);
  if(!faces.length)return;
  const [x,z]=plans[k].target;
  const front=edgeFacing(faces,x-f.x,z-f.z);
  for(const [i,w] of faces.entries()){
    const {panel,ledge,length:l}=w;
    if(l<.21)continue;
    const floors=office||kind==='mill'?Math.max(1,Math.round(h/.405)):1;
    const bays=Math.min(18,Math.max(1,Math.round(l/(office?.485:.79))));
    panel(0,1,y,y+.058,'#767d76');
    panel(0,1,top-.055,top,trim,'metal');
    for(let r=0;r<floors;r++)for(let j=0;j<bays;j++){
      const a=(j+.125)/bays,b=(j+.875)/bays;
      const band=top-r*h/floors;
      const low=band-Math.min(h/floors*.66,office?.33:.224);
      if(band-low<.10)continue;
      panel(a,b,low,band-.073,office?'#37627a':'#4e6c74','glass',.018);
      if(l/bays>.46)panel((a+b)*.5-.009/l,(a+b)*.5+.009/l,low,band-.073,'#cdd8d8','metal',.023);
      if(!r&&j&&!annex)ledge(j/bays-.017/l,j/bays+.017/l,y+.06,top-.05,.027,office?trim:'#bdc2bc');
      if(office&&j===0)ledge(0,1,band-.052,band-.014,.054,paint);
    }
    if(i%5===4)yield;
  }
  if(!annex&&front.length>.59){
    if(office){
      const d=Math.min(.38,.4/front.length);
      front.panel(.5-d,.5+d,y,y+.35,'#244657','glass',.056);
      front.ledge(.5-d,.5+d,y+.35,y+.397,.24,trim);
      front.ledge(.497,.503,y,y+.35,.067,'#d5e1de');
    }else{
      const count=k==='godrej'?Math.max(1,Math.floor(front.length/1.4)):1;
      for(let j=0;j<count;j++)loadingDoor(front,(j+.5)/count,y,h,trim);
    }
    if(main)plaque(front,k,top-.101,Math.min(.56,h*.39));
  }
  if(annex)return;
  yield;
  if(!office&&ring.length===4&&f.d>.77&&f.w>1.14){
    pitched(art,f,top,roof);
  }else{
    roofEdge(art,ring,top+.026,trim,.045);
    const n=Math.min(8,Math.max(1,Math.floor(f.w/.93)));
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5),q=f.at(u,0);
      if(!rectangularPad(...q,.59,.49,f.angle).every(([x,z])=>pointInPolygon(x,z,ring)))continue;
      equipment(art,f,u,0,.55,.418,top,.135);
      if(!office)art.cylinder(...q,.103,.117,top+.14,'#e7ebe4',10,.084,'metal');
    }
  }
}

function servicePlant(art:SiteArt,k:Campus,[x,z,angle]:Pad){
  const q=yard(art,x,z,angle),y=art.floor(x,z)+.071,trim=finish[k][1];
  art.grade(q.rectangle(0,0,2.2,1.29),.059,'#b2afa4');
  if(k==='dairy'||k==='mill'){
    const height=k==='mill'?1.27:.83;
    for(const u of [-.69,0,.69]){
      const p=q.at(u,0);
      art.cylinder(...p,.296,height,y,'#d2dadb',16,.296,'metal');
      art.cylinder(...p,.297,.118,y+height,'#edf0f1',16,.069,'metal');
      for(const v of [.15,height*.73])art.cylinder(...p,.304,.033,y+v,trim,16);
    }
    for(const v of [-.38,.38]){
      q.box(0,v,1.74,.073,.059,y+height,'#59676c');
      for(const u of [-.69,.69])q.box(u,v,.047,.047,height,y,'#748b95');
    }
  }else{
    for(const u of [-.63,0,.63]){
      q.box(u,0,.55,.9,.26,y,'#c5c9c6');
      for(const v of [-.205,.205]){
        art.cylinder(...q.at(u,v),.19,.035,y+.26,'#3c535e',12);
        art.cylinder(...q.at(u,v),.073,.05,y+.26,'#84979b',10);
      }
    }
  }
}

function* construct(art:SiteArt,k:Campus){
  const p=plans[k],trim=finish[k][1];
  art.grade(p.ring,.02,'#bdc2ae');
  for(const line of p.drives)art.path(line,.59,.039,'#989992');
  yield* perimeter(art,p.boundary,trim);
  portal(art,k,p);
  for(const part of p.blocks){
    yield* block(art,k,part);
    yield;
  }
  for(const pad of p.extra)servicePlant(art,k,pad);
  yield;
  for(const [i,[x,z,a]] of p.parking.entries()){
    const q=yard(art,x,z,a);
    art.grade(q.rectangle(0,0,1.28,.625),.055,'#aba89c');
    for(const v of [-.274,.274])art.path([q.at(-.59,v),q.at(.59,v)],.018,.063,'#f4eac6');
    if(k==='miyapur')art.parkBus(x,art.floor(x,z)+.067,z,a,i%4,.9);
    else art.parkVehicle(i%3?'truck':'car',x,z,a,i%3?.855:.415,.068,['#f2e6ce',trim,'#d4d9d8'][i%3]);
  }
  for(const [i,[x,z]] of p.trees.entries()){
    art.tree(x,z,.42+(i*37%29)*.012,['#50743f','#39764b','#738a44','#50835c'][i%4],i%11===1);
    if(i%20===19)yield;
  }
}
export const industrialWorksBuilders=Object.fromEntries((Object.keys(plans) as Campus[])
  .map(k=>[`industrial-works:${k}`,(art:SiteArt)=>construct(art,k)])) as Record<IndustrialWorksKey,(art:SiteArt)=>Generator<void>>;
