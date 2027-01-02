import { yard } from './heritage-district-kit';
import { poleLight,walls } from './hitec-facade';
import { frame,type Ring,type SiteArt } from './site-model-kit';
import { block,glazedLevel,lettering,roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const ivory='#d8d9cc',blue='#657f89',yellow='#d4a658',glass='#637c80',warm='#f2d5a1';

export function* uppalWorkshop(art:SiteArt,ring:Ring){
  const f=frame(ring),q=yard(art,f.x,f.z,-f.angle);
  const y=art.floor(f.x,f.z),front=f.w*.50,back=-front,half=f.d*.50,h=1.64;
  const p=(u:number,v:number,k:number)=>q.point(u,v,y+k);
  const bays=7,bayWidth=f.d/bays,lane=(i:number)=>-half+(i+.5)*bayWidth;
  art.prism(ring,y-.15,.23,'#a5a89d','#b3b8ab');
  q.box(back,0,.13,f.d,h,y+.04,ivory);
  for(const side of [-1,1]){
    const v=side*half;
    q.box(0,v,f.w,.10,.60,y+.05,'#b7bdaf');
    q.box(0,v,f.w,.105,.30,y+1.23,'#b5c1bc','metal');
    q.box(0,v+side*.009,f.w,.106,.075,y+.63,'#7b9194');
    const n=Math.ceil(f.w/.68);
    for(let i=0;i<n;i++){
      const u=back+(i+.5)*f.w/n;
      q.box(u,v,.085,.14,.83,y+.666,'#c0c7bd');
      q.box(u+.19,v,.275,.077,.443,y+.742,glass,'glass');
      q.box(u+.19,v+side*.046,.279,.015,.025,y+.916,'#97a6a0','metal');
      if(i%4===1)q.box(u+.19,v+side*.047,.238,.009,.117,y+.946,warm,'window-light');
    }
    q.box(0,v+side*.075,f.w+.15,.13,.115,y+h-.081,'#9aa6a0');
  }
  // Carry the fascia past the projecting sawtooth eaves.
  q.box(front+.174,0,.368,f.d+.10,.218,y+h-.165,'#58787f','metal');
  q.box(front+.178,0,.373,f.d+.14,.043,y+h-.167,'#c1cbbe','metal');
  const board=walls(art,q.rectangle(front+.174,0,.368,f.d))[1];
  lettering(board,'UPPAL METRO WORKSHOP',y+h-.046,'#f0edd9',.029,.49,.019);
  for(let i=0;i<=bays;i++){
    const v=-half+i*bayWidth;
    q.box(front,v,.21,.157,1.52,y+.052,ivory);
    q.box(front+.123,v,.039,.163,.13,y+.25,'#a86f5c');
    q.box(front+.131,v,.016,.163,.035,y+.305,'#e0c58e');
  }
  for(let i=0;i<bays;i++){
    const v=lane(i),platform=v+bayWidth*.32;
    q.box(front-.10,platform,3.7,.29,.138,y+.077,'#bfbca9');
    q.box(front-.10,platform-.137,3.68,.034,.014,y+.212,yellow);
    for(let step=0;step<3;step++)q.box(front+1.92+step*.093,platform,.093,.27,.043,y+.145-step*.033,'#a8aca0');
    q.box(front-.95,v,.21,.12,.028,y+1.20,warm,'lamp');
    if(i%2===0)art.glow(...q.at(front-.22,v),y+1.14,2.7,3.15);
    const sign=walls(art,q.rectangle(front+.065,v,.16,.38)).at(1)!;
    lettering(sign,String(i+1),y+1.394,'#eee8d3',.037,.50,.029);
    if(i<4){
      for(const u of [front-1.6,front-3.3,front-5.6]){
        q.box(u,platform,.059,.057,.77,y+.208,'#b5a376');
        q.box(u+.22,platform,.43,.050,.051,y+.944,yellow);
        q.box(u+.24,platform+.11,.219,.143,.261,y+.221,'#82938b');
      }
      q.box(front-3.48,platform,.071,.236,.050,y+.99,'#b7945e');
    }
    yield;
  }
  for(const u of [front-.28,front-4.45,0,back+4.45]){
    art.beam(p(u,-half,1.18),p(u,half,1.18),.064,yellow);
    for(let i=0;i<14;i++){
      const v=-half+i*f.d/14;
      art.beam(p(u,v,1.19),p(u,v+f.d/28,1.5),.032,'#9d9f87');
      art.beam(p(u,v+f.d/28,1.50),p(u,v+f.d/14,1.19),.032,'#9d9f87');
    }
  }
  const pitches=5,pitch=f.d/pitches;
  for(let n=0;n<pitches;n++){
    const v=-half+n*pitch,crest=v+.53*pitch,end=v+pitch;
    const top=(a:number,b:number,h1:number,h2:number,color:string)=>art.surface([
      p(back-.17,a,h1),p(front+.27,a,h1),p(front+.27,b,h2),p(back-.17,b,h2),
    ],color,'metal');
    top(v,crest,h,h+.298,n%2?'#bdcbc7':'#c9d3ce');
    top(crest,end,h+.298,h,'#b2c0bc');
    art.beam(p(back-.18,crest,h+.303),p(front+.28,crest,h+.303),.072,'#9caeac');
    for(const u of [-.36,-.13,.11,.35]){
      const a=u*f.w;
      q.box(a,crest-.202,1.48,.47,.038,y+h+.249,'#839c9b','glass');
      for(let i=0;i<5;i++)q.box(a-.58+i*.29,crest-.192,.031,.51,.025,y+h+.278,'#bac8bd','metal');
    }
    for(let i=0;i<Math.round(f.w/.44);i++){
      const u=back+i*.44;
      art.beam(p(u,v,h+.014),p(u,crest,h+.309),.012,'#adbbb7');
      art.beam(p(u,crest,h+.309),p(u,end,h+.014),.012,'#a6b4b0');
    }
    art.beam(p(front+.285,v,h),p(front+.285,crest,h+.30),.054,'#c2c9bf');
    art.beam(p(front+.285,crest,h+.30),p(front+.285,end,h),.054,'#c2c9bf');
    yield;
  }
  const apron:Ring=[q.at(front+.10,-half),q.at(front+2.47,-half+.19),q.at(front+2.38,half-.23),q.at(front+.10,half)];
  art.grade(apron,.049,'#acb0a4');
  for(const v of [-half+.33,half-.37]){
    const u=front+1.51;
    q.box(u,v,.29,.26,.23,y+.059,'#8c9a91');
    q.box(u+.11,v,.136,.22,.054,y+.281,'#b1b9ac');
    poleLight(art,...q.at(front+2.02,v+.03),1.13);
  }
  const [x,z]=q.at(front-.16,half+.41);
  art.path([[x,z],q.at(back+.2,half+.41)],.31,.057,'#bfc0ae');
}

export function* uppalControl(art:SiteArt,outline:Ring) {
  const f=frame(outline),q=yard(art,f.x,f.z,-f.angle),y=q.grade(0,0);
  const wall='#d0d3ca',facade={band:'ribbon' as const,colors:['#69858a','#536f77','#7c9695'],frame:'#b6c1b8',pitch:.34};
  const body=block(art,{p:outline,h:1.72},wall,'#b3beb1',[.12,.99]);
  roof(art,body,'#d2d7cd');
  for(const face of body.faces){
    for(let storey=0;storey<3;storey++){
      const h=y+.15+storey*.438;
      glazedLevel(face,storey,h,h+.368,facade);
      face.ledge(.045,.956,h+.379,h+.407,.067,'#d5d8cf');
    }
  }
  const {front}=body;
  front.ledge(.26,.88,y+.664,y+.781,.24,'#d2d7cf');
  front.panel(.28,.86,y+.791,y+1.373,'#59767a','glass',.105);
  for(let i=0;i<12;i++){
    const t=.279+i*.053;
    front.ledge(t,t+.011,y+.787,y+1.373,.124,'#a8b7b0');
  }
  front.ledge(.26,.87,y+.408,y+.488,.39,ivory);
  front.panel(.39,.68,y+.105,y+.390,'#56777d','glass',.093);
  front.panel(.37,.72,y+.506,y+.618,blue,'solid',.064);
  lettering(front,'HYDERABAD METRO RAIL',y+.56,'#f2ead3',.024,.545,.076);
  for(const t of [.32,.75]){
    const [x,,z]=front.point(t,y+.10,.31);
    art.box(x,z,.089,.081,.382,y+.055,'#aab6ad');
    art.glow(x,z,y+.42,2.15,2.2);
  }
  const [x,,z]=front.point(.54,y+.09,.73);
  art.path([[x,z],q.at(.68,f.d*.50+.45),q.at(1.86,f.d*.50+.62)],.43,.077,'#beb4a0');
  for(const t of [.14,.24,.84,.92]){
    const [x,,z]=front.point(t,y,.43);
    art.cylinder(x,z,.16,.068,art.floor(x,z)+.024,'#b9b4a0',8);
    art.rock(x,z,.134,.202,art.floor(x,z)+.087,'#728560',t);
  }
  yield;
}

export function uppalGateway(art:SiteArt,at:MapPoint){
  const q=yard(art,...at,1.62),y=q.grade(0,0),stone='#b3a28d',iron='#667e71';
  for(const s of [-1,1]){
    const u=s*.94;
    q.box(u,0,.66,.58,.102,y+.026,'#b7b0a2');
    for(let layer=0;layer<12;layer++){
      q.box(u,0,.41+(layer%3===0?.022:0),.45,.079,y+.108+layer*.074,layer%3===0?'#c5b7a2':stone);
    }
    q.box(s*1.61,0,.94,.163,.48,y+.045,stone);
    q.box(s*1.61,0,.97,.184,.075,y+.51,'#d0c6b3');
    art.glow(...q.at(s*.81,-.24),y+.88,1.44,2.3);
  }
  q.box(0,-.011,2.34,.46,.27,y+.964,'#c3b69f');
  q.box(0,-.011,2.44,.49,.071,y+1.213,'#cac4b0');
  const face=walls(art,q.rectangle(0,-.248,2.29,.045))[0];
  lettering(face,'HYDERABAD METRO RAIL',y+1.122,'#594d47',.019,.5,.020,false);
  lettering(face,'UPPAL DEPOT',y+1.016,'#6f5149',.020,.50,.017,false);
  for(const u of [-.55,-.32,.36,.61])q.box(u,.31,.033,.041,.21,y+.06,iron);
  q.box(-.39,.31,.53,.036,.034,y+.242,'#bc7657');
}
