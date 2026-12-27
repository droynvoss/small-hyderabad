import { schoolSign } from './school-signs';
import { facadeMark, equipment, poleLight } from './hitec-facade';
import { frame, middle, oval, type SiteArt } from './site-model-kit';
import { buildCinemaGrounds, buildLabsGrounds, buildTrustGrounds } from './road-two-grounds';
import type { MapPoint } from './transit-data';
import { gardenIron, ironBoundary } from './landmark-boundary-kit';
import { parkingSpaces } from './landmark-parking';
import { block, curtain, gate, lettering, nightEntry, porchStrip, raisedPlanter, roof, street, type Exterior, type StreetscapeSurvey } from './streetscape-model-kit';
import { lumbiniMallOutline, type BanjaraHillKey } from './western-streetscape-places';
import surveyData from './banjara-hills-survey.json';

type Key = BanjaraHillKey extends `banjara-hills:${infer Name}` ? Name : never;
type Builder = (art:SiteArt,survey:StreetscapeSurvey)=>Generator<void>;
const surveys=surveyData as unknown as Record<Key,StreetscapeSurvey>;
const clearGlass=['#53696a','#63878b','#6c9396','#4d737d'];
const stone='#ddd5c3';

function signboard(face:Exterior['front'],caption:string,y:number,panel:string,ink:string,size=.051){
  if(caption==='MERIDIAN SCHOOL'&&schoolSign(face,caption,y,.06,1.92,.338))return;
  face.ledge(.14,.86,y-size*2.9,y+size*3,.055,panel);
  lettering(face,caption,y,ink,size);
}

function* trust(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#d5d3c9','#9ba294',[.3,1]);
  const {front,top,axis}=outer;
  yield* curtain(outer,4,{band:'punched',pitch:.43,frame:'#a5a99d',colors:clearGlass},.17,.19);
  const entry=nightEntry(art,front,'#eee2cb',.52,.56,'#4f685e');
  const points=[.26,.42,.58,.74];
  for(const t of points){
    const [x,,z]=front.point(t,0,.34);
    const base=art.floor(x,z);
    art.cylinder(x,z,.057,top-.36-base,base,'#e9e0cf',12,.048);
    art.box(x,z,.15,.15,.05,base+.03,stone,axis.angle);
    art.box(x,z,.145,.13,.075,top-.38,'#e4dbc5',axis.angle);
    const [u,,v]=front.point(t,0,.53);
    art.uplight(u,v,3.2,8);
  }
  front.ledge(.17,.83,top-.39,top-.25,.53,'#e6ddc9');
  const left=front.point(.17,top-.25,.53),peak=front.point(.5,top+.02,.53),right=front.point(.83,top-.25,.53);
  art.surface([left,peak,right],'#d6c093');
  art.beam(left,peak,.047,'#efe8d4');art.beam(peak,right,.047,'#efe8d4');
  lettering(front,'NTR BHAVAN',top-.318,'#6c4f33',.030,.5,.545,false);
  const [x,,z]=front.point(.5,0,.43);
  const [footX,,footZ]=front.point(.5,0,.77);
  const base=Math.min(entry-.06,art.floor(footX,footZ)+.036);
  for(let i=0;i<4;i++){
    const rise=(entry+.076-base)*(i+1)/4;
    art.prism(oval(x,z,.94-i*.096,.34-i*.057,24,Math.atan2(front.nx,front.nz)),base,rise,'#b1a891','#d8cab2');
  }
  for(const t of [.13,.87]){
    const [u,,v]=front.point(t,0,.64);
    raisedPlanter(art,u,v,axis.angle,.37);
  }
  roof(art,outer,'#e1dac8');
  yield;
  for(const part of parts.slice(1)){
    const wing=block(art,part,'#dcd7c8','#b6b3a2',[-.2,1]);
    yield* curtain(wing,3,{band:'punched',pitch:.46,frame:'#96978e',colors:clearGlass},.18);
    roof(art,wing,'#d1c5ad');
  }
}

