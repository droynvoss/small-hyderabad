import { yard, type Yard } from './heritage-district-kit';
import { buildFrontage } from './landmark-boundaries';
import { poleLight } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';

// All coordinates are in the local frame of the building. Leave the through
// roads in the street layer and only add surfaces missing from that network.
function court(art:SiteArt,q:Yard){
  const line=(points:Ring)=>points.map(([u,v])=>q.at(u,v));
  const walk=(p:Ring,w=.26)=>art.path(line(p),w,.091,'#d0c6af');
  const drive=(p:Ring,w=.54)=>art.path(line(p),w,.084,'#878781');
  function crossing(u:number,v:number,width=.55){
    for(let i=-2;i<=2;i++)art.grade(q.rectangle(u,v+i*width/5,.29,width*.103),.106,'#eee9d8');
  }
  function light(u:number,v:number){
    poleLight(art,...q.at(u,v),.51);
    art.glow(...q.at(u,v),q.grade(u,v)+.51,1.32,2.6);
  }
  function plant(u:number,v:number,palm=false,h=.74){
    art.tree(...q.at(u,v),h,palm?'#5d8157':'#52764b',palm,'canopy');
  }
  function bed(u:number,v:number,w:number,d:number){
    art.grade(q.rectangle(u,v,w,d),.094,'#c3bca9');
    art.grade(q.rectangle(u,v,w-.09,d-.09),.101,'#81975e');
  }
  function booth(u:number,v:number){
    const y=q.grade(u,v);
    q.box(u,v,.73,.42,.18,y,'#b0ad9e');
    q.box(u,v,.68,.39,.19,y+.18,'#496970','glass');
    for(const s of [-1,1])for(const t of [-1,1])
      q.box(u+s*.335,v+t*.195,.036,.036,.19,y+.18,'#cdc9ba');
    q.box(u,v,.88,.55,.054,y+.37,'#e4decb');
    q.box(u,v,.75,.46,.023,y+.424,'#677880','metal');
    for(const s of [-1,1])q.box(u+s*.53,v,.066,.066,.29,y,'#d3ae47');
    art.glow(...q.at(u,v),y+.32,1.1,2);
  }
  function stalls(u:number,v:number,n:number,phase=0){
    const pitch=.29;
    art.grade(q.rectangle(u,v,pitch*n+.065,.49),.088,'#999a95');
    for(let i=0;i<=n;i++){
      const x=u+(i-n/2)*pitch;
      art.grade(q.rectangle(x,v,.016,.46),.104,'#eee7d3');
      if(i<n&&(i+phase)%4!==2)art.parkVehicle('car',...q.at(x+pitch/2,v),q.turn+Math.PI/2,.35,.096,
        ['#ece9df','#677d88','#ecebe6','#923f32','#343f4b'][(i*3+phase)%5]);
    }
  }
  function* fence(runs:Ring[]){
    yield* buildFrontage(art,runs.map(line),{masonry:'#918f81',cap:'#d3cbb3',iron:'#495853',
      base:.152,rail:.125,pitch:1.5,picketSpacing:.146});
  }
  return {walk,drive,crossing,light,plant,bed,booth,stalls,fence};
}

// Local metres scaled to the map, following the two service loops. The
// breaks correspond to the entry/exit pairs and four side connections.
export const deloitteBoundary:Ring[]=[
  [[-11.96,-1.55],[-12.42,-5.99],[-12.11,-7.71],[-11.33,-8.43],[-11.05,-8.46]],
  [[-10.1,-8.5],[-7.47,-8.63]],
  [[-6.55,-8.68],[-2,-8.84],[-1.91,-9.39],[-.57,-9.52],[-.4,-8.84],[5.18,-8.84]],
  [[7.3,-8.64],[8.55,-8.87],[9.42,-9.105],[10.09,-9.1],[10.70,-6.94],[9.79,-6.68],[9.79,-3.64],[10.71,-3.07],[12.25,-2.86],[12.38,-1.92]],
  [[12.44,-1.04],[12.56,.25]],
  [[12.65,1.18],[12.71,2.66],[12.52,7.25],[12.03,7.78],[7.54,7.86]],
  // Return the wall into the retained utility buildings along the south lane.
  [[6.30,7.87],[5.74,7.87]],
  [[4.74,7.87],[-2.10,7.87],[-2.15,8.24],[-3.21,8.24],[-3.21,7.87],[-4.60,7.87],[-4.76,7.91]],
  [[-6.65,7.87],[-8.32,7.8],[-9.27,7.89]],
  [[-9.37,6.87],[-9.53,6.75],[-9.67,6.14],[-10.11,3.84],[-10.63,2.57],[-11.01,1.27]],
  [[-11.32,.32],[-11.68,-.76]],
];

