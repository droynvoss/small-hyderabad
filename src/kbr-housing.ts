import { yard } from './heritage-district-kit';
import type { SiteArt, Ring } from './site-model-kit';
import plots from './kbr-housing-grounds.json';

// Entrances and open spaces follow the gaps in the tile road network. The
// planting and amenity positions are illustrative, not surveyed property lines.
// https://www.adityacc.com/hyderabad/aditya-empress-towers/
// https://www.adityacc.com/hyderabad/aditya-empress-towers-annexe/
type Pad=[number,number,number,number,number];
type Plot={lawns:Ring[];walls:Ring[];trees:Ring;gates:Ring[];
  pool?:Pad[];sport?:Pad[];pergola?:Pad[];parking?:Pad[]};
const sand='#e5d3af',iron='#434e54',white='#f7efdc';

function boundary(art:SiteArt,plot:Plot,large:boolean){
  for(const line of plot.walls){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[u,v]=line[i];
      const n=Math.ceil(Math.hypot(u-x,v-z)/.8);
      for(let k=0;k<n;k++){
        const a=x+(u-x)*k/n,b=z+(v-z)*k/n,c=x+(u-x)*(k+1)/n,d=z+(v-z)*(k+1)/n;
        const y=art.floor(a,b)+.04,h=art.floor(c,d)+.04;
        art.box(a,b,.049,.054,.182,y,sand);
        art.box((a+c)*.5,(b+d)*.5,Math.hypot(a-c,b-d),.038,.126,(y+h)*.5,sand,Math.atan2(b-d,c-a));
        art.beam([a,y+.168,b],[c,h+.168,d],.017,iron);
      }
    }
  }
  for(const [[x,z],[u,v]] of plot.gates){
    const top=Math.max(art.floor(x,z),art.floor(u,v))+(large?.65:.298);
    const gauge=large?.135:.059;
    for(const [a,b] of [[x,z],[u,v]]){
      const y=art.floor(a,b)+.036;
      art.box(a,b,gauge,gauge,top-y,y,'#ad7c53');
      art.box(a,b,gauge*1.19,gauge*1.19,.043,top,white);
      art.box(a,b,gauge*.71,gauge*.71,.05,top+.044,'#ffdfa0',0,'lamp');
    }
    // Leave the carriageway at the mapped grade under the portal.
    if(large){
      const turn=Math.atan2(z-v,u-x),span=Math.hypot(u-x,v-z);
      art.box((x+u)/2,(z+v)/2,span,.146,.106,top-.087,sand,turn);
      art.box((x+u)/2,(z+v)/2,span+.135,.218,.026,top+.008,iron,turn);
    }
  }
}