function* labs(art:SiteArt,survey:StreetscapeSurvey){
  for(const [i,part] of survey.parts.entries()){
    const outer=block(art,{...part,h:i?.64:1.19},i?'#c0b5a0':'#e1dbcb','#b5b6a3',[.18,1]);
    yield* curtain(outer,i?1:2,{band:'ribbon',pitch:.37,frame:'#b2ac98',colors:['#52615a','#64726a','#697971']},.12,.16);
    for(const face of outer.faces){
      face.ledge(.016,.984,outer.top-.14,outer.top-.075,.087,'#d8d0bc');
      if(i===0){
        face.ledge(.013,.986,outer.grade+.48,outer.grade+.537,.104,'#c8bea9');
        for(let col=0;col<Math.floor(face.length/.33);col++){
          const fraction=(col+.20)*.33/face.length;
          face.ledge(fraction,fraction+.009,outer.grade+.15,outer.top-.16,.064,'#cbc5b1');
        }
      }
    }
    roof(art,outer,'#d0c6b6',i===0);
    const y=nightEntry(art,outer.front,'#d6c9b5',.30,.62);
    if(i===0){
      signboard(outer.front,'PRASAD FILM LABS',y+.62,'#544942','#f2e3bb');
      for(const face of outer.faces){
        if(face.length>1.8)face.ledge(.025,.975,y+.73,y+.77,.053,'#af6b56');
      }
    }
    yield;
  }

}

function* tv(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#757975','#777d77',[-.20,-1]);
  const {front,grade,top,axis}=outer;
  yield* curtain(outer,6,{band:'ribbon',pitch:.41,frame:'#747d77',colors:['#485c5e','#576a6a','#7a8983']},.32,.20);
  for(const face of outer.faces){
    const count=Math.ceil(face.length/.123);
    for(let i=1;i<count;i++){
      const t=i/count;
      if(face===front&&t>.43&&t<.61)continue;
      const delta=.018/face.length;
      face.ledge(t-delta,t+delta,grade+.14,top-.09,front===face?.071:.038,i%4?'#c1c0ae':'#9d9e96');
      if(i%22===0)yield;
    }
  }
  front.ledge(.43,.61,grade+.44,top+.13,.092,'#666b66');
  front.ledge(.465,.545,top-.69,top-.42,.103,'#326584');
  front.ledge(.545,.585,top-.69,top-.42,.103,'#9d483f');
  lettering(front,'TV9',top-.552,'#f8f1d5',.049,.528,.111);
  const y=nightEntry(art,front,'#6f746f',.37,.52);
  roof(art,outer,'#888b80');
  const [u,v]=axis.at(axis.w*.18,0);
  const h=top+.27;
  art.cylinder(u,v,.035,.42,top,'#929890',7);
  art.ellipsoid(u,v,h+.11,.18,.074,.15,'#cad0bf',axis.angle);
  art.beam([u,h+.1,v],[u-.085,h+.34,v+.09],.02,'#a8ad9d');
  const [x,,z]=front.point(.78,y,.56);
  art.uplight(x,z,3.8,9);
}

function* lake(art:SiteArt,{water,grounds}:StreetscapeSurvey){
  if(water){
    for(const [i,[x,z]] of water.entries()){
      const [u,v]=water[(i+1)%water.length];
      const length=Math.hypot(u-x,v-z);
      if(length<.08)continue;
      const count=Math.ceil(length/.62);
      for(let j=0;j<count;j++){
        const t=(j+.37)/count;
        const a=x+(u-x)*t,b=z+(v-z)*t;
        const nx=(v-z)/length,nz=(x-u)/length;
        const gx=a+nx*.17,gz=b+nz*.17;
        art.rock(gx,gz,.09+(j%3)*.019,.067,art.floor(gx,gz)+.014,i%2?'#a09c7b':'#8b8e74',i+j);
        if((i+j)%4===0)art.rock(gx+nx*.20,gz+nz*.20,.10,.13,art.floor(gx+nx*.20,gz+nz*.20),'#74875d',j);
      }
      yield;
    }
  }
  if(!grounds)return;
  art.grade(grounds,.033,'#ab9e86');
  const lot=frame(grounds);
  for(let j=0;j<12;j++){
    const [x,z]=lot.at((j%4-1.6)*lot.w*.17,(Math.floor(j/4)-1)*lot.d*.17);
    art.rock(x,z,.18+j%3*.069,.10+j%4*.04,art.floor(x,z)+.033,j%2?'#aaa395':'#928c7d',j*.85);
  }
  for(const i of [1,2,3]){
    const a=grounds[i],b=grounds[(i+1)%grounds.length];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const steps=Math.ceil(length/.39);
    for(let j=0;j<steps;j++){
      const t=j/steps,k=(j+1)/steps;
      const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t] as MapPoint;
      const q=[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k] as MapPoint;
      const y=art.floor(...p),w=art.floor(...q);
      art.surface([[p[0],y+.047,p[1]],[p[0],y+.26,p[1]],[q[0],w+.26,q[1]],[q[0],w+.047,q[1]]],j%4?'#7d948d':'#bdad8c');
      if(j%7===0)poleLight(art,...p,.53);
    }
    yield;
  }
}

