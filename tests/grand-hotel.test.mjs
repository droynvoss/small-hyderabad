import assert from 'node:assert/strict';
import test from 'node:test';
import {Vector3} from 'three';
import {loadSource} from './load-source.mjs';
import {pavementWidth} from '../src/road-layout.mjs';
import {readFileSync} from 'node:fs';

test('Bank Street shopfronts and eaves keep the bus lane and pavement clear at both levels of detail',async()=>{
  const {grandHotelFootprints,newLandmarkSites}=await loadSource('new-landmark-places');
  const {grandHotel,southAbids,sagarHomeo}=await loadSource('new-landmark-buildings');
  const {SiteArt}=await loadSource('site-model-kit');
  const {facadeViews}=await loadSource('facade-views');
  const network=JSON.parse(readFileSync(new URL('../public/data/road-centerlines.json',import.meta.url)));
  const corner=([x,z])=>x===127.01&&z===187.92;
  const road=network.find(r=>r.k==='primary'&&r.p.some(corner));
  const i=road.p.findIndex(corner),strip=road.p.slice(i-1,i+4);
  const setback=(a,b)=>Math.min(...strip.slice(1).map(([u,v],k)=>{
    const [x,z]=strip[k],dx=u-x,dz=v-z;
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/(dx*dx+dz*dz)));
    return Math.hypot(a-x-t*dx,b-z-t*dz);
  }));
  const lane=pavementWidth(road)/2;
  // The close-view kerb adds a 51 cm strip and a 2.39 m pavement.
  const edge=lane+.051+.239;
  for(const [id,ring] of Object.entries(grandHotelFootprints)){
    for(const [a,b] of ring)assert.ok(setback(a,b)>edge,id);
  }
  for(const [id,build,caption] of [
    ['grand-hotel-abids',grandHotel,'GRAND HOTEL'],
    ['south-india-shopping-mall-abids',southAbids,'SOUTH INDIA SHOPPING MALL'],
    ['sagar-homeo-abids',sagarHomeo,'SAGAR HOMOEO STORES'],
  ]){
    const site=newLandmarkSites.find(s=>s.id===id);
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    for(const _ of build(art)){}
    const model=art.finish({value:1});
    model.updateMatrixWorld();
    const p=new Vector3();
    let vertices=0;
    model.traverse(mesh=>{
      if(!mesh.isMesh)return;
      const positions=mesh.geometry.getAttribute('position');
      for(let j=0;j<positions.count;j++){
        p.fromBufferAttribute(positions,j).applyMatrix4(mesh.matrixWorld);
        const distance=setback(p.x,p.z);
        assert.ok(distance>lane+.14,id+' above the bus lane');
        if(p.y<.36&&mesh.name!=='ground')assert.ok(distance>edge,id+' on the pavement');
        vertices++;
      }
    });
    assert.ok(vertices>100&&model.userData.nightLights.length>0);
    const sign=art.signs.find(s=>s.caption===caption);
    assert.ok([sign.a,sign.b,sign.c].every(([a,,b])=>setback(a,b)>edge));
    if(build===southAbids){
      const {facadeLogos}=await loadSource('facade-logos');
      assert.ok(!sign.paintMark&&sign.logo!==null&&facadeLogos.has(sign.logo??caption));
    }
    const {angle}=facadeViews[id];
    const dx=sign.b[0]-sign.a[0],dz=sign.b[2]-sign.a[2];
    const facing=(dx*Math.cos(angle)-dz*Math.sin(angle))/Math.hypot(dx,dz);
    assert.ok(facing>.65,id+' must face the camera');
  }
});
