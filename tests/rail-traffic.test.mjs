import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alignTrainTrack, indexRailTracks, RailTraffic } from '../src/rail-traffic.mjs';

test('Secunderabad MMTS stays on the surveyed rail through both ends of the platforms',()=>{
  const {routes}=JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url),'utf8'));
  const {rail}=JSON.parse(readFileSync(new URL('../public/data/region.json',import.meta.url),'utf8'));
  const route=routes.find(({id})=>id==='mmts-ramachandrapuram');
  const track=rail.find(({p})=>p.some(([x,z])=>x===367.22&&z===-306.97));
  assert.ok(route&&track);
  const [,a,b]=track.p,dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const path=line(route.p),index=indexRailTracks(rail);
  for(const direction of [1,-1]){
    const result=alignTrainTrack(path,index,direction,route.id);
    const points=result.points.filter(([x,z])=>x>=379&&x<=427&&z>=-327&&z<-304);
    assert.ok(points.length>30);
    for(const [x,z] of points){
      const gap=Math.abs((x-a[0])*dz-(z-a[1])*dx)/length;
      assert.ok(gap<.022,'Train leaves platform rail at '+x+','+z+' (offset '+gap+')');
    }
    assert.equal(result.length,path.length);
    assert.ok(Math.abs(result.lengths.at(-1)-path.length)<.002);
  }
});

function line(points){
  const distances=[0];
  for(let i=1;i<points.length;i++){
    distances.push(distances.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  }
  return {points,lengths:Float32Array.from(distances),length:distances.at(-1)};
}

test('opposing trains use the actual parallel rails without changing scheduled distances',()=>{
  const source=line([[0,0],[30,0],[90,0]]);
  const tracks=indexRailTracks([{p:[[0,-.44],[90,-.44]]},{p:source.points}]);
  const west=alignTrainTrack(source,tracks,-1),east=alignTrainTrack(source,tracks,1);
  assert.equal(west.length,source.length);
  assert.equal(east.length,source.length);
  assert.equal(west.points[10][1],0);
  assert.ok(Math.abs(east.points[10][1]+.44)<.005);
  const reversed=alignTrainTrack(line([...source.points].reverse()),tracks,-1);
  assert.ok(Math.abs(reversed.points[10][1]+.44)<.005);
  const dispatch=new RailTraffic();
  const moves=[{key:'east',path:east,desired:45,direction:1,halfLength:8,width:.36},
    {key:'west',path:west,desired:45,direction:-1,halfLength:8,width:.40}];
  const positions=dispatch.update(moves,1000);
  assert.equal(positions.get('east').distance,45);
  assert.equal(positions.get('west').distance,45);
});

test('closely mapped parallel rails give two train bodies clearance',()=>{
  const center=line([[0,0],[90,0]]);
  const tracks=indexRailTracks([{p:center.points},{p:[[0,-.21],[90,-.21]]}]);
  const paths=[alignTrainTrack(center,tracks,1),alignTrainTrack(center,tracks,-1)];
  assert.ok(paths[1].points[15][1]-paths[0].points[15][1]>.425);
  const singleTrack=indexRailTracks([{p:center.points}]);
  assert.deepEqual(alignTrainTrack(center,singleTrack,1),alignTrainTrack(center,singleTrack,-1));
});

test('the mapped HITEC City main line gives opposite services room to pass',()=>{
  const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url),'utf8'));
  const {through}=read('../src/express-rail-corridors.json');
  const {rail}=read('../public/data/region.json');
  const source=line(through.p),tracks=indexRailTracks(rail);
  const paths=[alignTrainTrack(source,tracks,1),alignTrainTrack(source,tracks,-1)];
  const station=paths[0].lengths.findIndex(value=>value>=through.at['hitec-city']);
  assert.ok(Math.hypot(paths[0].points[station][0]-paths[1].points[station][0],
    paths[0].points[station][1]-paths[1].points[station][1])>.38);
  assert.equal(paths[0].length,paths[1].length);
});

test('platform approaches keep their centreline through a yard and taper back to paired tracks',()=>{
  const source=line([[0,0],[32.2,0],[32.39,0],[64,0],[100,0]]);
  const tracks=indexRailTracks([{p:source.points},{p:[[0,-.46],[100,-.46]]},
    {p:[[28,.55],[65,.55]]},{p:[[31,-.98],[60,-.98]]},{p:[[33,1.03],[58,1.03]]}]);
  for(const direction of [1,-1]){
    const aligned=alignTrainTrack(source,tracks,direction);
    assert.equal(aligned.length,source.length);
    for(let i=1;i<aligned.points.length;i++){
      const [x,z]=aligned.points[i];
      if(x>=30&&x<=64)assert.ok(Math.abs(z)<.02);
      assert.ok(Math.abs(z-aligned.points[i-1][1])<=(x-aligned.points[i-1][0])*.14+.001);
    }
  }
});

test('an MMTS train follows an express on a shared track without overtaking it',()=>{
  const path=line([[0,0],[55,0],[110,0]]),sameTrack=line([[0,0],[32,0],[65,0],[110,0]]);
  const dispatch=new RailTraffic();
  const express={key:'express',path,desired:40,direction:1,halfLength:8,width:.36};
  const mmts={key:'mmts',path:sameTrack,desired:21,direction:1,halfLength:7,width:.4};
  dispatch.update([express,mmts],1000);
  mmts.desired=50;
  let previous=21;
  for(let now=1100;now<=3000;now+=100){
    express.desired+=.29;
    const positions=dispatch.update([express,mmts],now);
    const following=positions.get('mmts').distance;
    assert.ok(positions.get('express').distance-following>15.39);
    assert.ok(following>=previous);
    previous=following;
  }
  const clear=dispatch.update([mmts],3800);
  assert.ok(clear.get('mmts').distance>previous);
});

test('a crossing route waits for the entire train to clear the junction',()=>{
  const dispatch=new RailTraffic();
  const first={key:'main',path:line([[0,0],[100,0]]),desired:50,direction:1,halfLength:8,width:.36};
  const branch={key:'branch',path:line([[50,-50],[50,50]]),desired:39,direction:1,halfLength:6,width:.4};
  dispatch.update([first,branch],1000);
  branch.desired=65;
  for(let now=1100;now<=5000;now+=100){
    const positions=dispatch.update([first,branch],now);
    assert.ok(positions.get('branch').distance<43.61);
  }
  first.desired=70;
  for(let now=5100;now<=10000;now+=100)dispatch.update([first,branch],now);
  assert.ok(dispatch.positions.get('branch').distance>50);
});
