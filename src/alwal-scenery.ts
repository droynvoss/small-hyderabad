import { seededRandom } from './geo.mjs';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const crowns=['#5d7950','#668457','#719260','#819968','#4e6d4b'];
const paving=['#b9aa91','#c5b6a0','#b2a38c','#cabcaa','#bea994'];

export function gardenTree(art:SiteArt,x:number,z:number,height:number,seed:number,kind:'shade'|'palm'|'flower'='shade'){
  if(kind==='palm'){art.tree(x,z,height,'#74875b',true);return;}
  const random=seededRandom(seed), ground=art.floor(x,z);
  const crownX=x+(random()-.5)*height*.18,crownZ=z+(random()-.5)*height*.24;
  const fork=ground+height*.50;
  art.taperedRod([x,ground,z],[crownX,fork,crownZ],height*.044,height*.027,'#79664e',7);
  for(let i=0;i<4;i++){
    const az=i*Math.PI*.5+random()*.54,spread=height*(.15+random()*.12);
    const a=crownX+Math.cos(az)*spread,b=crownZ+Math.sin(az)*spread;
    const top=ground+height*(.64+random()*.12);
    art.taperedRod([crownX,fork-height*.09,crownZ],[a,top,b],height*.026,height*.009,'#81735a',6);
    art.rock(a,b,height*(.19+random()*.12),height*(.27+random()*.11),top-height*.045,crowns[(i+seed)%crowns.length],az);
    if(kind==='flower')art.rock(a+height*.10,b,height*.105,height*.11,top+height*.18,'#aa7b8e',az);
  }
  art.rock(crownX,crownZ,height*.25,height*.31,ground+height*.78,crowns[(seed+3)%crowns.length],1.3);
}

export function shrub(art:SiteArt,x:number,z:number,radius:number,seed:number,flowers=false){
  const random=seededRandom(seed);
  for(let n=0;n<4;n++){
    const a=2.399*n+random()*.2,r=radius*(n? .44:.08);
    const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
    const y=art.floor(u,v);
    art.rock(u,v,radius*(.52+random()*.24),radius*(.49+random()*.35),y+.012,crowns[(seed+n)%crowns.length],a);
    if(flowers&&n%2===0)art.rock(u,v,radius*.18,radius*.16,y+radius*.4,n?'#cca77f':'#b8798d',a);
  }
}

export function stoneWalk(art:SiteArt,path:Ring,width:number,pitched=false){
  const base=pitched?'#a3957f':'#ab9b85';
  art.path(path,width,.044,base);
  for(let n=1;n<path.length;n++){
    const [x,z]=path[n-1],[a,b]=path[n], length=Math.hypot(a-x,b-z);
    if(length<.08)continue;
    const dx=(a-x)/length,dz=(b-z)/length,cut=Math.min(width*.4,length*.15);
    const rows=Math.max(1,Math.ceil((length-cut*2)/.34)), step=(length-cut*2)/rows;
    for(let row=0;row<rows;row++){
      const start=cut+row*step+.010,end=cut+(row+1)*step-.010;
      if(end<=start)continue;
      const seam=(row%2?.08:-.12)*width;
      const joins=[-width*.47,seam-.012,seam+.012,width*.47];
      const at=(d:number,lane:number):MapPoint=>[x+dx*d-dz*lane,z+dz*d+dx*lane];
      for(const col of [0,2]){
        art.grade([at(start,joins[col]),at(end,joins[col]),at(end,joins[col+1]),at(start,joins[col+1])],.051,paving[(row*3+col+n)%paving.length]);
      }
    }
  }
}

export function courtPaving(art:SiteArt,x:number,z:number,width:number,depth:number,angle=0,shade='#c6b79f',offset=.048) {
  const c=Math.cos(angle),s=Math.sin(angle);
  const at=(u:number,v:number):MapPoint=>[x+u*c+v*s,z-u*s+v*c];
  art.grade([at(-width/2,-depth/2),at(width/2,-depth/2),at(width/2,depth/2),at(-width/2,depth/2)],offset,shade);
  const rows=Math.floor(depth/.32),cols=Math.floor(width/.46);
  for(let row=1;row<rows;row++){
    const v=depth*(row/rows-.5);
    art.path([at(-width/2+.022,v),at(width/2-.022,v)],.013,offset+.004,'#a99c86');
    for(let col=1;col<cols;col++){
      const u=width*(col/cols-.5)+(row%2?.16:0);
      art.path([at(u,v),at(u,v-depth/rows)],.012,offset+.004,'#a99c86');
    }
  }
}

export function plantedBed(art:SiteArt,x:number,z:number,rx:number,rz:number,seed:number){
  art.grade(oval(x,z,rx,rz,16),.038,'#788858');
  for(let i=0;i<7;i++){
    const a=i*Math.PI*2/7;
    shrub(art,x+Math.cos(a)*rx*.64,z+Math.sin(a)*rz*.64,.15,seed+i,i%2===0);
  }
}

export function compoundWall(art:SiteArt,path:Ring,high=.28,color='#bac0a9'){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],length=Math.hypot(a-x,b-z),parts=Math.ceil(length/1.4);
    for(let q=0;q<parts;q++){
      const u=x+(a-x)*q/parts,v=z+(b-z)*q/parts, endX=x+(a-x)*(q+1)/parts,endZ=z+(b-z)*(q+1)/parts;
      const low=art.floor(u,v),end=art.floor(endX,endZ);
      art.beam([u,low+high*.46,v],[endX,end+high*.46,endZ],high,color,.115);
      art.beam([u,low+high,v],[endX,end+high,endZ],.048,'#d2cbb1',.16);
      art.box(u,v,.18,.18,high+.10,low,'#cfc9b2');
    }
  }
}
