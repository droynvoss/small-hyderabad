import { boundary } from './cantonment-landscape';
import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { oval, type SiteArt, type Ring } from './site-model-kit';
import plan from './esic-grounds.json';

const paints=['#f6f2df','#91aaba','#eee8dd','#b54d42','#526c7d','#dadfe0'];

// The long western wing has a separate block across the gate road.
// Leave the two existing road loops and the Metro footway uninterrupted.
export function* esicGrounds(art:SiteArt){
  const edges=plan.edges as Ring[];
  art.grade(edges.flat(),.018,'#aac887');
  for(const run of edges)boundary(art,run,.245);
  // Only a narrow median fits between the two southern drives.
  const rail=plan.rail as Ring;
  for(let i=1;i<rail.length;i++){
    const [x,z]=rail[i-1],[u,v]=rail[i],n=Math.ceil(Math.hypot(u-x,v-z)/.38);
    const at=(j:number):[number,number]=>[x+(u-x)*j/n,z+(v-z)*j/n];
    for(let j=0;j<n;j++){
      const a=at(j),b=at(j+1),y=art.floor(...a);
      art.cylinder(...a,.018,.23,y,'#496574',6);
      for(const dy of [.09,.21])art.taperedRod([a[0],y+dy,a[1]],[b[0],art.floor(...b)+dy,b[1]],.011,.011,'#526c76',5);
    }
  }
  for(const [i,path] of (plan.walks as Ring[]).entries())
    art.path(path,i===0?.59:.19,.048,i===0?'#a49b8e':'#ead1a3');
  for(const drive of plan.drives as Ring[])art.path(drive,.56,.052,'#a49b8e');
  for(const [i,edge] of edges.entries()){
    for(const [x,z] of [edge[0],edge[edge.length-1]]){
      if((i===3||i===4)&&z> -463)continue;
      const y=art.floor(x,z);
      art.box(x,z,.14,.14,.42,y,'#f5eddc');
      art.box(x,z,.17,.17,.06,y+.42,'#256580');
      art.lamp(x,z,y+.49);
    }
  }
  yield;

  // All bays are normal to their aisle. Break the paint and the parked
  // rows where the access lane crosses them, including the link between lots.
  for(const [lot,[x,z,w,d,turn]] of plan.lots.entries()){
    const q=yard(art,x,z,turn),count=Math.floor(w/.34),pitch=w/count;
    art.grade(q.rectangle(0,0,w,d),.056,'#a49b8e');
    for(const side of [-1,1])for(let i=0;i<count;i++){
      const u=(i+.5)*pitch-w/2,v=side*(d*.5-.317);
      if((lot===0&&Math.abs(u-(side<0?.36:2.45))<.5)||
         (lot===1&&side<0&&Math.abs(u+1)<.52))continue;
      art.path([q.at(u-pitch/2,v-.257),q.at(u-pitch/2,v+.257)],.019,.068,'#fff5cf');
      art.path([q.at(u-pitch/2,v+.257*side),q.at(u+pitch/2,v+.257*side)],.018,.069,'#fff5cf');
      if((i*3+lot+side)%5===0)continue;
      art.parkVehicle('car',...q.at(u,v),turn+side*Math.PI/2,.444,.074,paints[(i+lot+side+1)%paints.length]);
    }
    yield;
  }
  for(const [x,z,r] of [[-261.24,-479,.74],[-265.66,-474.89,.62]]){
    const y=art.floor(x,z);
    art.grade(oval(x,z,r,r*.82,28),.06,'#e9d4af');
    art.grade(oval(x,z,r-.08,r*.82-.08,28),.073,'#82ac57');
    art.tree(x,z,.97,'#579048',true,'canopy');
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      art.ellipsoid(x+(r-.2)*Math.cos(a),z+(r*.82-.19)*Math.sin(a),y+.128,.087,.074,.084,i%3?'#719741':'#d78052');
    }
  }
  const greens=['#467f60','#6b9a43','#519350','#78a455','#498966','#82ab43'];
  for(const [i,[x,z,h]] of plan.trees.entries()){
    art.tree(x,z,h,greens[i%greens.length],i%12===4,'canopy');
    if(h>.92&&i%12!==4){
      // Offset sunlit crown and understory stay inside the tree clearance.
      const y=art.floor(x,z);
      art.rock(x+h*.13,z-h*.08,h*.28,h*.31,y+h*.72,greens[(i+3)%greens.length],i,'canopy');
      for(const side of [-1,1])
        art.rock(x+side*h*.23,z+h*.09,h*.13,h*.14,y+.07,side===1?'#739d42':'#618d43',i,'canopy');
    }
    if(i%22===21)yield;
  }
  for(const [x,z] of [[-277.82,-476.22],[-261.84,-462.84],[-253.82,-460.5],[-264.54,-488.35]])
    poleLight(art,x,z,.69);
}

// Roof plant is anchored to individual wings instead of the bounding
// rectangle, whose centre can fall in an open court.
const plant=[
  [-264.21,-469.19,.071],[-268.12,-465.02,.076],[-268.85,-478.34,-.086],
  [-255.77,-481.63,1.49],[-253.29,-469.65,1.62],[-258.65,-469.83,1.63],
];
export function esicRoof(art:SiteArt,index:number,y:number){
  if(!plant[index])return;
  const [x,z,turn]=plant[index],q=yard(art,x,z,turn);
  q.box(0,0,1.05,.58,.18,y,'#d4dbd7');
  for(const u of [-.31,0,.31]){
    art.cylinder(...q.at(u,0),.117,.052,y+.18,'#728791',12);
    art.cylinder(...q.at(u,0),.08,.016,y+.232,'#445969',12);
  }
  if(index>3)return;
  for(const side of [-1,1])for(let i=0;i<4;i++)for(let j=0;j<3;j++)
    q.box(side*(.93+i*.43),(j-1)*.35,.406,.322,.07,y,'#456273');
}
