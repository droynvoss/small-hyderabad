import { facadeMark, type Wall } from './hitec-facade';
import type { Point3, SiteArt } from './site-model-kit';

const lime='#fcf6e8', grey='#727976', shadow='#374855';

// The west elevation is ceremonial. The vehicle porch is on the chamfer,
// one storey above the service gate seen from Sardar Patel Road.
function pediment(f:Wall,half:number,y:number){
  const a=f.point(.5-half,y,.084),b=f.point(.5,y+.176,.084),c=f.point(.5+half,y,.084);
  f.art.surface(f.textDirection===1?[c,b,a]:[a,b,c],lime);
  f.art.beam(a,b,.039,grey);
  f.art.beam(b,c,.039,grey);
  f.ledge(.5-half,.5+half,y-.048,y,.101,lime);
}

function arrival(art:SiteArt,f:Wall,y:number){
  const deck=y+.294;
  const at=(t:number,r:number,h=deck)=>f.point(t,h,r);
  f.ledge(0,1,y-.042,deck,.72,'#b6afa0');
  f.ledge(0,1,deck-.026,deck,.734,'#d4c5ac');
  const ground=(x:number,z:number):Point3=>[x,art.floor(x,z)+.07,z];
  const rail=(b:Point3,d:Point3,terminal=false)=>{
    const lift=(p:Point3,h:number):Point3=>[p[0],p[1]+h,p[2]];
    art.beam(lift(b,.016),lift(d,.016),.038,'#eee2c9');
    art.beam(lift(b,.103),lift(d,.103),.014,shadow);
    const count=Math.ceil(Math.hypot(b[0]-d[0],b[2]-d[2])/.21);
    for(let k=0;k<count;k++){
      const t=k/count;
      art.cylinder(b[0]+(d[0]-b[0])*t,b[2]+(d[2]-b[2])*t,.009,.106,b[1]+(d[1]-b[1])*t,shadow,6);
    }
    if(terminal)art.box(d[0],d[2],.052,.052,.123,d[1],'#eadbc1');
  };
  rail(at(0,.72),at(1,.72));
  // Continuous ramp sections join the diagonal deck to the two drives.
  for(const side of [0,1]){
    const ramp:Point3[][]=side===0?
      [[at(0,0),at(0,.72)],[[65.16,deck-.029,-441.61],[64.79,deck-.029,-441.61]],
        [ground(65.19,-443.64),ground(64.82,-443.64)]]:
      [[at(1,0),at(1,.72)],[[66.78,deck-.036,-439.71],[66.78,deck-.036,-439.27]],
        [ground(68.47,-439.74),ground(68.47,-439.29)]];
    for(let j=1;j<ramp.length;j++){
      const [a,b]=ramp[j-1],[c,d]=ramp[j];
      const bottom=(p:Point3):Point3=>[p[0],y-.049,p[2]];
      art.surface(side?[a,b,d,c]:[a,c,d,b],'#c6b69e');
      art.surface(side?[bottom(b),bottom(d),d,b]:[bottom(d),bottom(b),b,d],'#9e9585');
      rail(b,d,j===ramp.length-1);
    }
  }
  art.grade([[68.47,-439.74],[68.81,-439.61],[68.84,-439.09],[68.47,-439.09]],.07,'#c6b69e');
  art.grade([[64.78,-444.04],[65.19,-444.04],[65.19,-443.64],[64.78,-443.64]],.07,'#c6b69e');
  f.panel(.16,.84,deck,deck+.66,shadow,'glass',.023);
  for(const s of [.19,.4,.5,.6,.81])f.ledge(s-.009,s+.009,deck,deck+.66,.04,'#b59c78');
  for(const s of [.113,.36,.64,.887]){
    f.ledge(s-.039,s+.039,deck,y+1.05,.103,grey);
    const [x,,z]=at(s,.605);
    art.box(x,z,.089,.09,.753,deck,grey,Math.atan2(f.nx,f.nz));
    art.box(x,z,.127,.128,.137,deck,'#c0b7a7',Math.atan2(f.nx,f.nz));
  }
  f.ledge(.067,.933,y+1.035,y+1.105,.715,lime);
  f.ledge(.061,.939,y+1.105,y+1.14,.726,grey);
  f.ledge(.116,.884,y+1.134,y+1.292,.689,'#505757');
  facadeMark(f,'THE MANOHAR',.5,y+1.211,1.47,.124,.703,'#ffdc8a');
  const [x,,z]=at(.5,.41);
  art.glow(x,z,deck+.56,1.65,4);
}

