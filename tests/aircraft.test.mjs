import { drawAirlineArt } from '../src/airline-art.ts';
import { sourceFor } from '../src/airframe-mesh.ts';
import { displayAirframe } from '../src/aircraft-kind.ts';
import { spinRotors } from '../src/helicopter-model.ts';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { createCanvas, Path2D } from '@napi-rs/canvas';
import { maintenanceStands, rgiaDisplayStands, rgiaTerminalParking } from '../src/rgia-layout.ts';
import { airlineLivery, isFreighter, paintAircraft } from '../src/aircraft-livery.ts';
import { parseFlightSnapshot } from '../api/live-flights.mjs';
import { spinSkyhawkPropeller } from '../src/light-aircraft.ts';
import { loadAirframeMeshes, aircraftExtent, aircraftTypeName, createMaintenanceAircraft, createObservedAircraft, createPaintedAircraft, createStoredKingfisherGeometry, standDimensions } from '../src/observed-aircraft.ts';

async function loadMeshes(t){
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)));
  await loadAirframeMeshes();
}

async function loadPaintedMeshes(t){
  await loadMeshes(t);
  globalThis.document={createElement:()=>createCanvas(1,1)};
  globalThis.Path2D=Path2D;
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D;});
}

const flights=[
  ['A20N','IGO','6E','IndiGo'],['A21N','AIC','AI','Air India'],['B738','AXB','IX','Air India Express'],
  ['B38M','AKJ','QP','Akasa Air'],['B77W','UAE','EK','Emirates'],['B789','ETD','EY','Etihad Airways'],
  ['A359','QTR','QR','Qatar Airways'],['A35K','SIA','SQ','Singapore Airlines'],['E145','SDG','S5','Star Air'],
  ['AT76','IGO','6E','IndiGo'],['E75L','SDG','S5','Star Air'],['A388','UAE','EK','Emirates'],
];

test('E-Jet reports resolve to a shared mesh with variant-specific dimensions',async t=>{
  await loadMeshes(t);
  for(const [name,types] of [['E170',['E170','E70']],['E175',['E175','E75S','E75L','E75','E7W']],
    ['E190',['E190','E90']],['E195',['E195','E95']]]){
    for(const type of types){
      assert.equal(aircraftTypeName(type),'Embraer '+name);
      const {geometry,material}=createObservedAircraft(type);
      assert.equal(geometry.userData.source,'E175',type);
      const {min,max}=geometry.boundingBox;
      if(name==='E175')assert.ok(Math.abs((max.x-min.x)/(max.z-min.z)-(type==='E75S'?26:28.65)/31.68)<.02,type);
      geometry.dispose();
      material.dispose();
    }
  }
});

test('RGIA fleet keeps both sets of recessed panes and one fin through repaint and gear changes',async t=>{
  await loadPaintedMeshes(t);
  for(const [type,icao,iata,name] of flights){
    assert.equal(airlineLivery(icao+'123').airline,name);
    assert.equal(airlineLivery(iata+' 123').airline,name);
    const cruise=createObservedAircraft(type),parked=createObservedAircraft(type,true);
    assert.ok(parked.geometry.boundingBox.min.y<cruise.geometry.boundingBox.min.y,type);
    for(const model of [cruise,parked]){
      const {geometry,material}=model;
      const {position,color}=geometry.attributes;
      const {sections,airframe}=geometry.userData;
      const original=color.array.slice();
      paintAircraft(geometry,icao,material);
      const {uv}=geometry.attributes;
      assert.equal(uv.count,position.count,type);
      assert.ok(uv.array.every(n=>n>=0&&n<=1),type);
      assert.deepEqual(sections.filter(s=>s.part==='fin').map(s=>s.side),[1,-1]);
      for(const {part,start,count,side} of sections){
        if(part==='glass'){
          const z=new Set();
          for(let i=start;i<start+count;i++){
            assert.equal(color.getX(i),original[i*3],`${type} painted over glass`);
            if(position.getX(i)*side>airframe.radius*.7)z.add(Math.round(position.getZ(i)/airframe.half*30));
          }
          assert.ok(z.size>15,`${type} missing cabin windows on side ${side}`);
        }
        if(part==='fin')for(let i=start;i<start+count;i++){
          assert.ok(Math.abs(position.getX(i))<airframe.radius*.16,`${type} off-center fin`);
          assert.ok(side===1?uv.getY(i)>.5:uv.getY(i)<.5,`${type} wrong atlas side`);
        }
      }
    }
    assert.ok(cruise.material.map);
    assert.equal(cruise.material.map,parked.material.map);
    let releases=0;
    cruise.material.map.addEventListener('dispose',()=>releases++);
    cruise.material.dispose();
    assert.equal(releases,0);
    parked.material.dispose();
    assert.equal(releases,1);
  }
});

