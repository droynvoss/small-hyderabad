import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import type { Point3, SiteArt } from './site-model-kit';

// Built Lumbini Park unit, not the alternative design layout.
// https://3d.loocafe.com/?unit=reflow — local metres along the frontage
// The long side runs SW–NE, with the doors facing SE into Lumbini Park.
export function* buildReflow(art:SiteArt,_survey:unknown,site:CitySite){
  const [x,z]=site.center;
  const turn=Math.PI*2/3,c=Math.cos(turn),s=Math.sin(turn);
  const at=(u:number,v:number):MapPoint=>[x+(s*u-c*v)/10,z+(c*u+s*v)/10];
  // Keep the pavers level even where the surrounding plaza slopes to the lake.
  const corners=[-7.5,12].flatMap(u=>[-2.2,5.4].map(v=>art.floor(...at(u,v))));
  const ground=Math.max(...corners,art.floor(x,z))+.078;
  const pt=(u:number,v:number,h:number):Point3=>{
    const [a,b]=at(u,v);
    return [a,ground+h/10,b];
  };
  const box=(u:number,v:number,h:number,w:number,d:number,height:number,color:string,
    finish:Parameters<SiteArt['box']>[8]='solid')=>
    art.box(...at(u,v),d/10,w/10,height/10,ground+h/10,color,turn,finish);
  const round=(u:number,v:number,h:number,r:number,height:number,color:string,top=r)=>
    art.cylinder(...at(u,v),r/10,height/10,ground+h/10,color,12,top/10);
  const sign=(caption:string,u:number,v:number,h:number,w:number,height:number,color:string,backing:string,logo:string|null=null)=>{
    (art.signs??=[]).push({caption,logo,color,backing,lit:true,
      a:pt(u-w/2,v,h),b:pt(u+w/2,v,h),c:pt(u-w/2,v,h+height)});
  };
  const shell='#202f3d',rib='#314051',orange='#ed6527',steel='#bec9c9',white='#fff8e7';

  // A continuous walk behind the planted kerb, with open ends at the
  // entrance and tea stand. Batch the interlocking paving by colour.
  box(2.25,1.6,-.96,19.5,7.6,.96,'#c2b6a4','ground');
  // Carry the same staggered courses along the walk on both sides.
  // Meet the terrain-following pavement without a raised lip at either end.
  const paver=(u:number,v:number,lift=.0012):Point3=>{
    const [a,b]=at(u,v);
    const blend=Math.min(1,Math.max(0,-7.5-u,u-12)/8);
    return [a,ground+lift+blend*(art.floor(a,b)+.07-ground),b];
  };
  // Fill the joints on the two sloped transitions and fade the brick
  // colours into the plaza stone over the last four metres.
  for(const start of [-15.5,12]){
    art.surface([paver(start,1.5,0),paver(start,4.97,0),paver(start+8,4.97,0),paver(start+8,1.5,0)],'#c2b6a4','ground');
  }
  const palette=['#b87962','#b3aaa0','#938f87','#bc8f78','#b7afa2','#a29d91','#bfa48f','#bcb3a3','#b2aa9b','#c2b19e','#c0b6a5','#bdb3a3'];
  const paving=palette.map(()=>[] as Point3[][]);
  for(let row=0;row<18;row++){
    const extension=row>=9&&row<=16?16:0;
    for(let col=-extension;col<38+extension;col++){
      const u=-7.23+(col+.5*(row%2))*.505,v=-1.9+row*.41;
      if(Math.abs(u)<5.85&&Math.abs(v)<1)continue;
      const fade=Math.min(3,Math.floor(Math.max(0,-col,col-37)/4));
      paving[fade*3+(row+col+18)%3].push([paver(u-.243,v-.09),paver(u-.243,v+.09),paver(u,v+.294),
        paver(u+.243,v+.09),paver(u+.243,v-.09),paver(u,v-.294)]);
    }
  }
  paving.forEach((faces,i)=>art.surfaces(faces,palette[i],'ground'));
  box(.1,4.91,.01,13.2,.78,.12,'#806847','ground');
  for(let i=0;i<22;i++){
    const u=-6.2+.6*i;
    box(u,5.28,.01,.6,.21,.25,white);
    box(u+.26,5.29,.008,.075,.23,.26,orange);
    art.rock(...at(u,4.83),.025,.036,ground+.014,i%2?'#63874b':'#46774a',i,'canopy');
  }
  yield;

  // 40 ft high cube with rolled edges, ribbed steel, and cargo door locks.
  box(0,0,0,12.2,2.44,2.9,shell);
  for(const h of [0,2.78])box(0,0,h,12.24,2.48,.12,orange);
  for(let i=0;i<49;i++){
    const u=(i-24)*.248;
    for(const side of [-1,1]){
      if(side===1?(Math.abs(u+4.03)<.54||Math.abs(u+2.11)<.54):Math.abs(u+4.96)<.54)continue;
      box(u,side*1.231,.12,.092,.035,2.66,rib,'ground');
    }
  }
  box(0,0,2.89,12.13,2.38,.034,shell);
  for(const v of [-.9,-.31,.31,.9]){
    box(6.147,v,.1,.06,.05,2.7,steel);
    for(const h of [.29,1.18,2.48])box(6.185,v,h,.04,.15,.06,'#8b9b9e');
  }
  for(const v of [-1.16,1.16])for(const h of [.25,1.26,2.51])box(6.13,v,h,.09,.14,.085,steel);
  box(6.11,0,.12,.025,.05,2.66,'#111a20');
  for(const u of [-4.03,-2.11,-4.96]){
    const s=u===-4.96?-1:1;
    box(u,s*1.236,.1,1.03,.063,2.3,'#121d27');
    box(u,s*1.274,.11,.93,.045,2.19,'#eeeadd','floodlit');
    box(u+.34,s*1.309,1,.042,.034,.35,steel);
    for(let i=0;i<4;i++)box(u,s*1.3,.29+i*.047,.49,.014,.022,'#959f9e');
    if(s<0)continue;
    round(u,1.319,1.84,.062,.12,shell);
    box(u,1.309,1.59,.096,.025,.23,shell);
    if(u===-4.03)box(u,1.312,1.59,.19,.026,.09,shell);
  }
  box(-1.33,1.31,.05,.054,.06,2.77,white);
  art.beam(pt(-1.33,1.31,.38),pt(-1.33,1.59,.38),.006,white);
  box(-1.33,1.59,.02,.065,.065,.39,white);
  for(let j=0;j<11;j++)box(-6.11,j*.21-1.05,.12,.04,.073,2.66,rib,'ground');
  for(const u of [-5.21,-3.3,-2.91]){
    box(u,1.265,2.31,.29,.045,.29,orange);
    sign(u===-5.21?'♿':u===-3.3?'♂':'♀',u,1.3,2.35,.22,.21,white,orange);
  }
  for(const side of [-1,1]){
    box(2.48,side*1.27,1.87,.87,.07,.73,'#141f28');
    for(let i=0;i<9;i++)box(2.48,side*1.32,1.92+i*.074,.82,.032,.031,rib);
    for(const u of [-.96,.56])box(u,side*1.25,.035,.32,.033,.061,shell);
  }
  sign('ReFLow',.83,1.3,1.97,1.68,.45,'#ff7621',shell);
  box(.83,1.27,1.74,1.44,.05,.21,'#13181c');
  sign('WATER SYSTEMS',.83,1.31,1.78,1.21,.14,white,shell);
  for(const u of [-.28,1.94]){
    art.taperedRod(pt(u,1.29,2.05),pt(u,1.35,2.05),.023,.023,u<0?'#508362':'#286394',20);
    art.taperedRod(pt(u,1.35,2.05),pt(u,1.365,2.05),.021,.021,white,20);
  }
  sign('HYDERABAD',-.28,1.38,2.01,.34,.08,'#397453',white);
  sign('hmda',1.94,1.38,1.966,.37,.18,shell,white,'HMDA');
  for(const u of [.13,.66]){
    box(u,1.26,1.02,.26,.04,.36,'#eee9d6');
    for(let j=0;j<3;j++)box(u,1.288,1.1+j*.08,.175,.018,.024,'#798285');
  }
  yield;

  // Paired tilted four-panel racks on separate feet, with a ribbed tank.
  for(const mid of [-3.78,3.78]){
    const height=(v:number)=>3.46-v*.29;
    for(let j=-2;j<=2;j++){
      const u=mid+j;
      for(const v of [-.88,.88])box(u,v,2.92,.04,.04,height(v)-2.92,steel);
      art.beam(pt(u,-1.05,height(-1.05)),pt(u,1.05,height(1.05)),.0045,steel);
    }
    const panel=(u:number,v:number)=>pt(u,v,height(v));
    art.surface([panel(mid-2,-1.05),panel(mid-2,1.05),panel(mid+2,1.05),panel(mid+2,-1.05)],'#1a3857');
    for(let j=-4;j<=4;j++){
      const v=j*.26;
      art.beam(panel(mid-2,v),panel(mid+2,v),Math.abs(j)===4?.004:.0017,Math.abs(j)===4?steel:'#516888');
    }
  }
  round(-.54,-.29,2.92,.49,1.02,'#e3ddca');
  for(let i=0;i<5;i++)round(-.54,-.29,3+i*.19,.51,.045,white);
  round(-.54,-.29,3.94,.5,.12,white,.26);
  round(-.54,-.29,4.06,.205,.055,'#ccc8b7');

  for(const [u,w] of [[-3.78,4.97],[4.54,2.88]]){
    const left=u-w/2,right=u+w/2;
    art.surface([pt(left,1.24,2.85),pt(left,2.34,2.57),pt(right,2.34,2.57),pt(right,1.24,2.85)],'#92cfa0');
    box(u,2.34,2.5,w,.055,.08,'#67a477');
    for(const end of [left,right]){
      art.beam(pt(end,1.24,2.85),pt(end,2.34,2.57),.004,orange);
      art.beam(pt(end,1.24,2.21),pt(end,2.34,2.57),.0036,orange);
    }
    for(let i=.11;i<w;i+=.21)box(left+i,2.35,2.458,.047,.045,.05,white,'lamp');
    art.glowAt(pt(u,1.93,2.44),.65,.52);
  }
  // Illuminated sanitation diagram and the three-sided orange guard rail.
  box(4.55,1.3,.69,2.45,.15,1.67,'#101a20');
  box(4.55,1.39,.75,2.33,.039,1.54,'#e8f4ef','floodlit');
  sign('THE FUTURE OF',4.11,1.42,2.172,1.12,.088,'#a45a48',white);
  sign('Water is treated on site and used again',4.55,1.42,.84,2.02,.114,shell,white);
  sign('PUBLIC SANITATION',4.55,1.42,1.98,2.03,.195,'#c54730',white);
  box(4.55,1.422,1.09,2.33,.027,.71,'#164761');
  for(let j=0;j<5;j++){
    box(3.63+j*.46,1.45,1.32,.31,.022,.30,['#efae47','#83c477','#4bb2db','#f49636','#53cae8'][j],'floodlit');
    box(3.63+j*.46,1.45,1.18,.25,.02,.04,white);
  }
  for(const u of [3.21,5.89]){
    box(u,2.38,0,.058,.055,.81,orange);
    for(const h of [.24,.79])box(u,1.83,h,.052,1.15,.054,orange);
  }
  for(const h of [.24,.79])box(4.55,2.38,h,2.73,.055,.055,orange);
  yield;

  // The open kiosk has an orange frame that leans out over the serving ledge.
  box(9,-.99,.01,3.6,.12,2.81,shell);
  box(9,.06,2.81,3.71,2.29,.11,shell);
  for(const side of [-1,1]){
    const u=9+side*1.76;
    box(u,.03,.01,.09,2.04,2.8,shell);
    art.beam(pt(u,1.07,.04),pt(u,1.54,2.77),.007,orange);
    art.beam(pt(u,1.54,2.77),pt(u,1.03,2.77),.007,orange);
  }
  box(9,1.54,2.73,3.59,.08,.08,orange);
  box(9,1.06,.02,3.58,.075,.086,orange);
  box(9,1.02,.10,3.44,.27,.89,'#8f5338');
  for(let i=0;i<15;i++)box(7.4+i*.228,1.165,.11,.033,.021,.88,'#70412f');
  box(9,1.02,.98,3.5,.64,.074,steel);
  box(9,1.04,2.90,3.47,.1,.42,'#18252c');
  sign('HYDERABAD CHAI ADDA',9,1.1,2.958,3.31,.31,white,shell);
  box(9,.85,2.74,2.75,.12,.07,white,'lamp');
  art.glowAt(pt(9,1.41,2.56),.79,.61);
  for(const h of [1.18,1.88]){
    box(9,-.66,h,3.1,.49,.068,'#a86b49');
    for(let i=0;i<9;i++)round(7.69+i*.32,-.62,h+.07,.115,.27,[white,'#dc8f36','#a75138'][i%3]);
  }
  // Tea urn, tap, plates, cups, and a pair of biscuit jars.
  round(7.71,1,1.055,.239,.59,steel);
  round(7.71,1,1.645,.25,.085,white,.12);
  round(7.71,1,1.73,.05,.066,shell);
  box(7.71,1.27,1.24,.059,.18,.064,shell);
  for(const u of [9.98,10.31]){
    round(u,1,1.055,.142,.32,'#e4b36a');
    round(u,1,1.375,.15,.04,'#b73e27');
  }
  for(const u of [8.2,8.41,9.55]){
    round(u,1.18,1.06,.067,.14,white,.087);
    round(u,1.18,1.2,.073,.01,'#954d25');
  }

  function person(u:number,v:number,shirt:string,forward:number){
    const skin='#b87b59';
    for(const s of [-1,1]){
      box(u+s*.108,v,0,.147,.19,.81,'#34455a');
      box(u+s*.108,v+.04*forward,0,.159,.28,.1,'#373338');
      art.beam(pt(u+s*.215,v,1.29),pt(u+s*.257,v+.08*forward,.96),.012,shirt);
      art.beam(pt(u+s*.257,v+.08*forward,.96),pt(u+s*.14,v+.36*forward,1.17),.009,skin);
    }
    box(u,v,.74,.414,.262,.64,shirt);
    round(u,v,1.36,.116,.14,skin);
    round(u,v,1.45,.163,.25,skin,.18);
    round(u,v,1.68,.183,.115,'#322b2a',.119);
  }
  person(8.82,.39,'#e6c484',1);
  person(8.47,1.78,'#428886',-1);
  person(9.45,1.86,'#d55e3b',-1);
  person(10.86,2.38,'#596890',1);
  round(10.99,2.75,1.16,.054,.125,white,.075);
  art.pedestrianRoutes=[
    {path:[at(-6.32,3.58),at(6.28,3.58),at(8.78,3.25),at(9.12,2.53)],count:3,speed:.103,offset:.002,level:ground,passing:.05},
    {path:[at(11.31,4.98),at(11.5,3.02),at(11.37,1.77),at(10.4,1.74)],count:1,speed:.078,offset:.002,level:ground},
  ];
}
