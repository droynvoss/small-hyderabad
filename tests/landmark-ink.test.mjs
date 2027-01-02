import assert from 'node:assert/strict';
import {test} from 'node:test';
import {loadSource as load} from './load-source.mjs';

async function scene(){
  const {SiteArt}=await load('site-model-kit');
  const make=(batch=0,site={id:'sample',center:[0,0]})=>
    new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]},batch);
  return {make};
}

test('landmark strokes follow roof and courtyard boundaries without outlining triangle seams',async()=>{
  const {make}=await scene();
  for(const batch of [0,32]){
    const art=make(batch);
    art.box(1,1,1,1,1,0,'#fff',0,'architectural');
    art.prism([[0,0],[6,0],[6,4],[4,4],[4,6],[0,6]],0,3,'#fff','#eee',
      [[[1,1],[1,2],[2,2],[2,1]]],'architectural');
    const model=art.finish({value:1});
    const {geometry,material}=model.getObjectByName('architectural');
    const {faceInk,position}=geometry.attributes;
    assert.equal(faceInk.count,position.count);
    assert.match(material.customProgramCacheKey(),/landmark-ink/);
    const ids=geometry.index?.array??Array.from({length:position.count},(_,i)=>i);
    let rim=0,box=0;
    for(let i=0;i<ids.length;i+=3){
      const tri=ids.slice(i,i+3);
      if(!tri.every(j=>position.getY(j)===position.getY(tri[0])))continue;
      for(let j=0;j<3;j++){
        // The endpoints share a zero bit exactly on a painted edge.
        if((faceInk.getX(tri[j])|faceInk.getX(tri[(j+1)%3]))===15)continue;
        if(position.getY(tri[0])===3)rim++;
        else box++;
      }
    }
    assert.equal(rim,10);
    assert.equal(box,8);
    geometry.dispose();material.dispose();
  }
});

test('the Secretariat statue is a single finite, east-facing mesh on its plinth',async()=>{
  const {make}=await scene();
  const {heritageAdditionSites}=await load('heritage-addition-places');
  const {builders}=await load('heritage-addition-models');
  const site=heritageAdditionSites.find(s=>s.id==='telangana-thalli-statue');
  const art=make(0,site);
  for(const _ of builders[site.key](art)){}
  const model=art.finish({value:1});
  const figure=model.getObjectByName('telangana-thalli-figure');
  const {geometry}=figure;
  assert.ok(geometry.index&&geometry.index.count<90000);
  for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
  assert.ok(Math.abs(figure.rotation.y-site.angle)<.3);
  geometry.computeBoundingBox();
  const {min,max}=geometry.boundingBox;
  assert.ok(Math.abs(figure.position.y+min.y-.433)<.006);
  assert.ok(figure.position.y+max.y<site.lift);
  model.traverse(child=>{child.geometry?.dispose();child.material?.dispose()});
});

test('the Assembly tricolour is wind cloth with a pinned hoist and a free fly',async()=>{
  const {make}=await scene();
  const {civicAndSchoolBuilders}=await load('civic-and-school-models');
  const art=make(0,{id:'telangana-legislative-assembly',center:[31.48,37.32]});
  for(const _ of civicAndSchoolBuilders['civic:assembly'](art)){}
  const model=art.finish({value:1});
  const {geometry,material}=model.getObjectByName('flag-cloth');
  const {flagCoordinates:uv,flagDirection}=geometry.attributes;
  assert.equal(uv.count,flagDirection.count);
  assert.match(material.customProgramCacheKey(),/cloth-wind.*pigment-plate/);
  const edges=new Set();
  for(let i=0;i<uv.count;i++){
    assert.equal(uv.getW(i),1);
    edges.add(uv.getX(i));
  }
  assert.ok(edges.has(0)&&edges.has(1)&&edges.size>5);
  model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
});

