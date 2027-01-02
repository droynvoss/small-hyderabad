import type {SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {profiledWaterLift} from './map-geometry';
import {bench,rail,pathY} from './durgam-promenade';
import {relief} from './durgam-relief';
import {fountainDecks,pedalJetty,pedalBerths} from './durgam-waterfront-paths';
import {pointInPolygon,seededRandom} from './geo.mjs';
import {graniteIslands} from './durgam-shore';

const blue='#347298',ivory='#ede4cd',stone='#b69d80';
type Point=[number,number,number];

function handrail(art:SiteArt,path:MapPoint[],level?:number){
  const top=([x,z]:MapPoint):Point=>[x,level??art.floor(x,z)+pathY,z];
  for(let i=1;i<path.length;i++)rail(art,top(path[i-1]),top(path[i]),.21);
}

function jetty(art:SiteArt){
  const [x,z]=pedalJetty,y=art.floor(x,z)+profiledWaterLift+.123;
  art.box(x,z,1.77,.91,.16,y-.16,'#445767');
  art.box(x,z,1.79,.94,.038,y-.038,ivory);
  // Flush joints and roof ribs need only the exposed face.
  function band(u:number,height:number,depth:number,width:number,paint:string){
    const a=u-width/2,b=u+width/2;
    art.surface([[a,height,z-depth],[b,height,z-depth],[b,height,z+depth],[a,height,z+depth]],paint);
  }
  for(let i=-8;i<=8;i++)band(x+i*.1,y+.003,.46,.008,'#b89979');
  for(const side of [-1,1]){
    for(let i=-2;i<=2;i++){
      art.box(x+i*.361,z+side*.31,.025,.025,.338,y,ivory);
      art.box(x+i*.361,z+side*.468,.102,.041,.105,y-.087,'#35424c');
    }
    art.box(x,z+side*.42,1.65,.038,.052,y+.307,blue);
    art.box(x,z+side*.42,1.6,.04,.012,y+.296,'#ffe5b5',0,'lamp');
    handrail(art,[[x+side*.21,z-.45],[x+side*.88,z-.45],[x+side*.88,z+.19]],y);
    handrail(art,[[x+side*.74,z+.45],[x+side*.37,z+.45]],y);
  }
  art.box(x,z,1.67,.85,.039,y+.348,'#aecddd');
  for(let i=-6;i<=6;i++){
    band(x+i*.122,y+.390,.423,.012,'#79aaca');
    band(x+i*.122+.009,y+.390,.423,.006,'#e5f3fb');
  }
  for(const side of [-1,1])bench(art,x+.54*side,z+.23,0,y);
  // Hinged gangway from the basin walk. Leave an opening in each rail.
  const bank=art.floor(x,-321.42)+pathY;
  art.surface([[x-.19,bank,-321.42],[x+.19,bank,-321.42],[x+.19,y+.008,z-.44],[x-.19,y+.008,z-.44]],'#d6c8ae');
  for(const side of [-1,1]){
    const a=x+.18*side;
    rail(art,[a,bank,-321.42],[a,y+.008,z-.44]);
  }
  // Small twin-hull pedal boats alongside the floating pontoon.
  art.moored('sunUp',()=>{
    for(const [i,tint] of ['#e8ad39','#4dadd2','#d46657','#4f9b90'].entries()){
      const [dx,dz]=pedalBerths[i],u=x+dx,v=z+dz,h=art.floor(u,v)+profiledWaterLift+.024;
      for(const s of [-1,1]){
        // Tapered pontoon, rub strip and moulded gunwale.
        const a=u+s*.074;
        const edge=(side:number):Point[]=>[
          [a+side*.023,h+.026,v-.148],[a+side*.031,h+.026,v+.048],
          [a+side*.012,h+.044,v+.157]];
        const left=edge(-1),right=edge(1);
        const chine=([x,,z]:Point):Point=>[x,h-.031,z];
        const lip=([x,y,z]:Point):Point=>[x,y+.018,z];
        const outline=[...left,...right.slice().reverse()];
        for(const [j,p] of outline.entries()){
          const q=outline[(j+1)%outline.length];
          art.surface([p,q,chine(q),chine(p)],ivory);
          art.surface([p,q,lip(q),lip(p)],tint);
        }
        for(let j=1;j<3;j++)art.surface([lip(left[j-1]),lip(right[j-1]),lip(right[j]),lip(left[j])],tint);
        art.box(u+s*.039,v-.05,.063,.018,.066,h+.04,tint);
        art.box(u+s*.039,v-.017,.059,.055,.009,h+.042,ivory);
      }
      art.box(u,v,.156,.206,.031,h,'#395669');
      art.box(u,v+.083,.147,.047,.031,h+.032,tint);
      art.beam([u-.065,h+.045,v-.139],[u-.10,y+.012,z+.468],.005,'#9b774f');
    }
  });
}

export function* lakefront(art:SiteArt){
  // Square basin, broad arrival court and the two separate pontoons.
  const tank:MapPoint[]=[[-781.33,-324.9],[-778.83,-324.9],[-778.83,-322.02],[-781.33,-322.02]];
  art.grade([[-783.15,-325.83],[-777.93,-325.83],[-777.89,-321.1],[-777.18,-320.49],
    [-776.35,-319.16],[-776.94,-318.42],[-779.08,-319.73],[-779.4,-320.64],[-783.17,-321.15]],.104,'#e2c9a4',[tank]);
  art.water(tank,.066,'#589895');
  const rim:MapPoint[]=[[-781.49,-325.04],[-778.68,-325.04],[-778.68,-321.87],[-781.49,-321.87],[-781.49,-325.04]];
  art.path(rim,.31,.129,'#ba876b');
  handrail(art,rim);
  art.path([[-778.22,-325.55],[-782.5,-325.55],[-782.5,-321.43],[-778.24,-321.12]],.47,pathY,'#dcc3a0');
  handrail(art,[[-778.43,-325.77],[-782.78,-325.77],[-782.78,-321.17],[-780.87,-321.08]]);
  handrail(art,[[-780.46,-321.05],[-778.56,-320.87]]);
  art.path([[-776.73,-318.87],[-778.94,-320.08],[-779.36,-321.22]],.46,pathY,'#dbc29d');
  for(const z of [-324.31,-323.43,-322.62])bench(art,-782.19,z,Math.PI/2,art.floor(-782.19,z)+.105);
  for(const [x,z] of [[-782.98,-325.47],[-782.99,-323.5],[-782.98,-322.22],[-781.68,-325.97],
    [-777.5,-322.49],[-777.41,-324.65],[-776.19,-320.82],[-776.04,-317.5],[-776.31,-314.72]]){
    art.tree(x,z,.92,'#397254');
  }
  const booth=art.floor(-777.13,-321.54)+.07;
  art.box(-777.13,-321.54,.53,.45,.281,booth,ivory);
  art.box(-777.13,-321.54,.48,.46,.116,booth+.118,'#406271',0,'glass');
  art.box(-777.13,-321.54,.71,.62,.039,booth+.285,blue);
  jetty(art);
  yield;

  // Circular tiers of the north exercise court, opening to the path.
  for(let i=0;i<4;i++){
    const radius=.93+.188*i;
    const seats:MapPoint[]=Array.from({length:13},(_,j)=>{
      const theta=j*.119+.19;
      return [-778.26+Math.cos(theta)*radius,-342.55-Math.sin(theta)*radius];
    });
    art.path(seats,.19,.085+i*.048,stone);
    art.path(seats,.15,.092+i*.048,ivory);
  }
  art.path([[-778.51,-343.02],[-777.93,-342.92]],.46,.118,'#d3bc9c');
  for(const {x,z,turn} of fountainDecks){
    const at=(u:number,v:number):Point=>{
      const a=x+u*Math.cos(turn)+v*Math.sin(turn),b=z-u*Math.sin(turn)+v*Math.cos(turn);
      return [a,art.floor(a,b)+profiledWaterLift+.017,b];
    };
    for(const side of [-1,1]){
      for(let i=-6;i<6;i++)art.beam(at(i*.47,side*.46),at((i+1)*.47,side*.46),.044,'#5a6c73');
      art.beam(at(side*2.82,-.46),at(side*2.82,.46),.044,'#5a6c73');
    }
    for(let i=-5;i<=5;i++)art.beam(at(i*.47,-.46),at(i*.47,.46),.021,'#59737c');
  }

  // Granite outcrop at the western hill viewpoint and the broken crest
  // above the small southern cove. Neither is a paved over-water terrace.
  for(const [x,z,r] of [[-843.9,-243.1,1.82],[-845.15,-242.3,1.18],[-843.92,-241.2,1.06],
    [-842.56,-243.5,1.14],[-841.56,-244.8,1.06],[-841.16,-246.1,.89],[-768.45,-242.5,.81],
    [-769.53,-242.17,.72],[-768.75,-241.21,.76],[-767.41,-242.65,.65]]){
    art.rock(x,z,r,.69*r,art.floor(x,z)+relief(x,z),stone,x);
  }
  yield;
  // Interlock the crowns over moss and scrub, leaving the pale granite
  // visible at the waterline. The same rings cut holes in the water mesh.
  const random=seededRandom(7139);
  const canopy=['#295941','#397045','#316646','#417a55','#547947','#376a58'];
  for(const [index,island] of graniteIslands.entries()){
    const skerry=index===1;
    art.grade(island,.062,skerry?'#918b75':'#486942');
    for(const [i,[u,v]] of island.entries()){
      const r=.14+.32*random();
      art.rock(u,v,r,r*.71,art.floor(u,v),['#9e9284','#bdab90','#8c8478'][i%3],v);
    }
    if(skerry){
      for(const [x,z,r] of [[-786.4,-253.76,.61],[-785.89,-253.43,.52],[-786.8,-253.29,.37],
        [-785.51,-253.68,.29],[-786.48,-253.07,.26]]){
        art.rock(x,z,r,.69*r,art.floor(x,z)+.04,'#8c897c',x);
      }
      continue;
    }
    const xs=island.map(p=>p[0]),zs=island.map(p=>p[1]);
    const east=Math.max(...xs),south=Math.max(...zs);
    let count=0;
    for(let z=Math.min(...zs);z<south;z+=.52){
      for(let x=Math.min(...xs);x<east;x+=.55){
        const u=x+.44*random(),v=z+.39*random();
        if(!pointInPolygon(u,v,island))continue;
        const h=.66+random()*.74;
        art.tree(u,v,h,canopy[Math.floor(random()*canopy.length)],false,'solid',.056);
        if(++count%32===0)yield;
      }
    }
    yield;
  }
  // The interrupted spine between the wooded islets is exposed rock.
  for(const [x,z] of [[-789.4,-254.96],[-787.7,-255.6],[-786.08,-252.32],[-786.38,-251.69],
    [-786.95,-251.17],[-787.7,-250.81],[-788.75,-245.82],[-792.55,-243.88],[-791.3,-242.72]]){
    for(let i=0;i<3;i++){
      const r=.12+random()*.19,u=x+random()*.48,v=z+random()*.35;
      art.rock(u,v,r,.68*r,art.floor(u,v),'#928d81',v);
    }
  }
}
