import test from 'node:test';
import assert from 'node:assert/strict';
import {Box3, Color, Group, ShaderLib, Vector2, Vector3} from 'three';
import {loadSource as load} from './load-source.mjs';

test('street artwork follows the host surfaces across zoom and lighting changes',async t=>{
  const {StreetTerraces,rememberTerrace}=await load('street-terraces');
  const {drawRoads,polygon,flyoverForks}=await load('map-geometry');
  const {gardenVerges,fitCanopiesNearRoads,sainikpuriGardens}=await load('map-road-canopies');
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

  await t.test('terraces add only roof geometry, never a floating skirt across lower windows',()=>{
    for(const reverse of [false,true]){
      const p=[[0,0],[0,2],[2,2],[2,0]];
      if(reverse)p.reverse();
      const lots=new StreetTerraces(),group=new Group();
      rememberTerrace(group,{k:'commercial',p,h:1},p,1,1,1.2,1,new Color('#d6af90'),12,3);
      lots.consider(group,new Box3(new Vector3(-4,-2,-4),new Vector3(4,3,4)),new Vector3(),20);
      lots.update(20,18,false);
      assert.equal(group.children.length,1);
      const vertices=group.children[0].geometry.getAttribute('position');
      assert.ok(vertices.count>0);
      for(let i=0;i<vertices.count;i++)assert.ok(vertices.getY(i)>=1.19);
    }
  });

  await t.test('paired road edges share a plate and markings retain their original material',()=>{
    const g=new Group(),c={value:1};
    const roads=[{k:'residential',p:[[0,0],[3,0],[5,2],[6,4]]},{k:'primary',p:[[0,10],[12,10]]}];
    for(const _ of drawRoads(roads,g,{streets:c,paths:c,markings:c},()=>0)){}
    const road=g.children.find(m=>m.name==='Road residential');
    const marks=g.children.find(m=>m.name==='Road lane markings');
    assert.ok(road&&marks);
    const {position,kerb}=g.children.find(m=>m.name==='Road shoulder').geometry.attributes;
    assert.equal(kerb.count,position.count);
    for(let i=0;i<kerb.count;i+=2){
      assert.equal(kerb.getX(i)+kerb.getX(i+1),0);
      assert.equal(kerb.getY(i)+kerb.getY(i+1),0);
      assert.equal(kerb.getW(i),kerb.getW(i+1));
      if(kerb.getW(i)>0)assert.ok(i>=2&&kerb.getW(i)>=kerb.getW(i-2));
    }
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
    const gardens=[...sainikpuriGardens(800,-1000,200)];
    assert.ok(gardens.filter(t=>Math.hypot(t.x-889,t.z+884)<10).length>75);
    assert.ok(gardens.every(({x,z})=>Math.abs((x-896.62)*.836+(z+883.37)*.548)>2.4||
      (z+883.37)*.836-(x-896.62)*.548< -1.7||(z+883.37)*.836-(x-896.62)*.548>3));
    assert.deepEqual([...sainikpuriGardens(0,0,200)],[]);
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

  await t.test('street terraces prioritize focus and reuse the same roof meshes across a zoom reversal',()=>{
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
      return terraces.update(time,span,moving);
    };
    draw(10,16,true);
    assert.equal(owner.children.length,0);
    draw(20);
    assert.equal(owner.children.length,1);
    const [roof]=owner.children;
    assert.ok(roof.geometry.boundingSphere.center.x<3);
    draw(40);
    assert.equal(owner.children.length,2);
    assert.equal(draw(300),false);
    assert.ok(owner.children.every(m=>m.visible));
    draw(400,90);
    assert.ok(owner.children.every(m=>!m.visible));
    draw(520);
    assert.equal(owner.children.length,2);
    assert.equal(owner.children[0],roof);
    assert.ok(owner.children.every(m=>m.visible));
    let released=0;
    for(const mesh of owner.children)mesh.geometry.addEventListener('dispose',()=>released++);
    draw(4000,90);
    assert.equal(owner.children.length,0);
    assert.equal(released,2);
    draw(4010);
    assert.equal(owner.children.length,1);
    assert.notEqual(owner.children[0],roof);
  });
});

test('planted entry courts stop at the kerb and leave neighbouring lots clear',async()=>{
  const {gardenEntry}=await load('street-drawing');
  const {RoadClearance}=await load('road-clearance');
  const home={p:[[895,-884],[897,-884],[897,-883],[895,-883]],h:1};
  const lots=new RoadClearance([home],()=>0);
  const court=roads=>gardenEntry(896,-883,0,1,2,.8,roads,lots);
  const straight=(_x,z)=>-882.2-z;
  assert.equal(court(straight),.94);
  assert.equal(court((x,z)=>straight(x,z)+(x-896)*.35),0);
  lots.add([{p:[[896.65,-882.9],[897,-882.9],[897,-882.5],[896.65,-882.5]],h:.4}]);
  assert.equal(court(straight),0);
});

test('individual crowns share a shadow across both detail levels and drop it at distance',async()=>{
  const {regionalTrees}=await load('regional-trees');
  const sun={offset:{value:{x:.6,y:.1}},strength:{value:.32}};
  const steps=regionalTrees([
    {x:896,z:-883,s:.42,h:.7,kind:'shade'},
    {x:897,z:-883,s:.26,kind:'understory'},
    {x:898,z:-883,s:.63,kind:'wood'},
  ],(x,z)=>.1*x-.04*z,true,sun);
  let state=steps.next();
  while(!state.done)state=steps.next();
  const group=state.value,shade=group.children.find(child=>child.geometry?.hasAttribute('sizeSlope'));
  assert.equal(shade.geometry.instanceCount,1);
  assert.equal(shade.geometry.index.count,6);
  const slope=shade.geometry.getAttribute('sizeSlope');
  assert.ok(Math.abs(slope.getY(0)-.1)<.0001&&Math.abs(slope.getZ(0)+.04)<.0001);
  const shader={...ShaderLib.basic,uniforms:{}};
  shade.material.onBeforeCompile(shader);
  assert.equal(shader.uniforms.shadowOffset,sun.offset);
  assert.equal(shader.uniforms.shadowStrength,sun.strength);
  group.userData.setTreeDetail(48,.75);
  assert.equal(shade.material.opacity,.75);
  group.userData.setTreeDetail(72,1);
  assert.ok(shade.material.opacity>0&&shade.material.opacity<1);
  group.userData.setTreeDetail(98,1);
  assert.equal(shade.visible,false);
  sun.strength.value=0;
  group.userData.setTreeDetail(24,1);
  assert.equal(shade.visible,false);
});

test('stationary zoom always finishes a building transition without flickering near the threshold',async()=>{
  const {siteDetailTarget}=await load('site-detail-fade');
  const target=(span,level)=>siteDetailTarget(span,22,42,level);
  for(const level of [0,.2,.5,.9,1]){
    assert.equal(target(22,level),1);
    assert.equal(target(42,level),0);
    assert.equal(target(30,level),1);
    assert.equal(target(39,level),0);
  }
  assert.equal(siteDetailTarget(43,24,48,0,true),1);
  assert.equal(siteDetailTarget(48,24,48,1,true),0);
  assert.equal(target(34,0),0);
  assert.equal(target(34,1),1);
  assert.equal(target(34.01,.8),1);
});

test('fast shadow roofs keep upward winding on either orientation of a surveyed quad',async()=>{
  const {appendSolarShadow}=await load('solar-shadow');
  const ring=[[1,1],[5,1],[4,3],[1,4]];
  for(const points of [ring,ring.slice().reverse()]){
    const batch={positions:[],projection:[]};
    appendSolarShadow(batch,points,2,[],0,true);
    appendSolarShadow(batch,points,3,[],0,true);
    assert.equal(batch.indices.length,60);
    for(let offset=0;offset<60;offset+=30){
      let area=0;
      for(let i=offset+24;i<offset+30;i+=3){
        const [a,b,c]=batch.indices.slice(i,i+3).map(index=>index*3);
        const p=batch.positions;
        const twice=(p[c]-p[a])*(p[b+2]-p[a+2])-(p[b]-p[a])*(p[c+2]-p[a+2]);
        assert.ok(twice>0);
        area+=twice;
      }
      assert.equal(area,17);
    }
  }
});

test('short reversals across a light atlas seam reuse the same upload',async()=>{
  const {SiteNightField}=await load('site-night-field');
  const field=new SiteNightField();
  const lamps=[{position:[0,1,0],range:6,power:20}];
  function render(x){
    field.begin(x,0,true);
    field.include(lamps);
    return field.finish();
  }
  assert.ok(render(-1));
  const intensity=field.sample(0,0);
  assert.ok(intensity>0);
  assert.equal(render(1),false);
  assert.equal(render(-2),false);
  assert.ok(render(100));
  assert.equal(field.sample(0,0),intensity);
  field.dispose();
});

test('a cancelled street redraw cannot reveal partial paving or replace a newer tile',async t=>{
  const {StreetDrawing}=await load('street-drawing');
  const {RoadClearance}=await load('road-clearance');
  // Force a single yield per tick, independent of the speed of this machine.
  let now=0;
  t.mock.method(performance,'now',()=>now+=10);
  const paint=new Proxy({},{get:()=>()=>paint});
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>paint})};
  t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
  const ring=[[0,0],[1,0],[1,1],[0,1]];
  const index=new RoadClearance([{p:ring,h:1}],()=>0);
  index.recordWall(ring);
  const tile=new Group(),target=new Vector3();
  tile.userData={streetBounds:[-25,-25,25,25],roadClearance:index,
    style:{mass:{visible:true},trees:{visible:false},roads:{streets:{value:1}}}};
  const drawing=new StreetDrawing();
  const step=(span=10)=>drawing.update([tile],target,span,1,()=>0,1,true);
  const visible=()=>drawing.group.children.filter(b=>b.visible);
  step();
  assert.ok(drawing.pending);
  assert.equal(visible().length,0);
  step();
  const [first]=visible();
  assert.equal(first.children[0].geometry.drawRange.count,24);
  index.recordWall(ring);
  step();
  assert.ok(drawing.pending);
  assert.deepEqual(visible(),[first]);
  step(45);
  assert.ok(!drawing.pending&&!drawing.group.visible);
  target.set(90,0,90);
  step();
  assert.ok(!drawing.pending&&drawing.group.visible);
  assert.equal(visible().length,1);
  assert.equal(visible()[0].children[0].geometry.drawRange.count,0);
  assert.equal(drawing.group.children.length,2);
});