test('each Hussain Sagar hull carries the same edge data underway and in a dock batch',async()=>{
  const {make}=await scene();
  const {passengerBoat,lakeHull}=await load('sagar-boats');
  const counts=new Set();
  for(const kind of ['launch','bhagmati','cruiser','speedboat']){
    const moving=passengerBoat(kind),art=make(8);
    art.coloredGeometry(lakeHull(kind));
    const docked=art.finish({value:1}).children[0];
    for(const {geometry,material} of [moving,docked]){
      const {faceInk,position}=geometry.attributes;
      assert.equal(faceInk.count,position.count);
      assert.ok(faceInk.array.some(n=>n!==15));
      assert.ok(position.array.every(Number.isFinite));
      assert.match(material.customProgramCacheKey(),/pigment-plate.*landmark-ink/);
      geometry.computeBoundingBox();
      geometry.dispose();material.dispose();
    }
    // Riders can sit higher than the speedboat windshield. The keel and
    // horizontal footprint must stay fixed when the boat is occupied.
    const a=moving.geometry.boundingBox,b=docked.geometry.boundingBox;
    assert.deepEqual(a.min,b.min);
    assert.equal(a.max.x,b.max.x);
    assert.equal(a.max.z,b.max.z);
    assert.equal(kind==='speedboat'?a.max.y>b.max.y:a.max.y===b.max.y,true);
    counts.add(moving.geometry.attributes.position.count);
  }
  assert.equal(counts.size,4);
});

test('TIMS keeps its light wells, east-facing sign and open divided approach',async()=>{
  const {make}=await scene();
  const {civicAndSchoolSites}=await load('civic-and-school-places');
  const {timsCampus}=await load('tims-campus');
  const site=civicAndSchoolSites.find(s=>s.id==='dr-mcr-tims-sanathnagar');
  const art=make(8,site);
  let wells=0;
  const prism=art.prism.bind(art);
  art.prism=(points,y,h,wall,roof,holes,finish)=>{
    if(h>4&&holes)wells+=holes.length;
    return prism(points,y,h,wall,roof,holes,finish);
  };
  for(const _ of timsCampus(art)){}
  assert.equal(wells,4);
  const sign=art.signs.find(s=>s.caption==='TIMS');
  assert.ok(sign && sign.a[0]>-291.55 && sign.b[0]===sign.a[0]);
  assert.ok(art.parkedVehicles.length>=12);
  art.signs=undefined;
  const model=art.finish({value:1});
  model.traverse(m=>{
    if(!m.isMesh)return;
    const p=m.geometry.attributes.position;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i)+site.center[0],z=p.getZ(i)+site.center[1];
      assert.ok(!(x>-284.4&&z>-456.87&&z< -455.46),'gate obstructed');
    }
    m.geometry.dispose();m.material.dispose();
  });
});

test('Erragadda hospital frontages and wooded grounds render together',async()=>{
  const {make}=await scene();
  const {civicAndSchoolSites}=await load('civic-and-school-places');
  const {erragaddaHealth}=await load('erragadda-health');
  for(const [key,caption,minTrees] of [['imh','IMH',250],['unani','NRIUMSD',40]]){
    const site=civicAndSchoolSites.find(s=>s.key==='civic:'+key);
    const art=make(8,site);
    let count=0;
    const plant=art.tree.bind(art);
    art.tree=(...args)=>{count++;return plant(...args)};
    for(const _ of erragaddaHealth(art,key)){}
    assert.ok(count>=minTrees);
    assert.ok(art.signs.some(s=>s.caption===caption));
    art.signs=undefined;
    const model=art.finish({value:1});
    assert.ok(model.getObjectByName('architectural'));
    model.traverse(m=>{
      if(!m.isMesh)return;
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      m.geometry.dispose();m.material.dispose();
    });
  }
});

