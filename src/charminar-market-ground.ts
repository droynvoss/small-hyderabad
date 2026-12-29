import { BufferGeometry, Color, Float32BufferAttribute, InstancedMesh, Object3D } from 'three';
import survey from './old-city-survey.json';
import kamanInfill from './old-city-kaman-infill.json';
import { atMarketStation as at, gulzarLanding, kamanLaneHeight, marketFootprintEdges, marketLaneHeight as marketHeight,
  pedestrianAprons, marketPlaza as circle, marketPlazaHeight as plazaHeight, marketRoutes, marketRouteStations, roadwayAt,
  routePaint } from './charminar-market-layout';
import type { Point3, SiteArt } from './site-model-kit';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { createPedestrians } from './site-pedestrians';
import { marketPropMesh } from './market-prop-mesh';
import type { MapPoint } from './transit-data';

const paving = {
  market: [routePaint.bazaar,'#c5ab87','#b79b7c','#c1a783','#be9b7a'],
  spine: [routePaint.kaman,'#b5a384','#b7aa8f','#bdaf91','#a9987f'],
  red: [routePaint.bazaarEdge,'#a7795c','#9c6b57','#af8666'],
  kerb: [routePaint.kerb,'#ae9578','#ae9d85','#bfa98a'],
};
const clothes=['#a65443','#658980','#596c81','#cead72','#a4768c','#ddd1b4'];
const joint='#928c7f';

function routeEdges() {
  return marketFootprintEdges([...survey.zones.slice(0,3).flat(),survey.farasha,...kamanInfill]);
}

export function createMarketPedestrians(art:SiteArt,center:MapPoint,coverage:SiteCoverage,signal?:AbortSignal) {
  const edges=routeEdges();
  const bazaar=marketRouteStations(marketRoutes[0],edges).filter(({center:[x]})=>x>91.6&&x<99.12);
  const gate=marketRouteStations(marketRoutes[1],edges).filter(({center:[,z]})=>z<477.5&&z>471.7);
  const activity=createPedestrians(art,center,coverage,[
    {path:bazaar.map(station=>at(station,.43*station.width[1])),count:6,speed:.116,offset:marketHeight},
    {path:gate.map(station=>at(station,-.37*station.width[0])),count:4,speed:.132,offset:kamanLaneHeight},
  ]);
  const parking=bazaar.filter(({width},i)=>i%4===1&&width[i%3===0?0:1]>.47);
  if(parking.length)void import('./painted-asset').then(module=>module.loadPaintedAsset('scooter')).then(({geometry,material})=>{
    if(signal?.aborted){geometry.dispose();material.map?.dispose();material.dispose();return;}
    applySiteCoverage(material,coverage,true);
    const scooters=new InstancedMesh(geometry,material,parking.length),pose=new Object3D();
    scooters.name='Painted Laad Bazaar scooters';
    for(const [i,station] of parking.entries()){
      const index=bazaar.indexOf(station)%3===0?0:1;
      const [x,z]=at(station,(index===0?-1:1)*station.width[index]*.84);
      pose.position.set(x-center[0],art.floor(x,z)+marketHeight,z-center[1]);
      pose.rotation.set(0,Math.atan2(station.normal[1],-station.normal[0])+(i%2?2.82:.46),.07);
      pose.updateMatrix();scooters.setMatrixAt(i,pose.matrix);
    }
    activity.group.add(scooters);
  }).catch(()=>{});
  return {...activity,maxSpan:24};
}

function pavingMesh(art:SiteArt) {
  const positions:number[]=[],colors:number[]=[];
  const palette=new Map<string,number[]>();
  const vertex=([x,z]:MapPoint,offset:number):Point3=>[x,art.floor(x,z)+offset,z];
  return {
    quad(a:MapPoint,b:MapPoint,c:MapPoint,d:MapPoint,offset:number,swatch:string){
      const tint=palette.get(swatch)??new Color(swatch).toArray();
      palette.set(swatch,tint);
      const [av,bv,cv,dv]=[a,b,c,d].map(p=>vertex(p,offset));
      const faceUp=(b[1]-a[1])*(c[0]-a[0])>(b[0]-a[0])*(c[1]-a[1]);
      if(faceUp)positions.push(...av,...bv,...cv,...av,...cv,...dv);
      else positions.push(...av,...dv,...cv,...av,...cv,...bv);
      for(let i=0;i<6;i++)colors.push(...tint);
    },
    finish(){
      const geometry=new BufferGeometry();
      geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
      geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
      geometry.computeVertexNormals();
      art.coloredGeometry(geometry,'ground');
    },
  };
}