function recreation(art:SiteArt,plot:Plot){
  for(const [x,z,w,d,turn]of plot.pool??[]){
    const q=yard(art,x,z,turn);
    art.grade(q.rectangle(0,0,w,d),.055,'#e3ccb2');
    const rim:Ring=[];
    for(let k=0;k<32;k++){
      const a=k*Math.PI/16;
      rim.push(q.at((w*.5-.091)*Math.cos(a),(d*.5-.104)*Math.sin(a)*(1+.15*Math.cos(a*2))));
    }
    art.grade(rim,.064,'#50b6c2');
    art.path([...rim,rim[0]],.039,.07,white);
    for(const u of [-.19,0,.19])art.path([q.at(u,-.21),q.at(u,.21)],.016,.068,'#328fa9');
    for(const v of [-.12,.12])q.box(-w*.38,v,.027,.027,.113,q.grade(-w*.38,v)+.068,iron);
  }
  for(const [x,z,w,d,turn]of plot.sport??[]){
    const q=yard(art,x,z,turn);
    art.grade(q.rectangle(0,0,w,d),.057,'#668875');
    art.grade(q.rectangle(0,0,w*.86,d*.81),.061,'#b66950');
    const lines=q.rectangle(0,0,w*.86,d*.81);
    art.path([...lines,lines[0]],.014,.067,white);
    art.path([q.at(-w*.25,0),q.at(w*.25,0)],.013,.067,white);
    for(const side of [-1,1]){
      art.path([q.at(w*.25*side,-d*.4),q.at(w*.25*side,d*.4)],.011,.067,white);
      q.box(0,side*d*.43,.023,.023,.127,q.grade(0,side*d*.43)+.056,iron);
    }
    q.box(0,0,.012,d*.86,.084,q.grade(0,0)+.08,white);
  }
  for(const [x,z,w,d,turn]of plot.pergola??[]){
    const q=yard(art,x,z,turn);
    art.grade(q.rectangle(0,0,w,d),.062,'#c9ad8c');
    const top=q.grade(0,0)+.322;
    for(const u of [-.43,.43])for(const v of [-.4,.4]){
      const y=q.grade(w*u,d*v)+.054;
      q.box(w*u,d*v,.03,.03,top-y,y,iron);
    }
    for(const v of [-.4,.4])q.box(0,d*v,w,.031,.021,top,iron);
    for(let i=-4;i<=4;i++)q.box(w*i/9,0,w*.068,d,.024,top+.02,'#9b6542');
    q.box(0,d*.17,w*.7,d*.26,.055,top-.242,'#a16f52');
  }
}

// Compact residential plots use the available setbacks, with returns to
// shared walls where the street or neighbouring buildings leave no yard.
export function* apartmentYard(art:SiteArt,id:string){
  if(!Object.hasOwn(plots,id))return false;
  yield* housingGrounds(art,id as keyof typeof plots);
  return true;
}

export function* housingGrounds(art:SiteArt,id:keyof typeof plots){
  const plot=plots[id] as unknown as Plot;
  for(const ring of plot.lawns)art.grade(ring,.039,'#8aad72');
  boundary(art,plot,id==='empress');
  yield;
  recreation(art,plot);
  for(const [x,z,w,d,turn]of plot.parking??[]){
    const q=yard(art,x,z,turn);
    const n=Math.floor(w/.278);
    art.grade(q.rectangle(0,0,w,d),.058,'#a89f92');
    for(let i=0;i<=n;i++){
      const u=w*(i/n-.5);
      art.path([q.at(u,-d/2),q.at(u,d/2)],.014,.064,white);
      if(i<n&&i%4!==2)art.parkVehicle('car',...q.at(u+w/(2*n),0),turn+Math.PI/2,.409,.067);
    }
  }
  for(const [i,[x,z]] of plot.trees.entries()){
    const h=id==='empress'?.57+(i%3)*.072:.46;
    art.tree(x,z,h,['#548547','#37765c','#42773c'][i%3],i%4===1);
    if(i%8===7)yield;
  }
}

// The developer lists roof helipads. Only fit a deck where the measured
// roof core can accommodate one without overhanging the parapet.
export function empressRoof(art:SiteArt,ring:Ring,[x,z,r]:[number,number,number],height:number){
  if(r<.88)return;
  const top=Math.max(...ring.map(p=>art.floor(...p)))+height+.09;
  const radius=Math.min(r*.83,.98);
  const deck=top+.285;
  const q=yard(art,x,z,.343);
  for(const u of [-1,1])for(const v of [-1,1]){
    q.box(u*radius*.51,v*radius*.51,.055,.055,.285,top,'#b7ac98');
  }
  art.cylinder(x,z,radius,.055,deck,'#667d77',24);
  art.cylinder(x,z,radius*.83,.006,deck+.055,white,24);
  art.cylinder(x,z,radius*.77,.006,deck+.061,'#667d77',24);
  for(const side of [-1,1])q.box(side*.18,0,.079,.58,.008,deck+.068,white);
  q.box(0,0,.38,.079,.008,deck+.068,white);
}
