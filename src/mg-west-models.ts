import { facadeMark, type Wall } from './hitec-facade';
import { block, glazedLevel, roof, type Exterior } from './streetscape-model-kit';
import type { Ring, SiteArt } from './site-model-kit';
import plan from './mg-west-plan.json';

type Plot=typeof plan[number];
const chalk='#fff1d8',ink='#253943',brass='#e9ae50';
const paint=[
  ['#f3ddb9','#b33228','#335873'],['#f1cc9e','#184b7e','#396373'],
  ['#e8a583','#8a3e32','#3c6470'],['#ffefd5','#18625a','#2b5563'],
  ['#e6ccb5','#87334d','#49656a'],['#cadad7','#306283','#144768'],
];
const fascia:Record<string,string>={
  'azam-hotel-ranigunj':'AZAM HOTEL','sri-narsing-ramgopalpet':'SRI NARSING',
  'nice-juice-ramgopalpet':'NICE JUICE CENTRE','mannys-palace':'HOTEL MANNY’S PALACE',
  'sri-chaitanya-nallagutta':'SRI CHAITANYA SCHOOL','sv-saree-house':'SV SAREE HOUSE',
  'sv-fabrics-nallagutta':'SV FABRICS','vipul-wire-mesh':'VIPUL WIRE MESH',
  'on-time-apparels':'ON TIME APPARELS','global-garment-machinery':'GLOBAL GARMENT MACHINERY',
};

function shrine(art:SiteArt,s:Exterior,angle:number,mosque:boolean){
  const {front:f,grade:y,top}=s;
  const trim=mosque?'#27775e':'#b83e2b';
  for(const wall of s.faces){
    wall.panel(.01,.99,top-.115,top-.066,trim);
    if(mosque&&wall.length>.31){
      const bays=Math.max(1,Math.round(wall.length/.314));
      for(let i=0;i<bays;i++){
        const [u,,v]=wall.point((i+.5)/bays,0,.017);
        art.arch(u,v,y+.461,.17,.257,Math.atan2(wall.nx,wall.nz),'#327160');
      }
    }
    wall.ledge(0,1,top-.05,top,.034,chalk);
  }
  for(const t of [.19,.5,.81]){
    const [x,,z]=f.point(t,0,.017),width=Math.min(.32,f.length*.25);
    art.arch(x,z,y+.043,width,.397,angle,trim,mosque);
    const [u,,v]=f.point(t,0,.026);
    art.arch(u,v,y+.043,width*.78,.358,angle,t===.5?ink:brass,mosque);
    if(t===.5)f.ledge(.35,.65,y+.031,y+.066,.09,chalk);
  }
  const [x,,z]=f.point(.5,0,-.265);
  if(mosque){
    art.cylinder(x,z,.196,.069,top,chalk,16);
    art.dome(x,z,.191,.18,top+.069,'#81b8a2');
    for(const t of [.09,.91]){
      const [u,,v]=f.point(t,0,-.082);
      art.cylinder(u,v,.061,.347,top,chalk,8,.046);
      for(const h of [.064,.268,.327])art.cylinder(u,v,.073,.026,top+h,trim,10);
      art.dome(u,v,.068,.089,top+.352,brass);
    }
  }else{
    for(let i=0;i<4;i++){
      const w=.44-i*.078,h=top+i*.092;
      art.box(x,z,w,.74*w,.078,h,'#eb9e52',angle);
      art.box(x,z,w+.036,.74*w+.026,.023,h+.069,i%2?chalk:trim,angle);
      for(const side of [-1,0,1]){
        const [u,,v]=f.point(.5+side*.31*w/f.length,0,-.265+.37*w);
        art.dome(u,v,.025,.059,h+.013,'#ffe5ad');
      }
    }
    art.dome(x,z,.084,.117,top+.367,brass);
    for(const t of [.05,.34,.66,.95]){
      const [u,,v]=f.point(t,0,.031);
      art.cylinder(u,v,.028,.404,y,chalk,8);
      art.cylinder(u,v,.042,.045,y+.38,brass,8);
      art.cylinder(u,v,.039,.069,y,trim,8);
    }
  }
  art.glowAt(f.point(.5,y+.34,.08),.55,.6);
}

