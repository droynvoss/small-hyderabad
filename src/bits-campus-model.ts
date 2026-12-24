import {facadeMark,equipment,poleLight,roofEdge,walls,word,edgeFacing} from './hitec-facade';
import {yard} from './heritage-district-kit';
import {pointInPolygon} from './geo.mjs';
import {smoothRoad} from './road-layout.mjs';
import {exterior,frame,type SiteArt,type Ring,type Point3} from './site-model-kit';
import type {MapPoint} from './transit-data';
import surveyData from './bits-campus-survey.json';

type StructureStyle='academic'|'new-academic'|'auditorium'|'hostel'|'housing'|'annex'|'mess'|'sac'|'shops'|'workshop';
type Structure={p:Ring;holes?:Ring[];style:StructureStyle;h:number};
type Tree=[number,number,number,number];
// The registered orthophoto and faculty masterplan locate the roofs and perimeter.
// The campus tour and Street View supply the façade, gate and paving details.
const survey=surveyData as {
  buildings:Structure[];wall:Ring[];gate:[MapPoint,MapPoint];lawn:Ring;courtyard:Ring;rock:MapPoint;
  beds:[string,Ring][];walks:[string,number,Ring][];trees:Tree[];roads:Ring[];solar:[number,number,number,number][];
  sports:{hockey:Ring;oldFootball:Ring;volleyball:Ring;tennis:Ring;basketball:Ring;pool:Ring;
    track:MapPoint;cricket:MapPoint;fountain:MapPoint};
};

const sandstone='#c4b39a', pale='#dbd0b6', brick='#a46a55';
const panes=['#426268','#496971','#526e70','#38515c'];
const treeColors=['#577248','#52734f','#668350','#3f633f','#6e8552','#416949'];

type Palette={wall:string;trim:string;brick:string;roof:string;pitch:number;floor:number;glazing:number};
const styles:Record<StructureStyle,Palette>={
  academic:{wall:sandstone,trim:pale,brick,roof:'#bab6aa',pitch:.59,floor:.395,glazing:.55},
  'new-academic':{wall:'#d1d3ca',trim:'#e3dfd2',brick:'#87938e',roof:'#c0c5bb',pitch:.45,floor:.39,glazing:.74},
  auditorium:{wall:'#b9977d',trim:'#d6c5a8',brick:'#9c6b57',roof:'#b8b8aa',pitch:.56,floor:.48,glazing:.63},
  hostel:{wall:'#baab95',trim:'#d8cbb4',brick:'#9b7261',roof:'#b1ada0',pitch:.42,floor:.31,glazing:.55},
  housing:{wall:'#c4b6a0',trim:'#d7cab4',brick:'#aaa194',roof:'#b5b3a6',pitch:.44,floor:.32,glazing:.66},
  annex:{wall:'#c5b69f',trim:pale,brick:'#9f8b78',roof:'#b9b4a5',pitch:.45,floor:.34,glazing:.63},
  mess:{wall:'#c3b298',trim:pale,brick:'#a37f69',roof:'#a4acaa',pitch:.54,floor:.40,glazing:.76},
  sac:{wall:'#c3b59d',trim:'#ddcfb7',brick:'#a27b66',roof:'#b8b0a1',pitch:.45,floor:.36,glazing:.65},
  shops:{wall:'#bdb397',trim:'#ded0ad',brick:'#a18569',roof:'#aaa998',pitch:.43,floor:.36,glazing:.78},
  workshop:{wall:'#b8b7aa',trim:'#c6c5b2',brick:'#82979a',roof:'#75929e',pitch:.61,floor:.42,glazing:.71},
};

function ellipse(x:number,z:number,w:number,d=w,angle=0,steps=36):Ring {
  const cos=Math.cos(angle),sin=Math.sin(angle);
  return Array.from({length:steps},(_,i)=>{
    const t=Math.PI*2*i/steps,u=Math.cos(t)*w,v=Math.sin(t)*d;
    return [x+u*cos-v*sin,z+u*sin+v*cos];
  });
}

