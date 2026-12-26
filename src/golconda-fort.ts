import { ridgeClosure, passages, golcondaRamparts, rampartClearance } from './golconda-ramparts';
import { balaHissarThreshold, citadelConnections, fatehPortals, fortCisterns, naginaCourt, naginaLawns, naginaLinks,
  naginaRaisedBeds, naginaVisitorWalk, ticketOffice, ticketWalk, visitorCheckpoint, visitorEntrance } from './golconda-site-plan';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { golcondaGraniteZones } from './golconda-landcover';
import { courtShow } from './golconda-show';
import { golcondaCourts } from './golconda-ruin-survey';
import { edgeFacing, walls, word, type Wall } from './hitec-facade';
import type { SiteSurvey } from './heritage-site-models';
import type { CitySite } from './city-site-places';
import { createPedestrians } from './site-pedestrians';
import { exterior, frame, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import type { SiteCoverage } from './site-detail-fade';
import type { MapPoint } from './transit-data';

const granite=['#a09d90','#b0aa9a','#978e7f','#ada492','#a8a091','#b5ad9d'];
const wallStone='#948c79', coping='#bdaf97', archStone='#c0b29b', shadowStone='#817768';
const trailStone='#b6a78d', wornPavers=['#b6aa94','#beaf98','#baac92','#c2b49c'];
const innerWalls=new Set([238304708,766063231,766064473,766064474,357623164]);
const approachOffset=.131;
// The map terrain mesh lies 0.36 units below the sampled elevation.
// Paths embedded in the garden only need a thin layer above that mesh.
const gardenGround=-.36;
const gardenPath=gardenGround+.022;
const gardenRaise=.047;

type Step={a:MapPoint;b:MapPoint;along:number;y:number;length:number};
type Flight={path:Ring;steps:Step[]};
const visitorRoutes=new WeakMap<SiteArt,{flights:Flight[];courtyard?:Ring;garden?:Ring}>();

const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const at=(a:MapPoint,b:MapPoint,t:number):MapPoint=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
const side=(p:MapPoint,x:number,z:number,r:number):MapPoint=>[p[0]+x*r,p[1]+z*r];
const lift=([x,z]:MapPoint,y:number):Point3=>[x,y,z];

function ticketLift(x:number,z:number) {
  const [streetX,streetZ]=ticketWalk[0];
  const t=Math.max(0,Math.min(1,(Math.hypot(x-streetX,z-streetZ)-.19)/2.66));
  return mix(.127,gardenPath,t*t*(3-2*t));
}

function drawnApproach(art:SiteArt,path:Ring,width:number,offset:(x:number,z:number)=>number,color:string) {
  const point=(p:MapPoint)=>lift(p,art.floor(...p)+offset(...p));
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(!length)continue;
    const n=[(b[1]-a[1])/length,(a[0]-b[0])/length] as const,h=width*.5;
    const count=Math.ceil(length/.155);
    for(let j=0;j<count;j++){
      const p=at(a,b,j/count),q=at(a,b,(j+1)/count);
      art.surface([point(side(p,...n,-h)),point(side(q,...n,-h)),point(side(q,...n,h)),point(side(p,...n,h))],color,'ground');
    }
    if(i<path.length-1){
      const c=path[i+1],l=Math.hypot(c[0]-b[0],c[1]-b[1]);
      if(l>.002){
        const next=[(c[1]-b[1])/l,(b[0]-c[0])/l] as const;
        for(const sign of [-1,1]){
          art.surface([point(b),point(side(b,...n,h*sign)),point(side(b,...next,h*sign))],color,'ground');
        }
      }
    }
  }
}


function segmentDistanceSquared(x:number,z:number,a:MapPoint,b:MapPoint) {
  const dx=b[0]-a[0],dz=b[1]-a[1],s=dx*dx+dz*dz;
  const t=s?Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/s)):0;
  return (a[0]+dx*t-x)**2+(a[1]+dz*t-z)**2;
}

function nearLine(x:number,z:number,lines:Ring[],distance:number) {
  for(const line of lines)for(let i=1;i<line.length;i++){
    if(segmentDistanceSquared(x,z,line[i-1],line[i])<distance*distance)return true;
  }
  return false;
}

function quoin(face:Wall,t:number,y:number,height:number) {
  const w=.16/face.length;
  const courses=Math.max(1,Math.ceil(height/.17));
  for(let i=0;i<courses;i++){
    const base=y+i*height/courses;
    face.panel(t-w,t+w,base,base+height/courses-.013,granite[(i+1)%granite.length],'solid',i%2?.032:.045);
  }
}

/** Main ramparts follow mapped alignments. Only the inner citadel gets individual masonry courses. */
function* rampart(art:SiteArt,line:Ring,inner:boolean) {
  let coursePhase=0;
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(l<.035)continue;
    const nx=(b[1]-a[1])/l,nz=(a[0]-b[0])/l;
    const count=Math.ceil(l/(inner?1.45:2.5)),half=inner?.218:.246;
    for(let n=0;n<count;n++,coursePhase++){
      const p=at(a,b,n/count),q=at(a,b,(n+1)/count);
      const py=art.floor(...p),qy=art.floor(...q);
      if(coursePhase%(inner?3:6)===1){
        const lamp=side(p,nx,nz,half+.21);
        art.uplight(...lamp,inner?4.3:5,inner?8:6);
      }
      const ph=.64+.11*Math.cos((coursePhase-1)*.53),qh=.64+.11*Math.cos(coursePhase*.53);
      if(n===0&&inner&&i>1)art.cylinder(...p,.222,ph+.425,py-.42,wallStone,10,.193);
      const top=(r:MapPoint,y:number,s:number)=>lift(side(r,nx,nz,half*.86*s),y);
      for(const sign of [-1,1]){
        const lowP=side(p,nx,nz,half*sign),lowQ=side(q,nx,nz,half*sign);
        const floorP=Math.min(py,art.floor(...lowP))-.42,floorQ=Math.min(qy,art.floor(...lowQ))-.42;
        art.surface([lift(lowP,floorP),lift(lowQ,floorQ),top(q,qy+qh,sign),top(p,py+ph,sign)],sign===1?wallStone:shadowStone);
        if(inner){
          const cells=Math.max(2,Math.ceil(l/count/.40));
          for(let row=0;row<4;row++)for(let j=0;j<cells;j++){
            const u=(j+.035)/cells,v=(j+.965)/cells;
            const stonePoint=(t:number,h:number)=>{
              const d=half*mix(1.008,.88,h)*sign;
              return lift(side(at(p,q,t),nx,nz,d),mix(py,qy,t)+mix(ph,qh,t)*h);
            };
            const bottom=row*.238+.052,upper=bottom+.216;
            art.surface([stonePoint(u,bottom),stonePoint(v,bottom),stonePoint(v,upper),stonePoint(u,upper)],
              granite[(j*3+row*5+i+n+sign+granite.length)%granite.length]);
          }
        }
      }
      art.surface([top(p,py+ph,-1),top(p,py+ph,1),top(q,qy+qh,1),top(q,qy+qh,-1)],coping);
      if(inner){
        const d=l/count,merlons=Math.max(1,Math.round(d/.50));
        for(let j=0;j<merlons;j++){
          const t=(j+.5)/merlons,[x,z]=side(at(p,q,t),nx,nz,half*.32);
          const y=mix(py+ph,qy+qh,t)-.026,angle=Math.atan2(nx,nz);
          art.box(x,z,Math.min(.27,d/merlons*.67),.20,.17,y,granite[(j+n+i)%granite.length],angle);
          art.box(x,z,Math.min(.27,d/merlons*.67)*1.07,.219,.042,y+.153,coping,angle);
        }
      }
    }
    if(i%12===0)yield;
  }
}

