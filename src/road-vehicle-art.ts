import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Point = [number, number, number];
type Ring = [z: number, halfWidth: number, top: number, bottom: number, bevel: number];
type Part = { geometry: T.BufferGeometry; color: string };

const tire = '#343836', hub = '#8c9290', inset = '#5c6464';
const glass = '#344c54', highlight = '#627d82', black = '#303736';
const lamp = '#fff0cb', tail = '#a03632';

function painted(parts: Part[]) {
  const color = new T.Color();
  const pieces = parts.map(({geometry, color: swatch}) => {
    const piece = geometry.index ? geometry.toNonIndexed() : geometry;
    if (piece !== geometry) geometry.dispose();
    piece.deleteAttribute('uv');
    const rgb = new Float32Array(piece.attributes.position.count * 3);
    color.set(swatch);
    for (let i = 0; i < rgb.length; i += 3) color.toArray(rgb,i);
    piece.setAttribute('color', new T.BufferAttribute(rgb,3));
    return piece;
  });
  const geometry = mergeGeometries(pieces)!;
  pieces.forEach(piece => piece.dispose());
  return geometry;
}

function faces(points: Point[], color: string): Part {
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points.flat(),3));
  geometry.computeVertexNormals();
  return {geometry,color};
}

function panel(a: Point,b: Point,c: Point,d: Point,color: string) {
  return faces([a,b,c,a,c,d],color);
}

function box(w: number,h: number,l: number,x: number,y: number,z: number,color: string): Part {
  return {geometry:new T.BoxGeometry(w,h,l).translate(x,y,z),color};
}

function shell(rings: Ring[], color: string) {
  const vertices = rings.map(([z,w,h,b,e]): Point[] => [
    [-w+e,b,z],[w-e,b,z],[w,b+e,z],[w,h-e,z],
    [w-e,h,z],[-w+e,h,z],[-w,h-e,z],[-w,b+e,z],
  ]);
  const points: Point[] = [];
  for (let i=0;i<vertices.length-1;i++) {
    for(let j=0;j<8;j++) {
      const k=(j+1)%8;
      const [a,b,c,d]=[vertices[i][j],vertices[i][k],vertices[i+1][k],vertices[i+1][j]];
      points.push(a,b,c,a,c,d);
    }
  }
  const back=vertices[0],front=vertices.at(-1)!;
  for(let i=1;i<7;i++) points.push(back[0],back[i+1],back[i],front[0],front[i],front[i+1]);
  return faces(points,color);
}

function sidePanel(s: number,z0: number,z1: number,low0: number,low1: number,high0: number,high1: number,
  width0: number,width1: number,color: string,top0=width0,top1=width1) {
  const a: Point=[s*width0,low0,z0],b: Point=[s*width1,low1,z1];
  const c: Point=[s*top1,high1,z1],d: Point=[s*top0,high0,z0];
  return s>0?panel(a,d,c,b,color):panel(a,b,c,d,color);
}

function wheels(axles: number[],width: number,radius: number,thickness: number,detail: boolean) {
  const parts: Part[]=[];
  for(const z of axles)for(const s of [-1,1]){
    for(const [size,depth,offset,color] of [[radius,thickness,-thickness*.42,tire],
      [radius*.59,.004,thickness*.11,hub],[radius*.22,.005,thickness*.21,inset]] as const) {
      if(!detail&&color===inset)continue;
      const geometry=new T.CylinderGeometry(size,size,depth,detail?16:8)
        .rotateZ(Math.PI/2).translate(s*(width+offset),radius,z);
      parts.push({geometry,color});
    }
  }
  return parts;
}

function skirt(s: number,z0: number,z1: number,x: number,skirtY: number,top: number,
  axles: number[],wheel: number,color: string) {
  const cuts=[z0,z1];
  for(const axle of axles)for(let i=0;i<=8;i++)cuts.push(axle+wheel*Math.cos(i*Math.PI/8));
  cuts.sort((a,b)=>a-b);
  const bottom=(z:number)=>{
    const d=Math.min(...axles.map(axle=>Math.abs(axle-z)));
    return d>wheel?skirtY:Math.max(skirtY,wheel*.92+Math.sqrt(wheel*wheel-d*d));
  };
  return cuts.slice(1).map((z,i)=>sidePanel(s,cuts[i],z,bottom(cuts[i]),bottom(z),top,top,x,x,color));
}

