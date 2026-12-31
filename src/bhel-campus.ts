import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import data from './bhel-plan.json';

// HPEP works only. District outlines adjusted to the aerial roof spans, with
// the separate township beyond the approaches. Heights, finishes, planting
// and yard contents are illustrative. BHEL describes the five-floor office,
// production blocks, gates and extent in its public Hyderabad briefs.
// https://www.bhel.com/sites/default/files/annexure-i-%28scope-of-work-%29-1456542443.pdf
// https://www.bhel.com/sites/default/files/Revised%20-%20EOI%20-%20Hyderabad.pdf
type Pad={p:Ring;holes?:Ring[]};
type Block=Pad & {kind:string;h:number;roofs?:[number,number,number,number][]};
type Plan={
  blocks:Block[];walls:Ring[];gates:[number,number,number,number][];
  lawns:Pad[];paving:Pad[];trees:[number,number,number][];solar:[number,number,number][];
  parking:[number,number,number,number,'car'|'truck'|'scooter'][];
};
const plan=data as unknown as Plan;
const cream='#ece5ce',blue='#19427b',steel='#718a93',glass='#466573';

function logo(face:Wall,y:number,w:number){
  const d=w*.53/face.length;
  face.ledge(.5-d,.5+d,y-w*.091,y+w*.091,.087,blue);
  facadeMark(face,'BHEL',.5,y,w,w*82/503,.097,'#ffffff');
}

function gateway(art:SiteArt,[x,z,angle,w]:Plan['gates'][number]){
  const q=yard(art,x,z,angle),large=w>2;
  const top=Math.max(q.grade(-w/2,0),q.grade(w/2,0))+.65;
  for(const side of [-1,1]){
    const u=side*w/2,y=q.grade(u,0)-.035;
    q.box(u,0,.15,.33,top-y,y,cream);
    q.box(u,-.174,.09,.023,.47,top-.53,blue);
    q.box(u,-.19,.028,.013,.36,top-.47,'#ffd89d','lamp');
  }
  if(!large)return;
  q.box(0,0,w+.5,.91,.072,top,cream);
  const fascia=q.rectangle(0,0,w+.26,.73);
  art.prism(fascia,top+.072,.31,blue,steel);
  logo(edgeFacing(walls(art,fascia),1,0),top+.225,1.86);
  q.box(0,-.31,w*.78,.043,.025,top-.025,'#ffe0ab','lamp');
  art.glow(x,z,top-.04,2.3,4.3);
}

function offices(art:SiteArt,{p,h,holes,kind}:Block,low:number,y:number){
  const admin=kind==='admin',levels=admin?5:4;
  const top=y+h,outer=walls(art,p),front=edgeFacing(outer,0,-1);
  art.prism(p,low,top-low,cream,'#a6aaa3',holes);
  roofEdge(art,p,top,cream,.068);
  for(const f of outer){
    for(let i=0;i<levels;i++){
      const base=y+i*h/levels;
      f.panel(.025,.975,base+.058,base+.282,glass,'glass');
      f.ledge(.013,.987,base+.291,base+.33,.077,cream);
    }
    const n=Math.max(3,Math.round(f.length/.4));
    for(let i=1;i<n;i++){
      const t=i/n;
      f.panel(t-.021/f.length,t+.021/f.length,y,top-.05,cream,'solid',.026);
    }
    if(admin&&Math.abs(f.nz)>.8)logo(f,top-.166,2.43);
  }
  front.panel(.425,.575,y,y+.343,'#234359','glass',.047);
  front.ledge(.40,.60,y+.35,y+.407,.38,cream);
  for(const t of [.407,.593]){
    const [x,,z]=front.point(t,0,.34),ground=art.floor(x,z);
    art.cylinder(x,z,.039,y+.35-ground,ground,steel,8);
  }
  if(admin){
    const q=yard(art,-1849.68,-957.97,-.029);
    for(const u of [-3.83,0,3.83])q.box(u,-.14,1.13,.47,.23,top,cream);
    const [x,z]=q.at(0,-.15);
    art.cylinder(x,z,.016,.91,top+.23,steel,7);
    art.flag([x,top+1.14,z],.44,.29,.29,'india');
  }
}

