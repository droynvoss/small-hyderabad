import * as T from 'three';
import type { StationBuilder } from './rail-station-models';

import { assembly, hoist, warningLights, type Member } from './crane-rig';

const colors={tower:'#c5794d',edge:'#b35439',steel:'#859594'};

function towerCrane(b:StationBuilder,group:T.Group) {
  const x=14.88,z=-9.0,ground=b.ground(x,z),height=5.86;
  b.box(x,z,.79,.74,.16,ground,'#a6a395');
  for(const a of [-.133,.133])for(const d of [-.133,.133])
    b.box(x+a,z+d,.042,.042,height,ground+.09,colors.tower);
  for(let y=.18;y<height-.30;y+=.43)for(const side of [-1,1]){
    b.beam([x-.13,ground+y,z+side*.13],[x+.13,ground+y+.37,z+side*.13],.028,colors.edge);
    b.beam([x+side*.13,ground+y,z+.13],[x+side*.13,ground+y+.37,z-.13],.028,colors.tower);
  }
  b.lightCourt(x,z,ground+1.08,4.5,7.6);
  for(const side of [-1,1]){
    b.box(x+side*.17,z,.099,.185,.096,ground+1.42,colors.steel);
    b.lamp(x+side*.17,z,ground+1.41,.115,.175);
  }
  const pivot=new T.Group();
  pivot.position.set(x,ground+height+.11,z);
  const members:Member[]=[];
  const end=10.68,start=-2.62;
  for(const side of [-1,1]){
    const z=side*.10;
    members.push([[start,0,z],[end,0,z],.068,colors.tower],[[start,.245,z],[end,.245,z],.050,colors.tower]);
    members.push([[start,.01,z],[-.24,.01,z],.126,'#737b75']);
    for(let x=start;x<end-.1;x+=.493){
      members.push([[x,0,z],[x,.245,z],.035,colors.edge]);
      members.push([[x,0,z],[Math.min(x+.493,end),.245,z],.030,colors.tower]);
    }
  }
  members.push([[-.32,.34,0],[-.32,1.04,0],.087,colors.edge], [[-.32,1.02,0],[end,.245,0],.025,colors.steel],
    [[-.32,1.02,0],[start,.245,0],.026,colors.steel],[[.29,-.075,.18],[.29,.21,.18],.215,'#617981']);
  pivot.add(assembly(members));
  group.add(pivot);
  const moveHook=hoist(pivot,true);
  const lights=warningLights(pivot,[[-.32,1.08,0],[end,.295,0],[start,.295,0]]);
  return (t:number,night:boolean)=>{
    lights.visible=night;
    pivot.rotation.y=-2.68+.36*Math.sin(t*.105);
    moveHook(6.68+1.28*Math.sin(t*.078+.35),-.042,.99+.42*Math.sin(t*.16+.5));
  };
}

export function createJunctionCraneMotion(builder:StationBuilder) {
  const group=new T.Group();
  group.name='secunderabad-construction-cranes';
  const update=towerCrane(builder,group);
  update(0,false);
  return {group,update};
}
