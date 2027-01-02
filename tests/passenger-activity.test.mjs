import test from 'node:test';
import assert from 'node:assert/strict';
import {Group, Matrix4, OrthographicCamera, Vector3} from 'three';
import {PassengerActivity} from '../src/passenger-activity.ts';
import {panjaguttaWalk} from '../src/panjagutta-walk.ts';
import {BusSpace} from '../src/bus-clearance.ts';
import {stopDwell} from '../src/bus-clock.ts';

const camera=new OrthographicCamera(-10,10,10,-10,.1,60);
camera.position.set(0,8,12);
camera.lookAt(0,0,0);
camera.updateMatrixWorld();
const count=p=>p.group.getObjectByName('pedestrian-heads').count/2;
const location=p=>new Vector3().fromArray(p.group.children[0].instanceMatrix.array,12);

test('passengers use two bounded batches, stop at overview and recover after clock resets',()=>{
  const p=new PassengerActivity(),station=new Group();
  station.userData.passengerWalks=[{kind:'stand',from:[0,0,0],to:[0,0,4],count:200}];
  for(const [time,mobile,limit] of [[37,true,72],[1,false,144]]){
    assert.ok(p.begin(time,camera,mobile,18,false));
    p.walks(station);
    p.finish();
    assert.equal(p.group.children.length,2);
    assert.equal(count(p),limit);
    for(const mesh of p.group.children){
      const ranges=mesh.instanceMatrix.updateRanges;
      assert.deepEqual(ranges,mobile?[{start:0,count:mesh.count*16}]:[]);
    }
    assert.equal(p.begin(time+.001,camera,mobile,18,false),false);
  }
  assert.equal(p.begin(40,camera,false,600,false),false);
  assert.equal(p.group.visible,false);
});

test('crowd density and uniforms do not change adult height or shoulder width',()=>{
  const p=new PassengerActivity();
  for(const density of [1,.35]){
    p.begin(density*10,camera,false,10,true);
    for(let i=0;i<24;i++){
      p.airportPassenger(0,0,0,0,0,density,i);
      p.rampWorker(0,0,0,0,0,density,i);
    }
    p.finish();
    const [body,heads]=p.group.children;
    heads.geometry.computeBoundingBox();
    const n=count(p);
    if(density===1)assert.equal(n,48);
    else assert.ok(n>10&&n<24);
    for(let i=0;i<n;i++){
      const head=heads.instanceMatrix.array,cap=(2*i+1)*16;
      const torso=body.instanceMatrix.array,foot=(8*i+5)*16;
      const top=head[cap+13]+head[cap+5]*heads.geometry.boundingBox.max.y;
      const sole=torso[foot+13]-torso[foot+5]*.5;
      assert.ok(Math.abs(top-sole-.176)<.001);
      const arm=(8*i+3)*16;
      assert.ok(Math.abs(2*Math.abs(torso[arm+12])+torso[arm]-.053)<.001);
    }
  }
});

test('boarding respects dwell time, door side, drop-offs and occupied kerbs',()=>{
  const p=new PassengerActivity(),street=new BusSpace();
  const seconds=stopDwell([{minutes:0},{minutes:2},{minutes:4}],1);
  assert.equal(seconds,16);
  function draw(age,flow='both',kind='bus'){
    p.begin(age,camera,false,10,true);
    p.exchange(0,0,0,0,1,age,seconds,.43,-.34,kind,street,flow);
    p.finish();
    return count(p);
  }
  assert.equal(draw(-1),0);
  assert.equal(draw(1.6,'departure'),0);
  assert.ok(draw(1.6,'arrival')>0);
  assert.ok(location(p).x>.15&&location(p).z<0);
  assert.equal(draw(14.6,'arrival'),0);
  assert.ok(draw(14.6,'departure','airport')>0);
  assert.ok(location(p).x<-.15&&location(p).z>0);
  assert.equal(draw(16),0);
  street.add(.32,0,-.3,0,1,.3,.1);
  assert.equal(draw(1.6),0);
});

