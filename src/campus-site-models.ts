import { facadeMark, equipment, roofEdge, walls, word } from './hitec-facade';
import { mallaGrounds, anuragGrounds } from './university-grounds';
import { pointInPolygon } from './geo.mjs';
import { exterior, frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { SiteSurvey } from './heritage-site-models';
import type { MapPoint } from './transit-data';
import { buildIiitSharedSpaces } from './iiit-campus-model';
import { yard } from './heritage-district-kit';
import { artsGrounds, landscapeGarden, universityLaw, universityLibrary } from './osmania-campus-details';

export type CampusStructure={p:Ring;holes?:Ring[];height:number;style:string};
type Look={walls:string;roof:string;trim:string;glass:string;storeys:number;arch?:boolean;bands?:boolean};
const looks:Record<string,Look>={
  mahindra:{walls:'#ac6f59',roof:'#b4a090',trim:'#ede0ca',glass:'#617673',storeys:3,bands:true},
  arts:{walls:'#b1a088',roof:'#afa48d',trim:'#d5c5a8',glass:'#747364',storeys:3,arch:true,bands:true},
  'osmania-library':{walls:'#b2a48c',roof:'#b7ae98',trim:'#d2c4a8',glass:'#727873',storeys:3,arch:true},
  'uoh-admin':{walls:'#c8bca2',roof:'#c2b7a5',trim:'#e1d3b9',glass:'#657e77',storeys:3,bands:true},
  'glass-block':{walls:'#a6aead',roof:'#a7acaa',trim:'#d6d8d0',glass:'#456676',storeys:5,bands:true},
  'jntu-admin':{walls:'#abb1ab',roof:'#b5b7ac',trim:'#cfd0c0',glass:'#638390',storeys:3,bands:true},
  malla:{walls:'#cdbca4',roof:'#bcae91',trim:'#e1d5ba',glass:'#667d76',storeys:4,bands:true},
  anurag:{walls:'#d9d1bc',roof:'#c1b5a1',trim:'#ece1cc',glass:'#687d79',storeys:4,bands:true},
  concu:{walls:'#9f7560',roof:'#b29d84',trim:'#898375',glass:'#567673',storeys:1},
  sports:{walls:'#adb0a2',roof:'#879f92',trim:'#cac8af',glass:'#738989',storeys:1},
  auditorium:{walls:'#b08f78',roof:'#bdac97',trim:'#d3c0a3',glass:'#5c7878',storeys:2},
  block:{walls:'#c4b9a5',roof:'#b1ab99',trim:'#d6c9b1',glass:'#71857e',storeys:3},
};
const cream='#e8ddc6', granite='#b2a48b';

function facadeFrame(points:Ring,approach:MapPoint) {
  const f=frame(points), nearest=(p:MapPoint)=>Math.hypot(p[0]-approach[0],p[1]-approach[1]);
  const faces=[
    {test:f.at(0,f.d*.5),at:f.at,angle:f.angle,w:f.w,d:f.d},
    {test:f.at(0,-f.d*.5),at:(u:number,v:number)=>f.at(-u,-v),angle:f.angle+Math.PI,w:f.w,d:f.d},
    {test:f.at(f.w*.5,0),at:(u:number,v:number)=>f.at(v,-u),angle:f.angle+Math.PI/2,w:f.d,d:f.w},
    {test:f.at(-f.w*.5,0),at:(u:number,v:number)=>f.at(-v,u),angle:f.angle-Math.PI/2,w:f.d,d:f.w},
  ];
  return faces.sort((a,b)=>nearest(a.test)-nearest(b.test))[0];
}
type Face=ReturnType<typeof facadeFrame>;

function founded(art:SiteArt,plan:Ring,height:number,l:Look,holes:Ring[]=[]){
  const pts=exterior(plan),[x,z]=middle(pts);
  const y=art.floor(x,z)+.02;
  const low=Math.min(y,...pts.map(p=>art.floor(...p)))-.10;
  art.prism(plan,low,y-low+.12,'#a59a86',l.trim,holes);
  art.prism(plan,y+.12,height,l.walls,l.roof,holes);
  return y+.12;
}

function *windows(art:SiteArt,plan:Ring,y:number,height:number,l:Look,inside=false) {
  const p=exterior(plan), winding=Math.sign(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-z*u;},0))*(inside?-1:1);
  const levels=l.storeys, row=(height-.145)/levels;
  for(const [i,[x,z]] of p.entries()){
    const [a,b]=p[(i+1)%p.length],length=Math.hypot(a-x,b-z);
    if(length<.43)continue;
    const heading=-Math.atan2(b-z,a-x), nx=(b-z)/length*winding, nz=(x-a)/length*winding;
    const bays=Math.max(1,Math.round(length/(l.arch?.57:.44)));
    const width=Math.min(.37,length/bays*.78);
    for(let m=0;m<levels;m++){
      const floor=y+.058+row*m;
      if(l.bands)art.box((a+x)/2+nx*.03,(b+z)/2+nz*.03,length,.089,.041,floor,l.trim,heading);
      for(let j=0;j<bays;j++){
        const at=(j+.5)/bays,X=x+(a-x)*at,Z=z+(b-z)*at;
        const t=m>=1&&(i+m+j*3)%13===2?'#a79578':l.glass;
        if(l.arch){
          art.arch(X+nx*.012,Z+nz*.012,floor+.09,width,row*.73,heading,l.trim,false);
          art.arch(X+nx*.029,Z+nz*.029,floor+.10,width*.75,row*.66,heading,t,false,'glass');
        }else art.box(X+nx*.025,Z+nz*.025,width,.041,row*.62,floor+.102,t,heading,'glass');
      }
      yield;
    }
    art.box((a+x)/2+nx*.025,(b+z)/2+nz*.025,length,.075,.06,y+height-.04,l.trim,heading);
  }
}