function parapetTrim(art:SiteArt,outline:Ring,top:number,color:string) {
  const face=walls(art,outline);
  const strips=face.map(edge=>[edge.point(.015,top,.019),edge.point(.985,top,.019),
    edge.point(.985,top+.05,.019),edge.point(.015,top+.05,.019)]);
  art.surfaces(strips,color);
}

function* shell(art:SiteArt,building:Structure,seed:number) {
  const {p,h,style,holes=[]}=building,{wall,trim,brick:piers,roof,pitch,floor,glazing}=styles[style];
  const heights=p.map(([x,z])=>art.floor(x,z)).sort((a,b)=>a-b);
  const y=heights[Math.floor(heights.length*.62)]+.055;
  const top=y+h;
  art.prism(p,heights[0]-.055,y-heights[0]+.056,style==='new-academic'?'#96978a':'#a69a83',wall,holes);
  art.prism(p,y,h,wall,roof,holes);
  parapetTrim(art,p,top,trim);
  const edges=[...walls(art,p),...holes.flatMap(hole=>walls(art,hole,true))];
  const storeys=Math.max(1,Math.round((h-.11)/floor));
  const step=(h-.09)/storeys;
  const windows:Point3[][][]=panes.map(()=>[]);
  const lamps:Point3[][]=[];
  for(const [index,edge] of edges.entries()){
    if(edge.length<.36)continue;
    const count=Math.max(1,Math.round(edge.length/pitch));
    for(let k=0;k<storeys;k++){
      const sill=y+k*step+step*.23,head=sill+step*.51;
      if(edge.length>1||style==='academic')edge.panel(.015,.985,head+.022,head+.066,trim);
      for(let j=0;j<count;j++){
        const center=(j+.5)/count,half=glazing/(2*count),a=center-half,b=center+half;
        const palette=(index+j*5+seed+k)%panes.length;
        const panel=(d:number,high:number)=>[edge.point(a,sill,d),edge.point(b,sill,d),
          edge.point(b,high,d),edge.point(a,high,d)];
        windows[palette].push(panel(.019,head));
        if((j*5+k*3+index+seed)%11<4)lamps.push(panel(.024,head-.014));
      }
    }
    if(style==='academic'||style==='new-academic'||style==='hostel'){
      const pierRate=style==='hostel'?3:2;
      for(let i=0;i<=Math.ceil(count/pierRate);i++){
        const t=Math.min(.985,Math.max(.015,i*pierRate/count));
        const width=Math.min(.08,.052/edge.length);
        edge.ledge(Math.max(0,t-width),Math.min(1,t+width),y+.045,top-.075,.027,piers);
      }
    }
    if(index%16===15)yield;
  }
  for(const [i,faces] of windows.entries())art.surfaces(faces,panes[i],'glass');
  art.surfaces(lamps,'#bf9a6e','window-light');

  if(style==='auditorium') auditoriumRoof(art,p,top);
  if(style==='academic'){
    academicRoofs(art,building,top);
    academicEntrance(art,p,[1138.63,-1554.90],y,'BITS PILANI');
    academicEntrance(art,p,[1147.83,-1565.88],y,'ACADEMIC BLOCK');
  }
  if(style==='auditorium')academicEntrance(art,p,[1125.33,-1560.63],y,'AUDITORIUM');
  if(style==='new-academic') newAcademicTower(art,p,top);
  if(style==='hostel'||style==='housing') {
    const f=frame(p);
    const ledge=edges.find(edge=>edge.length>1.7);
    if(ledge){
      const [x,,z]=ledge.point(.28,top,-.15);
      const turn=-Math.atan2(ledge.nz,ledge.nx);
      art.box(x,z,.37,.26,.12,top,'#a6a69a',turn);
      art.box(x,z,.41,.29,.034,top+.12,'#c5c2b3',turn);
    }
    for(const court of holes){
      if(court.length<4)continue;
      art.grade(court,.067,style==='hostel'?'#75875a':'#aba68d');
      const cf=frame(court),q=yard(art,cf.x,cf.z,-cf.angle);
      const width=Math.min(cf.w,cf.d)*.48;
      if(width>1.25){
        art.path([q.at(-cf.w*.45,0),q.at(cf.w*.45,0)],.18,.076,'#c4b99b');
        art.path([q.at(0,-cf.d*.44),q.at(0,cf.d*.44)],.18,.078,'#c4b99b');
      }
    }
    if(style==='housing'&&f.w>2&&f.d>2&&h>1.2&&pointInPolygon(f.x,f.z,p)){
      equipment(art,f,0,0,.38,.39,top,.18);
    }
  }
  if(style==='shops'||style==='sac'||style==='mess'){
    const c=frame(p);
    const f=edgeFacing(edges,style==='shops'?-1:style==='mess'?0:-.4,1);
    const w=Math.min(f.length*.38,1.55);
    f.ledge(.50-w/f.length/2,.50+w/f.length/2,y+.31,y+.39,.22,style==='mess'?'#9ea9a9':pale);
    f.panel(.39,.61,y+.025,y+.31,'#41636e','glass',.039);
    const label=style==='shops'?'CONNAUGHT PLACE':style==='sac'?'STUDENT ACTIVITY CENTRE':c.z<-1540?'MESS 2':'MESS 1';
    word(f,label,.50,y+.47,Math.min(.024,f.length/(label.length*4.5)),pale);
    const [x,,z]=f.point(.5,y,.25);
    art.glow(x,z,y+.36,2.4,7);
  }
}