function stairFlight(art:SiteArt,path:Ring,width:number,routeIndex:number):Flight {
  const stairs:Step[]=[];
  let along=0;
  for(let i=1;i<path.length;i++){
    const start=path[i-1],end=path[i],l=Math.hypot(end[0]-start[0],end[1]-start[1]);
    if(l<.015)continue;
    const nx=(end[1]-start[1])/l,nz=(start[0]-end[0])/l,half=width*.5;
    const angle=Math.atan2(nx,nz);
    const count=Math.max(1,Math.ceil(l/.18)),pitch=l/count;
    const grade=Math.abs(art.floor(...end)-art.floor(...start))/l;
    let previousY: number|undefined;
    for(let j=0;j<count;j++){
      const a=at(start,end,j/count),b=at(start,end,(j+1)/count),m=at(a,b,.5);
      const p=side(a,nx,nz,-half),q=side(a,nx,nz,half),u=side(b,nx,nz,-half),v=side(b,nx,nz,half);
      const heights=[art.floor(...p),art.floor(...q),art.floor(...u),art.floor(...v)];
      // The entire stone tread clears the local DEM triangle. The carved slope remains visible on each side.
      const toe=path[path.length-1];
      const blend=routeIndex===0?1:Math.min(1,Math.hypot(m[0]-toe[0],m[1]-toe[1])/2);
      const y=Math.max(...heights)+mix(gardenPath,.084,blend);
      const step=stairs.length;
      const color=wornPavers[(step+2*routeIndex)%wornPavers.length];
      art.surface([lift(p,y),lift(q,y),lift(v,y),lift(u,y)],color,'architectural');
      for(const [c,d,k,r] of [[p,u,0,2],[q,v,1,3]] as const){
        art.surface([lift(c,heights[k]-.39),lift(d,heights[r]-.39),lift(d,y),lift(c,y)],wallStone);
      }
      const low=previousY??Math.min(heights[0],heights[1])-.39;
      if(Math.abs(y-low)>.006){
        art.surface([lift(p,low),lift(q,low),lift(q,y),lift(p,y)],shadowStone);
      }
      if(j===count-1){
        art.surface([lift(u,heights[2]-.39),lift(v,heights[3]-.39),lift(v,y),lift(u,y)],wallStone);
      }
      if(grade>.13&&pitch>.09){
        const [x,z]=at(a,b,.10);
        art.box(x,z,width*.96,.024,.014,y-.002,'#c9bba3',angle,'architectural');
      }
      // Long exposed runs have capped stone knee walls. Leave the inside turns and mapped landings clear.
      if(l>.88&&grade>.18&&(routeIndex===1||i===1||i===18||i===30)){
        const sign=routeIndex===0&&i===1?-1:1;
        const [x,z]=side(m,nx,nz,sign*(half+.056));
        art.box(x,z,.120,pitch+.019,.29,y-.123,granite[(step+1)%granite.length],angle,'architectural');
        art.box(x,z,.153,pitch+.015,.039,y+.155,coping,angle,'architectural');
      }
      if(step%19===8){
        const [x,z]=side(m,nx,nz,half-.049);
        art.box(x,z,.067,.076,.032,y,'#b8ab92',angle,'granite');
        art.box(x,z,.052,.054,.011,y+.032,'#ffe6a3',angle,'lamp');
        art.glow(x,z,y+.156,2.4,2.3);
      }
      stairs.push({a,b,along,y,length:pitch});
      along+=pitch;
      previousY=y;
    }
    if(i<path.length-1){
      const next=path[i+1],distance=Math.hypot(next[0]-end[0],next[1]-end[1]);
      if(distance>.025){
        const vx=(next[1]-end[1])/distance,vz=(end[0]-next[0])/distance;
        const bridge=[side(end,nx,nz,-half),side(end,vx,vz,-half),side(end,vx,vz,half),side(end,nx,nz,half)];
        const landing=Math.min(previousY!,Math.max(...bridge.map(p=>art.floor(...p)))+.084);
        art.surface([lift(end,landing),lift(bridge[0],landing),lift(bridge[1],landing)],trailStone,'architectural');
        art.surface([lift(end,landing),lift(bridge[2],landing),lift(bridge[3],landing)],trailStone,'architectural');
      }
    }
  }
  return {path,steps:stairs};
}

function stepFloor(art:SiteArt,flights:Flight[],courtyard:Ring|undefined,x:number,z:number) {
  let nearest=Infinity,chosen:Flight|undefined,station=0,index=0;
  for(const flight of flights)for(let i=0;i<flight.steps.length;i++){
    const {a,b,length,along}=flight.steps[i];
    if(Math.abs(x-a[0])>.45||Math.abs(z-a[1])>.45)continue;
    const t=Math.max(0,Math.min(1,((x-a[0])*(b[0]-a[0])+(z-a[1])*(b[1]-a[1]))/(length*length)));
    const d=(mix(a[0],b[0],t)-x)**2+(mix(a[1],b[1],t)-z)**2;
    if(d<nearest){nearest=d;chosen=flight;station=along+t*length;index=i;}
  }
  if(!chosen||nearest>.09){
    const closeToTicket=nearLine(x,z,[ticketWalk],.27);
    const onGarden=pointInPolygon(x,z,naginaCourt)||nearLine(x,z,naginaLinks,.17);
    const lowCourt=courtyard&&nearLine(x,z,[courtyard],.18);
    return art.floor(x,z)+(closeToTicket?ticketLift(x,z):onGarden||lowCourt?gardenPath:approachOffset);
  }
  const step=chosen.steps[index],phase=(station-step.along)/step.length;
  // The brief rise at each riser approximates foot placement without snapping the entire figure upwards.
  const contact=.21;
  if(phase<contact&&index>0){
    const t=.5+.5*phase/contact;
    return mix(chosen.steps[index-1].y,step.y,t);
  }
  if(phase>1-contact&&index+1<chosen.steps.length){
    const t=(phase-(1-contact))/contact*.5;
    return mix(step.y,chosen.steps[index+1].y,t);
  }
  return step.y;
}

type GraniteTor=[x:number,z:number,rx:number,rz:number,height:number,angle:number];
const crowns:GraniteTor[]=[
  [-705.0,245.2,1.35,.94,1.15,.38],[-704.3,247.1,1.02,1.24,.92,-.31],[-702.5,248.7,1.09,.82,.94,.59],
  [-701.8,232.5,1.23,.96,.94,.31],[-697.8,232.6,1.08,.85,.68,-.45],[-695.8,234.2,.87,.69,.54,-.07],
  [-692.4,243.1,1.26,.85,.95,-.48],[-690.4,244.4,1.15,.78,.82,.57],[-690.2,250.7,.99,.73,.67,.21],
  [-693.2,250.1,1.13,.69,.76,.58],[-687.0,226.3,.94,.79,.68,-.53],[-685.5,225.2,.82,.71,.61,-.46],
];

function tor(art:SiteArt,[x,z,rx,rz,height,angle]:GraniteTor,random:()=>number) {
  const count=9,base=art.floor(x,z),cs=Math.cos(angle),sn=Math.sin(angle);
  const points=Array.from({length:count},(_,j)=>{
    const turn=j/count*2*Math.PI+(random()-.5)*.10,scale=.87+random()*.23;
    return [Math.cos(turn)*rx*scale,Math.sin(turn)*rz*scale] as MapPoint;
  });
  const profile=[[1,-.37],[1.04,.04],[.88,.47],[.61,.82],[.27,.97]] as const;
  const rings=profile.map(([r,h],level)=>points.map(([u,v]):Point3=>{
    const px=x+r*(u*cs-v*sn)+level*.032*rx,pz=z+r*(u*sn+v*cs)-level*.020*rz;
    const local=art.floor(px,pz);
    const y=level===0?Math.min(base-.20,local-.25):mix(base,local,(1-h)*.48)+h*height+(random()-.5)*height*.13;
    return [px,y,pz];
  }));
  const tint=Math.floor(random()*granite.length);
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<count;j++){
    const k=(j+1)%count,a=rings[i],b=rings[i+1];
    art.surface([a[j],a[k],b[k]],granite[(tint+Math.floor(j/2)+(i===0?2:i))%granite.length],'granite');
    art.surface([a[j],b[k],b[j]],granite[(tint+Math.floor(j/2)+i)%granite.length],'granite');
  }
  const crown=rings.at(-1)!;
  for(let j=1;j<crown.length-1;j++)art.surface([crown[0],crown[j],crown[j+1]],granite[(tint+1)%granite.length],'granite');
}

