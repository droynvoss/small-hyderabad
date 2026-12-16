import {pushpakApproach,pushpakExit} from '../src/rgia-pushpak.mjs';
import {smoothRoad} from '../src/road-layout.mjs';

// The feed has a single RGIA point and no shape for terminal circulation.
// Split the six shared airport legs once when packing, never per vehicle.
export function addPushpakLoop({legs,routes,names,classes}){
  const stand=names.indexOf('RGIA Pickup');
  if(stand<0)throw Error('Missing RGIA stop');
  names[stand]='RGIA Aero Plaza';
  const unload=names.push('RGIA Departures (drop-off)')-1;
  const board=names.push('RGIA Departures (pickup)')-1;
  const road=classes.findIndex(([k,y])=>k==='tertiary'&&!y);
  const service=classes.findIndex(([k,y])=>k==='service'&&!y);
  if(road<0||service<0)throw Error('Missing RGIA road classes');
  const deck=classes.push(['tertiary',1,'rgia-departures'])-1;
  const enter=smoothRoad([[-343.85,1860.32],[-343.85,1862],[-345.94,1864.85],[-351.5,1866.99]],.72);
  const cross=smoothRoad([[-351.5,1866.99],[-364.35,1871.39],[-391.62,1872.03],[-410.29,1866.17]],.94);
  const leave=smoothRoad([[-410.29,1866.17],[-412.18,1864.9],[-413.32,1862.37],pushpakApproach[0]],.72);
  // Westbound buses pull to the terminal side of the raised carriageway.
  const berths=[-374.3,-381.5].map(x=>[x,1871.39-(x+364.35)*.64/27.27+.22]);
  const upperIn=[...cross.filter(([x])=>x>-370),[-372,1871.77],...berths];
  const upperOut=[...berths,[-384,1871.99],...cross.filter(([x])=>x<-385)];
  const rotary=[[-413.81,1834.4],[-414.38,1833.12],[-416.49,1830.69]];
  const eastbound=[[-417.2,1829.5],[-417.44,1827.74],[-416.42,1825.62],
    [-415.04,1824.55],[-413.55,1824.55],[-411.42,1825.4],[-410.22,1827.39],
    [-409.04,1828.42],[-407.71,1828.56],[-379.65,1828.04],[-350.53,1827.49],
    [-348.77,1827.82],[-347.82,1828.33],[-346.73,1829.18],[-345.64,1830.2],
    [-344.56,1830.6],[-343.4,1830.62]];

  function pack(from,to,...sections){
    const points=[],runs=[];
    let x=0,z=0;
    for(const [kind,path] of sections)for(const [u,v,cls=kind] of path){
      const px=Math.round(u*100),pz=Math.round(v*100);
      if(px===x&&pz===z)continue;
      if(points.length&&runs.at(-1)!==cls)runs.push(points.length/2-1,cls);
      points.push(px-x,pz-z);
      x=px;z=pz;
    }
    return [from,to,points,runs];
  }
  const inbound=new Set(),outbound=new Set();
  legs.forEach(([from,to,points,runs],id)=>{
    if(from!==stand&&to!==stand)return;
    let x=0,z=0,j=0;
    const path=[];
    for(let i=0;i<points.length;i+=2){
      x+=points[i];z+=points[i+1];
      if(runs[j+2]===i/2-1)j+=2;
      path.push([x/100,z/100,runs[j+1]]);
    }
    if(to===stand){
      const end=path.findIndex(([u,v])=>u>-345&&v>1834&&v<1836);
      if(end<0)throw Error('RGIA east approach missing');
      legs[id]=pack(from,unload,[road,path.slice(0,end+1)],[road,enter],[deck,upperIn.slice(0,-1)]);
      inbound.add(id);
    }else{
      const west=names[to]==='Shamshabad';
      const start=path.findIndex(([u,v])=>west?u<-416.8:u>-342.5&&v<1831);
      if(start<0)throw Error('RGIA rotary exit missing');
      legs[id]=pack(board,to,[deck,upperOut.slice(1)],[road,leave],[road,rotary],
        [road,west?[]:eastbound],[road,path.slice(start)]);
      outbound.add(id);
    }
  });
  const park=legs.push(pack(unload,stand,[deck,upperOut],[road,leave],[service,pushpakApproach]))-1;
  const climb=legs.push(pack(stand,board,[service,pushpakExit],[road,enter],[deck,upperIn]))-1;
  for(const [,,,sequence] of routes){
    // Preserve published city times. Parking follows the passenger trip;
    // the outbound climb is part of the first timed leg.
    if(inbound.has(sequence.at(-2)))sequence.push(park,156);
    if(outbound.has(sequence[0])){
      if(sequence[1]<=126)throw Error('RGIA departure has no time for the concourse loop');
      sequence[1]-=126;
      sequence.unshift(climb,126);
    }
  }
}
