import yards from './small-works-yards.json';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, pointAlong, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

// Surveyed companion buildings along the same service lane. The assembly
// hall has a step in the west wall, kept outside the repeated roof spans.
const south:Ring=[[1474.27,-653],[1458.1,-656.22],[1457.56,-653.46],[1457,-653.46],[1455.9,-648.14],[1472.53,-644.98]];
const north:Ring=[[1469.88,-670.99],[1463.1,-672.17],[1462.93,-671.17],[1469.71,-669.99]];

function* pitchedBays(art:SiteArt,quad:Ring,y:number,count:number){
  const [a,b,c,d]=quad;
  const at=(u:number,v:number,h=0):[number,number,number]=>{
    const [x,z]=pointAlong(pointAlong(a,b,u),pointAlong(d,c,u),v);
    return [x,y+h,z];
  };
  for(let j=0;j<count;j++){
    const l=j/count,r=(j+1)/count,m=(l+r)/2;
    for(const edge of [l,r]){
      const skin=edge===l?'#88aab6':'#b1c3c9';
      art.surface([at(edge,0),at(edge,1),at(m,1,.25),at(m,0,.25)],skin);
      for(const v of [0,1]){
        art.surface([at(edge,v),at(m,v,.25),at(m,v)],'#e0e4dc');
        art.beam(at(edge,v),at(m,v,.25),.036,'#246783');
      }
      for(let k=1;k<24;k++){
        const v=k/24;
        art.beam(at(edge,v),at(m,v,.25),.016,'#ccd9d9');
        if(k%3!==1)continue;
        const pane=(t:number,z:number)=>at(edge+(m-edge)*t,z,t*.25+.014);
        art.surface([pane(.21,v),pane(.21,v+.032),pane(.84,v+.032),pane(.84,v)],'#e1f6f9','glass');
      }
    }
    art.beam(at(m,0,.25),at(m,1,.25),.055,'#dce3e0');
    for(const v of [.14,.38,.62,.86]){
      const [x,,z]=at(m,v);
      art.cylinder(x,z,.079,.15,y+.21,'#536d75',10);
      art.cylinder(x,z,.115,.06,y+.36,'#eff2e6',12,.07,'metal');
    }
    yield;
  }
}

function bay(front:Wall,t:number,y:number){
  const {length:l,ledge,panel}=front;
  const a=t-.39/l,b=t+.39/l;
  panel(a,b,y,y+.61,'#243a46','solid',.034);
  for(let j=0;j<7;j++){
    const z=y+.33+j*.04;
    panel(a,b,z,z+.037,'#93a3a8','metal',.041);
  }
  for(const u of [a,b]){
    ledge(u-.033/l,u+.033/l,y,y+.63,.055,'#2d6680');
    for(const h of [.06,.15,.24])panel(u-.033/l,u+.033/l,y+h,y+h+.045,'#ffbc32','solid',.06);
  }
  ledge(a-.11/l,b+.11/l,y+.62,y+.68,.31,'#357f9e');
  panel(t-.12/l,t+.12/l,y+.64,y+.663,'#ffeaae','lamp',.315);
}