// The shells follow Indian-market dimensions in scene units (one unit is about 10 m).
// Each prototype uses one coloured body and one neutral detail mesh for instancing.
const carProfiles=[
  {length:.386,width:.1735,height:.152,wheelbase:.245,tailRise:.40,rearFoot:-.438,rearTop:-.33,frontTop:.11},
  {length:.3655,width:.162,height:.1675,wheelbase:.2435,tailRise:.54,rearFoot:-.446,rearTop:-.39,frontTop:.15},
  {length:.3995,width:.1735,height:.1525,wheelbase:.245,tailRise:.51,rearFoot:-.335,rearTop:-.23,frontTop:.076},
];

export function createCarGeometry(variant: number,detailed: boolean) {
  const {length:l,width,height:h,wheelbase,tailRise,rearFoot,rearTop,frontTop}=carProfiles[variant];
  const w=width*.5,r=.029,e=.008;
  const axles=[-wheelbase*.5,wheelbase*.5];
  const rear=l*rearFoot,nose=l*.5,front=l*.225;
  const sill=h*.566;
  const sections:Ring[]=[[-nose,w*.88,h*tailRise,.041,e],[-nose*.88,w*.965,sill*.99,.047,e],
    [rear,w*.98,sill,.050,e],[front,w,sill,.050,e],[nose*.82,w*.97,sill*.91,.045,e],
    [nose,w*.84,h*.422,.037,e]];
  const body=[shell(sections,'#ffffff')];
  const trim=wheels(axles,w*.987,r,.019,detailed);
  const rz=l*rearTop,fz=l*frontTop,roofW=w*.71,lowW=w*.88;
  body.push(shell([[rear,lowW,sill+.005,sill-.008,.004],[rz,roofW,h*.984,sill,.006],
    [fz,roofW,h,sill,.006],[front,lowW,sill+.004,sill-.008,.004]],'#ffffff'));
  for(const s of [-1,1]) {
    body.push(...skirt(s,-nose*.83,nose*.83,w*.977,.023,.061,axles,.032,'#e5e5e5'));
    const low=sill+.005,high=h-.011;
    const rearGlass: Point=[s*(lowW+.001),low,rear+.013];
    const rearTopGlass: Point=[s*(roofW+.001),high,rz+.006];
    const frontTopGlass: Point=[s*(roofW+.001),high,fz-.005];
    const frontGlass: Point=[s*(lowW+.001),low,front-.010];
    const points=[rearGlass,rearTopGlass,frontTopGlass,frontGlass];
    trim.push(s>0?panel(...points as [Point,Point,Point,Point],glass):panel(frontGlass,frontTopGlass,rearTopGlass,rearGlass,glass));
    trim.push(box(.038,.012,.006,s*w*.54,h*.41,nose+.0006,lamp),
      box(.034,.014,.005,s*w*.58,h*.40,-nose-.0006,tail));
    if(!detailed)continue;
    const division=l*.016;
    trim.push(sidePanel(s,division,division+.004,low,low,high,high,lowW+.0018,lowW+.0018,black,roofW+.0018,roofW+.0018),
      box(.005,.008,.019,s*(w*.945),sill+.010,front*.95,black),
      box(.018,.015,.019,s*(w+.009),sill+.009,front*.91,'#606a68'),
      box(.003,.004,.015,s*w,sill-.012,division-.013,'#79827a'),
      box(.003,.004,.014,s*w,sill-.012,division-.070,'#79827a'));
  }
  const glassBase=sill+.003,glassTop=h-.009;
  trim.push(panel([-lowW*.91,glassBase,front+.001],[lowW*.91,glassBase,front+.001],
    [roofW*.91,glassTop,fz+.008],[-roofW*.91,glassTop,fz+.008],highlight),
  panel([lowW*.89,glassBase,rear-.001],[-lowW*.89,glassBase,rear-.001],
    [-roofW*.87,glassTop-.002,rz-.008],[roofW*.87,glassTop-.002,rz-.008],glass));
  trim.push(box(w*1.07,.019,.006,0,.045,nose+.001,black),box(.026,.008,.003,0,.036,-nose-.004,'#e1d8b6'));
  if(detailed)trim.push(box(.024,.008,.004,0,.042,nose+.005,'#e1d8b6'),
    box(.076,.0025,.003,0,.052,nose+.004,'#82928b'),box(.040,.003,.002,0,.050,-nose-.003,'#a1a297'));
  return { body:painted(body), trim:painted(trim) };
}

