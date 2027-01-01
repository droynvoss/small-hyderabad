import assert from 'node:assert/strict';
import test from 'node:test';
import {loadSource as load} from './load-source.mjs';

function footprint(x,z,w,d,turn){
  const c=Math.cos(turn),s=Math.sin(turn);
  return {x,z,w:w/2,d:d/2,c,s};
}

// Separating axes of both rectangles. Checking centres misses the noses of
// cars parked against a diagonal perimeter or turning past another vehicle.
function overlaps(a,b){
  const radius=(p,x,z)=>p.w*Math.abs(p.c*x+p.s*z)+p.d*Math.abs(p.c*z-p.s*x);
  for(const p of [a,b])for(const [x,z] of [[p.c,p.s],[-p.s,p.c]]){
    if(Math.abs((a.x-b.x)*x+(a.z-b.z)*z)>=radius(a,x,z)+radius(b,x,z))return false;
  }
  return true;
}

test('district activity and cinema clearances',async t=>{
  await t.test('airport service vehicles wait for a visible airfield and share the download',async t=>{
    const service=await load('airport-service');
    const fetch=t.mock.method(globalThis,'fetch',async()=>Response.json({
      stairs:{points:[0,0,0,0xffffff,100,0,0,0xffffff,0,100,0,0xffffff],index:[0,1,2]},
    }));
    const removed=service.createAirStairs(),visible=service.createAirStairs();
    service.cancelApronVehicle(removed);
    assert.equal(fetch.mock.callCount(),0);
    service.requestApronFleet();
    service.requestApronFleet();
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(fetch.mock.callCount(),1);
    assert.equal(removed.children.length,0);
    assert.equal(visible.children.length,1);
    assert.equal(service.createAirStairs().children[0].geometry,visible.children[0].geometry);
  });
  const {SiteArt}=await load('site-model-kit');
  const {cinemaDistrictBuilders}=await load('district-cinema-models');
  const {recreationDistrictBuilders}=await load('district-recreation-models');
  const {cinemaDistricts}=await load('district-cinema-places');
  const {recreationDistricts}=await load('district-recreation-places');
  for(const site of [...cinemaDistricts,...recreationDistricts]){
    await t.test(site.name,()=>{
      const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]},14);
      const obstacles=[];
      const box=art.box.bind(art),cylinder=art.cylinder.bind(art);
      art.box=(x,z,w,d,h,y,color,angle=0,finish)=>{
        if(y<.23&&y+h>.099)obstacles.push(footprint(x,z,w,d,-angle));
        box(x,z,w,d,h,y,color,angle,finish);
      };
      art.cylinder=(x,z,r,h,y,...rest)=>{
        if(y<.23&&y+h>.099)obstacles.push(footprint(x,z,r*2,r*2,0));
        cylinder(x,z,r,h,y,...rest);
      };
      const build=cinemaDistrictBuilders[site.key]??recreationDistrictBuilders[site.key];
      for(const _ of build(art)){}
      const model=art.finish({value:1});
      art.dispose();
      function clear(p){
        const hit=obstacles.find(b=>overlaps(p,b));
        assert.ok(!hit,JSON.stringify({p,hit}));
      }
      for(const spot of art.parkedVehicles??[]){
        const p=footprint(spot.x,spot.z,spot.length,spot.kind==='car'?.207:.08,spot.turn);
        clear(p);
        obstacles.push(p);
      }
      const car=model.getObjectByName('cinema-pickup');
      if(site.key==='cinema-district:vyjayanthi'){
        assert.ok(car);
        const start=car.position.clone();
        let travel=0;
        for(let i=0;i<=440;i++){
          model.userData.updateMachines(i/10,false);
          const {x,z}=car.position;
          clear(footprint(x+model.position.x,z+model.position.z,.38,.192,Math.PI/2-car.rotation.y));
          travel=Math.max(travel,start.distanceTo(car.position));
        }
        assert.ok(travel>3&&start.distanceTo(car.position)<.001);
      }
      if(recreationDistrictBuilders[site.key]){
        const batches=[];
        model.traverse(mesh=>{
          if(mesh.isInstancedMesh)batches.push([mesh,mesh.instanceMatrix.array.slice()]);
        });
        // Bench contact shadows belong to the fixed furniture, while
        // the recreation batches must continue to move independently.
        assert.ok(batches.filter(([mesh])=>mesh.name!=='Ground contact').length>=2);
        model.userData.updateMachines(1.37,false);
        for(const [mesh,start] of batches){
          const current=mesh.instanceMatrix.array;
          assert.ok(current.every(Number.isFinite));
          if(mesh.name==='Ground contact')assert.deepEqual(current,start,'bench shadow moved');
          else assert.ok(current.some((v,i)=>Math.abs(v-start[i])>.001),mesh.name+' is frozen');
        }
      }
    });
  }
});
