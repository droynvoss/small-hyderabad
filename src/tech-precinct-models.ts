import { pistaMark } from './pista-house';
import { yard } from './heritage-district-kit';
import { schoolSign } from './school-signs';
import { pointInPolygon } from './geo.mjs';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { glazedCanopy, parkingLane, parkingPortal, parkingSpaces } from './landmark-parking';
import { sarathParking } from './mall-parking-layout';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import west from './west-offices.json';
import kothaguda from './kothaguda-frontages.json';
import westCommercial from './west-commercial-survey.json';
import corridor from './western-corridor.json';
import frontages from './tech-frontages.json';
import techIndex from './tech-precinct-index.json';
import ramky from './ramky-towers.json';
import survey from './tech-precinct-survey.json';
import { siteExcavator, workFloodlights } from './tower-crane';
import type { TechPrecinctKey } from './tech-precinct-places';

type Point=[number,number];
type Role='learning'|'mindspace'|'mall'|'school'|'sportsHall'|'podium'|'dlf';
type Part={ring:Ring;height:number;floors:number;door?:Point;sign?:string;role?:Role;raised?:number};
type Ground={ring:Ring;kind:'court'|'field'|'buspark'|'planting'|'worksite'};
type Plot={
  parts:Part[];front:Point;bounds:Ring[];drives:Ring[];
  walks?:Ring[];trees?:[number,number,number,boolean?][];grounds?:Ground[];
};
type Office = Exclude<keyof typeof survey,'ivy'|'sarath'>;
const plots=survey as unknown as Record<keyof typeof survey,Plot>;

const profile={
  cosmos:{stone:'#a9a49d',edge:'#ded6c8',glass:['#547789','#5d7f8b','#416678'],pitch:.39,kind:'frames',sign:'ACCENTURE'},
  summit:{stone:'#879ba0',edge:'#b1baba',glass:['#537786','#5f8391','#476d80'],pitch:.33,kind:'ribbons',sign:'RAJAPUSHPA SUMMIT'},
  kapil:{stone:'#c0bcab',edge:'#e3ded1',glass:['#52738b','#648294','#486d83'],pitch:.43,kind:'ribbons',sign:'KAPIL TOWERS'},
  omega:{stone:'#a78571',edge:'#93634f',glass:['#557c88','#6e8b90','#53717e'],pitch:.44,kind:'frames',sign:'GOOGLE'},
  pearl:{stone:'#a0aaab',edge:'#bcc6c3',glass:['#738f99','#7898a4','#52798d'],pitch:.29,kind:'screen',sign:'WESTERN PEARL'},
  hans:{stone:'#727d80',edge:'#a4aaa8',glass:['#4d788e','#5c879a','#628ca0'],pitch:.32,kind:'fins',sign:'HANS TECH PARK'},
  tech:{stone:'#99958a',edge:'#9aacae',glass:['#466b83','#4f778e','#6a869a'],pitch:.32,kind:'fins',sign:'APARNA TECHNOPOLIS'},
  mindspaceSix:{stone:'#a3a79f',edge:'#c7c6b6',glass:['#527585','#628590','#5c7c86'],pitch:.38,kind:'fins',sign:'BUILDING 6'},
  softsol:{stone:'#b7b2a7',edge:'#e1dbca',glass:['#5b7f74','#638c7f','#52796f'],pitch:.46,kind:'frames',sign:'SOFTSOL'},
  jvp:{stone:'#d1ac96',edge:'#e0c1a9',glass:['#618096','#77919e','#6b899f'],pitch:.56,kind:'frames',sign:'JVP'},
  techMahindraSez:{stone:'#c8beb0',edge:'#e1d7c9',glass:['#567b88','#476978','#6c929f'],pitch:.30,kind:'frames',sign:'TECH MAHINDRA SEZ'},
  techMahindra:{stone:'#b68d78',edge:'#d9cab7',glass:['#637f8c','#56707f','#75939a'],pitch:.32,kind:'ribbons',sign:'TECH MAHINDRA'},
  oracle:{stone:'#dfded3',edge:'#e2e0d6',glass:['#4e748e','#62879d','#527d96'],pitch:.28,kind:'ribbons',sign:'ORACLE'},
  trinity:{stone:'#ad8976',edge:'#bc9b88',glass:['#517784','#73909a','#486d7c'],pitch:.36,kind:'frames',sign:'DIVYASREE TRINITY'},
  cognizant:{stone:'#c5c7c4',edge:'#bdc3c1',glass:['#447490','#5790a3','#557e95'],pitch:.34,kind:'ribbons',sign:'12A'},
  optum:{stone:'#d1d0c6',edge:'#d4d6cd',glass:['#426c85','#6a8f9f','#537b8f'],pitch:.33,kind:'ribbons',sign:'12B'},
  optumFourteen:{stone:'#bcbeba',edge:'#aeb7b6',glass:['#4d7281','#628693','#577985'],pitch:.33,kind:'frames',sign:'14'},
  atrium:{stone:'#bda98a',edge:'#d7c4a5',glass:['#507584','#5c7e8b','#607882'],pitch:.44,kind:'frames',sign:'ATRIUM'},
  dlf:{stone:'#c9ccc5',edge:'#d8dad1',glass:['#537d8d','#6a8b92','#436d81'],pitch:.32,kind:'frames',sign:'DLF CYBER CITY'},
  dps:{stone:'#dfd3ba',edge:'#a95442',glass:['#546b72','#758487','#536e7c'],pitch:.27,kind:'ribbons',sign:'DELHI PUBLIC SCHOOL'},
} as const satisfies Record<Office,unknown>;

const officeBoundary={masonry:'#666763',cap:'#99988e',iron:'#4c5757',base:.135,rail:.14,pitch:1.22,picketSpacing:.047};
const residentialBoundary={masonry:'#9c8c78',cap:'#c7bda9',iron:'#4d5350',base:.195,rail:.10,pitch:1.12,picketSpacing:.046};
const mallBoundary={masonry:'#928b81',cap:'#bdb3a3',iron:'#4a5251',base:.16,rail:.13,pitch:1.30,picketSpacing:.048};

function shellLevels(art:SiteArt,ring:Ring) {
  const edge=exterior(ring);
  let low=Infinity,high=-Infinity;
  for(const [[x,z],[u,v]] of edge.map((point,i)=>[point,edge[(i+1)%edge.length]] as const)){
    const steps=Math.ceil(Math.hypot(u-x,v-z)/.30);
    for(let i=0;i<steps;i++){
      const y=art.floor(x+(u-x)*i/steps,z+(v-z)*i/steps);
      low=Math.min(low,y);
      high=Math.max(high,y);
    }
  }
  return {low,floor:high+.028};
}

function shell(art:SiteArt,ring:Ring,height:number,wall:string,roof:string) {
  const {low,floor}=shellLevels(art,ring);
  art.prism(ring,low-.15,floor-low+.15,'#807a6e',wall);
  art.prism(ring,floor,height,wall,roof,[],'architectural');
  return floor;
}

function sign(face:Wall,label:string,y:number,color='#eee4d0',center=.5,depth=.065,scale=.064) {
  word(face,label,center,y,Math.min(scale,face.length*.72/(4*label.length)),color,false,depth,'lamp');
}

function doorWall(faces:Wall[],heading:Point,door?:Point) {
  if(!door)return edgeFacing(faces,...heading);
  const distance=(face:Wall)=>{
    const [x,,z]=face.point(0,0),[u,,v]=face.point(1,0);
    const dx=u-x,dz=v-z;
    const t=Math.max(0,Math.min(1,((door[0]-x)*dx+(door[1]-z)*dz)/(face.length**2)));
    return Math.hypot(x+dx*t-door[0],z+dz*t-door[1]);
  };
  return faces.reduce((best,face)=>face.length>.34&&distance(face)<distance(best)?face:best,edgeFacing(faces,...heading));
}

function garage(face:Wall,y:number,h:number,trim:string) {
  const count=Math.max(1,Math.round(face.length/.77));
  for(let i=0;i<count;i++){
    const a=(i+.10)/count,b=(i+.90)/count;
    face.panel(a,b,y+.075,y+h-.10,'#4c5455','solid',.021);
    for(const fraction of [.32,.65])face.panel(a,b,y+h*fraction,y+h*fraction+.019,trim,'metal',.031);
  }
  face.ledge(.01,.99,y+h-.09,y+h,.061,trim);
}

function entry(art:SiteArt,face:Wall,y:number,width:number,depth:number,trim:string,door?:Point) {
  const [sx,,sz]=face.point(0,0),[u,,v]=face.point(1,0);
  const fraction=door?((door[0]-sx)*(u-sx)+(door[1]-sz)*(v-sz))/(face.length**2):.5;
  const half=Math.min(.38,width/face.length/2);
  const center=Math.max(half+.04,Math.min(1-half-.04,fraction));
  const start=center-half,end=center+half;
  face.panel(start,end,y+.059,y+.595,'#476270','glass',.075);
  const bays=Math.max(3,Math.round(width/.23));
  for(let i=0;i<=bays;i++){
    const t=start+(end-start)*i/bays;
    face.panel(t-.003,t+.003,y+.064,y+.598,trim,'metal',.084);
  }
  face.ledge(start-.022,end+.022,y+.610,y+.692,depth,trim);
  for(const t of [start,end]){
    const [x,,z]=face.point(t,0,depth-.055),floor=art.floor(x,z);
    art.cylinder(x,z,.033,Math.max(.16,y+.64-floor),floor,trim,8);
    art.lamp(x,z,y+.604);
  }
  const [x,,z]=face.point(center,0,depth+.16),low=art.floor(x,z)+.026;
  const rise=Math.max(.028,y+.05-low),steps=Math.min(8,Math.max(2,Math.ceil(rise/.038)));
  for(let step=0;step<steps;step++){
    const top=low+rise*(step+1)/steps;
    face.ledge(start-.03,end+.03,low-.036,top,depth+.18-(depth+.08)*step/steps,'#b4afa0');
  }
}

const yardColors={court:'#a87d68',field:'#688052',buspark:'#7c8077',planting:'#617751',worksite:'#af9b7b'};

function* grounds(art:SiteArt,plot:Plot) {
  for(const {ring,kind} of plot.grounds??[]){
    art.grade(ring,.026,yardColors[kind]);
    if(kind==='worksite'){
      const f=frame(ring),[x,z]=f.at(-1.48,-1.54);
      siteExcavator(art,f.x,f.z,f.angle,.035);
      workFloodlights(art,x,z,art.floor(x,z)+.03);
    }
    if(kind==='court'){
      const [a,b,c,d]=ring;
      const at=(u:number,v:number):Point=>[
        (a[0]*(1-u)+b[0]*u)*(1-v)+(d[0]*(1-u)+c[0]*u)*v,
        (a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+c[1]*u)*v,
      ];
      art.path([at(.06,.06),at(.94,.06),at(.94,.94),at(.06,.94),at(.06,.06)],.025,.033,'#e3d9b5');
      art.path([at(.06,.5),at(.94,.5)],.024,.035,'#e3d9b5');
      for(const v of [.12,.88]){
        const [x,z]=at(.5,v),y=art.floor(x,z);
        art.cylinder(x,z,.017,.25,y,'#727875',7);
        art.box(x,z,.15,.024,.078,y+.19,'#dfdad0');
      }
    }
    if(kind==='buspark'){
      const f=frame(ring);
      for(let u=-f.w*.43;u<f.w*.43;u+=.36){
        for(const v of [-.42,.22]){
          const [x,z]=f.at(u,v);
          if(!pointInPolygon(x,z,ring)||!pointInPolygon(...f.at(u,v+.43),ring))continue;
          const y=art.floor(x,z);
          art.parkBus(x,y+.028,z,Math.PI/2-f.angle,'school',.5);
        }
      }
    }
    yield;
  }
  for(const walk of plot.walks??[])art.path(walk,.25,.041,'#bcb2a0');
  for(const [x,z,h,palm] of plot.trees??[])art.tree(x,z,h,palm?'#547a4d':'#627f52',palm);
}

function* plotGround(art:SiteArt,plot:Plot,style=officeBoundary) {
  yield* buildFrontage(art,plot.bounds,style);
  yield* grounds(art,plot);
  for(const route of plot.drives){
    art.path(route,.64,.035,'#b4aa99');
    art.path(route,.51,.049,'#777e7d');
    if(plot.walks)continue;
    const [x,z]=route[0];
    const [u,v]=route[1];
    const d=Math.hypot(x-u,z-v);
    const a=x-(v-z)/d*.36,b=z+(u-x)/d*.36;
    const y=art.floor(a,b);
    art.box(a,b,.23,.25,.24,y,'#a8a499',Math.atan2(v-z,u-x));
    art.box(a,b,.28,.30,.027,y+.24,'#6c7673',Math.atan2(v-z,u-x));
    art.lamp(a,b,y+.24);
  }
}