function stairs(art:SiteArt,f:Face,y:number,width:number,edge:number,runs=4) {
  for(let j=0;j<runs;j++){
    const [x,z]=f.at(0,edge+.11+j*.15);
    const ground=art.floor(x,z)-.03;
    art.box(x,z,width+j*.035,.166,Math.max(.056,y+.18-j*.064-ground),ground,granite,f.angle);
  }
}

function portico(art:SiteArt,f:Face,y:number,width:number,height:number,roof:string,pediment=false) {
  const edge=f.d*.495,[cx,cz]=f.at(0,edge+.29),top=y+height;
  for(const u of [-.43,-.15,.15,.43]){
    const [x,z]=f.at(u*width,edge+.54);
    art.box(x,z,.126,.128,height,y,cream,f.angle);
    art.box(x,z,.196,.187,.073,y+.01,granite,f.angle);
    art.box(x,z,.169,.175,.051,top-.08,'#d1c5ae',f.angle);
  }
  art.box(cx,cz,width+.16,.80,.10,top,roof,f.angle);
  if(pediment){
    const edgeFace=edge+.71,[x,z]=f.at(-width*.51,edgeFace),[a,b]=f.at(width*.51,edgeFace),[u,v]=f.at(0,edgeFace);
    const vertices:Point3[]=[[x,top+.09,z],[a,top+.09,b],[u,top+.39,v]];
    art.surface(vertices,roof);art.beam(vertices[0],vertices[2],.053,cream);art.beam(vertices[1],vertices[2],.053,cream);
    const [i,j]=f.at(0,edge-.02);
    art.box(i,j,width*.67,.08,height*.68,y+.085,'#647a75',f.angle,'glass');
  }
  stairs(art,f,y,width*.83,edge+.52,pediment?6:4);
}

function canopy(art:SiteArt,f:Face,y:number,width:number,depth:number,color:string) {
  const edge=f.d*.51;
  const [x,z]=f.at(0,edge+depth*.42);
  art.prism(oval(x,z,width*.52,depth*.56,21,f.angle),y,.087,color);
  for(const side of [-1,1]){
    const [a,b]=f.at(width*.37*side,edge+depth*.48),g=art.floor(a,b);
    if(y>g)art.cylinder(a,b,.061,y-g,g,cream,8);
  }
}