function auditoriumRoof(art:SiteArt,p:Ring,top:number) {
  const f=frame(p);
  const ring=exterior(p), center:Point3=[f.x,top+.56,f.z];
  const faces:Point3[][]=ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+1)%ring.length];
    return [[x,top+.065,z],[a,top+.065,b],center];
  });
  art.surfaces(faces.filter((_,i)=>i%3!==0),'#a9aca1');
  art.surfaces(faces.filter((_,i)=>i%3===0),'#c0bbae');
  for(const i of [1,3,5])if(ring[i])art.beam([ring[i][0],top+.075,ring[i][1]],center,.035,'#c3c1b2');
}

function academicRoofs(art:SiteArt,{p,holes=[]}:Structure,top:number) {
  const [x,z]=[1132.14,-1567.19];
  art.cylinder(x,z,1.54,.19,top,brick,8,1.10);
  art.cylinder(x,z,1.18,.18,top+.19,'#ac7d60',8,.88);
  art.dome(x,z,.90,.36,top+.37,'#a8aa95',false);
  for(const [x,z,w,d] of survey.solar){
    const q=yard(art,x,z,.44);
    const columns=Math.ceil(w/.30),rows=Math.ceil(d/.35);
    for(let row=0;row<rows;row++)for(let i=0;i<columns;i++){
      const cellW=w/columns,cellD=d/rows;
      const u=(i-(columns-1)/2)*cellW,v=(row-(rows-1)/2)*cellD;
      const corners=q.rectangle(u,v,cellW*.95,cellD*.91);
      if(corners.some(([x,z])=>!pointInPolygon(x,z,p)||holes.some(h=>pointInPolygon(x,z,h))))continue;
      q.box(u,v,cellW*.95,cellD*.91,.032,top+.037,row%2?'#415b69':'#4b6772');
    }
  }
}

function academicEntrance(art:SiteArt,p:Ring,at:MapPoint,y:number,label:string) {
  const edges=walls(art,p).filter(edge=>edge.length>1.7);
  const distance=(face:(typeof edges)[number])=>{
    const [x,,z]=face.point(.5,y);
    return Math.hypot(x-at[0],z-at[1]);
  };
  const face=edges.reduce((closest,current)=>distance(current)<distance(closest)?current:closest);
  const half=Math.min(.39,1.10/face.length);
  face.panel(.50-half,.50+half,y+.04,y+.91,'#63838a','glass',.024);
  for(let i=-2;i<=2;i++){
    const t=.50+half*i*.38;
    face.ledge(t-.025/face.length,t+.025/face.length,y+.04,y+.96,.045,sandstone);
  }
  face.ledge(.49-half,.51+half,y+.93,y+1.04,.17,pale);
  face.ledge(.49-half,.51+half,y+.04,y+.095,.16,pale);
  const [x,,z]=face.point(.50,y,.13), angle=Math.atan2(face.nz,face.nx)-Math.PI/2;
  const terrace=yard(art,x,z,angle);
  const floor=Math.min(y,terrace.grade(0,.43)+.077);
  for(let i=0;i<3;i++){
    const further=.40-i*.13;
    terrace.box(0,-further,half*face.length*2,.15,Math.max(.055,(y-floor+.10)*(i+1)/3),floor,'#b9aa90');
  }
  word(face,label,.50,y+1.07,Math.min(.031,half*face.length/(label.length*2.4)),'#775945');
  art.glow(x,z,y+.70,2.8,7.5);
}