test('RGIA carriers share a two-sided paint texture without adding another skin',async t=>{
  const fleet=[
    ['A20N','AIC','AI','Air India'],
    ['B38M','AKJ','QP','Akasa Air'],
    ['B738','SEJ','SG','SpiceJet'],
    ['A21N','IGO','6E','IndiGo'],
    ['B38M','AXB','IX','Air India Express'],
    ['AT76','GOA','IC','FLY91'],
    ['AT76','LLR','9I','Alliance Air'],
    ['E75L','SDG','S5','Star Air'],
    ['B77W','UAE','EK','Emirates'],
    ['B789','ETD','EY','Etihad Airways'],
    ['A359','QTR','QR','Qatar Airways'],
    ['A359','SIA','SQ','Singapore Airlines'],
    ['A20N','GFA','GF','Gulf Air'],
    ['B788','THA','TG','Thai Airways'],
    ['B788','ETH','ET','Ethiopian Airlines'],
    ['B789','DLH','LH','Lufthansa'],
    ['A333','CPA','CX','Cathay Pacific'],
    ['A20N','JZR','J9','Jazeera Airways'],
    ['A20N','KAC','KU','Kuwait Airways'],
    ['A320','AXM','AK','AirAsia'],
    ['B738','MAS','MH','Malaysia Airlines'],
    ['B789','KLM','KL','KLM'],
    ['A20N','OMS','OV','SalamAir'],
    ['A20N','FAD','F3','flyadeal'],
    ['A20N','KNE','XY','flynas'],
    ['B77W','SVA','SV','Saudia'],
    ['A333','ALK','UL','SriLankan Airlines'],
    ['B738','NOK','DD','Nok Air'],
    ['A320','AIQ','FD','Thai AirAsia'],
    ['B38M','FDB','FZ','flydubai'],
    ['A320','ABY','G9','Air Arabia'],
    ['B788','BAW','BA','British Airways'],
    ['A20N','MFX','C6','Centrum Air'],
    ['A321','HVN','VN','Vietnam Airlines'],
    ['A321','VJC','VJ','VietJet Air'],
    ['B38M','OMA','WY','Oman Air'],
    ['B77L','THY','TK','Turkish Airlines'],
    ['B77L','GEC','-','Lufthansa Cargo'],
    ['B77L','BOX','3S','AeroLogic'],
    ['A333','BCS','QY','DHL Express'],
    ['A332','HKC','RH','Hong Kong Air Cargo'],
    ['B763','DHK','D0','DHL Express'],
    ['B752','BDA','BZ','Blue Dart Aviation'],
    ['B738','FQA','QO','Quikjet Cargo'],
  ];
  await loadPaintedMeshes(t);
  for(const [type,icao,iata,name] of fleet){
    assert.equal(airlineLivery(icao+'123')?.airline,name);
    if(iata!=='-')assert.equal(airlineLivery(iata+' 123')?.airline,name);
    const models=[createPaintedAircraft(type,false,icao+'123'),createPaintedAircraft(type,true,icao)];
    const skin=models[0].geometry.attributes.position.array;
    assert.deepEqual(models[1].geometry.attributes.position.array.subarray(0,skin.length),skin,name);
    for(const {geometry,material} of models){
      const vertices=geometry.attributes.position.count;
      assert.ok(geometry.userData.source,name);
      assert.equal(geometry.userData.source,sourceFor(type),name);
      assert.equal(geometry.attributes.uv.count,vertices,name);
      assert.ok(geometry.attributes.uv.array.every(v=>v>=0&&v<=1),name);
      assert.ok(material.map,name);
      assert.equal(material.map,models[0].material.map,name);
    }
    const ctx=models[0].material.map.image.getContext('2d');
    // Both strips must have ink in the forward cabin, with readable lettering on each side.
    const strips=[0,256].map(y=>ctx.getImageData(120,y+157,370,48).data);
    for(const strip of strips)assert.ok(strip.some(v=>v<190),name);
    assert.ok(strips[0].some((v,i)=>v!==strips[1][i]),name);
    for(const {geometry,material} of models){
      material.dispose();
      geometry.dispose();
    }
  }
});

