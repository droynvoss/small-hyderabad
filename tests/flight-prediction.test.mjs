import {FlightTrail,TRAIL_VERTICES} from '../src/flight-trail.ts';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unproject} from '../src/geo.mjs';
import {flightTrackArea,observeFlight,flightPose,flightPoseBetween,flightOpacity,runwayFinal,runwayPose,WORLD_SPEED_PER_KNOT} from '../src/flight-motion.ts';
import {correctionDuration,remainingCorrection,corridorKey} from '../src/flight-profile.ts';
import {trafficCadence,adaptivePollSchedule} from '../src/flight-reader.ts';
import {begumpetArrival,begumpetPose} from '../src/begumpet-motion.ts';
import {planAirportTaxi} from '../src/airport-taxi.ts';
import {sampleArrival} from '../src/airport-arrival-motion.ts';
import bpm from '../src/begumpet-airfield.json' with {type:'json'};
import corridors from '../src/flight-corridors.json' with {type:'json'};

const field=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url))).airport;
const hyd=flightTrackArea({...field,corridors});
const begumpet=flightTrackArea({runways:[{p:bpm.runway,width:4.5}],taxiways:[],aprons:[]});
function fix(x,z,t,extra={}){
  const [lon,lat]=unproject(x,z);
  return {id:'abc123',callsign:'TEST12',aircraftType:'A320',heading:90,observedAt:t*1000,lat,lon,
    speedKnots:440,ground:false,altitudeMeters:11000,verticalRateFpm:0,...extra};
}
const gaps=[30,60,120,180];
test('withheld reports on a stable overflight preserve speed, timestamp and opacity',()=>{
  const report=t=>fix(-2150+t*440*WORLD_SPEED_PER_KNOT,0,t);
  const a=observeFlight(report(0),report(-18),[hyd],600);
  for(const t of gaps){
    const p=flightPose(a,t*1000);
    assert.ok(p.moving&&!p.held&&p.estimated);
    assert.equal(flightOpacity(a,t*1000),1);
    assert.ok(Math.abs(p.x-(-2150+t*440*WORLD_SPEED_PER_KNOT))<1e-5);
    assert.equal(a.report.observedAt,0);
  }
  assert.ok(flightPose(a,300000).held);
  assert.equal(flightOpacity(a,300000),0);
  for(const prior of [undefined,report(-100),report(0),{...report(-18),heading:210},fix(500,0,-18)])
    assert.ok(observeFlight(report(0),prior,[hyd],600).horizon<120);
});