const busColors=[
  {base:'#e5dec3',skirt:'#c32723',band:'#fff2de',roof:'#e4dac0'},
  {base:'#dedfd3',skirt:'#10549f',band:'#258ed5',roof:'#dbdbca'},
];

export function createBusGeometry(variant: number,detailed: boolean) {
  const l=busColors[variant],w=.1295,b=.560,h=.320,r=.051;
  const axles=[-.231,.337];
  const trim=wheels(axles,w*.994,r,.033,detailed);
  const body=[shell([[-b,w*.905,h*.94,.097,.014],[-b+.043,w,h,.099,.014],
    [b-.035,w,h,.099,.015],[b,w*.895,h*.955,.097,.014]],l.base)];
  const windowStart=-.457,dz=.115;
  for(const s of [-1,1]){
    body.push(...skirt(s,-b+.030,b-.030,w*.994,.042,.112,axles,.055,l.skirt));
    body.push(box(.003,.006,b*1.78,s*w,.167,0,'#d49024'));
    body.push(box(.003,.012,b*1.78,s*w,.296,0,l.band));
    if(!variant)for(const start of [-.34,-.28]){
      body.push(panel([s*(w+.001),.109,start],[s*(w+.001),.109,start+.044],
        [s*(w+.001),.164,start+.067],[s*(w+.001),.164,start+.023],l.skirt));
    }
    for(let i=0;i<8;i++) {
      if(s>0&&(i===0||i===7))continue; // The left-side entrances sit beyond the axles.
      const z=windowStart+i*dz;
      trim.push(sidePanel(s,z,z+.101,.177,.177,.273,.273,w+.001,w+.001,i%3===0?highlight:glass));
      if(detailed)trim.push(box(.002,.003,.101,s*(w+.003),.219,z+.050,'#8a9a96'));
    }
    trim.push(box(.004,.021,.038,s*(w-.017),.104,b-.006,lamp),
      box(.027,.023,.005,s*(w-.027),.108,b+.001,lamp),
      box(.026,.041,.005,s*(w-.021),.111,-b-.001,tail));
    if(!detailed)continue;
    trim.push(box(.003,.003,.944,s*(w+.002),.139,0,'#8c9180'),
      box(.013,.009,.060,s*(w+.005),.243,.442,black),box(.020,.043,.016,s*(w+.014),.221,.464,'#5c6764'));
  }
  for(const [start,end] of [[-.525,-.388],[.417,.543]]){
    trim.push(sidePanel(1,start,end,.075,.075,.275,.275,w+.002,w+.002,black),
      sidePanel(1,start+.019,end-.011,.071,.071,.089,.089,w+.005,w+.005,'#a3a68c'));
    if(detailed)for(const step of [.097,.122])trim.push(box(.006,.008,end-start-.030,w+.004,step,(start+end)*.5,'#6f756a'));
  }
  const windshield=.105;
  trim.push(panel([-windshield,.165,b+.003],[windshield,.165,b+.003],[windshield,.280,b+.003],[-windshield,.280,b+.003],highlight),
    panel([.104,.177,-b-.002],[-.104,.177,-b-.002],[-.104,.269,-b-.002],[.104,.269,-b-.002],glass),
    box(.225,.045,.015,0,.066,b-.002,l.skirt),box(.222,.041,.015,0,.060,-b+.002,l.skirt),
    box(.157,.019,.005,0,.289,b+.002,black),box(.109,.006,.003,0,.290,b+.005,'#d9ac68'),
    box(.115,.027,.006,0,.123,b+.004,'#515c58'),box(.035,.012,.004,0,.084,b+.007,'#d8c693'),
    box(.035,.012,.005,0,.110,-b-.004,'#d8c693'));
  body.push(shell([[-.50,w*.87,h+.002,h-.013,.007],[.50,w*.87,h+.002,h-.013,.007]],l.roof));
  if(detailed){
    trim.push(box(.004,.110,.003,0,.222,b+.005,black),box(.163,.0028,.006,0,.176,b+.006,'#43504d'),
      box(.082,.012,.079,0,h+.007,-.186,'#b4b6a7'),box(.103,.012,.122,0,h+.007,.154,'#c1bdae'));
    for(let i=0;i<5;i++)trim.push(box(.099,.002,.007,0,.110+i*.005,-b-.005,'#767c6c'));
  }
  return {body:painted(body),trim:painted(trim)};
}