function* rockHill(art:SiteArt,survey:SiteSurvey) {
  const random=seededRandom(46221);
  const paths=[...(survey.paths??[]),...(survey.stairs??[]),...citadelConnections,...naginaLinks,...rampartClearance];
  const structures=[...(survey.features??[]).map(v=>v.p),...golcondaCourts.map(c=>c.outline),...fortCisterns,naginaCourt];
  const walls=survey.walls?.filter(v=>innerWalls.has(Number(v.id))).map(v=>v.p)??[];
  const hasClearance=(x:number,z:number,r:number)=>!nearLine(x,z,paths,r+.41)&&
    !nearLine(x,z,walls,r*.72+.15)&&!nearLine(x,z,structures,r+.16)&&
    !structures.some(p=>pointInPolygon(x,z,p));
  for(const spec of crowns){
    const [x,z,rx,rz]=spec;
    if(hasClearance(x,z,Math.max(rx,rz)*.77))tor(art,spec,random);
  }
  yield;
  for(const ring of golcondaGraniteZones){
    const left=Math.min(...ring.map(([x])=>x)),right=Math.max(...ring.map(([x])=>x));
    const top=Math.min(...ring.map(([,z])=>z)),bottom=Math.max(...ring.map(([,z])=>z));
    for(let i=0;i<49;i++){
      const x=mix(left,right,random()),z=mix(top,bottom,random()),r=.13+random()**2*.67;
      if(!pointInPolygon(x,z,ring)||!hasClearance(x,z,r))continue;
      const height=.13+r*(.49+random()*.43),yaw=random()*Math.PI;
      if(r>.42)tor(art,[x,z,r,r*(.62+random()*.35),height,yaw],random);
      else art.rock(x,z,r,height,art.floor(x,z)-.092,granite[Math.floor(random()*granite.length)],yaw,'granite');
      if(i%5===0&&r<.42){
        art.rock(x+r*.76,z-r*.38,r*.47,height*.48,art.floor(x+r*.76,z-r*.38)+.02,'#778061',yaw+1);
      }
    }
    yield;
  }
}

function crownWall(art:SiteArt,face:Wall,y:number,thickness:number,teeth:boolean) {
  art.surface([face.point(0,y,.044),face.point(1,y,.044),face.point(1,y,-thickness-.033),face.point(0,y,-thickness-.033)],coping);
  if(!teeth)return;
  const count=Math.max(1,Math.floor(face.length/.27));
  const angle=Math.atan2(face.nx,face.nz);
  for(let i=0;i<count;i++){
    const [x,,z]=face.point((i+.5)/count,y,-thickness*.36);
    art.box(x,z,Math.min(.162,face.length/count*.68),thickness*.98,.127,y,granite[(i+2)%granite.length],angle,'architectural');
    art.box(x,z,Math.min(.19,face.length/count*.75),thickness*1.02,.035,y+.109,coping,angle,'architectural');
  }
}

/** Build openings through the stone, including the soffit of the pointed arch. */
function arcade(art:SiteArt,face:Wall,y:number,height:number,bays:number,thickness:number,faceStone=wallStone,ornament=false,maxWidth=bays===1?.86:.72) {
  const top=y+height,front=.009,back=-thickness;
  const panel=(a:number,b:number,low:number,high:number,depth:number,color:string)=>{
    if(b>a)art.surface([face.point(a,low,depth),face.point(b,low,depth),face.point(b,high,depth),face.point(a,high,depth)],color,'architectural');
  };
  for(let bay=0;bay<bays;bay++){
    const left=bay/bays,right=(bay+1)/bays,mid=(left+right)/2;
    const a=mid-maxWidth*.5/bays,b=mid+maxWidth*.5/bays;
    const spring=y+height*(bays===1?.42:.50),tip=y+height*.79;
    for(const d of [front,back]){
      const shade=d===front?faceStone:shadowStone;
      panel(left,a,y,top,d,shade);
      panel(b,right,y,top,d,shade);
    }
    for(const end of [a,b])art.surface([face.point(end,y,front),face.point(end,y,back),face.point(end,spring,back),face.point(end,spring,front)],shadowStone,'architectural');
    const count=10;
    const archHeight=(t:number)=>spring+(tip-spring)*Math.sqrt(Math.max(0,1-Math.abs(t*2-1)));
    for(let i=0;i<count;i++){
      const s=i/count,e=(i+1)/count,lo=mix(a,b,s),hi=mix(a,b,e),loY=archHeight(s),hiY=archHeight(e);
      for(const depth of [front,back]){
        const shade=depth===front?faceStone:shadowStone;
        art.surface([face.point(lo,loY,depth),face.point(hi,hiY,depth),face.point(hi,top,depth),face.point(lo,top,depth)],shade,'architectural');
      }
      art.surface([face.point(lo,loY,front),face.point(lo,loY,back),face.point(hi,hiY,back),face.point(hi,hiY,front)],shadowStone,'architectural');
      const reveal=ornament?.076:.040;
      const outside=front+.019;
      const expand=.028/face.length;
      art.surface([face.point(lo,loY,outside),face.point(hi,hiY,outside),face.point(hi+(e*2-1)*expand,hiY+reveal,outside),
        face.point(lo+(s*2-1)*expand,loY+reveal,outside)],i%4===1?coping:archStone,'architectural');
    }
    for(const [side,dir] of [[a,-1],[b,1]]){
      const t=side+dir*.024/face.length;
      face.ledge(Math.min(t,side),Math.max(t,side),y,spring+.023,.038,archStone);
    }
  }
  crownWall(art,face,top,thickness,false);
}

function ridgePavilion(art:SiteArt,p:Ring) {
  const f=frame(p),faces=walls(art,p),floor=Math.max(art.floor(f.x,f.z),...exterior(p).map(v=>art.floor(...v)))+.075;
  // Baradari's open arcades, corner chattris, and flat hilltop terrace.
  const pad=([x,z]:MapPoint):MapPoint=>[f.x+(x-f.x)*1.15,f.z+(z-f.z)*1.20];
  const platform=exterior(p).map(pad);
  art.prism(platform,floor-1.05,1.05,'#998b72','#b2a38b',[],'architectural');
  for(const [i,y,h] of [[0,floor+.014,.69],[1,floor+.86,1.02]] as const){
    for(const face of faces){
      if(face.length<.41)continue;
      const bays=face.length>2.1?4:Math.max(1,Math.round(face.length/.61));
      arcade(art,face,y,h,bays,.25,i===0?'#a99b81':'#b5a58b',true);
      face.ledge(.005,.995,y+h-.008,y+h+.062,.064,coping);
      if(i===0&&face.length>1){quoin(face,.071,y,h*.91);quoin(face,.929,y,h*.91);}
    }
    art.prism(p,y+h,.14,'#a1927a','#b7a88e',[],'architectural');
  }
  const parapet=floor+2.02;
  for(const face of faces){
    face.ledge(.005,.995,parapet,parapet+.126,.095,'#b7aa91');
    crownWall(art,face,parapet+.126,.12,true);
  }
  for(const u of [-.43,.43])for(const v of [-.44,.44]){
    const [x,z]=f.at(u*f.w,v*f.d);
    art.cylinder(x,z,.165,.278,parapet,'#a8997e',8);
    art.cylinder(x,z,.206,.047,parapet+.253,'#c0b198',10);
    art.dome(x,z,.181,.142,parapet+.286,'#b9aa90',false);
    art.taperedRod([x,parapet+.408,z],[x,parapet+.493,z],.037,.006,'#a18a6b',6);
  }
  for(const face of faces){
    if(face.length<1)continue;
    const [x,,z]=face.point(.50,floor,.258);
    art.uplight(x,z,4.8,11);
  }
  // Recess the third, triple-arched hall so the lookout terrace stays open.
  const chamber:Ring=[f.at(-1.05,-.91),f.at(1.05,-.91),f.at(1.05,.03),f.at(-1.05,.03)];
  for(const face of walls(art,chamber)){
    arcade(art,face,parapet,.72,face.length>1?3:1,.14,'#c9b593',true,.64);
    face.ledge(0,1,parapet+.67,parapet+.733,.061,'#dec9a7');
    face.ledge(0,1,parapet+.80,parapet+.91,.025,'#bcab8d');
  }
  art.prism(chamber,parapet+.72,.082,'#b7a584','#cfbf9f',[],'architectural');
}