function *artsFront(art:SiteArt,f:Face,y:number,height:number) {
  const width=Math.min(f.w*.58,5.15),edge=f.d*.497;
  const [a,b]=f.at(0,edge+.05);
  art.box(a,b,width,1.04,height*1.16,y-.02,'#b4a68e',f.angle,'granite');
  const [rx,rz]=f.at(0,edge-.61);
  art.box(rx,rz,width*.90,2.25,.25,y+height,'#b4aa93',f.angle);
  art.box(rx,rz,width*.77,1.91,.072,y+height+.22,'#c3b79d',f.angle);
  for(const side of [-1,1]){
    const [x,z]=f.at(width*.45*side,edge+.61);
    art.cylinder(x,z,.254,height*1.22,y,'#b3a289',8,.217);
    for(let i=0;i<9;i++)art.cylinder(x,z,.269-i*.003,.04,y+i*height*.153,'#bcb092',8);
    art.cylinder(x,z,.283,.13,y+height*1.21,'#b3a78d',8);
    art.dome(x,z,.237,.279,y+height*1.32,'#bbb093',false);
  }
  for(let i=0;i<6;i++){
    const [x,z]=f.at(0,edge+.584+i*.016);
    art.arch(x,z,y+.045+i*.026,width*(.73-i*.081),height*(.94-i*.075),f.angle,
      ['#c4b699','#a49882','#baab8e','#a79b82','#beb092','#626256'][i],true,i===5?'glass':'solid');
  }
  for(let j=0;j<7;j++){
    const [x,z]=f.at(width*(j/6-.5)*.80,edge+.53);
    art.box(x,z,.125,.19,.14,y+height*1.14,'#c3b699',f.angle);
  }
  for(const side of [-1,1]){
    const u=side*width*.395,[x,z]=f.at(u,edge+.597),[innerX,innerZ]=f.at(u,edge+.614);
    art.arch(x,z,y+height*.525,.46,.68,f.angle,'#d1bea0');
    art.arch(innerX,innerZ,y+height*.559,.35,.54,f.angle,'#847967');
    for(let i=0;i<5;i++){
      const [a,b]=f.at(u+(i-2)*.056,edge+.628);
      art.box(a,b,.015,.027,.43,y+height*.572,'#c1ac8f',f.angle);
    }
    for(let i=0;i<6;i++){
      const [a,b]=f.at(u,edge+.64);
      art.box(a,b,.30,.024,.015,y+height*.572+i*.067,'#c1ac8f',f.angle);
    }
    for(const inset of [-.29,.29]){
      const [a,b]=f.at(u+inset,edge+.600);
      art.box(a,b,.079,.097,height*.93,y+.055,'#c3b296',f.angle,'granite');
    }
  }
  for(let row=1;row<=6;row++){
    const [x,z]=f.at(0,edge+.572);
    art.box(x,z,width,.041,.022,y+height*(.11*row),'#c2b598',f.angle);
    yield;
  }
  stairs(art,f,y,width*.92,edge+.53,6);
}

function pool(art:SiteArt,x:number,z:number,rad:number) {
  const y=art.floor(x,z);
  art.cylinder(x,z,rad,.12,y,'#c2b69d',22);
  art.cylinder(x,z,rad*.83,.035,y+.108,'#739996',22);
  art.cylinder(x,z,rad*.17,.17,y+.14,'#d8cbb2',10);
  art.cylinder(x,z,rad*.30,.035,y+.29,'#c7c1a6',14);
}

function *landscape(art:SiteArt,geo:SiteSurvey) {
  for(const [i,path] of (geo.paths??[]).entries()){
    art.path(path,.23,.095+i*.0001,'#beb093');
    yield;
  }
  for(const ring of geo.grounds??[]){
    art.grade(ring,.054,'#8e9f75');
    yield;
  }
  for(const ring of geo.courts??[]){
    const f=frame(ring),ratio=f.w/f.d;
    art.grade(ring,.105,ratio>1.25?'#9aa47c':'#a99b81');
    if(f.w>2&&f.d>2){
      const w=f.w*.37,d=f.d*.37, outline:Ring=[f.at(-w,-d),f.at(w,-d),f.at(w,d),f.at(-w,d),f.at(-w,-d)];
      if(outline.every(p=>pointInPolygon(...p,ring))){
        art.path(outline,.055,.126,'#ddd6bc');
        art.path([f.at(0,-d),f.at(0,d)],.055,.126,'#ddd6bc');
      }
    }
    yield;
  }
}

