import { buildFrontage } from './landmark-boundaries';
import { poleLight } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import layouts from './hospital-grounds.json';

type Grounds={
  walls:Ring[];
  pads:Ring[][];
  apron:Ring[];
  trees:[number,number,number][];
  beds:Ring;
};

// Pre-cut against the mapped roads, adjacent footprints and entrance canopies.
// Most plots have no recorded property line. These are landscape limits only.
const gardens=layouts as unknown as Record<string,Grounds>;
const leaves=['#627f4d','#789460','#47724f','#658a52'];
export function* hospitalGrounds(art:SiteArt,id:string){
  const plan=gardens[id];
  if(!plan)return;
  const {pads,apron,trees,walls,beds}=plan;
  const paving=id==='medicover-secunderabad'?.123:.051;
  for(const [ring,...holes] of pads)art.grade(ring,.024,'#b9b8a9',holes);
  for(const ring of apron)art.grade(ring,paving,'#d2c3a9');
  if(id==='kims-sunshine-begumpet'){
    // The entrance is on the main-road side. Turn out onto the short
    // eastern lane without driving through the neighbouring mosque.
    for(const x of [76.43,77.69]){
      const y=art.floor(x,-433.54);
      art.box(x,-433.54,.166,.163,.355,y,'#dddbc9');
      art.box(x,-433.54,.178,.179,.031,y+.355,'#547a82');
      art.lamp(x,-433.54,y+.41);
    }
    for(const z of [-432.12,-429.05]){
      art.path([[76.65,z],[77.45,z]],.026,.073,'#e8e1cd');
      for(let i=0;i<6;i++){
        const x=76.14+i*.22;
        art.path([[x,z+.045],[x,z+.28]],.101,.071,'#eee7d9');
      }
    }
    for(const z of [-431.73,-431.38,-429.76,-429.41]){
      const y=art.floor(76.52,z);
      art.cylinder(76.52,z,.025,.139,y+.04,'#586369',7);
      art.cylinder(76.52,z,.026,.026,y+.143,'#ded6ac',7);
    }
    art.path([[75.96,-432.46],[75.95,-428.75]],.218,.062,'#d9d1bc');
    art.path([[77.64,-433.2],[77.64,-429.21],[77.8,-429.01],[78.21,-429.01]],.044,.065,'#ece4ca');
  }
  yield* buildFrontage(art,walls,{masonry:'#d3ccba',cap:'#ece4d1',iron:'#445856',
    base:.105,rail:.123,pitch:.92,picketSpacing:.102});
  // Planting pockets double as the bases for low arrival lights on narrow plots.
  for(const [i,[x,z]] of beds.entries()){
    const y=art.floor(x,z);
    art.cylinder(x,z,.132,.053,y+paving-.038,'#a3a085',8);
    if(i%11===3){
      poleLight(art,x,z,.43);
    }else{
      art.rock(x,z,.117,.139,y+paving+.01,leaves[i%4],i,'canopy');
    }
    if(i%18===17)yield;
  }
  for(const [i,[x,z,h]] of trees.entries()){
    const y=art.floor(x,z);
    art.cylinder(x,z,.215,.054,y+.014,'#899563',10);
    art.tree(x,z,h,leaves[(i+1)%4],i%3===0,'canopy');
    if(i%8===7)yield;
  }
}