function newAcademicTower(art:SiteArt,p:Ring,top:number) {
  for(const [x,z] of [[1107.37,-1571.76],[1114.32,-1574.11],[1106.03,-1564.16]]){
    const y=art.floor(x,z)-.015;
    art.cylinder(x,z,.43,Math.max(.55,top-y+.14),y,'#d3d4c9',14,.43);
    art.cylinder(x,z,.48,.088,top+.13,'#e4dfcf',14);
    for(let i=0;i<5;i++){
      const a=(i-2)*.40;
      art.box(x+Math.cos(a)*.426,z+Math.sin(a)*.426,.035,.15,.28,top-.27,'#657e83',-a);
    }
  }
  roofEdge(art,p,top+.028,'#d7d4c7',.039);
}

function* perimeter(art:SiteArt) {
  for(const points of survey.wall){
    for(const [i,b] of points.slice(1).entries()){
      const a=points[i],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      const count=Math.max(1,Math.ceil(length/1.35));
      const heading=Math.atan2(dz,dx), plaster=i===0||i===points.length-2;
      const high=plaster?.25:.18,base=plaster?.13:.05;
      const paint=plaster?'#c3b69c':'#8e907b';
      for(let j=0;j<count;j++){
        const q=yard(art,a[0]+dx*j/count,a[1]+dz*j/count,heading);
        const w=length/count,y0=q.grade(0,0),y1=q.grade(w,0),d=plaster?.055:.034;
        const side=(u:number,y:number,v:number)=>q.point(u,v,y);
        art.surfaces([
          [side(0,y0-.055,-d),side(w,y1-.055,-d),side(w,y1+base,-d),side(0,y0+base,-d)],
          [side(0,y0-.055,d),side(0,y0+base,d),side(w,y1+base,d),side(w,y1-.055,d)],
          [side(0,y0+base,-d),side(w,y1+base,-d),side(w,y1+base,d),side(0,y0+base,d)],
        ],paint);
        q.box(0,0,plaster?.095:.049,plaster?.096:.052,high+.055,y0-.04,paint);
        for(const rail of [base+.019,high-.02])art.beam(side(0,y0+rail,0),side(w,y1+rail,0),.014,'#657166');
        if(plaster){
          for(let k=.12;k<w-.04;k+=.12)q.box(k,0,.016,.017,high-base,y0+(y1-y0)*k/w+base,'#736c61');
        }else{
          const l0=y0+base+.027,l1=y1+base+.027,h0=y0+high-.02,h1=y1+high-.02;
          art.beam(side(0,l0,0),side(w,h1,0),.010,'#788378');
          art.beam(side(0,h0,0),side(w,l1,0),.010,'#788378');
        }
        if(j%12===11)yield;
      }
      yield;
    }
  }
}

