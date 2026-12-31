import { yard } from './heritage-district-kit';
import { midPlots, type MidPlot } from './lvpei-mid-places';
import type { SiteArt } from './site-model-kit';

const white='#f6f1df',steel='#62717a',blue='#17435a',ink='#303d43',brass='#bd915f';
const colors:Record<string,[string,string]>={
  politikos:['#d6bda4','#40525d'],'venkat-pharma':['#ded9c9','#4b8178'],
  'star-maa':['#d9d5c7','#384c59'],'sbi-kohinoor':['#c2c8ca','#143b79'],
  mugdha:['#9c9589','#504f4a'],birthplace:['#f3efe7','#5e8e96'],mhrt:['#e2ddcb','#416b80'],
  'rams-dosa':['#e3c49b','#804731'],'indu-deluxe':[white,'#195487'],
  'medplus-road-14':['#ead5c3','#fff8e6'],'indian-bank-sagar':['#e6e1d5','#154c8d'],
};

function* frontage(art:SiteArt,plot:MidPlot){
  const [id,,,,,x,z,t,w,d,h,set,walk]=plot;
  const {at,box,grade,point}=yard(art,x+(d/2-set)*Math.sin(t),z+(d/2-set)*Math.cos(t),-t);
  const [stone,accent]=colors[id],depth=d-set,end=set+walk,half=w/2;
  const silk=id==='mugdha',studio=id==='star-maa',indu=id==='indu-deluxe',dosa=id==='rams-dosa';
  const clinic=id==='birthplace'||id==='mhrt',door=clinic?.29:.232;
  const forecourt=art.gradeRange([at(-half,0),at(half,0),at(half,end),at(-half,end)]);
  const y=Math.max(grade(0,0)+.084,forecourt.high+.052),base=Math.min(...[-half,half].flatMap(u=>[grade(u,-depth),grade(u,end)]))-.071;
  const levels=Math.round(h/.36),floor=h/levels;
  box(0,-depth/2,w,depth,y-base,base,steel);
  box(0,end/2,w,end,y-base-.041,base,'#c7baa4','ground');
  if(id==='sbi-kohinoor'||silk){
    // The bank faces the colony lane while Mugdha opens onto Road No. 2.
    // Follow the two different kerb lines in local coordinates, sloping
    // from the flat landing to the height of the footway on each side.
    const curb=(u:number)=>{
      const v=silk?1.413+.108*u:1.426-.006*u;
      return point(u,v,grade(u,v)+.031);
    };
    const opening=half-.19;
    art.surface([point(-opening,end,y-.041),curb(-opening),curb(opening),
      point(opening,end,y-.041)],'#c7baa4','ground');
  }
  box(0,-depth/2,w,depth,h,y,stone,'architectural');
  const sign=(caption:string,u:number,v:number,r:number,width:number,height:number,color=white,backing=accent)=>{
    const a=point(u-width/2,v,y+r);
    (art.signs??=[]).push({caption,a,b:point(u+width/2,v,y+r),c:point(u-width/2,v,y+r+height),
      color,backing,lit:true});
  };
  const bays=studio?9:4;
  for(let i=1;i<levels;i++){
    const low=y+i*floor;
    if(!silk){
      box(0,.009,w-.092,.018,floor*.75,low+.028,studio?'#1e4453':'#457584','glass');
      for(let j=1;j<bays;j++)box((j/bays-.5)*(w-.092),.022,.019,.014,floor*.75,low+.028,clinic?white:steel);
      box(0,.021,w-.02,.046,.017,low+floor*.75+.031,clinic?accent:stone);
    }
    // Side windows are recessed from both corners and leave the street fascia clear.
    for(const s of [-1,1])for(let k=0,n=Math.floor(depth/.45);k<n;k++)
      box(s*half,-depth*(k+.5)/n,.008,.25,.163,low+.085,blue,'glass');
  }
  for(const s of [-1,1]){
    box(s*(half-.015),-depth/2,.03,depth,.054,y+h,stone);
    box(0,-depth/2+s*(depth/2-.016),w-.062,.03,.054,y+h,stone);
    box(s*(half-.014),end/2,.028,end,.139,y-.041,steel);
    box(s*(half-.021),end-.025,.041,.05,.174,y-.041,stone);
    if(end>.5){
      box(s*(half-.113),end-.025,.149,.042,.114,y-.041,stone);
      art.tree(...at(s*(half-.117),end-.18),studio?.77:.43,'#396338',studio);
    }
  }
  if(depth>.64){
    box(-w*.196,-depth*.665,w*.27,.273,.157,y+h,stone);
    box(-w*.196,-depth*.665,w*.28,.291,.019,y+h+.157,white);
    art.cylinder(...at(w*.23,-depth*.728),.081,.137,y+h,steel,10);
  }
  yield;

  box(0,.009,w-.079,.018,.276,y,blue,'glass');
  for(const s of [-1,1]){
    box(s*door*.5,.027,.018,.027,.269,y,brass);
    box(s*door*.233,.024,door*.424,.013,.235,y+.013,'#4a808e','glass');
    box(s*.021,.038,.006,.013,.077,y+.083,white);
    box(s*w*.323,.024,.016,.022,.269,y,steel);
    box(s*(half-.071),.09,.076,.079,.098,y-.041,'#a66f4b');
    art.ellipsoid(...at(s*(half-.071),.09),y+.103,.069,.09,.067,'#487241',t);
  }
  for(let j=0;j<3;j++)box(0,.041+j*.032,door+.1,.032,.044-j*.013,y-.041,white);
  box(0,.052,w-.045,.104,.098,y+.268,accent);
  if(id==='politikos'||id==='venkat-pharma'){
    const news=id==='politikos';
    box(0,.113,.54,.218,.029,y+.254,stone);
    for(const s of [-1,1]){
      box(s*.245,.196,.023,.024,.295,y-.041,steel);
      for(let i=0;i<3;i++)box(s*(half-.065-.056*i),.042,.022,.081,h-.4,y+.38,news?'#97572d':white);
      box(s*(half-.194),end-.041,.255,.044,.064,y-.041,accent);
      for(let i=0;i<4;i++)box(s*(half-.208+.069*i),end-.041,.011,.021,.083,y+.023,steel);
    }
    if(news){
      art.cylinder(...at(w*.24,-depth*.334),.011,.293,y+h,ink,7);
      art.ellipsoid(...at(w*.24,-depth*.334),y+h+.25,.074,.078,.021,white,t);
    }
  }else if(silk){
    // Carved stone portal and dressed piers either side of the recessed entry.
    box(0,.024,w-.04,.048,h-.35,y+.35,accent);
    for(const s of [-1,1]){
      for(let j=0;j<4;j++)box(s*(.33+j*.072),.065,.058,.067,h-.135,y+.013,stone);
      for(const r of [.043,.356,.895,1.19])box(s*.442,.087,.348,.078,.05,y+r,'#c1baa6');
    }
    for(let j=0;j<9;j++)box((j-4)*.134,.082,.106,.069,.116,y+h-.114,'#bcb29e');
    box(0,.083,.726,.085,.156,y+.322,'#fff7ef');
    sign('MUGDHA',0,.129,.342,.622,.105,'#8f1a4d','#fff7ef');
  }else if(indu){
    box(0,.061,.69,.091,.343,y+.52,accent);
    sign('INDU',0,.11,.602,.455,.156);
    sign('INDU DELUXE',0,.109,.276,.66,.082);
    for(const s of [-1,1])for(let j=0;j<3;j++)box(s*(.415+j*.093),.034,.04,.068,h-.376,y+.373,white);
  }else if(id==='sbi-kohinoor'){
    box(0,.074,.753,.071,.111,y+.357,'#143b79');
    sign('SBI',0,.113,.365,.289,.094);
    box(0,.076,.753,.072,.085,y+.273,'#992637');
    sign('KOHINOOR BANJARA',0,.116,.284,.661,.064,white,'#992637');
  }else if(id==='medplus-road-14')sign('MEDPLUS',0,.108,.274,.575,.086,'#ae101d');
  else if(dosa){
    for(let j=0;j<15;j++)box((j-7)*.102,.12,.102,.147,.023,y+.251,j%2?white:accent);
    box(-.416,.116,.349,.108,.133,y-.041,brass);
    box(-.416,.116,.369,.128,.017,y+.092,steel);
  }else if(studio){
    for(let j=0;j<6;j++)box(-1.421+j*.075,.065,.042,.12,h-.41,y+.389,'#a96133');
    box(0,.123,.824,.254,.036,y+.245,ink);
    for(const s of [-1,1])box(s*.38,.217,.023,.023,.286,y-.041,steel);
  }else if(clinic){
    box(0,.126,door+.18,.219,.031,y+.234,accent);
    for(const s of [-1,1])box(s*.217,.206,.021,.021,.275,y-.041,steel);
    for(const r of [0,.153,.306])box(0,.043,w-.026,.051,.031,y+h-.054-r,white);
  }else box(0,.086,w-.1,.047,.018,y+.266,'#ecb630');
  if(dosa||indu){
    const u=w*.263,v=end*.51;
    art.cylinder(...at(u,v),.016,.097,y-.041,steel,7);
    art.cylinder(...at(u,v),.083,.014,y+.056,white,9);
    for(const s of [-1,1])box(u+.124*s,v,.061,.066,.057,y-.041,brass);
  }
  if(end>.52){
    for(const s of [-1,1]){
      if((dosa||indu)&&s>0)continue;
      const u=s*(studio?1.02:half-.239),v=studio?.58:end*.45;
      const lift=y-.04-grade(u,v);
      art.parkVehicle(studio?'car':'scooter',...at(u,v),Math.PI/2-t,studio?.397:.18,lift,s>0?white:steel);
      if(!studio)for(const j of [-1,1])box(u+.07*j,v,.007,.228,.003,y-.041,white);
      if(studio)for(const j of [-1,1])box(u+.122*j,v,.009,.46,.004,y-.041,white);
    }
  }
  art.glow(...at(0,.117),y+.228,1.38,4);
}

export const midRetailBuilders=Object.fromEntries(midPlots.map(plot=>
  ['lvpei-mid:'+plot[0],(art:SiteArt)=>frontage(art,plot)]));
