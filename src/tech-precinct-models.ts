import { schoolSign } from './school-signs';
import { pointInPolygon } from './geo.mjs';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { glazedCanopy, parkingLane, parkingPortal } from './landmark-parking';
import { sarathParking } from './mall-parking-layout';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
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

function shell(art:SiteArt,ring:Ring,height:number,wall:string,roof:string) {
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
  const floor=high+.028;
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
    face.ledge(.04,.97,y+.77,y+.92,.34,'#9ba7a7');
    face.ledge(.07,.96,y+1.10,y+2.40,.091,'#b6a182');
    for(const [label,t,color] of [['DECATHLON',.25,'#5096db'],['PVR',.76,'#e4bd5a']] as const){
      const half=label==='PVR'?.13:.20;
      face.ledge(t-half,t+half,y+1.21,y+1.61,.106,'#444e55');
      sign(face,label,y+1.40,color,t,.119,.057);
    }
    for(let i=0;i<8;i++){
      const t=.10+i*.115;
      face.panel(t,t+.076,y+.40,y+.74,'#64909a','glass',.115);
    }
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
      if(face.length<.12)continue;
      if(floors<=2)garage(face,y,height,look.edge);
      else {
        if(key==='softsol'||key==='jvp')raidurgWindows(face,key,y,height,floors,face===front);
        else officeFace(face,key,y,height,floors,i*7+faceIndex);
        if(face!==front)garage(face,y,.54,look.edge);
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
    if(i===0||label){
      // The DPS entrance is a narrow recessed arch. The adjoining wing
      // carries the name on the same street elevation.
      const signFace=key==='omega'?edgeFacing(faces,-.405,.914):key==='dps'?
        edgeFacing(faces,front.nx,front.nz):front;
      const signLevel=key==='summit'?y+.825:key==='hans'?y+.86:key==='omega'?y+height*.67:role==='mall'?y+1.97:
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
  yield* plotGround(art,plot);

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

export const techPrecinctBuilders:Record<TechPrecinctKey| 'saved:sarath',(art:SiteArt)=>Generator<void>>={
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
