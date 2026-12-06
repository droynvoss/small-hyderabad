import { buildCharminarMarketGround, createMarketPedestrians } from './charminar-market-ground';
import { buildGulzarHouz } from './charminar-gulzar-art';
import type { CitySite } from './city-site-places';
import { pointInPolygon } from './geo.mjs';
import { clock, doorOn, flutedColumn, wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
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
  devdi:Part;chowkMosque:Part;nizamia:Part[];farasha:Part;
};
const wallsColor=['#bcb6aa','#bcaa96','#c2b0a5','#b6bcb4','#c3b9a8','#b9aa91','#b3b0a6','#c5ae96'];
const roofColor=['#a7a298','#aba598','#ada397','#a0a399','#b1aa9d'];
const shade=['#a26754','#52786e','#7d8798','#a88349','#885f72','#8f765b','#546c80'];
const bangle=['#aa5e6e','#b99a57','#78958c','#b56749','#708ab2','#c57c86'];
const cream='#ddd0b5', lime='#c5b79e', window='#647573';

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

function* streetBlock(art:SiteArt,index:number) {
  const paint=new OldCityPaint();
  const parts=index===1?[...data.zones[index],...kamanInfill as unknown as Frontage[]]:data.zones[index];
  for(const [i,b] of parts.entries()){
    const c=middle(b.p),y=art.floor(...c)-.053,top=y+b.h;
    const pilot=laadFrontage(b.id);
    const route=b.h>=.43?routeFrontage(index,b.id,c,b.f,b.k):undefined;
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
    if(pilot)drawLaadFront(art,face,top,pilot);
    else if(route&&face.length>.26)drawRouteFront(art,paint,face,y,top,route,b.overhang??.14);
    else if(arcade)arcadeFacade(art,face,y,b.h,i);
    else if(b.h>.42&&face.length>.28&&b.k!=='lane')streetShop(art,face,y+.039,i+index,market,b.overhang,featured);
    const floors=Math.min(4,Math.floor(b.h/.30));
    for(const wall of faces){
      if(wall.length<.25)continue;
      const front=wall===face;
      if((pilot||route&&face.length>.26)&&front)continue;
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
    else if(b.h>.58&&i%3===0&&pointInPolygon(...c,b.p)){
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
    east:[116.35,467.14,1.68,2.08,.68,1.73,'#b4aa97','#dfd1b6'],
    west:[95.42,460.78,1.73,2.04,.74,1.83,'#c1b89a','#ded1af'],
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
  art.grade(data.paths.nizamiaGround,.109,'#b2a99c');
  // The west façade and the second cross-wing form an H around two tree courts.
  const turn=-1.39,cx=105.58,cz=495.94;
  const s=yard(art,cx,cz,turn),y=s.grade(0,0)-.046;
  const stone='#c9c1ad',plaster='#e4dcc4',roof='#8e8d80',shadeStone='#a79b83';
  const quarters=[
    s.rectangle(0,-2.00,5.22,1.12),
    s.rectangle(0,-.18,.98,2.65),
    s.rectangle(0,1.19,5.78,1.21),
    s.rectangle(0,2.39,.86,1.88),
  ];
  for(const [i,p] of quarters.entries()){
    const h=i===3?.86:1.12;
    art.prism(p,y,h,i===0?stone:'#b7ab98',roof);
    roofEdge(art,p,y+h,plaster,.066);
    for(const face of walls(art,p)){
      const bays=Math.max(1,Math.min(15,Math.round(face.length/.33)));
      face.ledge(0,1,y+.542,y+.578,.057,plaster);
      for(let row=0;row<2;row++)for(let n=0;n<bays;n++){
        const t=(n+.5)/bays;
        doorOn(art,face,t,y+.12+row*.436,Math.min(.226,face.length/bays*.74),row===0?.293:.323,
          plaster,window,'pointed',(n+row+i)%9===3);
      }
    }
    yield;
  }
  const facade=s.rectangle(0,-2.52,5.17,.12),center=s.rectangle(0,-2.41,.77,.70);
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
  const shopFront=edgeFacing(walls(art,facade),-1,-.18);
  for(let i=0;i<29;i++){
    const u=(i-14)*.171;
    if(Math.abs(u)>.40)s.box(u,-2.558,.057,.062,.087,y+1.126,plaster);
  }
  fascia(portal,'NIZAMIA',y+.973,'#666f72','#dcccb5',.10);
  for(const [u,v] of [[-1.38,-.61],[1.72,-.53],[-1.13,2.28],[1.76,2.42]])
    art.tree(...s.at(u,v),1.32,'#77845c');
  for(const u of [-2.03,-.87,.87,2.03]){
    const [x,z]=s.at(u,-2.92);
    art.glow(x,z,y+.47,2.3,9.5);
  }
  // The small stalls face the pedestrian way below the hospital frontage.
  for(const side of [-1,1])for(let i=0;i<6;i++){
    const u=side*(.49+.34*i),p=s.rectangle(u,-3.56,.301,.345);
    if(!pointInPolygon(...s.at(u,-3.56),data.paths.nizamiaGround))continue;
    const g=s.grade(u,-3.56);
    art.prism(p,g+.104,.205,'#95836a',shade[(i+3)%shade.length]);
    const front=edgeFacing(walls(art,p),shopFront.nx,shopFront.nz);
    streetShop(art,front,g+.076,i+22,false);
    s.box(u,-3.61,.326,.482,.033,g+.405,i%4===2?'#c2a45f':'#648695');
  }
  for(const part of data.nizamia){
    const c=middle(part.p),y=art.floor(...c)-.049;
    const dx=c[0]-cx,dz=c[1]-cz;
    const u=dx*Math.cos(turn)+dz*Math.sin(turn);
    const v=-dx*Math.sin(turn)+dz*Math.cos(turn);
    if(Math.abs(u)<3.62&&v>-3.30&&v<3.36)continue;
    art.prism(part.p,y,part.h,'#b9b0a1','#a3a498');
    roofEdge(art,part.p,y+part.h,lime,.041);
    yield;
  }
}

function* devdi(art:SiteArt) {
  const p=data.devdi,f=frame(p.p),s=yard(art,f.x,f.z,-f.angle),y=art.floor(f.x,f.z)-.04;
  const face=edgeFacing(walls(art,p.p),.27,-1);
  const [x,,z]=face.point(.5,y,.30),turn=Math.atan2(-face.nx,-face.nz);
  const entry=yard(art,x,z,turn),w=face.length;
  art.grade(data.paths.devdiGround,.114,'#919e78');
  art.path([entry.at(0,-.43),entry.at(0,-7.61)],.67,.139,'#c9bda4');
  art.prism(p.p,y,1.38,'#d4cbb8','#aca697');
  roofEdge(art,p.p,y+1.37,'#e2d8c0',.095);
  for(const wall of walls(art,p.p)){
    const bays=Math.min(8,Math.max(1,Math.round(wall.length/.45)));
    for(let i=0;i<bays;i++){
      doorOn(art,wall,(i+.5)/bays,y+.18,Math.min(.26,wall.length/bays*.63),.425,cream,'#858878','round',i%4===1);
      doorOn(art,wall,(i+.5)/bays,y+.777,Math.min(.244,wall.length/bays*.61),.361,cream,window,'round',i%5===2);
    }
    wall.ledge(0,1,y+.668,y+.717,.062,'#e3d8bf');
  }
  entry.box(0,-.065,w*.948,.65,.185,y,'#bdaf96');
  wideSteps(art,entry,0,-.90,w*.91,.176,.565,y,'#c7bba2',9);
  for(let i=0;i<6;i++){
    const c=entry.at(w*(i-2.5)*.163,-.27);
    flutedColumn(art,...c,y+.194,1.13,.062,'#dcd2ba','#e6dbc4');
    if(i%2===0)art.uplight(...entry.at(w*(i-2.5)*.163,-.80),2.6,6);
  }
  entry.box(0,-.13,w*.96,.63,.088,y+1.313,'#e7dcc5');
  entry.box(0,-.13,w*.984,.69,.057,y+1.401,'#d4c5aa');
  entry.box(0,-.13,w*.953,.64,.083,y+1.458,'#dfd3b8');
  for(let i=0;i<21;i++)entry.box(w*(i-10)*.042,-.451,.045,.041,.066,y+1.407,'#e7dcc5');
  const a=entry.point(-w*.441,-.47,y+1.538),b=entry.point(w*.441,-.47,y+1.538),tip=entry.point(0,-.47,y+1.75);
  art.surface([a,b,tip],'#cabea6');
  art.beam(a,tip,.051,'#eee2c7');
  art.beam(b,tip,.051,'#eee2c7');
  const p2=s.rectangle(0,0,f.w*.42,f.d*.44);
  art.prism(p2,y+1.37,.16,'#c9bfaa');
  for(const [u,v] of [[-1.12,-2.15],[1.10,-2.18],[-1.02,-5.31],[1.04,-5.4]]){
    const p=entry.at(u,v);
    if(pointInPolygon(...p,data.paths.devdiGround))poleLight(art,...p,.52);
  }
  yield;
}

export const oldCityBuilders:Record<OldCityKey,(art:SiteArt)=>Generator>={
  'old-city:0':art=>streetBlock(art,0),'old-city:1':art=>streetBlock(art,1),
  'old-city:2':art=>streetBlock(art,2),'old-city:3':art=>streetBlock(art,3),
  'old-city:4':art=>streetBlock(art,4),'old-city:5':art=>streetBlock(art,5),'old-city:6':art=>streetBlock(art,6),
  'old-city:laad':buildCharminarMarketGround,
  'old-city:farasha':farasha,'old-city:gulzar':buildGulzarHouz,'old-city:kaman':art=>kaman(art),
  'old-city:machli':art=>kaman(art,'north'),'old-city:kali':art=>kaman(art,'east'),'old-city:sher':art=>kaman(art,'west'),
  'old-city:chowk':chowk,'old-city:nizamia':nizamia,'old-city:devdi':devdi,
};

export function createOldCityActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage,signal?:AbortSignal) {
  if(site.key==='old-city:laad')return createMarketPedestrians(art,site.center,coverage,signal);
}