function inbound(axis,sign,distance,speed=139,offset=0){
  const {origin:[x,z],dx,dz,length}=axis;
  const along=sign>0?-distance:length+distance;
  const report=t=>{
    const d=along+sign*t*speed*WORLD_SPEED_PER_KNOT;
    return fix(x+d*dx-offset*dz,z+d*dz+offset*dx,t,{speedKnots:speed,
      heading:(Math.atan2(dx*sign,-dz*sign)*180/Math.PI+360)%360,
      altitudeMeters:600+.524*(distance+35-t*speed*WORLD_SPEED_PER_KNOT),verticalRateFpm:-speed*5.3});
  };
  return observeFlight(report(0),report(-14),[hyd,begumpet],600);
}
test('established RGIA finals stay on slope in both directions and agree with taxi and runway-only poses',()=>{
  for(const axis of hyd.runways)for(const sign of [1,-1]){
    const track=inbound(axis,sign,1340,139,1.2),plan=runwayFinal(track,hyd);
    assert.ok(plan&&plan.approach>180);
    const taxi=planAirportTaxi(field,{stand:[-382.232585,1899.796284],outward:[.007508,.999972]},track.position,[plan.dx,plan.dz]);
    assert.ok(taxi&&Math.hypot(taxi.touchdown[0]-plan.x,taxi.touchdown[1]-plan.z)<.01);
    let prior=runwayPose(plan,0);
    const motion={time:0,start:track.position,agl:track.height,finalDuration:plan.approach,profile:plan.profile};
    for(const seconds of [...gaps,plan.approach-.1]){
      const p=runwayPose(plan,seconds*1000),a=sampleArrival(motion,seconds*1000);
      assert.ok(p.moving&&p.agl<prior.agl&&p.agl>=0&&p.speedKnots<=prior.speedKnots);
      assert.ok(Math.hypot(a.x-p.x,a.z-p.z,a.agl-p.agl)<.001);
      prior=p;
    }
    const touch=runwayPose(plan,plan.approach*1000+1);
    assert.ok(touch.ground&&touch.agl===0&&Math.hypot(touch.x-plan.x,touch.z-plan.z)<.02);
    for(const change of [{consistent:false},{vertical:700},{height:120},{course:0}]){
      assert.equal(runwayFinal({...track,...change},hyd),undefined);
    }
    const go=observeFlight({...track.report,verticalRateFpm:1100},undefined,[hyd],600);
    assert.equal(runwayFinal(go,hyd),undefined);
  }
});
test('Begumpet supports extended approaches with independent descent evidence only',()=>{
  const [[x,z],[u,v]]=bpm.thresholds,length=Math.hypot(u-x,v-z);
  for(const sign of [1,-1]){
    const track=inbound({origin:[x,z],length,dx:(u-x)/length,dz:(v-z)/length},sign,800,118);
    const plan=begumpetArrival(track);
    assert.ok(plan&&plan.approach>120);
    assert.ok(begumpetPose(plan,120000).moving);
    assert.equal(begumpetPose(plan,(plan.approach+1)*1000).phase,'Landing roll');
    assert.equal(begumpetArrival({...track,consistent:false}),undefined);
  }
});
test('departure gains speed after observed rotation and never lifts off from a stale ground fix',()=>{
  const {origin:[x,z],dx,dz}=hyd.runways[0];
  const at=(d,t,speedKnots,altitudeMeters)=>fix(x+dx*d,z+dz*d,t,{heading:89,speedKnots,altitudeMeters,verticalRateFpm:1450});
  const a=at(130,0,152,636),b=at(261,16,167,767);
  const ground=observeFlight({...a,ground:true},undefined,[hyd],600);
  assert.equal(flightPose(ground,60000).agl,0);
  const climb=observeFlight(b,a,[hyd],600);
  assert.equal(climb.phase,'Taking off');
  const p=flightPose(climb,76000);
  assert.ok(p.moving&&p.speedKnots>167&&p.agl>500&&p.phase==='Climbing');
});
test('a late correction preserves forward progress across small and large offsets',()=>{
  for(const [gap,speed] of [[8,120],[30,150],[180,280],[470,440]]){
    const duration=correctionDuration(gap,speed);
    assert.ok(duration>0);
    let last=gap;
    for(let i=1;i<=200;i++){
      const x=gap*remainingCorrection(i/200)+duration*i/200*speed*WORLD_SPEED_PER_KNOT;
      assert.ok(x>last);last=x;
    }
    assert.equal(remainingCorrection(1),0);
  }
  assert.equal(correctionDuration(600,70),0);
});
test('shared polling adapts to aircraft mix, selection, expiration and provider backoff',()=>{
  const track=observeFlight(fix(0,0,0),fix(-440*WORLD_SPEED_PER_KNOT*15,0,-15),[hyd],600);
  const quiet=trafficCadence([],0),steady=trafficCadence([{track}],0);
  assert.equal(quiet,60000);assert.equal(steady,50000);
  const turning={...track,turnRate:.018,horizon:20};
  assert.equal(trafficCadence([{track},{track:turning}],0),15000);
  assert.equal(trafficCadence([{track:turning}],70000),27000);
  assert.equal(trafficCadence([{track:turning}],95000),quiet);
  assert.equal(trafficCadence([{track,final:{}}],0),27000);
  assert.deepEqual(adaptivePollSchedule(0,12200,0,0,40000,steady),
    {tracking:27000,network:50000,visible:50000,offscreen:60000});
  for(const time of Object.values(adaptivePollSchedule(0,12000,1,110000,0,quiet)))assert.ok(time>=110000);
  for(const horizon of [0,6,20,34,65,90,120,240]){
    const interval=trafficCadence([{track:{...track,horizon,pollHorizon:horizon}}],1000);
    const d=adaptivePollSchedule(0,22000,0,0,0,interval);
    assert.ok(d.tracking>=22000&&d.tracking<=d.network&&d.network<=d.offscreen);
    assert.ok(d.visible>=d.network);
    assert.equal(d.tracking,Math.max(22000,Math.min(interval,27000)));
  }
});
test('corridor hints require observed motion and cannot cause a turn on their own',()=>{
  const f=fix(0,0,0),p=fix(-15*440*WORLD_SPEED_PER_KNOT,0,-15);
  const key=corridorKey(0,0,90,11000,0);
  const track=observeFlight(f,p,[{...hyd,corridors:{cells:{[key]:[1000,1500]}}}],600);
  assert.equal(track.turnRate,0);
  assert.equal(track.gain,0);
  assert.ok(Object.keys(corridors.cells).length);
});