function portalOutline(center:MapPoint,[dx,dz]:MapPoint,width:number,depth:number):Ring {
  return [[-width/2,-depth/2],[width/2,-depth/2],[width/2,depth/2],[-width/2,depth/2]]
    .map(([a,b]):MapPoint=>[center[0]-a*dz+b*dx,center[1]+a*dx+b*dz]);
}

// Cut the measured passages out of any wall segment crossing the opening.
function cutPassage(line:Ring,center:MapPoint,radius:number):Ring[] {
  const sections:Ring[]=[];
  let section:Ring=[line[0]];
  for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i];
    const dx=b[0]-a[0],dz=b[1]-a[1],ax=a[0]-center[0],az=a[1]-center[1];
    const l=dx*dx+dz*dz,dot=ax*dx+az*dz,c=ax*ax+az*az-radius*radius;
    const d=dot*dot-l*c;
    if(l&&d>0){
      const first=Math.max(0,(-dot-Math.sqrt(d))/l),last=Math.min(1,(-dot+Math.sqrt(d))/l);
      if(last>first){
        if(first>0)section.push(at(a,b,first));
        if(section.length>1)sections.push(section);
        section=last<1?[at(a,b,last),b]:[];
        continue;
      }
    }
    if(!section.length)section.push(a);
    section.push(b);
  }
  if(section.length>1)sections.push(section);
  return sections;
}

function openIronLeaves(art:SiteArt,center:MapPoint,[dx,dz]:MapPoint,clear:number) {
  const y=art.floor(...center)+ticketLift(...center),angle=Math.atan2(dx,dz),iron='#e0d3ad';
  for(const sign of [-1,1]){
    const jamb=side(center,-dz,dx,sign*(clear/2+.11));
    art.box(...jamb,.21,.23,.44,y-.18,'#827b69',angle,'granite');
    art.box(...jamb,.25,.27,.046,y+.235,'#b6a890',angle,'granite');
    const end=side(side(jamb,dx,dz,-clear*.42),-dz,dx,sign*.045);
    for(let i=0;i<7;i++){
      const t=i/6,p=at(jamb,end,t),h=.28+.058*Math.sin(t*Math.PI*.8);
      art.cylinder(...p,.009,h,y+.018,iron,5);
      art.cylinder(...p,.017,.035,y+h,iron,5,0);
    }
    for(const h of [.05,.24])art.beam(lift(jamb,y+h),lift(end,y+h+.018),.014,iron);
  }
}

function visitorFrontage(art:SiteArt) {
  const frontDirection:[number,number]=[.84,.54],guardDirection:[number,number]=[.53,-.85];
  const floor=art.floor(...visitorEntrance)+ticketLift(...visitorEntrance);
  openIronLeaves(art,visitorEntrance,frontDirection,.55);
  openIronLeaves(art,visitorCheckpoint,guardDirection,.50);
  // White iron railings stand on masonry piers at the public frontage.
  for(const sign of [-1,1]){
    const start=side(visitorEntrance,-.54,.84,sign*.44),end=side(visitorEntrance,-.54,.84,sign*1.13);
    for(let n=0;n<3;n++){
      const p=at(start,end,n/2),y=art.floor(...p)+ticketLift(...p);
      art.box(...p,.22,.18,.292,y-.11,'#8c8372',-.57,'granite');
    }
    for(let n=0;n<13;n++){
      const p=at(start,end,n/12);
      art.cylinder(...p,.008,.255,art.floor(...p)+ticketLift(...p)+.19,'#dbd1b2',5);
      art.cylinder(...p,.017,.029,art.floor(...p)+ticketLift(...p)+.44,'#e3d7b7',5,0);
    }
    art.beam(lift(start,art.floor(...start)+ticketLift(...start)+.23),lift(end,art.floor(...end)+ticketLift(...end)+.23),.024,'#dad0b0');
    art.beam(lift(start,art.floor(...start)+ticketLift(...start)+.37),lift(end,art.floor(...end)+ticketLift(...end)+.37),.019,'#dad0b0');
  }
  const plaque=side(visitorEntrance,-.54,.84,-.68),outline=portalOutline(plaque,frontDirection,1.02,.055);
  art.prism(outline,floor+.29,.36,'#244a6b','#365d79',[],'architectural');
  const face=edgeFacing(walls(art,outline),...frontDirection);
  face.panel(.045,.955,floor+.57,floor+.635,'#d0c4aa','solid',.008);
  word(face,'GOLCONDA FORT',.50,floor+.458,.018,'#e0d3ac',false,.012);

  const office=frame(ticketOffice),foot=art.floor(office.x,office.z)+ticketLift(office.x,office.z);
  art.prism(ticketOffice,foot-.11,.49,'#b7ad97','#a49c8b',[],'architectural');
  art.box(office.x,office.z,office.w+.12,office.d+.11,.064,foot+.38,'#d9cfb8',office.angle,'architectural');
  const desk=edgeFacing(walls(art,ticketOffice),.85,.52);
  desk.panel(.20,.80,foot+.12,foot+.27,'#625f54','solid',.020);
  desk.ledge(.16,.84,foot+.10,foot+.14,.075,'#c4b79c');
  word(desk,'TICKETS',.5,foot+.33,Math.min(.015,desk.length/32),'#554d42');
  art.uplight(...visitorEntrance,1.7,2.8);
}

function gatehouse(art:SiteArt,p:Ring) {
  const f=frame(p),faces=walls(art,p),east=edgeFacing(faces,.9,.49),west=edgeFacing(faces,-.9,-.49);
  const y=art.floor(...balaHissarThreshold)+ticketLift(...balaHissarThreshold),h=1.91;
  for(const face of faces){
    if(face===east||face===west){
      arcade(art,face,y,h,1,.37,'#c1b399',true,.61);
      for(const t of [.065,.935])quoin(face,t,y,h*.93);
      for(const t of [.253,.747]){
        const [x,,z]=face.point(t,y,.046),angle=Math.atan2(face.nx,face.nz);
        art.arch(x,z,y+h*.644,.24,.25,angle,'#cbbb9d',true,'architectural');
        art.arch(x+face.nx*.015,z+face.nz*.015,y+h*.674,.151,.154,angle,'#a69373',true,'architectural');
        for(let n=0;n<4;n++){
          const c=face.point(t+(n-1.5)*.031,y+h*.795,.044);
          art.rock(c[0],c[2],.052,.028,c[1]+Math.sin(n*.74)*.025,'#ded0ad',n*.38,'lime-plaster');
        }
      }
      for(const t of [.18,.30,.70,.82]){
        const [x,,z]=face.point(t,y,.076);
        art.box(x,z,.11,.20,.09,y+h*.903,'#a69b84',Math.atan2(face.nx,face.nz),'granite');
      }
      const [x,,z]=face.point(.5,y,.025);
      art.arch(x,z,y+h*.854,.176,.133,Math.atan2(face.nx,face.nz),'#746c5d',true,'architectural');
    }else{
      face.ledge(0,1,y-.56,y+h,.032,'#a19379');
      for(let row=0;row<10;row++)face.panel(.012,.988,y+row*.17,y+row*.17+.022,
        granite[row%granite.length],'solid',.037);
    }
    face.ledge(0,1,y+h-.122,y+h-.049,.089,coping);
    crownWall(art,face,y+h+.073,.26,true);
  }
  // Recessed vault of the Clapping Portico under the flat exterior roof.
  const passage=f.at(0,0),ax=Math.atan2(east.nx,east.nz),span=east.length;
  const vaultLeft=side(passage,-east.nz,east.nx,-span*.329),vaultRight=side(passage,-east.nz,east.nx,span*.329);
  for(let band=0;band<12;band++){
    const u=band/12,v=(band+1)/12,low=at(vaultLeft,vaultRight,u),high=at(vaultLeft,vaultRight,v);
    const vault=(t:number)=>y+h*(.53+.27*Math.sin(t*Math.PI)**.76);
    art.surface([lift(side(low,east.nx,east.nz,-.61),vault(u)),
      lift(side(high,east.nx,east.nz,-.61),vault(v)),lift(side(high,east.nx,east.nz,.61),vault(v)),
      lift(side(low,east.nx,east.nz,.61),vault(u))],band%3===1?'#ad9b7e':'#bcaa8b','lime-plaster');
  }
  for(const sign of [-1,1]){
    const leaf=side(passage,-east.nz,east.nx,sign*span*.285);
    art.box(...leaf,.052,.68,.91,y-.051,'#60554b',ax);
    for(let n=0;n<5;n++){
      const post=side(leaf,east.nx,east.nz,(n-2)*.116);
      art.box(...post,.072,.026,.86,y-.026,'#6a5e50',ax);
    }
  }
  art.prism(p,y+h,.087,'#9a8b74','#b1a28a',[],'architectural');
  const [x,,z]=east.point(.5,y,.44);
  art.uplight(x,z,3.1,7);
}

