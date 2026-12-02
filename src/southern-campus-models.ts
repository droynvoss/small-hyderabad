import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import type { MapPoint } from './transit-data';

type Building={p:Ring;h:number;holes?:Ring[]};

function pad(x:number,z:number,w:number,d:number,angle=0):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+(a*c+b*s)/2,z+(-a*s+b*c)/2]);
}

function brickWing(art:SiteArt,part:Building,index:number) {
  const f=frame(part.p),y=art.floor(f.x,f.z),top=y+part.h;
  const base=Math.min(y-.08,...exterior(part.p).map(p=>art.floor(...p)-.04));
  const brick=['#a9634e','#aa6554','#a86850','#b27257'][index%4];
  const facing='#d4c9b1',roof='#d9d8cc';
  art.prism(part.p,base,top-base,brick,roof,part.holes);
  for(const face of walls(art,part.p)){
    if(face.length<.22)continue;
    const bays=Math.max(1,Math.round(face.length/.59)),levels=part.h>.73?3:2;
    face.ledge(0,1,top-.10,top-.028,.075,facing);
    for(let level=0;level<levels;level++){
      const step=(part.h-.13)/levels,bottom=y+.10+level*step;
      for(let i=0;i<bays;i++){
        const a=(i+.18)/bays,b=(i+.81)/bays,lit=(i*3+level*7+index)%13<2;
        face.panel(a,b,bottom,bottom+step*.68,'#5d6c66','glass');
        if(lit)face.panel(a+.08/bays,b-.09/bays,bottom+.016,bottom+step*.54,'#dbc69c','window-light',.022);
        face.ledge(a-.04/bays,b+.04/bays,bottom-.031,bottom,.044,facing);
      }
    }
  }
  roofEdge(art,part.p,top+.035,'#c0b3a4',.055);
  if(f.w>2.3&&f.d>1.4&&!part.holes?.length){
    if(index%4===0)equipment(art,f,0,-.21,.64,.43,top+.025,.12);
    for(let i=1;i<5;i++)art.box(...f.at((i/5-.5)*f.w,0),.04,f.d*.55,.029,top+.009,'#b0b1a8',f.angle);
  }
}