test('circular plinths stroke the lip without inking the cap spokes in both batch modes',async()=>{
  const {make}=await scene();
  for(const size of [0,8]){
    const art=make(size);
    art.cylinder(0,0,2,.8,0,'#d2c09a',32);
    const model=art.finish({value:1});
    const {geometry,material}=model.getObjectByName('solid');
    const {position,faceInk}=geometry.attributes;
    const {ShaderLib}=await import('three');
    const shader={...ShaderLib.standard,uniforms:{}};
    material.onBeforeCompile(shader);
    assert.match(shader.fragmentShader,/float contour = unmarked/);
    let top=0;
    const index=geometry.index?.array??Array.from({length:position.count},(_,i)=>i);
    for(let i=0;i<index.length;i+=3){
      const tri=index.slice(i,i+3);
      if(!tri.every(j=>position.getY(j)>.79))continue;
      top++;
      for(const j of tri){
        const center=Math.hypot(position.getX(j),position.getZ(j))<.01;
        assert.equal(faceInk.getX(j),center?15:14);
      }
    }
    assert.equal(top,32);
    geometry.dispose();material.dispose();
  }
});

function clearance(x,z,line){
  let best=Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b;
    const u=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
    best=Math.min(best,Math.hypot(x-a-u*dx,z-b-u*dz));
  }
  return best;
}

test('ESIC keeps its approach roads and signed entrance free of structures and parked cars',async t=>{
  const {make}=await scene();
  const {metroNearbySites}=await load('metro-nearby-places');
  const {metroNearbyBuilders}=await load('metro-nearby-models');
  const {tile}=await import('../scripts/map-distribution.mjs');
  const {readFileSync}=await import('node:fs');
  const {pointInPolygon}=await import('../src/geo.mjs');
  const json=file=>JSON.parse(readFileSync(new URL('../src/'+file+'.json',import.meta.url)));
  const site=metroNearbySites.find(s=>s.id==='esic-sanathnagar');
  const {parts}=json('metro-nearby-survey').find(s=>s.id===site.id);
  const plan=json('esic-grounds');
  const roads=tile('tiles','-2_-3').roads.filter(r=>!r.y&&r.p.some(([x,z])=>x>=-287&&x<-246&&z<-458&&z>-495));
  assert.ok(roads.length>20);
  const art=make(8,site);
  for(const _ of metroNearbyBuilders[site.key](art)){}
  assert.ok(art.parkedVehicles.length>30);
  assert.ok(art.signs.some(s=>s.caption==='ESIC MEDICAL COLLEGE'));
  const checkRoad=(x,z,r)=>{
    for(const road of roads){
      const half=road.k==='trunk'?.56:road.k==='residential'?.27:road.k==='footway'?.09:.205;
      assert.ok(clearance(x,z,road.p)>half+r,'road conflict at '+[x,z]);
    }
  };
  const profile=json('metro-station-survey').stations['metro-esi-hospital']['metro-red'];
  const {stations}=json('../public/data/transit');
  const {p:[cx,cz],heading}=stations.find(s=>s.id==='metro-esi-hospital').platforms[0];
  const stairs=profile[3].filter(([u])=>u>0).map(([u,v,dir])=>[v,v+2.43*dir].map(t=>[
    cx+u*Math.cos(heading)+t*Math.sin(heading),cz+t*Math.cos(heading)-u*Math.sin(heading),
  ]));
  function checkStairs(x,z,r){
    for(const line of stairs)assert.ok(clearance(x,z,line)>.34+r,'stair conflict at '+[x,z]);
  }
  for(const line of [...plan.edges,plan.rail,...parts.map(p=>p.p)]){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i];
      for(let j=0;j<=50;j++){
        const u=x+(a-x)*j/50,v=z+(b-z)*j/50;
        checkRoad(u,v,.04);
        checkStairs(u,v,.055);
      }
    }
  }
  const items=plan.trees.map(([x,z,h])=>[x,z,h*.45]);
  for(const v of art.parkedVehicles)items.push([v.x,v.z,.24]);
  for(const [x,z,r] of items){
    checkRoad(x,z,r);
    checkStairs(x,z,r);
    for(const {p} of parts)assert.ok(!pointInPolygon(x,z,p)&&clearance(x,z,p)>r);
    for(const line of plan.edges)assert.ok(clearance(x,z,line)>r+.045,'boundary conflict at '+[x,z]);
  }
  art.signs=undefined;
  const model=art.finish({value:1});
  assert.match(model.getObjectByName('canopy').material.customProgramCacheKey(),/pigment-plate:foliage/);
  model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
});