const radissonPool:MapPoint[]=[[-250.44,-190.42],[-249.74,-190.43],[-249.72,-188.39],[-250.42,-188.39]];

function* radisson(art:SiteArt,{parts}:StreetscapeSurvey){
  const exterior=block(art,{...parts[0],holes:[radissonPool]},'#d9d1bf','#c7bdab',[1,.02]);
  const {front,grade,top,axis}=exterior;
  yield* curtain(exterior,6,{band:'punched',pitch:.49,frame:'#b4a88f',colors:clearGlass},.34,.17);
  for(const [i,face] of exterior.faces.entries()){
    if(face.length<.37)continue;
    for(let floor=0;floor<6;floor++){
      const h=grade+.38+(top-grade-.58)*(floor+1)/6;
      face.ledge(.019,.981,h-.045,h+.009,.052,'#c4b69d');
    }
    if(i%3===2)yield;
  }
  const left=.12,right=.88;
  front.ledge(left,right,grade+.34,top-.17,.063,'#c1b298');
  for(let row=0;row<6;row++){
    const y=grade+.41+(top-grade-.63)*row/6;
    const dy=(top-grade-.63)/6;
    for(let i=0;i<11;i++){
      const a=left+(right-left)*(i+.10)/11,b=left+(right-left)*(i+.91)/11;
      front.panel(a,b,y+.012,y+dy-.022,clearGlass[(i+row)%4],'glass',.077);
      if((i*3+row*5)%7<2)front.panel(a,b,y+.025,y+dy-.031,'#e6be80','window-light',.081);
    }
    yield;
  }
  const entry=nightEntry(art,front,'#e6e0cb',.70,.70);
  porchStrip(art,front,.08,.94,0,1.30,'#b0a490');
  front.ledge(.39,.61,top-.628,top-.11,.099,'#263d55');
  facadeMark(front,'RADISSON BLU',.5,top-.37,front.length*.21,.412,.11,'#f2ead8');
  for(const t of [.13,.87]){
    const [x,,z]=front.point(t,entry,1.04);
    art.tree(x,z,.87,'#6c8d60',true);
    art.uplight(x,z,3.1,7);
  }
  roof(art,exterior,'#ded4bf',false);
  for(const [x,z,w,d,h] of [
    [-251.4,-195.1,1.19,.74,.19],[-252.77,-193.99,.75,1.3,.21],
    [-252.6,-188.93,1.00,1.65,.13],[-250.68,-192.9,1.6,1.29,.23],
  ]){
    art.box(x,z,w,d,h,top+.017,'#a9a79c',axis.angle);
    art.box(x,z,w+.035,d+.049,.027,top+h+.017,'#d0c5b3',axis.angle);
    equipment(art,axis,(x-axis.x)*Math.cos(axis.angle)-(z-axis.z)*Math.sin(axis.angle),
      (x-axis.x)*Math.sin(axis.angle)+(z-axis.z)*Math.cos(axis.angle),w*.53,d*.61,top+h+.05,.087);
  }
  const poolDeck=grade+.59;
  art.prism(radissonPool,poolDeck-.08,.077,'#cec2a7');
  art.box(-250.08,-189.42,.510,1.73,.027,poolDeck,'#3d8aa1',0,'glass');
  for(const x of [-250.3,-249.84])art.box(x,-189.42,.036,1.79,.027,poolDeck+.027,'#e9dfc9');
  for(const z of [-190.28,-188.55])art.box(-250.08,z,.47,.037,.027,poolDeck+.027,'#e9dfc9');
  for(const z of [-190.03,-189.71,-189.39,-189.07,-188.76])
    art.box(-249.78,z,.078,.181,.025,poolDeck+.035,'#e2d4b8');
  for(const [x,z] of [[-250.42,-190.28],[-249.78,-188.63]])art.lamp(x,z,poolDeck+.12);
  yield;

  const mainGate:MapPoint[]=[[-246.93,-192.82],[-246.85,-191.81]];
  const serviceGate:MapPoint[]=[[-254.47,-190.77],[-254.48,-190.03]];
  art.path([[-246.48,-192.35],[-246.96,-192.30],[-247.73,-192.27],[-248.19,-192.63]],.64,.071,'#a69d8c');
  art.path([[-247.68,-192.25],[-247.59,-191.21],[-247.82,-190.29],[-248.30,-189.50],[-248.95,-188.81]],.43,.070,'#b7aa92');
  art.path([[-254.75,-190.41],[-254.05,-190.42],[-253.90,-190.43]],.54,.070,'#a8a28f');
  parkingSpaces(art,[-247.32,-191.93],[-247.24,-190.74],4,1);
  gate(art,mainGate[0],mainGate[1],'#6c7267');
  gate(art,serviceGate[0],serviceGate[1],'#6c7267');
  yield* ironBoundary(art,[
    [mainGate[1],[-246.84,-190.48],[-247.14,-189.47],[-247.91,-188.62],[-249.17,-187.35],[-251.81,-186.71],[-254.38,-186.8],serviceGate[1]],
    [serviceGate[0],[-254.52,-196.43],[-253.95,-196.70],[-248.02,-196.69],[-247.25,-195.91],mainGate[0]],
  ],{...gardenIron,wall:'#a99b83',cap:'#c5b79c',metal:'#64695c',post:'#b6a789',plinth:.115,height:.271});
  for(const [x,z] of [
    [-247.63,-195.36],[-247.48,-194.62],[-247.22,-193.84],[-247.17,-193.24],
    [-247.28,-190.43],[-247.69,-189.47],[-248.52,-188.71],[-249.33,-187.72],
    [-250.24,-187.42],[-251.14,-187.02],[-252.16,-186.96],[-253.26,-187.03],
    [-254.19,-187.82],[-254.10,-188.57],[-254.22,-189.36],[-254.25,-194.08],[-254.28,-195.17],
  ]){
    art.tree(x,z,.49+Math.abs(Math.sin(z))*0.26,'#577b55');
    if(Math.abs(Math.sin(x))>.65){raisedPlanter(art,x,z+.21,0,.24);art.uplight(x,z+.19,2.3,4.8);}
  }
}