function hawker(art:SiteArt,x:number,z:number,index:number,balloons=false){
  const g=art.floor(x,z)+.133;
  const paints=['#c93642','#f6bb47','#3da9ab','#c25f94','#457db2','#f48840'];
  person(art,[x-.17,z+.04],.134,index,1.7);
  if(balloons){
    for(let i=0;i<9;i++){
      const a=i*2.4,u=x-.17+.117*Math.sin(a),v=z+.04+.121*Math.cos(a),h=g+.42+i*.026;
      art.beam([x-.15,g+.123,z+.04],[u,h,v],.004,'#f6e3c3',.004);
      art.rock(u,v,.061,.079,h,paints[i%6],a);
    }
    return;
  }
  art.box(x,z,.193,.38,.091,g+.045,'#9a5836',.18);
  for(const d of [-.133,.133])for(const s of [-1,1])
    art.rock(x+.18*d+s*.094,z+d,.04,.043,g+.027,'#343335');
  for(let k=0;k<6;k++)for(let j=0;j<3;j++){
    const v=(k-2.5)*.061;
    art.cylinder(x+.18*v+(j-1)*.057,z+v,.026,.029,g+.136,paints[(j+k+index)%6],8);
    art.cylinder(x+.18*v+(j-1)*.057,z+v,.017,.003,g+.165,'#874825',8);
  }
  for(let j=0;j<8;j++){
    const v=(j-3.5)*.055;
    art.box(x+.18*v,z+v,.321,.055,.022,g+.326,j%2?'#feedce':paints[index%6],.18);
  }
  for(const d of [-.17,.17])art.cylinder(x+.18*d-.074,z+d,.008,.2,g+.134,'#453c39',5);
}

function person(art:SiteArt,[x,z]:MapPoint,offset:number,seed:number,angle:number) {
  const y=art.floor(x,z)+offset;
  const dx=Math.cos(angle)*.021,dz=-Math.sin(angle)*.021;
  art.box(x-dx,z-dz,.023,.028,.063,y,'#514b48',angle);
  art.box(x+dx,z+dz,.023,.028,.058,y,'#514b48',angle);
  art.box(x,z,.074,.043,.083,y+.053,clothes[seed%clothes.length],angle);
  art.rock(x,z,.027,.038,y+.141,seed%2?'#a57c61':'#846450');
}

function handcart(art:SiteArt,[x,z]:MapPoint,offset:number,seed:number,angle:number) {
  const y=art.floor(x,z)+offset,dx=Math.cos(angle),dz=-Math.sin(angle);
  art.box(x,z,.085,.17,.063,y+.023,'#67594a',angle);
  art.box(x,z,.108,.185,.021,y+.088,clothes[seed%clothes.length],angle);
  for(let i=-1;i<=1;i++)art.box(x-dz*i*.043,z+dx*i*.043,.066,.028,.015,y+.109,
    clothes[(seed+i+3)%clothes.length],angle);
  for(const side of [-1,1])art.rock(x+dx*.049*side,z+dz*.049*side,.028,.049,y,'#4e4b42');
}

function lamp(art:SiteArt,[x,z]:MapPoint,offset:number) {
  const y=art.floor(x,z)+offset;
  art.cylinder(x,z,.016,.39,y,'#5f635b',6,.012);
  art.box(x,z,.053,.049,.027,y+.377,'#f8d598',0,'lamp');
  art.box(x,z,.063,.059,.014,y+.404,'#5f635b');
  art.glow(x,z,y+.393,1.7,4.5);
}

function roadsideStall(art:SiteArt,[x,z]:MapPoint,offset:number,seed:number,angle:number) {
  const shadow='#51463e', cloth=seed%2?'#466a8c':'#bf9650';
  const y=art.floor(x,z)+offset;
  const point=(u:number,v:number,h:number):Point3=>[x+Math.cos(angle)*u+Math.sin(angle)*v,y+h,z-Math.sin(angle)*u+Math.cos(angle)*v];
  art.box(x,z,.171,.105,.017,y+.095,'#a58969',angle);
  for(const u of [-.076,.076])for(const v of [-.046,.046]){
    art.beam(point(u,v,0),point(u,v,.206),.008,shadow);
  }
  art.surface([point(-.103,-.062,.235),point(-.103,.070,.206),point(.103,.070,.207),point(.103,-.062,.228)],cloth);
  art.surface([point(-.103,.070,.206),point(-.103,.070,.183),point(.103,.070,.184),point(.103,.070,.207)],cloth);
  for(let i=-1;i<=1;i++){
    const [a,,b]=point(i*.047,0,0);
    art.box(a,b,.036,.063,.016,y+.111,clothes[(seed+i+clothes.length)%clothes.length],angle);
  }
}

