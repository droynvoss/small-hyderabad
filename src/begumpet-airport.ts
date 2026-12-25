import type { Group } from 'three';
import { buildAirportPavement } from './airport-pavement';
import { edgeFacing, equipment, walls, word } from './hitec-facade';
import { frame, SiteArt, type Ring } from './site-model-kit';
import type { TerrainField } from './terrain';
import { aircraftGroundRadius } from './observed-aircraft';
import { standReturn } from './begumpet-flyby';
import { airfield, terminalBays, parking, papi, begumpetTaxiwaySigns } from './begumpet-layout';
import { begumpetFacilities } from './begumpet-detail';

export const begumpetFlightField={
  runways:[{name:'09/27',p:airfield.runway,width:4.5}],
  taxiways:[...airfield.taxiways.map(([,path])=>path),...terminalBays],
  aprons:airfield.aprons,
};
export const begumpetServiceField={
  ...begumpetFlightField,name:'Begumpet Airport',terminals:[...airfield.terminals,...airfield.hangars],
  taxiways:airfield.taxiways.map(([,path])=>path),
  stands:[...airfield.stands,...terminalBays],vehicleLimit:3,
  displayClearance:parking.filter(p=>p.type==='A388'||p.type==='B779').map(p=>({at:p.at,radius:aircraftGroundRadius(p.type)})),
  serviceLanes:[[[50,-513.1],[67,-513.1]]] as Ring[],
};
export function buildBegumpetPavement(terrain:TerrainField,group:Group) {
  return buildAirportPavement({name:'Begumpet Airport',runways:[{
    ends:airfield.runway,thresholds:airfield.thresholds,papi,width:4.5,names:['09','27'],
  }],aprons:airfield.aprons,taxiways:airfield.taxiways,stands:[...airfield.stands,...terminalBays,standReturn],taxiCentreLights:false,signs:begumpetTaxiwaySigns},terrain,group);
}

export function* buildBegumpetTerminal(terrain:TerrainField,group:Group) {
  const art=new SiteArt({id:'begumpet-airport',center:[65,-497]},terrain);
  try{
    const wall='#c2b7a2',roof='#a8aeaa',glass='#59777c';
    for(const outline of airfield.terminals){
      const f=frame(outline),y=art.floor(f.x,f.z);
      art.prism(outline,y-.22,1.21,wall,roof);
      const faces=walls(art,outline);
      for(const face of faces){
        if(face.length<1)continue;
        face.ledge(0,1,y+.84,y+1.035,.078,'#d0c2ad');
        face.ledge(0,1,y+.157,y+.233,.064,'#b2977f');
        const count=Math.ceil(face.length/.605);
        for(let i=0;i<count;i++){
          const a=(i+.11)/count,b=(i+.91)/count,lit=i%7===2||i%8===4;
          face.panel(a,b,y+.28,y+.695,lit?'#b4a893':glass,lit?'lamp':'glass',.033);
          face.ledge(a,b,y+.243,y+.272,.061,'#9a8b79');
          face.panel((a+b)/2-.002,(a+b)/2+.002,y+.28,y+.695,'#adac9d','solid',.038);
        }
        yield;
      }
      const main=edgeFacing(faces,0,1);
      main.ledge(.23,.77,y+.82,y+1.035,.101,'#576e79');
      word(main,'HYDERABAD AIRPORT - BEGUMPET',.50,y+.923,.026,'#e9dfc7',false,.113,'lamp');
      for(const u of [-7.3,-2.4,2.4,7.3])equipment(art,f,u,0,.91,.55,y+.99,.20);
      for(const z of [-501.1,-491.92]){
        art.box(f.x,z,17.6,1.18,.085,y+.44,'#cac8b9');
        art.box(f.x,z,.1+17.6,.066,.034,y+.481,'#a9b0a4');
        for(let i=-8;i<=8;i+=2){
          const x=f.x+i;
          art.box(x,z,.102,.119,.52,art.floor(x,z)-.01,'#b2a28f');
          art.box(x,z,.19,.075,.018,y+.42,'#d7c495',0,'lamp');
          if(i%4===0)art.glow(x,z,y+.39,4.1,7.8);
        }
        for(const x of [f.x-7.9,f.x+7.9]){
          const base=art.floor(x,z);
          art.box(x,z,.14,.14,1.49,base-.018,'#838d88');
          art.box(x,z,.30,.18,.09,base+1.45,'#e6d1a5',0,'lamp');
          art.glow(x,z,base+1.43,5.0,8.2);
        }
      }
      yield;
    }
    for(const [i,outline] of airfield.hangars.entries()){
      const f=frame(outline),y=art.floor(f.x,f.z),height=.60+Math.min(f.d*.05,.36);
      art.prism(outline,y-.16,height+.16,'#a5a99a',['#929f9c','#a2aaa0','#9aa29e'][i%3]);
      const faces=walls(art,outline).filter(face=>face.length>.5);
      for(const face of faces)face.ledge(.01,.99,y+height-.06,y+height+.022,.056,'#c3c8bb');
      const academy=i===17||i===18;
      const door=academy?edgeFacing(faces,-.57,.82):i>=9&&i<=12?edgeFacing(faces,0,-1)
        :faces.reduce((best,face)=>best.length<face.length?face:best,faces[0]);
      if(door&&door.length>1){
        door.panel(.12,.88,y+.02,y+height*.81,'#758485','metal');
        for(let j=1;j<6;j++)door.ledge(.12,.88,y+.04+(height*.73)*j/6,y+.05+(height*.73)*j/6,.025,'#a4ada4');
        if(academy||i>=9&&i<=12){
          for(let j=1;j<6;j++)door.ledge(.12+j*.126,.126+j*.126,y+.02,y+height*.81,.035,'#c9d0c9');
          door.ledge(.035,.965,y+height*.8,y+height*.985,.072,'#385877');
          if(i===17)word(door,'TELANGANA STATE AVIATION ACADEMY',.5,y+height*.89,.023,'#f9f5df',false,.079,'lamp');
          for(let k=-2;k<=2;k++)art.box(...f.at(k*f.w*.17,0),.089,f.d*.79,.018,y+height,'#bdcaca',f.angle,'metal');
        }else if(i%3===0){
          door.panel(.40,.60,y+height*.85,y+height*.90,'#ded1a8','lamp',.052);
          const [x,base,z]=door.point(.5,y+height*.9,.25);
          art.glow(x,z,base,3.6,4.5);
        }
      }
      yield;
    }
    yield* begumpetFacilities(art);
    yield* art.finishBatches(group,{value:1});
    return group;
  }finally{art.dispose();}
}