function* hospital(art:SiteArt,{parts}:StreetscapeSurvey){
  for(const [i,part] of parts.entries()){
    const exterior=block(art,part,i?'#d6d6c8':'#e4e0d3','#aeb5ac',i===2?[0,1]:i===1?[1,.55]:[-1,.08]);
    const {front,grade,top}=exterior;
    yield* curtain(exterior,i===0?6:5,{band:i===0?'ribbon':'punched',pitch:.35,frame:'#8d9994',colors:clearGlass},.36,.15);
    if(i===0){
      const start=.47,end=.89,bottom=grade+.43;
      const pane=(t:number,y:number)=>front.point(t,y,.06+Math.sin(Math.PI*(t-start)/(end-start))*.17);
      for(let row=0;row<6;row++){
        const y=bottom+(top-bottom-.10)*row/6,step=(top-bottom-.10)/6;
        for(let col=0;col<9;col++){
          const a=start+(end-start)*(col+.02)/9,b=start+(end-start)*(col+.97)/9;
          const face=[pane(a,y+.02),pane(a,y+step-.029),pane(b,y+step-.029),pane(b,y+.02)];
          art.surface(face,clearGlass[(row+col*3)%4],'glass');
          art.beam(face[0],face[1],.015,'#8caaa7');
          if((row+col)%11===1){
            art.beam(pane(a,y+.05),pane(b,y+.05),.013,'#cfac75');
            const [x,,z]=pane((a+b)/2,y+.06);
            art.glow(x,z,y+.08,1.24,1.35);
          }
        }
        yield;
      }
    }
    const y=nightEntry(art,front,i===0?'#a2a9a5':'#c2c2ad',i===2?.42:.65,.64);
    porchStrip(art,front,.16,.85,0,i===2?.48:.68,'#b5b2a5');
    if(i===0){
      const t=front.textDirection>0?.79:.21;
      front.ledge(t-.116,t+.116,top-.54,top-.045,.26,'#e8e7dc');
      facadeMark(front,'STAR HOSPITALS',t,top-.29,front.length*.21,.421,.273,'#b22a39');
    }else signboard(front,i===1?'STAR B BLOCK':'STAR C BLOCK',top-.23,'#e7e2d2','#81594b');
    if(i===0)lettering(front,'EMERGENCY',y+.423,'#f6b48f',.043,.5,.662);
    roof(art,exterior,'#d3d5c8');
    yield;
  }
}

