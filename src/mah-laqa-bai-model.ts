import { openArch, yard, type Yard } from './heritage-district-kit';
import { edgeFacing, walls } from './hitec-facade';
import type { Point3, SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';

const lime='#e2d7bc', cap='#d0bea0', plinth='#ae9f86';
const timber='#665846', rubble='#a99d86';
const center:MapPoint=[1005.56,-678.35];

function wall(art:SiteArt,a:MapPoint,b:MapPoint,street=false) {
  const height=street?.191:.29;
  const dx=b[0]-a[0],dz=b[1]-a[1],count=Math.ceil(Math.hypot(dx,dz)/.75);
  const point=(i:number,h:number):Point3=>{
    const x=a[0]+dx*i/count,z=a[1]+dz*i/count;
    return [x,art.floor(x,z)+h,z];
  };
  for(let i=0;i<count;i++){
    const shade=street?['#9b917b','#a49c88','#908875'][i%3]:['#a79c86','#aea28b','#a59b86'][i%3];
    art.beam(point(i,height*.36),point(i+1,height*.36),.102,shade,height);
    art.beam(point(i,height*.83),point(i+1,height*.83),.129,street?'#a39a81':cap,.038);
    if(street){
      const angle=Math.atan2(dz,dx);
      for(let row=0;row<2;row++)for(let j=0;j<4;j++){
        const f=i+(.13+j*.211+row*.082),[x,y,z]=point(f,.019+row*.061);
        const tone=['#b2a58c','#8d8471','#b9ad93','#a59880'][(i+row+j)%4];
        const face=yard(art,x,z,angle);
        face.box(0,.052,.082+(j%3)*.018,.013,.040+(i+j)%2*.014,y,tone);
      }
    }else if(i%3===0){
      const [x,y,z]=point(i,0);
      art.box(x,z,.153,.152,height+.018,y-.031,rubble);
    }
  }
}

function roofFinial(art:SiteArt,x:number,z:number,y:number,scale=1) {
  art.cylinder(x,z,.056*scale,.048*scale,y,lime,8,.047*scale);
  art.dome(x,z,.052*scale,.075*scale,y+.043*scale,cap,true);
  art.cylinder(x,z,.012*scale,.034*scale,y+.111*scale,cap,7,.002*scale);
}

function scallopedBay(art:SiteArt,q:Yard,u:number,v:number,turn:number,base:number,w:number) {
  const at=yard(art,...q.at(u,v),turn);
  const x=w*.50, spring=base+.235, top=base+.423;
  const curve=(t:number)=>{
    const angle=t*Math.PI, cusp=.018*Math.sin(Math.PI*((t*7)%1));
    return [Math.cos(angle)*(x-cusp),spring+Math.sin(angle)*(.127-cusp)] as const;
  };
  for(let i=0;i<21;i++){
    const [a,y]=curve(i/21),[b,z]=curve((i+1)/21);
    const front=.034,back=-.032;
    art.surface([at.point(a,front,y),at.point(b,front,z),at.point(b,front,top),at.point(a,front,top)],lime,'lime-plaster');
    art.surface([at.point(b,back,z),at.point(a,back,y),at.point(a,back,top),at.point(b,back,top)],lime,'lime-plaster');
    art.surface([at.point(a,back,y),at.point(b,back,z),at.point(b,front,z),at.point(a,front,y)],cap);
    art.beam(at.point(a,.037,y+.009),at.point(b,.037,z+.009),.014,'#f0e4ca');
  }
}

function pavilion(art:SiteArt,q:Yard,y:number){
  q.box(0,0,1.76,1.75,.146,y-.09,plinth);
  q.box(0,0,1.61,1.59,.047,y+.056,cap);
  q.box(0,.84,.63,.22,.041,y+.028,'#cebd9f');
  const base=y+.107,columns=[-.68,-.23,.23,.68];
  for(const side of [-1,1]){
    for(const [i,t] of columns.entries()){
      for(const [u,v] of i===0||i===3?[[t,side*.68]]:[[t,side*.68],[side*.68,t]]){
        const [x,z]=q.at(u,v);
        q.box(u,v,.088,.092,.04,base,cap);
        art.cylinder(x,z,.033,.379,base+.04,lime,9,.028);
        q.box(u,v,.085,.086,.046,base+.374,lime);
      }
    }
    for(const u of [-.455,0,.455]){
      scallopedBay(art,q,u,side*.68,0,base,.45);
      scallopedBay(art,q,side*.68,u,Math.PI*.5,base,.45);
    }
  }
  q.box(0,0,1.56,1.55,.067,base+.418,'#bcae94');
  q.box(0,0,1.49,1.47,.040,base+.476,lime);
  q.box(0,0,1.25,1.24,.029,base+.522,'#aa9d85');
  for(const side of [-1,1]){
    for(let i=0;i<12;i++){
      const t=-.646+i*.118;
      q.box(t,side*.697,.062,.056,.068,base+.514,lime);
      q.box(side*.696,t,.056,.062,.068,base+.514,lime);
    }
    for(const t of [-.68,.68])roofFinial(art,...q.at(t,side*.68),base+.52);
    // Lattice railings leave the central arch of the approach open.
    for(const t of [-.46,.46]){
      q.box(t,side*.681,.37,.045,.032,base+.12,cap);
      for(let i=0;i<6;i++)q.box(t-.145+i*.058,side*.68,.017,.031,.101,base+.033,lime);
    }
  }
  for(const x of [-.205,.205]){
    q.box(x,-.04,.26,.79,.063,base,'#a79880');
    q.box(x,-.05,.221,.68,.091,base+.036,'#d1c2a6');
    q.box(x,-.05,.160,.60,.027,base+.126,'#e2d3b5');
    q.box(x,-.34,.156,.044,.083,base+.124,'#cab799');
  }
}

function* mosque(art:SiteArt) {
  const q=yard(art,1002.53,-678.36,-Math.PI*.5),y=art.floor(1002.53,-678.36)+.062;
  const plan=q.rectangle(0,-.15,3.13,.97);
  art.prism(plan,y-.14,.64,'#b8aa90','#9c9985');
  q.box(0,.355,3.07,.39,.119,y-.045,plinth);
  q.box(0,.49,3.18,.39,.083,y+.479,lime);
  q.box(0,.41,3.04,.088,.068,y+.556,cap);
  for(const t of [-.98,0,.98]){
    scallopedBay(art,q,t,.43,q.turn,y+.041,.93);
    const [x,z]=q.at(t,.35);
    art.arch(x,z,y+.065,.51,.335,q.angle,'#a49980');
  }
  for(const u of [-1.47,-.51,.51,1.47]){
    const [x,z]=q.at(u,.455);
    art.cylinder(x,z,.063,.48,y+.036,lime,10,.049);
    q.box(u,.455,.151,.15,.055,y+.46,lime);
    if(Math.abs(u)>1)roofFinial(art,x,z,y+.622,1.28);
  }
  for(let i=0;i<22;i++)q.box(-1.43+i*.136,.41,.067,.082,.052,y+.618,lime);
  for(const [x,z] of [[1001.90,-678.92],[1001.89,-677.74]])roofFinial(art,x,z,y+.50);
  yield;
}

export function* mahLaqaTomb(art:SiteArt) {
  const q=yard(art,...center,.013),y=q.grade(0,0);
  const compound:MapPoint[]=[[1001.78,-676.18],[1001.80,-681.74],[1003.57,-682.18],
    [1006.38,-682.16],[1008.20,-681.40],[1008.22,-675.10]];
  art.grade(compound,.033,'#a89b7d');
  for(const [i,b] of compound.slice(1).entries()){wall(art,compound[i],b);yield;}
  const gate=yard(art,1005.51,-675.28,.013),gateY=gate.grade(0,0);
  wall(art,compound.at(-1)!,gate.at(.68,0),true);
  wall(art,gate.at(-.68,0),compound[0],true);
  for(const u of [-.68,.68])gate.box(u,0,.14,.16,.34,gateY-.034,'#b7a78c');
  openArch(art,gate,1.39,.68,gateY-.03,.52,.65,.35,lime,cap);
  gate.box(0,0,1.55,.46,.074,gateY+.68,'#a79b83');
  const face=edgeFacing(walls(art,gate.rectangle(0,0,1.39,.36)),0,1);
  face.panel(.27,.73,gateY+.514,gateY+.581,timber,'solid',.017);
  for(let i=0;i<11;i++){
    const t=.299+i*.039;
    face.panel(t,t+.019,gateY+.538,gateY+.553,'#c9b383','solid',.020);
  }
  for(const u of [-.59,.59])roofFinial(art,...gate.at(u,.06),gateY+.752);
  art.path([[1005.28,-674.56],[1005.51,-674.78],[1005.51,-675.28],[1005.52,-677.40]],.47,.068,'#c8b79d');
  art.path([[1005.57,-679.29],[1005.56,-681.91]],.39,.070,'#c8b79d');
  art.path([[1003.04,-676.40],[1007.88,-676.34]],.28,.073,'#c8b79d');
  art.path([[1003.01,-680.49],[1007.96,-680.45]],.23,.072,'#c2b294');
  for(const side of [-1,1]){
    for(const [z,d] of [[-676.90,.60],[-675.88,.58],[-680.05,.76],[-681.12,.86]]){
      const bed=yard(art,1005.54+side*.97,z,.013);
      const ring=bed.rectangle(0,0,1.37,d);
      art.grade(ring,.070,'#879166');
      art.path([...ring,ring[0]],.046,.089,'#b1a489');
      for(let i=0;i<6;i++){
        const [x,z]=bed.at(-.53+i*.213,-d*.36);
        art.rock(x,z,.112,.091,art.floor(x,z)+.078,(i%3)?'#657f54':'#748b5b',i);
      }
    }
    yield;
  }
  const trees:MapPoint[]=[[1003.46,-681.25],[1003.56,-676.46],[1007.66,-680.87],[1007.77,-679.69],
    [1007.62,-676.15],[1003.14,-675.72]];
  for(const [i,[x,z]] of trees.entries()){
    const h=.78+(i%3)*.23;
    art.tree(x,z,h,['#647b55','#597252','#6b8056'][i%3]);
    art.rock(x-.15,z+.13,h*.35,h*.40,art.floor(x,z)+h*.56,'#667b54',i*.43);
  }
  pavilion(art,q,y);
  yield;
  yield* mosque(art);
  // The low roof across the north court and the short axial water trough are visible from inside the pavilion.
  const hall=yard(art,1005.58,-682.08,.025),hallY=hall.grade(0,0);
  openArch(art,hall,1.58,.75,hallY-.035,.39,.48,.49,'#c5b69a',cap);
  hall.box(0,0,1.64,.51,.068,hallY+.51,'#a79b86');
  const channel=q.rectangle(0,-1.73,.15,1.32);
  art.grade(channel,.082,'#8d9a7b');
  art.path([...channel,channel[0]],.043,.100,cap);
}
