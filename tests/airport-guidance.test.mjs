import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {loadSource as load} from './load-source.mjs';
import {readFileSync} from 'node:fs';
import {rgiaApronIslands,rgiaApronLinks} from '../src/rgia-layout.ts';
import {airfield,begumpetTaxiwaySigns} from '../src/begumpet-layout.ts';
import {taxiCentreline} from '../src/taxi-centreline.ts';
import {planAirportTaxi,roundedGroundPath,standGuidance} from '../src/airport-taxi.ts';
import {distanceToAirportSegment,rgiaTaxiwaySigns,signWidth,surveyedRgiaAirport} from '../src/rgia-airfield.ts';
import {flightPose,flightPoseBetween,pavedLink,flightTrackArea,observeFlight} from '../src/flight-motion.ts';
import {unproject} from '../src/geo.mjs';

const field=surveyedRgiaAirport(JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url))).airport);
test('Hakimpet keeps the runway and stands clear and lights the same strip at night',async()=>{
  const {hakimpetRunway,hakimpetCenter,hakimpetStands,hakimpetClearance}=await load('hakimpet-airfield');
  const {secondaryRunwayLights,setRunwayLights}=await load('airport-pavement');
  const {roads}=JSON.parse(readFileSync(new URL('../public/data/region.json',import.meta.url)));
  const strip=roads.find(r=>r.k==='runway'&&r.p[0][1]<-1500);
  assert.deepEqual(strip.p.slice().reverse(),hakimpetRunway);
  const overlaps=hakimpetClearance(roads);
  const footprint=([x,z],depth)=>[[x-.2,z-depth],[x+.2,z-depth],[x+.2,z+depth],[x-.2,z+depth]];
  assert.ok(overlaps(footprint(hakimpetCenter,12)));
  for(const stand of hakimpetStands)assert.ok(overlaps(footprint(stand,.25)));
  assert.ok(!overlaps(footprint([480,-1580],.5)));
  const lights=secondaryRunwayLights(hakimpetRunway,()=>1);
  const points=lights.geometry.getAttribute('position');
  for(const end of hakimpetRunway){
    assert.ok(Array.from({length:points.count},(_,i)=>[points.getX(i),points.getZ(i)])
      .some(([x,z])=>Math.hypot(x-end[0],z-end[1])<.5));
  }
  setRunwayLights(lights,'night',172);
  assert.ok(lights.visible&&lights.material.uniforms.brightness.value===1);
  for(const ratio of [1,.76,1.5]){
    lights.onBeforeRender({getPixelRatio:()=>ratio});
    assert.equal(lights.material.uniforms.pixelRatio.value,ratio);
    assert.equal(lights.material.uniforms.brightness.value,1);
  }
  let requests=0;
  const next=()=>requests++;
  setRunwayLights(lights,'night',172,next);
  assert.equal(lights.material.uniforms.brightness.value,0);
  lights.userData.firstLight-=300;
  setRunwayLights(lights,'night',172,next);
  assert.equal(lights.material.uniforms.brightness.value,1);
  assert.equal(requests,1);
  setRunwayLights(lights,'night',650);
  assert.equal(lights.visible,false);
  lights.geometry.dispose();
  lights.material.dispose();
});

test('RGIA builds guidance only at visible zoom and reuses it on return',async t=>{
  const {createRgiaPavement}=await load('airport-pavement');
  const {group,update}=createRgiaPavement(field,{bounds:[-2640,-2520,2640,2520],surfaceSegments:512,sampleSurface:()=>0});
  assert.equal(group.children.length,3,'continuous apron and taxiways, runway and shared concrete rows');
  const lights=()=>group.getObjectByName('runway and taxiway lights');
  assert.equal(update('day',2500),false);
  assert.equal(lights(),undefined);
  globalThis.document={createElement:()=>createCanvas(1,1)};
  t.after(()=>{delete globalThis.document;});
  assert.equal(update('night',510),true);
  const edges=lights(),lines=group.getObjectByName('runway and apron markings');
  const signs=group.getObjectByName('Illuminated holding boards and PAPI housings');
  assert.ok(edges.visible&&!lines.visible&&!signs.visible);
  update('day',150);
  assert.ok(lines.visible&&signs.visible&&edges.visible);
  assert.equal(lines.children.length,2);
  // The five blind spurs end with a transverse stop, including the
  // cargo lane and the isolated stand south of the maintenance apron.
  const paint=lines.children[1].geometry.getAttribute('position');
  for(const [x,z] of [[-484.3,1922.6],[-155.49,1923.55],[-131.04,1891.56],[-167.8,1888.35],[-416.16,1872.42]]){
    let left=false,right=false;
    for(let i=0;i<paint.count;i++){
      const dx=paint.getX(i)-x,dz=paint.getZ(i)-z;
      if(Math.hypot(dx,dz)>.64)continue;
      const across=x===-484.3||x===-131.04||x===-416.16?dz:dx;
      left||=across<-.39;
      right||=across>.39;
    }
    assert.ok(left&&right,'stop bar at '+[x,z]);
  }
  // Every designation has two distinct rows of paint and a clear gap
  // before the first centre dash, in both landing directions.
  const white=lines.children[0].geometry.getAttribute('position');
  for(const {p} of field.runways)for(const [a,b] of [p,[p[1],p[0]]]){
    const [x,z]=a,theta=Math.atan2(b[1]-z,b[0]-x),c=Math.cos(theta),s=Math.sin(theta);
    let suffix=false,digits=false,dash=false;
    for(let i=0;i<white.count;i++){
      const dx=white.getX(i)-x,dz=white.getZ(i)-z;
      const along=dx*c+dz*s,across=dz*c-dx*s;
      if(Math.abs(across)>1.2||along<3.4||along>13)continue;
      assert.ok(along<8.8||along>9.2,'centreline touches the digits');
      if(along<6)suffix=true;
      else if(along<9)digits=true;
      else dash=true;
    }
    assert.ok(suffix&&digits&&dash);
    for(let i=0;i<paint.count;i++){
      if(paint.getY(i)<.14)continue;
      const dx=paint.getX(i)-x,dz=paint.getZ(i)-z;
      const along=dx*c+dz*s,across=dz*c-dx*s;
      assert.ok(along<3.55||along>8.62||Math.abs(across)>1.06,'yellow line crosses runway name');
    }
  }
  update('day',2500);
  assert.ok(!lines.visible&&!signs.visible&&!edges.visible);
  assert.equal(update('night',100),false);
  assert.equal(lights(),edges);
  assert.ok(lines.visible&&signs.visible&&edges.visible);
});