function foodCounter(f:Wall,y:number,plot:Plot){
  const {style,angle}=plot,art=f.art;
  const cafe=style==='cafe';
  const shade=cafe?'#c52225':style==='chaat'?'#e89624':'#438748';
  for(const t of [.22,.78]){
    const [x,,z]=f.point(t,0,.079);
    art.box(x,z,.3,.117,.101,y,shade,angle);
    art.box(x,z,.325,.132,.014,y+.1,'#b2b4a9',angle,'metal');
    if(cafe){
      for(const k of [-1,1]){
        const [u,,v]=f.point(t+.136*k/f.length,0,.124);
        art.cylinder(u,v,.008,.118,y+.112,ink,5);
      }
      art.box(x,z,.34,.162,.023,y+.225,chalk,angle);
      art.cylinder(x,z,.047,.069,y+.113,'#bfb5a4',10,.039,'metal');
      art.cylinder(x,z,.046,.012,y+.18,ink,10);
    }else{
      for(let i=0;i<6;i++){
        const [u,,v]=f.point(t+(i-2.5)*.046/f.length,0,.105);
        art.rock(u,v,.024,.045,y+.114,['#ed792f','#f2bf41','#a0be37'][i%3],i);
      }
    }
  }
  const reach=Math.min(plot.depth-.012,cafe?.239:.166);
  for(let i=0;i<14;i++){
    const a=.025+i*.95/14,b=a+.95/14;
    f.ledge(a,b,y+.29,y+.313,reach,cafe?'#6c4737':i%2?shade:chalk);
    if(cafe){
      const [x,h,z]=f.point((a+b)/2,y+.242+.044*Math.abs(Math.cos(i*Math.PI/7)),reach-.014);
      art.cylinder(x,z,.004,y+.29-h,h,ink,5);
      art.cylinder(x,z,.012,.019,h-.014,'#ffc578',6,.009,'lamp');
    }
  }
}

function display(f:Wall,y:number,plot:Plot){
  const {style,angle}=plot,art=f.art;
  const colors=['#af2747','#e2a336','#327c7a','#572957','#b75d28','#c9b378'];
  for(const t of [.23,.77]){
    const [x,,z]=f.point(t,0,.058);
    const w=Math.min(.46,f.length*.32);
    art.box(x,z,w,.081,.061,y,'#7b523e',angle);
    if(style==='rolls'){
      for(let i=0;i<7;i++){
        const u=t+(i-3)*w/7/f.length;
        const [a,,b]=f.point(u,0,.058);
        const h=.135+(i%3)*.023;
        art.box(a,b,w/8,.058,h,y+.059,colors[(i+plot.palette)%6],angle);
        art.box(a,b,w/8,.061,.012,y+h+.021,brass,angle);
      }
    }else if(style==='mesh'){
      for(let i=0;i<4;i++){
        const [a,,b]=f.point(t+(i-1.5)*.102/f.length,0,.059);
        art.cylinder(a,b,.047,.158,y+.056,'#8e9da8',9);
        for(const h of [.098,.184])art.cylinder(a,b,.049,.009,y+h,ink,9);
        art.cylinder(a,b,.032,.004,y+.213,'#4d6267',9);
      }
    }else{
      art.box(x,z,w*.91,.086,.016,y+.061,'#c2aca0',angle);
      art.box(x,z,.042,.055,.072,y+.075,'#a9bec4',angle);
      art.box(x,z,w*.54,.054,.037,y+.132,chalk,angle);
    }
  }
}