function rotor(art:SiteArt,q:Yard,u:number,y:number){
  q.box(u,-1.42,.92,2.26,.13,y,'#67757c','metal');
  for(const [i,r] of [.18,.29,.38,.41,.33,.24].entries()){
    const v=-2.23+i*.32;
    art.taperedRod(q.point(u,v-.17,y+.56),q.point(u,v+.17,y+.56),r,r*.87,i%2?'#829da3':'#789098',14);
    art.taperedRod(q.point(u,v-.022,y+.56),q.point(u,v+.022,y+.56),r+.02,r+.02,'#c0cbc5',14);
  }
}

function workshop(art:SiteArt,{p,h,roofs,kind}:Block,low:number,y:number){
  const turbine=kind==='turbine',top=y+h,faces=walls(art,p);
  const front=edgeFacing(faces,1,0);
  const high=y+Math.min(h*.66,1.27);
  // The turbine-shop east wall has real openings. Its roof and slab span
  // the open floor while the surrounding halls have closed rolling shutters.
  if(turbine){
    art.prism(p,low,y-low,'#918e83','#aba89e');
    art.prism(p,top-.06,.06,steel,'#babbb3');
  }else art.prism(p,low,top-low,'#d9d6c7','#bdc1bb');
  for(const f of faces){
    const open=turbine&&f===front;
    if(turbine)f.panel(0,1,open?high:y,top-.035,cream,'solid',.002);
    if(f.length<1)continue;
    f.panel(0,1,top-.064,top,steel,'metal',.017);
    const n=Math.ceil(f.length/1.04);
    for(let i=0;i<n;i++){
      f.panel((i+.1)/n,(i+.9)/n,top-h*.26,top-h*.13,glass,'glass',.016);
      f.panel(i/n,(i+.055)/n,open?high:y,top-.065,'#a1a89f','metal',.024);
    }
  }
  const n=turbine?7:Math.max(1,Math.floor(front.length/3.3));
  for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    if(turbine){
      front.ledge(j/n,(j+.14)/n,y,high,.059,cream);
      front.ledge((j+.86)/n,(j+1)/n,y,high,.059,cream);
      front.ledge((j+.14)/n,(j+.86)/n,high-.06,high+.04,.087,blue);
      front.panel(t-.16/n,t+.16/n,high-.05,high-.027,'#ffd899','lamp',.09);
    }else{
      const d=Math.min(.5/front.length,.31/n);
      front.panel(t-d,t+d,y,high,'#688897','metal',.039);
      for(let i=1;i<6;i++){
        const sill=y+(high-y)*i/6;
        front.panel(t-d,t+d,sill,sill+.014,'#a6b6b7','solid',.046);
      }
      front.ledge(t-d,t+d,high,high+.047,.076,cream);
    }
  }
  if(turbine){
    const [x,,z]=front.point(.5,0),q=yard(art,x,z,Math.atan2(-front.nx,front.nz));
    logo(front,top-.435,3.03);
    for(let j=1;j<6;j++){
      const u=(j-3)*front.length/n;
      rotor(art,q,u,y+.01);
      if(j%2)art.glow(...q.at(u,-.33),high,2.6,5);
    }
    for(const v of [-1.92,-1.47])q.box(0,v,front.length*.91,.19,.22,top-.5,'#c5783b','metal');
    for(const u of [-5,0,5])q.box(u,-1.69,.21,.76,.14,top-.625,'#905035','metal');
  }
  for(const [i,[x,z,w,d]] of roofs!.entries()){
    const q=yard(art,x,z,-.028),ridge=top+d*.142;
    const a=q.point(-w/2,0,ridge),b=q.point(w/2,0,ridge);
    for(const side of [-1,1]){
      const left=q.point(-w/2,d*side/2,top+.004),right=q.point(w/2,d*side/2,top+.004);
      const painted=kind==='blue'&&i<3;
      art.surface([a,b,right,left],painted?side<0?'#518dad':'#78adcb':side<0?'#babeb5':'#e4dfd0');
      art.surface([left,a,q.point(-w/2,0,top)],cream);
      art.surface([right,b,q.point(w/2,0,top)],cream);
    }
    q.box(0,0,w,.059,.031,ridge-.011,steel);
    if(w>3)q.box(0,-d*.12,w*.88,d*.16,.017,ridge-.013,'#9eb7ba','metal');
  }
}

