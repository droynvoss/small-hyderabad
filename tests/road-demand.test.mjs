import assert from 'node:assert/strict';
import test from 'node:test';
import {createRoadPace,observedLightVehicle,onReportedCorridor,roadDensityWeight,roadPaceAt,typicalRoadSpeeds} from '../src/road-demand.mjs';
import {createBusGeometry,createCarGeometry} from '../src/road-vehicle-art.ts';

test('historic road pace uses Hyderabad local time and the published commute anchors',()=>{
  const mondayMorning=Date.parse('2026-11-30T04:00:00Z');
  const mondayEvening=Date.parse('2026-11-30T12:30:00Z');
  const sundayEvening=Date.parse('2026-11-29T12:30:00Z');
  assert.equal(typicalRoadSpeeds(mondayMorning).city,17.2);
  assert.equal(typicalRoadSpeeds(mondayEvening).city,15.2);
  assert.ok(typicalRoadSpeeds(sundayEvening).city>15.2);
  assert.ok(typicalRoadSpeeds(mondayEvening).highway>30);
});

test('only aligned arterials use the reported corridor profile',()=>{
  const p=[[-145.39,-261],[-215.22,-339.53]];
  assert.equal(onReportedCorridor({p,k:'primary'}),true);
  assert.equal(onReportedCorridor({p,k:'residential'}),false);
  assert.equal(onReportedCorridor({p,k:'primary',y:-1}),false);
  assert.equal(onReportedCorridor({p:[[-191,-287],[-171,-304]],k:'primary'}),false);
});

test('historic vehicle mix is local to the measured approaches',()=>{
  const ameerpet={k:'primary',p:[[-145.39,-261],[-215.22,-339.53]]};
  const koti={k:'primary',p:[[306.96,309.41],[405.46,351.27]]};
  const elsewhere={k:'primary',p:[[100,100],[120,100]]};
  assert.equal(observedLightVehicle(ameerpet,.70),'two-wheel');
  assert.equal(observedLightVehicle(koti,.70),'rickshaw');
  assert.equal(observedLightVehicle(ameerpet,.92),'car');
  assert.equal(observedLightVehicle(elsewhere,.70),undefined);
});

test('Panjagutta counts weight its surface approaches at rush hour while local lanes stay quiet',()=>{
  const junction={k:'primary',p:[[-155,-269],[-145.39,-261],[-135,-251]]};
  const peak=Date.parse('2026-12-05T18:30:00+05:30');
  const overnight=Date.parse('2026-12-05T02:30:00+05:30');
  assert.ok(roadDensityWeight(junction,peak)>roadDensityWeight(junction,overnight));
  assert.ok(roadDensityWeight(junction,peak)>roadDensityWeight({...junction,y:1},peak));
  assert.ok(roadDensityWeight({...junction,k:'residential'},peak)<.5);
});

test('segment-dependent pacing preserves positions across changes in road class',()=>{
  const lengths=new Float32Array([0,12,28,50]);
  const roads=['motorway','trunk','residential'].map(k=>({k,p:[[0,0],[1,1]]}));
  const {pacing,highwayShare}=createRoadPace(lengths,roads);
  assert.equal(highwayShare,.24);
  assert.ok(pacing[1]<12);
  assert.ok(pacing[3]-pacing[2]>22);
  for(const distance of [0,1,11.99,12,12.01,28,40,50]) {
    const pace=roadPaceAt(distance,lengths,pacing);
    assert.ok(Math.abs(roadPaceAt(pace,pacing,lengths)-distance)<1e-6);
  }
});

test('close road vehicle meshes preserve wheel contact and their base silhouettes',()=>{
  for(const [factory,count,minLength,maxLength] of [[createCarGeometry,3,.36,.41],[createBusGeometry,2,1.1,1.16]]){
    for(let variant=0;variant<count;variant++){
      const far=factory(variant,false),near=factory(variant,true);
      for(const shape of [far,near])for(const mesh of [shape.body,shape.trim])mesh.computeBoundingBox();
      assert.ok(Math.abs(near.trim.boundingBox.min.y)<.00001);
      assert.equal(near.body.boundingBox.max.y,far.body.boundingBox.max.y);
      const length=near.body.boundingBox.max.z-near.body.boundingBox.min.z;
      assert.ok(length>=minLength&&length<=maxLength);
      assert.ok(near.trim.attributes.position.count>far.trim.attributes.position.count);
      for(const shape of [far,near])for(const mesh of [shape.body,shape.trim])mesh.dispose();
    }
  }
});