function officeRoof(art:SiteArt,ring:Ring,y:number,solar=false) {
  const f=frame(ring);
  const fits=(u:number,v:number,halfWidth:number,halfDepth:number)=>[-1,1].every(i=>[-1,1].every(j=>{
    const [x,z]=f.at(u+i*halfWidth,v+j*halfDepth);
    return pointInPolygon(x,z,ring);
  }));
  for(const t of [-.23,0,.23]){
    if(fits(f.w*t,0,.31,.26))equipment(art,f,f.w*t,0,.54,.44,y,.18);
  }
  if(!solar)return;
  for(let i=0;i<6;i++)for(let j=0;j<4;j++){
    const u=(i-2.5)*.42,v=(j-1.5)*.38-f.d*.22;
    const [x,z]=f.at(u,v);
    if(!fits(u,v,.20,.18))continue;
    art.box(x,z,.38,.34,.028,y+.062,'#405f70',f.angle,'metal');
    art.box(x,z,.35,.013,.008,y+.089,'#96a5a6',f.angle);
  }
}

function officeFace(face:Wall,key:Office,y:number,height:number,floors:number,seed:number) {
  const look=profile[key],base=floors>=14?.90:.68,upper=y+height-.19,step=(upper-y-base)/floors;
  const count=Math.max(1,Math.round(face.length/look.pitch));
  for(let story=0;story<floors;story++){
    const low=y+base+story*step;
    const ribbon=look.kind==='ribbons',heavy=key==='tech'&&story===4;
    face.ledge(0,1,low-.016,low+(heavy?.084:.025),heavy?.125:ribbon?.079:.040,look.edge);
    for(let bay=0;bay<count;bay++){
      const framed=look.kind==='frames'&&bay%5===0;
      const a=(bay+(framed?.21:.050))/count,b=(bay+(framed?.78:.955))/count;
      const light=(story*11+bay*13+seed*17)%29;
      const well=(seed+Math.floor(story/2)+Math.floor(bay/3))%look.glass.length;
      face.panel(a,b,low+(heavy?.105:.041),low+step-.027,look.glass[well],'glass',.030);
      if(light<7&&step>.13)face.panel(a+.004/count,b-.004/count,low+.106,low+step-.060,
        light%3?'#d4c49d':'#adc2c5','window-light',.039);
      if(look.kind==='screen'&&(bay+story)%3!==0){
        const u=a+(b-a)*.31;
        face.panel(u,u+(b-a)*.10,low+.045,low+step-.035,'#8d9ca0','metal',.049);
      }
    }
  }
  for(let bay=0;bay<=count;bay++){
    const strong=look.kind==='frames'&&bay%5===0;
    const fins=look.kind==='fins'&&bay%2===0;
    const size=(strong?.18:fins?.076:.030)/count,t=bay/count;
    const a=Math.max(0,t-size),b=Math.min(1,t+size);
    if(fins||strong){
      const start=y+(fins?base+(bay%3)*step:base-.21);
      face.ledge(a,b,start,upper-(fins?bay%4*step*.38:0),strong?.115:.075,look.edge);
    }else face.panel(a,b,y+base,upper,'#4b5c62','metal',.043);
  }
  face.ledge(0,1,y+height-.17,y+height-.026,.073,look.edge);
}

function raidurgWindows(face:Wall,key:'softsol'|'jvp',floor:number,height:number,floors:number,front:boolean) {
  const look=profile[key],soft=key==='softsol';
  const count=Math.max(2,Math.round(face.length/look.pitch));
  const start=floor+(front?.55:.42);
  const step=(height-(start-floor)-.18)/floors;
  for(let bay=0;bay<count;bay++){
    const a=(bay+.09)/count,b=(bay+.91)/count;
    const wide=soft?bay%3===1:front&&bay>=count*.25&&bay<count*.75;
    const frame=soft?(wide?'#a76b4d':'#c9bcaa'):'#d2a48a';
    for(let level=0;level<floors;level++){
      const base=start+level*step;
      face.panel(a,b,base+.065,base+step-.033,look.glass[(bay+level)%3],'glass',.039);
      face.ledge(a,b,base+.024,base+.066,.073,look.edge);
      if((bay+level*3)%7<2)face.panel(a+.025/count,b-.02/count,base+.11,base+step*.76,'#ded0a4','window-light',.049);
      if(wide){
        const t=(a+b)*.5;
        face.panel(t-.014/count,t+.014/count,base+.065,base+step-.035,'#4e6964','metal',.061);
      }
    }
    const pilaster=(soft&&bay%3===1)||(!soft&&bay%2===0);
    if(pilaster)face.ledge(a-.045/count,a+.035/count,floor+.12,floor+height-.05,soft?.11:.13,frame);
  }
  if(!soft&&front){
    for(const t of [.12,.88])face.ledge(t-.027,t+.027,floor+.055,floor+height+.14,.16,'#e1bba1');
    face.ledge(.04,.96,floor+height-.025,floor+height+.11,.25,'#d4b4a1');
  }
}

function jvpStairs(art:SiteArt,face:Wall,y:number,height:number){
  const left=.14,right=.41,steps=12,depth=.17;
  const span=(height-.42)/5;
  for(let flight=0;flight<5;flight++){
    const base=y+.26+flight*span;
    const side=flight%2?1:-1;
    const start=side===1?left:right,end=side===1?right:left;
    for(let i=0;i<steps;i++){
      const a=start+(end-start)*i/steps,b=start+(end-start)*(i+1)/steps;
      const level=base+span*i/steps;
      face.ledge(Math.min(a,b),Math.max(a,b),level-.034,level+.009,depth,'#bca38e');
    }
    art.beam(face.point(start,base+.081,depth+.036),face.point(end,base+span+.081,depth+.036),.020,'#617177');
    for(const t of [left,right]){
      const level=base+(t===start?0:span);
      art.beam(face.point(t,level,depth+.036),face.point(t,level+.086,depth+.036),.016,'#617177');
    }
  }
}

function detailEntrance(face:Wall,role:Role|undefined,y:number,top:number) {
  if(role==='learning'){
    for(const t of [.12,.82])face.ledge(t,t+.058,y+.48,top-.18,.094,'#aa594d');
  }
  if(role==='mindspace'){
    face.ledge(.10,.90,y+.70,y+.765,.43,'#424b50');
    face.panel(.18,.82,y+.25,y+.61,'#69858b','glass',.082);
  }
  if(role==='mall'){
    // Full-width retail cladding replaces the office grid on the street wall.
    face.ledge(.005,.995,y+.69,top-.045,.082,'#e3dac8');
    face.ledge(.025,.975,y+.71,y+.82,.34,'#bcc8cc');
    for(let i=0;i<12;i++){
      const t=.03+i*.078;
      face.panel(t,t+.073,y+.84,y+1.12,'#496d7a','glass',.098);
    }
    face.ledge(.046,.59,y+1.18,y+1.82,.129,'#fffdf8');
    facadeMark(face,'DECATHLON',.318,y+1.50,face.length*.485,.485,.142,'#2447a4');
    face.ledge(.615,.951,y+1.18,y+1.82,.129,'#19233a');
    facadeMark(face,'PVR',.783,y+1.50,face.length*.25,.498,.142,'#ffd34a');
    for(const t of [.024,.959])face.ledge(t,t+.016,y+.825,top-.08,.135,'#b89268');
    face.ledge(.046,.951,y+1.915,top-.12,.118,'#304658');
    facadeMark(face,'ATRIUM',.5,y+2.22,face.length*.54,.42,.133,'#fff4db',true,null);
  }
  if(role==='school'){
    face.ledge(.08,.92,y+.12,y+1.12,.084,'#a35443');
    const sections=14;
    for(let i=0;i<sections;i++){
      const left=i/sections,right=(i+1)/sections;
      const arch=Math.sqrt(1-(2*(i+.5)/sections-1)**2);
      face.panel(.15+.70*left,.15+.70*right,y+.17,y+.73+arch*.32,'#517d91','glass',.10);
    }
    for(const t of [.29,.44,.57,.71])face.panel(t,t+.012,y+.20,y+.989,'#b7c3bc','metal',.116);
  }
  if(role==='sportsHall'){
    face.panel(.09,.91,y+.52,y+1.05,'#72929c','glass',.049);
    for(let i=1;i<8;i++)face.panel(i/8,i/8+.012,y+.52,y+1.05,'#ded0bd','metal',.057);
    face.ledge(.08,.92,y+1.05,y+1.11,.09,'#b2937e');
  }
}