export function* academyCampus(art:SiteArt,parts:Building[]) {
  for(const [i,part] of parts.entries()){
    brickWing(art,part,i);
    if(i%2===0)yield;
  }
  const route:Ring=[[187.8,1727.7],[186.8,1733.7],[185.8,1741.3],[183.5,1744.7],
    [174.6,1746.2],[168.7,1746.3],[166.8,1741.2],[164.3,1735.7]];
  art.path(route,.56,.10,'#c5b298');
  art.path([[185.5,1747],[185.0,1752],[180.1,1757.1],[178.7,1761.8],[180.1,1770]],.49,.104,'#cbb7a0');
  art.path([[155.4,1751.3],[161,1754.5],[167.5,1753.2],[171,1751.1],[175.4,1752.3]],.49,.102,'#c3aa93');
  const x=163.85,z=1728.35,turn=-.43,outer=oval(x,z,5.35,8.45,56,turn);
  art.grade(outer,.066,'#a78a73');
  art.grade(oval(x,z,4.60,7.68,56,turn),.083,'#829761');
  for(const inset of [.15,.30,.46,.60]){
    const ring=oval(x,z,5.33-inset,8.42-inset,56,turn);
    art.path([...ring,ring[0]],.018,.081,'#d9c4a6');
  }
  const pitch=pad(x,z,6.2,10.2,turn);
  art.path([...pitch,pitch[0]],.024,.093,'#cbd3ae');
  const cricket=oval(180.5,1720.55,7.9,8.65,44);
  art.grade(cricket,.063,'#a79c6e');
  art.grade(oval(180.5,1720.55,7.35,8.01,44),.077,'#a39c6f');
  art.grade(pad(180.0,1720.3,.39,2.46,-.08),.084,'#c1ad83');
  const poolX=183.26,poolZ=1737.55,poolAngle=-.48;
  art.grade(pad(poolX,poolZ,1.76,2.05,poolAngle),.110,'#ccbd9e');
  art.grade(pad(poolX,poolZ,1.36,1.59,poolAngle),.128,'#5f9da2');
  for(const dx of [-.34,0,.34])art.grade(pad(poolX+dx,poolZ-dx*.49,.025,1.39,poolAngle),.130,'#94c6c4');
  const pavilion=oval(168.86,1749.93,1.44,1.59,8,-.19),y=art.floor(168.86,1749.93);
  art.prism(pavilion,y+.54,.12,'#d3c8ad','#e4e1d6');
  for(const [x,z] of pavilion)art.cylinder(x,z,.044,.56,y,'#bdac91',8);
  for(const [x,z] of [...route,[181,1755.8],[177.8,1763.1],[168.8,1750],[191.2,1742.5]] as MapPoint[]){
    poleLight(art,x,z,.47);
    art.tree(x-.8,z+.65,.89,'#657b55');
  }
  const groves=[
    [154.6,1743.4,1.35,2.8,7],[166.0,1749.2,1.25,2.55,7],[175.1,1735.0,2.26,1.26,8],
    [173.6,1753.5,1.55,1.52,7],[186.9,1746.9,1.76,1.93,8],[193.5,1751.9,1.45,2.17,7],
    [184.5,1760.9,1.70,1.41,7],[178.6,1767.6,1.33,2.02,8],[191.3,1769.7,1.81,1.24,8],
  ];
  for(const [cx,cz,rx,rz,count] of groves){
    art.grade(oval(cx,cz,rx,rz,20),.066,'#849169');
    for(let i=0;i<count;i++){
      const angle=i*2.4,spread=.20+.75*Math.sqrt((i+.5)/count);
      const x=cx+Math.cos(angle)*rx*spread,z=cz+Math.sin(angle)*rz*spread;
      if(parts.some(({p})=>pointInPolygon(x,z,p)))continue;
      art.tree(x,z,.57+(i%4)*.14,i%3===0?'#75885a':'#627c58');
    }
  }
}

export function* infinityCampus(art:SiteArt,parts:Building[]) {
  const {p}=parts[0],f=frame(p),y=art.floor(f.x,f.z),roof=y+1.89;
  const base=Math.min(y-.11,...exterior(p).map(q=>art.floor(...q)-.09));
  art.prism(p,base,roof-base,'#c4c6c3','#d3d1c3');
  const sides=walls(art,p),front=edgeFacing(sides,1,0),side=edgeFacing(sides,0,-1);
  for(const face of sides){
    const frontWall=face===front;
    face.ledge(0,1,y+.90,y+1.04,.072,'#aeb3b0');
    const panels=Math.round(face.length/.70);
    for(let i=1;i<panels;i++){
      const t=i/panels,half=.011/face.length;
      face.panel(t-half,t+half,y+1.04,roof-.05,'#949b9a','metal');
    }
    if(frontWall||face===side){
      for(let i=0;i<Math.round(face.length/.86);i++){
        const d=Math.round(face.length/.86),a=(i+.14)/d,b=(i+.82)/d;
        face.panel(a,b,y+.39,y+.74,'#52646b','glass');
        if(i%4===1)face.panel(a,b,y+.42,y+.69,'#cbbb9b','window-light',.019);
      }
    }
  }
  const entrance=.81;
  front.ledge(entrance-.095,entrance+.095,y+.84,y+.93,.66,'#263c5c');
  front.panel(entrance-.065,entrance+.065,y+.10,y+.82,'#425969','glass',.023);
  for(const t of [entrance-.09,entrance+.09]){
    const [x,,z]=front.point(t,y,.57);
    const low=art.floor(x,z);
    art.box(x,z,.096,.11,y+.84-low,low,'#244264');
    art.uplight(x+.34,z,3.8,10);
  }
  word(front,'SKYROOT INFINITY CAMPUS',.49,roof-.19,.066,'#203550',false,.026);
  for(let i=0;i<13;i++){
    const [x,z]=f.at((i/13-.47)*f.w,0);
    art.box(x,z,.033,f.d*.95,.029,roof+.01,'#aeb0a9',f.angle);
  }
  equipment(art,f,-2.7,.5,1.25,1.1,roof+.04,.14);
  yield;

  const x=107.62,z=1642.04,ground=art.floor(x,z);
  const apron=oval(x,z,.94,.90,24);
  art.grade(apron,.075,'#a7aaa2');
  art.cylinder(x,z,.46,.091,ground+.065,'#6f7b7d',24);
  const blue='#244467',ivory='#e7e7df',height=ground+.155;
  art.profile(x,z,height,[[.17,0],[.174,.21],[.157,1.93],[.141,2.20]],blue,18);
  for(const [i,color] of ['#bc534b','#d9793f','#dbb450','#e6d3a4'].entries())
    art.cylinder(x,z,.161-i*.004,.050,height+2.00+i*.047,color,18,.157-i*.004);
  art.profile(x,z,height+2.185,[[.139,0],[.131,.83],[.123,1.15],[.109,1.34],[.075,1.50],[.019,1.61],[.003,1.62]],ivory,18);
  const wrap:Ring=[[x+.15,z-.13],[x+.15,z+.13],[x+.05,z+.13],[x+.05,z-.13]];
  const logo=edgeFacing(walls(art,wrap),1,0);
  for(const [i,letter] of [...'SKYROOT'].entries())
    word(logo,letter,.50,height+1.78-i*.181,.026,'#d8e3e7',false,.021);
  for(const dz of [-.51,.48])art.uplight(x+.35,z+dz,4.4,13);
  for(const [a,b] of [[106.57,1644.35],[106.4,1646.2],[106.33,1649.2]] as MapPoint[])poleLight(art,a,b,.47);
}