function *storefront(art:SiteArt,geo:SiteSurvey,p:CampusStructure) {
  const l=looks[p.style],f=facadeFrame(p.p,geo.front!),y=founded(art,p.p,p.height,l);
  const edge=f.d*.49,w=f.w*.9;
  const [x,z]=f.at(0,edge+.035);
  art.box(x,z,w,.08,.46,y+.025,l.glass,f.angle,'glass');
  const cafe=p.style==='concu';
  for(let i=0;i<(cafe?14:7);i++){
    const span=cafe?13:6,[a,b]=f.at(w*(i/span-.5),edge+.105);
    art.box(a,b,cafe?.020:.035,.076,cafe?.66:.44,y+.04,cafe?'#776e63':'#d9b587',f.angle);
    if(cafe&&i%4===0)art.rock(a,b,.086,.15,y+.50,'#768a62',i);
  }
  if(cafe){
    const [a,b]=f.at(0,edge+.27);
    art.box(a,b,w,.52,.054,y+.63,'#917f70',f.angle);
    for(const k of [-1,1]){
      const [x,z]=f.at(w*.46*k,edge+.32),g=art.floor(x,z);
      art.box(x,z,.16,.26,.065,g,'#9a8b74',f.angle);
      for(let j=0;j<4;j++){
        const [a,b]=f.at(w*.46*k+(j-1.5)*.031,edge+.33);
        art.cylinder(a,b,.013,.48+.062*j,g+.05,'#758862',6);
        art.rock(a,b,.075,.12,g+.49+j*.057,'#8b9a70',j);
      }
    }
    for(let j=0;j<3;j++){
      const [x,z]=f.at((j-1)*w*.31,edge+.44);
      art.cylinder(x,z,.073,.03,art.floor(x,z)+.11,'#9f8062',12);
      art.cylinder(x,z,.018,.11,art.floor(x,z),'#706c60',6);
    }
  }else{
    const [sx,sz]=f.at(0,edge+.116);
    art.box(sx,sz,w,.075,.154,y+.44,'#ae5b4b',f.angle);
    art.box(sx,sz,w*.87,.041,.035,y+.509,'#eddfc3',f.angle);
    for(let i=0;i<4;i++){
      const [a,b]=f.at((i-1.5)*w*.202,edge+.055);
      art.box(a,b,w*.177,.095,.09,y+.088,'#b99365',f.angle);
      art.lamp(a,b,y+.418);
    }
  }
  const [i,j]=f.at(0,edge+.16);
  art.path([f.at(-w*.46,edge+.20),f.at(w*.46,edge+.20)],.24,.11,'#baad98');
  art.lamp(i,j,y+.63);
  yield;
}

function academicRoof(art:SiteArt,p:CampusStructure,top:number,title:string){
  const f=frame(p.p);
  roofEdge(art,p.p,top+.023,'#dbd5be',.053);
  for(const hole of p.holes??[])roofEdge(art,hole,top+.021,'#d7cdb8',.047);
  if(f.w>2.2&&f.d>1.1){
    for(const sign of [-1,1]){
      const u=sign*f.w*.28,v=-f.d*.32;
      const fits=[-.32,.32].every(a=>[-.2,.2].every(b=>{
        const xy=f.at(u+a,v+b);
        return pointInPolygon(...xy,p.p)&&!p.holes?.some(h=>pointInPolygon(...xy,h));
      }));
      if(fits)equipment(art,f,u,v,.56,.31,top,.134);
    }
  }
  if(!title)return;
  const front=walls(art,p.p).filter(side=>side.length>3)
    .sort((a,b)=>p.style==='malla'?b.nx-a.nx:a.nz-b.nz)[0];
  if(!front)return;
  front.panel(.27,.73,top-.33,top-.057,'#785042','metal',.074);
  if(title==='ANURAG UNIVERSITY'){
    front.ledge(.27,.73,top-.33,top-.057,.084,'#f2ede0');
    facadeMark(front,title,.5,top-.19,front.length*.42,.245,.097,'#243954',true,'ANURAG MARK');
  }else facadeMark(front,title,.5,top-.19,front.length*.42,.245,.085,'#f4edd9');
  for(const t of [.25,.75])front.ledge(t-.014,t+.014,top-1.48,top-.04,.105,'#ece6d9');
}