export function* cherlapally(art:SiteArt,ring:Ring,front:Wall,y:number,h:number){
  yield* pitchedBays(art,ring,y+h,4);
  const {length:l,ledge,point}=front;
  // Legacy mark and current trading name. Placement is inferred.
  // https://www.tkil.com/Contact/Contact.aspx
  ledge(.525,.585,y+.36,y+1.045,.07,'#f4f5ee');
  facadeMark(front,'thyssenkrupp',.555,y+.7,.77,.59,.078,'#007ab3');
  for(const t of [.12,.245,.37,.88]){
    bay(front,t,y);
    const p=(s:number,v:number):MapPoint=>{
      const [x,,z]=point(t+s/l,0,v);
      return [x,z];
    };
    art.grade([p(-.57,0),p(.57,0),p(.57,.725),p(-.57,.725)],.056,'#b8b8ae');
    for(const u of [-.48,.48])art.path([p(u,.015),p(u,.69)],.021,.064,'#ffd762');
  }
  yield;
  for(const outline of [south,north]){
    const big=outline===south,top=big?1.55:.58;
    const levels=outline.map(p=>art.floor(...p));
    const floor=Math.max(...levels)+.053,base=Math.min(...levels)-.04;
    art.prism(outline,base,floor-base,'#a29883');
    art.prism(outline,floor,top,big?'#d9d5bf':'#dbded8','#adbdc2');
    const faces=walls(art,outline);
    for(const wall of faces){
      const {panel,ledge,length}=wall;
      const bays=Math.max(1,Math.round(length/(big?.89:.41)));
      panel(0,1,floor,floor+.13,'#596879');
      panel(0,1,floor+top-.08,floor+top,'#246783');
      for(let j=0;j<bays;j++){
        const a=(j+.075)/bays,b=(j+.925)/bays;
        panel(a,b,floor+top-(big?.43:.35),floor+top-.112,'#385767','glass',.017);
        if(big)panel(a,b,floor+.52,floor+.74,'#557685','glass',.018);
        if(j)ledge(j/bays-.016/length,j/bays+.016/length,floor+.13,floor+top-.08,.038,'#a2acaa');
      }
    }
    roofEdge(art,outline,floor+top+.014,'#3f6c7f',.035);
    yield;
    if(big){
      for(const t of [.19,.305])bay(faces[0],t,floor);
      yield* pitchedBays(art,[south[1],south[4],south[5],south[0]],floor+top,3);
    }else{
      for(const t of [.18,.5,.82]){
        const [x,,z]=faces[0].point(t,0,-.52);
        art.box(x,z,.57,.36,.16,floor+top,'#e1e5d9',-.17);
        for(const dx of [-.128,.128])art.cylinder(x+dx,z,.104,.02,floor+top+.16,'#576871',10);
      }
      faces[0].ledge(.385,.615,floor+.315,floor+.57,.055,'#087e98');
      facadeMark(faces[0],'TKIL INDUSTRIES',.5,floor+.445,1.42,.155,.069,'#ffffff');
    }
  }
  // The west service road ends just short of the plant yard.
  art.path([[1455.63,-663.66],[1457.73,-663.43],[1459.61,-663.05],[1460.52,-668.52],[1461.32,-673.52]],.52,.055,'#a8a9a0');
  for(let j=0;j<5;j++){
    const x=1458.61+j*.065,z=-663.998-j*.335;
    art.parkVehicle('car',x,z,.18,.423,.066,['#a0473a','#b7c6cc','#466a84'][j%3]);
    art.grade(rectangularPad(x,z,.54,.31,-.18),.057,'#bebcb2');
  }
  for(const [x,z] of [[1457.9,-664.38],[1457.97,-665.47],[1458.26,-666.7],[1459.04,-668.21],[1459.41,-670.04],[1459.56,-671.59]]){
    art.grade(rectangularPad(x,z,.61,.79,-.18),.055,'#879965');
    art.tree(x,z,.63,'#447247');
  }
  yield* serviceYards(art,front);
}