test('a rail coach needs a parallel platform face at the right height and side',()=>{
  const p=new PassengerActivity();
  function draw(a,b){
    p.begin(1,camera,false,10,true);
    p.railCar([{a,b}],new Vector3(0,.42,.84),new Vector3(0,.42,-.84),1.4,20,'both');
    p.finish();
    return count(p);
  }
  assert.ok(draw([-.21,.26,-2],[-.21,.26,2])>0);
  assert.ok(location(p).x<-.21);
  assert.equal(draw([.21,1.5,-2],[.21,1.5,2]),0);
  assert.equal(draw([.9,.26,-2],[.9,.26,2]),0);
  assert.equal(draw([-1,.26,.2],[1,.26,.2]),0);
  assert.equal(draw([.21,.26,1],[.21,.26,2]),0);
});

test('a passenger keeps their appearance when an earlier walker leaves the batch',()=>{
  const p=new PassengerActivity(),station=new Group();
  const path={kind:'stand',from:[0,0,0],to:[0,0,4],count:1};
  function draw(paths,index){
    station.userData.passengerWalks=paths;
    p.begin(1,camera,false,10,true);
    p.walks(station);
    p.finish();
    const body=p.group.children[0];
    return [body.instanceColor.array.slice(index*24,index*24+24),
      body.instanceMatrix.array.slice(index*128,index*128+128)];
  }
  assert.deepEqual(draw([{...path,from:[3,0,0]},path],1),draw([path],0));
});

test('stair passengers follow actual calls, clear the platform and reset on rewind',async()=>{
  const {MetroArrivals}=await import('../src/metro-time.ts');
  const arrivals=new MetroArrivals(),trip={start:100,stops:[[0,10,0],[60,80,1],[110,130,2]]};
  const active={trip,epochSeconds:86400};
  const lines=new Map([['metro-test',{station:i=>'s'+i}]]);
  const slots=new Map([['metro-test:1',[active]],['metro-test:-1',[active]],['mmts:1',[active]]]);
  arrivals.update(86559,slots,lines);
  assert.equal(arrivals.calls.size,0);
  arrivals.update(86561,slots,lines);
  assert.deepEqual([...arrivals.calls],[['s1',[86560]]]);
  arrivals.update(86611,slots,lines);
  arrivals.update(86618,new Map(),lines);
  assert.deepEqual(arrivals.calls.get('s2'),[86610]);
  arrivals.update(86703,new Map(),lines);
  assert.equal(arrivals.calls.size,0);
  arrivals.update(86563,slots,lines);
  arrivals.update(86540,slots,lines);
  assert.equal(arrivals.calls.size,0);

  const people=new PassengerActivity(),station=new Group();
  station.userData.passengerWalks=[{kind:'stairs',from:[0,1,0],to:[0,0,2],count:3}];
  const draw=age=>{
    people.begin(age,camera,false,20,true,Date.UTC(2026,0,5,6));
    people.stationWave(station,age);
    people.finish();
    return people.group.visible?count(people):0;
  };
  assert.equal(draw(5),0);
  assert.equal(draw(14),3);
  const start=location(people);
  assert.equal(draw(22),3);
  const end=location(people);
  assert.ok(end.y<start.y&&end.z>start.z&&end.z<=2);
  assert.equal(draw(35),0);
});

test('a bus collects the actual shelter queue once, then the stop gradually refills',()=>{
  const p=new PassengerActivity();
  function draw(age,bus=true){
    p.begin(age,camera,false,10,true,Date.UTC(2025,1,3,3,30));
    if(bus)p.exchange(0,0,0,0,1,age,16,.43,-.34,'bus');
    p.shelter(.55,.02,0,0,1);
    p.finish();
    return count(p);
  }
  assert.equal(draw(7),3);
  assert.equal(draw(12),3);
  assert.ok(location(p).x<.49&&location(p).z>0);
  assert.equal(draw(15.9),0);
  assert.equal(draw(16.2,false),0);
  assert.equal(draw(27,false),3);
});