test('RGIA stands use current operators and keep maintenance exhibits separate',async t=>{
  await loadPaintedMeshes(t);
  for(const code of ['JAI','IAC','KFR'])assert.equal(airlineLivery(code),undefined);
  const stands=[...rgiaTerminalParking.map(({type,airline})=>[type,airline]),
    ...rgiaDisplayStands.flatMap(({aircraft})=>aircraft?[aircraft]:[])];
  for(const [type,operator] of stands){
    assert.ok(airlineLivery(operator),operator);
    const {geometry,material}=createPaintedAircraft(type,true,operator);
    assert.ok(sourceFor(type),type);
    assert.equal(geometry.userData.source,sourceFor(type),type);
    assert.ok(material.map,operator);
    assert.deepEqual(geometry.userData.sections.filter(s=>s.part==='fin').map(s=>s.side),[1,-1]);
    material.dispose();
    geometry.dispose();
  }

  const active=createPaintedAircraft('B738',true,'SEJ');
  for(const [i,{p,aircraft:[type,finish]}] of maintenanceStands.entries()){
    const model=createMaintenanceAircraft(type,finish);
    assert.ok(model.material.map,finish);
    assert.notEqual(model.material.map,active.material.map);
    assert.equal(model.lights.visible,false);
    const {wing,half}=standDimensions(type);
    assert.ok(p[0]+wing < -137.375 && p[1]+half < 1902.1,finish+' outside maintenance bay');
    for(const other of maintenanceStands.slice(0,i)){
      assert.ok(Math.abs(p[0]-other.p[0])>wing+standDimensions(other.aircraft[0]).wing,finish);
    }
    model.material.dispose();
    model.geometry.dispose();
  }
  active.material.dispose();
  active.geometry.dispose();
});

test('domestic equipment fallback keeps cargo windowless and the Q400 distinct from the ATR',async t=>{
  await loadMeshes(t);
  for(const ground of [false,true]){
    const flight=displayAirframe({route:{origin:{code:'HYD'},destination:{code:'DEL'}}});
    for(const [type,operator,source,passenger] of [[flight,'BDA123','A321',false],[flight,'IGO123','A321',true],
      ['DH4','SEJ123','DH8D',true],['Q400','SEJ','DH8D',true],['AT76','LLR','AT72',true]]){
      const {geometry,material}=createPaintedAircraft(type,ground,operator);
      assert.equal(geometry.userData.source,source);
      const {position}=geometry.attributes;
      for(const section of geometry.userData.sections.filter(s=>s.part==='glass')){
        let cabin=false;
        for(let i=section.start;i<section.start+section.count;i++)if(position.getZ(i)<0)cabin=true;
        assert.equal(cabin,passenger,type);
      }
      material.dispose();
      geometry.dispose();
    }
  }
});

test('only reported aircraft types identify models, independent of registration or callsign',()=>{
  const now=Date.now();
  const row={hex:'000001',lat:17.45,lon:78.46,seen_pos:1,gs:100,alt_geom:3900};
  const parse=fields=>parseFlightSnapshot({now,ac:[{...row,...fields}]},now).flights[0];
  for(const flight of ['PRIVATE','VT-XYZ','LOCAL123',undefined]){
    for(const t of ['LJ40','C172','E35L','H160','C550','BE20']){
      const f=parse({flight,r:'VT-ABC',t:t.toLowerCase()});
      assert.equal(f.aircraftType,t);
      assert.equal(displayAirframe(f),t);
      assert.ok(!('r' in f)&&!('registration' in f));
    }
    for(const t of [undefined,'ZZZZ','UNKN'])assert.equal(parse({flight,r:'VT-ABC',t}).aircraftType,null);
  }
  assert.equal(aircraftTypeName('E35L'),'Embraer Legacy 600/650');
  assert.equal(aircraftTypeName('C172'),'Cessna 172 Skyhawk');
  assert.equal(aircraftTypeName('LJ40'),'Learjet 40');
});