function outerFatehGateway(art:SiteArt) {
  for(const [i,{center,direction}] of fatehPortals.entries()){
    const p=portalOutline(center,direction,1.45,.71),faces=walls(art,p);
    const y=art.floor(...center)+.025,h=1.26-i*.12;
    for(const face of faces){
      if(face.length>1)arcade(art,face,y-.12,h,1,.26,'#a99a83',true,.69);
      else face.ledge(0,1,y-.46,y+h,.044,'#8c8272');
      face.ledge(0,1,y+h-.125,y+h-.064,.091,'#ad9e87');
      crownWall(art,face,y+h-.014,.21,true);
    }
    art.prism(p,y+h-.115,.089,'#9c907d','#a69b84',[],'granite');
    for(const s of [-1,1]){
      const jamb=side(center,-direction[1],direction[0],s*.51);
      art.box(...jamb,.062,.55,.66,y-.106,'#5a4e42',Math.atan2(...direction));
    }
  }
}

function arsenal(art:SiteArt,p:Ring) {
  const f=frame(p),allFaces=walls(art,p),front=edgeFacing(allFaces,-.15,-1);
  const y=art.floor(f.x,f.z)+.10,step=.41;
  for(const face of allFaces){
    face.ledge(0,1,y-.48,y+step*3+.12,.021,'#928671');
    if(face===front){
      // The surviving north face has seven openings in each of three storeys.
      for(let floor=0;floor<3;floor++){
        const at=y+floor*step;
        for(let i=0;i<7;i++){
          const [x,,z]=face.point((i+.50)/7,at,.068);
          const yaw=Math.atan2(face.nx,face.nz);
          art.arch(x,z,at+.012,face.length/7*.78,.327,yaw,'#c1b095',true,'lime-plaster');
          art.arch(x+face.nx*.011,z+face.nz*.011,at+.017,face.length/7*.60,.286,yaw,'#655b4f',true,'architectural');
        }
        face.ledge(0,1,at+.351,at+.384,.088,'#bbae95');
      }
    }
    face.ledge(.02,.98,y+step*3+.09,y+step*3+.18,.072,'#b4a88f');
  }
  art.prism(p,y+step*3+.067,.091,'#a79b84','#a99d87',[],'architectural');
}

function camelStable(art:SiteArt,p:Ring) {
  const f=frame(p),faces=walls(art,p),front=edgeFacing(faces,0,-1),east=edgeFacing(faces,1,0);
  const y=art.floor(f.x,f.z)+.041,h=.80;
  for(const face of faces){
    if(face===front||face===east)arcade(art,face,y,h,face.length>3?4:2,.25,'#aa9c83',false,.56);
    else face.ledge(0,1,y-.49,y+h,.05,'#a39783');
    face.ledge(0,1,y+h-.02,y+h+.105,.057,'#b3a58a');
  }
  art.prism(p,y+h-.021,.080,'#aa9b7f','#a89b80',[],'architectural');
  const outline=f.at(-f.w*.10,-f.d*.015);
  art.box(...outline,f.w*.56,f.d*.45,.024,y+h+.03,'#9c987d',f.angle,'architectural');
}

function* cisternDetails(art:SiteArt) {
  for(const [i,p] of fortCisterns.entries()){
    const f=frame(p),high=Math.max(...p.map(q=>art.floor(...q))),water=high+.023,top=water+(i===0?.262:.201);
    const local=exterior(p).map(([x,z]):MapPoint=>[f.x+(x-f.x)*1.06,f.z+(z-f.z)*1.055]);
    // Fill the surveyed water shape at one level and build the retaining rim around it.
    art.water(local,0,'#52817e',[],water);
    for(const face of walls(art,local)){
      // Use the same toe at each shared vertex so adjacent stone banks meet on sloping ground.
      const bank=(t:number):Point3=>{
        const [x,,z]=face.point(t,0);
        const k=(i===0?1.04:.68)/Math.max(.1,Math.hypot(x-f.x,z-f.z));
        const u=x+(x-f.x)*k,v=z+(z-f.z)*k;
        return [u,art.floor(u,v)-.4,v];
      };
      art.surface([face.point(0,water-.12),face.point(1,water-.12),bank(1),bank(0)],i?'#a39881':'#a79b81','granite');
      face.ledge(0,1,water-.18,top,.052,'#958974');
      face.ledge(.023,.977,top-.028,top+.024,.087,'#c4b599');
      const cells=Math.max(2,Math.round(face.length/.28));
      for(let j=0;j<cells;j++)face.panel((j+.05)/cells,(j+.95)/cells,top-.183,top-.063,
        granite[(i+j)%granite.length],'solid',.056);
    }
    const [x,z]=f.at(.17*f.w,-.34*f.d);
    for(let step=0;step<5;step++){
      const p=f.at(.17*f.w,-.34*f.d+.075*step);
      art.box(...p,.31,.081,.031,top-.032*step-.053,'#9d9179',f.angle,'granite');
    }
    art.box(x,z,.49,.13,.042,top+.006,'#b4a58b',f.angle,'granite');
    yield;
  }
}