function* office(art:SiteArt,key:Office) {
  const plot=plots[key],look=profile[key];
  const levels:number[]=[];
  for(const [i,{ring,height,floors,door,role,raised,sign:label}] of plot.parts.entries()){
    const y=raised===undefined?shell(art,ring,height,look.stone,'#9d9f94'):levels[0]+raised;
    if(raised!==undefined)art.prism(ring,y,height,look.stone,'#a6aba5',[],'architectural');
    const top=y+height;
    levels.push(y);
    const faces=walls(art,ring),front=doorWall(faces,plot.front,door);
    for(const [faceIndex,face] of faces.entries()){
      if(face.length<.12||role==='mall'&&face===front)continue;
      if(floors<=2)garage(face,y,height,look.edge);
      else {
        if(key==='softsol'||key==='jvp')raidurgWindows(face,key,y,height,floors,face===front);
        else officeFace(face,key,y,height,floors,i*7+faceIndex);
        if(face!==front)garage(face,y,.54,look.edge);
        else if(key==='tech')lobbyBays(face,y,'#b1bcc2');
      }
      yield;
    }
    if(key==='jvp')jvpStairs(art,edgeFacing(faces,-.73,-.68),y,height);
    roofEdge(art,ring,top+.022,look.edge,.062);
    if(floors<=2)continue;
    if(raised===undefined&&(i===0||door)){
      entry(art,front,y,Math.min(front.length*.72,key==='summit'?2.25:1.65),key==='omega'?.40:.27,look.edge,door);
      detailEntrance(front,role,y,top);
    }
    officeRoof(art,ring,top,key==='pearl'||key==='hans'||key==='omega'||key==='tech'||key==='techMahindraSez'||key==='trinity');
    if(role==='mall'){
      const f=frame(ring);
      const skylight=oval(f.x,f.z,f.w*.30,f.d*.16,26,f.angle+.58);
      art.prism(skylight,top+.035,.072,'#a9ada1','#d2d0b9');
      art.prism(oval(f.x,f.z,f.w*.277,f.d*.135,26,f.angle+.58),top+.102,.078,'#a9b2aa','#728f96',[],'glass');
    }
    if(role==='dlf'){
      const f=frame(ring);
      for(const u of [-.19,.19])equipment(art,f,f.w*u,0,.93,.62,top,.25);
      roofEdge(art,ring,top+.06,'#ccd3ce',.06);
    }
    if(role==='podium'){
      const [x,z]=[-1166.7,-473.9];
      art.cylinder(x,z,1.26,1.90,top,'#688994',18,1.24,'glass');
      art.cylinder(x,z,1.29,.107,top+1.90,'#d8d9cb',18);
    }
    if(key==='dps'&&i===0){
      const [x,,z]=front.point(.50,top,-.17);
      art.cylinder(x,z,.018,.51,top,'#cac5b6',8,.011);
      art.flag([x,top+.49,z],.26,.173,.15,'india');
    }
    if(role!=='mall'&&(i===0||label)){
      // The DPS entrance is a narrow recessed arch. The adjoining wing
      // carries the name on the same street elevation.
      const signFace=key==='omega'?edgeFacing(faces,-.405,.914):key==='dps'?
        edgeFacing(faces,front.nx,front.nz):front;
      const signLevel=key==='summit'?y+.825:key==='hans'?y+.86:key==='omega'?y+height*.67:
        key==='mindspaceSix'||role==='mindspace'?y+.92:role==='school'?y+1.23:top-.285;
      const panelHeight=key==='hans'?.195:key==='omega'?.56:.29;
      const panelDepth=key==='summit'?.105:(key==='omega'||door!==undefined)?.129:.097;
      signFace.ledge(.095,.905,signLevel-panelHeight*.53,signLevel+panelHeight*.53,panelDepth,key==='omega'?'#dfc5ae':'#3c4b53');
      if(key==='omega'){
        facadeMark(signFace,'GOOGLE',.50,signLevel,signFace.length*.61,.49,panelDepth+.011,'#fff5dc');
        facadeMark(front,'DIVYASREE',.39,y+.805,front.length*.21,.205,.109,'#fff5dc');
        facadeMark(front,'OMEGA',.615,y+.805,front.length*.19,.128,.109,'#e5d9ca');
      }else if(key==='tech'){
        facadeMark(front,'APARNA',.33,signLevel,front.length*.21,.26,panelDepth+.016,'#f2eee3');
        facadeMark(front,'TECHNOPOLIS',.62,signLevel,front.length*.35,.128,panelDepth+.016,'#f2eee3');
      }else if(key==='kapil'){
        facadeMark(front,'KAPIL',.25,signLevel,.239,.25,panelDepth+.014,'#efc441');
        facadeMark(front,'KAPIL TOWERS',.575,signLevel,front.length*.45,.16,panelDepth+.014,'#eee8d8');
      }else if(key==='summit'){
        facadeMark(front,'SUMMIT',.5,signLevel,Math.min(1.62,front.length*.64),.182,panelDepth+.014,'#eee8d8');
      }else{
        const ink=key==='oracle'||role==='learning'?'#d45148':'#eee8d8';
        if(key==='dps')schoolSign(signFace,look.sign,signLevel,panelDepth+.014,signFace.length*.81,.29);
        else sign(front,label??look.sign,signLevel,ink,.50,panelDepth+.014,key==='hans'?.040:.055);
      }
      if(key==='mindspaceSix'){
        // The white eyebrow sits above the double-height blue glazing.
        front.ledge(.015,.985,top-.402,top-.07,.112,'#eceae0');
        facadeMark(front,'QUALCOMM',.5,top-.236,front.length*.51,.255,.125,'#165988');
      }
      if(key==='cognizant'){
        // The tenant sign is high on 12A. Leave the building number at the entrance.
        front.ledge(.12,.42,top-.59,top-.137,.128,'#e1e3de');
        facadeMark(front,'COGNIZANT',.27,top-.364,front.length*.265,.364,.14,'#173950');
      }
      if(key==='cosmos'){
        const p=(t:number,h:number)=>front.point(t,signLevel+h,.116);
        art.beam(p(.83,.055),p(.879,.112),.018,'#b073c5');
        art.beam(p(.879,.112),p(.83,.17),.018,'#b073c5');
      }
    }
  }
  if(key==='omega'){
    const [u,v]:[number,number]=[-974.96,-603.17];
    for(const floor of [1.42,2.46]){
      const y=Math.min(levels[1],levels[2])+floor;
      const a:Point3=[u-1.05,y,v-.46],b:Point3=[u+1.05,y,v+.46];
      art.beam(a,b,.16,'#ad8470');
      art.box(u,v,2.23,.38,.25,y+.093,'#618491',-.396,'glass');
      art.box(u,v,2.23,.39,.051,y+.34,'#a99d92',-.396);
    }
  }
  if(key==='atrium'){
    // A pedestrian court leads to the stairs between the two service drives.
    art.grade([[-1077.14,-462.57],[-1075.97,-462.41],[-1076.61,-459.44],[-1077.79,-459.76]],.025,'#537b54');
    art.grade([[-1078.06,-458.53],[-1077.53,-458.36],[-1077.87,-456.61],[-1078.47,-456.74]],.025,'#578252');
    for(const [x,z] of [[-1076.68,-461.79],[-1077.05,-460.39],[-1077.98,-457.34]]){
      art.tree(x,z,.68,'#336948');
    }
  }
  if(key==='tech'){
    // The slim forecourt widens into a service yard beside the low wing.
    parkingLane(art,[[-1013.88,-595.56],[-1013.36,-596.89],[-1012.45,-597.69],[-1011.55,-598.24]],.43);
    parkingSpaces(art,[-1012.46,-597.36],[-1011.42,-597.02],3,1);
    for(const [x,z] of [[-1012.55,-598.75],[-1010.69,-595.94],[-1010.03,-604.02],[-1009.14,-605.72],
      [-1008.23,-607.42],[-1007.51,-609.13],[-1006.56,-610.92],[-1005.25,-613.53],[-1004.24,-615.50]]){
      art.tree(x,z,.65,'#3f7045',true);
    }
  }
  yield* plotGround(art,plot,key==='atrium'?mallBoundary:officeBoundary);

}

// Seven high-rise wings and two lower buildings from the Ramky Towers parcel.
// The original street layer already contains both drive loops and the gates.
function* ramkyTowers(art:SiteArt) {
  const heights=techIndex.ramky.footprintHeights;
  const plan=ramky as unknown as {parts:{ring:Ring;core:Point}[];fences:Ring[];trees:[number,number,number][]};
  for(const [index,{ring,core}] of plan.parts.entries()){
    const height=heights[index],tower=height>3;
    const base=shell(art,ring,height,tower?'#e4d8bf':'#d3baa0','#c4bbad');
    const floors=Math.round(height/.355),pitch=(height-.24)/floors;
    roofEdge(art,ring,base+height+.028,'#eae1ca',.052);
    const angle=frame(ring).angle;
    art.box(...core,.46,.32,.28,base+height,'#cfbda8',angle);
    art.box(...core,.48,.34,.035,base+height+.28,'#e9dfc8',angle);
    if(tower){
      art.box(...core,.38,.25,.021,base+height+.315,'#40576b',angle);
      art.box(...core,.014,.25,.023,base+height+.316,'#aab5b7',angle);
    }
    for(const [side,face] of walls(art,ring).entries()){
      if(face.length<.38)continue;
      const bays=Math.max(1,Math.round(face.length/.55));
      for(let bay=0;bay<bays;bay++){
        const balcony=tower&&face.length>.85&&(bay+side)%3!==1;
        const a=(bay+.16)/bays,b=(bay+.84)/bays;
        if(tower&&bay===0&&side%3===0)
          face.panel(.015/bays,.103/bays,base+.09,base+height,'#b77659');
        for(let floor=0;floor<floors;floor++){
          const y=base+.17+floor*pitch;
          const lit=(index*13+side*5+bay*17+floor*7)%23<4;
          face.panel(a,b,y+.06,y+pitch-.048,lit?'#f1cc8e':'#526d79',lit?'window-light':'glass',.017);
          if(balcony){
            face.ledge(a,b,y+.015,y+.054,.081,'#e9e1ce');
            face.panel(a,b,y+.054,y+.128,'#c3b5a1','solid',.078);
            face.panel(a,b,y+.125,y+.141,'#f3e6ce','solid',.082);
          }
        }
      }
      if(side%3===0)yield;
    }
    yield;
  }
  yield* buildFrontage(art,plan.fences,residentialBoundary);
  for(const [i,[x,z,h]] of plan.trees.entries()){
    art.grade(oval(x,z,.29,.25,9),.026,i%3?'#56834e':'#668d51');
    art.tree(x,z,h,i%3?'#406d47':'#557849',i%8===0);
    if(i%16===0)yield;
  }
}

function* prestige(art:SiteArt) {
  const plot=plots.ivy;
  for(const [index,{ring,height,floors}] of plot.parts.entries()){
    const y=shell(art,ring,height,'#d0bfa8','#b7ae9b');
    roofEdge(art,ring,y+height+.045,'#d4c9b7',.078);
    for(const face of walls(art,ring)){
      if(face.length<.28)continue;
      const count=Math.max(2,Math.round(face.length/.44)),pitch=(height-.56)/floors;
      for(let i=0;i<count;i++){
        const a=(i+.09)/count,b=(i+.91)/count;
        const balcony=(i+1)%3!==0;
        for(let level=0;level<floors;level++){
          const h=y+.30+level*pitch;
          face.panel(a,b,h+.045,h+pitch-.037,'#687e83','glass',.025);
          if((i*9+level*7+index*13)%23<4)face.panel(a+.02/count,b-.02/count,h+.069,h+pitch-.060,'#dfc894','window-light',.039);
          if(balcony){
            face.ledge(a,b,h,h+.040,.122,'#cfc1ac');
            face.panel(a,b,h+.040,h+.132,'#7a9091','glass',.119);
            face.panel(a,b,h+.129,h+.146,'#9f9991','metal',.126);
          }
        }
        const t=(i+.98)/count;
        face.ledge(Math.max(0,t-.043/count),Math.min(1,t+.043/count),y+.275,y+height-.08,.069,'#af9484');
      }
      yield;
    }
    const f=frame(ring);
    art.box(...f.at(0,.03),.78,.89,.32,y+height,'#a89584',f.angle);
  }
  const court:Ring=[[-1013.48,-604.45],[-1011.81,-606.81],[-1011.38,-606.53],[-1013.06,-604.17]];
  art.grade(court,.038,'#9da989');
  art.path([[-1015.18,-599.42],[-1015.39,-601.20],[-1013.92,-603.40],[-1012.41,-607.72],[-1011.05,-609.45]],.33,.055,'#c5b39a');
  for(const [x,z] of [[-1014.66,-600.52],[-1014.85,-602.60],[-1012.71,-607.20],[-1010.45,-611.2]]){
    art.tree(x-.20,z+.16,.46,'#5d7652',true);
    poleLight(art,x+.23,z-.11,.34);
  }
  const entryFascia:Ring=[[-1018.91,-597.36],[-1017.69,-596.75],[-1017.75,-596.62],[-1018.97,-597.24]];
  const gateY=art.floor(-1018.3,-597.0)+.52;
  art.prism(entryFascia,gateY-.12,.18,'#716a62','#a69e92');
  sign(edgeFacing(walls(art,entryFascia),-.2,1),'PRESTIGE IVY LEAGUE',gateY,'#f1dfba',.5,.019,.022);
  yield* plotGround(art,plot,residentialBoundary);
}