test('Legacy has two rear engines and retractable gear, trainers retain wheels and spin their prop',async t=>{
  await loadPaintedMeshes(t);
  const jet=createObservedAircraft('E35L'),landed=createObservedAircraft('E35L',true);
  paintAircraft(jet.geometry,'PRIVATE',jet.material);
  paintAircraft(landed.geometry,'OTHER',landed.material);
  assert.ok(jet.material.map&&jet.material.map===landed.material.map);
  const p=jet.geometry.attributes.position;
  assert.ok(jet.geometry.attributes.uv.array.every(n=>n>=0&&n<=1));
  const engines=jet.geometry.userData.sections.filter(s=>s.part==='engine');
  assert.equal(engines.length,2);
  for(const {start,count,side} of engines){
    for(let i=start;i<start+count;i++)assert.ok(p.getZ(i)<0&&side*p.getX(i)>0);
  }
  assert.ok(landed.geometry.boundingBox.min.y<jet.geometry.boundingBox.min.y);
  for(const type of ['C152','C172','C182']){
    const air=createObservedAircraft(type),ground=createObservedAircraft(type,true);
    assert.equal(air.geometry.boundingBox.min.y,ground.geometry.boundingBox.min.y);
    const rotor=air.children.find(child=>child.isMesh);
    assert.ok(rotor);
    const angle=rotor.rotation.z;
    spinSkyhawkPropeller(air,1);
    assert.notEqual(angle,rotor.rotation.z);
    let disposed=false;
    rotor.geometry.addEventListener('dispose',()=>{disposed=true;});
    air.geometry.dispose();
    assert.ok(disposed);
    ground.geometry.dispose();
  }
  jet.material.dispose();
  landed.material.dispose();
});

test('a partial observation preserves a direct type for the same track',()=>{
  const now=Date.now();
  const base={hex:'000001',lat:17.45,lon:78.46,seen_pos:1,gs:109,alt_geom:2600};
  const parse=(...fixes)=>parseFlightSnapshot({now,ac:fixes.map(f=>({...base,...f}))},now).flights[0];
  const direct={t:'a139',seen_pos:5},blank={category:'a7'};
  for(const f of [parse(blank,direct),parse(direct,blank)]){
    assert.equal(f.aircraftType,'A139');
    assert.equal(f.category,'A7');
    assert.equal(f.observedAt,now-1000);
  }
});

test('category and local silhouette fallbacks do not invent type metadata',()=>{
  const local={lat:17.45,lon:78.46,altitudeMeters:792,speedKnots:109,callsign:'VTXYZ',aircraftType:null};
  for(const [category,expected] of [['A7','HELI'],['A1','C172'],['A2','E35L'],['A3',null]]){
    const f={...local,category};
    assert.equal(displayAirframe(f),expected);
    assert.equal(f.aircraftType,null);
  }
  assert.equal(displayAirframe(local),'C172');
  assert.equal(displayAirframe({...local,speedKnots:6},'C172'),'C172');
  assert.equal(displayAirframe({...local,altitudeMeters:5000}),null);
  assert.equal(displayAirframe({...local,callsign:'LOCAL1'}),displayAirframe(local));
  assert.equal(displayAirframe({...local,route:{}}),null);
  assert.equal(displayAirframe({...local,lat:17.24}),null);
});

test('H160 has finite geometry, retractable wheels and two independent disposable rotors',()=>{
  assert.equal(aircraftTypeName('H160'),'Airbus H160B');
  const model=createObservedAircraft('H160'),ground=createObservedAircraft('H160',true);
  assert.ok(model.geometry.userData.rotorcraft);
  assert.ok(ground.geometry.boundingBox.min.y<model.geometry.boundingBox.min.y);
  const rotors=model.children.filter(child=>child.isMesh);
  assert.equal(rotors.length,2);
  let disposed=0;
  for(const part of [model,...rotors])assert.ok(part.geometry.attributes.position.array.every(Number.isFinite));
  for(const r of rotors)r.geometry.addEventListener('dispose',()=>disposed++);
  spinRotors(model,1);
  assert.ok(rotors.every(r=>r.rotation.y));
  assert.notEqual(rotors[0].rotation.y,rotors[1].rotation.y);
  model.geometry.dispose();
  assert.equal(disposed,2);
  ground.geometry.dispose();
});