export function* deloitteCourt(art:SiteArt){
  const q=yard(art,-1014,-408,-1.014),c=court(art,q);
  c.walk([[-7.58,0],[6.75,0]],.57);
  for(const u of [-3.5,0,3.5]){
    c.walk([[u,-2.9],[u,3.15]],.32);
    c.crossing(u,-2.54);c.crossing(u,2.26);
  }
  for(const side of [-1,1]){
    for(const u of [-5.52,-1.75,1.75,5.12]){
      const v=side*.96;
      c.bed(u,v,2.67,.81);
      c.plant(u-.79,v,true);c.plant(u+.79,v,false,.64);
      c.light(u,v);
      const y=q.grade(u,v);
      q.box(u,v-side*.51,.62,.16,.14,y,'#a39c87');
      q.box(u,v-side*.51,.64,.17,.036,y+.14,'#815c40');
    }
    yield;
  }
  c.stalls(4.97,1.68,8);c.stalls(-5.56,-1.72,9,1);
  c.bed(-9.83,-.31,3.45,.77);c.booth(-9.6,-.31);
  c.plant(-11,-.31,true);
  c.bed(9.53,-.32,3.92,1.07);
  c.booth(9.13,-.42);
  for(const u of [8.1,10.61])c.plant(u,-.32,true);
  c.light(-8.55,-.31);
  yield* c.fence(deloitteBoundary);
}

export function* deccanCourt(art:SiteArt){
  const q=yard(art,-924,-438,-.8),c=court(art,q);
  const arc=(r:number,a:number,b:number,n:number):Ring=>Array.from({length:n+1},(_,i)=>{
    const t=a+(b-a)*i/n;
    return [Math.cos(t)*r,Math.sin(t)*r];
  });
  c.walk(arc(5.34,0,Math.PI*2,64),.24);
  art.grade(q.rectangle(5.12,0,.61,2.54),.096,'#cfb08d');
  c.walk([[5.33,0],[6.32,0]],.32);
  for(let i=-2;i<=2;i++)art.grade(q.rectangle(5.75+i*.098,0,.054,.33),.106,'#f8eed8');
  c.booth(6.71,.05);
  for(const [a,b] of [[.16,1.26],[1.88,2.48],[3.09,3.58],[4.53,5.96]]){
    const n=Math.ceil((b-a)*6);
    const lawn=[...arc(6.3,a,b,n*2),...arc(6.94,b,a,n*2)];
    art.grade(lawn.map(([x,z])=>q.at(x,z)),.094,'#819367');
    for(const [i,[u,v]] of arc(6.62,a,b,n).entries()){
      if(i%4===2)c.light(u,v);
      else c.plant(u,v,i%3===0,.61+.05*(i%4));
    }
    yield;
  }
  c.stalls(.18,6.55,10,3);
  yield* c.fence([arc(7.16,-.05,2.64,26),arc(7.16,3.05,3.65,7),arc(7.16,4.49,6.07,16)]);
}

