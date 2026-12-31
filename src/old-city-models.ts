import { replacedStreetFootprints } from './city-life-places';
import { merchantId, merchants, sideKaman } from './old-city-places';
import { buildCharminarMarketGround, createMarketPedestrians } from './charminar-market-ground';
import { buildGulzarHouz } from './charminar-gulzar-art';
import { buildKhursheedJah } from './khursheed-jah-model';
import type { CitySite } from './city-site-places';
import { pointInPolygon } from './geo.mjs';
import { clock, doorOn, yard } from './heritage-district-kit';
import { facadeMark, edgeFacing, roofEdge, walls, word, type Wall } from './hitec-facade';
import { drawLaadFront, drawLaadRoof, frontageFace, laadFrontage } from './laad-bazaar-frontage';
import { OldCityPaint } from './old-city-painted-surfaces';
import { drawRouteFront, drawRouteTerrace, routeFrontage, routePalette } from './old-city-route-facades';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import type { SiteCoverage } from './site-detail-fade';
import type { MapPoint } from './transit-data';
import type { OldCityKey } from './old-city-places';
import survey from './old-city-survey.json';
import paths from './old-city-paths.json';
import kamanInfill from './old-city-kaman-infill.json';

type Part={p:Ring;h:number};
type Frontage=Part&{id:string;f:MapPoint;k:'market'|'street'|'lane'|'arcade';overhang?:number};
const data={...survey,paths} as unknown as {
  zones:Frontage[][];paths:Record<keyof typeof paths,Ring>;
  devdi:Part;chowkMosque:Part;farasha:Part;
};
const wallsColor=['#bcb6aa','#bcaa96','#c2b0a5','#b6bcb4','#c3b9a8','#b9aa91','#b3b0a6','#c5ae96'];
const roofColor=['#a7a298','#aba598','#ada397','#a0a399','#b1aa9d'];
const shade=['#a26754','#52786e','#7d8798','#a88349','#885f72','#8f765b','#546c80'];
const bangle=['#aa5e6e','#b99a57','#78958c','#b56749','#708ab2','#c57c86'];
const cream='#ddd0b5', window='#647573';

function fascia(face:Wall,text:string,y:number,background:string,letters:string,depth=.094) {
  face.ledge(.05,.95,y-.068,y+.064,depth,background);
  word(face,text,.5,y,Math.min(.026,face.length*.77/(4*text.length)),letters,false,depth+.006);
}

const awningCloth=[
  ['#a55346','#d7aa83'],['#43847c','#b7c3a0'],['#596d8a','#c4c1aa'],
  ['#b47b40','#d7be8e'],['#8d5267','#c79a9e'],['#b97153','#d6b29a'],
] as const;

function isMarketFront(p:MapPoint) {
  for(const path of [data.paths.bazaar,data.paths.kamanRoad]){
    for(let i=1;i<path.length;i++){
      const [x,z]=path[i-1],[u,v]=path[i];
      const dx=u-x,dz=v-z;
      const t=Math.max(0,Math.min(1,((p[0]-x)*dx+(p[1]-z)*dz)/(dx*dx+dz*dz)));
      if((p[0]-x-t*dx)**2+(p[1]-z-t*dz)**2<1.96)return true;
    }
  }
  return false;
}

function canopy(art:SiteArt,face:Wall,a:number,b:number,base:number,reach:number,key:number) {
  const [cloth,stripe]=awningCloth[key%awningCloth.length];
  const high=base+.296, low=base+.242;
  const strips=[3,1,5,3][key%4];
  for(let i=0;i<strips;i++){
    const left=a+(b-a)*i/strips,right=a+(b-a)*(i+1)/strips;
    const color=i%2?stripe:cloth;
    const top=[face.point(left,high,.013),face.point(left,low,reach),
      face.point(right,low,reach),face.point(right,high,.013)];
    art.surface(face.textDirection<0?top.reverse():top,color);
    face.panel(left,right,low-(i%2?.022:.032),low,color,'solid',reach);
  }
}

