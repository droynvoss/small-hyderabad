// Distinct carriageways often meet the junction at different nodes. Follow
// the actual incoming segment, with the crossing set back from the turn.
// dx,dz point outwards, so the driver approaches in the opposite direction.
// Paint and footfall share the measured pavement rise over the ground mesh.
// Climbing approaches need extra lift to clear the road triangles.
function approach(ax,az,bx,bz,halfWidth,phase,setback=1.28,twoWay=false,paintLift=.145){
  const length=Math.hypot(ax-bx,az-bz);
  const dx=(ax-bx)/length,dz=(az-bz)/length;
  return {x:bx+dx*setback,z:bz+dz*setback,dx,dz,halfWidth,phase,twoWay,paintLift,bank:0};
}

export const cityJunctions=[
  {name:'Paradise',x:238.6,z:-426.4,approaches:[
    approach(226.08,-427.43,237.96,-427.49,.54,0,1.50),
    approach(247.40,-425.39,239.22,-425.27,.54,0,2.28),
    approach(238.56,-416.37,238.08,-425.28,.485,1),
    approach(238.41,-438.87,239.11,-428.81,.56,1),
  ]},
  {name:'Ameerpet',x:-223.1,z:-352.6,approaches:[
    approach(-217.86,-341.91,-221.79,-348.07,.56,0,1.05),
    approach(-228.73,-367.77,-221.88,-352.87,.56,0,2.1,true,.179),
    approach(-211.04,-354.96,-219.61,-353.68,.435,1),
  ]},
  {name:'LB Nagar',x:912.1,z:651.7,approaches:[
    approach(928.29,662.72,913.83,653.12,.54,0,2.1),
    approach(909.96,646.39,913.06,648.86,.36,0,1.7),
    approach(918.71,646.97,915.77,650.64,.54,1,1.8),
  ]},
  {name:'Cyber Towers',x:-890.4,z:-516.5,approaches:[
    approach(-903.75,-533.94,-895.59,-524.19,.54,0,1.28,false,.155),
    approach(-882.99,-508.46,-887.10,-512.84,.358,0,1.8,true,.179),
    approach(-906.14,-508.50,-896.24,-515.71,.54,1,2.1,false,.155),
    approach(-880.99,-527.20,-885.55,-521.86,.54,1),
  ]},
  {name:'Punjagutta',x:-133.9,z:-243,approaches:[
    approach(-138.53,-251.49,-134.95,-246.06,.56,0),
    // Banked outer lane on the Punjagutta ramp.
    {...approach(-127.64,-230.56,-131.59,-237.95,.56,0,1.4,false,.185),bank:.05},
    approach(-139.79,-241.87,-137.56,-242.28,.54,1,.95),
    approach(-130.83,-244.44,-131.76,-243,.54,1,1.1),
  ]},
];

// The visual lenses, drivers and pedestrians all read the same simulation
// clock, including while paused. Each change has one second of all-red.
export function signalCycle(x,z,phase,seconds,period=40){
  return (seconds+Math.floor(Math.abs(x*.37+z*.29)%40)+phase*20)%period;
}
export function signalPhase(x,z,phase,seconds){
  const t=signalCycle(x,z,phase,seconds);
  return t<16?2:t<19?1:0;
}

// Nearby cars need a continuous distance to the line to brake. Keep the
// lookup local to one cell, even at a junction shared with a flyover.
const cell=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8);
export class SignalStops {
  cells=new Map();
  stops=[];

  constructor(junctions,elevation){
    for(const {x:cx,z:cz,approaches} of junctions){
      for(const approach of approaches){
        const {x,z}=approach;
        const stop={...approach,cx,cz,y:elevation(x,z),slot:2};
        this.stops.push(stop);
        for(let a=Math.floor((x-4)/8);a<=Math.floor((x+4)/8);a++){
          for(let b=Math.floor((z-4)/8);b<=Math.floor((z+4)/8);b++){
            const key=a*65536+b;
            const list=this.cells.get(key);
            if(list)list.push(stop);else this.cells.set(key,[stop]);
          }
        }
      }
    }
  }

  setTime(seconds){
    for(const stop of this.stops){
      const t=signalCycle(stop.cx,stop.cz,stop.phase,seconds);
      stop.slot=signalPhase(stop.cx,stop.cz,stop.phase,seconds);
      stop.pedestrians=stop.twoWay&&t>=21&&t<37;
    }
  }

  // Green approaches are still junctions. Keep passing traffic in lane
  // before the signal changes and ignore a street under a flyover.
  approach(x,z,dx,dz,y){
    const nearby=this.cells.get(cell(x,z));
    if(!nearby)return;
    for(const stop of nearby){
      if(dx*stop.dx+dz*stop.dz>-.78||Math.abs(y-stop.y-.12)>.24)continue;
      const ax=x-stop.x,az=z-stop.z,along=ax*stop.dx+az*stop.dz;
      if(along>=-1&&along<=3.5&&Math.abs(ax*stop.dz-az*stop.dx)<stop.halfWidth+.1)return stop;
    }
  }

  distance(x,z,dx,dz,half,y,newcomer=false,tolerance=0){
    const nearby=this.cells.get(cell(x,z));
    if(!nearby)return Infinity;
    let remaining=Infinity;
    for(const stop of nearby){
      if(stop.slot===2||Math.abs(y-stop.y-.12)>.24)continue;
      const direction=dx*stop.dx+dz*stop.dz;
      if(direction>-.78&&(!stop.pedestrians||direction<.78))continue;
      const ax=x-stop.x,az=z-stop.z;
      if(Math.abs(ax*stop.dz-az*stop.dx)>stop.halfWidth+.035)continue;
      const along=(ax*stop.dx+az*stop.dz)*(direction>0?-1:1);
      // Let committed vehicles clear, but never introduce one on the stripes.
      const gap=along-half-.32;
      if(newcomer?along>=-half-.32:gap>=-tolerance)remaining=Math.min(remaining,gap);
    }
    return remaining;
  }

  blocks=(x,z,dx,dz,half,newcomer,y)=>this.distance(x,z,dx,dz,half,y,newcomer,.25)<=0;
}