function autoRickshaw(art:SiteArt,[x,z]:MapPoint,offset:number,angle:number,blue:boolean) {
  const y=art.floor(x,z)+offset;
  const body=blue?'#cec7b0':'#d1a040', hood=blue?'#425c77':'#434a48';
  const point=(u:number,v:number):MapPoint=>[x+Math.cos(angle)*u+Math.sin(angle)*v,z-Math.sin(angle)*u+Math.cos(angle)*v];
  art.box(x,z,.119,.233,.038,y+.025,body,angle);
  art.box(...point(0,.026),.123,.111,.093,y+.058,hood,angle);
  art.box(...point(0,.041),.129,.109,.022,y+.148,hood,angle);
  art.box(...point(0,-.070),.090,.063,.054,y+.072,'#6e8a8c',angle);
  art.box(...point(0,-.111),.078,.033,.034,y+.046,body,angle);
  for(const [u,v] of [[-.056,.068],[.056,.068],[0,-.103]]){
    art.rock(...point(u,v),.028,.042,y,'#353c3b',angle);
  }
}

function* layRoute(art:SiteArt,route:(typeof marketRoutes)[number],edges:ReturnType<typeof marketFootprintEdges>) {
  const stations=marketRouteStations(route,edges);
  const slabs=pavingMesh(art),offset=route.market?marketHeight:kamanLaneHeight;
  for(let i=1;i<stations.length;i++){
    const a=stations[i-1],b=stations[i];
    const road=!route.market&&roadwayAt((a.center[1]+b.center[1])/2);
    const center=route.market?paving.market:paving.spine;
    const tint=(i*7+Math.floor(i/3))%center.length;
    const len=Math.hypot(a.center[0]-b.center[0],a.center[1]-b.center[1]);
    for(const side of [-1,1] as const){
      const sideIndex=side===-1?0:1,wa=a.width[sideIndex],wb=b.width[sideIndex];
      const split=(i+side)%3===0?.32:.42,end=route.market?.72:road?.80:.66;
      const strip=(left:number,right:number,color:string,lift=0)=>slabs.quad(
        at(a,wa*(side===1?left:-right)),at(b,wb*(side===1?left:-right)),
        at(b,wb*(side===1?right:-left)),at(a,wa*(side===1?right:-left)),offset+lift,color,
      );
      if(road)strip(0,end,routePaint.roadway);
      else{
        strip(0,split,center[(tint+side+center.length)%center.length]);
        strip(split,end,center[(tint+side+1+center.length)%center.length]);
      }
      const edge=route.market?paving.red:paving.kerb;
      strip(end,1,edge[i%edge.length]);
      if(Math.min(wa,wb)>.24){
        strip(end-.038,end+.023,road?'#71695b':'#806854',.003);
        strip(end+.023,end+.065,road?'#c6b398':'#d4b897',.006);
      }
      if(len>.20){
        const interpolate=(lateral:number,t:number):MapPoint=>{
          const start=at(a,side*wa*lateral),end=at(b,side*wb*lateral);
          return [start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t];
        };
        const jointAt=(t:number,lateralA:number,lateralB:number,swatch:string)=>{
          const end=t+.013/len;
          slabs.quad(interpolate(lateralA,t),interpolate(lateralA,end),
            interpolate(lateralB,end),interpolate(lateralB,t),offset+.003,swatch);
        };
        const stagger=.25+(i%3)*.075+side*.060;
        if(!road){
          jointAt(stagger,.01,.55,'#a1856c');
          jointAt(stagger+.24,.55,end,'#a18a72');
          jointAt(.94,.01,.96,joint);
        }else if(i%4===2+side&&len>.36){
          slabs.quad(interpolate(.22,.18),interpolate(.28,.69),interpolate(.61,.76),
            interpolate(.55,.08),offset+.002,i%3===0?'#8e8474':'#7b7366');
        }
        jointAt(stagger+.24,end+.061,.98,'#896f5c');
        if(i%3===side+1&&Math.min(wa,wb)>.39){
          const edgeStart=end+.076, edgeEnd=Math.min(end+.18,.98);
          slabs.quad(interpolate(edgeStart,.14),interpolate(edgeStart,.28),
            interpolate(edgeEnd,.28),interpolate(edgeEnd,.14),offset+.008,'#6f665a');
        }
      }
      if(i<stations.length-2&&b.distance>1.42&&Math.abs(b.center[1]-473.45)>1.20&&wb>.38){
        const angle=Math.atan2(-b.normal[1],b.normal[0]);
        if(i%5===2+side)person(art,at(b,side*wb*.79),offset,i,angle);
        if(!road&&i%12===6+side&&wa>.47){
          const [x,z]=at(a,side*wa*.84);
          if(route.market&&wa>.66&&side===1)art.coloredGeometry(marketPropMesh('stall').rotateY(angle).translate(x,art.floor(x,z)+offset,z));
          else handcart(art,[x,z],offset,i,angle);
        }
        if(road&&i%7===3+side&&wa>.74){
          const [x,z]=at(a,side*wa*.88);
          if(i%2===0)art.coloredGeometry(marketPropMesh('stall').rotateY(angle).translate(x,art.floor(x,z)+offset,z));
          else roadsideStall(art,[x,z],offset,i,angle);
        }
        if(road&&i%13===5+side&&wb>.80)autoRickshaw(art,at(b,side*wb*.67),offset,angle,i%2===0);
        if(!route.market&&i%10===5+side&&wb>.57)lamp(art,at(b,side*wb*.95),offset);
      }
    }
    if(i%14===0)yield;
  }
  slabs.finish();
}