test('Learjets have variant-specific length, span and retractable landing gear',async t=>{
  await loadMeshes(t);
  const near=(v,metres)=>assert.ok(Math.abs(v/.109-metres)<.015,metres+' m');
  for(const [type,length,span] of [['LJ40',17.18,14.58],['LJ45',17.77,14.58],['LJ70',17.18,15.56],['LJ75',17.77,15.56]]){
    const air=createObservedAircraft(type),landed=createObservedAircraft(type,true);
    const {min,max}=landed.geometry.boundingBox;
    assert.equal(aircraftTypeName(type),'Learjet '+type.slice(2));
    assert.equal(air.geometry.userData.airframe.engines,'rear');
    assert.equal(air.geometry.userData.source,'LJ45');
    near(max.z-min.z,length);
    near(max.x-min.x,span);
    near(max.y-min.y,4.39);
    assert.ok(air.geometry.boundingBox.min.y>min.y);
    for(const model of [air,landed]){
      assert.ok(model.geometry.attributes.position.array.every(Number.isFinite));
      model.geometry.dispose();
      model.material.dispose();
      model.lights.geometry.dispose();
      model.lights.material.dispose();
    }
  }
});

test('executive aircraft use sourced meshes with finite paint coordinates on both sides',async t=>{
  await loadPaintedMeshes(t);
  for(const [code,source] of Object.entries({LJ40:'LJ45',H25B:'H25B',C550:'C550',C525:'C550',
    CL60:'CRJ2',GLF5:'CRJ2',BE20:'BE20',B350:'BE20',E35L:'E35L'})){
    const model=createObservedAircraft(code,true);
    const {geometry,material}=model;
    assert.equal(geometry.userData.source,source,code);
    paintAircraft(geometry,null,material);
    const other=createObservedAircraft(code);
    paintAircraft(other.geometry,'IGO123',other.material);
    assert.equal(other.material.map,material.map,code+' should reuse family paint');
    other.material.dispose();
    other.geometry.dispose();
    other.lights.geometry.dispose();
    other.lights.material.dispose();
    assert.ok(material.map,code);
    assert.ok(geometry.attributes.uv.array.every(n=>Number.isFinite(n)&&n>=0&&n<=1),code);
    // Each glazing patch must span the light edge and dark center on
    // both sides, including the mirrored indices of stretched variants.
    const {uv}=geometry.attributes;
    const canvas=material.map.image;
    const ctx=canvas.getContext('2d');
    for(const side of [-1,1])for(const part of ['glass','pane']){
      const {start,count}=geometry.userData.sections.find(s=>s.side===side&&s.part===part);
      let left=1,right=0,low=1,high=0;
      for(let i=start;i<start+count;i++){
        left=Math.min(left,uv.getX(i));
        right=Math.max(right,uv.getX(i));
        low=Math.min(low,uv.getY(i));
        high=Math.max(high,uv.getY(i));
      }
      const red=(x,y)=>ctx.getImageData((left+(right-left)*x)*canvas.width,
        (1-low-(high-low)*y)*canvas.height,1,1).data[0];
      assert.ok(red(.25,.5)<110,code+' '+part+' missing glass');
      assert.ok(red(.04,.06)>200,code+' '+part+' missing surround');
      if(part==='glass')assert.ok(red(.75,.5)<110,code+' missing side windshield');
    }
    for(const side of [-1,1])for(const part of ['engine','fan','fin','wing']){
      assert.ok(geometry.userData.sections.some(s=>s.side===side&&s.part===part&&s.count>0),code+' '+part);
    }
    geometry.dispose();
    material.dispose();
    model.lights.geometry.dispose();
    model.lights.material.dispose();
  }
});

