import { seededRandom } from './geo.mjs';
import { poleLight } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './ramoji-approach-survey.json';

type Verge=[number,number,number,'studio'|'checkpost'|'rural'|'highway'];
const boulders=['#aa9c86','#9f9382','#b3a58e','#8e8779'];
const crowns=['#728657','#788e5e','#698153','#879364'];

function *verges(art:SiteArt,points:Verge[],seed:number){
  const rand=seededRandom(seed);
  for(const [i,[x,z,heading,kind]] of points.entries()){
    const y=art.floor(x,z),angle=-heading;
    const at=(u:number,v:number):MapPoint=>[x+u*Math.cos(heading)-v*Math.sin(heading),z+u*Math.sin(heading)+v*Math.cos(heading)];
    if(kind==='studio'){
      art.path([at(-.93,0),at(.93,0)],.35,.099,'#c3bcb0');
      for(let k=0;k<7;k++){
        const p=at((k-3)*.265,0),h=art.floor(...p);
        art.box(...p,.253,.073,.05,h+.092,k%2===0?'#b96150':'#ddd4bd',angle);
      }
      if(i%3===0){
        const lamp=at(0,.16);
        const ground=art.floor(...lamp),blue='#718899';
        art.cylinder(...lamp,.031,.57,ground,blue,7,.019);
        for(const side of [-1,1])for(let j=0;j<2;j++){
          const lum=at(side*.12,(j-.5)*.091);
          art.beam([lamp[0],ground+.56,lamp[1]],[lum[0],ground+.606,lum[1]],.017,blue);
          art.ellipsoid(...lum,ground+.626,.039,.035,.038,'#e8d3a0');
          art.box(...lum,.036,.033,.015,ground+.61,'#ffe0a5',angle,'lamp');
        }
        art.glow(...lamp,ground+.61,3.1,3.2);
      }else if(i%2===0)art.tree(...at(0,.12),.91+rand()*.45,crowns[i%crowns.length]);
    }else if(kind==='checkpost'){
      art.path([at(-.9,0),at(.9,0)],.22,.053,'#b8a78e');
      if(i%3===0)poleLight(art,x,z,.75);
      else if(i%2===0)art.tree(x,z,.66+rand()*.61,crowns[i%crowns.length]);
      else art.rock(x,z,.23+rand()*.29,.21+rand()*.2,y-.034,boulders[i%boulders.length],angle);
    }else if(i%4===1){
      const h=kind==='highway'?.63+rand()*.27:.52+rand()*.27;
      poleLight(art,x,z,h);
    }else if(i%3===1||rand()>.67){
      art.tree(x,z,.56+rand()*.51,crowns[i%crowns.length],i%17===0);
    }else{
      const slab:Ring=[at(-.42,-.16),at(.43,-.16),at(.56,.22),at(-.38,.26)];
      art.grade(slab,.046,i%2?'#bfb193':'#b0a386');
      if(i%3!==0)art.rock(x,z,.14+rand()*.28,.09+rand()*.14,y,boulders[i%boulders.length],angle);
    }
    if(i%6===5)yield;
  }
}

export const ramojiApproachModels=(survey as Verge[][]).map((section,i)=>{
  const n=section.length;
  const center:MapPoint=[section.reduce((sum,p)=>sum+p[0]/n,0),section.reduce((sum,p)=>sum+p[1]/n,0)];
  const radius=Math.max(...section.map(([x,z])=>Math.hypot(x-center[0],z-center[1])))+2;
  return {id:'ramoji-approach-'+i,center,radius,near:74,far:218,
    build:(art:SiteArt)=>verges(art,section,321+i*3549)};
});