export function* imaratEntrance(art:SiteArt) {
  const x=308.3,z=1579.8,angle=.632;
  const c=Math.cos(angle),s=Math.sin(angle),y=art.floor(x,z);
  const p=(u:number,v:number,h:number):Point3=>[x+u*c+v*s,y+h,z-u*s+v*c];
  const apron=pad(x-.75,z-1.07,6.42,2.47,angle);
  art.grade(apron,.076,'#94968b');
  art.path([[305.61,1576.52],[306.87,1577.82],[308.3,1579.8]],.88,.083,'#93968c');
  const curve=(u:number)=>1.63-1.41*(u/4.35)**2;
  for(let i=0;i<34;i++){
    const a=(i/34-.5)*8.7,b=((i+1)/34-.5)*8.7;
    const [ax,,az]=p(a,0,0),[bx,,bz]=p(b,0,0);
    const h=Math.max(curve(a),art.floor(ax,az)-y+.075),j=Math.max(curve(b),art.floor(bx,bz)-y+.075);
    art.beam(p(a,-.01,h),p(b,-.01,j),i%2===0?.23:.227,i%3===0?'#bfc2ba':'#b2b6b0',.35);
  }
  for(const u of [-1.63,0,1.63]){
    const pair=Math.abs(u)<1?.39:.29;
    for(const side of [-1,1])art.beam(p(u+side*.11,0,-.06),p(u+side*pair,0,curve(u+side*pair)),.139,'#a2a9a6',.28);
    for(const h of [.57,1.02])art.beam(p(u-pair*h*.61,0,h),p(u+pair*h*.61,0,h),.10,'#9ba3a1',.27);
  }
  const slab=pad(x,z,4.55,.40,angle),face=edgeFacing(walls(art,slab),-s,-c);
  art.prism(slab,y+1.40,.28,'#d2cfc2','#c1c3b9');
  word(face,'RESEARCH CENTRE IMARAT',.5,y+1.543,.036,'#903d3e',false,.012);
  for(const u of [-2.7,2.7]){
    const [a,,b]=p(u,-.36,0);
    art.uplight(a,b,4,11);
  }
}