function streetShop(art:SiteArt,face:Wall,base:number,seed:number,market:boolean,overhang=market?.12:.076,featured=false) {
  const bays=Math.max(1,Math.min(4,Math.round(face.length/.56)));
  for(let i=0;i<bays;i++){
    const a=(i+.06)/bays,b=(i+.94)/bays,t=(a+b)*.50,key=seed*3+i;
    const open=key%5!==3, fabric=shade[key%shade.length];
    face.panel(a,b,base+.011,base+.252,open?'#514f45':'#8b897b','solid',.018);
    face.panel(a+.022/bays,b-.027/bays,base+.052,base+.229,
      open?'#9c876e':featured?'#758d88':'#92968b',open?'lamp':'metal',.025);
    if(!open){
      for(let row=0;row<4;row++)
        face.panel(a,b,base+.064+row*.04,base+.075+row*.04,'#75786d','solid',.032);
    }
    if(open&&market){
      for(let row=0;row<(featured?2:3);row++){
        const y=base+.078+row*.057;
        face.panel(a+.022,b-.022,y-.012,y,'#695a4c','solid',.041);
        for(let stack=0;stack<4;stack++){
          const u=a+(b-a)*(.14+stack*.24);
          const color=bangle[(seed+i+row*2+stack)%bangle.length];
          face.panel(u-.044/bays,u+.057/bays,y,y+.035,color,'solid',.047);
          if(featured)face.panel(u-.041/bays,u+.053/bays,y+.023,y+.027,'#e0bc7e','solid',.049);
        }
      }
      if(featured){
        const y=base+.051;
        const shelf=[face.point(a,y,.018),face.point(a,y,.077),face.point(b,y,.077),face.point(b,y,.018)];
        art.surface(face.textDirection<0?shelf.reverse():shelf,'#a67e59');
        face.panel(a,b,base+.025,y,'#926b4b','solid',.077);
      }
    }
    if(overhang>.018){
      if(featured)canopy(art,face,a,b,base,Math.min(.168,overhang*1.34),key);
      else face.ledge(a,b,base+.245,base+.282,overhang,fabric);
    }
    if(market&&!featured&&overhang>.018)for(let j=0;j<5;j++){
      const u=a+(b-a)*j/5;
      face.panel(u,u+(b-a)*.072,base+.249,base+.272,'#c7b08d','solid',overhang+.004);
    }
    face.panel(a,b,base+.298,base+.351,featured?'#62534c':shade[(key+3)%shade.length],'solid',.024);
    face.panel(a+(b-a)*.22,b-(b-a)*.17,base+.319,base+.331,'#d4bf9a','solid',.032);
    if(open&&key%7===0&&(market||overhang>.018)){
      const [x,,z]=face.point(t,base,Math.max(.027,overhang*.77));
      art.glow(x,z,base+.24,1.2,2.6);
    }
  }
}

function arcadeFacade(art:SiteArt,face:Wall,y:number,height:number,seed:number) {
  const bays=Math.max(1,Math.min(6,Math.round(face.length/.33)));
  const bay=face.length/bays,base=y+.037;
  const lintel=Math.min(.49,height*.69), stone=seed%3===0?'#b7ae97':'#c7bda5';
  face.ledge(0,1,base+lintel+.013,base+lintel+.059,.049,stone);
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays,lit=(i+seed*3)%6!==2;
    doorOn(art,face,t,base,bay*.89,lintel,stone,lit?'#a19072':'#69685d','round',lit);
    face.panel(t-.30/bays,t+.30/bays,base+.048,base+.117,shade[(seed+i)%shade.length],'solid',.054);
    face.ledge(t-.42/bays,t-.35/bays,base,base+lintel*.70,.060,'#b9ae94');
    if(lit&&i%3===1){
      const [x,,z]=face.point(t,base,.045);
      art.glow(x,z,base+.34,1.5,3.1);
    }
  }
}

const shopfronts=new Map(merchants.map(item=>[item[0],item]));
function merchantFront(art:SiteArt,face:Wall,y:number,top:number,shop:typeof merchants[number]){
  const [,name,,,trade]=shop,cloth=trade==='cloth',bangles=trade==='bangles';
  const paint=cloth?'#98484b':bangles?'#405c80':trade==='zari'?'#34736b':'#713957';
  const palette=['#ecbc55','#b83951','#609fa2','#e08d63','#69476c'];
  const sill=y+.188,h=Math.min(top-.074,sill+.312);
  face.panel(.01,.99,sill,h,'#39323a','solid',.011);
  face.ledge(.02,.98,sill-.035,sill,.078,'#b89a73');
  const count=Math.max(4,Math.floor(face.length/.061));
  for(let j=0;j<count;j++){
    const t=(j+.5)/count;
    if(Math.abs(t-.51)<.12)continue;
    const [x,,z]=face.point(t,sill,.033);
    if(cloth||trade==='zari'){
      face.panel(t-.43/count,t+.43/count,sill+.019,h-.086,palette[j%5],'solid',.031);
      face.panel(t-.43/count,t+.43/count,sill+.056,sill+.069,'#efc57d','solid',.034);
    }else if(bangles){
      for(let k=0;k<5;k++)art.cylinder(x,z,.023,.031,sill+.038+k*.031,palette[(k+j)%5],8);
    }else{
      art.rock(x,z,.027,.037,sill+.071,'#f9efe3');
      art.cylinder(x,z,.024,.014,sill+.088,'#efc156',8);
    }
  }
  for(const t of [.03,.36,.64,.97])face.panel(t-.012,t+.012,sill,h,'#eed7ac','solid',.051);
  face.ledge(0,1,h-.082,h-.067,.114,paint);
  face.panel(0,1,h-.067,h,paint,'solid',.039);
  if(name==='Butterfly Bangles'||name==='Shahezad Designer')
    facadeMark(face,name.toUpperCase(),.5,h-.033,Math.min(face.length*.88,.74),.046,.043,'#fff1cd');
  for(let i=0;i<Math.floor((top-h)/.254);i++){
    const v=h+i*.254;
    face.panel(.1,.9,v+.045,v+.215,'#495d63','glass',.01);
    for(const t of [.28,.5,.72])face.panel(t-.013,t+.013,v+.042,v+.22,'#d6b98f','solid',.018);
    face.ledge(.06,.94,v+.214,v+.237,.048,paint);
  }
}