test('narrowbody paint stays continuous across the fin and each wing has one tip assembly',async t=>{
  await loadPaintedMeshes(t);
  for(const type of ['B737','B738','B38M','A321','A21N','A20N']){
    const model=createObservedAircraft(type);
    const {geometry,material}=model;
    paintAircraft(geometry,type.startsWith('B')?'AXB123':'IGO123',material);
    const {position:p,uv}=geometry.attributes;
    const {sections,airframe:{center,radius,half,span}}=geometry.userData;
    assert.ok(aircraftExtent(model)>=Math.max(half,span)-.01,type);
    for(const side of [1,-1]){
      const onSide=sections.filter(s=>s.side===side);
      for(const part of ['body','fin']){
        assert.equal(onSide.filter(s=>s.part===part).length,1);
        const {start,count}=onSide.find(s=>s.part===part);
        for(let i=start;i<start+count;i++){
          const x=Math.max(2,Math.min(2046,1024*(1-p.getZ(i)/half)));
          const y=Math.max(4,Math.min(508,390-80*(p.getY(i)-center)/radius));
          assert.ok(Math.abs(uv.getX(i)*2048-x)<.001&&
            Math.abs((1-uv.getY(i))*1024-(side===1?0:512)-y)<.001,type+' disconnected tail');
        }
      }
      if(type==='A321'||type==='A21N'){
        const tips=onSide.filter(s=>s.part==='tip');
        assert.equal(tips.length,1,type);
        const {start,count}=tips[0];
        let bottom=Infinity,top=-Infinity;
        for(let i=start;i<start+count;i++){
          assert.ok(p.getX(i)*side>=span*.94,type);
          bottom=Math.min(bottom,p.getY(i));top=Math.max(top,p.getY(i));
        }
        assert.equal(bottom>center,type==='A21N','only the classic fence extends downwards');
        assert.equal(top>center+radius,type==='A21N','only the neo has a tall blade');
      }
    }
    geometry.dispose();material.dispose();
    model.lights.geometry.dispose();model.lights.material.dispose();
  }
});

test('A330 cargo operators omit cabin rows without losing the windshield or gear',()=>{
  for(const [type,code] of [['A333','BCS694'],['A332','HKC541'],['A332','RH722'],['A333','QY110']]){
    assert.ok(isFreighter(code));
    const count=(gear,freight)=>createObservedAircraft(type,gear,freight).geometry.attributes.position.count;
    assert.ok(count(false,true)<count(false,false));
    assert.ok(count(true,true)>count(false,true));
    assert.equal(count(true,false)-count(true,true),count(false,false)-count(false,true));
  }
  assert.equal(isFreighter('CPA541'),false);
});

test('RGIA freighters retain cockpit glazing, clear nearby stands and stop at their nose wheels',async t=>{
  await loadMeshes(t);
  const freight=rgiaDisplayStands.filter(s=>isFreighter(s.aircraft?.[1]));
  assert.deepEqual(freight.map(s=>s.aircraft[1]).sort(),['BDA','BOX','FQA','GEC']);
  for(const {aircraft:[type,operator],p} of freight){
    const {geometry,material}=createObservedAircraft(type,true,isFreighter(operator+'123'));
    const {half,wing,noseWheel}=standDimensions(type);
    const pos=geometry.attributes.position;
    const glass=geometry.userData.sections.filter(s=>s.part==='glass');
    assert.ok(glass.length>0);
    for(const {start,count} of glass)for(let i=start;i<start+count;i++){
      assert.ok(pos.getZ(i)>half*.6,operator+' has passenger windows');
    }
    const ground=geometry.boundingBox.min.y;
    let nose=false;
    for(let i=0;i<pos.count;i++){
      if(Math.abs(pos.getY(i)-ground)<.001&&Math.abs(pos.getZ(i)-noseWheel)<.002)nose=true;
    }
    assert.ok(nose,operator+' nose wheel');
    for(const {p:other,aircraft} of rgiaDisplayStands){
      if(other===p||!aircraft)continue;
      assert.ok(Math.hypot(other[0]-p[0],other[1]-p[1])>wing+standDimensions(aircraft[0]).wing,operator+' wing clearance');
    }
    geometry.dispose();material.dispose();
  }
  for(const operator of ['IGO','AIC','DLH','AXB'])assert.equal(isFreighter(operator+'123'),false);
});