function palaceRuins(art:SiteArt,p:Ring,kind:number,summit:Ring) {
  const f=frame(p),faces=walls(art,p),y=Math.max(art.floor(f.x,f.z),...exterior(p).map(v=>art.floor(...v)))+.035;
  const outside='#a99b83',inside='#aa9e86';
  const courtyard=exterior(p).map(([x,z]):MapPoint=>[f.x+(x-f.x)*.89,f.z+(z-f.z)*.87]);
  art.prism(p,y-.28,.28,shadowStone,trailStone,[],'architectural');
  art.prism(courtyard,y,.026,trailStone,kind===7?'#a3967e':'#c0af94',[],'architectural');
  for(const [i,face] of faces.entries()){
    // The gallery and the main court share their end arcade.
    if(face.length<.32||(kind===11&&i===0))continue;
    const height=(kind===2?1.21:kind===11?1.09:.91)*(i%3===1?1:.79);
    const bays=Math.max(1,Math.min(8,Math.round(face.length/(kind===7?.55:.68))));
    arcade(art,face,y+.012,height,bays,.19,i%3===1?outside:inside);
    for(let j=1;j<bays;j++){
      const t=j/bays,half=.077/face.length;
      for(const h of [.04,.433]){
        const a=face.point(t-half,y+h*height,-.206),b=face.point(t+half,y+h*height,-.206);
        art.beam(a,b,.046,coping,.049);
      }
      if(kind!==2&&j%3===1){
        const [x,,z]=face.point(t,0,-.29);
        art.box(x,z,.097,.098,.052,y+.027,'#6a645b');
        art.box(x,z,.076,.077,.013,y+.079,'#f9c689',0,'lamp');
        art.glow(x,z,y+.286,2.5,3.25);
      }
    }
    if(face.length>1.2){
      quoin(face,.074,y+.016,height*.52);
      for(const t of [.21,.54,.77]){
        const [x,,z]=face.point(t,y+height,-.093);
        art.box(x,z,.16,.18,.061,y+height,'#a0937e',Math.atan2(face.nx,face.nz),'architectural');
      }
    }
  }
  if(kind===2){
    const paving='#a3947d';
    for(const sign of [-1,1]){
      art.box(...f.at(-1.15,.159*sign),1.92,.032,.008,y+.026,paving,f.angle,'architectural');
      art.box(...f.at(1.31,.883*sign),1.94,.063,.008,y+.026,paving,f.angle,'architectural');
    }
    courtShow(art,f,y+.027,frame(summit));
    for(const side of [-1,1]){
      const [u,v]=f.at(.87,1.13*side);
      art.box(u,v,.19,.14,.108,y+.026,'#474542',f.angle,'metal');
      art.box(u,v,.142,.093,.021,y+.134,'#f8e5c0',f.angle,'accent-lamp');
      for(let j=0;j<8;j++){
        const p=f.at(-1.91+j*.197,side*1.19);
        art.box(...p,.18,.072,.018,y+.027,'#918066',f.angle,'architectural');
        if(j%2===0)art.box(...p,.055,.024,.012,y+.045,'#ffc483',f.angle,'lamp');
      }
      art.glow(...f.at(-1.2,side*1.22),y+.29,2.1,3.6);
    }
    // Rani Mahal's dry octagonal basin and its small stone fountain pedestal.
    const [x,z]=f.at(f.w*.09,-f.d*.04),basin=oval(x,z,.55,.55,8);
    art.prism(basin,y+.026,.067,'#a69a83','#999079',[],'architectural');
    for(const [i,face] of walls(art,basin).entries()){
      face.ledge(0,1,y+.068,y+.128,.062,'#c0b19a');
      const [u,,v]=face.point(.5,0,.034);
      art.box(u,v,.034,.035,.034,y+.076,'#f5cc87',0,'lamp');
      if(i%2===0)art.glow(u,v,y+.15,.82,.69);
    }
    art.cylinder(x,z,.118,.151,y+.089,'#767469',8,.079);
    art.cylinder(x,z,.165,.036,y+.229,'#868176',8,.155);
  }
}

function prayerHall(art:SiteArt,p:Ring,base:number,taramati:boolean) {
  const faces=walls(art,p),front=edgeFacing(faces,1,0);
  const stone=taramati?'#d2bd97':'#b1a081',height=taramati?.99:.79;
  const floor=base+(taramati?.48:.09),roof=floor+height;
  art.prism(p,base-.76,floor-base+.76,wallStone,trailStone,[],'architectural');
  // Taramati's prayer hall stands on a nine-arched retaining wall.
  if(taramati){
    for(let i=0;i<9;i++){
      const [x,,z]=front.point((i+.5)/9,base,.016);
      art.arch(x,z,base,.153,.346,Math.atan2(front.nx,front.nz),'#5f5447',true,'architectural');
    }
    front.ledge(0,1,floor-.084,floor,.053,coping);
  }
  for(const face of faces){
    if(face===front)arcade(art,face,floor,height,3,.154,stone,true,.68);
    else {
      face.ledge(0,1,floor,roof,-.128,stone);
      face.panel(0,1,floor,roof,stone,'solid',0);
      const n=face.length>1?3:1;
      for(let i=0;i<n;i++){
        const [x,,z]=face.point((i+.5)/n,floor,.012);
        const angle=Math.atan2(face.nx,face.nz);
        art.arch(x,z,floor+.091,.40,height*.65,angle,archStone,true,'architectural');
        art.arch(x+face.nx*.009,z+face.nz*.009,floor+.094,.33,height*.59,angle,shadowStone,true,'architectural');
      }
    }
    face.ledge(0,1,roof-.061,roof+.004,.061,'#dfc9a6');
    face.ledge(0,1,roof+.071,roof+.21,.045,stone);
    crownWall(art,face,roof+.21,.081,taramati);
  }
  art.prism(p,roof,.072,shadowStone,coping,[],'architectural');
  for(const t of [.054,.946]){
    const [x,,z]=front.point(t,roof,-.078),h=taramati?.67:.42;
    art.cylinder(x,z,.113,height+.14,floor,stone,8,.095,'architectural');
    art.profile(x,z,roof,[[.127,.13],[.142,.18],[.142,.22],[.083,.26],
      [.079,h],[.121,h+.041],[.121,h+.08],[.098,h+.093]],'#c8b08c',10,'architectural');
    art.dome(x,z,.117,.142,roof+h+.09,'#e0caac');
    art.taperedRod([x,roof+h+.205,z],[x,roof+h+.337,z],.026,.006,'#a78350',6);
  }
}

function hillShrine(art:SiteArt,p:Ring,base:number) {
  const f=frame(p);
  art.prism(p,base-.68,.695,shadowStone,'#c2aa8a',[],'architectural');
  // A low shelter tucked against the rock, with a striped enclosure and flag.
  for(const [u,v,r,h] of [[-.67,-.47,.33,.66],[-.63,.43,.265,.51],[-.65,-.046,.302,.75],[.002,-.697,.215,.39]]){
    art.rock(...f.at(u,v),r,h,base,granite[Math.floor(h*12)%granite.length],u,'granite');
  }
  for(const face of walls(art,p)){
    const n=Math.ceil(face.length/.12);
    for(let i=0;i<n;i++){
      if(face.nz<-.7&&i/n>.26&&i/n<.67)continue;
      face.ledge(i/n,(i+1)/n,base,base+.22,.024,i%2?'#ae503a':'#e8d5aa');
    }
  }
  art.box(...f.at(.016,.008),.53,.61,.56,base,'#da9e56',f.angle,'architectural');
  for(const u of [.29,.67])for(const v of [-.345,.345]){
    art.cylinder(...f.at(u,v),.039,.492,base,'#c48645',6);
  }
  art.box(...f.at(.385,0),.85,.84,.08,base+.48,'#bd4d2d',f.angle,'architectural');
  for(let step=0;step<3;step++){
    const size=.474-.114*step;
    art.box(...f.at(.045,0),size,size,.086,base+.56+step*.086,step===1?'#b24c26':'#e69d40',f.angle,'architectural');
  }
  art.cylinder(...f.at(.045,0),.057,.152,base+.818,'#e4b163',7,.009);
  const [x,z]=f.at(-.65,-.12);
  art.cylinder(x,z,.016,1.72,base,'#84604a',5);
  art.surface([[x,base+1.71,z],[x+.35,base+1.59,z+.07],[x,base+1.47,z]],'#e87424');
}

function smallStructure(art:SiteArt,p:Ring,i:number) {
  const f=frame(p),base=Math.max(...exterior(p).map(v=>art.floor(...v)))+.025;
  if(i===6||i===7)return prayerHall(art,p,base,i===6);
  if(i===10)return hillShrine(art,p,base);
  const bath=i===9;
  // The mortuary bath has an open gallery beside the gate. Ramdas jail is
  // mostly embedded in the hillside with deep, barred ventilation openings.
  const height=bath?.74:.48,roof=base+height,faces=walls(art,p);
  const gallery=edgeFacing(faces,0,-1);
  art.prism(p,base-.82,.824,wallStone,trailStone,[],'architectural');
  for(const face of faces){
    if(bath&&face===gallery)arcade(art,face,base,height,3,.15,'#b4a085');
    else {
      face.ledge(0,1,base,roof,-.14,bath?'#b4a085':wallStone);
      face.panel(0,1,base,roof,bath?'#b4a085':wallStone,'solid',0);
      if(face.length>2)for(const t of [.24,.5,.76]){
        face.panel(t-.045,t+.045,roof-.29,roof-.109,'#4b483f');
        for(const offset of [-.022,0,.022])face.ledge(t+offset-.004,t+offset+.004,roof-.29,roof-.109,.019,shadowStone);
      }
    }
    face.ledge(0,1,roof-.026,roof+.055,.034,coping);
  }
  art.prism(p,roof,.066,shadowStone,bath?'#cab695':'#a59983',[],'architectural');
  if(bath){
    for(const u of [-.48,.48]){
      const [x,z]=f.at(u,0);
      art.cylinder(x,z,.388,.084,roof+.066,'#ae9979',8);
      art.dome(x,z,.37,.168,roof+.15,'#cfbd9e',false);
    }
  }else{
    art.box(f.x,f.z,.51,.39,.06,roof+.066,coping,f.angle,'architectural');
    art.box(f.x,f.z,.41,.29,.01,roof+.126,'#463f35',f.angle,'architectural');
    for(let j=-2;j<=2;j++)art.box(...f.at(j*.078,0),.016,.32,.021,roof+.136,shadowStone,f.angle,'metal');
  }
}

