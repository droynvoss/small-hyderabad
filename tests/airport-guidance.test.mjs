import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCanvas} from '@napi-rs/canvas';
import {createServer} from 'vite';
import {readFileSync} from 'node:fs';
import {airfield,begumpetTaxiwaySigns} from '../src/begumpet-layout.ts';
import {taxiCentreline} from '../src/taxi-centreline.ts';
import {planAirportTaxi,roundedGroundPath,standGuidance} from '../src/airport-taxi.ts';
import {distanceToAirportSegment,rgiaTaxiwaySigns,signWidth,surveyedRgiaAirport} from '../src/rgia-airfield.ts';
import {flightPose,flightPoseBetween,flightTrackArea,observeFlight} from '../src/flight-motion.ts';
import {unproject} from '../src/geo.mjs';

const field=surveyedRgiaAirport(JSON.parse(readFileSync(new URL('../public/data/transit.json',import.meta.url))).airport);
test('RGIA builds guidance only at visible zoom and reuses it on return',async t=>{
  const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
    server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
  t.after(()=>server.close());
  const {createRgiaPavement}=await server.ssrLoadModule('/src/airport-pavement.ts');
  const {group,update}=createRgiaPavement(field,{bounds:[-2640,-2520,2640,2520],surfaceSegments:512,sampleSurface:()=>0});
  const lights=()=>group.getObjectByName('runway and taxiway lights');
  assert.equal(update('day',2500),false);
  assert.equal(lights(),undefined);
  globalThis.document={createElement:()=>createCanvas(1,1)};
  t.after(()=>{delete globalThis.document;});
  assert.equal(update('night',510),true);
  const edges=lights(),lines=group.getObjectByName('runway and apron markings');
  const signs=group.getObjectByName('Illuminated holding boards and PAPI housings');
  assert.ok(edges.visible&&!lines.visible&&!signs.visible);
  update('day',150);
  assert.ok(lines.visible&&signs.visible&&edges.visible);
  assert.equal(lines.children.length,2);
  update('day',2500);
  assert.ok(!lines.visible&&!signs.visible&&!edges.visible);
  assert.equal(update('night',100),false);
  assert.equal(lights(),edges);
  assert.ok(lines.visible&&signs.visible&&edges.visible);
});

const segments=paths=>paths.flatMap(([width,points])=>{
  const p=taxiCentreline(points);
  return p.slice(1).map((b,i)=>[p[i],b,width]);
});
const primary=segments(field.taxiways.map(p=>[1.9,p]));
const clearance=(p,lanes)=>Math.min(...lanes.map(([a,b,w])=>distanceToAirportSegment(p,a,b)-w/2));

for(const [name,lanes,signs,runways] of [
  ['RGIA',primary,rgiaTaxiwaySigns,field.runways],
  ['Begumpet',segments(airfield.taxiways),begumpetTaxiwaySigns,[{p:airfield.runway,width:4.5}]],
]){
  test(name+' illuminated boards stand off the pavement with bars on the corresponding taxiway',()=>{
    for(const [ref,x,z,yaw,k,runway] of signs){
      for(const t of [-.5,0,.5]){
        const r=signWidth(ref,runway)*t,p=[x+r*Math.cos(yaw),z-r*Math.sin(yaw)];
        assert.ok(clearance(p,lanes)>.10,ref+' shoulder');
        for(const {p:[a,b],width} of runways)assert.ok(distanceToAirportSegment(p,a,b)>width/2+1,ref+' runway');
      }
      const centre=[x-k*Math.cos(yaw),z+k*Math.sin(yaw)];
      assert.ok(clearance(centre,lanes)<-.6,ref+' holding point');
    }
  });
}

test('arrivals leave either runway at the surveyed turnoff and join the painted gate lead',()=>{
  const gate={stand:[-382.232585,1899.796284],outward:[.007508,.999972]};
  const paint=standGuidance(field.aprons,field.taxiways)(gate);
  assert.equal(paint.length,2);
  const bars=segments(paint.map(p=>[.034,p]));
  for(const {p:[a,b]} of field.runways)for(const [start,end] of [[a,b],[b,a]]){
    const d=Math.hypot(end[0]-start[0],end[1]-start[1]);
    const route=planAirportTaxi(field,gate,start,[(end[0]-start[0])/d,(end[1]-start[1])/d]);
    assert.ok(route);
    const line=roundedGroundPath(route.path.slice(1),2.4);
    for(const {x,y} of line.getSpacedPoints(150)){
      assert.ok(Math.min(clearance([x,y],primary)+.95,clearance([x,y],bars)+.017)<.14,'paint at '+[x,y]);
    }
  }
});

test('live taxi updates follow the curve between fixes and park without snapping to the through line',()=>{
  const path=[[0,0],[10,0],[10,10]],curve=taxiCentreline(path);
  const area=flightTrackArea({runways:[],taxiways:[path],aprons:[]});
  const report=(x,z,heading,observedAt,speedKnots=18)=>{
    const [lon,lat]=unproject(x,z);
    return observeFlight({lon,lat,heading,speedKnots,ground:true,observedAt},undefined,[area],0);
  };
  const a=report(6,.25,90,1000),b=report(10.3,4,180,9000);
  const midpoint=flightPoseBetween(a,b,5000);
  assert.ok(midpoint.x>9&&midpoint.z<1);
  for(const pose of [midpoint,flightPose(a,5000),flightPose(b,9000)]){
    assert.ok(curve.slice(1).some((p,i)=>distanceToAirportSegment([pose.x,pose.z],curve[i],p)<.001));
  }
  assert.ok(Math.abs(flightPose(report(6,.25,90,1000,0),2000).z-.25)<.001);
});