test('the stored Kingfisher keeps the flying AT75 mesh and omits just its propellers',async t=>{
  await loadMeshes(t);
  const {geometry,material}=createObservedAircraft('AT75'),stored=createStoredKingfisherGeometry();
  assert.equal(stored.userData.source,'AT72');
  assert.equal(stored.userData.source,geometry.userData.source);
  assert.deepEqual(stored.userData.sections,geometry.userData.sections);
  const parts=geometry.userData.sections;
  const removed=parts.filter(s=>s.part==='fan').reduce((sum,s)=>sum+s.count,0);
  assert.ok(removed>0);
  assert.equal(stored.index.count,geometry.attributes.position.count-removed);
  for(const i of stored.index.array){
    for(const axis of ['getX','getY','getZ']){
      const p=stored.attributes.position[axis](i),q=geometry.attributes.position[axis](i);
      assert.ok(Math.abs(p*1.09-q)<1e-5,'same donor vertex at map scale');
    }
  }
  geometry.dispose();material.dispose();stored.dispose();
  globalThis.Path2D=Path2D;
  t.after(()=>{delete globalThis.Path2D;});
  for(const side of [1,-1]){
    const canvas=createCanvas(2048,512),ctx=canvas.getContext('2d');
    const text=[];
    ctx.fillText=label=>text.push(label);
    drawAirlineArt(ctx,'Stored Kingfisher ATR',side);
    assert.deepEqual(text,['VT-DKH','ATR 72']);
    const pixels=ctx.getImageData(202,326,566,103).data;
    let red=0;
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]>pixels[i+1]*2)red++;
    assert.ok(red>8000,'period lettering on the stored ATR');
    for(const [x,y,r] of [[1844,213,75],[588,119,35]]){
      const mark=ctx.getImageData(x-r,y-r,r*2,r*2).data;
      let blue=0,orange=0;
      for(let i=0;i<mark.length;i+=4){
        if(mark[i+2]>mark[i]+55)blue++;
        if(mark[i]>180&&mark[i+1]>95&&mark[i+2]<75)orange++;
      }
      assert.ok(blue>r*4&&orange>r*2,'blue wing and orange breast inside each roundel');
    }
  }
});

test('Begumpet exhibits use independent artwork and the parked 777-9 folds its tips',async t=>{
  await loadMeshes(t);
  globalThis.Path2D=Path2D;
  t.after(()=>{delete globalThis.Path2D;});
  function legend(name,side){
    const ctx=createCanvas(2048,512).getContext('2d');
    const titles=[];
    ctx.fillText=label=>titles.push(label);
    drawAirlineArt(ctx,name,side);
    // Check the actual vector paint too, including the mirrored atlas.
    const [x,y,w,h]=name==='Airbus A380'?[382,388,462,34]:[276,394,295,51];
    const pixels=ctx.getImageData(x,y,w,h).data;
    let ink=0;
    for(let i=0;i<pixels.length;i+=4)if(name==='Airbus A380'?pixels[i]<120:pixels[i]>210)ink++;
    assert.ok(ink>w*h*.1 && ink<w*h*.85,name+' wordmark on side '+side);
    if(name==='Airbus A380'){
      for(const y of [326,345,365,422]){
        assert.ok(ctx.getImageData(1690,y,1,1).data[0]<60,'continuous navy paint across the fin root');
      }
    }
    return titles.join('');
  }
  const port=legend('Airbus A380',1),starboard=legend('Airbus A380',-1);
  assert.match(port,/Greener.*F-WWOW/);
  assert.doesNotMatch(port,/Bubbi/);
  assert.match(starboard,/Bubbi Plane/);
  for(const side of [1,-1])assert.match(legend('Boeing 777-9',side),/9.*N779XW/);
  for(const ground of [true,false]){
    const {geometry,material}=createObservedAircraft('B779',ground);
    const {min,max}=geometry.boundingBox;
    assert.ok(Math.abs((max.x-min.x)/.109-(ground?64.8:71.75))<.4);
    assert.ok(Math.abs((max.z-min.z)/.109-76.72)<.2);
    geometry.dispose();
    material.dispose();
  }
});

test('missing equipment uses imported route models without changing flight metadata',async t=>{
  await loadMeshes(t);
  for(const [from,to,callsign,type,expected,donor] of [
    ['HYD','DEL','IGO123',null,'A321','A321'],
    ['VABB','VOHS','AIC42',null,'A321','A321'],
    ['HYD','LHR','BAW34',null,'B77W','B77W'],
    ['KJFK','VOBL','AIC16',null,'B77W','B77W'],
    ['KUL','HYD','MAS198',null,'B738','B737'],
    ['KUL','HYD','MH299','738','B738','B737'],
    ['HYD','KUL','MAS221','7M8','B38M','B737'],
    ['LHR','HYD','MAS198','A333','A333','A333'],
    ['DEL','BLR','AIC123','B763','B763','B763'],
    ['LHR','HYD','BAW123','B744','B744','B744']
  ]){
    const report={aircraftType:type,callsign,route:{origin:{code:from},destination:{code:to}}};
    const display=displayAirframe(report);
    assert.equal(display,expected);
    assert.equal(report.aircraftType,type);
    for(const parked of [false,true]){
      const model=createObservedAircraft(display,parked);
      const {source,sections}=model.geometry.userData;
      assert.equal(source,donor,expected);
      for(const part of ['glass','rim','fin'])assert.ok(sections.some(s=>s.part===part&&s.count>0),part);
      model.geometry.dispose();model.material.dispose();
      model.lights.geometry.dispose();model.lights.material.dispose();
    }
  }
  assert.equal(createObservedAircraft(null).geometry.userData.source,'A321');
});