// Merchant pins belong to the bazaar for navigation. The actual buildings
// are drawn in the adjacent street batch, independently of its paving.
function streetRoof(part:Frontage,i:number){
  const center=middle(part.p);
  const tank=part.h>.58&&i%3===0&&pointInPolygon(...center,part.p);
  return {center,tank};
}

export function merchantRoofs(art:Pick<SiteArt,'floor'>){
  const roofs=new Map<string,{ring:Ring;top:number}>();
  for(const [i,part] of data.zones[0].entries()){
    const shop=shopfronts.get(part.id);
    if(!shop||replacedStreetFootprints.has(part.id))continue;
    const {center,tank}=streetRoof(part,i);
    const top=art.floor(...center)-.053+part.h+(tank ? .131 : .05);
    roofs.set(merchantId(shop[1]),{ring:part.p,top});
  }
  return roofs;
}

function* streetBlock(art:SiteArt,index:number) {
  const paint=new OldCityPaint();
  const parts=index===1?[...data.zones[index],...kamanInfill as unknown as Frontage[]]:data.zones[index];
  for(const [i,b] of parts.entries()){
    if(replacedStreetFootprints.has(b.id))continue;
    const {center:c,tank}=streetRoof(b,i),y=art.floor(...c)-.053,top=y+b.h;
    const shop=index===0?shopfronts.get(b.id):undefined;
    const pilot=shop?undefined:laadFrontage(b.id);
    const route=!shop&&b.h>=.43?routeFrontage(index,b.id,c,b.f,b.k):undefined;
    const colors=route&&routePalette(route);
    const plaster=pilot?.paint.wall??colors?.wall??wallsColor[(i*7+index*3)%wallsColor.length];
    const roof=pilot?.paint.roof??colors?.roof??roofColor[(i+index*2)%roofColor.length];
    art.prism(b.p,y,b.h,plaster,roof);
    const faces=walls(art,b.p);
    const dx=b.f[0]-c[0],dz=b.f[1]-c[1];
    const face=pilot?frontageFace(faces,pilot,dx,dz):edgeFacing(faces,dx,dz);
    const market=b.k==='market';
    const featured=index<2&&isMarketFront(b.f);
    const arcade=b.k==='arcade'&&b.h>.47&&face.length>.35;
    if(shop)merchantFront(art,face,y,top,shop);
    else if(pilot)drawLaadFront(art,face,top,pilot);
    else if(route&&face.length>.26)drawRouteFront(art,paint,face,y,top,route,b.overhang??.14);
    else if(arcade)arcadeFacade(art,face,y,b.h,i);
    else if(b.h>.42&&face.length>.28&&b.k!=='lane')streetShop(art,face,y+.039,i+index,market,b.overhang,featured);
    const floors=Math.min(4,Math.floor(b.h/.30));
    for(const wall of faces){
      if(wall.length<.25)continue;
      const front=wall===face;
      if((shop||pilot||route&&face.length>.26)&&front)continue;
      const bays=Math.min(8,Math.max(1,Math.round(wall.length/.30)));
      const start=front?(arcade?2:b.k==='lane'?0:1):0;
      for(let row=start;row<floors;row++){
        const h=y+.075+row*.30;
        if(!front&&bays<3)continue;
        for(let n=0;n<bays;n++){
          const lit=(n*7+row*3+i)%17===2;
          const gallery=front&&featured&&row===1&&i%3!==1;
          const t=(n+.5)/bays,width=gallery?.31:.20;
          const a=t-width/bays,d=t+width/bays;
          wall.panel(a-.022/bays,d+.022/bays,h-.016,h+.176,gallery?'#dec8a8':'#d0c4af','solid',.012);
          wall.panel(a,d,h,h+.154,lit?'#ad9673':gallery?(i%2?'#747d6c':'#74685a'):i%4===1?'#788879':'#687875',
            lit?'lamp':'glass',.021);
          if(gallery)wall.panel(t-.014/bays,t+.014/bays,h,h+.154,'#b2a48a','solid',.025);
          if(front&&b.overhang!==0)wall.ledge(a-.04/bays,d+.04/bays,h-.023,h+.002,Math.min(b.overhang??.042,.042),'#b5a58f');
        }
        if(front&&i%3===0&&b.overhang!==0)wall.ledge(0,1,h+.197,h+.224,Math.min(b.overhang??.066,.066),plaster);
      }
    }
    if(pilot||!route&&i%4!==1)roofEdge(art,b.p,top+.023,pilot?.paint.trim??plaster,.041);
    if(pilot)drawLaadRoof(art,face,top,pilot);
    else if(route)drawRouteTerrace(art,paint,face,b.p,top,route);
    else if(tank){
      art.cylinder(...c,.085,.11,top+.007,i%2?'#676963':'#a39880',9);
      art.cylinder(...c,.094,.018,top+.113,'#7e7c6b',9);
    }
    if(i%9===0)yield;
  }
  paint.finish(art);
}

