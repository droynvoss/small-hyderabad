import test from 'node:test';
import assert from 'node:assert/strict';
import { RoadClearance } from '../src/road-clearance.ts';
import { Color } from 'three';
import { appendAwning, frontageRoads, neighbourhoodStyle, streetFace } from '../src/neighbourhood-facades.ts';

const districts=[
  ['abids',129,173],['dilsukh',635,409],['ameerpet',-186,-364],['jubilee',-582,-292],
  ['kphb',-719,-974],['begum',59,345],['banjara',-294,-155],['old',111,508],['sainikpuri',912,-883],
];
function parcel([id,x,z],k='commercial'){
  const p=[[x-1,z-1],[x-1,z+1],[x+1,z+1],[x+1,z-1],[x-1,z-1]];
  const road={k:'primary',p:[[x-2,z-7],[x-2,z+7]]};
  const wall=new Color('#abcdef'),roof=new Color('#bcdefa');
  const style=(roads=[road],extra={})=>neighbourhoodStyle({p,k,...extra},x,z,1.1,1,wall,roof,roads);
  return {id,x,z,p,road,wall,roof,style};
}

test('each district dresses one road-facing elevation with its own range of trades',()=>{
  for(const [i,d] of districts.entries()){
    const {id,x,z,p,style}=parcel(d),s=style();
    assert.equal(s.id,id);
    assert.equal(s.roadX,x-2);
    assert.equal(s.roadZ,z);
    assert.equal(s.profile,10+i*3+1);
    assert.deepEqual(p.slice(0,-1).map((a,j)=>streetFace(s,a,p[j+1],1)),[s.profile,1,1,1]);
  }
  assert.equal(parcel(['charminar',110,455]).style(),undefined);
  assert.equal(parcel(['outside',700,-1000]).style(),undefined);
});

test('protect surveyed colours, non-retail uses, residential streets and upper decks',()=>{
  const {wall,roof,style,road}=parcel(districts[0]);
  style([road],{facadeColor:'#abcdef',roofColor:'#bcdefa'});
  assert.equal(wall.getHexString(),'abcdef');
  assert.equal(roof.getHexString(),'bcdefa');
  for(const k of ['school','hospital','religious','house','railway_station']){
    assert.equal(parcel(districts[0],k).style(),undefined);
  }
  assert.equal(style([{...road,y:1}]),undefined);
  assert.equal(style([{...road,k:'residential'}]),undefined);
  for(const i of [3,4,6,7]){
    const style=parcel(districts[i],'house').style();
    assert.ok(style.profile>=5&&style.profile<10);
    assert.equal(style.awning,false);
  }
});

test('fabric shades stay on the building side of the road and avoid junctions and steep walls',()=>{
  const {p,x,z,style,road}=parcel(districts[0]),s=style();
  const positions=[],colors=[],facades=[];
  const clearance=new RoadClearance([{p,h:1}],()=>0);
  const append=(s,y2)=>appendAwning(s,s.profile,p[0],p[1],0,y2,1.2,3,positions,colors,facades,clearance);
  const nearerRoad={...road,p:[[x-1.89,z-7],[x-1.89,z+7]]};
  const junction={k:'trunk',p:[[x-8,z-1.49],[x-1.2,z-1.49]]};
  const atCorner=style([nearerRoad,junction]);
  assert.equal(atCorner.awning,false);
  append(atCorner,0);
  append(s,.2);
  assert.equal(positions.length,0);
  append(s,.02);
  // A narrow return wall projects through one end of the fabric.
  clearance.add([{p:[[x-1.1,z+.7],[x-1.1,z+.76],[x-1,z+.76],[x-1,z+.7]],h:.6}]);
  append(s,.02);
  assert.equal(positions.length,18);
  assert.equal(colors.length,18);
  assert.equal(facades.length,24);
  for(let i=0;i<positions.length;i+=3){
    assert.ok(positions[i]>s.roadX+.54&&positions[i]<=x-1);
    assert.ok(positions[i+1]>.2&&positions[i+1]<.4);
    assert.ok(Math.abs(positions[i+2]-z)<1);
  }
});

test('garden district entries turn toward the closer lane without adding a phantom shop',()=>{
  for(const area of [districts[3],districts[8]]){
    const {p,x,z,road,style}=parcel(area,'yes');
    const lane={k:'residential',p:[[x-7,z+1.6],[x+7,z+1.6]]};
    const home=style([road,lane]);
    assert.equal(home.face,p[1]);
    assert.equal(home.roadZ,z+1.6);
    assert.ok(home.profile>=5&&home.profile<10);
    assert.equal(home.awning,false);
    assert.equal(style([road,lane],{facadeMaterial:'stone'}),undefined);
    assert.equal(style([road,lane],{facadeColor:'#ff7700'}),undefined);
    assert.equal(style([road,{...lane,y:1}]).face,p[0]);
  }
});

test('quiet residential lanes orient garden houses without changing the traffic graph',()=>{
  const main=[],{style,road}=parcel(districts[8],'house');
  const local={...road,k:'residential'};
  const edges=frontageRoads(main,[local,{...local,y:1}],800,-1000,200);
  assert.deepEqual(edges,[local]);
  assert.equal(style(edges).roadX,local.p[0][0]);
  assert.equal(main.length,0);
  assert.equal(frontageRoads(main,[local],0,0,200),main);
});

test('station districts draw from existing shop bays and keep stitched awnings in one batch',()=>{
  for(const area of [['rtc',337,-24],['habsiguda',808,-164],['malakpet',371,337],['miyapur',-961,-1016]]){
    const {style,p,id}=parcel(area);
    const s=style();
    assert.equal(s.id,id);
    assert.ok(s.profile>=10&&s.profile<=36);
    const pos=[],colors=[],uv=[];
    appendAwning({...s,awning:true},12,p[0],p[1],0,0,1.2,3,pos,colors,uv,new RoadClearance([{p,h:1}],()=>0));
    assert.equal(pos.length,9*12*3);
    assert.equal(pos.length,colors.length);
    assert.equal(uv.length/4,pos.length/3);
    assert.ok(pos.every(Number.isFinite));
    assert.notDeepEqual(colors.slice(0,3),colors.slice(36,39));
  }
});