function* sarath(art:SiteArt) {
  const plot=plots.sarath,{ring,height}=plot.parts[0];
  const y=shell(art,ring,height,'#858784','#a9a79b'),roof=y+height;
  const faces=walls(art,ring),front=edgeFacing(faces,...plot.front);
  const colors=['#737a7a','#909791','#b4b9ad','#a6a9a0','#c8c7bb','#7e8583','#a7a7a2'];
  for(const [e,face] of faces.entries()){
    const count=Math.max(1,Math.round(face.length/.40)), main=face===front;
    for(let i=0;i<count;i++){
      const a=(i+.035)/count,b=(i+.965)/count;
      for(let row=0;row<10;row++){
        const low=y+1.01+row*.319;
        face.panel(a,b,low,low+.305,colors[(i*13+row*17+i*row*3+e)%colors.length],'solid',.024);
      }
      face.panel(a,b,y+.083,y+.765,'#596e71','glass',.030);
      if((i*13+e*2)%7<4)face.panel(a+.02/count,b-.02/count,y+.15,y+.466,'#caad86','window-light',.043);
    }
    face.ledge(0,1,y+.78,y+.867,.108,'#bfb9a7');
    face.ledge(0,1,roof-.115,roof-.021,.066,'#b9b9aa');
    if(main){
      face.panel(.006,.682,y+1.61,y+3.81,'#46545b','glass',.050);
      for(const t of [.30,.39,.48,.57,.66])face.ledge(t-.002,t+.002,y+1.64,y+3.78,.062,'#85928f');
      face.ledge(.71,.972,y+2.776,y+3.907,.079,'#e9e5dc');
      facadeMark(face,'SARATH CITY',.841,y+3.535,3.45,.297,.09,'#242d39');
      facadeMark(face,'CAPITAL MALL',.841,y+3.131,3.45,.263,.09,'#242d39');
      entry(art,face,y,face.length*.41,.47,'#aba99d');
    }else if(e===0){
      // AMB and The Hub sit above the grouped shop signs on the adjoining
      // patterned wall. Keep the wraparound glass corner free of lettering.
      face.panel(.69,.994,y+.891,y+3.94,'#577584','glass',.062);
      for(const [name,t,paint,ink] of [['AMB',.344,'#1b2645','#ebc16d'],['the HUB',.46,'#282734','#fff7ed']] as const){
        face.ledge(t-.044,t+.044,y+2.52,y+3.56,.083,paint);
        facadeMark(face,name,t,y+3.11,1.025,.304,.094,ink);
        if(name==='AMB')facadeMark(face,'CINEMAS',t,y+2.786,.952,.126,.094,ink);
      }
      for(const [t,brand,paint] of [[.32,'SPAR','#fffdfa'],[.466,'H M','#fffdfa'],[.611,'CROMA','#1d3938']] as const){
        face.ledge(t-.064,t+.064,y+1.343,y+1.89,.079,paint);
        facadeMark(face,brand,t,y+1.62,face.length*.111,.42,.092,brand==='CROMA'?'#fff9ed':'#ba2337');
      }
    }else if(face.length>3.0)garage(face,y,.68,'#98978e');
    yield;
  }
  roofEdge(art,ring,roof+.02,'#b9b9ab',.088);
  const roofDecks:Ring[]=[
    [[-1074.316,-594.368],[-1068.632,-592.158],[-1069.684,-589.368],[-1075.368,-591.474]],
    [[-1079.474,-583.684],[-1074.474,-581.474],[-1075.526,-579.158],[-1080.579,-581.263]],
    [[-1073.579,-581.474],[-1070.632,-580.158],[-1071.737,-577.684],[-1074.632,-578.947]],
    [[-1070.263,-581.263],[-1065.526,-582.947],[-1067.684,-578.421],[-1068.842,-577.421],[-1071.474,-578.579]],
    [[-1082.737,-589.421],[-1080.684,-592.947],[-1077.632,-591.579],[-1078.842,-588.526]],
    [[-1083.105,-585.368],[-1078.842,-586.421],[-1079.316,-584.526],[-1081.474,-582.105],[-1082.737,-582.737]],
  ];
  for(const [i,deck] of roofDecks.entries()){
    art.prism(deck,roof+.018,.045+(i%3)*.026,'#a6aaa2',i%2?'#adada0':'#cac6b5');
    roofEdge(art,deck,roof+.092+(i%3)*.026,'#9a9e95',.035);
  }
  const atriumRoofs:Ring[]=[
    [[-1076.0,-591.789],[-1071.105,-589.789],[-1071.789,-587.789],[-1076.789,-589.632]],
    [[-1078.211,-586.368],[-1073.211,-584.316],[-1074.053,-582.316],[-1078.947,-584.368]],
  ];
  for(const [a,b,c,d] of atriumRoofs){
    const at=(u:number,v:number,lift=.101):Point3=>[
      (a[0]*(1-u)+b[0]*u)*(1-v)+(d[0]*(1-u)+c[0]*u)*v,roof+lift,
      (a[1]*(1-u)+b[1]*u)*(1-v)+(d[1]*(1-u)+c[1]*u)*v,
    ];
    art.prism([a,b,c,d],roof+.020,.079,'#8c9790','#607d80');
    for(let row=0;row<6;row++)for(let col=0;col<15;col++){
      const u=(col+.30+(row%2)*.28)/15,v=(row+.36)/6;
      if((col*11+row*7)%13>8)continue;
      const direction=(col+row)%2===0?1:-1;
      art.surface([at(u-.022,v-.046),at(u+.022,v-.046),at(u,v+.052*direction)],'#e0deca');
    }
    for(const t of [.14,.32,.50,.68,.86])art.beam(at(t,0,.111),at(t,1,.111),.026,'#95a39c');
    yield;
  }
  const court:Ring=[[-1076.316,-588.316],[-1071.105,-586.316],[-1071.842,-584.053],[-1076.895,-586.211]];
  art.prism(court,roof+.012,.046,'#939383','#646e57');
  roofEdge(art,court,roof+.091,'#8a8a78',.041);
  art.prism([[-1076.105,-587.737],[-1072.737,-586.474],[-1073.211,-585.263],[-1076.579,-586.526]],roof+.052,.012,'#a5a78d','#768359');
  for(const [x,z] of [[-1073.947,-593.211],[-1069.421,-591.368],[-1065.474,-588.789],[-1064.895,-587.263],[-1066.263,-585.158],[-1067.579,-582.421],[-1072.421,-580.105],[-1081.316,-586.474],[-1082.053,-587.947],[-1079.053,-591.368],[-1075.105,-583.895],[-1076.526,-584.632]] as Point[]){
    art.box(x,z,.27,.40,.17,roof+.057,'#8d978f',-.39);
    art.box(x,z,.29,.42,.028,roof+.225,'#b7b9ac',-.39);
  }
  glazedCanopy(art,[[-1069.316,-587.789],[-1065.316,-585.105],[-1071.368,-582.211]],roof+.066,25);
  for(const {points,width,direction} of sarathParking)parkingLane(art,points,width,direction);
  parkingPortal(art,ring,[-1064.895,-586.632],.72,'PARKING IN','#aaa994');
  parkingPortal(art,ring,[-1067.737,-580.316],.72,'PARKING OUT','#aaa994');
  yield* plotGround(art,plot,mallBoundary);
}


// Street elevations from the JLL / Cityinfo property photographs. Both lots
// face a divided road. Site distances below are relative to the lobby wall.
function* highwayOffices(art:SiteArt,key:'silicon'|'cynosure') {
  const silicon=key==='silicon';
  const ring:Ring=silicon
    ?[[-998.57,-597.61],[-1003.44,-599.78],[-1005.19,-596.24],[-1000.28,-593.96]]
    :[[-1036.07,-354.87],[-1039.72,-358.04],[-1043.2,-353.92],[-1039.45,-350.78]];
  const floors=silicon?10:11,height=silicon?3.67:4.19;
  const faces=walls(art,ring),front=faces[2];
  const at=(u:number,v:number):Point=>{
    const [x,,z]=front.point(.5+u/front.length,0,v);
    return [x,z];
  };
  const y=shell(art,ring,height,silicon?'#d8d8cd':'#92a8a8','#c2beb4'),top=y+height;
  const pitch=(height-.81)/(floors-1);
  for(const wall of faces){
    const main=wall===front;
    const bays=Math.round(wall.length/.31);
    for(let row=0;row<floors-1;row++){
      const low=y+.61+row*pitch;
      const high=low+pitch*(silicon?.69:.89);
      for(let col=0;col<bays;col++){
        const t=(col+.5)/bays;
        if(silicon&&main&&t>.38&&t<.62)continue;
        const shade=(row+col*3)%7;
        wall.panel((col+.02)/bays,(col+.98)/bays,low,high,
          silicon?(shade<3?'#386785':'#47738d'):(shade<3?'#658e99':'#7099a1'),'glass',.027);
        if(shade===0)wall.panel((col+.09)/bays,(col+.91)/bays,low+.034,high-.039,'#cfbb91','window-light',.033);
      }
      wall.ledge(.005,.995,high,high+.025,silicon?.066:.044,silicon?'#eeece2':'#ccd6d6');
    }
    wall.panel(.01,.99,y+.075,y+.58,'#395767','glass',.022);
    lobbyBays(wall,y,'#a3b1b2');
    for(let n=0;n<=8;n++)wall.ledge(.004+n*.121,.028+n*.121,y+.03,y+.607,.054,'#d4d3ca');
    yield;
  }
  if(silicon){
    // Central blue curtain wall and the orange building name on the crown.
    front.ledge(.377,.623,y+.61,top+.145,.097,'#335e7d');
    for(let i=1;i<6;i++)front.panel(.377+i*.041-.002,.377+i*.041+.002,y+.651,top+.12,'#7ea0b1','metal',.109);
    for(let i=0;i<9;i++)front.panel(.38,.62,y+.61+i*pitch,y+.63+i*pitch,'#749bb1','metal',.107);
    front.ledge(.135,.865,top-.182,top+.18,.138,'#f2eee3');
    facadeMark(front,'JAYABHERI',.315,top,1.40,.31,.154,'#ac442d',false);
    facadeMark(front,'SILICON TOWERS',.626,top,1.84,.19,.154,'#ac442d',false);
  }else{
    // The curtain wall bends forward under an oversailing silver eyebrow.
    for(let i=0;i<20;i++){
      const a=i/20,b=(i+1)/20;
      const curve=(t:number,h:number,d=0)=>front.point(t,h,.075+.225*Math.sin(Math.PI*t)+d);
      for(const [lo,hi,d,color] of [[top-.37,top-.1,0,'#395e6f'],[top-.1,top+.05,.05,'#daddd7']] as const){
        art.surface([curve(a,lo,d),curve(b,lo,d),curve(b,hi,d),curve(a,hi,d)],color);
        art.surface([curve(a,hi,d),curve(b,hi,d),front.point(b,hi),front.point(a,hi)],color);
      }
    }
    facadeMark(front,'VAISHNAVI CYNOSURE',.5,top-.24,2.38,.174,.318,'#fff7df');
    for(const t of [.041,.943])front.ledge(t,t+.016,y+.60,top-.39,.105,'#d8ded9');
  }
  entry(art,front,y,1.54,.39,'#d8d9d0');
  roofEdge(art,ring,top+.01,'#e2e0d6',.044);
  officeRoof(art,ring,top);
  yield;
  const far=silicon?-5.22:-6.82,left=silicon?3.09:3.02,right=silicon?3.12:3.55;
  const curb=(u:number)=>silicon?1.86-u*.215:2.09+u*.08;
  const gate=2.36;
  yield* buildFrontage(art,[
    [at(-gate-.44,curb(-gate-.44)),at(-left,curb(-left)),at(-left,far),at(right,far),at(right,curb(right)),at(gate+.44,curb(gate+.44))],
    [at(-gate+.44,curb(-gate+.44)),at(gate-.44,curb(gate-.44))],
  ],officeBoundary);
  parkingLane(art,[at(-gate,curb(-gate)+.54),at(-gate,1.15),at(-2.21,.89),at(2.21,.89),
    at(gate,1.09),at(gate,curb(gate)+.54)],.47,1);
  const lane=silicon?2.92:3.05;
  parkingLane(art,[at(gate,1.09),at(lane,.63),at(lane,far+.80),at(lane-.43,far+.69),at(-2.59,far+.69)],silicon?.25:.44);
  parkingSpaces(art,at(-2.39,far+.47),at(2.39,far+.47),14,-1);
  for(const s of [-1,1]){
    const [x,z]=at(s*2.02,curb(s*2.02));
    const base=art.floor(x,z);
    art.box(x,z,.14,.14,.344,base,'#b9b8ae');
    art.lamp(x,z,base+.34);
  }
  for(let i=0;i<6;i++){
    const u=-1.74+i*.69,v=curb(u)-.19;
    if(v>1.29)art.tree(...at(u,v),.57+i%2*.12,'#40704a',i%2===0);
    art.tree(...at(-left+.19,-.1-i*.83),silicon?.40:.59,'#42764a',true);
  }
  if(silicon){
    // Lower-ground parking is listed for Silicon Towers. Keep the ramp on
    // its service side and out of the front drop-off.
    parkingLane(art,[at(1.29,far+.69),at(1.29,-4.01)],.37);
    parkingPortal(art,ring,at(1.29,-4.01),.62,'P','#536876');
  }
}

type FrontageTower='meridien'|'krishe'|'hsbc';

// Glazed lobby bays and shaded transoms sit behind the projecting entrance
// canopy. Keeping these on the lower storey leaves the roof signs unobstructed.
function lobbyBays(face:Wall,y:number,trim:string){
  const n=Math.max(2,Math.round(face.length/.43));
  for(let i=0;i<n;i++){
    const start=(i+.08)/n,end=(i+.92)/n;
    face.panel(start,end,y+.085,y+.495,i%3?'#476975':'#47606d','glass',.036);
    face.panel(start,end,y+.511,y+.568,'#8b9c9e','glass',.036);
    if(i%4===1)face.panel(start,end,y+.108,y+.455,'#dac6a0','window-light',.039);
    if(i%3===0)face.ledge(i/n,(i+.075)/n,y+.052,y+.59,.048,trim);
  }
}

