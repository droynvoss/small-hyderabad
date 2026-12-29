import script from './logos/pista-house.svg?raw';
import type { SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Keep the two paths in the shop chunk so a cold visit paints the actual
// script in the first atlas, even before any image requests finish.
let letters:Path2D[]|undefined;
export function pistaMark(g:CanvasRenderingContext2D,ratio:number){
  letters??=Array.from(script.matchAll(/ d="([^"]+)"/g),([,d])=>new Path2D(d));
  const scale=Math.min(ratio/156,1/39);
  g.translate(ratio/2,.5);
  g.scale(Math.min(ratio/156,scale*1.22),scale);
  g.translate(-82,-24);
  g.lineJoin='round';
  const brass=g.fillStyle==='#ffda57';
  g.strokeStyle=brass?'#653415':g.fillStyle;
  g.lineWidth=brass?1.5:.62;
  for(const path of letters){
    g.stroke(path);
    g.fill(path);
  }
}

type Position=(u:number,v:number)=>MapPoint;
// Metres in the district data are 0.1 map units. Measure v from the
// old property edge. Each road edge has its own skew and setback.
export function pistaCourt(art:SiteArt,id:string,at:Position,w:number,set:number,bearing:number,entry:number){
  const suchitra=id==='pista-house-suchitra',gachi=id==='pista-house-gachibowli';
  const bhel=id==='pista-house-bhel',nampally=id==='pista-house-nampally';
  const half=w/2;
  const p=(u:number,v:number)=>at(u,set+v);
  if(!suchitra&&!gachi&&!bhel&&!nampally){
    // Join the landing to the near footway, turning along the frontage
    // where the access lane runs beside the building.
    const paths:Record<string,[number,number][]>={
      'attapur-arabian-mandi':[[0,1.38]],'attapur':[[0,1.44]],
      'shah-ali-banda':[[0,.43]],'alijah-kotla':[[0,1.23]],
      'nayapul':[[0,.71]],'kukatpally':[[0,1.18]],'bandlaguda':[[0,1.02]],
      'sanath-nagar':[[0,.58]],'moosarambagh':[[0,.55]],'vanasthalipuram':[[0,1.46]],
      'secunderabad':[[entry,.21],[1.25,.21]],'malakpet':[[0,.57]],
      'king-koti':[[entry,.56],[-1.02,.93],[-3.28,.93]],
      'bachupally':[[0,.58],[-.62,1.45],[-.62,2.21]],
      'dilsukhnagar':[[0,1.65]],
    };
    const bends=paths[id.slice('pista-house-'.length)];
    if(bends)art.path([p(entry,0),...bends.map(([u,v])=>p(u,v))],.249,.024,'#c3b9a8');
    return;
  }
  const road=(u:number)=>suchitra?4.19-.291*u:gachi?2.49-.24*u:bhel?3.8-.022*u:.39+.032*u;
  const pad=(a:number,b:number,start:number,end:(u:number)=>number,r:number,paint:string)=>
    art.grade([p(a,start),p(b,start),p(b,end(b)),p(a,end(a))],r,paint);
  const left=gachi?-1.92:-half;
  pad(left,half,0,u=>road(u)-.08,.019,nampally?'#c6b6a5':'#a69c90');
  // The raised entrance has a continuous pedestrian spine through the parking.
  const foot=suchitra?1.97:gachi?2.12:bhel?3.3:.31;
  pad(entry-.115,entry+.115,0,()=>foot,.026,'#d9c9af');
  if(nampally)return;
  const bikes=(u:number,v:number,count:number)=>{
    for(let i=0;i<count;i++)art.parkVehicle('scooter',...p(u+i*.119,v),Math.PI/2-bearing+.25,.191,.032,
      ['#633c38','#38586a','#ddd8c9','#2f3a40'][i%4]);
  };
  const row=(a:number,b:number,first:number,n:number,side:number)=>{
    const bay=(b-a)/n, end=first+.484;
    pad(a,b,first,()=>end,.024,'#928e87');
    for(let k=0;k<=n;k++){
      const u=a+bay*k;
      art.path([p(u,first),p(u,end)],.009,.029,'#f6e3b8');
      if(k===n||k===2&&side===1)continue;
      art.parkVehicle('car',...p(u+bay/2,first+.243),Math.PI/2-bearing+(side<0?Math.PI:0),
        .39+.015*(k%3),.031,['#f7f0df','#3d5467','#b5c1be','#fff4e0','#9c3a31','#444751'][(k+n)%6]);
    }
  };
  if(suchitra){
    row(-2.03,.05,.92,8,1);
    row(.66,2.01,.92,5,-1);
    row(.59,1.44,2.17,3,-1);
    bikes(-1.87,.248,9);
    bikes(.86,.244,8);
    art.path([p(entry,1.92),p(.03,2.19),p(.03,road(.03)-.1)],.22,.027,'#d9c9af');
    for(let i=0;i<7;i++)art.path([p(-.12+i*.045,1.56),p(-.12+i*.045,1.88)],.019,.033,'#fcf0d5');
    // Keep the existing tree court near the road. Vehicles enter on either side.
    for(const u of [-1.54,1.49]){
      pad(u-.34,u+.34,2.86,v=>road(v)+.34,.023,'#988f84');
      art.path([p(u,2.62),p(u,road(u)-.27)],.015,.03,'#ebcc8d');
    }
    for(const u of [-2.07,2.07]){
      pad(u-.058,u+.058,1.52,v=>road(v)-.47,.025,'#76944e');
      for(const v of [1.66,2.65])art.tree(...p(u,v),.64,'#42723d');
    }
  }else{
    if(gachi){
      row(-1.84,-.44,.18,5,1);
      row(-1.84,-.44,1.48,5,-1);
      row(-.04,.704,.2,3,1);
      bikes(.18,1.42,5);
      pad(-1.94,-1.84,.03,v=>road(v)-.1,.026,'#648749');
      art.path([p(entry,2.11),p(-.52,road(-.52)-.12)],.223,.027,'#d9c9af');
      pad(-.36,.27,1.85,v=>road(v)+.26,.025,'#988f84');
    }else{
      // Parallel bays keep a clear aisle on this narrow site.
      for(let i=0;i<4;i++){
        const v=.33+.57*i;
        pad(-.55,-.26,v,()=>v+.532,.024,'#91877d');
        art.parkVehicle('car',...p(-.402,v+.261),Math.PI/2-bearing,.42,.031,
          ['#eee3d0','#355576','#aebabb','#802e25'][i]);
      }
      bikes(.19,.37,3);
      pad(-.31,.31,3.24,v=>road(v)+.27,.024,'#988f84');
    }
    for(const side of [-1,1]){
      const u=side<0?left+.13:half-.104;
      pad(u-.095,u+.095,road(u)-.44,v=>road(v)-.12,.026,'#72894e');
      art.tree(...p(u,road(u)-.29),.56,'#54793e',true);
    }
  }
}
