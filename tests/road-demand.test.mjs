import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {StreetFlow} from '../src/street-flow.ts';
import {advanceBus,movingBuses,terminalBuses,parkedBuses,reserveDriver} from '../src/bus-clearance.ts';
import test from 'node:test';
import {additionalTraffic,createRoadPace,observedLightVehicle,onReportedCorridor,roadDensityWeight,roadPaceAt,typicalRoadSpeeds} from '../src/road-demand.mjs';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {prepareRoadModel} from '../src/road-showroom.ts';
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

test('showroom traffic uses grounded Indian vehicles, forward lamps and selective paint',async()=>{
  const loader=new GLTFLoader();
  for(const model of ['baleno','scorpio','thar','enfield']){
    const name='showroom-'+model;
    const data=readFileSync(new URL('../public/models/painted/'+name+'.glb',import.meta.url));
    const {scene}=await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
    const source=scene.children[0];
    const g=prepareRoadModel(name,source.geometry,source.material);
    const {min,max}=g.boundingBox;
    const bike=model==='enfield';
    assert.ok(Math.abs(min.y)<.00001&&Math.abs(max.z+min.z)<.00001);
    assert.ok(max.z<.23&&max.z>(bike?.10:.19)&&max.x<(bike?.07:.118));
    const {roadFinish,position}=g.attributes;
    assert.equal(roadFinish.count,position.count);
    let paint=0,head=0,tail=0;
    for(let i=0;i<position.count;i++){
      paint+=roadFinish.getX(i);
      const light=roadFinish.getY(i);
      if(light)assert.ok(light*position.getZ(i)>0);
      if(light>0)head++;
      if(light<0)tail++;
    }
    assert.ok(paint>0&&paint<position.count&&head>0&&(bike||tail>0),name);
    g.dispose();source.material.dispose();
  }
});

test('both shared fleet bodies fit the marked bays and low MGBS roof',()=>{
  const data=readFileSync(new URL('../public/models/painted/bus-close.glb',import.meta.url));
  const glb=JSON.parse(data.toString('utf8',20,20+data.readUInt32LE(12)));
  assert.deepEqual(glb.nodes.map(n=>n.name),['Conventional','Electric']);
  for(const mesh of glb.meshes){
    const pos=glb.accessors[mesh.primitives[0].attributes.POSITION];
    assert.equal(pos.componentType,5122);
    assert.equal(pos.normalized,true);
    const min=pos.min.map(n=>n/32767),max=pos.max.map(n=>n/32767);
    assert.ok(min[0]>-.188&&max[0]<.188&&min[2]>-.61&&max[2]<.61);
    assert.ok(min[1]>=0&&max[1]+.112<.49);
  }
});

const driver=()=>({speed:1,shift:0,delay:0});
const clearRoad=(_x,_z,_y,r)=>r;

test('street vehicles queue behind a bus, then ease away without skipping the wait',()=>{
  for(const buses of [movingBuses,terminalBuses,parkedBuses]){
    const flow=new StreetFlow(),d=driver();
    let z=0;
    buses.add(0,0,2,0,1,.65,.16);
    try{
      for(let frame=0;frame<240;frame++){
        flow.begin();
        if(frame===150)buses.clear();
        const step=flow.advance(d,.04,.04);
        z+=step;
        assert.ok(flow.place(d,0,0,z,0,1,.23,.12,.2,.8,.04,clearRoad));
        if(frame<150)assert.ok(z<1.12);
        if(frame===149)assert.ok(z>1&&d.speed<.01);
        if(frame===150)assert.ok(step>0&&step<.01);
      }
      assert.ok(z>3);
    }finally{buses.clear();}
  }
});

test('crossing traffic respects the previous pose, deck height and building overhang',()=>{
  const flow=new StreetFlow(),car=driver(),bike=driver();
  flow.begin();
  assert.ok(flow.place(car,0,0,0,0,1,.23,.12,0,.3,.05));
  flow.begin();
  assert.equal(flow.place(bike,0,0,0,1,0,.2,.07,0,.2,.05),false);
  assert.ok(flow.place(bike,0,1,0,1,0,.2,.07,0,.2,.05));
  assert.ok(flow.advance(car,.5,.5)<=.13);
  assert.equal(flow.place(car,0,0,0,0,1,.23,.12,0,.3,.05,
    (x,z,y,r)=>z>.15?0:r),false);
});

test('demand adds traffic on major approaches without filling residential circuits',()=>{
  const road={k:'primary',p:[[-145.39,-261],[-215.22,-339.53]]};
  const path={roads:[road],lengths:[0,90],length:90};
  const peak=Date.parse('2026-12-17T18:00:00+05:30');
  const night=Date.parse('2026-12-17T02:00:00+05:30');
  assert.ok(additionalTraffic(path,6,peak)>additionalTraffic(path,6,night));
  assert.equal(additionalTraffic({...path,roads:[{...road,k:'residential'}]},6,peak),0);
  assert.equal(additionalTraffic(path,15,peak),0);
  for(const k of ['motorway','trunk','primary','secondary']){
    const route={...path,roads:[{k,p:[[1500,900],[1590,900]]}]};
    assert.ok(additionalTraffic(route,1,peak)>0);
    for(let n=1;n<=15;n++)assert.ok(n+additionalTraffic(route,n,peak)<=15);
  }
});

test('a faster bus follows a slower car without displacing it',()=>{
  const flow=new StreetFlow(),car=driver(),dt=.05;
  const pose=z=>({x:0,y:0,z,dx:0,dz:1,pitch:0});
  const bus={...pose(0),time:0,rate:1,lane:0,half:.56};
  let z=1.6;
  try{
    for(let i=1;i<=360;i++){
      movingBuses.clear();
      reserveDriver(bus);
      assert.ok(advanceBus(bus,dt,i*dt,t=>pose(t*1.4),clearRoad,flow.occupied));
      flow.begin();
      z+=flow.advance(car,dt*.45,dt);
      assert.ok(flow.place(car,0,0,z,0,1,.23,.12,.2,.8,dt,clearRoad));
      assert.ok(z-bus.z>=.56+.09+.23);
    }
    assert.ok(bus.z>7);
  }finally{movingBuses.clear();}
});