function* westCorridor(art:SiteArt,key:FrontageTower){
  const {ring,height,door,bounds,drives,trees,parking}=frontages[key] as unknown as {
    ring:Ring;height:number;door:number;bounds:Ring[];drives:Ring[];trees:Ring;parking:[Point,Point,number,number];
  };
  const hotel=key==='meridien',bank=key==='hsbc',stone=hotel?'#e0d4bc':bank?'#c8c3ba':'#adb8ba';
  const y=shell(art,ring,height,stone,'#bcb7ae'),top=y+height;
  const faces=walls(art,ring),lobby=faces[door];
  for(const [j,wall] of faces.entries()){
    if(hotel){
      // Deep sculpted piers run continuously between the paired room windows.
      const count=Math.max(2,Math.round(wall.length/.36)),pitch=(height-1.06)/12;
      for(let i=0;i<count;i++){
        const a=(i+.13)/count,b=(i+.87)/count;
        wall.ledge(i/count,(i+.11)/count,y+.69,top-.14,.079,'#ebdbc1');
        for(let row=0;row<12;row++){
          const low=y+.71+pitch*row,light=(row*11+i*13+j)%9;
          wall.panel(a,b,low,low+pitch*.82,'#52697a','glass',.032);
          if(light<3)wall.panel(a,b,low+.025,low+.21,'#ebbd83','window-light',.045);
        }
      }
    }else if(bank){
      // Pale stone end walls punctuated by paired rows of blue ribbon glazing.
      for(let row=0;row<7;row++){
        const low=y+.63+row*.382;
        wall.panel(.042,.958,low,low+.242,'#486679','glass',.028);
        wall.ledge(.028,.972,low+.242,low+.275,.062,'#e1d9c8');
        const count=Math.ceil(wall.length/.42);
        for(let i=1;i<count;i++){
          const t=i/count;
          wall.panel(t-.004,t+.004,low,low+.242,'#a8b2b6','metal',.039);
          if((i*7+row*3+j)%6===1)wall.panel(t+.01,t+.75/count,low+.024,low+.22,'#d2b587','window-light',.041);
        }
      }
    }else{
      officeFace(wall,'trinity',y,height,14,j);
      for(let i=0;i<5;i++){
        const lo=y+.67+i*.971;
        wall.ledge(0,1,lo,lo+.081,.135,'#ecede4');
      }
    }
    wall.panel(.02,.98,y+.061,y+.595,'#355266','glass',.024);
    lobbyBays(wall,y,hotel?'#c9ad83':bank?'#e3ddcd':'#a4b3b8');
    yield;
  }
  roofEdge(art,ring,top+.03,stone,.062);
  entry(art,lobby,y,Math.min(lobby.length*.68,1.32),.34,stone);
  if(hotel){
    const face=faces[5];
    face.ledge(.03,.98,top-.33,top+.015,.118,'#3a4246');
    facadeMark(face,'LE MÉRIDIEN',.51,top-.16,1.91,.215,.13,'#f6edda');
    // The hotel has basement parking. The short branch leaves the
    // drop-off north of the columned entrance, inside the fence.
    parkingLane(art,[[-1076.42,-500.08],[-1077.12,-500.16]],.39);
    parkingPortal(art,ring,[-1077.12,-500.16],.57,'P','#596771');
    const pool:Ring=[[-1078.92,-496.33],[-1078.35,-496.16],[-1077.92,-497.82],[-1078.49,-497.97]];
    art.prism(pool,top+.007,.045,'#eae2d6','#58aeb7');
    roofEdge(art,pool,top+.067,'#eee6d2',.048);
    for(let i=0;i<6;i++)art.box(-1079.19+i*.072,-496.53-i*.243,.31,.127,.045,top+.04,'#eae5d9',-.269);
    art.box(-1077.90,-500.2,.73,1.4,.39,top,'#c2b7a5',-.198);
  }else if(bank){
    officeRoof(art,ring,top);
    for(const [x,z,a] of [[-952.33,-456.37,.652],[-951.84,-449.54,-.17]]){
      art.box(x,z,2.26,1.14,.188,top,'#c4c0b6',a);
      art.box(x,z,2.32,1.19,.045,top+.188,'#e4ded3',a);
      for(const side of [-1,1]){
        const u=x+.60*side*Math.cos(a),v=z-.60*side*Math.sin(a);
        art.cylinder(u,v,.35,.093,top+.232,'#8c9191',12);
        art.cylinder(u,v,.24,.023,top+.325,'#4e636b',12);
      }
    }
    const face=faces[1];
    face.ledge(.14,.86,top-.385,top+.022,.104,'#eae8e2');
    facadeMark(face,'HSBC',.5,top-.181,1.40,.338,.12,'#19252b',false);
  }else{
    // Keep the photovoltaic racks clear of the ridge ventilation plant.
    const roof=frame(ring);
    equipment(art,roof,roof.w*.25,0,.64,.51,top,.21);
    for(let i=0;i<5;i++)for(let j=0;j<3;j++){
      const x=-1026.54+i*.077-j*.32,z=-587.32-i*.486-j*.053;
      art.box(x,z,.291,.44,.051,top+.035,'#365c73',-.162,'metal');
    }
    lobby.ledge(.10,.90,top-.47,top-.052,.165,'#2c414b');
    facadeMark(lobby,'wework',.5,top-.25,1.42,.274,.176,'#fcf9ed');
    lobby.ledge(.045,.955,top,top+.076,.28,'#e8ece9');
  }
  yield* buildFrontage(art,bounds,officeBoundary);
  for(const [i,path] of drives.entries())parkingLane(art,path,.435,i===0?1:0);
  parkingSpaces(art,...parking);
  for(const [i,[x,z]] of trees.entries())art.tree(x,z,(hotel?.43:.65)+i%3*.055,'#40754a',hotel||i%4===1);
  for(const p of bounds[1])poleLight(art,...p,.47);
}


// Open corner verandah, with two street-facing boards and a recessed kitchen.
function* rameshwaramCafe(art:SiteArt){
  const q=yard(art,-837.36,-473.05,-.025),base=q.grade(0,0),y=base+.124;
  const stone='#aba398',timber='#503527',fascia='#332d2b',trim='#675648';
  art.grade(q.rectangle(-.35,-.1,2.2,2.08),.018,'#cdc5b9');
  q.box(0,0,1.29,1.6,.143,base-.019,stone,'granite');
  q.box(.226,.23,.81,1.11,.58,y,timber);
  q.box(.604,0,.059,1.58,.59,y,fascia);
  q.box(0,.758,1.26,.055,.59,y,fascia);
  q.box(0,0,1.375,1.685,.058,y+.578,trim);
  q.box(0,0,1.32,1.63,.225,y+.636,fascia);
  q.box(0,0,1.35,1.66,.035,y+.861,trim);
  q.box(.08,.081,1.08,1.4,.018,y+.896,'#8e8074','metal');
  for(let i=1;i<8;i++)q.box(-.46+i*.135,.081,.008,1.4,.006,y+.914,'#776d64');
  for(let i=0;i<3;i++)q.box(.28,.24+i*.205,.32,.14,.046,y+.914,'#645e58','metal');
  yield;

  for(const north of [true,false]){
    const half=north?.635:.79,side=yard(art,...q.at(north?0:-.635,north?-.79:0),q.turn+(north?Math.PI:Math.PI/2));
    const full=2*half;
    // Standing tables leave a clear line to the counter from either stair.
    const table=side.at(north?-.363:.495,-.19);
    art.cylinder(...table,.022,.177,y,'#534840',8);
    art.cylinder(...table,.096,.016,y+.177,'#e1d0aa',12);
    side.box(0,.045,full+.047,.038,.034,y+.62,fascia);
    side.box(0,.035,full+.046,.026,.02,y+.819,trim);
    // Carved frieze above the garlands. The sign projects clear of the relief.
    const count=north?9:11;
    for(let i=0;i<count;i++){
      const u=((i+.5)/count-.5)*full;
      side.box(u,.037,.1,.029,.145,y+.666,'#483a33');
      side.box(u,.054,.066,.012,.112,y+.68,fascia);
      art.cylinder(...side.at(u,.018),.016,.008,y+.571,'#ffdd9d',6,.016,'window-light');
    }
    const board=full*.87;
    side.box(0,.081,board,.049,.16,y+.651,'#251f1d');
    const sign=walls(art,side.rectangle(0,.081,board,.049))[2];
    facadeMark(sign,'RAMESHWARAM',.093,y+.731,.137,.137,.007,'#ffccad');
    facadeMark(sign,north?'THE RAMESHWARAM CAFE':'ది రామేశ్వరం కేఫ్',.577,y+.732,board*.8,.095,.008,'#ffe0cf',true,null);
    for(let i=0;i<=3;i++){
      const u=(half-.041)*(i/1.5-1);
      if(north||i>0){
        side.box(u,-.041,.052,.052,.59,y,fascia);
        for(const h of [0,.487])side.box(u,-.041,.074,.074,.087,y+h,trim);
      }
      if(i===3)break;
      const bay=(full-.082)/3,x=u+bay/2;
      art.cylinder(...side.at(x,-.195),.006,.122,y+.46,trim,6);
      art.cylinder(...side.at(x,-.195),.043,.041,y+.42,'#edac57',8,.014,'lamp');
      // Two scallops between each pair of pillars.
      for(let j=0;j<8;j++){
        const knot=(k:number)=>side.point(u+k*bay/8,.056,y+.615-.083*Math.abs(Math.sin(k*Math.PI/4)));
        art.beam(knot(j),knot(j+1),.015,j%4===0||j%4===3?'#e57519':'#ffc72e');
      }
      if(i===1)continue;
      side.box(x,-.008,bay,.022,.02,y+.159,trim);
      for(let k=1;k<7;k++)side.box(u+k*bay/7,-.008,.012,.012,.16,y,fascia);
      for(const offset of [-.077,.077]){
        const p=side.at(x+offset,.091);
        art.cylinder(...p,.055,.094,base+.021,stone,8,.07);
        for(let k=-1;k<=1;k++)art.rock(p[0]+k*.032,p[1],.046,.093+(1-Math.abs(k))*.063,y+.039,k?'#418044':'#668742',i+k,'canopy');
      }
    }
    for(let k=0;k<3;k++)side.box(0,.047+k*.084,(full-.082)/3-.018,.084,.104-k*.034,base+.02,stone,'granite');
    const centre=north?-.223:.228;
    side.box(centre,-.402,full-.55,.097,.201,y,'#9c6d47');
    side.box(centre,-.398,full-.529,.118,.021,y+.201,'#dbc9a9');
    for(let i=-1;i<=1;i++)side.box(centre+i*(full-.55)*.31,-.449,(full-.55)*.27,.017,.113,y+.336,'#ecc780','window-light');
    art.glow(...side.at(0,.014),y+.503,.71,.29);
    yield;
  }
  // Low kerbside planters return at the corner, away from the doorways.
  for(const v of [-.72,.585]){
    q.box(-1.227,v,.152,.56,.074,base+.019,stone);
    for(let k=-2;k<=2;k++)art.rock(...q.at(-1.227,v+k*.106),.093,.094,base+.121,k%2?'#437047':'#658349',k,'canopy');
  }
}

type WestBlock={
  ring:Ring;height:number;floors:number;look:Office;mark:string;front:number;canopy:number;
  bounds:Ring[];trees:Ring;parking:[Point,Point,number,number][];access:Ring;
};