function *campus(art:SiteArt,geo:SiteSurvey) {
  const style=geo.structures?.[0]?.style;
  const title=style==='malla'?'MR UNIVERSITY':style==='anurag'?'ANURAG UNIVERSITY':'';
  yield* landscape(art,geo);
  for(const [index,p] of geo.structures!.entries()){
    if(p.style==='concu'){yield* storefront(art,geo,p);continue;}
    const l=looks[p.style], f=facadeFrame(p.p,geo.front!), h=p.height;
    const y=founded(art,p.p,h,l,p.holes);
    yield* windows(art,p.p,y,h,l);
    for(const court of p.holes??[]){
      yield* windows(art,court,y,h,l,true);
      const g=frame(court);
      if(g.w>2&&g.d>2){
        art.grade(court,.048,'#9aa37b');
        if(index===0&&g.d>3){
          pool(art,g.x,g.z,Math.min(.52,g.d*.21));
          for(const t of [-.26,.26]){
            const [x,z]=g.at(g.w*t,g.d*.20);
            art.tree(x,z,.94,'#7d9068',true);
          }
        }
      }
    }
    if(title)academicRoof(art,p,y+h,index===0?title:'');
    const width=Math.min(f.w*.68,3.15),edge=f.d*.50;
    if(p.style==='arts'){
      yield* artsFront(art,f,y,h);
    }else if(p.style==='mahindra'||p.style==='anurag'){
      portico(art,f,y,width,Math.min(1.32,h*.80),cream,p.style==='mahindra');
    }else if(p.style==='jntu-admin'||p.style==='uoh-admin'||p.style==='malla'){
      canopy(art,f,y+h*.57,width,1.4,p.style==='jntu-admin'?'#7a969e':cream);
      if(p.style==='jntu-admin'){
        const [x,z]=f.at(0,edge+.06);
        art.box(x,z,width*.87,.095,.23,y+h*.81,'#56798b',f.angle);
      }
      stairs(art,f,y,width,edge);
    }
    if(index===0&&p.style!=='arts'&&p.style!=='anurag'&&p.style!=='malla'){
      const [x,z]=f.at(0,edge+.51),[a,b]=f.at(0,edge+3.1);
      art.path([[x,z],[a,b]],width*.69,.085,'#c7b89c');
      for(let k=0;k<7;k++)for(const side of [-1,1]){
        const [u,v]=f.at(width*.59*side,edge+1.12+k*.43);
        if(k===1||k===5)art.tree(u,v,1.02,'#788b64',true);
        else art.rock(u,v,.15,.16,art.floor(u,v)+.034,'#8d9d73',k*.6);
      }
    }
    yield;
  }
}

function iiit(art:SiteArt){return buildIiitSharedSpaces(art);}

function* osmania(art:SiteArt,geo:SiteSurvey) {
  const [arts,annex]=geo.structures!;
  const plan=yard(art,650.92,-158.15,-.507);
  const holes:Ring[]=[-2.94,2.94].flatMap(u=>[-2.18,1.01].map(v=>plan.rectangle(u,v,1.21,2.71)));
  holes.push(plan.rectangle(0,-3.41,1.59,1.03));
  yield* campus(art,{...geo,front:[653.64,-149.60],structures:[{...arts,holes},annex]});
  const [x,z]=plan.at(0,-.36),y=art.floor(...middle(exterior(arts.p)))+arts.height+.139;
  art.cylinder(x,z,.71,.24,y,'#b3a58d',10,.66);
  art.cylinder(x,z,.68,.062,y+.204,'#d0c0a1',10);
  art.dome(x,z,.62,.33,y+.252,'#bdb198',false);
  art.cylinder(x,z,.027,.12,y+.578,'#a89670',8,.007);
  yield* artsGrounds(art);
}

function* osmaniaLibrary(art:SiteArt,geo:SiteSurvey) {
  const [library]=geo.structures!;
  yield* universityLibrary(art,library.p,library.height);
}

function* osmaniaLaw(art:SiteArt,geo:SiteSurvey) {
  yield* universityLaw(art,geo.structures![0].p,[644.25,-118.91]);
}

export const campusBuilders={
  'osmania-library':osmaniaLibrary,'osmania-law':osmaniaLaw,'osmania-landscape':landscapeGarden,
  mahindra:campus,osmania,iiit,uoh:campus,jntuh:campus,
  malla:function*(art:SiteArt,geo:SiteSurvey){yield* campus(art,geo);yield* mallaGrounds(art);},
  anurag:function*(art:SiteArt,geo:SiteSurvey){yield* campus(art,geo);yield* anuragGrounds(art);},
  concu:campus,
};