// Pushpak electric airport liner. A continuous tinted window band, raked
// screen, inset double doors and rooftop equipment distinguish the low floor body.
export function createAirportBusGeometry(metro=false){
  const w=.129,b=.6,axles=[-.303,.305];
  const green=metro?'#f0f7ea':'#33c427',dark=metro?'#009eec':'#1ca42b',lime=metro?'#7ae321':'#f2faf2',tint='#163743';
  const body=[shell([[-b,.105,.298,.085,.017],[-.565,w,.328,.079,.017],
    [.535,w,.328,.079,.016],[.578,.124,.303,.077,.014],[b,.111,.15,.081,.012]],green),
    shell([[-.516,.092,.332,.316,.006],[-.46,.11,.359,.316,.009],
      [.233,.11,.359,.316,.009],[.301,.09,.332,.316,.006]],metro?'#95e955':'#d8ead4')];
  const trim=wheels(axles,w*.991,.05,.032,true);
  for(const s of [-1,1]){
    body.push(...skirt(s,-.565,.552,w,.042,.098,axles,.054,dark),
      sidePanel(s,-.561,.534,.119,.095,.153,.112,w+.001,w+.001,lime));
    trim.push(sidePanel(s,-.562,.533,.157,.157,.307,.307,w+.002,w+.002,tint));
    for(let i=0;i<8;i++){
      const z=-.553+.136*i;
      trim.push(sidePanel(s,z,z+.129,.184,.184,.291,.291,w+.003,w+.003,i%3===0?'#406677':'#274e59'));
    }
    trim.push(box(.014,.009,.093,s*.133,.281,.532,black),box(.021,.046,.018,s*.141,.257,.571,black),
      box(.047,.014,.008,s*.081,.12,b,lamp),box(.018,.082,.006,s*.093,.132,-b,tail));
  }
  for(const z of [-.084,.397]){
    trim.push(sidePanel(1,z,z+.15,.049,.049,.299,.299,w+.005,w+.005,black));
    for(const i of [z+.009,z+.079])trim.push(sidePanel(1,i,i+.062,.074,.074,.277,.277,w+.006,w+.006,'#345864'));
  }
  trim.push(panel([-.106,.137,.603],[.106,.137,.603],[.105,.301,.58],[-.105,.301,.58],tint),
    panel([.099,.18,-.601],[-.099,.18,-.601],[-.099,.288,-.601],[.099,.288,-.601],glass),
    box(.122,.012,.006,0,.277,.587,'#ffbe47'),box(.052,.014,.005,0,.094,.603,'#fbd84b'));
  for(const z of [-.346,-.135,.079]){
    trim.push({geometry:new T.CylinderGeometry(.067,.067,.004,14).translate(0,.36,z),color:'#57706a'});
    for(let i=-2;i<=2;i++)trim.push(box(.1,.003,.006,0,.363,z+i*.019,'#adbfaf'));
  }
  return {body:painted(body),trim:painted(trim)};
}