function* westOffices(art:SiteArt,key:keyof typeof west){
  const blocks=west[key] as unknown as WestBlock[];
  if(key==='ananth'){
    // The two offices share the island between the four service roads.
    const garden:Ring=[[-993.285,-508.404],[-991.5,-506.464],[-989.925,-507.914],[-991.81,-509.83]];
    art.grade(garden,.025,'#5e8153');
    art.path([...garden,garden[0]],.082,.047,'#c9c3af');
    for(const [x,z] of garden){
      art.tree(x,z,.66,'#44744f',true);
      art.tree((x-991.63)/2,(z-508.15)/2,.54,'#3a6941');
    }
    poleLight(art,-991.63,-508.15,.53);
  }
  for(const {ring,height,floors,look,mark,front,canopy,bounds,trees,parking,access} of blocks){
    const mall=key==='preston',hospital=key==='pace',tower=key==='vasavi';
    const style=profile[look],stone=hospital?'#ebeae1':style.stone;
    const y=shell(art,ring,height,stone,'#bfbbb3'),top=y+height;
    const faces=walls(art,ring),lobby=faces[front];
    for(const [j,wall] of faces.entries()){
      if(mall){
        const panels=Math.max(2,Math.ceil(wall.length/.78));
        for(let n=0;n<panels;n++){
          const a=n/panels,b=(n+.96)/panels;
          const glazing=n>=panels*.30&&n<panels*.70;
          wall.panel(a,b,y+.66,top-.17,glazing?'#42677e':'#ab8863',glazing?'glass':'metal',.038);
          for(let k=1;k<5;k++){
            const h=y+.67+(height-.87)*k/5;
            wall.ledge(a,b,h,h+.024,.05,glazing?'#9cb4bd':'#dfc495');
          }
        }
        wall.ledge(0,1,top-.18,top,.092,'#e9d9bc');
      }else{
        officeFace(wall,look,y,height,floors,j);
        if(tower||key==='value'||key==='franklin'){
          const bays=Math.ceil(wall.length/(tower?.91:1.74));
          for(let k=1;k<bays;k++)wall.ledge(k/bays-.007,k/bays+.007,y+.63,top-.15,.123,tower?'#aebec2':style.edge);
        }
        if(hospital&&j!==front){
          wall.ledge(.12,.24,y+.68,top-.09,.105,'#e1e0d8');
          wall.ledge(.72,.76,y+.68,top-.09,.105,'#3e487a');
        }
      }
      wall.panel(.018,.982,y+.042,y+.61,'#385364','glass',.023);
      const doors=Math.ceil(wall.length/.53);
      for(let k=1;k<doors;k++)wall.panel(k/doors-.01,k/doors+.01,y+.05,y+.62,style.edge,'metal',.039);
      if(j%2===1)yield;
    }
    roofEdge(art,ring,top+.025,stone,.059);
    officeRoof(art,ring,top,key==='value'||key==='franklin'||tower);
    entry(art,lobby,y,Math.min(1.22,lobby.length*.57),canopy,style.edge);
    if(mall){
      lobby.ledge(.30,.70,top-.58,top-.08,.133,'#433e3c');
      facadeMark(lobby,mark,.50,top-.33,2.8,.32,.15,'#f2ddae');
      lobby.ledge(.77,.92,top-.60,top-.08,.133,'#302e2a');
      lobby.ledge(.065,.267,y+.79,y+1.24,.112,'#3c3226');
      facadeMark(lobby,'PISTA HOUSE',.166,y+1.015,lobby.length*.19,.41,.125,'#fdd489');
      Object.assign(art.signs!.at(-1)!,{tenantId:'pista-house-preston-prime',paintMark:pistaMark});
      facadeMark(lobby,'PVR',.845,top-.34,1.06,.36,.15,'#f6ce75');
      // Keep the basement entrance on the short service elevation,
      // separate from the shallow pedestrian forecourt and the PVR sign.
      const service=faces[2];
      const [px,,pz]=service.point(.5,0),[ax,,az]=service.point(.5,0,.46);
      parkingLane(art,[[ax,az],[px,pz]],.527);
      parkingPortal(art,ring,[px,pz],.76,'P B1–B4','#475561');
    }else{
      const branded=key==='value'||key==='osi'||key==='franklin'||hospital;
      const h=hospital?.86:key==='franklin'?.62:key==='value'?.74:key==='osi'?.635:.42;
      const width=Math.min(lobby.length*.84,hospital?1.04:key==='franklin'?3.86:key==='value'?2.36:2.37);
      const half=width*.5/lobby.length;
      lobby.ledge(.5-half,.5+half,top-h,top+.027,.148,branded?'#f1efea':'#294455');
      facadeMark(lobby,mark,.5,top-h*.48,width*.91,h*.82,.161,branded?'#213953':'#f8e6c9',!branded);
    }
    yield* buildFrontage(art,bounds,officeBoundary);
    if(access.length>1){
      if(key==='value'||hospital)parkingLane(art,access,.58);
      else art.path(access,Math.min(.6,lobby.length*.42),.052,'#c0b4a1');
    }
    for(const lot of parking){
      const [[x,z],[u,v]]=lot,a=Math.atan2(v-z,u-x);
      art.path([[x-.21*Math.sin(a),z+.21*Math.cos(a)],[u-.21*Math.sin(a),v+.21*Math.cos(a)]],.48,.047,'#838989');
      parkingSpaces(art,...lot);
    }
    for(const [n,[x,z]] of trees.entries()){
      art.cylinder(x,z,.146,.036,art.floor(x,z)+.009,'#688453',8);
      art.tree(x,z,.46+n%4*.067,n%2?'#487047':'#3f7851',n%5===1);
    }
    yield;
  }
}


// The Platina has a full-depth void between the two office wings. Build
// the wings and overhead gallery separately so the plaza stays open.
function* platina(art:SiteArt,block:WestBlock){
  const {ring,height,front}=block;
  const [a,b,c,d]=ring;
  const along=(p:Point,q:Point,t:number):Point=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const slice=(start:number,end:number):Ring=>[
    along(d,a,end),along(c,b,end),along(c,b,start),along(d,a,start),
  ];
  const grade=ring.map(([x,z])=>art.floor(x,z));
  const y=Math.max(...grade)+.035,top=y+height;
  art.prism(ring,Math.min(...grade)-.10,y-Math.min(...grade)+.10,'#99968a','#c6bfad');
  for(const [l,r] of [[0,.427],[.573,1]]){
    const wing=slice(l,r);
    art.prism(wing,y,height,'#c1c2bd','#bfbab1',[],'architectural');
    for(const [k,wall] of walls(art,wing).entries()){
      if(k===front){
        wall.panel(0,1,y+.64,top-.14,'#467587','glass',.032);
        for(let i=0;i<25;i++){
          const low=y+.64+i*(height-.85)/25;
          wall.ledge(0,1,low,low+.023,.075,'#b1c1c2');
        }
        for(let i=0;i<14;i++)wall.panel(i/14,i/14+.006,y+.64,top-.15,'#94a9af','metal',.048);
      }else officeFace(wall,k===1?'softsol':'optum',y,height,block.floors,k);
      lobbyBays(wall,y,'#b0b7b6');
      yield;
    }
    officeRoof(art,wing,top);
  }
  const gallery=slice(.427,.573),level=top-.98;
  art.prism(gallery,level,.98,'#afbcc0','#bfbab1');
  for(const i of [1,3]){
    const f=walls(art,gallery)[i];
    f.panel(.012,.988,level+.093,top-.11,'#3b647a','glass',.025);
    for(let j=0;j<6;j++)f.ledge(0,1,level+.1+j*.143,level+.125+j*.143,.071,'#bbc7c6');
  }
  const signFace=walls(art,ring)[front];
  signFace.ledge(.42,.58,top-.515,top-.06,.096,'#294653');
  facadeMark(signFace,'THE PLATINA',.5,top-.293,2.32,.25,.12,'#f5ead6');
  for(const t of [.433,.567]){
    const [x,,z]=signFace.point(t,0,-.36);
    art.cylinder(x,z,.072,level-y,y,'#e4e0d3',10);
    art.lamp(x,z,y+.67);
  }
  roofEdge(art,ring,top+.025,'#d9dcd4',.064);
}

function* westernCorridor(art:SiteArt,key:keyof typeof corridor){
  const site=corridor[key][0] as unknown as WestBlock&{ramp:Ring};
  const {ring,height,floors,look,mark,front,canopy,bounds,trees,parking,access,ramp}=site;
  if(key==='platina')yield* platina(art,site);
  else{
    const coffee=key==='heartCup',mall=key==='sln',steel=key==='broadridge'||key==='melange';
    const style=profile[look],trim=coffee?'#825039':mall?'#ded4b8':style.edge;
    const y=shell(art,ring,height,coffee?'#824b36':style.stone,coffee?'#a9846c':'#c3bfb3'),top=y+height;
    const faces=walls(art,ring),lobby=faces[front];
    for(const [j,face] of faces.entries()){
      if(coffee){
        // Timber slats and deep shade over the street windows.
        const count=Math.ceil(face.length/.26);
        face.panel(.01,.99,y+.12,top-.28,'#2d4449','glass',.021);
        for(let i=0;i<count;i++){
          face.ledge(i/count,(i+.11)/count,y+.095,top-.21,.067,'#c6935d');
          if(i%3===2)face.panel((i+.14)/count,(i+.94)/count,y+.19,y+.51,'#dfb479','window-light',.026);
        }
        face.ledge(0,1,top-.31,top,.089,'#412c25');
        face.ledge(0,1,top-.052,top,.142,'#9b7144');
      }else{
        officeFace(face,look,y,height,floors,j);
        lobbyBays(face,y,trim);
        if(mall){
          // A two-storey shop base with an oversailing cornice.
          face.ledge(.002,.998,y+.65,y+.749,.113,'#ceb68f');
          face.panel(.01,.99,y+.742,y+1.40,'#486372','glass',.116);
          const count=Math.ceil(face.length/.74);
          for(let k=0;k<count;k++)face.ledge(k/count,(k+.064)/count,y+.08,y+1.45,.14,'#e4dcc5');
          face.ledge(0,1,y+1.40,y+1.49,.154,'#a57c53');
        }else if(steel||key==='kohinoor'){
          const count=Math.ceil(face.length/(steel?1.16:.79));
          for(let k=1;k<count;k++){
            const t=k/count;
            face.ledge(t-.028/face.length,t+.028/face.length,y+.6,top-.16,.116,steel?'#acb7b2':'#e0dbcc');
          }
        }
      }
      if(j%2===0)yield;
    }
    roofEdge(art,ring,top+.034,trim,.052);
    officeRoof(art,ring,top,mall||key==='broadridge');
    entry(art,lobby,y,Math.min(coffee?.95:1.28,lobby.length*.58),canopy,trim);
    if(coffee){
      // The crest is nearly round. Give it its own space clear of the
      // awning and keep the channel letters alongside it on the long face.
      const patio=faces[1];
      for(const wall of [lobby,patio]){
        const at=wall===lobby?.5:.5-wall.textDirection*.275;
        const half=.328/wall.length;
        wall.ledge(at-half,at+half,top-.413,top+.085,.156,'#392923');
        facadeMark(wall,mark,at,top-.164,.616,.52,.168,'#fff1d7');
      }
      facadeMark(patio,mark,.5+patio.textDirection*.104,top-.177,1.973,.158,.104,'#ffe6bd',true,null);
      // Return the timber base down to the sloping forecourt.
      for(let i=0;i<16;i++){
        const [x,,z]=patio.point((i+.5)/16,0,.024);
        const ground=art.floor(x,z);
        patio.ledge(i/16,(i+1)/16,ground-.06,y+.117,.033,i%2?'#724a37':'#80563d');
        if(i%3===1){
          patio.panel((i+.15)/16,(i+.85)/16,y+.58,y+.603,'#ffe1a6','lamp',.073);
        }
      }
      for(const t of [.105,.862]){
        const [x,,z]=patio.point(t,0,.145);
        const floor=art.floor(x,z);
        art.cylinder(x,z,.096,.169,floor,'#955a3b',8,.119);
        art.rock(x,z,.163,.189,floor+.24,'#3a784c',t,'canopy');
      }
      patio.ledge(.12,.88,y+.64,y+.696,.267,'#8e503e');
      for(let i=0;i<12;i++){
        const a=.12+i*.062;
        patio.ledge(a,a+.035,y+.69,y+.72,.282,'#c68d64');
      }
    }else{
      const pale=key==='broadridge'||key==='kohinoor';
      const h=key==='divis'?.72:pale?.56:.42;
      const bandTop=mall?top-1.36:top;
      const w=Math.min(lobby.length*.78,key==='kohinoor'?1.41:key==='solitaire'?1.35:2.74);
      const half=w*.56/lobby.length;
      lobby.ledge(.5-half,.5+half,bandTop-h,bandTop+.012,.15,pale?'#f5f1e6':'#273e4a');
      const ink=key==='melange'?'#a3f598':pale?'#233845':'#f8ebd0';
      facadeMark(lobby,mark,.5,bandTop-h*.48,w,h*.83,.165,ink,!pale);
      if(key==='psr'){
        lobby.ledge(.044,.244,top-.566,top-.062,.144,'#f2f3ef');
        facadeMark(lobby,'COPART',.144,top-.315,1.17,.445,.156,'#124478',false);
      }
      if(key==='solitaire'){
        lobby.ledge(.38,.62,top-.655,top-.421,.146,'#273e4a');
        sign(lobby,'SOLITAIRE',top-.539,'#f9edcf',.5,.158,.028);
      }
      if(mall){
        // The serviced apartments crown the mall. SPAR occupies the lower
        // sign panel above the entrance, below the building name.
        lobby.ledge(.31,.69,top-1.03,top-.133,.152,'#f6f1de');
        facadeMark(lobby,'MARRIOTT EXECUTIVE APARTMENTS',.5,top-.58,1.67,.8,.17,'#423221',false);
        lobby.ledge(.295,.705,y+1.97,y+2.392,.163,'#fffefa');
        facadeMark(lobby,'SPAR',.5,y+2.18,1.83,.337,.178,'#bc2331');
        for(const [t,label] of [[.428,'EXIT'],[.572,'ENTRY']] as const){
          lobby.ledge(t-.06,t+.06,y+.738,y+.92,.156,'#a42a34');
          facadeMark(lobby,label,t,y+.83,.425,.096,.168,'#fff7e9');
        }
        const side=faces[2];
        side.ledge(.34,.66,y+1.478,y+1.909,.169,'#374c50');
        facadeMark(side,mark,.50,y+1.70,2.45,.25,.182,'#f2e4bd');
      }
    }
  }
  yield* buildFrontage(art,bounds,officeBoundary);
  if(access.length>1)art.path(access,.535,.043,'#bdb29e');
  if(ramp.length===2){
    parkingLane(art,ramp,.42);
    parkingPortal(art,ring,ramp[0],.63,'P','#494f51');
  }
  for(const lot of parking){
    const [[x,z],[u,v]]=lot,a=Math.atan2(v-z,u-x);
    art.path([[x-.21*Math.sin(a),z+.21*Math.cos(a)],[u-.21*Math.sin(a),v+.21*Math.cos(a)]],.48,.047,'#858987');
    parkingSpaces(art,...lot);
  }
  for(const [n,[x,z]] of trees.entries()){
    const narrow=key!=='broadridge'&&key!=='heartCup'&&key!=='sbr';
    art.cylinder(x,z,narrow?.098:.15,.046,art.floor(x,z)+.005,'#698152',8);
    art.tree(x,z,(narrow?.38:.51)+n%3*.065,n%2?'#457149':'#487c4a',narrow||n%4===0);
  }
}