function* courtyardRemains(art:SiteArt) {
  for(const {outline,roofed,arcaded} of golcondaCourts){
    const faces=walls(art,exterior(outline));
    const f=frame(outline);
    const y=art.floor(f.x,f.z)+.025;
    if(roofed){
      art.prism(outline,y-.22,.67,'#a09580','#ae9f88',[],'architectural');
      for(const face of faces){
        face.ledge(.04,.96,y+.33,y+.38,.035,coping);
        face.ledge(.018,.982,y+.45,y+.53,.038,wallStone);
        const count=Math.floor(face.length/.52);
        for(let n=0;n<count;n++){
          const [x,,z]=face.point((n+.5)/count,y,.01);
          art.arch(x,z,y,.269,.308,Math.atan2(face.nx,face.nz),'#695d50',true,'architectural');
        }
      }
      if(f.d>1.5)for(const u of [-.62,0,.62]){
        art.box(...f.at(u,0),.39,.43,.065,y+.45,coping,f.angle,'architectural');
        art.box(...f.at(u,0),.26,.30,.012,y+.515,shadowStone,f.angle,'architectural');
      }
    }else{
      if(arcaded)art.grade(outline,.038,'#a99c84');
      for(const [i,face] of faces.entries()){
        if(face.length<.21)continue;
        const y0=face.point(0,0,0),y1=face.point(1,0,0);
        const floor0=art.floor(y0[0],y0[2]),floor1=art.floor(y1[0],y1[2]);
        const bottom=Math.min(floor0,floor1)-.28;
        const crown=Math.max(floor0,floor1)+(arcaded?.62:i%3===1?.29:.38);
        if(arcaded&&i%2===0&&face.length>1.9){
          arcade(art,face,Math.max(floor0,floor1)-.08,.68,Math.max(2,Math.round(face.length/.58)),.14);
        }else{
          face.ledge(0,1,bottom,crown,.083,granite[i%granite.length]);
          if(!arcaded&&face.length>1.25){
            // Broken courses, with a low gap where the coping has fallen away.
            const left=i%2?.17:.38,right=left+.26;
            face.ledge(0,left,crown,crown+.12,.083,granite[(i+2)%granite.length]);
            face.ledge(right,1,crown,crown+.075,.083,wallStone);
            face.ledge(0,left*.68,crown+.12,crown+.20,.083,shadowStone);
            face.ledge(right+.086,1,crown+.075,crown+.13,.095,coping);
          }else face.ledge(.08,.95,crown-.024,crown+.024,.106,coping);
        }
      }
    }
    yield;
  }
}

// Tree clusters mark the darker canopy visible in the aerial image and retain open yards between them.
const groveCenters:[x:number,z:number,width:number,depth:number,count:number][]=[
  [-676.5,222.2,4.1,4.7,7],[-667.4,225.4,3.3,1.7,4],[-683.5,232.1,1.4,2.5,4],
  [-676.6,246.8,1.2,1.7,4],[-665.2,243.1,3.0,2.4,5],[-666.9,254.6,6.1,3.6,11],
  [-671.8,263.8,8.7,4.8,12],[-682.9,257.6,2.1,3.1,7],[-697.9,256.1,5.7,3.8,10],
  [-707.9,244.9,3.7,6.1,10],[-705.4,234.3,2.0,2.7,8],[-699.2,223.7,3.0,3.2,8],
  [-715.1,241.6,8.2,10.0,20],[-712.5,254.9,11.2,5.4,18],[-707.4,263.8,10.3,6.8,19],
  [-693.1,265.2,7.8,6.1,14],[-690.8,214.0,6.2,4.8,11],[-684.8,215.6,5.1,4.4,10],
];

function* fortGroves(art:SiteArt,survey:SiteSurvey) {
  const random=seededRandom(68721);
  const paths=[...(survey.paths??[]),...(survey.stairs??[]),...(survey.walls??[]).map(wall=>wall.p),ticketWalk,...citadelConnections,...naginaLinks,...rampartClearance];
  const roofs=[...(survey.features??[]).map(feature=>feature.p),...golcondaCourts.map(court=>court.outline),...fortCisterns,ticketOffice,naginaCourt,...golcondaGraniteZones];
  const leaves=['#527441','#446f43','#558144','#779248','#396b44'];
  const planted:MapPoint[]=[];
  const clear=(x:number,z:number)=>!nearLine(x,z,paths,.68)&&!nearLine(x,z,roofs,.51)&&
    !roofs.some(roof=>pointInPolygon(x,z,roof))&&!planted.some(([tx,tz])=>(tx-x)**2+(tz-z)**2<.21);
  for(const [x,z,w,d,count] of groveCenters){
    for(let i=0;i<count*1.75;i++){
      const px=x+(random()-.5)*w,pz=z+(random()-.5)*d;
      if(!clear(px,pz))continue;
      planted.push([px,pz]);
      const s=.51+random()*.41,y=art.floor(px,pz)-.18;
      art.cylinder(px,pz,s*.080,s*.75,y,'#7b6d55',6,s*.041);
      for(let n=0;n<4;n++){
        const direction=n*1.63+i,offset=s*(n===3?.08:.28),r=s*(n===3?.43:.33);
        art.rock(px+Math.cos(direction)*offset,pz+Math.sin(direction)*offset,r,r*.94,
          y+s*(n===3?.97:.74),leaves[(i*2+n)%leaves.length],direction,'canopy');
      }
    }
    yield;
  }
  // Isolated scrub and loose granite shelves inside the curtain. Keep the
  // upper slopes low so the roof terraces and the climb remain visible.
  const slopes:Ring=[
    [-699,242],[-693,234],[-692,229],[-698,249],[-689,238],[-684,242],[-682,245],
    [-677,252],[-679,250],[-677,259],[-667,263],[-662,237],[-667,240],[-675,234],
    [-680,228],[-671,224],[-679,214],[-684,220],[-687,228],[-688,222],[-658,233],[-661,242],
  ];
  for(const [cx,cz] of slopes){
    const upland=cx<-681;
    for(let n=0;n<40;n++){
      const theta=random()*2*Math.PI,r=random()*3.75;
      const x=cx+Math.cos(theta)*r,z=cz+Math.sin(theta)*r*.77;
      if(!clear(x,z))continue;
      planted.push([x,z]);
      const base=art.floor(x,z),size=.22+random()*.32;
      if(upland&&n%4===0){
        art.rock(x,z,size,size*.79,base-.081,granite[n%granite.length],theta,'granite');
      }else{
        const tall=n%(upland?6:3)===0;
        if(tall)art.cylinder(x,z,.046,.62,base-.22,'#786246',5,.029);
        const y=base+(tall?.42:-.057);
        art.rock(x,z,size,size*(tall?.97:.59),y,leaves[n%leaves.length],theta,'canopy');
        if(tall)art.rock(x+.16,z-.06,size*.66,size*.64,y+.14,leaves[(n+1)%leaves.length],theta+.66,'canopy');
      }
    }
    yield;
  }
}