test('cached shadow bounds enclose shader projections on slopes as the sun turns',async()=>{
  const {appendSolarShadow,buildSolarShadowGeometry,SolarShadowMesh,createSolarShadowMaterial}=await load('solar-shadow');
  const sun={offset:{value:new Vector2()},strength:{value:.3}};
  const batch={positions:[],projection:[]};
  appendSolarShadow(batch,[[0,0],[4,0],[4,3],[0,3]],3,[],0,true);
  const steps=buildSolarShadowGeometry(batch,{hasData:true,sampleSurface:(x,z)=>.32*x-.19*z});
  let next=steps.next();
  while(!next.done)next=steps.next();
  const {geometry,slope}=next.value;
  const mesh=new SolarShadowMesh(geometry,createSolarShadowMaterial(sun),sun,batch.maxHeight,slope);
  const {position,shadowSlope,shadowVertex}=geometry.attributes;
  const cached=mesh.boundingSphere;
  assert.ok(cached.radius<geometry.boundingSphere.radius*.25);
  for(const [x,z] of [[.15,.3],[11,-2],[-11,2],[-.1,-.9],[0,0]]){
    sun.offset.value.set(x,z);
    const bounds=mesh.boundingSphere;
    assert.equal(bounds,cached);
    for(let i=0;i<position.count;i++){
      const grade=new Vector2().fromBufferAttribute(shadowSlope,i);
      const shift=sun.offset.value.clone().multiplyScalar(shadowVertex.getX(i)/Math.max(.6,1+grade.dot(sun.offset.value)));
      shift.clampLength(0,22/(1+grade.length()));
      const point=new Vector3().fromBufferAttribute(position,i).add(new Vector3(shift.x,grade.dot(shift),shift.y));
      assert.ok(bounds.containsPoint(point));
      assert.ok(geometry.boundingSphere.containsPoint(point));
      assert.ok(mesh.projectedBounds.containsPoint(point));
    }
  }
  geometry.dispose();mesh.material.dispose();
});