const segments=paths=>paths.flatMap(([width,points])=>{
  const p=taxiCentreline(points);
  return p.slice(1).map((b,i)=>[p[i],b,width]);
});
const primary=segments(field.taxiways.map(p=>[1.9,p]));
const clearance=(p,lanes)=>Math.min(...lanes.map(([a,b,w])=>distanceToAirportSegment(p,a,b)-w/2));

for(const [name,lanes,signs,runways] of [
  ['RGIA',primary,rgiaTaxiwaySigns,field.runways],
  ['Begumpet',segments(airfield.taxiways),begumpetTaxiwaySigns,[{p:airfield.runway,width:4.5}]],
]){
  test(name+' illuminated boards stand off the pavement with bars on the corresponding taxiway',()=>{
    for(const [ref,x,z,yaw,k,runway] of signs){
      for(const t of [-.5,0,.5]){
        const r=signWidth(ref,runway)*t,p=[x+r*Math.cos(yaw),z-r*Math.sin(yaw)];
        assert.ok(clearance(p,lanes)>.10,ref+' shoulder');
        for(const {p:[a,b],width} of runways)assert.ok(distanceToAirportSegment(p,a,b)>width/2+1,ref+' runway');
      }
      const centre=[x-k*Math.cos(yaw),z+k*Math.sin(yaw)];
      assert.ok(clearance(centre,lanes)<-.6,ref+' holding point');
    }
  });
}

test('apron islands leave a full paved lane and never connect reports through grass',()=>{
  for(const {kerb} of rgiaApronIslands){
    for(const p of kerb)assert.ok(clearance(p,primary)>.1,'kerb encroaches on the taxi lane');
  }
  const area=flightTrackArea({...field,aprons:[...field.aprons,...rgiaApronLinks],
    islands:rgiaApronIslands.map(i=>i.kerb)});
  assert.ok(pavedLink(area,-304,1907,-300,1907));
  const report=(x,observedAt)=>{
    const [lon,lat]=unproject(x,1903.6);
    return observeFlight({id:'test',lon,lat,heading:90,ground:true,speedKnots:12,observedAt},undefined,[area],0);
  };
  assert.equal(flightPoseBetween(report(-306.24,0),report(-297.99,14000),7000),undefined);
});

test('arrivals leave either runway at the surveyed turnoff and join the painted gate lead',()=>{
  const gate={stand:[-382.232585,1899.796284],outward:[.007508,.999972]};
  const paint=standGuidance(field.aprons,field.taxiways)(gate);
  assert.equal(paint.length,2);
  const bars=segments(paint.map(p=>[.034,p]));
  for(const {p:[a,b]} of field.runways)for(const [start,end] of [[a,b],[b,a]]){
    const d=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const route=planAirportTaxi(field,gate,start,[(end[0]-start[0])/d,(end[1]-start[1])/d]);
    assert.ok(route);
    const line=roundedGroundPath(route.path.slice(1),2.4);
    for(const {x,y} of line.getSpacedPoints(150)){
      assert.ok(Math.min(clearance([x,y],primary)+.95,clearance([x,y],bars)+.017)<.14,'paint at '+[x,y]);
    }
  }
});