function* farasha(art:SiteArt) {
  const p=data.farasha,y=art.floor(...middle(p.p))-.04;
  art.prism(p.p,y,p.h,'#c0b19b','#aea38f');
  for(const face of walls(art,p.p).filter(f=>f.length>.45)){
    if(face.nx*.17-face.nz<.1)continue;
    streetShop(art,face,y+.02,27,true,undefined,true);
    fascia(face,'FARASHA CAFE',y+.41,'#6c8172','#e9d4a9');
    face.panel(.13,.87,y+.525,y+.661,'#75847e','glass',.025);
    const [x,,z]=face.point(.5,y,.22);
    art.glow(x,z,y+.37,1.52,3.9);
  }
  roofEdge(art,p.p,y+p.h,'#b7a88c',.052);
  yield;
}

function* kaman(art:SiteArt,variant:'south'|'north'|'east'|'west'='south') {
  const original=frame(data.paths.kaman);
  const gate={
    south:[original.x,original.z,-original.angle,original.w,original.d*.88,2.16,'#c8b69d','#e3d1ad'],
    north:[108.52,452.04,.19,2.48,.77,1.84,'#d3c7ae','#e1d2b5'],
    east:[...sideKaman.east.center,sideKaman.east.turn,2.17,.68,1.73,'#b4aa97','#dfd1b6'],
    west:[...sideKaman.west.center,sideKaman.west.turn,2.17,.74,1.83,'#c1b89a','#ded1af'],
  } satisfies Record<string,[number,number,number,number,number,number,string,string]>;
  const [x,z,turn,width,depth,height,body,trim]=gate[variant];
  const s=yard(art,x,z,turn),y=art.floor(x,z)+.079;
  const gap=width*(variant==='east'?.70:.65),wallTop=height-.19;
  const south=variant==='south';
  const paint=new OldCityPaint();
  for(const side of [-1,1]){
    const pier=width*.5-gap*.5;
    s.box(side*(gap/2+pier/2),0,pier,depth,wallTop,y,body);
    for(const h of [.025,.084,.775,.95])
      s.box(side*(gap/2+pier/2),0,pier+.045,depth+.05,.045,y+h*wallTop,trim);
    for(const v of [-depth*.52,depth*.52]){
      const [x,z]=s.at(side*width*.40,v);
      if(south){
        const a=side*(gap/2+.027),b=side*(width/2-.022);
        const face=v*1.019;
        paint.quad([s.point(a,face,y+.03),s.point(b,face,y+.03),
          s.point(b,face,y+1.02),s.point(a,face,y+1.02)],'lime','#f4ede1');
        const [px,pz]=s.at(side*width*.40,v*1.033);
        art.arch(px,pz,y+.310,pier*.65,height*.324,s.angle,'#e0c9a2',true);
      }
      const [nx,nz]=south?s.at(side*width*.40,v*1.046):[x,z];
      art.arch(nx,nz,y+.34,pier*.52,height*.30,s.angle,south?'#655748':'#807764',true);
      art.uplight(...s.at(side*width*.43,v*1.31),2.6,6.2);
    }
  }
  for(let i=0;i<20;i++){
    const u=-gap*.51+gap*1.02*i/20,v=-gap*.51+gap*1.02*(i+1)/20;
    const arch=(x:number)=>y+height*.53+height*.255*(1-Math.abs(x/(gap*.52))**1.62);
    const a=arch(u),b=arch(v);
    for(const side of [-1,1]){
      art.surface([s.point(u,side*depth*.5,a),s.point(v,side*depth*.5,b),
        s.point(v,side*depth*.5,y+wallTop),s.point(u,side*depth*.5,y+wallTop)],body);
      if(south)art.beam(s.point(u,side*(depth*.5+.012),a+.020),s.point(v,side*(depth*.5+.012),b+.020),.036,'#89755e');
      const border=south?.064:.042;
      art.beam(s.point(u,side*(depth*.5+.027),a+border),s.point(v,side*(depth*.5+.027),b+border),.071,trim);
      if(i%2===0)art.beam(s.point(u,side*(depth*.5+.035),a+.093),s.point(v,side*(depth*.5+.035),b+.093),.023,trim);
    }
    art.surface([s.point(u,-depth*.5,a),s.point(v,-depth*.5,b),s.point(v,depth*.5,b),s.point(u,depth*.5,a)],'#a79a83');
  }
  for(const [w,d,h,offset] of [[1.03,1.05,.063,0],[1.09,1.12,.057,.054],[1.02,1.06,.079,.111]])
    s.box(0,0,width*w,depth*d,h,y+wallTop+offset,trim);
  if(south){
    s.box(0,0,width*1.058,depth*1.095,.033,y+wallTop+.041,'#9c8064');
    paint.quad([s.point(-width*.49,-depth*.43,y+height+.004),s.point(width*.49,-depth*.43,y+height+.004),
      s.point(width*.49,depth*.43,y+height+.004),s.point(-width*.49,depth*.43,y+height+.004)],'terrace','#f5e4ce');
    for(const v of [-depth*.47,depth*.47])s.box(0,v,width*.994,.055,.054,y+height,trim);
    paint.finish(art);
  }else{
    for(let i=0;i<13;i++)s.box((i-6)*width*.073,0,.079,depth*.88,.055,y+height-.034,body);
  }
  yield;
}