function* school(art:SiteArt,{parts}:StreetscapeSurvey){
  const blocks=parts.map(part=>block(art,part,'#e0d7c2','#b8b3a5',[.72,.55]));
  for(const [i,outer] of blocks.entries()){
    yield* curtain(outer,4,{band:'punched',pitch:.36,frame:'#b2a892',colors:['#67817b','#526b66','#71948d']},.20,.12);
    for(const face of outer.faces){
      if(face.length<.79)continue;
      for(let level=0;level<4;level++){
        const y=outer.grade+.23+level*(outer.part.h-.31)/4;
        face.ledge(.04,.96,y,y+.034,.087,'#ddd8ca');
      }
    }
    const y=nightEntry(art,outer.front,'#d3c9ad',.29,.52);
    if(i===0)signboard(outer.front,'MERIDIAN SCHOOL',y+.76,'#ebdfc0','#577071');
    roof(art,outer,'#ded9c5');
    yield;
  }
  const a:MapPoint=[-230.92,-164.64],b:MapPoint=[-230.31,-164.28];
  const g=art.floor(...a);
  art.cylinder(...a,.11,.32,g,'#e4b446',10);
  art.beam([a[0],g+.29,a[1]],[b[0],art.floor(...b)+.045,b[1]],.11,'#dba83e',.035);
  art.cylinder(b[0]-.19,b[1]+.34,.028,.44,art.floor(b[0]-.19,b[1]+.34),'#577f91',7);
  if(parts.length>1){
    const [x,z]=middle(parts[1].p);
    const {axis,top}=blocks[1];
    for(const u of [-.25,.25])art.box(x+u,z,.35,.29,.062,top+.02,'#899790',axis.angle);
  }
}