test('live taxi updates follow the curve between fixes and park without snapping to the through line',()=>{
  const path=[[0,0],[10,0],[10,10]],curve=taxiCentreline(path);
  const area=flightTrackArea({runways:[],taxiways:[path],aprons:[]});
  const report=(x,z,heading,observedAt,speedKnots=18)=>{
    const [lon,lat]=unproject(x,z);
    return observeFlight({lon,lat,heading,speedKnots,ground:true,observedAt},undefined,[area],0);
  };
  const a=report(6,.25,90,1000),b=report(10.3,4,180,9000);
  const midpoint=flightPoseBetween(a,b,5000);
  assert.ok(midpoint.x>9&&midpoint.z<1);
  for(const pose of [midpoint,flightPose(a,5000),flightPose(b,9000)]){
    assert.ok(curve.slice(1).some((p,i)=>distanceToAirportSegment([pose.x,pose.z],curve[i],p)<.001));
  }
  assert.ok(Math.abs(flightPose(report(6,.25,90,1000,0),2000).z-.25)<.001);
});

test('departures brake at the hold and turn smoothly onto a confirmed runway at both airports',()=>{
  const bpm={runways:[{p:airfield.runway,width:4.5}],taxiways:airfield.taxiways.map(([,p])=>p),aprons:airfield.aprons};
  for(const [airport,signs,id,entry,lineup] of [
    [field,rgiaTaxiwaySigns,'A10',[-558.26,1952.66,171],[-544.56,1963.82,89]],
    [bpm,begumpetTaxiwaySigns,'B',[35.416,-525.60,359],[40.88,-536.21,89]],
  ]){
    const area=flightTrackArea({...airport,signs});
    function report([x,z,heading],observedAt){
      const [lon,lat]=unproject(x,z);
      return observeFlight({id,lon,lat,heading,speedKnots:16,ground:true,observedAt},undefined,[area],0);
    }
    const a=report(entry,0),b=report(lineup,24000);
    const [,x,z,yaw,k]=signs.find(([ref])=>ref===id);
    const stop=flightPose(a,15000);
    assert.ok(stop.held&&stop.speedKnots===0);
    assert.ok(Math.hypot(stop.x-x+k*Math.cos(yaw),stop.z-z-k*Math.sin(yaw))<.25);
    assert.ok(b.onStrip);
    function replay(from,to){
      let last=flightPose(from,from.report.observedAt);
      for(let t=from.report.observedAt+50;t<=to.report.observedAt;t+=50){
        const p=t===to.report.observedAt?flightPose(to,t):flightPoseBetween(from,to,t);
        assert.ok(p.dx*last.dx+p.dz*last.dz>Math.cos(Math.PI/180),id+' heading at '+t);
        assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.1,id+' jump at '+t);
        last=p;
      }
    }
    replay(a,b);
    // The previous fix was on the parallel, exactly at the start of B.
    if(id==='B')replay(report([32.796,-516.488,90],-16000),a);
  }
});

test('aircraft shadows track heading, sun, clearance, night contact and visibility',async()=>{
  const T=await import('three');
  const {AircraftShadows}=await load('aircraft-shadows');
  const sun={offset:{value:new T.Vector2(-1,0)},strength:{value:.3}};
  const batch=new AircraftShadows(sun,()=>4);
  const group=new T.Group(),plane=new T.Mesh(new T.BoxGeometry(4,.5,6),new T.MeshBasicMaterial());
  plane.geometry.computeBoundingBox();
  plane.geometry.userData.airframe={span:2,half:3,radius:.3};
  plane.rotation.y=Math.PI/2;
  plane.position.set(7,4.30,9);
  group.add(plane);
  const draw=(span=52)=>{
    batch.begin(span);
    batch.fleet(group);
    batch.finish();
    return batch.mesh.geometry.instanceCount;
  };
  assert.equal(draw(),1);
  const {anchor,axes,profile}=batch.mesh.geometry.attributes;
  assert.ok(anchor.getX(0)<7&&anchor.getY(0)>4&&anchor.getZ(0)===9);
  assert.ok(axes.getX(0)>.99&&Math.abs(axes.getY(0))<.001);
  assert.equal(axes.getZ(0),2);
  assert.equal(axes.getW(0),3);
  const ground=anchor.getW(0),soft=profile.getY(0);
  plane.position.y+=6;
  assert.equal(draw(),1);
  assert.ok(anchor.getW(0)<ground&&profile.getY(0)>soft);
  plane.position.y+=15;
  assert.equal(draw(),0);
  sun.strength.value=0;
  plane.position.y=4.30;
  assert.equal(draw(),1);
  assert.ok(anchor.getX(0)===7&&anchor.getW(0)<ground);
  assert.equal(draw(600),0);
  plane.visible=false;
  assert.equal(draw(),0);
  assert.equal(batch.mesh.visible,false);
  plane.material.dispose();plane.geometry.dispose();
  batch.mesh.geometry.dispose();batch.mesh.material.dispose();
});