function* naginaGarden(art:SiteArt) {
  // Terracotta paths surround the lawns in one continuous surface, with
  // cut-outs for the grass instead of a second stacked network of strips.
  art.grade(naginaCourt,gardenPath,'#b5a084',naginaLawns);
  for(const [i,plot] of naginaLawns.entries()){
    art.grade(plot,gardenGround+.009,i%4===0?'#729954':'#69934f');
    art.path([...plot,plot[0]],.046,gardenPath+.008,'#aea08b');
    const f=frame(plot);
    if(f.d>.53&&f.w>.64){
      const border=exterior(plot).map(([x,z]):MapPoint=>[mix(x,f.x,.19),mix(z,f.z,.19)]);
      art.path([...border,border[0]],.046,gardenPath+.014,'#3d763e');
      for(const sign of [-1,1]){
        const [x,z]=f.at(sign*(f.w*.5-.146),0),y=art.floor(x,z)+gardenGround+.008;
        art.cylinder(x,z,.105,.057,y,'#386b37',9,.097,'canopy');
        for(let j=0;j<5;j++){
          const a=j*Math.PI*2/5;
          art.cylinder(x+.063*Math.cos(a),z+.063*Math.sin(a),.024,.037,y+.053,j%2?'#c48244':'#e4b563',5);
        }
      }
    }
    if(i%4===1){
      const [x,z]=f.at(0,f.d*.5-.067),h=art.floor(x,z)+gardenPath;
      art.cylinder(x,z,.026,.167,h,'#61523e',6);
      art.lamp(x,z,h+.16);
    }
  }
  yield;
  for(const path of naginaLinks){
    art.path(path,.225,gardenPath,'#b3a086');
    yield;
  }
  for(const [i,plot] of naginaRaisedBeds.entries()){
    const f=frame(plot);
    art.grade(plot,gardenPath+gardenRaise,i===0?'#6b904b':'#5f8844');
    for(const [j,face] of walls(art,plot).entries()){
      const steps=i===0&&j===2;
      const point=(t:number,edge:number,up:number)=>{
        const [x,,z]=face.point(t,0,edge);
        return lift([x,z],art.floor(x,z)+gardenPath+up);
      };
      for(const [from,to] of (steps?[[0,.39],[.57,1]]:[[0,1]])){
        const count=Math.ceil(face.length*(to-from)/.23);
        for(let n=0;n<count;n++){
          const a=mix(from,to,(n+.025)/count),b=mix(from,to,(n+.98)/count);
          art.surface([point(a,.008,0),point(b,.008,0),point(b,.008,gardenRaise),
            point(a,.008,gardenRaise)],n%3===1?'#9f927d':'#aa9b81','granite');
        }
        art.surface([point(from,-.026,gardenRaise+.006),point(to,-.026,gardenRaise+.006),
          point(to,.041,gardenRaise+.006),point(from,.041,gardenRaise+.006)],'#b1a089','granite');
      }
      if(steps){
        for(const [edge,y] of [[.04,.039],[.12,.019]]){
          art.surface([point(.39,edge-.08,y),point(.57,edge-.08,y),point(.57,edge,y),
            point(.39,edge,y)],'#b3a48b','granite');
          art.surface([point(.39,edge,y-.019),point(.57,edge,y-.019),point(.57,edge,y),
            point(.39,edge,y)],'#9d907b','granite');
        }
      }
    }
    const [x,z]=f.at(-f.w*.26,f.d*.22);
    const y=art.floor(x,z)+gardenPath+gardenRaise;
    art.cylinder(x,z,.041,.34,y,'#776a51',6,.026);
    art.rock(x,z,.30,.28,y+.31,'#728359',i*.6,'canopy');
    yield;
  }
  const lower=naginaCourt[0],north=naginaCourt[1],hedge=seededRandom(4082);
  for(let i=0;i<21;i++){
    const [x,z]=at(lower,north,.07+i*.042);
    if(i===8||i===9||i===10||i===15||i===16)continue;
    art.rock(x,z,.087+hedge()*.031,.079,art.floor(x,z)+gardenPath,'#487336',i*.72,'canopy');
  }
}

export function* buildGolcondaFort(art:SiteArt,survey:SiteSurvey) {
  const gardenPaths=new Set([2,3,4,5,8,9,11]);
  for(const [i,path] of (survey.paths??[]).entries()){
    if(gardenPaths.has(i)||i===0)continue;
    if(i===1||i===10){
      const court:Ring=i===1?[...path.slice(0,-1),[-658.1,238.75],[-657.89,240.8],[-658.44,242.3],[-659.27,243.82],path[path.length-1]]:path;
      art.path(court,.34,gardenPath,'#b3a086');
      continue;
    }
    art.path(path,.39,.105,wallStone);
    art.path(path,.29,approachOffset,trailStone);
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      for(let d=2;d<length;d+=4.6){
        const p=side(at(a,b,d/length),(b[1]-a[1])/length,(a[0]-b[0])/length,.29);
        const base=art.floor(...p);
        art.cylinder(...p,.034,.47,base-.105,'#504b42',6);
        art.lamp(...p,base+.365);
      }
    }
    yield;
  }
  for(const [i,path] of citadelConnections.entries()){
    if(i===0||i===2)stairFlight(art,path,.42,2);
    else if(i===4)drawnApproach(art,path,.39,ticketLift,'#b3a086');
    else art.path(path,.39,gardenPath,'#b3a086');
    yield;
  }
  drawnApproach(art,ticketWalk,.42,ticketLift,'#c0b396');
  const southApproach=survey.paths?.[0];
  if(southApproach)art.path(southApproach.slice(0,4),.28,gardenPath,'#b3a086');
  yield;
  for(const wall of survey.walls??[]){
    const id=Number(wall.id),inner=innerWalls.has(id);
    const openings=id===238304708||id===357623164
      ?[{center:visitorCheckpoint,radius:.40},{center:[-660.64,231.491] as MapPoint,radius:.52},
        {center:balaHissarThreshold,radius:.47}]
      :id===28196631?[...fatehPortals.map(({center})=>({center,radius:.43})),
        {center:[-554.609,286.355] as MapPoint,radius:.47}]:[];
    openings.push(...passages.filter(p=>p.wall===id));
    let sections=[id===238304708?[...wall.p,...ridgeClosure.slice(1)]:wall.p];
    for(const {center,radius} of openings)sections=sections.flatMap(line=>cutPassage(line,center,radius));
    for(const line of sections)yield* rampart(art,line,inner);
  }
  yield* golcondaRamparts(art);
  visitorFrontage(art);
  outerFatehGateway(art);
  yield;
  yield* cisternDetails(art);
  const flights:Flight[]=[];
  for(const [i,path] of (survey.stairs??[]).entries()){
    flights.push(stairFlight(art,path,i===0?.48:.57,i));
    yield;
  }
  visitorRoutes.set(art,{flights,courtyard:survey.paths?.[0]?.slice(0,4),garden:naginaVisitorWalk});
  const features=survey.features??[];
  for(const [i,feature] of features.entries()){
    if(i===0)ridgePavilion(art,feature.p);
    else if(i===1)gatehouse(art,feature.p);
    else if(i===4)camelStable(art,feature.p);
    else if(i===5)arsenal(art,feature.p);
    else if(i===2||i===3||i===11)palaceRuins(art,feature.p,i,features[0].p);
    else smallStructure(art,feature.p,i);
    yield;
  }
  yield* courtyardRemains(art);
  yield* rockHill(art,survey);
  yield* fortGroves(art,survey);
  yield* naginaGarden(art);
}

export function createGolcondaActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  const routes=visitorRoutes.get(art);
  if(!routes)return;
  const {flights,courtyard,garden}=routes;
  const visitors=flights.map((flight,i)=>({path:flight.path,count:i===0?9:6,speed:i===0?.080:.105,offset:.009}));
  if(courtyard)visitors.push({path:courtyard,count:5,speed:.128,offset:.004});
  if(garden)visitors.push({path:garden,count:3,speed:.104,offset:.004});
  visitors.push({path:ticketWalk,count:9,speed:.117,offset:.008});
  const activity=createPedestrians({floor:(x,z)=>stepFloor(art,flights,courtyard,x,z)},site.center,coverage,visitors);
  return {...activity,maxSpan:86,focus:[-677,237] as MapPoint,radius:24};
}