type CommercialPlot={
  ring:Ring;height:number;levels:number;front:number;depth:number;pad:Ring;bounds:Ring[];
  walk:Ring;drives:Ring[];parking:[Point,Point,number][];trees:Ring;
};
type CommercialKey=keyof typeof westCommercial;
const commercialStyle={
  cyient:['CYIENT','#bcc2bb','#f1e8da','#28516b'],
  deloitteGH:['DELOITTE','#7f959b','#c9ccbf','#253d46'],
  deloitteRMZ:['DELOITTE','#b89884','#e5d6bf','#263c44'],
  lemon:['LEMON TREE HOTEL','#d2c5ab','#f1e7ce','#f6f4e9'],
  kphbBsnl:['BSNL','#d5cebc','#a88765','#f7f1e4'],
  kphbDmart:['DMART','#d9d7c1','#277657','#f6f5e6'],
  ratna:['RATNADEEP','#d3bea1','#db4039','#144a3d'],
  kia:['KIA','#c1c1ba','#444a4d','#233139'],
  skoda:['SKODA','#d6dad1','#335849','#f6f6ed'],
} as const;

function commercialBadge(face:Wall,mark:string,back:string,y:number,w:number,h:number,t=.5) {
  const width=Math.min(w,face.length*Math.min(t,1-t)*1.73);
  const half=width*.56/face.length;
  face.ledge(t-half,t+half,y-h*.56,y+h*.56,.153,back);
  facadeMark(face,mark,t,y,width,h,.169,'#fcf4e3');
}

// Separate recessed rollers from the ribbed sheet cladding between service bays.
function workshop(face:Wall,y:number,top:number,bays:boolean,trim:string) {
  const n=Math.ceil(face.length/.175);
  for(let i=0;i<n;i++)face.panel(i/n,(i+.13)/n,y+.10,top-.19,'#989f9c','metal',.022);
  face.ledge(0,1,y+.025,y+.112,.043,trim);
  face.ledge(0,1,top-.23,top,.056,trim);
  if(!bays)return;
  const count=Math.floor(face.length/.92);
  for(let i=0;i<count;i++){
    if(Math.abs((i+.5)/count-.5)*face.length<.95)continue;
    const a=(i+.095)/count,b=(i+.905)/count;
    face.panel(a,b,y+.048,y+.714,'#29363b','solid',.049);
    const sill=y+(i%3===1?.40:.12);
    face.panel(a,b,sill,y+.714,'#879399','metal',.056);
    for(let lift=sill+.054;lift<y+.70;lift+=.066)face.panel(a,b,lift,lift+.014,'#626e74','solid',.063);
    face.ledge(a-.003,b+.003,y+.715,y+.752,.088,'#e4e2d7');
    face.panel(a,b,y+.357,y+.452,'#3b5259','glass',.068);
  }
}

function punchedWindows(face:Wall,y:number,top:number,levels:number,hotel:boolean) {
  const n=Math.max(2,Math.round(face.length/(hotel?.46:.55)));
  const step=(top-y-.81)/levels;
  for(let row=0;row<levels;row++){
    const low=y+.65+row*step;
    for(let i=0;i<n;i++){
      const a=(i+.17)/n,b=(i+.83)/n;
      const tint=hotel&&i%4===1?'#bd8f61':'#ede1c9';
      face.panel(i/n,(i+1)/n,low,low+step,tint);
      face.panel(a,b,low+.064,low+step-.053,'#465f6a','glass',.024);
      if((i+row*5)%7===2)face.panel(a,b,low+.075,low+step-.06,'#d7be8f','window-light',.036);
      face.ledge(a,b,low+step-.05,low+step-.022,.074,'#b1a692');
    }
  }
}

function* westCommercialSite(art:SiteArt,key:CommercialKey) {
  const [brand,stone,trim,back]=commercialStyle[key];
  const shop=key==='ratna'||key==='kphbDmart',service=key==='kia'||key==='skoda';
  const plots=westCommercial[key] as unknown as CommercialPlot[];
  for(const [block,plot] of plots.entries()){
    const {ring,height,levels,front,depth,pad,bounds,walk,drives,parking,trees}=plot;
    const y=shell(art,ring,height,stone,service?'#acb6b6':'#c4bfb2'),top=y+height;
    const faces=walls(art,ring),lobby=faces[front],f=frame(ring);
    art.grade(pad,.023,service?'#969895':'#b4ae9c');
    for(const [i,face] of faces.entries()){
      const main=i===front;
      if(service){
        workshop(face,y,top,key==='kia'?i===0:main,trim);
      }else if(key==='lemon'||key==='kphbBsnl'){
        lobbyBays(face,y,trim);
        punchedWindows(face,y,top,levels,key==='lemon');
        if(key==='lemon'){
          face.ledge(.014,.068,y+.57,top,.063,'#806552');
          face.ledge(.934,.986,y+.57,top,.063,'#806552');
          face.ledge(0,1,top-.18,top,.106,'#614940');
        }
      }else if(shop){
        lobbyBays(face,y,trim);
        face.ledge(0,1,y+.58,y+.68,.078,trim);
        if(key==='ratna'){
          const n=Math.ceil(face.length/.35);
          for(let k=0;k<n;k++){
            face.panel((k+.04)/n,(k+.96)/n,y+.69,top-.23,'#49616a','glass',.024);
            face.ledge(k/n,(k+.11)/n,y+.69,top-.17,.079,'#bca98f');
          }
          face.ledge(0,1,top-.25,top,.074,'#875f47');
        }else{
          face.ledge(.01,.99,top-.19,top-.036,.07,trim);
          const n=Math.ceil(face.length/.57);
          for(let k=0;k<n;k++)face.panel((k+.12)/n,(k+.88)/n,y+.77,y+.94,'#506a68','glass',.034);
        }
      }else{
        const look=key==='cyient'?'cognizant':key==='deloitteGH'?'tech':'omega';
        officeFace(face,look,y,height,levels,i+block*3);
        lobbyBays(face,y,trim);
        if(key==='deloitteGH'&&face.length>2.5){
          for(const t of [.075,.925])face.ledge(t-.022,t+.022,y+.58,top,.138,'#c3ccc9');
        }
      }
      if(i%2===1)yield;
    }
    entry(art,lobby,y,Math.min(lobby.length*.53,1.17),depth,service?'#606c6d':trim);
    if(service){
      const kia=key==='kia';
      commercialBadge(lobby,brand,back,top-.168,kia?1.13:2.29,.313);
      if(kia)commercialBadge(faces[0],brand,back,top-.27,1.38,.52);
      else sign(lobby,'SERVICE',top-.16,'#f8f5ed',.84,.104,.029);
      // Shallow metal ridges and paired strips of translucent skylights.
      const count=Math.ceil(f.w/.37);
      for(let i=0;i<count;i++)art.box(...f.at(f.w*((i+.5)/count-.5),0),.029,f.d*.94,.032,top,'#ccd0c6',f.angle,'metal');
      for(const side of [-1,1])art.box(...f.at(0,side*f.d*.263),f.w*.77,.164,.038,top+.023,'#839b9f',f.angle,'glass');
    }else{
      officeRoof(art,ring,top,key==='kphbDmart'||key==='deloitteGH');
      if(key==='kphbBsnl'){
        commercialBadge(lobby,brand,back,top-.426,.77,.69);
        sign(faces[1],'TELEPHONE EXCHANGE',top-.121,'#614535',.5,.09,.031);
        const point=(a:number,b:number,h:number):Point3=>{
          const [x,z]=f.at(a-f.w*.31,b);
          return [x,top+h,z];
        };
        for(const a of [-1,1])for(const b of [-1,1]){
          art.beam(point(.117*a,.117*b,0),point(.031*a,.031*b,.74),.018,'#646d6e');
          art.beam(point(.108*a,.108*b,.08),point(-.054*a,.054*b,.52),.012,'#8e9088');
        }
        art.beam(point(0,0,.7),point(0,0,.93),.031,'#a64338');
        art.lamp(...f.at(-f.w*.31,0),top+.94);
      }else if(key==='lemon'){
        commercialBadge(lobby,brand,back,top-.428,1.43,.747,.25);
        commercialBadge(faces[2],brand,back,top-.394,1.35,.674);
      }else if(shop){
        commercialBadge(lobby,brand,back,y+.981,2.27,.51);
        commercialBadge(faces[key==='ratna'?3:2],brand,back,top-.327,1.93,.467);
      }else if(key==='deloitteRMZ'&&block>1){
        commercialBadge(faces[block===2?3:4],'RMZ','#f5f5f0',top-.377,.85,.61);
      }else{
        commercialBadge(lobby,brand,back,top-.279,2.42,.437);
        if(key==='deloitteGH')commercialBadge(faces[6],brand,back,top-.279,2.42,.437);
      }
    }
    roofEdge(art,ring,top+.023,trim,.056);
    yield* buildFrontage(art,bounds,shop?mallBoundary:officeBoundary);
    art.path(walk,.59,.049,'#d0c2ab');
    for(const drive of drives)parkingLane(art,drive,.49);
    for(const [a,b,n] of parking){
      const turn=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;
      const at=(t:number):Point=>[a[0]+(b[0]-a[0])*t+.216*Math.cos(turn),a[1]+(b[1]-a[1])*t+.216*Math.sin(turn)];
      art.path([at(0),at(1)],.463,.059,'#7e8483');
      parkingSpaces(art,a,b,n,1,.073);
      for(let j=0;j<n;j++)if(j%3!==1)art.parkVehicle('car',...at((j+.5)/n),turn,.356,.074,['#e1ded1','#46555e','#9c4435','#80969c'][j%4]);
    }
    for(const [n,[x,z]] of trees.entries()){
      art.cylinder(x,z,.139,.036,art.floor(x,z)+.019,'#758950',9);
      art.tree(x,z,.432+n%4*.066,n%2?'#54784a':'#416a46',n%3===1);
    }
    yield;
  }
}


// Local coordinates follow the two plots. Along increases toward the south,
// out increases toward the main road. The lanes between them are in the road tiles.
function forecourt(along:number,out:number):Point {
  return [-1037.465-.3628*along-.9318*out,-622.73+.9318*along-.3628*out];
}

// The ground floor is recessed behind the fascia. Both the shell and the
// close-up vehicles use this same surveyed front edge and finished floor.
export function harshaDisplay(art:SiteArt){
  const ring=kothaguda.toyota as Ring;
  const [,[ax,az],[bx,bz]]=ring;
  const q=yard(art,(ax+bx)/2,(az+bz)/2,Math.atan2(bz-az,bx-ax));
  const {floor:y,low}=shellLevels(art,ring);
  return {q,y,low,width:2.72,depth:.87,glassTop:.498,panes:[-1.36,-.91,-.31,0,.31,.91,1.36]};
}

function harshaShell(art:SiteArt,ring:Ring,height:number){
  const {q,y,low,width,depth,glassTop,panes}=harshaDisplay(art);
  art.prism(ring,low-.15,y-low+.15,'#807a6e','#ddd6c6');
  art.prism(ring,y+glassTop,height-glassTop,'#ecebe5','#ccd1cd',[],'architectural');
  // Return the sides into the recess rather than leaving a solid front behind the glass.
  art.prism([ring[0],ring[1],q.at(-width/2,0),q.at(-width/2,-depth),
    q.at(width/2,-depth),q.at(width/2,0),ring[2],ring[3]],y,glassTop,'#e7e3dc','#ecebe5');
  q.box(0,-depth/2,width,depth,.018,y+glassTop-.018,'#ede7d9');
  q.box(0,-depth+.01,width,.018,.29,y+.063,'#b9c4cb');
  q.box(0,-depth+.021,width,.012,.026,y+.265,'#bb2331');
  for(const u of panes)q.box(u,.014,.018,.031,glassTop,y,'#b0babe','metal');
  for(const u of [-.032,.032])q.box(u,.041,.009,.011,.126,y+.104,'#485058','metal');
  for(const u of [-.88,0,.88]){
    q.box(u,-.21,.61,.055,.012,y+glassTop-.034,'#ffe9bc','lamp');
    art.glow(...q.at(u,-.12),y+.27,.53,1.2);
  }
  for(const u of [-.36,0,.36])q.box(0,u-.435,width,.009,.003,y,'#aea799');
  return y;
}