test('only the berthed ferry exchanges people and the queue clears before departure',()=>{
  const p=new PassengerActivity(),cam=camera.clone();
  for(const island of [false,true]){
    cam.position.set(island?111:85,8,(island?-118:-66)+12);
    cam.updateMatrixWorld();
    function draw(age){
      p.begin(age,cam,false,10,true);
      p.ferry(age,0,island);
      p.finish();
      return count(p);
    }
    assert.equal(draw(-21),0);
    assert.equal(draw(-1),4);
    assert.equal(draw(4),7);
    // At departure only those walking ashore remain.
    assert.equal(draw(16),3);
    assert.equal(draw(24),0);
  }
});

test('ground crew approach the parked aircraft opposite the bridge and clear before pushback',async()=>{
  const {loadSource}=await import('./load-source.mjs');
  const {GateService}=await loadSource('gate-service');
  const gate={stand:[0,0],outward:[0,1],bridge:[-2,-2],height:.5};
  const plane={geometry:{userData:{airframe:{half:3,radius:.32,center:0,code:'B77W'}}}};
  const service=new GateService(gate,plane,null,()=>0);
  const crew=seconds=>{
    const positions=[];
    service.update(seconds,90);
    service.passengers({rampWorker:(x,y,z)=>positions.push([x,y,z])});
    return positions;
  };
  try{
    assert.equal(crew(1).length,0);
    const arriving=crew(6),working=crew(20);
    assert.equal(working.length,2);
    assert.ok(working.every(([x,y,z],i)=>x>.32&&y===.05&&z>arriving[i][2]&&z< -1.5));
    assert.equal(crew(88).length,0);
  }finally{service.dispose();}
});

test('Panjagutta friends follow the same kerb around the bend and turn without jumping',()=>{
  const {sample,travel}=panjaguttaWalk();
  assert.ok(travel>300&&travel<320);
  const start=sample(0),bend=sample(travel-16),end=sample(travel);
  assert.ok(start.x>-161&&start.dx<-.85);
  assert.ok(bend.x<-198&&bend.dz>.9&&end.z>-274.1);
  let prev=start;
  for(let i=1;i<=Math.ceil((travel+2)*20);i++){
    const p=sample(i/10);
    assert.ok(Math.hypot(p.x-prev.x,p.z-prev.z)<.016);
    assert.ok(Math.cos(p.facing-prev.facing)>.92);
    prev=p;
  }
  assert.ok(Math.hypot(prev.x-start.x,prev.z-start.z)<.016);
});

test('the bottle follows the correct wrist after compaction and leaves with the pair',()=>{
  const p=new PassengerActivity(),cam=camera.clone();
  cam.position.set(-164,8,-265);
  cam.updateMatrixWorld();
  for(const time of [18,18.3]){
    p.begin(time,cam,false,10,true);
    if(time===18)p.rampWorker(-164,0,-277,0,0,1,47);
    p.panjagutta(()=>0,.118,.102);
    p.finish();
    const n=count(p),body=p.group.children[0],bottle=p.group.getObjectByName('Panjagutta water bottle');
    assert.equal(n,time===18?3:2);
    const wrist=new Vector3(0,-.5,0),arm=new Matrix4();
    body.getMatrixAt((n-1)*8+4,arm);
    assert.ok(bottle.visible&&wrist.applyMatrix4(arm).distanceTo(bottle.position)<.006);
  }
  p.begin(130,cam,false,10,true);
  p.panjagutta(()=>0,.118,.102);
  p.finish();
  assert.equal(count(p),0);
  assert.equal(p.group.getObjectByName('Panjagutta water bottle').visible,false);
});