test('Ambedkar garden entrances, railings and planting keep the walking and railway corridors open',async()=>{
  const {make}=await scene();
  const {districtHeritageSites,supersededHeritageFootprints}=await load('heritage-district-places');
  const {buildAmbedkar}=await load('heritage-district-lake');
  const {alignGardenWalk}=await load('infrastructure-places');
  const {toyRailCurve}=await load('infrastructure-paths');
  const {tile}=await import('../scripts/map-distribution.mjs');
  const {pointInPolygon}=await import('../src/geo.mjs');
  const site=districtHeritageSites.find(s=>s.key==='ambedkar'),art=make(0,site);
  const trees=[],paths=[],pads=[];
  art.audit={boundaries:[],drives:[]};
  art.tree=(x,z,h)=>trees.push([x,z,h*.42]);
  art.path=(line,width)=>paths.push({line,width});
  art.grade=ring=>pads.push(ring);
  for(const _ of buildAmbedkar(art,{},site,true)){}
  const [garden]=pads,{boundaries}=art.audit;
  assert.equal(boundaries.length,2);
  assert.ok(trees.length>=50,'tree count '+trees.length);
  const roads=tile('tiles','0_-1').roads.map(alignGardenWalk);
  const drive=roads.find(r=>r.k==='service'&&r.p[0][0]===43.85).p;
  const walk=roads.find(r=>r.k==='pedestrian'&&r.p[0][0]===42.66).p;
  const rail=toyRailCurve(()=>0).getSpacedPoints(1800).map(p=>[p.x,p.z]);
  for(const wall of boundaries)for(let i=1;i<wall.length;i++){
    const [a,b]=wall[i-1],[u,v]=wall[i];
    for(let j=0;j<=50;j++){
      const x=a+(u-a)*j/50,z=b+(v-b)*j/50;
      assert.ok(clearance(x,z,rail)>.30,'rail '+[x,z]);
      assert.ok(clearance(x,z,drive)>.28,'drive '+[x,z]);
      assert.ok(clearance(x,z,walk)>.18,'walk '+[x,z]);
      for(const {line,width} of paths)assert.ok(clearance(x,z,line)>width/2+.048,'fence '+[x,z]);
    }
  }
  for(const [x,z,r] of trees){
    assert.ok(pointInPolygon(x,z,garden));
    for(const wall of boundaries)assert.ok(clearance(x,z,wall)>r+.05);
    for(const {line,width} of paths)assert.ok(clearance(x,z,line)>r+width/2,'tree '+[x,z]);
  }
  for(const b of tile('buildings','0_-1').buildings){
    if(b.p.some(([x,z])=>pointInPolygon(x,z,garden)))assert.ok(supersededHeritageFootprints.has(b.id),b.id);
  }
  const exits=paths.filter(({line})=>clearance(...line[0],drive)<.21);
  assert.equal(exits.length,2);
  for(const {line} of paths.filter(p=>p.width>=.34)){
    for(const [x,z] of [line[0],line.at(-1)]){
      assert.ok(clearance(x,z,drive)<.21||pads.slice(1,4).some(p=>pointInPolygon(x,z,p))||
        paths.some(p=>p.line!==line&&clearance(x,z,p.line)<p.width/2),'unconnected '+[x,z]);
    }
  }
});

