import { yard } from './heritage-district-kit';
import { facadeMark, walls } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

type Arrival = {
  mark:string; accent:string; gate:[number,number]; beds:[number,number,number][];
};

// Gate indices refer to the two existing wall runs, using end then start.
// Beds fit into gaps between drives, street trees, parking and walkways.
const arrivals:Record<string,Arrival>={
  capgemini:{mark:'CAPGEMINI',accent:'#007ea8',gate:[0,2],beds:[[-1347.95,-177.78,.76],[-1357.05,-168.96,.66],[-1334.22,-155.88,.68]]},
  honeywell:{mark:'HONEYWELL',accent:'#bb4031',gate:[0,1],beds:[[-1268.83,-147.53,.65],[-1274.85,-144.09,.76]]},
  hitachi:{mark:'HITACHI',accent:'#af3933',gate:[0,1],beds:[[-1289.11,-163.49,.49],[-1288.32,-165.25,.49]]},
  virtusa:{mark:'VIRTUSA',accent:'#394d83',gate:[0,0],beds:[[-1287.44,-174.71,.87],[-1295.28,-175.01,.7]]},
  technova:{mark:'TECHNOVA',accent:'#27546a',gate:[0,0],beds:[[-1333.35,-188.9,.43],[-1338.55,-181.94,.39]]},
  sattva:{mark:'SATTVA',accent:'#204872',gate:[0,1],beds:[[-1274.07,-137.92,.82],[-1272.51,-119.13,.71],[-1278.33,-122.69,.71]]},
};

function gate(art:SiteArt,[x,z]:MapPoint,[u,v]:MapPoint,{mark,accent}:Arrival){
  const w=Math.hypot(u-x,v-z);
  const q=yard(art,(x+u)/2,(z+v)/2,Math.atan2(v-z,u-x));
  const y=Math.max(q.grade(-w/2,0),q.grade(w/2,0))+.586;
  for(const side of [-1,1]){
    const t=w*.5*side,base=q.grade(t,0)+.348;
    q.box(t,0,.118,.139,y-base,base,'#d7d8cf');
    for(const s of [-1,1])q.box(t,s*.075,.043,.012,y-base,base,accent);
  }
  q.box(0,0,w+.25,.484,.048,y,accent);
  for(const s of [-1,1])q.box(0,s*.153,w*.78,.023,.016,y-.015,'#ffe8c2','lamp');
  const band=q.rectangle(0,0,w+.188,.437);
  art.prism(band,y+.048,.211,'#f3f2ea','#c6ccc8');
  for(const f of walls(art,band))if(f.length>w)
    facadeMark(f,mark,.5,y+.153,w*.93,.17,.014,accent);
  for(let i=-2;i<=2;i++)q.box(i*w*.19,0,.048,.39,.021,y+.259,'#acb6b3');
}

export function* officeGardens(art:SiteArt,key:string,runs:Ring[]){
  const site=arrivals[key];
  if(!site)return;
  const [i,j]=site.gate;
  gate(art,runs[i][runs[i].length-1],runs[j][0],site);
  for(const [x,z,r] of site.beds){
    const y=art.floor(x,z);
    art.grade(oval(x,z,r,r,20),.061,'#cabfa6');
    art.grade(oval(x,z,r-.063,r-.063,20),.072,'#749657');
    const count=Math.round(r*12);
    for(let j=0;j<count;j++){
      const a=2*Math.PI*j/count,u=x+r*.61*Math.cos(a),v=z+r*.61*Math.sin(a);
      art.rock(u,v,r*.155,r*(j%3?.17:.24),art.floor(u,v)+.078,j%3?'#4d7846':'#c37b54',a);
    }
    if(r>.55){
      art.tree(x,z,r*1.19,'#4a7647',true,'canopy');
      // A pair of curved timber seats set into the garden edge.
      for(const s of [0,Math.PI])for(let k=-2;k<=2;k++){
        const a=s+k*.19,px=x+r*.91*Math.cos(a),pz=z+r*.91*Math.sin(a);
        const q=yard(art,px,pz,a),g=art.floor(px,pz);
        q.box(0,0,.071,r*.166,.043,g+.055,'#a59b86');
        q.box(0,0,.102,r*.169,.022,g+.098,'#ac734b');
      }
    }else art.rock(x,z,r*.27,.162,y+.092,'#51804d');
    yield;
  }
}