export function* buildCharminarMarketGround(art:SiteArt) {
  for(const apron of pedestrianAprons)art.grade(apron,.13,routePaint.plaza);
  for(const off of [-.06,.06]){
    art.path([[101.04+off,485.75],[100.17+off,490.75],[98.07+off,500.25]],.065,.139,'#b67a56');
    art.path([[103.97+off,485.8],[102.13+off,490.88],[100.48+off,500]],.065,.139,'#b67a56');
  }
  for(let i=0;i<9;i++){
    if(i===4)continue;
    const x=98.14+i*.283;
    art.cylinder(x,500.12+(x-99)*.16,.029,.152,art.floor(x,500.12)+.131,'#5b5a51',8);
  }
  for(const [i,[x,z]] of [[103.54,486.17],[103.18,487.02],[102.99,487.54],
    [102.51,488.84],[102.27,489.46],[101.07,488.29],[101.73,491.48],
    [101.45,492.27],[100.52,497.27],[100.46,498.16],[106.34,483.91]].entries()){
    hawker(art,x,z,i,i===3||i===5||i===9);
    if(i%3===2)yield;
  }
  art.grade(circle,plazaHeight,routePaint.plaza);
  for(const scale of [.64,.77,.90,.957]){
    const rim=circle.map(([x,z]):MapPoint=>[102.42+(x-102.42)*scale,483.03+(z-483.03)*scale]);
    art.path(rim,scale>.9?.041:.018,plazaHeight+.008,scale>.91?'#977951':scale>.85?'#d5b990':'#a58c6e');
  }
  for(const p of [[100.05,481.27],[101.32,480.24],[104.08,480.48],[104.91,481.24],
    [100.10,484.29],[101.45,485.44],[103.65,485.49],[104.90,484.37]] as MapPoint[]){
    const y=art.floor(...p)+plazaHeight;
    art.cylinder(...p,.041,.091,y,'#6d6b5c',6,.029);
    art.cylinder(...p,.030,.016,y+.091,'#a59a81',6,.029);
  }
  lamp(art,[100.61,484.98],plazaHeight);
  lamp(art,[105.12,484.51],plazaHeight);
  person(art,[100.19,483.48],plazaHeight,2,1.3);
  person(art,[101.49,484.91],plazaHeight,1,.3);
  person(art,[104.35,482.01],plazaHeight,0,-1.4);
  person(art,[104.68,482.16],plazaHeight,4,1.4);
  const [fx,fz]=gulzarLanding;
  const kerb=Array.from({length:13},(_,i):MapPoint=>{
    const theta=.30+(Math.PI-.60)*i/12;
    return [fx+Math.cos(theta)*1.32,fz+Math.sin(theta)*1.19];
  });
  art.path(kerb,.054,.153,'#c2ad91');
  yield;
  const edges=routeEdges();
  for(const route of marketRoutes)yield* layRoute(art,route,edges);
}
