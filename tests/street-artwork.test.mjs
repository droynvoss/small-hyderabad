import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Color, Group, ShaderLib, Vector3} from 'three';
import {loadSource as load} from './load-source.mjs';

test('street artwork follows the host surfaces across zoom and lighting changes',async t=>{
  const {StreetTerraces,rememberTerrace}=await load('street-terraces');
  const {drawRoads,polygon,flyoverForks}=await load('map-geometry');
  const {gardenVerges,fitCanopiesNearRoads}=await load('map-road-canopies');
  const {paintPlate}=await load('illustrated-material');

  await t.test('the inside of a raised slip road clears the barrier without opening a road underneath',()=>{
    const arm=(x,z,y=1)=>({k:'primary',p:[[0,0],[x,z]],y});
    const ramp=arm(7,4),main=arm(8,0),incoming=arm(-8,0);
    const fork=flyoverForks([ramp,main,incoming,arm(0,-8,2)])(main);
    assert.ok(fork(1,.54));
    assert.ok(!fork(1,-.54));
    assert.ok(!fork(6,.54));
    assert.equal(flyoverForks([main,incoming,arm(7,4,2)])(main),undefined);
  });

  await t.test('only plain convex quads receive the perimeter wash',()=>{
    const p=[[0,0],[0,2],[2,2],[2,0]];
    assert.equal(polygon([],p,0),true);
    assert.equal(polygon([],p.toReversed(),0),true);
    assert.ok(!polygon([],[[0,0],[0,2],[.4,.4],[2,0]],0));
    assert.ok(!polygon([],p,0,[[[.2,.2],[.7,.2],[.7,.7],[.2,.7]]]));
  });

  await t.test('warm spill stays on the shop edge and follows sloping ground in either winding',()=>{
    for(const reverse of [false,true]){
      const p=[[0,0],[0,2],[2,2],[2,0]];
      if(reverse)p.reverse();
      const lots=new StreetTerraces(),group=new Group();
      const ground=(x,z)=>.02*x-.03*z;
      rememberTerrace(group,{k:'commercial',p,h:1},p,1,1,1.2,1,new Color('#d6af90'),12,3,p[0]);
      const draw=(time,night)=>{
        lots.consider(group,new Box3(new Vector3(-4,-2,-4),new Vector3(4,3,4)),new Vector3(),time);
        lots.update(time,18,false,ground,night);
      };
      draw(20,0);
      draw(300,0);
      const [,contact]=group.children;
      const day=contact.material.color.r;
      draw(600,1);
      assert.equal(group.children.length,2);
      assert.ok(contact.material.color.r>day);
      const {position,color}=contact.geometry.attributes;
      assert.equal(position.count,12);
      assert.ok(contact.geometry.index.array.every(i=>i<position.count));
      for(let i=0;i<position.count;i++){
        const x=position.getX(i),z=position.getZ(i);
        assert.ok(Math.abs(position.getY(i)-ground(x,z)-.016)<1e-6);
        if(color.getX(i)>.9){
          assert.ok(reverse?x>=2:x<=0);
          assert.ok(z>.4&&z<1.6);
        }
      }
      lots.update(700,120,false,ground,1);
      assert.ok(group.children.every(m=>!m.visible));
    }
  });

  await t.test('paired road edges share a plate and markings retain their original material',()=>{
    const g=new Group(),c={value:1};
    const roads=[{k:'residential',p:[[0,0],[3,0],[5,2],[6,4]]},{k:'primary',p:[[0,10],[12,10]]}];
    for(const _ of drawRoads(roads,g,{streets:c,paths:c,markings:c},()=>0)){}
    const road=g.children.find(m=>m.name==='Road residential');
    const marks=g.children.find(m=>m.name==='Road lane markings');
    assert.ok(road&&marks);
    assert.equal(road.geometry.attributes.position.count%2,0);
    assert.equal(road.geometry.attributes.uv,undefined);
    for(const mesh of [road,marks]){
      const shader={...ShaderLib.standard,uniforms:{}};
      mesh.material.onBeforeCompile(shader);
      assert.equal(shader.uniforms.roadPlate?.value,mesh===road?paintPlate():undefined);
      assert.equal(shader.uniforms.siteCoverage,c);
    }
  });

  await t.test('verge candidates stay in the tile and respect adjacent carriageways',()=>{
    const lane={k:'residential',p:[[800,-919],[1000,-919]]};
    const beds=gardenVerges([lane],800,-1000,200);
    assert.ok(beds.length>5);
    assert.deepEqual(gardenVerges([lane],800,-1000,200),beds);
    assert.deepEqual(gardenVerges([{...lane,y:1}],800,-1000,200),[]);
    assert.ok(beds.every(({x,z,s})=>x-s>800&&x+s<1000&&Math.abs(z+919)>s+.36));
    const {x,z,s}=beds[0];
    const fit=fitCanopiesNearRoads([lane,{k:'secondary',p:[[x,z-10],[x,z+10]]}],()=>.54);
    assert.equal(fit(x,z,s),0);
  });

  await t.test('both Durgam abutments match the elevation, width and fall of the road',async()=>{
    const {createDurgamBridge}=await load('civic-structures');
    const ground=(x,z)=>2+x*.002-z*.003;
    const bridge=createDurgamBridge(ground);
    const pavement=bridge.group.getObjectByName('Durgam carriageways');
    bridge.group.updateMatrixWorld();
    const p=pavement.geometry.getAttribute('position');
    const n=p.count/2;
    for(const start of [0,n])for(const i of [start,start+n-2]){
      assert.ok(Math.abs(Math.abs(p.getZ(i+1)-p.getZ(i))-.87)<1e-5);
      const a=new Vector3().fromBufferAttribute(p,i).applyMatrix4(pavement.matrixWorld);
      const b=new Vector3().fromBufferAttribute(p,i+1).applyMatrix4(pavement.matrixWorld);
      const m=a.lerp(b,.5);
      const approach=bridge.approachAt(m.x,m.z);
      assert.ok(Math.abs(m.y-approach.height)<1e-5);
      assert.ok(Math.abs(approach.mix-1)<1e-6);
      const along=new Vector3(Math.sign(p.getX(i)),0,0).applyQuaternion(bridge.group.quaternion);
      m.addScaledVector(along,.02);
      assert.ok(!bridge.coversRoad(m.x,m.z));
      assert.ok(bridge.approachAt(m.x,m.z).mix>.999);
    }
    // On the outside of the western bend both edges must descend together.
    const mixAt=z=>{
      const v=new Vector3(-25.75,0,z).applyMatrix4(bridge.group.matrixWorld);
      return bridge.approachAt(v.x,v.z)?.mix??0;
    };
    assert.ok(mixAt(3.41)>.2&&Math.abs(mixAt(3.39)-mixAt(3.41))<.01);
    const {northEast,southShore,westShore}=await load('durgam-waterfront-paths');
    assert.deepEqual(northEast.at(-1),southShore.at(-1));
    const inverse=bridge.group.matrixWorld.clone().invert();
    for(const shore of [northEast,southShore,westShore]){
      // Sweep the wider path and edging past both pier foundations.
      for(let i=1;i<shore.length;i++){
        const [a,b]=shore[i-1],[x,z]=shore[i];
        const steps=Math.ceil(Math.hypot(x-a,z-b)/.05);
        for(let j=0;j<=steps;j++){
          const local=new Vector3(a+(x-a)*j/steps,0,b+(z-b)*j/steps).applyMatrix4(inverse);
          const u=Math.max(0,Math.abs(Math.abs(local.x)-11.6925)-.68);
          const v=Math.max(0,Math.abs(local.z)-.88);
          assert.ok(Math.hypot(u,v)>.33,'lake path overlaps pier footing');
        }
      }
    }
    // The neighbouring road doesn't receive site lighting. No double
    // illumination or discontinuous alpha where the road resumes.
    assert.equal(pavement.material.userData.siteWash,false);
    const glow=bridge.group.getObjectByName('Lamp pools along the bridge deck').geometry;
    const vertices=glow.getAttribute('position'),rgba=glow.getAttribute('color');
    let joins=0;
    for(let i=0;i<vertices.count;i++)if(Math.abs(vertices.getX(i))>=21.749){
      assert.ok(rgba.getW(i)<.001);
      joins++;
    }
    assert.ok(joins>=4);
    bridge.setNight(true);
    assert.ok(bridge.group.getObjectByName('Cable fan, pylon and roadway lighting').visible);
    bridge.group.traverse(m=>{if(m.geometry){m.geometry.dispose();m.material.dispose();}});
  });
  await t.test('street garden walls and crowns fit the reserved clearance at either zoom',async()=>{
    const {regionalTrees}=await load('regional-trees');
    const trees=[{x:3,z:2,angle:.73,s:.73,kind:'verge'}];
    const gen=regionalTrees(trees,()=>0,true);
    let step=gen.next();
    while(!step.done)step=gen.next();
    assert.equal(step.value.children.length,2);
    step.value.traverse(mesh=>{
      if(!mesh.geometry)return;
      const p=mesh.geometry.getAttribute('position');
      for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))*.73*1.08<1);
      mesh.geometry.dispose();mesh.material.dispose();
    });
  });

  await t.test('street terraces prioritize focus and reuse one bounded mesh pair across a zoom reversal',()=>{
    const terraces=new StreetTerraces(),owner=new Group(),paint=new Color('#baad91');
    for(const x of [40,0]){
      const p=[[x,0],[x,2],[x+2,2],[x+2,0]];
      const plot={k:'yes',h:1,p};
      rememberTerrace(owner,plot,p,x+1,1,1.21,1,paint,12,1);
      rememberTerrace(owner,{...plot,holes:[p]},p,x+1,1,1.21,1,paint,12,1);
    }
    const screen=new Box3(new Vector3(-3,-2,-3),new Vector3(55,4,4));
    const draw=(time,span=16,moving=false)=>{
      if(span<61)terraces.consider(owner,screen,new Vector3(),time);
      return terraces.update(time,span,moving,()=>0);
    };
    draw(10,16,true);
    assert.equal(owner.children.length,0);
    draw(20);
    assert.equal(owner.children.length,2);
    const [roof,contact]=owner.children;
    assert.ok(roof.geometry.boundingSphere.center.x<3);
    assert.equal(contact.geometry.index.count,24);
    assert.equal(contact.material.depthWrite,false);
    const a=contact.geometry.getAttribute('position');
    for(let i=1;i<a.count;i+=2){
      const r=Math.hypot(a.getX(i)-a.getX(i-1),a.getZ(i)-a.getZ(i-1));
      assert.ok(r>0&&r<.15);
    }
    draw(40);
    assert.equal(owner.children.length,4);
    assert.equal(draw(300),false);
    assert.ok(owner.children.every(m=>m.visible));
    draw(400,90);
    assert.ok(owner.children.every(m=>!m.visible));
    draw(520);
    assert.equal(owner.children.length,4);
    assert.equal(owner.children[0],roof);
    assert.ok(owner.children.every(m=>m.visible));
    let released=0;
    for(const mesh of owner.children)mesh.geometry.addEventListener('dispose',()=>released++);
    draw(4000,90);
    assert.equal(owner.children.length,0);
    assert.equal(released,4);
    draw(4010);
    assert.equal(owner.children.length,2);
    assert.notEqual(owner.children[0],roof);
  });
});
