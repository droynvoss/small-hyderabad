import type { StationBuilder } from './rail-station-models';
import { railStationPoint, type RailStationSite } from './rail-station-sites';
import type { MapPoint } from './transit-data';

type Point3=[number,number,number];

// Distances in the surveyed stopping-line frame. Leave room for the
// adjacent through lines. A negative or positive offset is local to the
// direction of the route, not east or west.
// [left inner edge distance, right inner edge distance, mapped footbridge]
const faces:Record<string,[number,number,number?]>={
  'umdanagar':[.30,.30,-1.52], 'budvel':[1.23,.30],
  'npa-shivaram-pally':[1.12,.30], 'huppuguda':[.67,.35,-3.92],
  'yakutpura':[.41,.41,.27], 'dabirpura':[.69,.30], 'malakpet':[.56,.49],
  'vidyanagar':[.84,.3,-.01], 'jamai-osmania':[.78,.33,-3.45],
  'arts-college':[.74,.4,.18], 'sitaphalmandi':[.80,.51,.15],
  'nature-cure-hospital':[.78,.30,-4.5], 'fateh-nagar':[.8,.3],
  'borabanda':[.82,.43,3.28], 'hafeezpet':[2.4,.46,-3.61],
  'chandanagar':[.79,.31,3.95], 'necklace-road':[1.04,.30],
  'khairatabad':[1.34,.36], 'telapur':[.36,1.3], 'bhel':[.38,.30],
  'ramachandrapuram-ts':[.81,.3], 'gundla-pochampally':[1.41,.32],
  'bolarum-bazaar':[.89,.3,1.38], 'cavalry-barracks':[1.34,.3,-2.33],
  'ammuguda':[.87,.32,-5.69], 'dayanand-nagar':[.76,.3,-.15],
  'malkajgiri':[.9,.3,2.09], 'lalaguda-gate':[.39,.30,1.01],
  'bhudevi-nagar':[1.04,.31], 'suchitra-centre':[.92,.42],
  'ferozguda':[.99,.48],
};

// Retain the actual curve through the halt. The station heading alone
// leaves the Lalaguda platform hanging across the rails at both ends.
function stoppingCurve({origin:[x,z],heading}:RailStationSite,line:MapPoint[]){
  const c=Math.cos(heading),s=Math.sin(heading);
  const points:MapPoint[]=[];
  for(const [a,b] of line){
    if(Math.abs(a-x)>40||Math.abs(b-z)>40)continue;
    points.push([(a-x)*c-(b-z)*s,(a-x)*s+(b-z)*c]);
  }
  return (at:number)=>{
    for(let i=1;i<points.length;i++){
      const [u,a]=points[i-1],[v,b]=points[i];
      if(a===b||at<Math.min(a,b)||at>Math.max(a,b))continue;
      const offset=u+(v-u)*(at-a)/(b-a);
      if(Math.abs(offset)<2)return offset;
    }
    return 0;
  };
}

export function buildSuburbanHalt(b:StationBuilder,site:RailStationSite,line:MapPoint[]){
  const id=site.id.slice(5);
  const [left,right,bridge]=faces[id]??[.31,.31];
  const curve=stoppingCurve(site,line);
  // Finish before the Lalaguda road crossing. Leave a landing at both
  // flights of stairs when the overbridge is towards a platform end.
  const start=Math.min(-6.9,(bridge??0)-3.7),end=id==='lalaguda-gate'?5.8:Math.max(6.9,(bridge??0)+3.7);
  const landings:number[]=[];
  for(const side of [-1,1]){
    const gap=side<0?left:right;
    const narrow=side<0&&id==='lalaguda-gate'||side>0&&id==='sitaphalmandi';
    // The east island at Malkajgiri continues to the waiting room beside
    // the relief siding. Its two detached roof proxies occupy this apron.
    const width=narrow?.56:id==='malkajgiri'&&side>0?1.64:.78;
    const offset=side*(gap+width/2);
    const shelters:[number,number][]=[];
    const addRoof=(a:number,d:number)=>{
      if(d-a<2.1)return;
      const centre=(a+d)/2,half=Math.min((d-a)/2,2.7);
      shelters.push([centre-half,centre+half]);
    };
    if(bridge===undefined)addRoof(-2.75,2.75);
    else{
      const towardsEnd=side>0;
      const clearance=towardsEnd?3.42:.49;
      addRoof(start+1.55,bridge-(towardsEnd?.49:3.42));
      addRoof(bridge+clearance,end-1.55);
    }
    const fitted=b.platform({offset,width,length:end-start,center:(end+start)/2,curve,painted:true,
      shelters,tint:side<0?'#7596ad':'#8aa6b6',customWalks:true});
    if(!fitted)continue;
    const x=(z:number,lane:number)=>fitted(z,.5+side*lane);
    const base=(z:number,lane:number):Point3=>{
      const u=x(z,lane);
      return [u,b.ground(u,z)+.26,z];
    };
    if(bridge!==undefined)landings.push(x(bridge,.16));
    // The outer face is fenced in sections, with a gate clear of the
    // stairs and a continuous low kerb under the railings.
    const gate=id==='malkajgiri'?(side<0?-1.35:0):bridge===undefined?0:bridge-side*.91;
    for(const [a,d] of [[start,gate-.43],[gate+.43,end]]){
      const panels=Math.ceil((d-a)/.87);
      let prev=base(a,.46);
      for(let i=0;i<=panels;i++){
        const next=base(a+(d-a)*i/panels,.46);
        b.box(next[0],next[2],.047,.047,.195,next[1],'#ece0c8');
        if(i){
          for(const height of [.04,.109,.17]){
            b.beam([prev[0],prev[1]+height,prev[2]],[next[0],next[1]+height,next[2]],
              height===.04?.079:.018,height===.04?'#b5ad9a':'#416373');
          }
        }
        prev=next;
      }
    }
    if(id==='malkajgiri'&&side>0){
      const [wx,wy,wz]=base(1,.33);
      b.box(wx,wz,.40,1.35,.37,wy,'#dec193');
      b.box(wx,wz,.50,1.48,.055,wy+.37,'#9f604a');
      for(const dz of [-.43,-.21,.21,.43])b.glass(wx-.204,wz+dz,.017,.15,.13,wy+.145,'#406371');
      b.box(wx-.205,wz,.018,.15,.25,wy,'#30434a');
    }
    const signAt=side>0?start+1:end-1;
    const [u,y,v]=base(signAt,.25);
    b.nameboard(u,v,y,1.13,Math.PI/2);
    // Both streams follow the deck including its vertical profile.
    // Keep the clear lane between the safety strip and the stair posts.
    const sections=Math.ceil((end-start)/8);
    for(let i=0;i<sections;i++){
      const a=start+(end-start)*i/sections+.26,d=start+(end-start)*(i+1)/sections-.26;
      const points:Point3[]=[],distances=[0];
      const count=Math.ceil((d-a)/.71);
      for(let n=0;n<=count;n++){
        const [px,py,pz]=base(a+(d-a)*n/count,-.225);
        const [wx,wz]=railStationPoint(site,[px,pz]);
        if(n)distances.push(distances[n-1]+Math.hypot(wx-points[n-1][0],wz-points[n-1][2]));
        points.push([wx,py+b.groundElevation+.006,wz]);
      }
      b.passengerWalks.push({from:points[0],to:points.at(-1)!,path:{points,distances},count:4,kind:'rail'});
    }
  }
  if(bridge!==undefined&&landings.length===2)b.footbridge(landings[0],landings[1],bridge,.34,1.06,'#9fb3c4',true,'in');
}