export function manoharElevation(f:Wall,i:number,y:number,top:number){
  const west=i===0,corner=i===1;
  const n=west?10:corner?5:Math.max(1,Math.round(f.length/.424));
  const art=f.art;
  f.ledge(0,1,y-.034,y+.286,.025,'#b7b0a4');
  f.ledge(0,1,y+.276,y+.301,.044,grey);
  for(let j=0;j<n;j++){
    const mid=(j+.5)/n;
    for(let k=0;k<4;k++){
      if((corner&&k<2)||(west&&k<2&&(j===1||j===2||j===7||j===8)))continue;
      const base=y+.324+[0,.685,1.087,1.473][k];
      const a=(j+(k<2?.246:.09))/n,b=2*mid-a,h=k===0?.56:k===1?.304:.229;
      f.panel(a,b,base,base+h,shadow,'glass');
      if((i*5+k*3+j)%7<2)f.panel(a,b,base,base+h,'#ffda9b','window-light',.014);
      f.panel(mid-.022/n,mid+.022/n,base,base+h,lime,'solid',.02);
      f.ledge(a-.035/n,b+.035/n,base+h,base+h+.024,.044,grey);
    }
  }
  f.ledge(0,1,top-.123,top-.062,.051,lime);
  f.ledge(0,1,top-.062,top-.032,.069,grey);
  if(west||corner){
    pediment(f,west?.144:.41,top+.06);
    for(let k=0;k<n*3;k++){
      const s=(k+.5)/(n*3);
      if(Math.abs(s-.5)<(west?.15:.42))continue;
      const [x,,z]=f.point(s,top);
      art.cylinder(x,z,.012,.119,top,lime,6);
    }
    f.ledge(0,1,top+.108,top+.131,.039,lime);
  }
  if(corner)arrival(art,f,y);
  if(!west)return;
  for(const mid of [.2,.8]){
    const [x,,z]=f.point(mid,0,.027);
    art.arch(x,z,y+.31,.709,1.06,Math.atan2(f.nx,f.nz),shadow,false,'glass');
    for(let k=-2;k<=2;k++){
      const s=mid+k*.029;
      f.panel(s-.002,s+.002,y+.31,y+1.01,lime,'solid',.045);
    }
    for(let k=0;k<=6;k++){
      const a=k*Math.PI/6;
      art.beam(f.point(mid,y+1.015,.045),f.point(mid+.077*Math.cos(a),y+1.015+.32*Math.sin(a),.045),.013,lime);
    }
    for(const h of [.59,1.01])f.ledge(mid-.08,mid+.08,y+h,y+h+.019,.05,lime);
  }
  for(const s of [.388,.464,.536,.612]){
    f.ledge(s-.012,s+.012,y+.27,top-.384,.222,lime);
    f.ledge(s-.017,s+.017,y+.27,y+.41,.239,'#d4c8b3');
  }
  f.ledge(.364,.636,top-.438,top-.362,.257,lime);
  f.ledge(.372,.628,top-.362,top-.277,.239,'#beb3a2');
  f.ledge(.368,.632,top-.283,top-.256,.252,lime);
}

export function fernFront(f:Wall,y:number,top:number){
  const jade='#5d9e9e',blue='#398da2';
  // Looking south from the courtyard, the reflective right wing holds
  // the lobby. The left wing has narrow punched windows between fins.
  for(let j=0;j<11;j++){
    const a=j/11,b=(j+1)/11;
    f.ledge(a,a+.012,y+.35,top+.02,.044,jade);
    for(let k=0;k<6;k++){
      const h=y+.414+k*.326;
      if(j<4&&k<2)continue;
      f.panel(a+.026,b-.015,h+.069,h+.236,'#526e79','glass');
      if((j*3+k)%5===1)f.panel(a+.026,b-.015,h+.069,h+.236,'#ffdeab','window-light',.016);
      f.panel(a+.049,a+.052,h+.067,h+.238,lime,'solid',.021);
      f.ledge(a+.022,b-.012,h+.231,h+.253,.04,lime);
    }
  }
  f.ledge(.025,1,top-.39,top-.343,.097,'#ccd6ce');
  f.panel(.012,.43,y+.384,y+1.074,blue,'glass',.062);
  for(const [a,b] of [[.004,.069],[.292,.435]]){
    f.ledge(a,b,y+.38,top+.018,.093,jade);
    f.panel(a,b,y+.38,top+.021,blue,'glass',.099);
    for(let h=y+.56;h<top;h+=.19)f.panel(a,b,h,h+.009,'#296f80','metal',.105);
    for(let s=a+.03;s<b;s+=.03)f.panel(s,s+.002,y+.39,top,'#2d7482','metal',.104);
    f.art.surface([f.point(a,top,.1),f.point(b,top,.1),f.point(b,top+.134,.1)],blue,'glass');
  }
  f.panel(.012,.97,y+.01,y+.38,shadow,'glass',.022);
  f.ledge(.012,.5,y+.34,y+.406,.187,'#d5e0dc');
  f.ledge(.25,.48,y+.365,y+.428,.524,'#e2ebe5');
  f.ledge(.26,.47,y+.418,y+.565,.49,'#195044');
  facadeMark(f,'THE FERN',.365,y+.49,1.05,.105,.503,'#fff3c7');
  for(let j=1;j<16;j++)f.ledge(j*.06,j*.06+.006,y,y+.345,.058,'#a2aaa2');
  f.panel(.318,.412,y,y+.33,'#286077','glass',.065);
  f.panel(.362,.368,y,y+.33,lime,'solid',.069);
  for(const s of [.266,.466]){
    const [x,,z]=f.point(s,y,.45);
    f.art.cylinder(x,z,.032,.37,y,'#bdad8f',8);
    f.art.glow(x,z,y+.25,.81,3);
  }
}
