import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rankPlaceResults } from '../src/place-search.mjs';

const option=(name,category,id,aliases=[])=>({name,category,place:{id,aliases}});
const directory=[
  option('HITEC City Waste Transfer Station','Khaithlapur · Waste transfer','hitec-city-waste-transfer',['Khaithlapur Waste Transfer Station']),
  option('HITEC City Flyover Debris Collection Point','Construction debris','hitec-flyover-debris-point'),
  option('Shilparamam','HITEC City · Arts village','shilparamam-madhapur'),
  option('Cyber Towers','HITEC City','cyber-towers'),
  option('HITEC City Railway Station','Railway station','rail-hitec-city'),
  option('HITEC City','Metro station','metro-hitec-city'),
  {name:'HITEC City',category:'Neighbourhood'},
];

test('HITEC City searches offer the neighbourhood, transit and local landmarks',()=>{
  const names=['HITEC City','HITEC City','HITEC City Railway Station','Cyber Towers','Shilparamam'];
  for(const query of ['HITEC','Hi-Tech','Hitech','HITEC City','Hi-Tech City','Hitech City']){
    assert.deepEqual(rankPlaceResults(directory,query).map(result=>result.name),names);
    const [area,metro,rail]=rankPlaceResults(directory,query);
    assert.equal(area.category,'Neighbourhood');
    assert.equal(metro.place.id,'metro-hitec-city');
    assert.equal(rail.place.id,'rail-hitec-city');
  }
});

test('a specific waste query still finds the transfer yard or debris collection point',()=>{
  assert.equal(rankPlaceResults(directory,'HITEC City waste')[0].place.id,'hitec-city-waste-transfer');
  assert.equal(rankPlaceResults(directory,'Khaithlapur Waste Transfer Station')[0].place.id,'hitec-city-waste-transfer');
  assert.equal(rankPlaceResults(directory,'HITEC City flyover')[0].place.id,'hitec-flyover-debris-point');
});