function curbLine(line:Ring,signedDistance:number):Ring {
  return line.map(([x,z],i)=>{
    const a=line[Math.max(0,i-1)],b=line[Math.min(i+1,line.length-1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    if(!length)return [x,z];
    return [x-dz/length*signedDistance,z+dx/length*signedDistance];
  });
}

function arrival(art:SiteArt) {
  const [a,b]=survey.gate, x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
  const turn=Math.atan2(b[1]-a[1],b[0]-a[0]),length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const q=yard(art,x,z,turn), y=q.grade(0,0), white='#d6c6a8', red='#8f675b';
  for(const u of [-length*.5,-.29,.29,length*.5]){
    q.box(u,0,.125,.26,.68,y-.04,white);
    q.box(u,0,.192,.30,.052,y-.025,'#b6a486');
  }
  q.box(0,0,length+.152,.28,.162,y+.632,white);
  q.box(0,0,length+.176,.299,.039,y+.786,pale);
  q.box(0,.07,.49,.36,.38,y-.02,'#c8bba0');
  q.box(0,.03,.39,.132,.19,y+.112,'#4c6461','glass');
  q.box(0,.07,.542,.414,.052,y+.36,pale);
  const sign=edgeFacing(walls(art,q.rectangle(0,0,length+.152,.28)),Math.sin(turn),-Math.cos(turn));
  word(sign,'BITS PILANI',.50,y+.741,.016,'#745d4e');
  word(sign,'HYDERABAD CAMPUS',.50,y+.668,.010,'#786252');
  for(const u of [-.85,.85]){
    const s=Math.sign(u);
    const start=q.point(u+s*.27,.018,y+.036),end=q.point(u,.39,y+.036);
    const topStart=q.point(u+s*.27,.018,y+.28),topEnd=q.point(u,.39,y+.37);
    art.beam(start,end,.023,red);
    art.beam(topStart,topEnd,.026,red);
    for(let i=0;i<=5;i++){
      const t=i/5;
      const x=start[0]+(end[0]-start[0])*t,z=start[2]+(end[2]-start[2])*t;
      art.box(x,z,.016,.016,.244+t*.09,y+.036,red);
    }
  }

  art.grade(q.rectangle(.23,0,length-.42,1.96),.119,'#a9a599');
  for(const [index,line] of survey.roads.entries()){
    if(line.length<7)continue;
    const path=smoothRoad(line,.41) as Ring;
    const primary=index<2;
    art.path(path,.405,.110,primary?'#aba79a':'#a6a092');
    const side=index%2?1:-1;
    const curb=curbLine(path,side*.238);
    art.path(curb,.061,.127,'#b6a374');
    art.path(curbLine(path,side*.315),.133,.117,'#ab8c79');
    // Alternate dark kerbs without adding a mesh for every paving block.
    const offsets:Point3[][]=[];
    for(let j=1;j<curb.length;j++){
      const a=curb[j-1],b=curb[j],dx=b[0]-a[0],dz=b[1]-a[1];
      const len=Math.hypot(dx,dz);
      if(len<.07)continue;
      const end=Math.max(1,Math.floor(len/.14));
      for(let k=0;k<end;k+=2){
        const u=k/end,v=(k+.82)/end,o=.025;
        const l=a[0]+dx*u,m=a[1]+dz*u,r=a[0]+dx*v,s=a[1]+dz*v;
        const h=art.floor(l,m)+.139,g=art.floor(r,s)+.139;
        offsets.push([[l-dz/len*o,h,m+dx/len*o],[r-dz/len*o,g,s+dx/len*o],
          [r+dz/len*o,g,s-dx/len*o],[l+dz/len*o,h,m-dx/len*o]]);
      }
    }
    art.surfaces(offsets,'#786855','ground');
  }
  const round:MapPoint=[1140.31,-1578.97];
  art.grade(ellipse(...round,2.67),.072,'#757f50');
  art.grade(ellipse(...round,.72),.089,'#6a7c46');
  for(let i=0;i<9;i++){
    const t=i*Math.PI*2/9;
    art.tree(round[0]+1.35*Math.cos(t),round[1]+1.35*Math.sin(t),.32,'#708449',false,'canopy');
  }
  for(const point of [[1143.44,-1582.58],[1145.24,-1574.55],[1147.69,-1572.0],[1150.31,-1568.2],
    [1152.74,-1564.31],[1153.83,-1560.1],[1153.96,-1557.27],[1151.08,-1549.89]] as MapPoint[]){
    poleLight(art,...point,.68);
  }
  const bus=yard(art,1141.63,-1587.44,.45), base=bus.grade(0,0);
  bus.box(0,0,.78,.36,.026,base+.046,'#c7b9a1');
  bus.box(0,.14,.70,.047,.27,base+.06,'#7d8f88');
  bus.box(0,0,.81,.42,.054,base+.323,'#839291');
  for(const u of [-.34,.34])bus.box(u,-.14,.027,.026,.282,base+.055,'#687671');
}

function fountain(art:SiteArt,x:number,z:number,r:number) {
  const y=art.floor(x,z);
  art.prism(ellipse(x,z,r*1.09),y-.04,.13,'#b0a48d','#d4c5a9');
  art.water(ellipse(x,z,r*.87),.01,'#4a8a98',[],y+.101);
  art.cylinder(x,z,r*.24,r*.23,y+.095,'#b09a82',12);
  art.cylinder(x,z,r*.31,r*.11,y+.095+r*.21,'#bfb49c',16,r*.36);
  art.cylinder(x,z,r*.14,r*.17,y+.095+r*.29,'#aaa28c',10);
}

function garden(art:SiteArt) {
  art.grade(survey.courtyard,.067,'#799051');
  for(const [color,ring] of survey.beds)art.grade(ring,.064,color);
  for(const [,w,walk] of survey.walks)art.path(walk,w,.104,'#bfb291');

  const [x,z]=survey.rock;
  const outcrops:[number,number,number,number][]=[
    [-1.71,-.44,.72,1.04],[-1.12,-.57,.99,1.52],[-.49,-.64,.79,1.36],
    [.32,-.24,.85,1.18],[.82,-.07,.60,.82],[.28,.57,.88,.90],
    [-1.76,.39,.61,.53],[-.66,.91,.55,.53],[1.17,.62,.45,.52],
  ];
  for(const [i,[dx,dz,rise,h]] of outcrops.entries()){
    art.rock(x+dx,z+dz,rise,h,art.floor(x+dx,z+dz)-.105,
      ['#b9a28a','#ae997f','#c0ab90'][i%3],i*.76,'granite');
  }
  const basin=ellipse(x-.41,z+.93,1.40,.37,.19,26);
  art.grade(ellipse(x-.41,z+.93,1.48,.43,.19,26),.083,'#aa9f86');
  art.water(basin,.092,'#526f65');
  for(const [dx,dz] of [[-1.45,.33],[-.25,1.35],[1.28,.55],[1.76,-.18]]){
    art.uplight(x+dx,z+dz,1.67,6.0);
  }
  const [fx,fz]=survey.sports.fountain;
  fountain(art,fx,fz,.49);
  const courtFrame=frame(survey.courtyard),q=yard(art,courtFrame.x,courtFrame.z,-courtFrame.angle);
  const center=q.at(0,0);
  fountain(art,...center,.33);
  for(const side of [-1,1])for(let j=0;j<6;j++){
    const [x,z]=q.at((j-2.5)*Math.min(courtFrame.w,courtFrame.d)*.115,side*1.39);
    art.rock(x,z,.15,.17,art.floor(x,z),j%2?'#637e48':'#738a4a',j,'canopy');
  }
  const faceSign=yard(art,1135.88,-1555.24,.46);
  const signY=faceSign.grade(0,0)+.048;
  faceSign.box(0,.151,2.35,.108,.24,signY,'#34536a');
  facadeMark(edgeFacing(walls(art,faceSign.rectangle(0,.151,2.35,.11)),-.44,.91),
    'BITS PILANI',.5,signY+.12,1.09,.23,.022,'#e4ddc7',true,'BITS GATE');
  for(const [x,z] of [[1141.9,-1551.9],[1142.6,-1556.5],[1147.65,-1553.65],[1147.1,-1549.1],[1144.85,-1547.85],
    [1133.7,-1557.67],[1131.5,-1557.9],[1128.55,-1558.7],[1130.12,-1562.68],[1126.61,-1560.93]]){
    art.tree(x,z,.65,'#5b7b53',true,'canopy');
  }
}

function court(art:SiteArt,p:Ring,surface:string,kind:'football'|'hockey'|'net') {
  const f=frame(p),q=yard(art,f.x,f.z,-f.angle);
  art.grade(p,.074,surface);
  const boundary=q.rectangle(0,0,f.w*.74,f.d*.74);
  art.path([...boundary,boundary[0]],.019,.091,'#e0d9bc');
  const w=f.w*.37,d=f.d*.37, mark='#e0d9bc';
  const mid:Ring=f.w>f.d?[q.at(0,-d),q.at(0,d)]:[q.at(-w,0),q.at(w,0)];
  art.path(mid,.017,.092,mark);
  if(kind==='net'){
    const a:Point3=[mid[0][0],art.floor(...mid[0])+.19,mid[0][1]];
    const b:Point3=[mid[1][0],art.floor(...mid[1])+.19,mid[1][1]];
    art.beam(a,b,.018,'#c5c8b8');
    for(const p of mid)art.cylinder(...p,.022,.16,art.floor(...p)+.053,'#6f7c72',7);
  }else {
    const r=Math.min(w,d)*.20, circle=ellipse(f.x,f.z,r);
    art.path([...circle,circle[0]],.018,.093,mark);
  }
}

function athletics(art:SiteArt) {
  const {track,cricket,pool,volleyball,tennis,basketball,hockey,oldFootball}=survey.sports;
  court(art,hockey,'#ab9b78','hockey');
  court(art,oldFootball,'#9c8d66','football');
  court(art,tennis,'#526f80','net');
  court(art,basketball,'#6f7880','net');
  court(art,volleyball,'#7d7390','net');
  const q=yard(art,...track,-1.14),w=13.4,d=7.55;
  const trackRing=(inset:number):Ring=>{
    const half=(d-inset)/2, straight=(w-d)/2;
    return [-1,1].flatMap(side=>Array.from({length:20},(_,index)=>{
      const t=index*Math.PI/19-Math.PI*.5+(side<0?Math.PI:0);
      return q.at(side*straight+half*Math.cos(t),half*Math.sin(t));
    }));
  };
  art.grade(trackRing(0),.073,'#a28569');
  art.grade(trackRing(1.19),.08,'#838957');
  for(let lane=1;lane<5;lane++){
    const ring=trackRing(lane*.237);
    art.path([...ring,ring[0]],.016,.089,'#c9b28d');
  }
  court(art,q.rectangle(0,0,8.15,3.9),'#7b8957','football');
  const field=ellipse(...cricket,5.05,5.65,-.3,42);
  art.grade(field,.075,'#88905f');
  const ring=ellipse(...cricket,4.55,5.05,-.30,42);
  art.path([...ring,ring[0]],.019,.084,'#d7ccab');
  art.grade(yard(art,...cricket,.15).rectangle(0,0,.33,1.55),.09,'#b4a17c');
  const f=frame(pool), deck=yard(art,f.x,f.z,-f.angle);
  const outer=deck.rectangle(0,0,f.w+.27,f.d+.29);
  const water=deck.rectangle(0,0,f.w-.16,f.d-.16);
  const corners=outer.map(([x,z])=>art.floor(x,z));
  const low=Math.min(...corners)-.065,high=Math.max(...corners)+.072;
  art.prism(outer,low,high-low,'#a49c88','#d3ccaf',[water]);
  art.water(water,0,'#4e98a8',[],high-.024);
  for(const u of [-.32,-.16,0,.16,.32]){
    const line=high-.020;
    art.beam(deck.point(-f.w*.42,u,line),deck.point(f.w*.42,u,line),.013,'#dfdfca');
  }
  for(const point of [q.at(-6,-2.3),q.at(6,-2.3),q.at(-6,2.3),q.at(6,2.3)]){
    poleLight(art,...point,.93);
  }
}

function tree(art:SiteArt,[x,z,h,shape]:Tree,i:number) {
  const y=art.floor(x,z),seed=i*2.39996;
  art.cylinder(x,z,h*.047,h*.59,y,'#7c6b52',6,h*.032,'canopy');
  for(let j=0;j<3;j++){
    const turn=seed+j*2.09,reach=h*(shape===0?.20:.15);
    art.rock(x+Math.cos(turn)*reach,z+Math.sin(turn)*reach,h*(.25+(j===1?.025:0)),h*.29,
      y+h*(.56+j*.064),treeColors[(i+j+shape)%treeColors.length],turn,'canopy');
  }
}

export function* buildBitsCampus(art:SiteArt) {
  for(const [i,building] of survey.buildings.entries()){
    yield* shell(art,building,i);
    if(i%2===1)yield;
  }
  yield* perimeter(art);
  arrival(art);
  yield;
  garden(art);
  yield;
  athletics(art);
  yield;
  for(const [i,plant] of survey.trees.entries()){
    tree(art,plant,i);
    if(i%12===11)yield;
  }
}
