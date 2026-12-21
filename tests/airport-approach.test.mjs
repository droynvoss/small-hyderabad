import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unproject} from '../src/geo.mjs';
import {flightTrackArea,observeFlight,runwayFinal,runwayPose} from '../src/flight-motion.ts';
import {planAirportTaxi,planApronShuttles} from '../src/airport-taxi.ts';
import {surveyedRgiaAirport} from '../src/rgia-airfield.ts';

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