test('a moving jet rounds a measured turn then rolls out on a tangent',()=>{
  const f=fix(0,0,0,{speedKnots:225,heading:6,altitudeMeters:2300});
  const p=fix(0,116,-10,{speedKnots:225,heading:350,altitudeMeters:2300});
  const track=observeFlight(f,p,[hyd],600);
  assert.ok(track.turnRate>0);
  assert.ok(flightPose(track,7000).dx>flightPose(track,1000).dx);
  assert.equal(flightPose(track,12000).dx,flightPose(track,18000).dx);
  const stationary=observeFlight(f,{...p,lat:f.lat},[hyd],600);
  assert.equal(stationary.turnRate,0);
  assert.ok(stationary.bank>0&&stationary.bank<=.42);
  assert.equal(observeFlight({...f,ground:true},p,[hyd],600).bank,0);
});

test('flight trail stays attached across long gaps, turns and a late correction',()=>{
  const trail=new FlightTrail();
  const rows=[],points={setXYZ:(i,x,y,z)=>rows[i]=[x,y,z]},colors={setXYZW(){}};
  const history=[observeFlight(fix(-225,0,-10),undefined,[hyd],600)];
  const draw=(s,x=s*22.5,z=0)=>{
    const count=trail.draw(s*1000,{x,y:950,z},history,()=>0,points,colors);
    assert.ok(count<=TRAIL_VERTICES);
    assert.deepEqual(rows[count-1],[x,950.04,z]);
    return count;
  };
  for(let s=0;s<=180;s+=.25)assert.ok(draw(s)>=2);
  const length=draw(180);
  trail.correct(0,180000,{x:0,y:0,z:-30},10);
  assert.equal(draw(180),length);
  assert.equal(rows[91][2],0);
  draw(185,185*22.5,15);
  assert.equal(rows[91][2],7.5);
  draw(190,190*22.5,30);
  assert.equal(rows[91][2],15);
  assert.equal(rows[181][2],30);
  for(let s=191;s<800;s++)draw(s,s*22.5,30+22*Math.sin((s-190)/10));
  const visible=draw(800,800*22.5,16);
  assert.ok(visible>=361&&visible<=TRAIL_VERTICES);
  assert.equal(rows[0][0],440*22.5,'six minutes retained including the oldest sample');
  assert.equal(draw(800.2,-300),1);
  assert.equal(draw(801,-282),2);
  trail.reset();
  assert.equal(draw(1000,0),1);
});

test('changed identity never supplies a phantom turn, descent, speed or interpolation',()=>{
  const current=fix(0,0,10,{heading:6,speedKnots:225,altitudeMeters:2300,verticalRateFpm:null});
  for(const other of [{callsign:'TEST13'},{id:'def456'}]){
    const prior=fix(0,116,0,{...other,heading:350,speedKnots:225,altitudeMeters:2400});
    const track=observeFlight(current,prior,[hyd],600);
    assert.equal(track.turnRate,0);
    assert.equal(track.bank,0);
    assert.equal(track.vertical,0);
    assert.equal(track.consistent,false);
    assert.equal(observeFlight({...current,heading:null,speedKnots:null},prior,[hyd],600).horizon,0);
    assert.equal(flightPoseBetween(observeFlight(prior,undefined,[hyd],600),track,5000),undefined);
  }
});

test('long climbs use bounded acceleration and keep the original polling budget',()=>{
  const report=t=>fix(t*WORLD_SPEED_PER_KNOT*(315+t*.18),0,t,{
    speedKnots:315+t*.36,altitudeMeters:3600+t*10,verticalRateFpm:2000,
  });
  const track=observeFlight(report(0),report(-15),[hyd],600);
  const a=flightPose(track,120000),b=flightPose(track,180000);
  assert.ok(a.speedKnots>315&&a.speedKnots===b.speedKnots&&b.speedKnots<360);
  assert.ok(b.moving&&b.agl>a.agl&&a.agl>track.height);
  assert.ok(flightPose(track,210000).held);
  assert.equal(trafficCadence([{track}],0),27000);
  for(const prior of [undefined,report(-90),{...report(-15),heading:120},
      {...report(-15),altitudeMeters:3800},{...report(-15),id:'different'}]){
    const weak=observeFlight(report(0),prior,[hyd],600);
    assert.ok(flightPose(weak,120000).held);
  }
});