function* mall(art:SiteArt){
  const outer=block(art,lumbiniMallOutline,'#9fada6','#969f96',[.29,1]);
  const {front,grade,top,axis}=outer;
  yield* curtain(outer,5,{band:'ribbon',pitch:.48,frame:'#a6b5b0',colors:['#4f6d75','#547f88','#739394','#456672']},.48,.20);
  for(const face of outer.faces){
    if(face.length<1.1)continue;
    face.ledge(.05,.16,grade+.14,top-.09,.067,'#788c89');
    face.ledge(.84,.96,grade+.14,top-.09,.072,'#a7afa2');
  }
  const y=nightEntry(art,front,'#6b7c7b',.40,.52);
  front.ledge(.035,.965,y+.479,y+.64,.112,'#445454');
  facadeMark(front,'LUMBINI JEWEL MALL',.5,y+.557,2.26,.122,.121,'#fff4e0');
  for(const [i,t] of [.15,.32,.69,.86].entries()){
    const colors=['#e98011','#927e62','#621f26','#587463'];
    front.ledge(t-.075,t+.075,y+.25,y+.36,.14,colors[i]);
    front.panel(t-.066,t+.066,y+.05,y+.239,'#496661','glass',.062);
    front.panel(t-.058,t+.058,y+.062,y+.177,'#d2a979','lamp',.068);
    front.panel(t-.078,t-.065,y+.05,y+.247,'#bebbb0','metal',.072);
    front.panel(t+.065,t+.078,y+.05,y+.247,'#bebbb0','metal',.072);
    const [x,,z]=front.point(t,y,.52);
    if(i===0||i===3)raisedPlanter(art,x,z,axis.angle,.34);
  }
  facadeMark(front,'Q MART',.15,y+.302,.097,.098,.148,'#fff1db');
  front.ledge(.55,.812,y+.682,y+1.046,.13,'#621f26');
  facadeMark(front,'MANGATRAI NEERAJ',.681,y+.86,front.length*.244,.331,.145,'#fae4a1');
  porchStrip(art,front,.06,.94,0,.48,'#bbac96');
  for(let strip=0;strip<5;strip++){
    const a=.07+strip*.177;
    porchStrip(art,front,a,a+.018,.07,.43,'#a39787',.094);
  }
  front.ledge(.85,.97,grade+.56,top-.09,.133,'#54717a');
  front.ledge(.87,.917,grade+.63,top-.14,.151,'#a05d4b');
  roof(art,outer,'#b4beb5',false);
  const [x,z]=middle(outer.part.p),angle=axis.angle;
  const d=Math.min(1.28,axis.d*.30),w=Math.min(1.17,axis.w*.29);
  art.box(x,z,w+.15,d+.16,.11,top,'#b8b6a9',angle);
  art.box(x,z,w,d,.048,top+.11,'#638b94',angle,'glass');
  for(let row=1;row<5;row++){
    const offset=(row/5-.5)*d;
    art.box(x+offset*Math.sin(angle),z+offset*Math.cos(angle),w,.022,.02,top+.154,'#9fb1a9',angle,'metal');
  }
  const dx=x-axis.x,dz=z-axis.z,c=Math.cos(angle),q=Math.sin(angle);
  equipment(art,axis,dx*c-dz*q,dx*q+dz*c+.89,.42,.38,top,.13);
}

function* cineplex(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#b4ab98','#aaa594',[.12,-1]);
  const {front,grade,top,axis}=outer;
  yield* curtain(outer,4,{band:'ribbon',pitch:.60,frame:'#9b9587',colors:['#638386','#698f91','#45636b']},.41,.12);
  front.ledge(.28,.68,grade+.60,top+.07,.074,'#8c7c6b');
  for(let i=0;i<13;i++){
    const t=.30+i*.028;
    front.ledge(t,t+.011,grade+.68,top-.10,.086,'#a5917a');
  }
  front.ledge(.085,.246,top-.53,top-.124,.102,'#3c3d43');
  lettering(front,'PVR',top-.315,'#fae0a0',.090,.164,.112);
  lettering(front,'CINEMAS',top-.451,'#d6c188',.021,.164,.112);
  const billboardColors=['#39626e','#9e694b','#777089','#58757b'];
  for(let i=0;i<4;i++){
    const a=.265+i*.139,b=a+.121;
    front.ledge(a,b,grade+1.22,grade+1.835,.138,'#68635b');
    front.panel(a+.005,b-.005,grade+1.238,grade+1.815,billboardColors[i],i%2?'glass':'solid',.142);
    front.panel(a+.016,b-.016,grade+1.271,grade+1.365,'#c5b596','solid',.147);
    front.panel(a+.022,b-.017,grade+1.492,grade+1.667,i%2?'#6c7884':'#aa934f','solid',.147);
  }
  front.ledge(.22,.81,grade+.278,grade+.404,.09,'#a34b42');
  lettering(front,'RK CINEPLEX',grade+.825,'#f2e5ca',.034,.655,.109);
  for(const t of [.273,.459,.648,.789]){
    const [x,,z]=front.point(t,0,.41);
    art.glow(x,z,art.floor(x,z)+.37,1.7,4.4);
  }
  const y=nightEntry(art,front,'#65574c',.42,.69);
  front.ledge(.08,.90,y+.37,y+.425,.47,'#ac513c');
  const a=front.point(.14,y+.077,.52),b=front.point(.72,y+.77,.52);
  art.beam(a,b,.21,'#797b70');
  for(let i=0;i<18;i++){
    const t=(i+.5)/18;
    art.box(a[0]+(b[0]-a[0])*t,a[2]+(b[2]-a[2])*t,.074,.24,.025,a[1]+(b[1]-a[1])*t,'#9b9a8c',axis.angle);
  }
  for(const d of [.39,.65]){
    const from=front.point(.14,y+.21,d),to=front.point(.72,y+.91,d);
    art.beam(from,to,.023,'#acb6ad');
    for(let i=0;i<7;i++){
      const t=i/6;
      const x=from[0]+(to[0]-from[0])*t,z=from[2]+(to[2]-from[2])*t,h=from[1]+(to[1]-from[1])*t;
      art.beam([x,h-.136,z],[x,h,z],.015,'#a9b0a6');
    }
  }
  roof(art,outer,'#b3ab9b');
}