function* shop(art:SiteArt,plot:Plot){
  const {style,palette,angle,depth,levels,slug}=plot;
  const [plaster,accent,glass]=paint[palette];
  const s=block(art,{p:plot.p as Ring,h:plot.h},plaster,'#dbceb9',[Math.sin(angle),Math.cos(angle)]);
  const f=s.front;
  const y=s.grade+.038;
  if(plot.apron.length>=3)art.grade(plot.apron as Ring,.032,palette%2?'#d9c6ac':'#dacfb9');
  if(style==='mandir'||style==='masjid'){
    shrine(art,s,angle,style==='masjid');
    return;
  }
  const hotel=style==='hotel',school=style==='school';
  const food=['juice','chaat','cafe'].includes(style);
  const trade=style==='mesh'||style==='workshop'||style==='rolls';
  for(const wall of s.faces){
    if(wall.length<.26)continue;
    const street=wall===f;
    const balcony=street&&style==='balcony';
    const ribbon=style==='office'||style==='cafe'||balcony;
    for(let floor=1;floor<levels;floor++){
      const low=y+.47+.34*(floor-1);
      glazedLevel(wall,floor,low,low+.31,{
        band:ribbon?'ribbon':'punched',pitch:school?.31:hotel?.365:.425,
        colors:[glass,ink,glass,'#477586'],frame:ribbon?'#ecdcc3':plaster,
      });
      if(balcony){
        const d=Math.min(depth-.006,.155);
        wall.ledge(.016,.984,low,low+.028,d,chalk);
        for(const j of [.04,.123])wall.panel(.02,.98,low+j,low+j+.011,ink,'metal',d-.005);
        for(let i=0;i<=10;i++){
          const [x,,z]=wall.point(.02+.096*i,0,d-.006);
          art.box(x,z,.009,.009,.107,low+.024,ink,angle);
        }
      }
    }
    if(!street&&wall.length>.51)glazedLevel(wall,0,y,y+.34,{band:'punched',frame:plaster,colors:[glass,ink]});
    if((hotel||school)&&street){
      for(const t of [.018,.34,.66,.982]){
        const [x,,z]=f.point(t,0,.019);
        art.box(x,z,.047,.055,s.top-y,y,school?'#36679b':chalk,angle);
      }
    }
  }
  roof(art,s,plaster,levels>=3);
  // Projecting sunshades and service boxes give the high street depth,
  // even where the only room on the ground is the shop threshold.
  for(let level=1;level<levels;level++){
    const base=y+.47+(level-1)*.34;
    if(hotel||school||style==='office'){
      f.ledge(.013,.987,base+.292,base+.315,.073,chalk);
      if(school)f.panel(.02,.98,base+.316,base+.333,accent,'metal',.03);
    }else if(trade||style==='arcade'){
      const t=level%2?.84:.16;
      const [x,,z]=f.point(t,0,.048);
      art.box(x,z,.095,.052,.061,base+.035,'#a29e91',angle);
      for(let j=0;j<3;j++)f.panel(t-.04/f.length,t+.04/f.length,base+.05+j*.015,base+.057+j*.015,ink,'metal',.076);
    }
  }
  if(style==='cafe'){
    for(const t of [.008,.992]){
      const [x,,z]=f.point(t,0,.032);
      art.box(x,z,.043,.08,s.top-y,y,chalk,angle);
    }
    f.ledge(0,1,s.top-.073,s.top-.008,.101,'#c1ac8e');
    for(let i=1;i<6;i++){
      const t=i/6;
      f.panel(t-.008,t+.008,y+.498,s.top-.078,'#a7bec3','metal',.028);
    }
  }
  if(style==='office'&&levels>2){
    for(let i=0;i<5;i++){
      const [x,,z]=f.point(.13+i*.185,0,.026);
      art.box(x,z,.021,.077,s.top-y-.48,y+.48,'#86a9b9',angle,'metal');
    }
  }
  yield;
  // A central opening stays free even in the tightest trading lanes.
  f.panel(.018,.982,y,y+.342,ink);
  const count=Math.max(4,2*Math.round(f.length/.58));
  for(let i=0;i<count;i++){
    const a=(i+.088)/count,b=(i+.912)/count,door=Math.abs(i+.5-count/2)<1;
    f.panel(a,b,y+(door?.006:.031),y+.314,door?ink:glass,'glass',.021);
    if(door)f.panel((a+b)/2-.006,(a+b)/2+.006,y+.103,y+.195,brass,'metal',.033);
    else if(style==='arcade'||(style==='workshop'&&!fascia[slug])){
      for(let j=0;j<7;j++)f.panel(a,b,y+.039+j*.04,y+.074+j*.04,accent,'metal',.03);
    }else if(food||trade||hotel)f.panel(a,b,y+.083,y+.277,'#efb676','window-light',.028);
  }
  const sign=fascia[slug];
  const background=style==='cafe'?'#ba2220':school?chalk:accent;
  f.ledge(.012,.988,y+.325,y+.471,.055,sign?background:plaster);
  f.ledge(.01,.99,y+.465,y+.489,.07,hotel?brass:chalk);
  if(sign){
    if(school||hotel){
      // Set the identification board above the opposite lane's parapets.
      f.ledge(.08,.92,s.top-.036,s.top+.158,.06,background);
      facadeMark(f,sign,.5,s.top+.061,f.length*.77,.152,.068,school?'#163b76':chalk);
    }else{
      facadeMark(f,sign,.5,y+.397,f.length*(food?.76:.88),food?.112:.105,.068,chalk);
    }
  }
  if(food)foodCounter(f,y,plot);
  if(trade)display(f,y,plot);
  if(hotel||school){
    const overhang=Math.min(depth-.008,.194);
    f.ledge(.275,.725,y+.292,y+.324,overhang,accent);
    for(const t of [.294,.706]){
      const [x,,z]=f.point(t,0,overhang-.024);
      art.cylinder(x,z,.021,.294,y,brass,8);
    }
  }
  if(food||hotel||sign)art.glowAt(f.point(.5,y+.26,.079),.53,.51);
  if(depth>=.44){
    const [x,,z]=f.point(.083,y,depth-.133);
    art.cylinder(x,z,.093,.084,art.floor(x,z)+.034,'#a47455',8,.112);
    art.tree(x,z,.59,'#689244',false,'solid',.113);
    for(const t of [.72,.835]){
      const [u,,v]=f.point(t,y,depth-.115);
      art.parkVehicle('scooter',u,v,angle+.69,.185,.036,t===.72?'#b13932':'#334153');
    }
  }
}

export const mgWestBuilders:Record<string,(art:SiteArt)=>Generator<void>>=Object.fromEntries(
  plan.map(plot=>['mg-west:'+plot.slug,(art:SiteArt)=>shop(art,plot)])
);