test('angled slip roads meet the through lane without a square cap or an exposed pavement',async()=>{
  const {drawRoads}=await load('map-geometry');
  const {fitParallelRoads,pavementWidth}=await load('road-layout.mjs');
  const main={k:'secondary',p:[[-1181.11,-40.55],[-1169.29,-103.54]]};
  const ramp={k:'motorway_link',p:[[-1176.39,-65.48],[-1175.41,-66.88],[-1172.89,-69.41],[-1171.81,-70.91]]};
  const bridge={...ramp,y:1};
  const width=fitParallelRoads([main,ramp,bridge]);
  assert.equal(width(ramp),pavementWidth(ramp));
  assert.equal(width.linkMouths.has(bridge),false);
  const group=new Group();
  // Main and ramp can be in different draw batches.
  for(const _ of drawRoads([ramp],group,undefined,()=>0,undefined,undefined,width)){}
  for(const {geometry} of group.children){
    const p=geometry.attributes.position;
    for(const i of [0,1]){
      const across=(p.getX(i)+1181.11)*62.99+(p.getZ(i)+40.55)*11.82;
      assert.ok(Math.abs(across)/Math.hypot(62.99,11.82)<width(main)/2);
    }
    const last=p.count-1;
    assert.ok(Math.hypot(p.getX(last)-p.getX(last-1),p.getZ(last)-p.getZ(last-1))>1.2);
  }
});