export function* amazonCourt(art:SiteArt){
  const q=yard(art,-1269,-167,.558),c=court(art,q);
  c.drive([[-10.6,4.91],[-.1,4.91],[.58,5.09],[1.63,6.12],[2.16,6.34],[11.68,6.34],
    [12.13,6.15],[12.39,5.7],[12.39,-.76],[12.58,-1.2],[13,-1.35],[13.45,-1.15],
    [13.61,-.72],[13.61,7.89]],.59);
  c.walk([[-8.55,4.33],[-8.55,3.46],[.97,3.46],[.97,5.27],[11.61,5.27],[11.61,.23]]);
  c.bed(-8.58,5.79,1.77,.82);c.booth(-8.58,5.79);
  for(const u of [-5.47,-2.04]){
    c.stalls(u,4.14,9);c.stalls(u,5.57,9,2);
    c.walk([[u+1.68,3.54],[u+1.68,6.76]]);
    c.crossing(u+1.68,4.91,.6);
  }
  yield;
  // The signed lobby is recessed behind the east wing. Split the loop
  // around a planted island and carry the footway back to the canopy.
  c.drive([[12.39,-.76],[12.1,-1.71],[11.69,-2.18],[7.02,-2.18],[6.54,-2.55],
    [6.54,-3.5],[6.96,-3.96],[12.56,-3.96],[13.24,-3.6],[13.61,-3.02],[13.61,-.72]]);
  c.walk([[5.54,-4.19],[5.98,-4.19],[5.98,-.46],[11.61,-.46],[11.61,.23]],.36);
  art.grade(q.rectangle(5.77,-3.07,.78,.67),.099,'#d0c6af');
  c.bed(9.48,-3.07,4.62,.81);
  for(const u of [7.76,8.92,10.08,11.24])c.plant(u,-3.07,true,.86);
  c.light(6,-1.2);c.light(6,-4.68);
  c.stalls(9.68,-4.74,13,2);
  c.bed(13,2.69,.45,5.91);
  for(let i=0;i<6;i++)c.plant(13,.31+i*.96,true,.66);
  for(const u of [3.21,6.72,10.26]){
    c.bed(u,5.7,2.48,.43);c.plant(u-.84,5.7,true);c.plant(u+.84,5.7,true);c.light(u,5.7);
  }
  c.walk([[-7.1,6.3],[-.78,6.3],[-.12,6.87],[12.16,6.87]],.21);
  for(let i=0;i<8;i++){
    c.plant(-9.05,-5.05+1.16*i,false,.95);
    if(i%2===0)c.light(-8.25,-5.05+1.16*i);
    c.plant(-6.95+i*.97,6.83,false,.64);
  }
  yield* c.fence([[[-9.76,4.31],[-9.76,-5.94],[14.32,-5.94],[14.32,7.18],[14.09,7.18]],
    [[13.12,7.18],[-9.76,7.18],[-9.76,5.53]]]);
}

export function* iciciCourt(art:SiteArt){
  const q=yard(art,-1362,-202,.552),c=court(art,q);
  c.walk([[-15.62,3.89],[10.52,3.89],[10.92,3.49],[10.92,-1.39]],.21);
  for(let i=0;i<8;i++){
    const u=-14+i*3.35;
    c.bed(u,4.97,2.42,.45);c.light(u,4.96);
    c.plant(u-.8,4.97,true,.66);c.plant(u+.8,4.97,true,.66);
    c.walk([[u+1.6,3.9],[u+1.6,5.49]]);
    c.crossing(u+1.6,4.39-i*.017);
  }
  yield;
  c.stalls(13,-1.09,11);c.stalls(13,1.58,11,2);
  c.bed(12.85,.24,2.57,.68);c.light(12.85,.24);
  for(const u of [12.02,13.68])c.plant(u,.24);
  c.booth(16,.92);
  c.bed(12.96,3.18,2.88,.79);
  for(const u of [11.93,12.96,13.99])c.plant(u,3.18,true);
  yield* c.fence([[[-15.86,5.43],[-12.82,5.43]],...Array.from({length:8},(_,i):Ring=>{
    const u=-12.4+i*3.35;
    return [[u+.36,5.43],[i===7?14.52:u+2.99,5.43]];
  })]);
}

export function* skytechCourt(art:SiteArt){
  const q=yard(art,-1340,-114,-1.16),c=court(art,q);
  // The service drive runs diagonally away from the long glazed elevation.
  for(const [i,u] of [-10,-6.35,-2.7,2.04,5.75,9.46].entries()){
    const v=-1.54-(u+10)*.017;
    if(i%3===1)c.stalls(u,v,9,i);
    else{
      c.bed(u,v,2.78,.49);
      c.plant(u-1,v,true,.69);c.plant(u+1,v,true,.69);c.light(u,v);
    }
    yield;
  }
  for(const u of [-8.18,-.39,7.53]){
    c.walk([[u,-.72],[u,-2.82]],.27);
    c.crossing(u,-2.04-(u+13.67)*.017);
  }
  c.walk([[-.39,-.74],[-.39,3.98]],.36);
  c.bed(12.09,1,1.09,4.4);
  for(const v of [-.64,.45,1.54,2.63])c.plant(12.09,v);
  c.booth(13.66,-1.28);
}