test('a temporary mesh download failure does not poison later loads',async t=>{
  const library=await import('../src/airframe-mesh.ts?retry');
  let requests=0;
  t.mock.method(globalThis,'fetch',async url=>++requests===1?new Response(null,{status:503}):new Response(readFileSync('public'+url)));
  await assert.rejects(library.loadAirframeMeshes(),/503/);
  await Promise.all([library.loadAirframeMeshes(),library.loadAirframeMeshes()]);
  assert.equal(requests,2);
  const mesh=library.modeledAirframe('B738',39.5,35.8,0,1.88);
  assert.equal(mesh.userData.source,'B737');
  mesh.dispose();
});

test('C295 reports use a high-wing transport with two six-bladed propellers and preserve stronger reports',async t=>{
  await loadPaintedMeshes(t);
  const report={callsign:'SWAC1',aircraftType:null,category:'A3'};
  assert.equal(displayAirframe(report),'C295');
  assert.equal(displayAirframe({...report,aircraftType:'AT76'}),'AT76');
  assert.equal(displayAirframe({...report,callsign:'SWAC2'}),null);
  assert.equal(airlineLivery('SWAC1').airline,'Indian Air Force');
  assert.equal(aircraftTypeName('C295W'),'Airbus C295');
  const model=createPaintedAircraft('C295',false,'SWAC1');
  const {geometry,material}=model,box=geometry.boundingBox;
  assert.equal(geometry.userData.source,'C295');
  assert.ok(geometry.userData.airframe.highWing);
  assert.equal(geometry.userData.airframe.engines,'prop');
  assert.ok(Math.abs((box.max.x-box.min.x)/.109-27.59)<.12);
  assert.ok(Math.abs((box.max.z-box.min.z)/.109-24.5)<.12);
  // The six windshield panes must close the opening in the nose, including
  // at the centre post. A buried or detached pane changes the first hit.
  const {Raycaster,Vector3}=await import('three');
  const u=.109,y=geometry.userData.airframe.center+.55*u;
  for(const x of [-1.05,-.55,0,.55,1.05]){
    const ray=new Raycaster(new Vector3(x*u,y,13*u),new Vector3(0,0,-1));
    const hit=ray.intersectObject(model,false)[0];
    assert.ok(hit&&hit.point.z/u>9.2&&hit.point.z/u<10.7);
    if(x!==0)assert.ok(geometry.attributes.color.getX(hit.face.a)<.06);
  }
  const props=model.children.filter(m=>m.isMesh);
  assert.equal(props.length,2);
  assert.equal(props[0].position.x,-props[1].position.x);
  assert.equal(props[0].geometry,props[1].geometry);
  assert.ok(material.map);
  geometry.dispose();material.dispose();
});

test('Aeroflot ICAO and IATA reports share the painted 777 with explicit equipment taking priority',async t=>{
  await loadPaintedMeshes(t);
  for(const callsign of ['SU289','AFL289']){
    assert.equal(airlineLivery(callsign).airline,'Aeroflot');
    assert.equal(displayAirframe({callsign,aircraftType:null}),'B77W');
    assert.equal(displayAirframe({callsign,aircraftType:'A359'}),'A359');
  }
  const model=createPaintedAircraft('B77W',false,'AFL289');
  assert.equal(model.geometry.userData.source,'B77W');
  const canvas=model.material.map.image,ctx=canvas.getContext('2d');
  for(const offset of [0,512]){
    const sample=(x,y)=>ctx.getImageData(x/2,(y+offset)/2,1,1).data;
    const belly=sample(980,454),fin=sample(1980,240);
    assert.ok(belly[2]>belly[0]*2&&fin[0]>fin[2]*2);
  }
  model.geometry.dispose();model.material.dispose();
});