function* chowk(art:SiteArt) {
  const x=62.8,z=480.02,y=art.floor(x,z)+.095,turn=.15;
  const s=yard(art,x,z,turn),garden=data.paths.clockGarden;
  art.grade(garden,.113,'#899575');
  art.path([s.at(0,-.74),s.at(0,2.01)],.35,.139,'#b7a98d');
  s.box(0,0,.95,.91,.216,y,'#8f8776');
  s.box(0,0,.78,.75,.72,y+.19,'#a8a08c');
  for(let row=0;row<5;row++)
    s.box(0,0,.81,.78,.026,y+.226+row*.112,row%2?'#a39a83':'#c0b7a1');
  const shaft=s.rectangle(0,0,.59,.57);
  art.prism(shaft,y+.89,.87,'#c8bda4','#bbb199');
  for(const h of [.87,1.21,1.57,1.87,2.21,2.44])
    s.box(0,0,h===1.21||h===1.57?.73:.66,h===1.21||h===1.57?.70:.64,.055,y+h,cream);
  for(const face of walls(art,shaft)){
    doorOn(art,face,.5,y+.94,.185,.246,cream,'#646a62','round');
    doorOn(art,face,.5,y+1.285,.186,.229,cream,'#7b7b69','round');
    for(const h of [1.22,1.58]){
      face.ledge(.04,.96,y+h,y+h+.025,.112,'#69685b');
      face.panel(.03,.97,y+h+.102,y+h+.122,'#68675c','metal',.128);
      for(let i=0;i<8;i++)face.panel(.10+i*.108,.141+i*.108,y+h+.020,y+h+.105,'#696a5c','metal',.13);
    }
  }
  const clockBox=s.rectangle(0,0,.55,.53);
  art.prism(clockBox,y+1.76,.46,'#d1c5aa','#d0c4aa');
  for(const face of walls(art,clockBox))clock(art,face,.5,y+2.02,.135,.022);
  art.prism(s.rectangle(0,0,.43,.43),y+2.265,.172,'#c4baa0');
  art.dome(x,z,.285,.218,y+2.48,'#bfb69e',false);
  art.cylinder(x,z,.030,.092,y+2.697,'#a99d80',8,.012);
  for(const [u,v] of [[-.65,.18],[.63,.13],[-.56,-.65],[.59,-.62]]){
    const p=s.at(u,v);
    art.uplight(...p,2.6,6.8);
    art.lamp(...p,art.floor(...p)+.177);
  }
  for(const side of [-1,1])for(let i=0;i<4;i++){
    const [u,v]=s.at(side*.66,.82+i*.24);
    art.rock(u,v,.128,.117,art.floor(u,v)+.12,i%2?'#7b8963':'#6a815b',i+side);
  }
  yield;
  const p=data.chowkMosque,f=frame(p.p),by=art.floor(f.x,f.z)-.045;
  art.prism(p.p,by,1.02,'#cbb398','#b5a992');
  const edge=edgeFacing(walls(art,p.p),1,.34),a=Math.atan2(edge.nx,edge.nz);
  edge.ledge(0,1,by+.87,by+1.05,.106,'#e0c9a8');
  for(let i=0;i<5;i++)doorOn(art,edge,(i+.5)/5,by+.19,Math.min(.43,edge.length*.14),.55,cream,'#746b5b','pointed',i===2);
  for(const t of [.075,.92]){
    const [x,,z]=edge.point(t,0,-.18);
    art.box(x,z,.37,.37,.54,by+.71,'#ccaf8f',a);
    art.cylinder(x,z,.163,.64,by+1.24,'#d4baa0',12,.130);
    art.cylinder(x,z,.205,.062,by+1.63,cream,12);
    art.cylinder(x,z,.117,.21,by+1.88,'#c5a78c',10,.105);
    art.dome(x,z,.130,.156,by+2.089,'#b58d72');
    art.cylinder(x,z,.019,.09,by+2.245,'#8e785d',6,.006);
  }
  const [mx,,mz]=edge.point(.53,0,.6);
  art.uplight(mx,mz,3.1,7.2);
}

