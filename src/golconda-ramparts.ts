import type { Ring, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// The surveyed curtain stops at either end of the western ridge.
// Follow the ridge around the summit, joining the mapped retaining wall at the north saddle.
export const ridgeClosure:Ring=[
  [-692.2,217.922],[-694.18,219.84],[-696.85,221.23],[-698.32,224.11],[-700.522,227.369],[-702.13,230.64],
  [-703.84,233.55],[-704.41,238.55],[-704.27,241.38],[-705.21,245.22],[-704.44,248.99],[-702.015,251.883],
];

const links:Ring[]=[
  [[-700.07,240.67],[-700.96,243],[-697.1,244.49]],
  [[-689,233.78],[-686.62,234.43],[-685.12,233.81],[-683.63,233.07]],
  [[-696.75,243.44],[-696.69,241.85],[-696.25,240.74]],
  [[-658.42,238.08],[-657.18,238.06]],
  [[-663.79,224.8],[-663.79,226.9],[-663.667,229.17]],
  [[-672.395,228.307],[-672.83,224.56],[-673.2,221.62]],
];
export const rampartClearance=[ridgeClosure,...links];

// Open the masonry at the actual intersections rather than drawing paths underneath it.
export const passages:{wall:number;center:MapPoint;radius:number;angle:number}[]=[
  {wall:238304708,center:[-656.809,237.201],radius:.53,angle:-.215},
  {wall:766063231,center:[-680.76,234.821],radius:.49,angle:.761},
  {wall:766064473,center:[-688.687,233.865],radius:.49,angle:-1.556},
];
const bastions:Ring=[
  [-694.62,251.987],[-688.364,254.821],[-680.75,261.139],[-681.636,266.806],
  [-661.628,270.645],[-655.609,237.464],[-671.543,214.793],[-678.814,210.905],
  [-687.03,210.171],ridgeClosure[0],ridgeClosure[4],ridgeClosure[7],ridgeClosure[9],ridgeClosure[11],
];

export function* golcondaRamparts(art:SiteArt) {
  for(const [i,path] of links.entries())art.path(path,.32,i<3?.131:-.338,i<3?'#b6a78d':'#b3a086');
  for(const {center:[x,z],angle,radius} of passages){
    const y=art.floor(x,z),dx=Math.cos(angle),dz=-Math.sin(angle);
    for(const sign of [-1,1]){
      const d=sign*radius;
      art.box(x+d*dx,z+d*dz,.31,.64,1.41,y-.52,'#938571',angle);
      for(let i=0;i<3;i++){
        const offset=d-sign*(.03+i*.046);
        art.box(x+offset*dx,z+offset*dz,.31,.65,.075,y+.683+i*.07,'#af9f87',angle);
      }
    }
    art.box(x,z,radius*2+.33,.65,.19,y+.89,'#958972',angle);
    art.box(x,z,radius*2+.41,.73,.061,y+1.08,'#c2b49c',angle);
  }
  yield;
  for(const [i,[x,z]] of bastions.entries()){
    const y=art.floor(x,z),radius=i%3===0?.69:.54;
    art.cylinder(x,z,radius+.095,1.57,y-.72,'#998e7a',16,radius);
    art.cylinder(x,z,radius+.045,.083,y+.84,'#c4b49a',16);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,px=x+Math.sin(a)*(radius-.07),pz=z+Math.cos(a)*(radius-.07);
      art.box(px,pz,radius*.37,.17,.19,y+.92,j%2?'#a29886':'#ada08b',a);
    }
    if(i%5===0)yield;
  }
}
