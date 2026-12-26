import {loadSource as load} from './load-source.mjs';
import {aircraftGroundRadius,standDimensions} from '../src/observed-aircraft.ts';
import {contactPiers,rgiaContactStands,rgiaTerminalParking,airsideBusRoute,rgiaBusRamps,rgiaDisplayStands,rgiaRemoteGates} from '../src/rgia-layout.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unproject} from '../src/geo.mjs';
import {arrivalPitch,sampleArrival,taxiSchedule} from '../src/airport-arrival-motion.ts';
import {flightTrackArea,observeFlight,runwayFinal,runwayPose} from '../src/flight-motion.ts';
import {roundedGroundPath,planAirportTaxi,planApronShuttles,standGuidance} from '../src/airport-taxi.ts';
import {distanceToAirportSegment,surveyedRgiaAirport,keepRgiaRoad} from '../src/rgia-airfield.ts';

const field=surveyedRgiaAirport(JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url))).airport);
const area=flightTrackArea(field);
const stand={stand:[-382.232585,1899.796284],outward:[.007508,.999972]};
function inbound(axis,sign,distance=312,override={}){
  const {origin:[x,z],length,dx,dz}=axis;
  const a=sign>0?-distance:length+distance;
  const [lon,lat]=unproject(x+a*dx,z+a*dz);
  return observeFlight({id:'arrival',lon,lat,heading:Math.atan2(dx*sign,-dz*sign)*180/Math.PI,
    ground:false,observedAt:1000,altitudeMeters:718,speedKnots:138,verticalRateFpm:-710,
    ...override},undefined,[area],540);
}

test('Both RGIA runways finish short finals in either direction without a free gate',()=>{
  assert.ok(arrivalPitch(-2)>0&&arrivalPitch(0)>arrivalPitch(-2));
  assert.equal(arrivalPitch(3),0);
  for(const axis of area.runways)for(const sign of [1,-1]){
    const track=inbound(axis,sign),plan=runwayFinal(track,area);
    assert.ok(plan&&plan.approach>40);
    const taxi=planAirportTaxi(field,stand,track.position,[plan.dx,plan.dz]);
    assert.ok(taxi&&Math.hypot(taxi.touchdown[0]-plan.x,taxi.touchdown[1]-plan.z)<.001);
    const sample=t=>runwayPose(plan,1000+t*1000);
    assert.ok(sample(25).agl>0&&sample(25).agl<track.height);
    assert.equal(sample(plan.approach+.01).phase,'Landing roll');
    assert.ok(sample(plan.approach+4).speedKnots<track.speed);
    const end=sample(160);
    assert.equal(end.agl,0);
    assert.equal(end.speedKnots,0);
    assert.ok(end.ground&&end.held&&end.estimated);
    assert.ok(Math.hypot(end.x-axis.origin[0],end.z-axis.origin[1])<axis.length);
    assert.deepEqual(end,sample(180));
  }
});

test('Do not infer RGIA landings from go-arounds, crossing flights or another destination',()=>{
  for(const report of [{verticalRateFpm:950},{heading:34},{altitudeMeters:1240},{route:{destination:{code:'BPM'}}}]){
    assert.equal(runwayFinal(inbound(area.runways[0],1,252,report),area),undefined);
  }
});

test('Shuttles use a continuous one-way loop clear of the wings, or skip a blocked stand',()=>{
  const [loop]=planApronShuttles(field,stand);
  assert.ok(loop.getPoint(0).distanceTo(loop.getPoint(1))<1e-6);
  assert.ok(loop.getTangent(0).dot(loop.getTangent(1))>.999);
  for(const p of loop.getSpacedPoints(180))assert.ok(Math.hypot(p.x-stand.stand[0],p.y-stand.stand[1])>3);
  assert.deepEqual(planApronShuttles(field,stand,()=>false),[]);
});

test('A late apron can resume a stopped arrival and use a remote stand if the gate is busy',async()=>{
  const {RgiaApronActivity}=await load('airport-activity');
  const model={geometry:{userData:{airframe:{code:'A21N',half:2.43,span:1.95,radius:.22,center:0}}}};
  const gate={...stand,bridge:[-382.67,1894.69],height:.88};
  for(const busy of [false,true])for(const axis of area.runways)for(const sign of [1,-1]){
    const track=inbound(axis,sign,195,{callsign:'IGO6683',aircraftType:'A21N'});
    const final=runwayFinal(track,area);
    const now=track.report.observedAt+(final.approach+final.roll+2)*1000;
    const stop=runwayPose(final,now);
    assert.ok(stop.held);
    const apron=new RgiaApronActivity(field,[gate],()=>0,busy?[{p:gate.stand,radius:3}]:[]);
    const sample=seconds=>apron.estimate(track,stop,now+seconds*1000,false,true,final,model);
    let pose=sample(0);
    assert.ok(pose&&pose.x===stop.x&&pose.z===stop.z&&pose.speedKnots===0);
    let taxi=false;
    for(let i=1;i<460&&pose.phase!=='Parked';i++){
      const next=sample(i);
      assert.ok(next&&Math.hypot(next.x-pose.x,next.z-pose.z)<1.4);
      taxi||=next.phase==='Taxiing';
      pose=next;
    }
    assert.ok(taxi&&pose.phase==='Parked');
    assert.ok((busy?rgiaRemoteGates:[gate]).some(g=>Math.hypot(g.stand[0]-pose.x,g.stand[1]-pose.z)<.001));
    assert.equal(!!apron.group.getObjectByName('Remote stand stairs and transfer')?.visible,busy);
    apron.cancel(track.report.id);
    assert.equal(apron.inProgress,false);
  }
});

