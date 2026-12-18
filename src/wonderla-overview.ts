import type { TerrainField } from './terrain';
import { previewBatch } from './preview-batch';
import { racerPoint, recoilOrigin, recoilProfile, secondBeach, skyWheel, wavePools,
  wonderlaCenter, wonderlaPark, wonderlaParking, wonderlaParkingAisles, wonderlaWalks } from './wonderla-layout';

// Use the same survey and ride paths as the full park without loading ride machinery.
export function wonderlaOverview(terrain:Pick<TerrainField,'sampleSurface'|'bounds'|'surfaceSegments'>){
  const grid={bounds:terrain.bounds,segments:terrain.surfaceSegments};
  const [x,z]=wonderlaCenter;
  const {shape,pad,tree,beam,finish}=previewBatch((a,b)=>terrain.sampleSurface(a,b),(u,v)=>[x+u,z+v]);
  pad(wonderlaPark,.08,'#94a875',grid);
  pad(wonderlaParking,.08,'#a79d89',grid);
  for(const [i,[[a,b],[u,v]]] of wonderlaParkingAisles.entries()){
    beam([a,.12,b],[u,.12,v],.74,.064,'#8a8980');
    for(let j=0;j<5;j++){
      const t=.1+j*.19;
      shape(a+(u-a)*t,b+(v-b)*t,.46,.26,.19,.16,['#ded6bf','#64787a','#ad634b'][(i+j)%3]);
    }
  }
  for(const path of wonderlaWalks)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1],[u,v]=path[i];
    beam([a,.115,b],[u,.115,v],.57,.044,'#e1cda9');
  }
  for(const [u,v,w,d,h,tint] of [
    [-13.2,5.35,3.94,9.91,1.04,'#dab878'],[10.49,11.91,2.98,5.12,1.17,'#b66041'],
    [-12.2,-1.22,4.04,3.34,.89,'#e1ca89'],[-9.49,5.94,2.49,3.82,.89,'#efd5a2'],
    [-1.32,6.63,3.54,2.83,1.2,'#e9cd90'],[1.28,10.7,2.77,3.34,1.06,'#388191'],
  ] as const)shape(u,v,w,d,h,.09,tint);
  for(const {center:[u,v],w,d} of [wavePools.wonderla,secondBeach])shape(u,v,w,d,.09,.09,'#4aabc9');
  for(const [u,v,w,d] of [[-7.5,-5.25,3.76,3.1],[-10.82,-6.05,3.04,2.38],[2.44,-1.89,6.18,4.64],[4.58,11.29,2.92,2.16]]){
    pad(Array.from({length:12},(_,i)=>[u+w*.5*Math.cos(i*Math.PI/6),v+d*.5*Math.sin(i*Math.PI/6)]),.18,'#57b4c3',grid);
  }
  for(let i=0;i<3;i++){
    const v=-2.92+i*.83;
    beam([.87,.55+i*.36,v],[4.12,.28,v+.53],.43,.24,i===1?'#229494':'#467e52');
  }
  shape(-3.48,-2.18,1.94,.83,2.44,.08,'#cd8a48');
  for(let lane=0;lane<4;lane++)for(let i=1;i<=3;i++){
    beam(racerPoint('wonderla',lane,(i-1)/3),racerPoint('wonderla',lane,i/3),.37,.16,lane%2?'#d35536':'#f3b22b');
  }
  const {offset:[a,b],radius,angle,deck}=skyWheel;
  shape(a,b,1.92,1.6,deck,.08,'#567579');
  const rim=(i:number):[number,number,number]=>{
    const t=i*Math.PI/8,r=radius*Math.cos(t);
    return [a+r*Math.cos(angle),deck+radius+radius*Math.sin(t),b+r*Math.sin(angle)];
  };
  for(let i=0;i<16;i++){
    beam(rim(i),rim(i+1),.17,.16,'#e49e46');
    if(i%2===0)beam([a,deck+radius,b],rim(i),.078,.073,'#e6dcc4');
  }
  const rails=recoilProfile.map(([u,h,v]):[number,number,number]=>[recoilOrigin[0]+u,h,recoilOrigin[1]+v]);
  for(let i=0;i<rails.length;i++){
    if(i)beam(rails[i-1],rails[i],.24,.17,'#b65239');
    const [u,h,v]=rails[i];
    if(h>1)shape(u,v,.16,.16,h,.06,'#84877e');
  }
  for(let i=0;i<17;i++){
    tree(-14+i*1.47,-8.52-Math.min(3.32,i*.55),i);
    tree(-9+i*1.24,15.15+.85*Math.sin(i*.18),i);
  }
  return finish('wonderla-hyderabad');
}
