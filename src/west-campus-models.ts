import { hospitalBadge } from './hospital-signs';
import { compoundGrounds } from './compound-grounds';

import { pointInPolygon, seededRandom } from './geo.mjs';
import { wideSteps, yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import { deckLight, towerCrane } from './tower-crane';
import { along, bench, railings, signAt, walk } from './southeast-art';
import healthSurvey from './health-city-survey.json';
import type { MapPoint } from './transit-data';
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
  hospital:{wall:'#c47b60',trim:'#dad5c4',glass:'#6d94a7',roof:'#aaa197',floor:.39,bands:2,light:'#e6d8b4'},
  teaching:{wall:'#cbbcad',trim:'#9a7663',glass:'#7a939e',roof:'#b6a997',floor:.37,bands:2,light:'#e6d8b4'},
  library:{wall:'#d8d8cc',trim:'#efebe2',glass:'#738891',roof:'#b3aaa2',floor:.38,bands:4,light:'#e2c6a0'},
  uoh:{wall:'#c6bbab',trim:'#daceb9',glass:'#727f81',roof:'#aba191',floor:.345,bands:2,light:'#e7c9a2'},
};
const profiles:Record<string,string>={
  'honer-aquantis':'aquantis','honer-vivantis':'vivantis','manjeera-diamond-towers':'diamond',
  'aparna-sarovar':'sarovar','aparna-sarovar-zenith':'zenith','aparna-sarovar-zicon':'zicon',
  'aparna-sarovar-towers':'sarovar','aparna-neo-mall':'gar','primark-cygnus':'cygnus','primark-inspira':'inspira',
  'my-home-sayuk':'sayuk','my-home-tridasa':'tridasa','manthan-school-tellapur':'school',
  'meru-international-school-tellapur':'school','tifr-hyderabad':'tifr',

  'my-home-avatar':'avatar','my-home-jewel':'jewel','my-home-raka':'raka','hallmark-vicinia':'vicinity',
  'rajapushpa-provincia':'provincia','sas-crown':'crown','the-trilight-kokapet':'trilight','lansum-elena':'elena',
  'gar-infobahn-kokapet':'gar','one-golden-mile':'gar','ncc-urban-one':'ncc','frontline-seven':'jewel',
  'malla-reddy-narayana-hospital':'hospital','malla-reddy-hospital-suraram':'teaching',
  'malla-reddy-mother-child-care':'teaching','meru-international-school-miyapur':'school',
  'genesis-international-school':'school','chaitanya-bharathi-gandipet':'cbit','mahatma-gandhi-institute-gandipet':'mgit',
  'uoh-library':'library',
};
const captions:Record<string,string>={
  'honer-aquantis':'HONER AQUANTIS','honer-vivantis':'HONER VIVANTIS','manjeera-diamond-towers':'MANJEERA DIAMOND',
  'aparna-sarovar':'APARNA SAROVAR','aparna-sarovar-zenith':'SAROVAR ZENITH','aparna-sarovar-zicon':'SAROVAR ZICON',
  'aparna-sarovar-towers':'SAROVAR TOWERS','aparna-neo-mall':'APARNA NEO MALL','primark-cygnus':'CYGNUS','primark-inspira':'PRIMARK INSPIRA',
  'my-home-sayuk':'MY HOME SAYUK','my-home-tridasa':'MY HOME TRIDASA','manthan-school-tellapur':'MANTHAN',
  'meru-international-school-tellapur':'MERU','tifr-hyderabad':'TIFR HYDERABAD',

  'my-home-avatar':'MY HOME AVATAR','my-home-jewel':'MY HOME JEWEL','my-home-raka':'MY HOME RAKA',
  'hallmark-vicinia':'VICINIA','rajapushpa-provincia':'PROVINCIA','sas-crown':'SAS CROWN',
  'the-trilight-kokapet':'THE TRILIGHT','lansum-elena':'ELENA','gar-infobahn-kokapet':'GAR INFOBAHN','one-golden-mile':'ONE GOLDEN MILE',
  'ncc-urban-one':'NCC URBAN ONE','frontline-seven':'FRONTLINE SEVEN','npci-puppalaguda':'NPCI',
  'malla-reddy-narayana-hospital':'MALLA REDDY NARAYANA','malla-reddy-hospital-suraram':'MALLA REDDY HOSPITAL',
  'malla-reddy-mother-child-care':'MOTHER AND CHILD CARE','meru-international-school-miyapur':'MERU',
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
function towerFacades(face:Wall,base:number,floors:number,p:Finish,index:number,underway:boolean) {
  const tall=floors>12;
  const bays=Math.min(tall?12:22,Math.max(2,Math.round(face.length/(tall?.45:.69))));
  for(let level=0;level<floors;level++){
    const y=base+level*p.floor,h=p.floor;
    const incomplete=underway&&level>=floors-(index%3+3);
    const tint=incomplete?'#929389':p.glass;
    if(tall){
      face.panel(.032,.968,y+h*.13,y+h*.78,tint,incomplete?'solid':'glass',.019);
      if(level%p.bands===0)face.ledge(.013,.987,y+h*.76,y+h*.90,.064,incomplete?'#aa9d88':p.trim);
      else face.panel(0,1,y+h*.79,y+h*.89,p.trim,'solid',.027);
    }
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays,w=(tall?.29:.33)/bays;
      if(!tall)face.panel(t-w,t+w,y+h*.26,y+h*.78,tint,'glass',.021);
      if(!incomplete&&(i*7+level*3+index)%17<3)
        face.panel(t-w,t+w,y+h*.30,y+h*.70,p.light,'window-light',.031);
    }
    if(!tall&&level%p.bands===0)face.panel(.01,.99,y+h*.18,y+h*.24,p.trim,'solid',.034);
  }
  if(tall)for(let i=1;i<bays;i++){
    const t=i/bays,w=.023/face.length;
    face.panel(t-w,t+w,base+.044,base+floors*p.floor-.04,p.trim,'metal',.036);
    if(i%4===0)face.ledge(t-w*2,t+w*2,base+.04,base+floors*p.floor-.08,.079,p.wall);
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
  for(const [i,block] of s.blocks.entries()){
    const f=block.f,h=f*p.floor;
    const mass=building(art,block,h,p.wall,p.roof);
    const {faces,y,top}=mass;
    for(const face of faces){
      if(face.length<.32)continue;
      towerFacades(face,y,f,p,i,s.construction===true);
      if(id==='uoh-library'&&face.length>1.2)arches(art,face,y,.13,'#e8e8df');
      if(id==='tifr-hyderabad'||id==='aparna-neo-mall'){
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
      if(name&&id!=='malla-reddy-hospital-suraram'&&id!=='malla-reddy-mother-child-care'){
        if(id==='my-home-sayuk'){
          const level=y+height+.155;
          face.ledge(.10,.90,level-.10,level+.062,.405,'#55483a');
          word(face,name,.5,level,Math.min(.021,face.length*.014),paper,false,.417,'lamp');
        }else if(id==='malla-reddy-narayana-hospital'){
          const level=y+.86;
          face.ledge(.10,.90,level-.213,level+.213,.124,'#284588');
          const side=face.textDirection;
          facadeMark(face,'MRNH',.5-side*.33,level,.38,.38,.138,paper,true,'MRNH');
          facadeMark(face,name,.5+side*.069,level,face.length*.614,.236,.14,'#fffef2',true,null);
        }else if(id==='aparna-neo-mall'){
          face.ledge(.62,.93,top-.82,top-.115,.109,'#243b71');
          facadeMark(face,name,.775,top-.466,face.length*.28,.58,.121,'#ffce12');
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
    if(id==='malla-reddy-hospital-suraram'&&i===0){
      for(const side of faces){
        if(side.length<1.15)continue;
        side.ledge(.045,.95,y+.37,y+.42,.078,'#c1c4c0');
        side.panel(.08,.46,y+.46,top-.081,'#5d8193','glass',.051);
        for(let j=1;j<=7;j++){
          const t=.08+j*.0475;
          side.panel(t-.009,t+.009,y+.44,top-.076,'#aabfc2','metal',.058);
        }
        for(let f=2;f<block.f;f++)side.panel(.078,.462,y+f*p.floor-.02,y+f*p.floor+.025,'#d2d3ca','solid',.062);
      }
      face.ledge(.50,.92,y+.48,y+.575,.14,'#546c72');
      label(face,'CENTRAL REGISTRATION',y+.536,'#ece5d2',.72);
      hospitalBadge(face,'MRIMS',.5,top-.61,.457,.395,.129);
      label(face,'MALLA REDDY HOSPITAL',top-.21,'#e9dfca',.69);
    }
    if(id==='malla-reddy-mother-child-care'&&i===0){
      face.ledge(.02,.99,y+.42,y+.49,.13,'#929b9b');
      face.panel(.1,.88,y+.52,top-.12,'#778f9b','glass',.043);
      for(let j=1;j<16;j++){
        const t=.10+j*.049;
        face.panel(t-.004,t+.004,y+.50,top-.12,'#b2bfc1','metal',.061);
        if(j%5===0)face.panel(t+.007,t+.035,y+1.02,y+1.22,'#dacdaf','window-light',.054);
      }
      word(face,'MOTHER & CHILD CARE',.60,y+.457,Math.min(.012,face.length*.009),'#eae0c9',false,.142,'lamp');
    }
    if(id==='malla-reddy-narayana-hospital'&&i===0){
      for(const t of [.10,.28,.72,.90])face.panel(t-.067,t+.067,y+.42,top-.063,'#b36a59','solid',.042);
      face.ledge(.57,.97,y+.45,y+.54,.28,'#454741');
      word(face,'EMERGENCY',.77,y+.495,Math.min(.015,face.length*.01),'#ffa597',false,.292,'lamp');
      const [x,,z]=face.point(.79,0,.91);
      const park=yard(art,x,z,Math.atan2(face.nx,face.nz));
      for(const u of [-.48,0,.48]){
        const at=park.at(u,0),g=art.floor(...at);
        art.box(...at,.19,.43,.19,g+.055,'#ece6d6',park.angle);
        art.box(...at,.195,.436,.031,g+.137,'#dc925e',park.angle);
        art.box(...park.at(u,.20),.15,.035,.095,g+.13,'#738d9c',park.angle,'glass');
        art.box(...at,.11,.065,.024,g+.25,'#a15046',park.angle,'lamp');
        for(const side of [-1,1])for(const axle of [-.123,.123])
          art.box(...park.at(u+side*.094,axle),.05,.065,.05,g+.024,'#424947',park.angle);
      }
    }
    roofEdge(art,block.p,top-.015,p.trim,.077);
    if(s.construction){
      const [x,z]=mass.f.at(-mass.f.w*.25,0);
      if(pointInPolygon(x,z,block.p)&&!block.holes?.some(h=>pointInPolygon(x,z,h)))
        deckLight(art,x,z,top,mass.f.angle);
    }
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
  amenities(art,s,academic||id.startsWith('malla-reddy-'));
  yield* compoundGrounds(art,id,name);
  if(academic)academicGrounds(art,id);
  if(s.construction){
    const first=s.blocks[0],f=frame(first.p),at=f.at(f.w*.36,0);
    towerCrane(art,...at,first.f*p.floor+1.77,f.angle+.6,'#b0965d',Math.min(4.8,f.w*1.3));
  }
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
function *cinema(art:SiteArt,s:Survey){
  const block=s.blocks[0],mass=building(art,block,2.47,'#e1ded2','#b5b4a9');
  const {faces,y,top}=mass,face=edgeFacing(faces,1,.03);
  const edgePoints:Ring=[.11,.32,.57,.81,.95].map(t=>{
    const [x,,z]=face.point(t,0,.63);
    return [x,z];
  });
  art.path(edgePoints,.31,.072,'#bab6a7');
  for(const t of [.02,.17,.88,.98]){
    const [x,,z]=face.point(t,0,.55);
    art.box(x,z,.075,.075,.21,art.floor(x,z),'#7a7771');
  }
  for(const side of faces){
    side.ledge(.015,.985,top-.081,top-.026,.057,'#d1cdbc');
    const random=seededRandom(Math.round(side.length*138));
    for(let i=0;i<202;i++){
      const x=.020+random()*.960,base=y+1.08+random()*1.25,w=(.013+random()*.022)/side.length;
      side.panel(x-w,x+w,base,base+.014+(i%3)*.01,i%3===0?'#b5afa0':'#c8c3b6','solid',.025);
    }
  }
  for(let i=0;i<29;i++){
    const a=.08+i*.031,b=a+.032;
    const curve=1.31*Math.sin(Math.min(1,(i+1)/12)*Math.PI/2);
    face.panel(a,b,y+.065,y+.071+curve,'#454e47','glass',.036);
    if(i>8&&i%8===2)face.panel(a+.005,b-.002,y+.11,y+1.14,'#ba9b5c','metal',.072);
  }
  canopy(art,face,y+1.38,.55,.31,'#e5ded0');
  label(face,'ALLU CINEMAS',y+1.615,'#c3a46e',.57);
  for(const [i,shed] of s.blocks.slice(1).entries()){
    const mass=building(art,shed,.86,'#989b96','#9d9f9c');
    const q=yard(art,mass.f.x,mass.f.z,-mass.f.angle);
    for(let k=-4;k<=4;k++)q.box(k*mass.f.w/11,0,.033,mass.f.d*.93,.027,mass.top,'#bbb9ac');
    canopy(art,edgeFacing(mass.faces,.2,-1),mass.y+.53,.6,.22);
    if(i===0)yield;
  }
  yield* compoundGrounds(art,'allu-cinemas');
}
function *mall(art:SiteArt,s:Survey){
  const mass=building(art,s.blocks[0],2.63,'#bbb5a8','#a8a49b');
  const {faces,y,top}=mass,face=edgeFacing(faces,0,1);
  for(const side of faces){
    side.panel(.023,.978,y+.11,y+.67,'#667e83','glass',.023);
    side.panel(.02,.98,y+.72,y+.83,'#696c69');
    side.ledge(.02,.98,top-.15,top-.079,.095,'#546e86');
  }
  face.panel(.04,.60,y+1.19,top-.17,'#b8b9b3');
  face.panel(.62,.97,y+.87,top-.18,'#526077');
  face.ledge(.65,.945,y+1.06,top-.35,.047,'#b16756');
  for(let i=0;i<9;i++){
    const x=.07+(i%5)*.095+(i>4?.021:0),h=y+(i>4?1.35:2.05);
    face.ledge(x,x+.063,h,h+.34,.058,['#b87b64','#69849a','#c0ad73'][i%3]);
    face.panel(x+.01,x+.054,h+.10,h+.295,['#d4b294','#879ba8','#8f686c'][i%3],'solid',.066);
  }
  canopy(art,face,y+.83,.39,.49);
  lobby(face,y,.69,'#516e78');
  face.ledge(.336,.661,top-.33,top+.198,.121,'#f4eee3');
  facadeMark(face,'GSM MALL',.499,top-.061,face.length*.294,.42,.135,'#eb6c28');
  label(face,'INOX',y+1.01,'#84a3ca',.265);
  label(face,'CENTRO',y+1.72,'#e2c389',.797);
  yield* compoundGrounds(art,'gsm-mall','GSM');
  const f=mass.f;
  for(const side of [-1,1])equipment(art,f,side*.83,.12,.57,.85,top,.18);
  yield;
}

function* healthCity(art:SiteArt) {
  // Keep the access-road and building clearances traced into the survey.
  for(const line of healthSurvey.boundary as Ring[]){
    for(let j=1;j<line.length;j++){
      const [x,z]=line[j-1],[a,b]=line[j],y=art.floor(x,z),v=art.floor(a,b);
      art.beam([x,y+.13,z],[a,v+.13,b],.20,'#ada896',.11);
      art.beam([x,y+.25,z],[a,v+.25,b],.04,'#c5beab',.143);
    }
    railings(art,line,.11,'#8a9189');
    along(line,2.10,([x,z],turn)=>art.box(x,z,.125,.133,.30,art.floor(x,z),'#b4af9e',turn));
    yield;
  }
  const gate=yard(art,-326.52,-1562.54,1.75),y=gate.grade(0,0);
  for(const u of [-1.17,1.17]){
    gate.box(u,0,.22,.43,.63,y,'#95958e');
    gate.box(u,.02,.25,.45,.087,y+.56,'#c5c4b8');
    art.lamp(...gate.at(u,-.20),y+.598);
  }
  gate.box(0,0,2.57,.28,.158,y+.567,'#d4cfc1');
  const front=edgeFacing(walls(art,gate.rectangle(0,0,2.57,.28)),1,0);
  word(front,'MALLA REDDY HEALTH CITY',.50,y+.60,.055,'#a85d54',false,.023,'lamp');
  const entranceWalk:Ring=[[-326.04,-1561.96],[-327.01,-1562.18],[-328.9,-1562.5],[-331.66,-1563.03]];
  litHospitalWalk(art,entranceWalk);
  signAt(art,-328.0,-1562.18,.18,.92,'VISITOR PARKING','#687b7c');
  const scrub:Ring=[[-359.11,-1568.04],[-355.35,-1567.88],[-352.26,-1568.26],[-349.58,-1569.06]];
  along(scrub,.56,([x,z],_,i)=>art.tree(x,z,.47+(i%4)*.10,'#75855c'));
  const drives:Ring[]=[
    [[-338.82,-1580.8],[-335.75,-1577.42],[-333.72,-1573.07]],
    [[-355.4,-1549.0],[-354.26,-1548.87],[-352.46,-1548.76],[-350.56,-1548.22]],
    [[-353.68,-1567.38],[-348.12,-1566.99],[-343.64,-1566.74]],
  ];
  for(const walkLine of drives)litHospitalWalk(art,walkLine);
  const field=oval(-351.1,-1574.65,6.12,5.76,36);
  art.grade(field,.05,'#8a9174');
  art.grade(oval(-351.1,-1574.65,5.54,5.19,36),.068,'#768665');
  art.grade(oval(-351.1,-1574.65,1.14,.67,20),.073,'#9f9776');
  art.path([...field,field[0]],.23,.074,'#a29278');
  const courts=yard(art,-358.69,-1554.39,.18);
  for(const u of [-.82,0,.82]){
    const ring=courts.rectangle(u,0,.71,1.33);
    art.grade(ring,.061,'#818a75');
    art.path([...ring,ring[0]],.018,.077,'#c0b9a1');
    art.path([courts.at(u-.34,0),courts.at(u+.34,0)],.017,.078,'#c0b9a1');
  }
  yield;
  for(const lot of healthSurvey.parking){
    const bus=lot.kind==='bus';
    for(const [outline,...holes] of lot.surface as Ring[][]){
      art.grade(outline,.047,bus?'#a99d81':'#a8a494',holes);
    }
    for(const [row,line] of (lot.rows as Ring[]).entries()){
      const depth=bus?.82:.39;
      along(line,bus?.49:.266,([x,z],turn,i)=>{
        const bay=yard(art,x,z,turn),ground=bay.grade(0,0);
        art.path([bay.at((bus?.49:.266)*.5,-depth*.48),bay.at((bus?.49:.266)*.5,depth*.48)],.015,.059,'#d2cbbb');
        if((i+row*3)%7===2)return;
        if(bus){art.parkBus(x,ground+.057,z,turn+Math.PI/2,'school',.67);return;}
        const body=['#a6a9a4','#657a89','#dad9ca','#9b7b6e','#68817a'][(i+row*2)%5];
        bay.box(0,0,.164,.342,.082,ground+.057,body);
        bay.box(0,-.012,.13,.186,.040,ground+.133,'#687d84');
        bay.box(0,depth*.432,.126,.018,.035,ground+.102,'#526775');
        for(const side of [-1,1])bay.box(side*.061,-depth*.431,.027,.016,.015,ground+.102,'#a76851');
      });
      yield;
    }
  }
  for(const block of healthSurvey.blocks){
    const ring=block.p as Ring,domed=block.kind==='dome';
    const profile=domed?finishes.library:finishes.school;
    const floors=domed?1:3;
    const mass=building(art,{p:ring,f:floors},domed?.43:floors*profile.floor,profile.wall,profile.roof);
    const {f,faces,y,top}=mass;
    if(domed){
      const radius=Math.min(f.w,f.d)*.41;
      art.cylinder(f.x,f.z,radius,.10,top,'#6d8395',24);
      art.dome(f.x,f.z,radius,.82,top+.11,'#88a1ab',false);
      const front=edgeFacing(faces,0,1);
      lobby(front,y,.28,'#72888a');
      canopy(art,front,y+.30,.48,.19,'#d1cec0');
    }else{
      for(const face of faces)towerFacades(face,y,floors,profile,0,false);
      const roof=yard(art,f.x,f.z,-f.angle);
      for(const u of [-.27,0,.27])roof.box(u*f.w,0,f.w*.19,f.d*.72,.035,top+.018,'#586b80');
      for(let j=1;j<12;j++)roof.box(0,(j-6)*f.d*.059,f.w*.73,.012,.008,top+.055,'#8598a0');
    }
    roofEdge(art,ring,top,profile.trim,.063);
    yield;
  }
  for(const at of [[-348.65,-1567.23],[-346.56,-1566.81],[-344.18,-1566.51]] as Ring){
    const q=yard(art,...at,.17),base=q.grade(0,0);
    q.box(0,0,.39,.15,.045,base+.059,'#a69b7f');
    bench(art,...q.at(0,-.17),q.turn);
  }
}
function litHospitalWalk(art:SiteArt,line:Ring){
  walk(art,line,.36,'#bdb6a5',.081);
  along(line,2.25,([x,z],turn)=>poleLight(art,x+Math.sin(turn)*.21,z-Math.cos(turn)*.21,.62));
}
export function drawWestSite(art:SiteArt,id:string){
  if(id==='malla-reddy-health-city')return healthCity(art);
  if(id==='uoh-idrc')return idrc(art);
  if(id==='uoh-amphitheatre')return amphitheatre(art);
  const s=surveys[id];
  return id==='npci-puppalaguda'?office(art,s):id==='allu-cinemas'?cinema(art,s):id==='gsm-mall'?mall(art,s):complex(art,s,id);
}
export function westCampusBuilder(art:SiteArt,_survey:unknown,site:CitySite) {
  return drawWestSite(art,site.id);
}