// Opposite the works, two gated service lanes run between the small
// surveyed shed rows. The interior circulation and planting are inferred.
function* serviceYards(art:SiteArt,front:Wall){
  const at=(u:number,v:number):MapPoint=>{
    const [x,,z]=front.point(u/front.length,0,v);
    return [x,z];
  };
  const angle=Math.atan2(front.nx,front.nz);
  const pad=(u:number,v:number,w:number,d:number)=>rectangularPad(...at(u,v),w,d,angle);
  function lane(a:number,b:number,c:number,d:number,w:number){
    art.path([at(a,b),at(c,d)],w,.055,'#94938c');
  }
  function fence(a:number,b:number,c:number,d:number){
    const count=Math.ceil(Math.hypot(c-a,d-b)/1.25);
    let prev:MapPoint|undefined;
    for(let i=0;i<=count;i++){
      const p=at(a+(c-a)*i/count,b+(d-b)*i/count),y=art.floor(...p);
      art.box(...p,.071,.071,.235,y+.04,'#d6c7a5',angle);
      if(prev){
        for(const h of [.11,.2]){
          const [x,z]=prev;
          art.beam([x,art.floor(...prev)+h,z],[p[0],y+h,p[1]],h===.11?.105:.023,h===.11?'#c6b697':'#496365');
        }
      }
      prev=p;
    }
  }
  art.grade(pad(7.65,6.86,13.9,10.7),.043,'#c7c2ae');
  lane(7.39,1.24,7.39,11.78,.56);
  lane(14.52,1.11,14.52,11.78,.57);
  lane(6.55,2.55,14.52,2.55,.43);
  lane(.96,2.26,4.95,2.26,.36);
  lane(3.2,2.26,3.2,4.13,.42);
  lane(4.48,5.11,12.48,5.11,.32);
  lane(3.99,7.38,9.99,7.38,.39);
  lane(7.39,9.14,14.52,9.14,.34);
  lane(.99,11.78,14.52,11.78,.54);
  lane(.96,2.26,.96,11.78,.39);
  lane(.96,8.18,7.39,8.18,.46);
  lane(4.32,5.12,4.32,8.18,.28);
  for(const [a,c] of [[1.17,5.38],[6.74,7.02],[7.8,9.61],[10.62,11.14],[13.63,14.14]])
    fence(a,1.51,c,1.51);
  fence(.64,3.52,.64,12.13);
  fence(.64,12.13,14.87,12.13);
  fence(14.87,12.13,14.87,1.46);
  yield;
  for(const [u,v] of [[1.73,1.96],[3.95,1.93],[5.01,1.93],[8.19,1.98],[9.08,1.94],
    [1.57,4.17],[2.22,4.84],[1.71,7.13],[2.15,8.95],[4.62,9.76],[6.31,10.86],
    [8.16,3.16],[10.41,3.28],[13.35,3.3],[13.63,10.27],[13.57,11.14],[8.11,11.25]]){
    art.grade(pad(u,v,.49,.48),.057,'#8d9f65');
    art.tree(...at(u,v),.51,'#4e7948');
  }
  for(let j=0;j<5;j++){
    const u=4.86+j*.43;
    art.grade(pad(u,6.17,.41,1.2),.056,'#adac9d');
    art.path([at(u-.18,5.6),at(u-.18,6.7)],.018,.062,'#fff0c2');
    if(j!==3)art.parkVehicle('truck',...at(u,6.13),Math.PI/2-angle,.78,.067,['#596f86','#b4583a','#e2e5df'][j%3]);
  }
  // Stacked lengths of stock on sleepers, kept clear of the cross passages.
  for(const [u,v] of [[13.02,5.92],[13.02,6.66],[13.02,7.84],[13.02,8.54],[5.74,8.92],[5.74,9.58]]){
    const y=art.floor(...at(u,v));
    for(const du of [-.45,.45])art.box(...at(u+du,v),.08,.43,.095,y+.05,'#856641',angle);
    for(let j=0;j<4;j++)art.box(...at(u,v+(j-1.5)*.113),1.36,.095,.14,y+.145,j%2?'#98624a':'#687a84',angle,'metal');
  }
  yield;
  for(const [i,[ring,h]] of (yards as [Ring,number][]).entries()){
    const ground=ring.map(p=>art.floor(...p)),y=Math.max(...ground)+.052;
    const base=Math.min(...ground)-.02;
    const trim=['#355e74','#a4573d','#39716d'][i%3];
    art.prism(ring,base,h+y-base,'#deceb0',['#aabdc5','#c08b72','#9cafad'][i%3]);
    const faces=walls(art,ring);
    for(const face of faces){
      const {panel,length}=face;
      panel(0,1,y+h-.046,y+h,trim,'metal');
      const n=Math.ceil(length/.42);
      for(let j=0;j<n;j++)panel((j+.14)/n,(j+.86)/n,y+h*.55,y+h-.062,'#415b6b','glass');
    }
    const door=faces.reduce((a,b)=>a.length>b.length?a:b);
    const w=Math.min(.31,.165/door.length);
    door.panel(.5-w,.5+w,y,y+h*.72,'#455660','metal',.02);
    door.ledge(.46-w,.54+w,y+h*.72,y+h*.8,.061,trim);
    const f=frame(ring);
    if(ring.length===4){
      for(const shift of [-.29,0,.29])art.box(...f.at(f.w*shift,0),.024,f.d*.84,.018,y+h,'#d4d8c8',f.angle);
    }
    if(i%5===4)yield;
  }
}
