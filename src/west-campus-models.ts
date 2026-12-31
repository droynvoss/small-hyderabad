import { healthCity, hospital } from './health-city';
import { compoundGrounds } from './compound-grounds';

import { cinema, mall } from './west-multiplexes';
import { pointInPolygon } from './geo.mjs';
import { wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { compoundCrane, openFloors } from './construction-frame';
import type { CitySite } from './city-site-places';
import { surveys, type Survey, type Block } from './west-campus-layout';
import { amphitheatre, idrc } from './uoh-west-models';

type Finish={wall:string;trim:string;glass:string;roof:string;floor:number;bands:number;light:string};
const warm='#ddc8a3';
const paper='#e4dcc9';
const glass='#617c88';
const finishes:Record<string,Finish>={
  aquantis:{wall:'#bdc1bb',trim:'#e5e2d7',glass:'#687b82',roof:'#a8aaa2',floor:.325,bands:4,light:warm},
  vivantis:{wall:'#c8c7be',trim:'#e5e1d1',glass:'#657b81',roof:'#aeb2a5',floor:.325,bands:3,light:warm},
  diamond:{wall:'#d0b9aa',trim:'#d99d90',glass:'#697c82',roof:'#b3aa9d',floor:.325,bands:3,light:warm},
  sarovar:{wall:'#c9b8a3',trim:'#dfcfaf',glass:'#738b94',roof:'#a8a297',floor:.325,bands:4,light:warm},
  zenith:{wall:'#d4c9b8',trim:'#f0e6d3',glass:'#749094',roof:'#b4ada1',floor:.325,bands:3,light:warm},
  zicon:{wall:'#a8aba7',trim:'#ddd4c5',glass:'#688390',roof:'#aaa89f',floor:.325,bands:5,light:warm},
  inspira:{wall:'#c5b9a4',trim:'#ece0ce',glass:'#71858a',roof:'#a8a597',floor:.325,bands:4,light:warm},
  cygnus:{wall:'#bb8f73',trim:'#eee1cb',glass:'#789195',roof:'#afaa9e',floor:.35,bands:2,light:warm},
  sayuk:{wall:'#b8a58f',trim:'#e5c79a',glass:'#6e838d',roof:'#b4a99d',floor:.325,bands:3,light:warm},
  tridasa:{wall:'#a2afb4',trim:'#cfd6d2',glass:'#617e91',roof:'#a8afb1',floor:.325,bands:4,light:warm},
  tifr:{wall:'#d7d6ca',trim:'#e3d2ad',glass:'#588d9f',roof:'#b1afa5',floor:.47,bands:3,light:'#dcd6b1'},

  avatar:{wall:'#c0b8a9',trim:'#ede3d2',glass:'#81929a',roof:'#bbb2a6',floor:.325,bands:2,light:warm},
  jewel:{wall:'#cbbfa8',trim:'#d8c5a4',glass:'#7c8990',roof:'#aea596',floor:.325,bands:3,light:warm},
  raka:{wall:'#b1aca8',trim:'#d8cfba',glass:'#617484',roof:'#b5ada1',floor:.325,bands:2,light:warm},
  vicinity:{wall:'#c0b0a0',trim:'#e0d0bb',glass:'#809094',roof:'#aba698',floor:.325,bands:3,light:warm},
  provincia:{wall:'#b7a689',trim:'#d2c4ab',glass:'#6d8993',roof:'#aaa899',floor:.325,bands:2,light:warm},
  crown:{wall:'#b4aba0',trim:'#d0b593',glass:'#566b7c',roof:'#a8a29c',floor:.406,bands:3,light:warm},
  trilight:{wall:'#a8a6a1',trim:'#c5bcb2',glass:'#576c7b',roof:'#9d9d99',floor:.37,bands:4,light:warm},
  elena:{wall:'#a88c75',trim:'#c2aa8e',glass:'#6d7981',roof:'#a99b87',floor:.34,bands:4,light:warm},
  gar:{wall:'#637b87',trim:'#c3c8c5',glass:'#527983',roof:'#9da6a7',floor:.395,bands:4,light:'#e0cfae'},
  ncc:{wall:'#c1b9a6',trim:'#d6cbb5',glass:'#68828e',roof:'#b0a590',floor:.326,bands:3,light:warm},
  school:{wall:'#c6bba9',trim:'#ded4c6',glass:'#6c8791',roof:'#aea69d',floor:.36,bands:2,light:'#dbca9e'},
  cbit:{wall:'#c5b18e',trim:'#ddd0b3',glass:'#748586',roof:'#a69c8a',floor:.37,bands:2,light:'#e8c995'},
  mgit:{wall:'#ded9c9',trim:'#a56a62',glass:'#798789',roof:'#b5ada0',floor:.39,bands:3,light:'#e2c9a3'},
  library:{wall:'#d8d8cc',trim:'#efebe2',glass:'#738891',roof:'#b3aaa2',floor:.38,bands:4,light:'#e2c6a0'},
  uoh:{wall:'#c6bbab',trim:'#daceb9',glass:'#727f81',roof:'#aba191',floor:.345,bands:2,light:'#e7c9a2'},
};
const profiles:Record<string,string>={
  'honer-aquantis':'aquantis','honer-vivantis':'vivantis','manjeera-diamond-towers':'diamond',
  'aparna-sarovar':'sarovar','aparna-sarovar-zenith':'zenith','aparna-sarovar-zicon':'zicon',
  'aparna-sarovar-towers':'sarovar','primark-cygnus':'cygnus','primark-inspira':'inspira',
  'my-home-sayuk':'sayuk','my-home-tridasa':'tridasa','manthan-school-tellapur':'school',
  'meru-international-school-tellapur':'school','tifr-hyderabad':'tifr',

  'my-home-avatar':'avatar','my-home-jewel':'jewel','my-home-raka':'raka','hallmark-vicinia':'vicinity',
  'rajapushpa-provincia':'provincia','sas-crown':'crown','the-trilight-kokapet':'trilight','lansum-elena':'elena',
  'gar-infobahn-kokapet':'gar','one-golden-mile':'gar','ncc-urban-one':'ncc','frontline-seven':'jewel',
  'meru-international-school-miyapur':'school',
  'genesis-international-school':'school','chaitanya-bharathi-gandipet':'cbit','mahatma-gandhi-institute-gandipet':'mgit',
  'uoh-library':'library',
};
const captions:Record<string,string>={
  'honer-aquantis':'HONER AQUANTIS','honer-vivantis':'HONER VIVANTIS','manjeera-diamond-towers':'MANJEERA DIAMOND',
  'aparna-sarovar':'APARNA SAROVAR','aparna-sarovar-zenith':'SAROVAR ZENITH','aparna-sarovar-zicon':'SAROVAR ZICON',
  'aparna-sarovar-towers':'SAROVAR TOWERS','primark-cygnus':'CYGNUS','primark-inspira':'PRIMARK INSPIRA',
  'my-home-sayuk':'MY HOME SAYUK','my-home-tridasa':'MY HOME TRIDASA','manthan-school-tellapur':'MANTHAN',
  'meru-international-school-tellapur':'MERU','tifr-hyderabad':'TIFR HYDERABAD',

  'my-home-avatar':'MY HOME AVATAR','my-home-jewel':'MY HOME JEWEL','my-home-raka':'MY HOME RAKA',
  'hallmark-vicinia':'VICINIA','rajapushpa-provincia':'PROVINCIA','sas-crown':'SAS CROWN',
  'the-trilight-kokapet':'THE TRILIGHT','lansum-elena':'ELENA','gar-infobahn-kokapet':'GAR INFOBAHN','one-golden-mile':'ONE GOLDEN MILE',
  'ncc-urban-one':'NCC URBAN ONE','frontline-seven':'FRONTLINE SEVEN','npci-puppalaguda':'NPCI',
  'meru-international-school-miyapur':'MERU',
  'genesis-international-school':'GENESIS','chaitanya-bharathi-gandipet':'CBIT','mahatma-gandhi-institute-gandipet':'MGIT',
  'uoh-library':'IGM LIBRARY','uoh-life-sciences':'LIFE SCIENCES','uoh-north-academic':'SCHOOL OF PHYSICS',
  'uoh-social-sciences':'SOCIAL SCIENCES','uoh-hostel-quarter':'RESEARCH HOSTELS','uoh-arts-communications':'S N SCHOOL',
};

function building(art:SiteArt,block:Block,height:number,wall:string,top:string) {
  const f=frame(block.p);
  const y=art.floor(f.x,f.z)+.065;
  const bottom=Math.min(y-.22,...block.p.map(([x,z])=>art.floor(x,z)-.08));
  art.prism(block.p,bottom,y+height-bottom,wall,top,block.holes);
  return {f,y,top:y+height,faces:walls(art,block.p)};
}
function label(face:Wall,name:string,y:number,color=paper,at=.5) {
  word(face,name,at,y,Math.min(.037,face.length/(name.length*5.1)),color,false,.048,'lamp');
}
function canopy(art:SiteArt,face:Wall,y:number,width=.46,extension=.27,edge=paper) {
  const a=.5-width/2,b=.5+width/2;
  face.ledge(a,b,y-.07,y,extension,edge);
  for(const t of [a+.02,b-.02]){
    const [x,,z]=face.point(t,0,extension-.055);
    const ground=art.floor(x,z);
    art.box(x,z,.083,.083,Math.max(.12,y-ground-.055),ground,edge);
    art.lamp(x,z,y-.035);
  }
  const entry=[face.point(a,0,extension+.09),face.point(b,0,extension+.09)];
  art.path(entry.map(([x,,z])=>[x,z]),.22,.076,'#bdb3a0');
}
function lobby(face:Wall,y:number,height:number,color=glass) {
  face.panel(.35,.65,y+.07,y+height,color,'glass',.023);
  face.panel(.38,.49,y+.1,y+height-.06,warm,'window-light',.03);
  face.panel(.51,.62,y+.1,y+height-.06,warm,'window-light',.03);
  for(const t of [.34,.50,.66])face.panel(t-.008,t+.008,y+.043,y+height+.041,paper,'metal',.035);
}
function towerFacades(face:Wall,base:number,floors:number,p:Finish,index:number,open=0) {
  const tall=floors>12;
  const bays=Math.min(tall?12:22,Math.max(2,Math.round(face.length/(tall?.45:.69))));
  const fitted=floors-open;
  for(let level=0;level<fitted;level++){
    const y=base+level*p.floor,h=p.floor;
    if(tall){
      face.panel(.032,.968,y+h*.13,y+h*.78,p.glass,'glass',.019);
      if(level%p.bands===0)face.ledge(.013,.987,y+h*.76,y+h*.90,.064,p.trim);
      else face.panel(0,1,y+h*.79,y+h*.89,p.trim,'solid',.027);
    }
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,w=(tall?.29:.33)/bays;
      if(!tall)face.panel(t-w,t+w,y+h*.26,y+h*.78,p.glass,'glass',.021);
      if((i*7+level*3+index)%17<3)
        face.panel(t-w,t+w,y+h*.30,y+h*.70,p.light,'window-light',.031);
    }
    if(!tall&&level%p.bands===0)face.panel(.01,.99,y+h*.18,y+h*.24,p.trim,'solid',.034);
  }
  if(tall)for(let i=1;i<bays;i++){
    const t=i/bays,w=.023/face.length;
    face.panel(t-w,t+w,base+.044,base+fitted*p.floor-.04,p.trim,'metal',.036);
    if(i%4===0)face.ledge(t-w*2,t+w*2,base+.04,base+fitted*p.floor-.08,.079,p.wall);
  }
}
function libraryFront(art:SiteArt,face:Wall,base:number,top:number) {
  // Taller white arches sit in front of the recessed reading-room glazing.
  if(face.length<.72)return;
  const [x,,z]=face.point(.5,0);
  const angle=Math.atan2(face.nx,face.nz),q=yard(art,x,z,-angle);
  const bays=Math.max(2,Math.min(7,Math.round(face.length/.68)));
  const width=face.length/bays;
  face.ledge(.016,.984,top-.185,top-.104,.085,'#deded2');
  for(let i=0;i<bays;i++){
    const t=(i+.5)/bays;
    const [a,,b]=face.point(t,0,.060),[c,,d]=face.point(t,0,.074);
    art.arch(a,b,base+.12,width*.85,.72,angle,'#eeece0',false,'architectural');
    art.arch(c,d,base+.145,width*.68,.617,angle,'#647d82',false,'glass');
    face.panel(t-.012,t+.012,base+.14,base+.614,'#d7d7cf','metal',.085);
    face.panel(t-.235/bays,t+.235/bays,base+.18,base+.38,'#dec48f','window-light',.084);
  }
  const forecourt=q.rectangle(0,.294,Math.min(3.87,face.length*.70),.54);
  art.grade(forecourt,.077,'#c2baaa');
  wideSteps(art,q,0,.51,Math.min(1.84,face.length*.44),.135,.30,art.floor(...q.at(0,.59))+.05,'#cbc2ae',5);
  for(const u of [-1,1]){
    const [a,b]=q.at(u*Math.min(1.78,face.length*.34),.44);
    art.uplight(a,b,2.0,7);
  }
}