test('woodland planting is continuous at tile edges, repeatable and clear of holes',async()=>{
  const {woodlandIndex,plantWoodland}=await load('woodland');
  const {pointInPolygon}=await import('../src/geo.mjs');
  const {readFileSync}=await import('node:fs');
  const region=JSON.parse(readFileSync(new URL('../public/data/region.json',import.meta.url)));
  const size=region.meta.tileSize;
  for(const name of ['Dulepalli Reserved Forest','HMDA Urban Forest']){
    const area=region.parks.find(p=>p.n===name),index=woodlandIndex([area],size);
    const all=[];
    for(const [key,stands] of index){
      const [x,z]=key.split('_').map(i=>Number(i)*size);
      const points=[];
      for(const _ of plantWoodland(stands,x,z,size,points)){}
      assert.ok(points.every(p=>p.x>=x&&p.x<x+size&&p.z>=z&&p.z<z+size&&pointInPolygon(p.x,p.z,area.p)));
      all.push(...points);
    }
    const whole=[];
    for(const _ of plantWoodland(index.values().next().value,-400,-1800,1200,whole)){}
    const coords=points=>points.map(({x,z})=>x+','+z).sort();
    assert.ok(all.length>1800);
    assert.deepEqual(coords(all),coords(whole));
  }
  const hole=[[4,4],[16,4],[16,16],[4,16]],area={k:'wood',p:[[0,0],[20,0],[20,20],[0,20]],holes:[hole]};
  const trees=[];
  for(const _ of plantWoodland(woodlandIndex([area],20).get('0_0'),0,0,20,trees)){}
  assert.ok(trees.length>0&&trees.every(p=>!pointInPolygon(p.x,p.z,hole)));
});

test('canopies retain their position and fade across zoom without adding a pass at steady zoom',async()=>{
  const {regionalTrees}=await load('regional-trees');
  const gen=regionalTrees([{x:1,z:1,s:1.8,kind:'grove'}],()=>0,true);
  let result=gen.next();
  while(!result.done)result=gen.next();
  const group=result.value,[far,near]=group.children;
  const {setTreeDetail}=group.userData;
  for(const [span,a,b] of [[20,false,true],[60,true,true],[68,true,true],[100,true,false],[750,false,false]]){
    setTreeDetail(span,1);
    assert.deepEqual([far.visible,near.visible],[a,b]);
  }
  assert.deepEqual(far.children[0].instanceMatrix.array,near.children[0].instanceMatrix.array);
  for(const layer of [far,near]){
    const {geometry,material}=layer.children[0];
    assert.match(material.customProgramCacheKey(),/pigment-plate:foliage/);
    const p=geometry.getAttribute('position');
    assert.ok((geometry.index??p).count/3<=(layer===far?21:81));
    for(let i=0;i<p.count;i++)assert.ok(Math.hypot(p.getX(i),p.getZ(i))<=1);
    geometry.dispose();material.dispose();
  }
});

test('moored boats and lights follow their service independently of the pier',async()=>{
  const {make}=await scene();
  const {setMooredBoats,setModelNight}=await load('site-model-kit');
  const {boatService,lakeHull,runningLights}=await load('sagar-boats');
  const art=make();
  art.box(0,0,1,1,1,0,'#eee');
  for(const kind of ['launch','speedboat','cruiser','bhagmati']){
    art.moored(boatService(kind),()=>art.coloredGeometry(lakeHull(kind)));
    const lights=runningLights(kind);
    assert.equal(!!lights,kind==='launch'||kind==='speedboat');
    if(lights)art.moored('lights',()=>art.coloredGeometry(lights,'window-light'));
  }
  const model=art.finish({value:1});
  const check=(sunUp,lumbini,enabled,expected)=>{
    setMooredBoats(model,{sunUp,lumbini,lights:lumbini&&!sunUp},enabled);
    setModelNight(model,!sunUp);
    const seen=model.userData.moorings.filter(m=>m.mesh.visible).map(m=>m.hours);
    assert.deepEqual(seen.sort(),expected);
    assert.equal(model.children.filter(m=>m.visible).length,expected.length+1);
  };
  check(true,false,true,['sunUp']);
  check(true,true,true,['lumbini','sunUp']);
  check(false,true,true,['lights','lumbini']);
  check(false,false,true,[]);
  check(false,true,false,[]);
  model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
});