test('All overflow bays have a marked entrance, a shuttle circuit and access from both runway directions',()=>{
  const guide=standGuidance(field.aprons,field.taxiways);
  assert.equal(rgiaRemoteGates.length,6);
  for(const gate of rgiaRemoteGates){
    assert.ok(guide(gate).length);
    const [bus]=planApronShuttles(field,gate);
    assert.ok(bus&&bus.getPoint(0).distanceTo(bus.getPoint(1))<1e-6);
    for(const axis of area.runways)for(const sign of [1,-1]){
      const track=inbound(axis,sign),final=runwayFinal(track,area);
      const taxi=planAirportTaxi(field,gate,track.position,[final.dx,final.dz]);
      assert.deepEqual(taxi.path.at(-1),gate.stand);
    }
  }
});

test('RGIA bus lanes share a continuous loop under the taxiways and clear the parked aircraft',()=>{
  const route=roundedGroundPath(airsideBusRoute(),1.52);
  assert.ok(route.getPoint(0).distanceTo(route.getPoint(1))<1e-6);
  const samples=route.getSpacedPoints(1400);
  for(const {x,z} of rgiaBusRamps){
    const lanes=samples.filter(p=>Math.abs(p.x-x)<.12);
    for(const side of [-1,1])assert.ok(lanes.some(p=>Math.abs(p.y-z-side*.34)<.01));
  }
  for(const p of samples){
    if(p.x>rgiaBusRamps[0].x&&p.x<rgiaBusRamps[1].x)continue;
    for(const s of rgiaDisplayStands){
      const {half,wing}=standDimensions(s.aircraft?.[0]??(s.label==='87'?'B77W':'A21N'));
      assert.ok(Math.hypot(p.x-s.p[0],p.y-s.p[1])>Math.max(half,wing)+.56,s.label);
    }
  }
  const buried={k:'service',p:[[-284.34,1884.78],[-299.09,1887.73],[-310.31,1889.56]]};
  assert.equal(keepRgiaRoad(buried),false,'no duplicate surface road across infield');
});

test('Every RGIA contact bridge meets a wall and its painted stand connects from all four approaches',()=>{
  const piers=contactPiers(field.terminals),guide=standGuidance(field.aprons,field.taxiways);
  assert.equal(piers.length,rgiaContactStands.length);
  for(const gate of piers){
    const {stand,wall,type}=gate;
    assert.ok(field.terminals.some(ring=>ring.slice(1).some((b,i)=>
      distanceToAirportSegment(wall,ring[i],b)<.001)),'wall anchor '+stand);
    assert.ok(gate.depth>standDimensions(type??'B77W').half+1.6,'nose clearance '+stand);
    assert.ok(guide(gate).length,'painted connection '+stand);
    for(const other of piers)if(other!==gate){
      const {half,wing}=standDimensions(other.type??'A320');
      assert.ok(distanceToAirportSegment(other.stand,wall,stand)>Math.max(half,wing)+.3,'bridge clearance '+stand);
    }
    for(const {p} of field.runways)for(const sign of [1,-1]){
      const route=planAirportTaxi(field,gate,p[sign>0?0:1],[sign,0]);
      assert.deepEqual(route?.path.at(-1),stand,'taxi route '+stand);
    }
  }
});

test('RGIA exits and apron bends change heading continuously into every available stand',()=>{
  const gates=[...contactPiers(field.terminals).filter(g=>!g.type),...rgiaRemoteGates];
  for(const gate of gates)for(const axis of area.runways)for(const sign of [1,-1]){
    const heading=[axis.dx*sign,axis.dz*sign],track=inbound(axis,sign);
    const {path}=planAirportTaxi(field,gate,track.position,heading);
    const rollEnd=path[0].map((v,i)=>v-heading[i]*2.6);
    const schedule=taxiSchedule(roundedGroundPath([rollEnd,...path],2.4));
    const motion={...schedule,time:0,finalDuration:0,rollDuration:0,taxiDelay:0};
    let [dx,dz]=heading;
    for(let ms=0;ms<schedule.taxiDuration*1000;ms+=100){
      const p=sampleArrival(motion,ms);
      assert.ok(dx*p.dx+dz*p.dz>Math.cos(.05),'abrupt turn at '+[p.x,p.z]);
      dx=p.dx;dz=p.dz;
    }
    const parked=sampleArrival(motion,Math.ceil(schedule.taxiDuration*1000)+1);
    assert.ok(parked.pace===0&&Math.hypot(parked.x-gate.stand[0],parked.z-gate.stand[1])<.001);
  }
});

test('terminal taxi curves clear parked aircraft and concourse walls for A321 arrivals',()=>{
  const radius=aircraftGroundRadius('A321'),piers=contactPiers(field.terminals);
  for(const gate of piers.filter(g=>!g.type)){
    for(const {p} of field.runways)for(const sign of [1,-1]){
      const {path}=planAirportTaxi(field,gate,p[sign>0?0:1],[sign,0]);
      const curve=roundedGroundPath(path,2.4);
      for(const {x,y} of curve.getSpacedPoints(Math.ceil(curve.getLength()/.4))){
        if(y>1917||x< -456||x> -302)continue;
        for(const other of rgiaTerminalParking)
          assert.ok(Math.hypot(x-other.p[0],y-other.p[1])>radius+aircraftGroundRadius(other.type)+.3,
            'parked aircraft '+other.p+' near route to '+gate.stand);
        for(const ring of field.terminals)for(let i=1;i<ring.length;i++)
          assert.ok(distanceToAirportSegment([x,y],ring[i-1],ring[i])>radius+.3,'terminal clearance');
      }
    }
  }
});