function lifeSciencesSolar(art:SiteArt,block:Block,top:number) {
  const f=frame(block.p);
  // Keep the roof arrays off the parapets and clear of the open courtyards.
  for(let u=-f.w*.43;u<f.w*.43;u+=.57)for(let v=-f.d*.43;v<f.d*.43;v+=.30){
    if(Math.sin(u*4.8+v*.60)+Math.sin(v*4.1)<-.35)continue;
    const corners=[f.at(u-.25,v-.11),f.at(u+.25,v-.11),f.at(u+.25,v+.11),f.at(u-.25,v+.11)];
    if(!corners.every(([x,z])=>pointInPolygon(x,z,block.p)&&!block.holes?.some(h=>pointInPolygon(x,z,h))))continue;
    const [x,z]=f.at(u,v);
    art.box(x,z,.50,.22,.023,top+.026,'#536d73',f.angle,'metal');
    for(const offset of [-.13,0,.13])art.box(...f.at(u+offset,v),.010,.22,.005,top+.049,'#7e9397',f.angle,'metal');
  }
}

function arches(art:SiteArt,face:Wall,base:number,level:number,color:string) {
  const bays=Math.min(12,Math.max(3,Math.round(face.length/.70)));
  const angle=Math.atan2(face.nx,face.nz);
  for(let j=0;j<bays;j++){
    const t=(j+.5)/bays,w=face.length/bays*.72;
    const [x,,z]=face.point(t,base,.061);
    art.arch(x,z,base+level,w,.36,angle,color,false);
    const [a,,b]=face.point(t,base,.072);
    art.arch(a,b,base+level+.037,w*.76,.276,angle,glass,false,'glass');
  }
}
function amenities(art:SiteArt,s:Survey,includePlanting=false) {
  for(const [x,z,w,d] of s.pools??[]){
    art.grade(oval(x,z,w+.14,d+.095,18),.065,'#beaf96');
    art.water(oval(x,z,w,d,18),.09,'#4a9297');
    art.lamp(x+w-.10,z,art.floor(x,z)+.16);
  }

  for(const [x,z,w,d] of s.fields??[]){
    const q=yard(art,x,z,0),court=q.rectangle(0,0,w,d);
    art.grade(court,.06,'#819071');
    for(const u of [-w/4,w/4])art.path([q.at(u,-d*.45),q.at(u,d*.45)],.019,.082,'#ddd5b9');
    art.path([q.at(-w*.47,0),q.at(w*.47,0)],.018,.081,'#dad4bc');
    for(const side of [-1,1])poleLight(art,x+side*w*.57,z,.59);
  }
  if(!includePlanting)return;
  for(const [x,z,w,d] of s.planting??[]){
    art.grade(oval(x,z,w,d,13),.053,'#87936b');
    for(const u of [-.63,0,.63])art.tree(x+w*u,z,.46+(.62-Math.abs(u))*.46,'#71865f');
  }
  if(s.fountain){
    const [x,z]=s.fountain,y=art.floor(x,z);
    art.cylinder(x,z,.42,.105,y,'#cbcabc',24);
    art.cylinder(x,z,.35,.01,y+.105,'#658a92',24);
    art.cylinder(x,z,.028,.19,y+.097,'#c4d9cf',8);
    art.lamp(x,z,y+.16);
  }
}
const collegeGrounds={
  'chaitanya-bharathi-gandipet':{
    field:[[-1551.70,160.16],[-1564.42,156.65],[-1567.31,167.12],[-1554.59,170.63]] as Ring,
    edge:[[-1565.66,159.45],[-1567.75,167.25],[-1555.12,170.97]] as Ring,
    courts:[[[-1549.53,163.29],[-1545.18,164.33],[-1544.57,161.77],[-1548.93,160.74]]] as Ring[],
  },
  'mahatma-gandhi-institute-gandipet':{
    field:[[-1522.91,169.18],[-1513.73,174.77],[-1506.84,167.19],[-1512.68,162.26],[-1515.07,160.86],[-1517.32,160.38]] as Ring,
    edge:[[-1522.6,169.91],[-1513.67,175.38],[-1506.40,167.64]] as Ring,
    courts:[
      [[-1515.07,160.86],[-1513.39,161.89],[-1511.88,159.10],[-1513.31,158.27]],
      [[-1512.68,162.26],[-1511.23,163.26],[-1509.55,160.32],[-1510.86,159.52]],
    ] as Ring[],
  },
};
function academicGrounds(art:SiteArt,id:keyof typeof collegeGrounds) {
  const {field,edge,courts}=collegeGrounds[id],f=frame(field);
  art.grade(field,.083,'#b3a47e');
  const square=yard(art,f.x,f.z,-f.angle);
  art.grade(square.rectangle(0,0,.36,2.07),.097,'#a18a68');
  for(const v of [-.94,.94]){
    art.path([square.at(-.18,v),square.at(.18,v)],.022,.11,'#ddd3bb');
    for(const u of [-.033,0,.033]){
      const at=square.at(u,v);
      art.box(...at,.014,.014,.118,art.floor(...at)+.099,'#dbcaad');
    }
  }
  art.path(edge,.28,.084,'#b4b5a1');
  for(const point of edge)poleLight(art,...point,.68);
  for(const court of courts){
    art.grade(court,.083,'#839381');
    const f=frame(court),at=[f.at(0,f.d*.41),f.at(0,-f.d*.41)] as Ring;
    art.path([...court,court[0]],.022,.094,'#d8d7c2');
    art.path(at,.025,.092,'#d8d7c2');
  }
}
function *complex(art:SiteArt,s:Survey,id:string){
  const name=captions[id],p=finishes[profiles[id]??'uoh'];
  const front=s.front??[0,1];
  let highest=-Infinity;
  for(const [i,block] of s.blocks.entries()){
    const f=block.f,h=f*p.floor;
    const open=s.construction?3+i%3:0;
    const mass=building(art,block,h-open*p.floor,p.wall,p.roof);
    const {faces,y,top}=mass;
    if(open){
      openFloors(art,block.p,top,y+h,open,i);
      highest=Math.max(highest,y+h);
    }
    for(const face of faces){
      if(face.length<.32)continue;
      towerFacades(face,y,f,p,i,open);
      if(id==='uoh-library'&&face.length>1.2)arches(art,face,y,.13,'#e8e8df');
      if(id==='tifr-hyderabad'){
        face.panel(.06,.94,y+h*.43,top-.095,p.glass,'glass',.042);
        const bays=Math.max(4,Math.round(face.length/.31));
        for(let n=1;n<bays;n++){
          const t=n/bays,w=.014/face.length;
          face.panel(t-w,t+w,y+h*.43,top-.092,'#aab4b2','metal',.05);
          if(n%4===1)face.panel(t+w,t+1/bays-w,y+h*.56,top-.15,p.light,'window-light',.047);
        }
      }
    }
    const face=edgeFacing(faces,...front);
    if(i===0){
      const height=f>12?.49:.35;
      lobby(face,y,height,p.glass);
      canopy(art,face,y+height+.055,.44,f>12?.28:.23);
      if(name){
        if(id==='my-home-sayuk'){
          const level=y+height+.155;
          face.ledge(.10,.90,level-.10,level+.062,.405,'#55483a');
          word(face,name,.5,level,Math.min(.021,face.length*.014),paper,false,.417,'lamp');
        }else{
          const level=id==='uoh-library'?.93:f>12?.695:.57;
          if(name==='MERU'){
            // Miyapur's lobby faces into a recessed court. Put the identity
            // on the west wing facing the entrance road, clear of both returns.
            const miyapur=id==='meru-international-school-miyapur';
            const wall=miyapur?edgeFacing(faces,-1,0):face;
            const middle=miyapur?top-.29:y+level;
            wall.ledge(.29,.71,middle-.147,middle+.147,.108,'#f4eee0');
            facadeMark(wall,name,.5,middle,wall.length*.4,.256,.123,'#234865');
          }else label(face,name,y+level);
        }
      }
      if(id==='uoh-library')libraryFront(art,face,y,top);
    }
    if(id==='mahatma-gandhi-institute-gandipet'&&i===0){
      arches(art,face,y,.51,'#e7e1cc');
      label(face,'MGIT',top+.06,'#d5c3ad');
    }
    if(open){yield;continue;}
    roofEdge(art,block.p,top-.015,p.trim,.077);
    if((id==='uoh-life-sciences'||id==='uoh-library')&&i===0)lifeSciencesSolar(art,block,top);
    else {
      const w=Math.min(.72,mass.f.w*.3),d=Math.min(.60,mass.f.d*.3);
      const corners=[mass.f.at(-w*.56,-d*.60),mass.f.at(w*.56,-d*.60),
        mass.f.at(w*.56,d*.60),mass.f.at(-w*.56,d*.60)];
      if(corners.every(([x,z])=>pointInPolygon(x,z,block.p)&&!block.holes?.some(h=>pointInPolygon(x,z,h))))
        equipment(art,mass.f,0,0,w,d,top,.135);
    }
    yield;
  }
  const academic=id==='chaitanya-bharathi-gandipet'||id==='mahatma-gandhi-institute-gandipet';
  amenities(art,s,academic);
  yield* compoundGrounds(art,id,name);
  if(academic)academicGrounds(art,id);
  if(s.construction)compoundCrane(art,id,highest);
}
function *office(art:SiteArt,s:Survey){
  const block=s.blocks[0],mass=building(art,block,2.33,'#8b817a','#a6a69c');
  const {faces,y,top}=mass;
  for(const face of faces){
    face.panel(.028,.973,y+1.14,top-.11,'#536d89','glass',.031);
    const bays=Math.round(face.length/.31);
    for(let i=1;i<bays;i++){
      const t=i/bays,w=(i%4===0?.049:.019)/face.length;
      const low=y+1.20+(i%3)*.113;
      face.ledge(t-w,t+w,low,top-.11,i%4===0?.102:.064,i%3===0?'#c5c2ba':'#8d9aa1');
      if(i%5===1)face.panel(t+w,t+1/bays-w,y+1.35,top-.32,'#e1c79b','window-light',.038);
    }
    for(const band of [1.47,1.81])face.panel(.035,.96,y+band,y+band+.025,'#5b6368','metal',.042);
    face.ledge(0,1,top-.12,top-.052,.185,'#a45543');
  }
  const front=edgeFacing(faces,0,-1);
  front.ledge(.435,.845,y+.813,y+1.106,.081,'#eeeae0');
  facadeMark(front,'NPCI',.64,y+.96,front.length*.375,.228,.096,'#24477a');
  lobby(front,y,.58);
  canopy(art,front,y+.70,.4,.26,'#b0a48d');
  const f=mass.f,q=yard(art,f.x,f.z,-f.angle);
  q.box(0,0,f.w*.71,f.d*.56,.27,top,'#aaa69e');
  yield* compoundGrounds(art,'npci-puppalaguda','NPCI');
  yield;
}
export function drawWestSite(art:SiteArt,id:string){
  if(id==='malla-reddy-health-city')return healthCity(art);
  if(id.startsWith('malla-reddy-'))return hospital(art,id,surveys[id]);
  if(id==='uoh-idrc')return idrc(art);
  if(id==='uoh-amphitheatre')return amphitheatre(art);
  const s=surveys[id];
  return id==='npci-puppalaguda'?office(art,s):id==='allu-cinemas'?cinema(art,s):id==='gsm-mall'||id==='aparna-neo-mall'?mall(art,s,id):complex(art,s,id);
}
export function westCampusBuilder(art:SiteArt,_survey:unknown,site:CitySite) {
  return drawWestSite(art,site.id);
}