test('both pavement and asphalt share a cross section at a split bend',async()=>{
  const {drawRoads}=await load('map-geometry');
  const {fitParallelRoads}=await load('road-layout.mjs');
  const a={k:'tertiary',p:[[-1.26,-.05],[0,0]]},b={k:'tertiary',p:[[-.05,-.9],[0,0]]};
  const roads=[a,b],width=fitParallelRoads(roads);
  const edge=road=>{
    const group=new Group();
    for(const _ of drawRoads([road],group,undefined,()=>0,undefined,undefined,width)){}
    return group.children.map(({geometry})=>{
      const p=geometry.attributes.position;
      return [p.count-2,p.count-1].map(i=>[p.getX(i),p.getZ(i)]).sort();
    });
  };
  assert.deepEqual(edge(a),edge(b));
  assert.equal(fitParallelRoads([...roads,{k:'primary',p:[[0,0],[2,0]]}]).corners.has(a.p[1]),false);
});

test('the slip road gathering stays grounded, separated and on the outer shoulder',async()=>{
  const {placedRiders}=await load('roadside-riders');
  const {roadSurfaceLift}=await load('map-geometry');
  const ground=(x,z)=>.035*x-.018*z;
  const {mesh,gather}=placedRiders(-1174.81,-68.12,ground);
  const lift=roadSurfaceLift({k:'motorway_link'})+.002;
  const p=mesh.geometry.attributes.position;
  assert.ok(p.count/3<2250);
  let lowest=Infinity;
  for(let i=0;i<p.count;i++)lowest=Math.min(lowest,p.getY(i)-ground(p.getX(i),p.getZ(i)));
  assert.ok(Math.abs(lowest)<1e-5);
  const people=new Set(),places=new Set();
  for(let frame=0;frame<600;frame++){
    const near=[];
    gather(frame/20,(x,y,z,yaw,stride,id)=>{
      assert.ok(Math.abs(y-ground(x,z)-lift)<1e-6);
      const side=((x+1175.41)*2.53+(z+66.88)*2.52)/Math.hypot(2.53,2.52);
      assert.ok(side<-.39&&side>-.615);
      assert.ok(near.every(([a,b])=>Math.hypot(a-x,b-z)>.078));
      assert.ok(Number.isFinite(yaw)&&Math.abs(stride)<=1);
      near.push([x,z]);people.add(id);places.add(x);
    });
    assert.equal(near.length,4);
  }
  assert.equal(people.size,4);
  assert.ok(places.size>40);
});
