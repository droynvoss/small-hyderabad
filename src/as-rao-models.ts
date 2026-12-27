import { highStreetShops } from './high-street-places';
import { forecourt,shops,type RaoShop } from './as-rao-places';
import type { SiteArt,Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';

const stone='#eee4d3',ink='#293942',steel='#718793',glass='#22526a',ochre='#bb854e';
const tile=['#efe6d3','#d4b395','#b9c5c5','#d6cfc1','#d7c4b0'];
// Measured free apron between the shop steps and the footway.
// Shorter landings leave the through path and adjacent vendors clear.
const aprons:Record<string,number>={
  'mountain-bakery':.64,'anu-wines':.23,kfc:1.26,'ushodaya-supermarket':.85,'universal-book-store':.78,'ankura-hospital':.76,
  'poulomi-hospitals':.47,ratnadeep:1.03,'anutex-shopping-mall':1.05,'pista-house':.53,
  tanishq:.64,'suvidha-for-women':.52,'terrace-grill':1.29,'manyavar-mohey':.47,
  'union-bank-of-india':.37,puma:.48,raymond:.69,'cmr-fashion-mall':.66,
  'max-fashion':.69,'bajaj-electronics':.78,'titan-world':.44,levis:.44,
  'indian-terrain':.52,'muthoot-finance':.51,zivame:.56,biba:.46,'health-glow':.54,
  'sbi-radhika-junction':.71,'kotak-mahindra-bank':.86,'ks-bakers':.82,'rs-brothers':.47,
  'parivaar-vegetarian':1.16,'walkway-shoes':1.21,'parivaar-restaurant':.53,
  'reliance-digital':.85,'airtel-store':.66,bata:.82,'federal-bank':.65,dadus:.48,
  'bantia-furniture':.68,woodland:.82,'peter-england':.55,
};

function* build(art:SiteArt,shop:RaoShop){
  const [id,,kind,brand,paint,,x,z,bearing,w,d,h]=shop;
  const pista=brand==='Pista House',home=kind==='residence';
  const c=Math.cos(bearing),s=Math.sin(bearing),set=forecourt(w,d,pista),depth=d-set;
  const at=(u:number,v:number):MapPoint=>[x+u*c+(d/2-set+v)*s,z-u*s+(d/2-set+v)*c];
  const y=art.floor(...at(0,set*.5))+.059;
  const point=(u:number,v:number,r:number):Point3=>{const [a,b]=at(u,v);return [a,y+r,b]};
  const box=(u:number,v:number,r:number,width:number,length:number,height:number,color:string,
    finish:Parameters<SiteArt['box']>[8]='solid')=>art.box(...at(u,v),width,length,height,y+r,color,bearing,finish);
  const bank=kind==='bank',food=kind==='bakes'||kind==='dine',silk=kind==='mall'||kind==='jewels';
  const broad=w>1.46,accent=bank?'#436580':food?'#ac7147':silk?'#c39959':steel;
  const shell=kind==='clinic'||home?stone:pista?'#e7d4b3':tile[Math.floor(Math.abs(x)*7)%tile.length];
  const base=Math.min(...[-1,1].flatMap(side=>[set,-depth].map(v=>art.floor(...at(w/2*side,v)))))-y-.06;
  const levels=Math.max(2,Math.round(h/.391)),step=h/levels;
  // A cut-back ground floor leaves space for real display cases behind the opening.
  const recess=Math.min(.18,depth*.36);
  box(0,-depth/2,base,w,depth,-base,steel);
  box(0,set/2,base,w,set,-base-.037,'#c7bcac','ground');
  box(0,-(depth+recess)/2,0,w,depth-recess,h,shell,'architectural');
  box(0,-recess+.004,0,w-.049,.008,step*.81,glass,'glass');
  const door=Math.min(w*.31,.238),entry=bank||!broad?0:w*.082;
  const trim=food?'#674b3b':silk?'#947444':ink;
  for(const side of [-1,1]){
    const edge=side*(w*.5-.017);
    box(edge,-recess/2,0,.034,recess,h,shell);
    box(edge,set/2,-.037,.023,set,.064,steel);
    box(edge,-depth/2,h,.024,depth,.044,shell);
    box(entry+side*door/2,-.019,0,.015,.041,step*.75,trim);
    box(entry+side*door*.25,-.016,.008,door*.45,.009,step*.69,glass,'glass');
    box(entry+side*.018,-.003,.09,.006,.011,.086,stone);
  }
  for(let j=0;j<3;j++)box(entry,.017+.033*j,-.037,door+.073,.033,.037-j*.012,stone);
  const apron=aprons[id]??(pista||home?0:.112);
  const path=Math.min(w-.066,broad?w*.8:.752);
  // The road terrace can be lower than the host plot. Stair risers follow
  // that difference instead of exposing the side of a floating plinth.
  const drop=Math.max(.012,y-.037-art.floor(...at(0,set+apron))-.014);
  const run=Math.min(apron,.213),steps=!run?0:Math.min(6,Math.max(2,Math.ceil(drop/.022)));
  for(let j=0;j<steps;j++){
    const up=-.037-drop*(j+1)/(steps+1);
    box(0,set+(j+.5)*run/steps,up-.104,path,run/steps,.104,j%2?'#c8bba3':'#d4c9b1');
  }
  if(apron>run){
    const end=set+run,gap=apron-run;
    box(0,end+gap/2,-.139-drop,path,gap,.102,'#d5c8ae','ground');
    for(const side of [-1,1])box(side*(path/2-.014),end+gap/2,-.037-drop,.026,gap,.004,accent);
    if(path>1.16&&gap>.47){
      const v=end+gap*.45;
      for(const side of [-1,1]){
        const u=side*(path/2-.099);
        box(u,v,-.035-drop,.18,gap*.76,.067,'#a18769');
        for(let k=-1;k<=1;k++)art.cylinder(...at(u,v+k*gap*.236),.098,.124,y+.032-drop,
          k?'#52804b':'#446735',7,.064);
      }
    }
  }
  // Shop window fittings are separated from the entrance and its steps.
  for(const side of [-1,1]){
    const outer=side*(w/2-.035),inner=entry+side*(door/2+.012);
    const width=Math.abs(outer-inner),mid=(outer+inner)*.5;
    if(width<.055)continue;
    box(mid,-.037,0,width,.07,.025,trim);
    box(mid,-.034,step*.67,width,.065,.018,'#f9dd9b','window-light');
    if(kind==='dine'||(pista&&side>0&&width>.206)){
      const seats=Math.max(1,Math.floor(width/.33));
      for(let j=0;j<seats;j++){
        const u=mid+width*((j+.5)/seats-.5);
        box(u,-.101,.026,.106,.045,.131,accent);
        art.cylinder(...at(u,-.057),.013,.087,y+.025,steel,6);
        art.cylinder(...at(u,-.057),.069,.012,y+.112,stone,8);
      }
    }else if(food||kind==='shop'||kind==='grocery'){
      for(let shelf=0;shelf<2;shelf++){
        box(mid,-.067,.04+shelf*.081,width,.058,.013,ochre);
        const count=Math.max(1,Math.floor(width/.087));
        for(let i=0;i<count;i++)box(mid+width*((i+.5)/count-.5),-.064,.056+shelf*.081,
          Math.min(.061,width*.58),.036,.046,[stone,'#d08149','#bc4137','#80a57e'][(i+shelf)%4]);
      }
    }else if(kind==='tech'||bank||kind==='clinic'||home){
      box(mid,-.05,.031,width*.79,.064,.081,bank?paint:steel);
      box(mid,-.05,.122,width*.61,.012,.087,'#6696a7','glass');
    }else{
      const n=Math.max(1,Math.floor(width/.17));
      for(let k=0;k<n;k++){
        const u=mid+((k+.5)/n-.5)*width;
        art.cylinder(...at(u,-.06),.034,.124,y+.031,[stone,accent,'#b94544'][(k+levels)%3],7,.022);
        art.cylinder(...at(u,-.06),.022,.042,y+.159,'#f4d3ae',8,.016);
      }
    }
    for(let k=1;k<width/.28;k++)box(inner+side*k*.28,-.004,.023,.009,.012,step*.61,steel);
  }
  yield;
  const cornice=step*.712;
  box(0,-.5*recess,cornice,w-.05,recess,step-cornice,shell);
  box(0,-recess/2,step,w-.048,recess,h-step,shell,'architectural');
  const terrace=id==='terrace-grill',parivaar=id==='parivaar-restaurant';
  const patisserie=brand==='Dadu’s',breakfast=brand==='Chutneys';
  const band=patisserie||breakfast||pista||id==='mountain-bakery'||kind==='grocery'||bank||kind==='mall'||kind==='jewels'||id==='bajaj-electronics'||id==='kfc'||
    ['peter-england','raymond','ks-bakers','dadus','bantia-furniture','swiss-castle','reliance-digital',
      'airtel-store','levis','manyavar-mohey','ankura-hospital','biba','indian-terrain'].includes(id);
  const signHeight=home?.075:pista?Math.min(.34,step*.78):band?step*.61:step*.372;
  const signTop=cornice+signHeight;
  for(let floor=1;floor<levels;floor++){
    const start=floor===1?signTop+.017:floor*step+.039;
    const end=(floor+1)*step-.051;
    const bays=Math.max(2,Math.round(w/(kind==='clinic'?.238:food?.45:.375)));
    const bay=(w-.078)/bays;
    for(let k=0;k<bays;k++){
      const u=(k-(bays-1)/2)*bay;
      const lit=(floor+2*k+levels)%5===0;
      box(u,.008,start,bay-(kind==='clinic'?.052:.013),.016,end-start,
        lit?'#ab8a5c':food?'#364d58':glass,lit?'window-light':'glass');
      if(kind==='clinic')box(u,.024,start-.004,bay-.022,.046,.016,stone);
    }
    box(0,.018,end,w-.05,.043,.024,bank?steel:stone);
    if(home){
      for(const side of [-1,1]){
        const u=side*w*.327;
        box(u,.052,start-.018,w*.28,.15,.024,stone);
        for(let i=0;i<=8;i++)box(u+(i-4)*w*.034,.127,start,.009,.01,.096,steel);
        box(u,.127,start+.096,w*.28,.014,.012,ink);
      }
    }
    if(!pista&&(food||kind==='fashion')&&floor===levels-1){
      box(0,.041,start,w-.064,.081,.019,trim);
      for(let k=0;k<3;k++)box(0,.079,start+.038+k*.031,w-.076,.009,.007,steel);
      for(const side of [-1,1])box(side*(w/2-.045),.078,start,.011,.011,.108,steel);
    }
  }
  if(silk||kind==='fashion'||kind==='tech'){
    for(const side of [-1,1])for(let k=0;k<(silk?3:1);k++)
      box(side*(w/2-.017-.023*k),.022,signTop,.013,.054,h-signTop,accent,'metal');
  }
  // Trim remains behind the sign plane. Keep secondary lettering at fascia scale.
  box(0,.035,cornice,w-.043,.064,signHeight,paint);
  const badge=brand==='KFC'||brand==='USHODAYA EMBLEM';
  const width=patisserie?Math.min(.73,w*.78):breakfast?Math.min(.97,w*.82):badge?.21:Math.min(w*.82,Math.max(.53,brand.length*.122));
  const sh=patisserie?signHeight*.97:breakfast?Math.min(signHeight*.91,width*.22):id==='mountain-bakery'?.112:pista?signHeight*.93:Math.min(signHeight*.86,band?.229:.104);
  if(breakfast){
    for(const side of [-1,1])box(0,.068,cornice+signHeight*(.5+side*.47),w-.051,.011,.013,trim);
  }
  const low=cornice+(signHeight-sh)*.5+(id==='mountain-bakery'?.025:0);
  const color=parivaar?'#adff8b':paint.startsWith('#f')?'#253650':'#fff4dd';
  if(brand)(art.signs??=[]).push({caption:badge?(id==='kfc'?'KFC':'Ushodaya'):brand,logo:brand,backing:paint,color,lit:true,
    a:point(-width/2,.071,low),b:point(width/2,.071,low),c:point(-width/2,.071,low+sh)});
  if(id==='mountain-bakery'){
    (art.signs??=[]).push({caption:'SINCE 1986',logo:null,backing:paint,color,lit:true,
      a:point(-.21,.071,low-.061),b:point(.21,.071,low-.061),c:point(-.21,.071,low-.016)});
    for(const side of [-1,1]){
      for(let i=0;i<3;i++)box(side*w*.376,.073,cornice+.054+i*.042,.136-i*.032,.016,.034,i===1?ochre:stone);
      for(let j=0;j<2;j++)box(entry+side*.17,.025+j*.11,-.035,.012,.012,.14,steel,'metal');
      box(entry+side*.17,.08,.105,.015,.16,.015,steel,'metal');
    }
  }
  if(badge){
    const right=id==='kfc'?'KFC':'USHODAYA',width=Math.min(w*.53,brand==='KFC'?.39:.89);
    art.signs![0].a=point(-width/2-.107,.071,low);
    art.signs![0].b=point(-width/2+.103,.071,low);
    art.signs![0].c=point(-width/2-.107,.071,low+sh);
    const left=-width/2+.16;
    (art.signs??=[]).push({caption:right,logo:null,backing:paint,color,lit:true,
      a:point(left,.072,low+.037),b:point(left+width,.072,low+.037),c:point(left,.072,low+sh-.036)});
  }
  if(pista){
    // Gold trim, recessed entrance and lit shop windows inside the shop footprint.
    const gold='#d5ab59';
    for(const r of [cornice,signTop-.012])box(0,.069,r,w-.042,.009,.012,gold,'metal');
    for(const side of [-1,1]){
      box(side*(w*.5-.037),.037,0,.042,.078,cornice,trim);
      for(let i=0;i<3;i++)box(side*(w*.5-.052+i*.014),.081,.018,.005,.009,cornice-.046,gold);
      const u=entry+side*(door*.5+.033);
      box(u,.013,0,.022,.042,cornice,trim);
      box(u,.04,.144,.014,.012,.074,'#ffcf6b','window-light');
    }
    if(broad){
      // Dining level, split up with bronze fins and sill lighting.
      const count=Math.max(3,Math.floor(w/.36));
      for(let i=0;i<=count;i++){
        const u=(w-.088)*(i/count-.5);
        box(u,.052,signTop+.012,.022,.092,h-signTop-.023,trim);
        box(u,.101,signTop+.014,.008,.012,h-signTop-.033,gold,'metal');
      }
      box(0,.058,h-.04,w-.04,.117,.036,paint);
      box(0,.117,h-.045,w-.055,.009,.009,'#f5cd79','window-light');
    }
    if(w>1.22&&set>.254){
      const length=Math.min(.239,set-.031);
      box(entry,length/2,cornice-.026,door+.166,length,.021,paint);
      box(entry,length-.006,cornice-.046,door+.167,.015,.022,gold);
    }
    if(set>.24){
      // Leave a straight walk from the kerb to the doors, even on small plots.
      for(const side of [-1,1]){
        const inner=entry+side*(door/2+.114),edge=side*(w/2-.19);
        let free=(edge-inner)*side;
        const v=set*.54,car=side<0&&free>.259&&set>.494;
        const pitch=car?.25:.122,length=car?.402:.194;
        const count=Math.min(car?5:6,Math.floor(free/pitch));
        for(let i=0;i<count;i++){
          const u=edge-side*pitch*(i+.5),pos=at(u,v);
          box(u+side*pitch/2,v,-.036,.008,length+.023,.003,stone);
          art.parkVehicle(car?'car':'scooter',...pos,Math.PI/2-bearing,length,y-.034-art.floor(...pos),
            [stone,steel,'#87362e',ink][i%4]);
        }
        if(count>0)box(edge-side*pitch*count,v,-.036,.008,length+.023,.003,stone);
      }
    }
  }
  if(food){
    const n=parivaar||id==='kfc'||id==='ks-bakers'?13:1;
    for(let i=0;i<n;i++)box(((i+.5)/n-.5)*(w-.05),.052,cornice-.029,(w-.05)/n,.124,.022,i%2?stone:paint);
  }else box(0,.043,cornice-.018,w-.066,.105,.014,steel,'metal');
  // Flat roof, parapets, stair head and condenser. Small plots omit the tank.
  box(0,-depth/2,h,w-.04,depth,.012,'#d7d4c7');
  for(const v of [-depth+.013,-.013])box(0,v,h+.012,w-.05,.023,.036,shell);
  const rw=Math.min(w*.31,.385),rd=Math.min(depth*.33,.362);
  box(-w*.21,-depth*.711,h+.012,rw,rd,.169,shell);
  box(-w*.21,-depth*.711,h+.181,rw+.018,rd+.02,.018,stone);
  if(depth>.82&&w>.6)art.cylinder(...at(w*.28,-depth*.72),.085,.139,y+h+.012,ink,10);
  if(terrace){
    for(let i=0;i<6;i++){
      const u=(i-2.5)*.5;
      art.cylinder(...at(u,-.34),.021,.088,y+h+.014,ink,6);
      art.cylinder(...at(u,-.34),.104,.018,y+h+.102,stone,8);
      box(u,-.162,h+.02,.124,.12,.076,ochre);
      box(u,-.516,h+.02,.124,.12,.076,ochre);
    }
    for(const side of [-1,1])for(const v of [-.08,-.63])box(side*w*.4,v,h+.012,.025,.025,.278,trim);
    for(let j=0;j<10;j++)box(0,-.062-j*.064,h+.29,w*.84,.034,.018,ochre);
  }
  if(w>.69){
    for(const side of [-1,1]){
      const u=side*(w*.5-.088),v=set*.57;
      art.cylinder(...at(u,v),.042,.087,y-.037,'#ae6447',8,.058);
      art.cylinder(...at(u,v),.072,.116,y+.05,side<0?'#397548':'#628340',8,.031);
    }
  }
  if(!pista&&set>.35&&broad){
    // Short motorcycle bays leave a straight approach to the central doors.
    const n=Math.min(4,Math.floor((w*.5-.32)/.145));
    for(let k=0;k<n;k++){
      const u=-w*.5+.235+k*.145,v=set*.597;
      box(u-.065,v,-.036,.008,.224,.003,stone);
      for(const side of [-1,1])box(u,v+side*.065,-.036,.025,.051,.059,ink);
      box(u,v,.019,.058,.146,.047,[paint,steel,trim,stone][k]);
      box(u,v-.027,.066,.052,.084,.017,ink);
      box(u,v+.058,.088,.079,.012,.012,ink);
    }
  }
}

export const raoBuilders=Object.fromEntries([
  ...shops.map(shop=>['as-rao:'+shop[0],(art:SiteArt)=>build(art,shop)] as const),
  ...highStreetShops.map(shop=>['high-street:'+shop[0],(art:SiteArt)=>build(art,shop)] as const),
]);