function* saptaparni(art:SiteArt,{parts}:StreetscapeSurvey){
  const outer=block(art,parts[0],'#d6a64a','#b7aa88',[.42,-1]);
  const {front,top,axis}=outer;
  yield* curtain(outer,2,{band:'punched',pitch:.34,frame:'#eee1c8',colors:['#578176','#4d665e','#65746b']},.07,.10);
  const y=nightEntry(art,front,'#e3d9c5',.22,.46,'#666650');
  const from=front.point(.24,0,.54),to=front.point(.77,0,.54);
  gate(art,[from[0],from[2]],[to[0],to[2]],'#6e775e');
  front.ledge(.12,.91,y+.40,y+.45,.25,'#f1e3c6');
  lettering(front,'SAPTAPARNI',top-.093,'#ffe7a7',.045,.51,.088,false);
  const patio=front.point(.60,0,.83);
  const [x,,z]=patio;
  art.grade(oval(x,z,.69,.39,18,axis.angle),.08,'#a2846c');
  for(let row=0;row<3;row++){
    const [a,,b]=front.point(.60,0,.89+row*.112);
    art.box(a,b,.57+.13*row,.088,.048+row*.034,art.floor(a,b)+.092,'#b2a18a',Math.atan2(front.nx,front.nz));
  }
  const [u,,v]=front.point(.22,0,.72);
  art.tree(u,v,.63,'#617c4c');
  for(let j=0;j<6;j++){
    const a=u+(j%3-1)*.11,b=v+(j%2-.5)*.17;
    art.rock(a,b,.08,.10,art.floor(a,b)+.48+j%2*.13,j%2?'#c57187':'#bf5776',j);
  }
  art.uplight(u,v,3.2,7);
  for(const t of [.28,.40,.72,.81]){
    const [a,,b]=front.point(t,0,.18);
    raisedPlanter(art,a,b,axis.angle,.19);
  }
  roof(art,outer,'#dbcda8',false);
}

const buildings:Record<Key,Builder>={trust,labs,tv,lake,radisson,hospital,school,mall,cineplex,saptaparni};
export const banjaraHillsBuilders=Object.fromEntries(Object.entries(buildings).map(([key,build])=>[
  `banjara-hills:${key}`,function* (art:SiteArt) {
    const survey=surveys[key as Key];
    yield* build(art,survey);
    if(key==='trust')yield* buildTrustGrounds(art);
    else if(key==='labs')yield* buildLabsGrounds(art);
    else if(key==='cineplex')yield* buildCinemaGrounds(art);
    else if(key!=='radisson')yield* street(art,survey);
  }
])) as Record<BanjaraHillKey,(art:SiteArt)=>Generator<void>>;