function* nizamia(art:SiteArt) {
  const s=yard(art,105.58,495.94,-1.39);
  const stone='#c9c1ad',plaster='#e4dcc4',roof='#8e8d80',shadeStone='#a79b83';
  // Keep the west retaining wall behind the stalls. Only the central steps
  // descend onto the pedestrian street. The service entrance is on the south.
  const boundary=data.paths.nizamiaGround.slice();
  boundary[8]=s.at(4.34,-3.68);
  boundary[9]=s.at(-4.90,-3.68);
  // The rear corner rises above the street. Allow for the terrain mesh's
  // .36 setback while retaining the lower flight of steps at the front.
  const {low:bottom,high:crest}=art.gradeRange(boundary);
  const terrace=Math.max(s.grade(0,-3.68)+.373,crest-.36+.045),y=terrace-.024;
  const foot=Math.min(bottom-.08,terrace-.53);
  art.prism(boundary,foot,terrace-foot,'#937b66','#c8b99d',[],'ground');
  for(let i=1;i<boundary.length;i++){
    const [x,z]=boundary[i-1],[u,v]=boundary[i];
    const n=Math.ceil(Math.hypot(x-u,z-v)/.49);
    const point=(j:number,h:number):[number,number,number]=>[x+(u-x)*j/n,terrace+h,z+(v-z)*j/n];
    if(i===9)continue;
    for(let j=0;j<n;j++){
      const [a,g,b]=point(j,0);
      if(i===1&&j<2)continue;
      art.cylinder(a,b,.053,.238,g,plaster,6);
      art.beam(point(j,.056),point(j+1,.056),.112,'#b69e81',.074);
      art.beam(point(j,.154),point(j+1,.154),.088,'#617273',.032);
      art.beam(point(j,.206),point(j+1,.206),.026,plaster,.061);
    }
  }
  for(const side of [-1,1]){
    const end=side===1?4.34:4.90;
    const width=end-.44,mid=side*(.44+width/2);
    s.box(mid,-3.68,width,.084,.16,terrace,'#c4ad8f');
    for(const h of [-.08,.16,.285])s.box(mid,-3.68,width,.096,.024,terrace+h,plaster);
    for(let i=0;i<=9;i++){
      const u=side*(.44+i*width/9);
      s.box(u,-3.68,.085,.108,.34,terrace,plaster);
      s.box(u,-3.68,.106,.13,.025,terrace+.34,shadeStone);
      if(i<9)for(let j=1;j<6;j++)s.box(u+side*j*width/54,-3.68,.012,.025,.129,terrace+.163,'#424e50');
    }
    s.box(side*.46,-3.68,.136,.17,.5,terrace,'#c4a682');
    s.box(side*.46,-3.68,.171,.198,.036,terrace+.486,plaster);
    art.dome(...s.at(side*.46,-3.68),.072,.102,terrace+.522,plaster);
    art.beam(s.point(side*.388,-4.26,s.grade(0,-4.26)+.232),s.point(side*.388,-3.65,terrace+.096),.032,shadeStone,.038);
  }
  const pathLevel=s.grade(0,-4.29)+.13;
  for(let i=0;i<12;i++){
    const rise=(i+1)*(terrace-pathLevel)/12;
    s.box(0,-4.255+i*.05,.81,.051,rise+.043,pathLevel-.043,i%2?'#decdb3':'#d8c7ad');
  }
  s.box(0,-3.202,.84,.963,.014,terrace,'#ebd8b9');
  for(let i=0;i<3;i++)s.box(0,-2.887+i*.051,.693,.054,.037*(i+1),terrace+.012,stone);
  yield;
  // Align the connecting corridors with the inner faces of the two wings.
  const quarters=[
    s.rectangle(0,-2.00,5.22,1.12),
    s.rectangle(0,-.4275,.98,2.025),
    s.rectangle(0,1.19,5.78,1.21),
    s.rectangle(0,2.404,.86,1.218),
  ];
  for(const [i,p] of quarters.entries()){
    const h=i===3?.86:1.12;
    art.prism(p,y,h,i===0?stone:'#b7ab98',roof);
    roofEdge(art,p,y+h,plaster,.066);
    for(const face of walls(art,p)){
      // Omit the occluded elevations at the T joints.
      if((i===1||i===3)&&face.length<1)continue;
      const bays=Math.max(1,Math.min(15,Math.round(face.length/.33)));
      face.ledge(0,1,y+.542,y+.578,.057,plaster);
      for(let row=0;row<2;row++)for(let n=0;n<bays;n++){
        const t=(n+.5)/bays;
        if((i===0||i===2)&&face.length>4&&Math.abs(t-.5)*face.length<.57)continue;
        doorOn(art,face,t,y+.12+row*.436,Math.min(.226,face.length/bays*.74),row===0?.293:.323,
          plaster,window,'pointed',(n+row+i)%9===3);
      }
    }
    yield;
  }
  const center=s.rectangle(0,-2.41,.77,.70);
  art.prism(center,y,1.37,stone,plaster);
  const portal=edgeFacing(walls(art,center),-1,-.18);
  doorOn(art,portal,.5,y+.16,.53,.76,plaster,'#615d50','pointed',true);
  doorOn(art,portal,.5,y+.967,.285,.269,plaster,'#7f7f6d','pointed');
  for(const [u,v,r,h] of [[0,-2.35,.36,.46],[-2.26,-2.06,.212,.30],[2.26,-2.06,.212,.30]]){
    const [x,z]=s.at(u,v),drum=y+(u===0?1.37:1.12);
    s.box(u,v,r*1.83,r*1.82,.135,drum-.016,plaster);
    art.cylinder(x,z,r*.82,.138,drum+.095,stone,14,r*.83);
    art.dome(x,z,r,h,drum+.226,plaster);
    art.cylinder(x,z,r*.075,.10,drum+.226+h,shadeStone,8,.011);
    for(const side of [-1,1]){
      const [a,b]=s.at(u+side*r*.94,v-.16);
      art.cylinder(a,b,.046,.36,drum-.065,plaster,9,.035);
      art.dome(a,b,.056,.089,drum+.295,plaster);
    }
  }
  for(let i=0;i<29;i++){
    const u=(i-14)*.171;
    if(Math.abs(u)>.40)s.box(u,-2.558,.057,.062,.087,y+1.126,plaster);
  }
  fascia(portal,'NIZAMIA',y+.973,'#666f72','#dcccb5',.10);
  // Separate rear ranges follow the courtyard axes. The old diagonal
  // survey fragments cut through both the cross-wing and the perimeter.
  const ranges=[
    [-6.38,-.84,1.69,1.04,.68],[-6.48,1.23,1.68,1.93,.91],
    [-6.03,4.72,2.58,1.14,.83],[-3.14,4.93,2.19,1.11,.68],
    [1.29,5.07,3.13,1.16,.91],[5.41,.72,2.25,1.28,.79],[5.59,3.8,1.94,.87,.61],
  ];
  for(const [i,[u,v,w,d,h]] of ranges.entries()){
    const p=s.rectangle(u,v,w,d);
    art.prism(p,terrace,h,i%2?'#c7b395':'#c1b7a3',roof);
    roofEdge(art,p,terrace+h,plaster,.048);
    for(const face of walls(art,p)){
      const n=Math.floor(face.length/.298);
      face.ledge(0,1,terrace+h-.081,terrace+h-.049,.036,plaster);
      for(let j=0;j<n;j++)for(let row=0;row<2;row++){
        const sill=terrace+h*(row*.45+.086);
        if(j===Math.floor(n/2)&&!row&&face.length>1.5)
          doorOn(art,face,(j+.5)/n,terrace+.01,.177,h*.385,plaster,'#544740','round');
        else face.panel((j+.22)/n,(j+.78)/n,sill,sill+.24*h,'#455460',(j+i+row)%6===0?'window-light':'glass',.021);
      }
    }
    s.box(u+w*.24,v,.34,.21,.104,terrace+h,'#bcb398');
    s.box(u+w*.24,v,.38,.24,.028,terrace+h+.104,plaster);
    yield;
  }
  // Service drive from the south entrance, raised beds, shade courts.
  s.box(-5.95,-1.79,3.79,.532,.008,terrace,'#9d9687');
  s.box(-4.29,.85,.53,5.81,.01,terrace,'#9d9687');
  s.box(-.52,3.49,7.54,.52,.011,terrace,'#9d9687');
  s.box(3.35,1.14,.34,5.21,.012,terrace,'#e3d1b5');
  s.box(1.865,-2.984,3.29,.208,.009,terrace,'#e3d1b5');
  s.box(-2.235,-2.984,4.067,.208,.009,terrace,'#e3d1b5');
  s.box(3.35,-2.19,.34,1.59,.012,terrace,'#e3d1b5');
  s.box(3.75,-2.97,.72,.68,.044,terrace,'#e1c9aa');
  s.box(3.75,-2.97,.62,.58,.022,terrace+.044,'#7da45b');
  // Continuous sloped drive between the low road and the service gate.
  const low=s.grade(-8.53,-1.79)+.103,high=terrace+.008;
  art.surface([s.point(-8.53,-2.056,low),s.point(-7.785,-2.056,high),
    s.point(-7.785,-1.524,high),s.point(-8.53,-1.524,low)],'#9d9687');
  // Return the parapet to the two gate piers without leaving a break
  // on the skewed section of the southern boundary.
  for(const [v,end] of [[-2.056,-2.20],[-1.524,-1.253]]){
    s.box(-7.82,(v+end)*.5,.076,Math.abs(end-v),.212,terrace,stone);
    s.box(-7.82,(v+end)*.5,.094,Math.abs(end-v),.026,terrace+.212,plaster);
    art.surface([s.point(-8.53,v,low),s.point(-7.785,v,high),s.point(-7.785,v,low-.01)],shadeStone);
    art.beam(s.point(-8.53,v,low),s.point(-7.785,v,high),.048,plaster,.042);
    s.box(-7.80,v,.107,.107,.44,terrace,stone);
    s.box(-7.80,v,.144,.144,.034,terrace+.44,plaster);
  }
  for(const u of [-3.12,-1.62,1.62,3.12]){
    const [x,z]=s.at(u,-3.46);
    art.cylinder(x,z,.022,.39,terrace,'#345654',8,.014);
    art.cylinder(x,z,.047,.071,terrace+.39,'#ffe6b2',8,.052,'lamp');
    art.cylinder(x,z,.068,.059,terrace+.461,'#345654',8,.008);
    art.glow(x,z,terrace+.425,1.65,4.2);
    for(const offset of [-.15,.15])s.box(u+offset,-3.28,.041,.091,.051,terrace,'#574f48');
    s.box(u,-3.28,.394,.109,.021,terrace+.05,'#946544');
    s.box(u,-3.329,.394,.012,.067,terrace+.074,'#81583f');
  }
  for(const [u,v,w,d] of [[-1.64,-.41,1.79,1.62],[1.64,-.41,1.79,1.62],[-3.34,.02,1.03,4.34],
    [4.19,1.97,.91,.87],[5.76,2.38,1.78,1.39],[-1.71,2.47,2.15,.97],[1.67,2.47,2.07,.97],
    [-5.08,.86,.66,4.57],[-6.44,2.94,1.62,.87],[-1.21,4.91,1.15,1.55]]){
    s.box(u,v,w,d,.038,terrace,'#ded2b3');
    s.box(u,v,w-.081,d-.081,.017,terrace+.038,'#79a760');
    const count=Math.ceil(Math.max(w,d)/1.21);
    for(let j=0;j<count;j++){
      const t=(j+.5)/count-.5;
      const [x,z]=s.at(u+(w>d?t*w:0),v+(w>d?0:t*d));
      art.tree(x,z,1.46+.17*Math.cos(j+u),j%2?'#47804b':'#547a40');
    }
  }
  // Fabric roofs stand at street level, outside the raised compound.
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const u=side*(.74+.34*i),p=s.rectangle(u,-3.964,.305,.31);
    const g=s.grade(u,-3.964)+.132;
    art.prism(p,g-.019,.215,'#9c7754',shadeStone);
    const front=edgeFacing(walls(art,p),-1,-.18);
    front.panel(.063,.937,g+.046,g+.188,'#564642','solid',.012);
    for(let j=0;j<5;j++)front.panel(.08+j*.17,.22+j*.17,g+.066,g+.17,shade[(i+j)%shade.length],'solid',.021);
    s.box(u,-4.006,.332,.428,.03,g+.209,['#468088','#c68d42','#a1463f','#4b6891'][i%4]);
  }
}

export const oldCityBuilders:Record<OldCityKey,(art:SiteArt)=>Generator>={
  'old-city:0':art=>streetBlock(art,0),'old-city:1':art=>streetBlock(art,1),
  'old-city:2':art=>streetBlock(art,2),'old-city:3':art=>streetBlock(art,3),
  'old-city:4':art=>streetBlock(art,4),'old-city:5':art=>streetBlock(art,5),'old-city:6':art=>streetBlock(art,6),
  'old-city:laad':buildCharminarMarketGround,
  'old-city:farasha':farasha,'old-city:gulzar':buildGulzarHouz,'old-city:kaman':art=>kaman(art),
  'old-city:machli':art=>kaman(art,'north'),'old-city:kali':art=>kaman(art,'east'),'old-city:sher':art=>kaman(art,'west'),
  'old-city:chowk':chowk,'old-city:nizamia':nizamia,'old-city:devdi':art=>buildKhursheedJah(art,data.devdi.p,data.paths.devdiGround),
};

export function createOldCityActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage,signal?:AbortSignal) {
  if(site.key==='old-city:laad')return createMarketPedestrians(art,site.center,coverage,signal);
}