function block(art:SiteArt,b:Block){
  const grades=b.p.map(p=>art.floor(...p));
  const low=Math.min(...grades)-.047,y=Math.max(...grades)+.044;
  if(b.roofs)return workshop(art,b,low,y);
  if(b.kind==='admin'||b.kind==='court')return offices(art,b,low,y);
  const top=y+b.h;
  if(b.kind==='shelter'){
    const f=frame(b.p);
    art.prism(b.p,top-.047,.047,steel,'#7e9090');
    for(const u of [-.42,.42]){
      const [x,z]=f.at(f.w*u,0),foot=art.floor(x,z);
      art.cylinder(x,z,.027,top-foot,foot,steel,6);
    }
    return;
  }
  art.prism(b.p,low,top-low,'#d4cbb4',b.h<.4?'#adb6b4':'#c7c5b8');
  if(b.kind==='annex'){
    const faces=walls(art,b.p);
    for(const f of faces)if(f.length>.61){
      f.panel(.07,.93,y+b.h*.48,y+b.h*.78,glass,'glass');
      f.panel(0,1,top-.048,top,steel,'metal',.017);
    }
    const f=edgeFacing(faces,0,1);
    f.panel(.41,.59,y,y+.31,steel,'metal',.022);
  }
}

function parkingRow(art:SiteArt,[x,z,n,a,kind]:Plan['parking'][number]){
  const q=yard(art,x,z,a);
  const [pitch,depth,length]=kind==='truck'?[.44,1.03,.84]:kind==='car'?[.30,.57,.412]:[.14,.31,.195];
  art.grade(q.rectangle(0,0,n*pitch,depth),.064,'#8f9590');
  for(let i=0;i<=n;i++){
    const u=(i-n/2)*pitch;
    art.path([q.at(u,-depth/2),q.at(u,depth/2)],.014,.077,'#fff2c4');
    if(i<n&&i%4!==2)art.parkVehicle(kind,...q.at(u+pitch/2,0),a+Math.PI/2,length,.083);
  }
}

export function* buildBhelWorks(art:SiteArt){
  for(const {p,holes} of plan.lawns)art.grade(p,.044,'#739553',holes);
  for(const {p,holes} of plan.paving)art.grade(p,.047,'#bcb5a5',holes);
  for(const gate of plan.gates)gateway(art,gate);
  for(const row of plan.parking)parkingRow(art,row);
  for(const [i,b] of plan.blocks.entries()){
    block(art,b);
    if(b.roofs||i%12===11)yield;
  }
  yield* buildFrontage(art,plan.walls,{base:.262,rail:0,pitch:2.55,masonry:'#c2bcaa',cap:cream,iron:steel});
  for(const [x,z,w] of plan.solar){
    const count=Math.ceil(w/1.45);
    for(let i=0;i<count;i++){
      const u=x+w*((i+.5)/count-.5);
      art.box(u,z,w/count-.021,.302,.055,art.floor(u,z)+.08,'#49667e',0,'metal');
    }
  }
  yield;
  for(const [i,[x,z,h]] of plan.trees.entries()){
    art.tree(x,z,h,['#4b7743','#5b8648','#397450','#678749'][i%4],false,'canopy');
    if(i%12===11)yield;
  }
  for(const [x,z] of [[-1851.3,-962.68],[-1846.58,-962.79],[-1841.62,-965.28],[-1856.9,-965.01]])poleLight(art,x,z,.75);
}