function* kothagudaSite(art:SiteArt,key:'toyota'|'pranava'){
  const tower=key==='pranava',ring=kothaguda[key] as Ring;
  const height=techIndex[key].footprintHeights[0];
  const y=tower?shell(art,ring,height,'#bec4c4','#ccd1cd'):harshaShell(art,ring,height),top=y+height;
  const faces=walls(art,ring),front=edgeFacing(faces,-.932,-.363);
  const p=forecourt;
  if(tower){
    // Two retail floors under nine continuous blue-glass office floors.
    const step=(height-1.04)/9;
    for(const [i,wall] of faces.entries()){
      const side=wall.length>5,n=side?21:8;
      const start=side&&i===1?.17:0,end=side&&i===3?.83:1;
      for(let row=0;row<11;row++){
        const base=y+(row<2?row*.52:1.04+(row-2)*step),rise=row<2?.52:step;
        wall.panel(start,end,base+.005,base+rise,'#284b65','metal',.017);
        for(let k=0;k<n;k++){
          const a=start+k*(end-start)/n,b=a+(end-start)/n;
          wall.panel(a+.006/wall.length,b-.006/wall.length,base+.021,base+rise-.011,
            row<2?'#294453':(k*3+row+i)%5===1?'#49799a':'#3f6b90','glass',.026);
          if(row>1&&(k+row*3+i)%11===4)
            wall.panel(a+.009,b-.009,base+.082,base+rise-.085,'#dbb580','window-light',.028);
        }
        if(side)wall.ledge(i===1?0:end,i===1?start:1,base+.14,base+.21,.025,'#828e96');
      }
      wall.ledge(0,1,y+.99,y+1.047,.068,'#d2d6d4');
      if(side)yield;
    }
    entry(art,front,y,.73,.235,'#dfdbd0');
    front.ledge(.019,.487,y+.703,y+.953,.075,'#163d59');
    facadeMark(front,'LVPEI',.251,y+.828,1.19,.223,.089,'#233e70');
    facadeMark(front,'LAHOTI EYE CENTRE',.743,y+.828,1.22,.141,.085,'#fff7ed');
    facadeMark(front,'KONE',.831,y+1.04+6.5*step,.513,.267,.06,'#fff7ee');
    facadeMark(front,'PRANAVA',.69,y+1.04+8.5*step,1.09,.173,.052,'#fff8ec');
    const flank=edgeFacing(faces,-.363,.932);
    facadeMark(flank,'INNOV8',.858,y+1.04+5.5*step,1.15,.166,.047,'#f8f5ef');
    // The west drop-off connects two parallel driveways. Leave both gates open.
    art.grade([p(-6.68,.31),p(-3.49,.29),p(-3.43,3.73),p(-6.6,3.82)],.024,'#b5aea1');
    art.path([p(-5,.36),p(-5,2.69)],.58,.05,'#d5cbbb');
    yield* buildFrontage(art,[
      [p(-6.73,1.4),p(-6.62,2.51)],
      [p(-6.08,3.79),p(-3.85,3.75)],
      [p(-2.83,3.75),p(-2.5,3.75),p(-2.5,-7.4),p(-2.82,-7.4)]
    ],officeBoundary);
    for(const u of [-5.97,-4.01]){
      const [x,z]=p(u,3.41);
      art.cylinder(x,z,.22,.052,art.floor(x,z)+.029,'#668351',10);
      art.tree(x,z,1.02,'#416840',true);
    }
    for(let i=0;i<10;i++){
      const u=-6.39+.146*i+(i>=5?1.25:0);
      art.parkVehicle('scooter',...p(u,1.86),-2.76,.183,.05);
    }
    for(const v of [-6.82,-5.5,-3.63,-1.71,.14,1.63,2.77])
      art.tree(...p(-2.65,v),.63,'#406f42');
  }else{
    for(const wall of faces){
      const main=wall===front;
      const n=main?7:14;
      for(let row=main?1:0;row<3;row++){
        const low=y+[.051,.735,1.268][row],high=y+[.50,.998,1.411][row];
        const span=main?.84:.93;
        for(let i=0;i<n;i++){
          const a=(1-span)/2+span*i/n;
          wall.panel(a,a+span/n-.014/wall.length,low,high,row===0?'#3a515b':row===1?'#6997a7':'#92b6b4','glass',.019);
        }
      }
      wall.ledge(0,1,y+.501,y+.689,.052,'#efeee8');
      wall.ledge(0,1,top-.086,top,.041,'#e0e2e0');
    }
    facadeMark(front,'TOYOTA',.156,y+.596,.187,.133,.068,'#cc1927');
    facadeMark(front,'TOYOTA',.335,y+.596,.699,.126,.068,'#cc1927',true,'TOYOTA WORDMARK');
    facadeMark(front,'Harsha Toyota',.733,y+.596,.912,.115,.068,'#383735',false);
    const back=p(1.91,-4.6);
    art.grade([p(-1.39,.081),p(1.68,.084),p(1.73,3.78),p(-1.3,3.78)],.024,'#c4bdb0');
    yield* buildFrontage(art,[
      [p(-1.11,3.78),p(1.72,3.78),p(1.74,.15),back,p(2.02,-7.75),p(1.69,-8.28)],
      [p(.77,-8.3),p(-1.18,-8.3),p(-1.28,-8.06)]
    ],{...officeBoundary,base:.111,rail:.052,masonry:'#ded7c5'});
    // Two-tier display rack along the street, with a clear aisle behind it.
    const angle=Math.atan2(-.932,-.363),turn=Math.atan2(-.363,-.932);
    const paint=['#f5f1e9','#414957','#af2929','#e0e3e0','#454750','#e9e4d8'];
    for(let i=0;i<=6;i++){
      const u=-1.034+i*.322;
      for(const d of [2.972,3.411]){
        const [x,z]=p(u,d);
        art.box(x,z,.025,.025,.307,art.floor(x,z)+.033,'#3a4851',angle,'metal');
      }
      if(i===6)break;
      const [x,z]=p(u+.161,3.19);
      art.box(x,z,.321,.489,.031,art.floor(x,z)+.299,'#536065',angle,'metal');
      for(const level of [0,1])art.parkVehicle('car',x,z,turn,.408,.046+level*.291,paint[(i+level*2)%6]);
    }
    const [x,z]=p(1.34,3.395);
    const ground=art.floor(x,z)+.033;
    const panel=[p(1.085,3.455),p(1.595,3.455),p(1.595,3.335),p(1.085,3.335)];
    art.prism(panel,ground,1.081,'#eeeae3','#d7d9d7');
    const post=edgeFacing(walls(art,panel),-.932,-.363);
    facadeMark(post,'TOYOTA',.5,ground+.906,.266,.18,.018,'#b91429');
    facadeMark(post,'TOYOTA',.5,ground+.747,.374,.073,.018,'#b91429',true,'TOYOTA WORDMARK');
    facadeMark(post,'Harsha Toyota',.5,ground+.4,.468,.071,.018,'#333639',false);
    art.glow(x,z,ground+.714,1.1,2);
    for(const u of [-1.23,1.51])art.tree(...p(u,1.02),2.29,'#3d6846',true);
    for(const v of [-4.04,-2.85,-1.73,-.8,1.94])art.tree(...p(1.633,v),.556,'#457143');
  }
  yield;
  officeRoof(art,ring,top,false);
  roofEdge(art,ring,top+.023,'#c4c7c7',.048);
}

export const techPrecinctBuilders:Record<TechPrecinctKey| 'saved:sarath',(art:SiteArt)=>Generator<void>>={
  'tech-precinct:cyient':art=>westCommercialSite(art,'cyient'),
  'tech-precinct:toyota':art=>kothagudaSite(art,'toyota'),
  'tech-precinct:pranava':art=>kothagudaSite(art,'pranava'),
  'tech-precinct:kphbBsnl':art=>westCommercialSite(art,'kphbBsnl'),
  'tech-precinct:kphbDmart':art=>westCommercialSite(art,'kphbDmart'),
  'tech-precinct:lemon':art=>westCommercialSite(art,'lemon'),
  'tech-precinct:deloitteGH':art=>westCommercialSite(art,'deloitteGH'),
  'tech-precinct:deloitteRMZ':art=>westCommercialSite(art,'deloitteRMZ'),
  'tech-precinct:ratna':art=>westCommercialSite(art,'ratna'),
  'tech-precinct:kia':art=>westCommercialSite(art,'kia'),
  'tech-precinct:skoda':art=>westCommercialSite(art,'skoda'),
  'tech-precinct:value':art=>westOffices(art,'value'),
  'tech-precinct:ananth':art=>westOffices(art,'ananth'),
  'tech-precinct:nheights':art=>westOffices(art,'nheights'),
  'tech-precinct:osi':art=>westOffices(art,'osi'),
  'tech-precinct:pace':art=>westOffices(art,'pace'),
  'tech-precinct:rameshwaram':rameshwaramCafe,
  'tech-precinct:franklin':art=>westOffices(art,'franklin'),
  'tech-precinct:preston':art=>westOffices(art,'preston'),
  'tech-precinct:vasavi':art=>westOffices(art,'vasavi'),
  'tech-precinct:qcity':art=>westOffices(art,'qcity'),
  'tech-precinct:sln':art=>westernCorridor(art,'sln'),
  'tech-precinct:platina':art=>westernCorridor(art,'platina'),
  'tech-precinct:psr':art=>westernCorridor(art,'psr'),
  'tech-precinct:melange':art=>westernCorridor(art,'melange'),
  'tech-precinct:broadridge':art=>westernCorridor(art,'broadridge'),
  'tech-precinct:kohinoor':art=>westernCorridor(art,'kohinoor'),
  'tech-precinct:heartCup':art=>westernCorridor(art,'heartCup'),
  'tech-precinct:sbr':art=>westernCorridor(art,'sbr'),
  'tech-precinct:solitaire':art=>westernCorridor(art,'solitaire'),
  'tech-precinct:divis':art=>westernCorridor(art,'divis'),
  'tech-precinct:krishe':art=>westCorridor(art,'krishe'),
  'tech-precinct:meridien':art=>westCorridor(art,'meridien'),
  'tech-precinct:hsbc':art=>westCorridor(art,'hsbc'),
  'tech-precinct:ramky':ramkyTowers,
  'tech-precinct:silicon':art=>highwayOffices(art,'silicon'),
  'tech-precinct:cynosure':art=>highwayOffices(art,'cynosure'),
  'tech-precinct:cosmos':art=>office(art,'cosmos'), 'tech-precinct:summit':art=>office(art,'summit'),
  'tech-precinct:kapil':art=>office(art,'kapil'), 'tech-precinct:omega':art=>office(art,'omega'),
  'tech-precinct:pearl':art=>office(art,'pearl'), 'tech-precinct:hans':art=>office(art,'hans'),
  'tech-precinct:tech':art=>office(art,'tech'), 'tech-precinct:ivy':prestige, 'saved:sarath':sarath,
  'tech-precinct:mindspaceSix':art=>office(art,'mindspaceSix'), 'tech-precinct:softsol':art=>office(art,'softsol'),
  'tech-precinct:jvp':art=>office(art,'jvp'),
  'tech-precinct:techMahindraSez':art=>office(art,'techMahindraSez'), 'tech-precinct:techMahindra':art=>office(art,'techMahindra'),
  'tech-precinct:oracle':art=>office(art,'oracle'), 'tech-precinct:trinity':art=>office(art,'trinity'),
  'tech-precinct:cognizant':art=>office(art,'cognizant'), 'tech-precinct:optum':art=>office(art,'optum'),
  'tech-precinct:optumFourteen':art=>office(art,'optumFourteen'), 'tech-precinct:atrium':art=>office(art,'atrium'),
  'tech-precinct:dlf':art=>office(art,'dlf'), 'tech-precinct:dps':art=>office(art,'dps'),
};