test('level intercepts stay short of the runway without creating a landing',()=>{
  const axis=hyd.runways[0];
  const at=t=>{
    const d=-1350+t*165*WORLD_SPEED_PER_KNOT;
    return fix(axis.origin[0]+d*axis.dx,axis.origin[1]+d*axis.dz,t,
      {speedKnots:165,altitudeMeters:1040,heading:Math.atan2(axis.dx,-axis.dz)*180/Math.PI});
  };
  const track=observeFlight(at(0),at(-15),[hyd],600);
  assert.ok(flightPose(track,120000).moving);
  const end=flightPose(track,240000);
  assert.ok(end.held&&!end.ground&&end.agl===440);
  assert.ok((end.x-axis.origin[0])*axis.dx+(end.z-axis.origin[1])*axis.dz<=-44.99);
  assert.equal(runwayFinal(track,hyd),undefined);
  assert.equal(trafficCadence([{track}],0),15000);
});

test('sparse history bends smoothly through the original fixes and leaves taxi legs alone',()=>{
  const draw=(ground,delay=0)=>{
    const history=Array.from({length:6},(_,i)=>{
      const t=i*Math.PI/12;
      return observeFlight(fix(300*Math.sin(t),300*Math.cos(t),i*15,{ground}),undefined,[hyd],600);
    });
    const rows=[];
    const count=new FlightTrail().draw(90000+delay,{x:300,y:ground?0:1040,z:0},history,()=>0,
      {setXYZ:(i,x,y,z)=>rows[i]=[x,z]},{setXYZW(){}});
    return rows.slice(0,count);
  };
  const rows=draw(false);
  let prev;
  for(let i=1;i<rows.length;i++){
    const [x,z]=rows[i],[a,b]=rows[i-1];
    const angle=Math.atan2(z-b,x-a);
    if(prev!=null)assert.ok(Math.abs(angle-prev)<.07,'no angular jumps');
    assert.ok(x>=a&&z<=b&&Math.abs(Math.hypot(x,z)-300)<2);
    prev=angle;
  }
  assert.equal(draw(true).length,7);
  assert.equal(draw(false,100000).length,1);
});

test('a sawtooth correction is smoothed in both sparse history and the selected trail',()=>{
  const route=[[0,0],[-65,-62],[-72,-86],[-50,-120],[0,-164],[-110,-156],[-69,-190],[-35,-210],[10,-235]];
  const history=route.map(([x,z],i)=>observeFlight(fix(x,z,i*12),undefined,[hyd],600));
  const dense=route.slice(1).flatMap(([x,z],i)=>Array.from({length:12},(_,j)=>{
    const [a,b]=route[i];
    return [a+(x-a)*j/12,b+(z-b)*j/12];
  }));
  dense.push(route.at(-1));
  for(const [samples,interval,fixes] of [[route,12000,history],[route,12000,[]],[dense,1000,[]]]){
    const trail=new FlightTrail(),rows=[];
    for(const [i,[x,z]] of samples.entries()){
      if(fixes.length&&i!==samples.length-1)continue;
      rows.length=trail.draw(i*interval,{x,y:1040,z},fixes,()=>0,
        {setXYZ:(j,x,y,z)=>rows[j]=[x,z]},{setXYZW(){}});
    }
    assert.deepEqual(rows.at(-1),route.at(-1));
    assert.ok(rows.length>route.length);
    let prior;
    for(let i=1;i<rows.length;i++){
      const angle=Math.atan2(rows[i][1]-rows[i-1][1],rows[i][0]-rows[i-1][0]);
      if(prior!==undefined)assert.ok(Math.cos(angle-prior)>Math.cos(.15),'sharp reversal');
      prior=angle;
    }
  }
});

test('samples added mid-correction finish on the corrected path without a spur',()=>{
  const trail=new FlightTrail(),rows=[];
  const draw=(s,z)=>trail.draw(s*1000,{x:15*s,y:900,z},[],()=>0,
    {setXYZ:(i,x,y,z)=>rows[i]=[x,z]},{setXYZW(){}});
  for(let s=0;s<=60;s++)draw(s,0);
  trail.correct(0,60000,{x:0,y:0,z:-50},10);
  for(let s=61;s<=72;s++)draw(s,50*(1-remainingCorrection((s-60)/10)));
  for(const [x,z] of rows.slice(60))assert.ok(Math.abs(z-50)<1e-6&&x>=900);
});