test('repeated rotated boxes keep their winding, lighting and ink across a packed chunk boundary',async()=>{
  const {make}=await scene();
  const T=await import('three');
  for(const batch of [0,32]){
    const art=make(batch,{id:'sample',center:[1200,-730]});
    const template=new T.BoxGeometry(.73,.58,.22).rotateY(.47).translate(1201.3,.29,-729.5);
    for(let i=0;i<65;i++)art.box(1201.3,-729.5,.73,.22,.58,0,'#4a6781',.47,'glass');
    const model=art.finish({value:1});
    const {geometry}=model.getObjectByName('glass');
    const {position,normal,roomLight,faceInk,color}=geometry.attributes;
    assert.equal((geometry.index??position).count,65*36);
    for(const box of [0,63,64])for(let i=0;i<36;i++){
      const v=geometry.index?.getX(36*box+i)??36*box+i;
      const j=template.index.getX(i),p=template.attributes.position,n=template.attributes.normal;
      assert.deepEqual([position.getX(v),position.getY(v),position.getZ(v)],[p.getX(j)-1200,p.getY(j),p.getZ(j)+730]);
      for(let axis=0;axis<3;axis++){
        const expected=n.array[3*j+axis];
        // Exact stored components for both the indexed and non-indexed paths.
        assert.equal(normal.array[3*v+axis],normal.normalized?Math.round(127*expected)||0:expected);
      }
      assert.equal(roomLight.array[v],18);
      const red=Math.fround(new T.Color('#4a6781').r);
      assert.equal(color.array[3*v],color.normalized?Math.round(red*65535):red);
      assert.equal(faceInk.getX(v),faceInk.getX(geometry.index?.getX(i)??i));
    }
    template.dispose();
    model.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});
  }
});

test('map batches match Three normals and both bounds for flat and shared vertices',async()=>{
  const {batchBounds,batchNormals}=await load('batch-geometry');
  const T=await import('three');
  for(const index of [null,[0,1,2,1,3,2,0,0,4],[]]){
    const positions=[-13.2,2.3,-8, 0,0,0, 4,.5,2, 4,3,-8, 4,3,-8, 4,3,-8];
    const batch=new T.BufferGeometry();
    batch.setAttribute('position',new T.Float32BufferAttribute(index?.length===0?[]:positions,3));
    if(index)batch.setIndex(index);
    const reference=batch.clone();
    reference.computeBoundingBox();
    reference.computeBoundingSphere();
    reference.computeVertexNormals();
    batchBounds(batch);
    batchNormals(batch);
    assert.deepEqual(batch.attributes.normal.array,reference.attributes.normal.array);
    assert.ok(batch.boundingBox.equals(reference.boundingBox));
    assert.ok(batch.boundingSphere.equals(reference.boundingSphere));
  }
});

test('large surfaces pack in slices without moving vertices, changing ink or clipping HDR',async()=>{
  const {compactSurface}=await load('batch-geometry');
  const T=await import('three');
  const geometry=new T.BufferGeometry();
  const count=36000;
  const position=new T.BufferAttribute(new Float32Array(count*3),3);
  const ink=new T.BufferAttribute(new Uint8Array(count),1);
  geometry.setAttribute('position',position);
  geometry.setAttribute('faceInk',ink);
  const n=new T.BufferAttribute(new Float32Array(count*3).fill(-.57735),3);
  const c=new T.BufferAttribute(new Float32Array(count*3).fill(.015),3);
  geometry.setAttribute('normal',n);
  geometry.setAttribute('color',c);
  const steps=compactSurface(geometry);
  assert.equal(steps.next().done,false);
  assert.equal(geometry.attributes.normal,n);
  assert.equal(steps.next().done,true);
  const {normal,color}=geometry.attributes;
  assert.equal(geometry.attributes.position,position);
  assert.equal(geometry.attributes.faceInk,ink);
  assert.equal(normal.array.byteLength+color.array.byteLength,count*9);
  for(const i of [0,count-1]){
    assert.ok(Math.abs(normal.getX(i)-n.getX(i))<=.5/127);
    assert.ok(Math.abs(color.getZ(i)-c.getZ(i))<=.5/65535);
  }
  geometry.setAttribute('normal',n);
  geometry.setAttribute('color',c);
  c.setX(count-1,1.5);
  for(const _ of compactSurface(geometry)){}
  assert.equal(geometry.attributes.color,c);
});
