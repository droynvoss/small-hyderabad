import { pointInPolygon } from './geo.mjs';
import type { Group } from 'three';
import { buildAirportPavement } from './airport-pavement';
import { edgeFacing, equipment, walls, word } from './hitec-facade';
import { frame, SiteArt, type Ring } from './site-model-kit';
import type { TerrainField } from './terrain';
import type { MapPoint } from './transit-data';
import raw from './begumpet-airfield.json';

const airfield=raw as {
  runway:[MapPoint,MapPoint]; thresholds:[MapPoint,MapPoint]; taxiways:[number,Ring][];
  aprons:Ring[]; terminals:Ring[]; hangars:Ring[]; stands:Ring[];
};
const [west,east]=airfield.runway;
export const begumpetFlightField={
  runways:[{name:'09/27',p:airfield.runway,width:4.5}],
  taxiways:airfield.taxiways.map(([,path])=>path),
  aprons:airfield.aprons,
};
export const begumpetServiceField={
  ...begumpetFlightField,name:'Begumpet Airport',terminals:[...airfield.terminals,...airfield.hangars],
  stands:airfield.stands,vehicleLimit:3,
  serviceLanes:[[[50,-513.1],[67,-513.1]]] as Ring[],
};
const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
const dx=(east[0]-west[0])/length,dz=(east[1]-west[1])/length;
const distance=([x,z]:MapPoint)=>(x-west[0])*dx+(z-west[1])*dz;
const airfieldBuildings=[...airfield.terminals,...airfield.hangars].map(ring=>({
  ring,west:Math.min(...ring.map(p=>p[0])),east:Math.max(...ring.map(p=>p[0])),
  north:Math.min(...ring.map(p=>p[1])),south:Math.max(...ring.map(p=>p[1])),
}));

export function begumpetCoversBuilding(x:number,z:number) {
  const d=distance([x,z]),across=(z-west[1])*dx-(x-west[0])*dz;
  if(d>=0&&d<=length&&Math.abs(across)<2.8)return true;
  return airfieldBuildings.some(b=>x>=b.west&&x<=b.east&&z>=b.north&&z<=b.south&&pointInPolygon(x,z,b.ring));
}

export function buildBegumpetPavement(terrain:TerrainField,group:Group) {
  return buildAirportPavement({name:'Begumpet Airport',runways:[{
    ends:airfield.runway,thresholds:airfield.thresholds,width:4.5,names:['09','27'],
  }],aprons:airfield.aprons,taxiways:airfield.taxiways,stands:airfield.stands,taxiCentreLights:false},terrain,group);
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
      const door=faces.reduce((best,face)=>best.length<face.length?face:best,faces[0]);
      if(door&&door.length>1){
        door.panel(.12,.88,y+.02,y+height*.81,'#758485','metal');
        for(let j=1;j<6;j++)door.ledge(.12,.88,y+.04+(height*.73)*j/6,y+.05+(height*.73)*j/6,.025,'#a4ada4');
        if(i%3===0){
          door.panel(.40,.60,y+height*.85,y+height*.90,'#ded1a8','lamp',.052);
          const [x,base,z]=door.point(.5,y+height*.9,.25);
          art.glow(x,z,base,3.6,4.5);
        }
      }
      yield;
    }
    // Small parked aircraft sit along the surveyed apron stand lines.
    for(const [index,path] of airfield.stands.entries()){
      if(index===0)continue; // The training aircraft uses this stand.
      const firstIsStand=path[0][1]>path.at(-1)![1];
      const end=firstIsStand?path[0]:path.at(-1)!,from=firstIsStand?path[1]:path.at(-2)!;
      const angle=Math.atan2(end[0]-from[0],end[1]-from[1]);
      const x=end[0],z=end[1],y=art.floor(x,z)+.29;
      const at=(u:number,v:number,h:number):[number,number,number]=>[
        x+Math.cos(angle)*u+Math.sin(angle)*v,y+h,z-Math.sin(angle)*u+Math.cos(angle)*v,
      ];
      art.ellipsoid(x,z,y,.135,.146,1.10,'#e3e5db',angle);
      art.surface([at(-1.07,-.34,0),at(-1.05,-.09,0),at(0,.27,0),at(1.05,-.09,0),
        at(1.07,-.34,0),at(0,-.23,0)],'#d1d7d1');
      art.surface([at(0,-.96,.035),at(0,-.93,.51),at(0,-.57,.20),at(0,-.51,.04)],'#657e88');
      const [nose,,nz]=at(0,.66,.02);
      art.ellipsoid(nose,nz,y+.09,.121,.077,.15,glass,angle);
      for(const side of [-1,1]){
        const [engine,base,depth]=at(side*.38,.10,-.052);
        art.ellipsoid(engine,depth,base,.104,.101,.265,'#a5b6b2',angle);
        const [wheel,,deck]=at(side*.21,-.21,-.16);
        art.box(wheel,deck,.082,.106,.083,y-.271,'#535c58',angle);
        for(let n=0;n<6;n++){
          const [px,py,pz]=at(side*.126,.40-n*.118,.053);
          art.box(px,pz,.021,.035,.036,py,'#627a7c',angle);
        }
        const [tail,,rear]=at(side*.27,-.86,.09);
        art.box(tail,rear,.35,.028,.14,y+.07,index%2===0?'#849d92':'#b5b2a3',angle);
      }
      yield;
    }
    yield* art.finishBatches(group,{value:1});
    return group;
  }finally{art.dispose();}
}
