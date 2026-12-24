import { yard } from './heritage-district-kit';
import { type Ring, type SiteArt } from './site-model-kit';

const canopy=['#537843','#698948','#407153','#749455'];
const paint=['#f7f4e8','#727d88','#b45238','#e7e5df','#395065','#a7adb0'];

// Rows sit beside the surveyed service lanes. Keep a full bay clear at intervals.
export function parking(art:SiteArt,x:number,z:number,turn:number,count:number,scooters=false){
  const q=yard(art,x,z,turn),pitch=scooters?.146:.29,depth=scooters?.31:.54;
  const width=count*pitch;
  art.grade(q.rectangle(0,0,width+.07,depth+.05),.053,'#868882');
  for(let i=0;i<=count;i++){
    const u=i*pitch-width/2;
    art.path([q.at(u,-depth/2),q.at(u,depth/2)],.014,.065,'#e6dbb5');
    if(i===count||(i+Math.round(x+z))%5===0)continue;
    const index=Math.abs(i+Math.round(x))%paint.length;
    art.parkVehicle(scooters?'scooter':'car',...q.at(u+pitch/2,0),
      turn+Math.PI*(index%2?.5:-.5),scooters?.195:.414,.073,paint[index]);
  }
}

export function grove(art:SiteArt,points:Ring,size=.93,palm=false){
  for(const [i,[x,z]] of points.entries()){
    art.tree(x,z,size*(.82+(i*7%5)*.061),canopy[i%4],palm,'canopy');
  }
}

export function promenade(art:SiteArt,path:Ring){
  art.path(path,.4,.069,'#b19e84');
  art.path(path,.32,.078,'#d6c6ab');
  art.lakeWalk(path,.078);
}


/** A planted strip with a low stone kerb, graded to the pavement. */
export function garden(art:SiteArt,x:number,z:number,turn:number,length:number,width:number,trees:number){
  const q=yard(art,x,z,turn);
  art.grade(q.rectangle(0,0,length,width),.081,'#cbbfa4');
  art.grade(q.rectangle(0,0,length-.1,width-.1),.092,'#748f55');
  for(let i=0;i<trees;i++){
    const u=length*((i+.5)/trees-.5);
    const [px,pz]=q.at(u,0);
    art.tree(px,pz,Math.min(width+.12,.91)*(i%3===1?.84:1),canopy[i%4],i%4===2,'canopy');
    for(const side of [-1,1]){
      const [a,b]=q.at(u+side*length/trees*.28,side*width*.18);
      art.rock(a,b,.114,.107,art.floor(a,b)+.093,i%3?'#53743e':'#b97861',u);
    }
  }
}
