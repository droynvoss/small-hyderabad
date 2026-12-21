import test from 'node:test';
import assert from 'node:assert/strict';
import { unproject } from '../src/geo.mjs';
import field from '../src/begumpet-airfield.json' with {type:'json'};
import { flightTrackArea, observeFlight, flightPose, flightPoseBetween } from '../src/flight-motion.ts';
import { begumpetArrival, begumpetPose } from '../src/begumpet-motion.ts';

const areas=[flightTrackArea({runways:[{p:field.runway,width:4.5}],
  taxiways:field.taxiways.map(([,p])=>p),aprons:field.aprons})];
const [[x,z],[endX,endZ]]=field.thresholds;
const slope=(endZ-z)/(endX-x);
function fix(direction,advance,options={}){
  const easting=(direction>0?x:endX)+advance*direction;
  const [lon,lat]=unproject(easting,z+(easting-x)*slope);
  return {id:'test',lon,lat,ground:false,callsign:null,observedAt:1000,aircraftType:'C172',
    heading:direction>0?89:269,speedKnots:54,altitudeMeters:556,verticalRateFpm:-170,...options};
}

for(const direction of [1,-1]){
  const runway=direction>0?'09':'27';
  for(const [type,speed] of [['C172',54],['E35L',151]]){
    test(`Begumpet ${runway} ${type} closes a short gap through flare, roll and surveyed turnoff`,()=>{
      const report=fix(direction,-26,{aircraftType:type,speedKnots:speed,verticalRateFpm:speed>100?-625:-170});
      const track=observeFlight(report,undefined,areas,530);
      assert.equal(track.phase,'Final approach');
      const plan=begumpetArrival(track);
      assert.ok(plan);
      const sample=s=>begumpetPose(plan,report.observedAt+s*1000);
      let prior=sample(0);
      for(let i=1;i<=550;i++){
        const pose=sample(i/10);
        assert.ok(pose.estimated&&pose.agl<=prior.agl&&pose.agl>=0);
        assert.ok(Math.hypot(pose.x-prior.x,pose.z-prior.z)<speed*.0052);
        if(pose.phase==='Landing roll'){
          assert.ok(Math.abs(pose.z-z-(pose.x-x)*slope)<.01);
          assert.ok(pose.ground&&pose.agl===0&&pose.speedKnots<=prior.speedKnots+.01);
        }
        prior=pose;
      }
      assert.equal(sample(plan.approach+.1).phase,'Landing roll');
      assert.equal(sample(55).phase,'Taxiing');
      const taxi=sample(55);
      assert.ok(taxi.z-z-(taxi.x-x)*slope>2.25,'turned south beyond the runway edge');
      assert.deepEqual(sample(55),sample(100));
    });
  }

  test(`Begumpet ${runway} requires airborne evidence before rotation and cancels a landing on climb`,()=>{
    const start=fix(direction,24,{ground:true,altitudeMeters:null,verticalRateFpm:null,speedKnots:44});
    const rolling=observeFlight(start,undefined,areas,530);
    assert.equal(begumpetArrival(rolling),undefined);
    assert.ok(flightPose(rolling,20_000).ground);
    const next=fix(direction,46,{observedAt:9000,verticalRateFpm:390,altitudeMeters:540,speedKnots:51});
    for(const prior of [undefined,start]){
      const departure=observeFlight(next,prior,areas,530);
      assert.equal(departure.phase,'Taking off');
      assert.equal(begumpetArrival(departure),undefined);
      const halfway=flightPoseBetween(rolling,departure,5000);
      assert.ok(halfway.agl>0&&halfway.agl<10&&halfway.pitch>0);
    }
  });
}

test('circuits, crossing aircraft and flights to RGIA cannot trigger Begumpet landing estimates',()=>{
  for(const changes of [{heading:120},{altitudeMeters:900},{verticalRateFpm:0},
    {route:{destination:{code:'HYD'}}},{altitudeMeters:null},{lon:78.4,lat:17.21}]){
    const track=observeFlight(fix(1,-23,changes),undefined,areas,530);
    assert.equal(begumpetArrival(track),undefined);
  }
});

test('reported circuit turns wrap at north and stop extrapolating without new fixes',()=>{
  const start=fix(1,-90,{heading:349,altitudeMeters:980,speedKnots:95,verticalRateFpm:0});
  const next={...start,heading:11,observedAt:11000};
  const track=observeFlight(next,start,areas,530);
  assert.ok(track.turnRate>0);
  const ahead=s=>flightPose(track,next.observedAt+s*1000);
  assert.ok(ahead(5).dx>ahead(0).dx);
  assert.equal(ahead(8).dx,ahead(16).dx);
  assert.equal(ahead(80).x,ahead(90).x);
  assert.equal(observeFlight({...next,heading:null},start,areas,530).turnRate,0);
  assert.equal(observeFlight({...next,altitudeMeters:550},start,areas,530).turnRate,0);
});

test('helicopters keep their reported low speeds and never follow fixed-wing landing rolls',()=>{
  for(const identity of [{aircraftType:'H160'},{aircraftType:null,category:'A7'}]){
    const approach=observeFlight(fix(1,-26,identity),undefined,areas,530);
    assert.equal(approach.phase,'Descending');
    assert.equal(begumpetArrival(approach),undefined);
    const slow=observeFlight(fix(1,20,{...identity,speedKnots:9}),undefined,areas,530);
    assert.equal(slow.speed,9);
    const ground=observeFlight(fix(1,25,{...identity,ground:true,observedAt:4000}),approach.report,areas,530);
    assert.equal(begumpetArrival(ground),undefined);
  }
});

test('Begumpet finishes a descending approach even when reception stops more than a minute before touchdown',()=>{
  for(const direction of [1,-1]){
    const report=fix(direction,-180,{altitudeMeters:640});
    const plan=begumpetArrival(observeFlight(report,undefined,areas,530));
    assert.ok(plan&&plan.approach>60);
    const sample=s=>begumpetPose(plan,report.observedAt+s*1000);
    assert.ok(sample(60).moving&&sample(60).agl>0);
    assert.equal(sample(plan.approach+.01).phase,'Landing roll');
    assert.equal(sample(plan.approach+plan.roll+1).phase,'Taxiing');
    assert.equal(sample(180).held,true);
  }
});
