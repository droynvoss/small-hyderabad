import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './north-parade-survey.json';

export type NorthParadeKey=keyof typeof survey;
export function inNorthParade(key:string):key is NorthParadeKey {
  return Object.hasOwn(survey,key);
}

// Public-facing edge in the original ring, storeys, cladding, entry position,
// surveyed usable distance to the nearest pavement or adjacent building.
const street={
  hdfcDiamond: [3,3,'#ecdcbc',.55,.74],
  bakshiClinic:[0,4,'#edeada',.43,.35],
  resonanceK:  [0,4,'#e3dacd',.46,.23],
  freshNeredmet:[2,5,'#a3b4bb',.48,.73],
  kinaraAS:   [1,6,'#dedcd5',.54,1.72],
  varunEcil:   [0,1,'#ced2d0',.23,.96],
  grillK:      [3,2,'#e5e3dd',.774,1.61],
  ramrajAS:    [1,3,'#e6ddc9',.42,1.20],
  joyAS:       [0,4,'#f7f4ec',.5,1.77],
  sanathSky:   [0,5,'#918c87',.54,.29],
} satisfies Record<NorthParadeKey,[number,number,string,number,number]>;

function approach(art:SiteArt,key:NorthParadeKey,f:Wall,y:number){
  const [,,paint,t,d]=street[key],width=f.length;
  const p=(u:number,r:number):Ring[number]=>{
    const [x,,z]=f.point(u,0,r);
    return [x,z];
  };
  const a=key==='sanathSky'?.09:.022,b=key==='joyAS'?.807:1-a;
  const steps=key==='resonanceK',garage=key==='varunEcil',gate=key==='bakshiClinic';
  const w=Math.min(.185,(garage?.34:.239)/width);
  art.grade([p(a,0),p(b,0),p(b,d),p(a,d)],.073,garage?'#969b9b':'#b9ae9a');
  art.path([p(t,.005),p(t,d-.015)],2*w*width,.083,garage?'#777e81':'#e1d6c1');
  if(key==='kinaraAS'){
    f.panel(.31,.69,y,y+.298,'#253141','solid',.06);
    f.ledge(.281,.719,y+.298,y+.345,.316,paint);
    art.path([p(.5,.065),p(.5,1.715)],.65,.091,'#807e77');
    for(const u of [.185,.815])gardenTree(art,...p(u,1.16),.81,Math.round(28*u),'palm');
  }else if(!garage&&!gate){
    const s=.144/width;
    f.panel(t-s,t+s,y,y+.313,'#1e3648','glass',.057);
    for(const u of [t-s,t,t+s])f.ledge(u-.006,u+.006,y,y+.309,.064,'#dbd5c2');
    for(const u of [t-.017,t+.017])f.ledge(u-.003,u+.003,y+.108,y+.193,.072,'#eed49b');
    const r=key==='grillK'?.074:Math.min(.35,d*.56);
    f.ledge(t-w,t+w,y+.299,y+.33,r,paint);
    f.panel(t-w,t+w,y+.306,y+.317,'#ffe5a7','lamp',r+.005);
    for(let i=0;i<4;i++){
      const depth=(4-i)*.046;
      f.ledge(t-w,t+w,y+i*.013,y+(i+1)*.013,depth,steps?'#292c31':'#d6caba');
    }
  }
  art.glow(...p(t,.127),y+.275,.89,2.5);
  if(key==='grillK'){
    for(let i=1;i<5;i++)art.path([p(.09,i*.137),p(.615,i*.137)],.01,.08,'#9a9389');
    // Open paved apron between the awnings and the main carriageway.
    for(const u of [.254,.47])art.path([p(u,.667),p(u,1.397)],.009,.08,'#efe7d1');
  }
  if(d>.61){
    for(const u of [a+.042,b-.042]){
      compoundWall(art,[p(u,.071),p(u,d-.09)],.115,paint);
      shrub(art,...p(u,.17),.082,37);
      if(d>.93)poleLight(art,...p(u,d-.115),.45);
    }
  }
  if(key==='freshNeredmet'){
    for(const u of [.08,.68])parkingSpaces(art,p(u,.21),p(u+.25,.21),3,1,.092);
    gardenTree(art,...p(.052,.46),.95,29,'palm');
    gardenTree(art,...p(.946,.54),.71,31);
  }else if(garage){
    parkingSpaces(art,p(.4,.39),p(.93,.39),6,1,.093);
    gardenTree(art,...p(.056,.56),1.05,45);
    gardenTree(art,...p(.948,.73),.82,46);
  }else if(key==='kinaraAS'){
    for(const u of [.308,.692])compoundWall(art,[p(u,.329),p(u,1.18)],.078,paint);
  }else if(d>1&&key!=='grillK'){
    const end=t-w-.015;
    parkingSpaces(art,p(a+.059,.36),p(end,.36),Math.max(1,Math.floor((end-a)*width/.29)),1,.097);
    gardenTree(art,...p(b-.055,d*.77),key==='joyAS'?.43:.68,39,'palm');
    if(key==='joyAS')for(const r of [.83,1.28,1.55])shrub(art,...p(.115,r),.071,21);
    compoundWall(art,[p(b-.03,d-.082),p(t+w+.02,d-.082)],.11,'#b9ad99');
  }else if(key==='hdfcDiamond'||key==='grillK'){
    for(let i=0;i<3;i++){
      const u=.118+i*.086,angle=Math.atan2(f.nx,f.nz);
      for(const r of [.4,.535]){
        const [x,z]=p(u,r);
        art.rock(x,z,.036,.034,art.floor(x,z)+.118,'#282d33',7);
      }
      const [x,z]=p(u,.47),h=art.floor(x,z)+.134;
      art.box(x,z,.062,.133,.052,h,['#334052','#a24535','#c9c8bd'][i],angle);
      art.box(x,z,.056,.099,.025,h+.048,'#37383c',angle);
      art.beam(f.point(u-.035,y+.15,.53),f.point(u+.035,y+.15,.53),.012,'#29292c');
    }
  }else if(gate){
    for(const u of [.05,.62]){
      for(let i=0;i<6;i++)art.beam(f.point(u+i*.02,y,.215),f.point(u+(6-i)*.02,y+.179,.215),.009,'#f8f5eb');
      f.ledge(u,u+.12,y+.178,y+.19,.219,'#d5d5cf');
    }
  }else{
    for(const u of [a+.025,b-.025]){
      const [x,z]=p(u,.159);
      art.box(x,z,.101,.101,.082,art.floor(x,z)+.074,'#966b55');
      art.rock(x,z,.068,.069,art.floor(x,z)+.19,'#678449',42,'canopy');
    }
  }
}

export function* northParade(art:SiteArt,key:NorthParadeKey,height:number){
  const [idx,levels,stone]=street[key],ring=survey[key] as Ring,q=frame(ring);
  const faces=walls(art,ring),f=faces[idx],y=art.floor(q.x,q.z)+.073;
  const top=y+height,base=Math.min(y,...ring.map(pt=>art.floor(...pt)))-.09;
  art.prism(ring,base,top-base,stone,'#cbc9bf');
  roofEdge(art,ring,top+.022,stone,.047);
  equipment(art,q,key==='varunEcil'?.58:0,0,Math.min(.71,q.w*.32),.263,top+.01,.121);
  yield;
  const glass='#31505d',white='#f2ebdd',steel='#b4bbc1';
  for(const face of faces){
    if(face===f)continue;
    const n=Math.ceil(face.length/.51);
    if(key==='varunEcil'){
      face.ledge(.002,.998,y+.22,y+.27,.024,'#17589c');
      for(let k=0;k<n;k++){
        face.panel((k+.06)/n,(k+.94)/n,y+.49,y+.732,glass,'glass');
        face.ledge(k/n,(k+.045)/n,y,top,.032,steel);
      }
    }else{
      const rise=height/levels;
      for(let row=0;row<levels;row++){
        const h=y+row*rise;
        face.ledge(.004,.996,h+.012,h+.047,.023,stone);
        for(let j=0;j<n;j++){
          if(key==='sanathSky'&&row>1&&j%4)continue;
          const a=(j+.21)/n,b=(j+.79)/n;
          face.panel(a,b,h+.1,h+rise-.059,glass,'glass');
          if((j+row*7)%9===2)face.panel(a,b,h+.10,h+rise-.059,'#ecc483','window-light',.017);
        }
      }
    }
    yield;
  }
  const band=(a:number,b:number,lo:number,hi:number,c:string,d=.065)=>f.ledge(a,b,y+lo,y+hi,d,c);
  const sign=(name:string,t:number,h:number,w:number,sz:number,c=white)=>facadeMark(f,name,t,y+h,w,sz,.088,c);
  const glazing=(a:number,b:number,lo:number,hi:number,n:number,c=glass)=>{
    for(let i=0;i<n;i++)f.panel(a+(b-a)*(i+.02)/n,a+(b-a)*(i+.98)/n,y+lo,y+hi,c,'glass',.015);
  };
  glazing(.015,.985,.011,.35,Math.ceil(f.length/.25));
  switch(key){
    case 'hdfcDiamond':
      band(.005,.995,.328,.51,'#104e8b');
      sign('HDFC BANK',.73,.423,.684,.145);
      sign('హెచ్‌డీఎఫ్‌సీ బ్యాంక్',.235,.423,.557,.095);
      band(.024,.965,.298,.325,white,.245);
      glazing(.028,.98,.527,1.335,5);
      band(.029,.478,.603,1.173,'#144780');
      band(.029,.478,.859,1.173,'#c3322a',.069);
      sign('SAMEERA',.25,1.014,.55,.135);
      sign('TOURS',.25,.747,.446,.112);
      for(let i=0;i<4;i++)for(let j=0;j<2;j++){
        const u=.515+j*.229,h=y+.519+i*.21;
        for(const dx of [0,.229])art.beam(f.point(u+dx,h,.054),f.point(u+.229-dx,h+.21,.054),.026,'#e6ce9d');
      }
      break;
    case 'bakshiClinic':
      f.panel(.015,.76,y,y+.331,'#202a30','solid',.024);
      for(const u of [.01,.698,.943])band(u,u+.044,0,.348,white);
      band(.023,.976,.341,.566,white);
      sign('BAKSHI HOSPITAL',.356,.446,.883,.104,'#7b3423');
      band(.706,.971,.273,.384,'#2a8059');
      sign('PHARMACY',.838,.325,.328,.066);
      glazing(.02,.98,.58,1.68,6,'#606c6c');
      for(const u of [.01,.94])band(u,u+.05,.573,height,'#a5603c');
      for(let i=0;i<6;i++)for(let j=0;j<5;j++){
        const u=.06+j*.176,h=y+.576+i*.174;
        for(const dx of [0,.176])art.beam(f.point(u+dx,h+.137,.052),f.point(u+.088,h,.052),.03,white);
      }
      break;
    case 'resonanceK':
      glazing(.02,.98,.55,1.64,10,'#456570');
      for(const u of [.017,.218,.68,.901]){
        band(u,u+.078,.56,height,white);
        band(u+.014,u+.059,.56,height,'#91583c',.08);
      }
      for(const h of [.88,1.265])band(.02,.98,h,h+.029,steel,.035);
      band(.006,.715,.332,.572,'#102b53');
      sign('ATM',.091,.447,.293,.114);
      sign('RESONANCE',.45,.454,1.047,.214);
      band(.725,.995,.318,.608,'#c4372c');
      sign('WOW MOMO',.86,.467,.514,.24);
      break;
    case 'freshNeredmet':
      band(.01,.99,.313,.559,'#d9402d');
      sign('RELIANCE FRESH',.346,.434,.413,.235);
      sign('SIGNATURE',.615,.431,1.035,.136);
      for(const u of [.01,.23,.702,.954])band(u,u+.036,.01,.306,'#759d36');
      band(.014,.986,.57,.933,'#985e49',.023);
      for(let i=0;i<4;i++){
        const h=.604+i*.389;
        for(const u of [.052,.608]){
          for(let j=0;j<3;j++)f.panel(u+j*.117,u+j*.117+.082,y+h,y+h+.241,'#364a54','glass',.033);
          band(u-.021,u+.343,h-.038,h+.004,white,.105);
          band(u-.021,u+.343,h+.102,h+.114,steel,.105);
        }
      }
      band(.417,.583,.561,height,'#dc7439');
      f.panel(.447,.553,y+.581,top-.028,'#2c5263','glass',.078);
      break;
    case 'kinaraAS':
      glazing(.072,.928,.91,height-.044,7,'#608090');
      for(const u of [.002,.872])band(u,u+.126,.016,height,'#6a7077',.072);
      for(let i=0;i<=4;i++)band(.118,.882,.896+i*.417,.946+i*.417,white,.046);
      for(const u of [.121,.369,.612,.861])band(u,u+.024,.885,height,white,.047);
      glazing(.132,.868,.349,.81,6,'#315065');
      band(.127,.873,.703,.976,white,.095);
      sign('KINARA GRAND',.5,.876,1.193,.136,'#a62827');
      sign('HOTEL',.5,.754,.385,.066,'#393739');
      band(.105,.895,.658,.702,'#383d44',.33);
      for(const u of [.088,.714]){
        for(let j=0;j<8;j++)band(u,u+.198,.041*j,.041*(j+1),'#bdb9b0',.756-.067*j);
        for(const v of [u,u+.198])art.beam(f.point(v,y+.435,.267),f.point(v,y+.125,.76),.013,steel);
      }
      break;
    case 'varunEcil':
      band(.012,.988,.436,.809,white);
      band(.01,.99,.431,.48,'#184692',.082);
      sign('MARUTI SUZUKI',.326,.645,1.72,.208);
      sign('VARUN MOTORS',.801,.657,.937,.257);
      for(const u of [.083,.399,.704]){
        f.panel(u,u+.217,y,y+.393,'#223139','solid',.035);
        for(let j=0;j<4;j++)band(u,u+.217,.309+j*.023,.327+j*.023,steel,.048);
        for(const v of [u-.015,u+.216]){
          band(v,v+.016,0,.39,'#1e4f87');
          band(v,v+.016,.063,.139,'#f1c750',.07);
        }
      }
      for(let j=0;j<7;j++){
        const [x,z]=q.at((j-3)*1.16,0);
        art.box(x,z,.277,2.23,.051,top,'#89adbb',q.angle,'roof-glazing');
      }
      break;
    case 'grillK': {
      // The chef lockup is printed at the door. Only the red name is mounted
      // on the upper fascia, beneath the small green skyline medallion.
      const cream='#eeeae1',teal='#087362',brass='#c3974b';
      const p=(u:number,h:number,r:number)=>f.point(u,y+h,r);
      band(.005,.995,.596,1.005,cream,.073);
      sign('GRILL-9',.361,.827,.792,.174,'#982124');
      sign('گرل - ۹',.84,.815,.311,.117,teal);
      sign('RESTAURANT',.348,.681,.49,.078,teal);
      for(const [t,w,name] of [[.102,.192,'KEBABS'],[.598,.184,'ARABIAN'],[.732,.191,'MUGHLAI']] as const){
        const dx=w/(2*f.length);
        band(t-dx,t+dx,.65,.709,'#ecb122',.085);
        sign(name,t,.679,w*.89,.04,'#533a20');
      }
      const oval=(h:number,w:number,r:number,fill:string)=>{
        const rim=Array.from({length:20},(_,i)=>p(.36+Math.cos(i*Math.PI/10)*w/f.length,h+Math.sin(i*Math.PI/10)*w*.89,r));
        for(let j=0;j<20;j++)art.surface([p(.36,h,r),rim[j],rim[(j+1)%20]],fill);
      };
      oval(1.017,.088,.078,brass);
      oval(1.017,.081,.081,'#178765');
      for(let j=-3;j<=3;j++){
        const u=.36+j*.01;
        f.panel(u-.004,u+.004,y+.979,y+1.012+.014*(3-Math.abs(j)),j%2?'#0e5544':'#80b557','solid',.085);
      }
      band(.298,.422,.924,.951,brass,.087);
      glazing(.012,.988,.345,.593,3,'#608981');
      for(const u of [.008,.327,.646,.967]){
        band(u,u+.024,.337,.598,cream,.061);
        f.panel(u+.003,u+.021,y+.417,y+.454,'#fff0c7','lamp',.066);
      }
      band(.005,.995,.326,.351,'#493e37',.139);
      for(const [a,b] of [[.009,.693],[.702,.991]]){
        art.surface([p(a,.33,.068),p(a,.267,.244),p(b,.267,.244),p(b,.33,.068)],'#897966');
        const count=Math.round((b-a)*32);
        for(let j=0;j<count;j++){
          const l=a+(b-a)*j/count,r=a+(b-a)*(j+1)/count;
          art.surface([p(l,.248,.245),p((l+r)/2,.235,.245),p(r,.248,.245),p(r,.27,.245),p(l,.27,.245)],'#635549');
        }
      }
      band(.015,.581,.009,.259,'#382d23',.025);
      for(let j=0;j<6;j++){
        const u=.026+j*.092;
        f.panel(u,u+.077,y+.047,y+.246,'#212d30','glass',.033);
      }
      band(.535,.658,.021,.22,cream,.078);
      facadeMark(f,'Grill 9',.597,y+.124,.194,.183,.085,'#942626',true,'GRILL-9 CHEF');
      for(let j=0;j<9;j++){
        const u=.057+j*.11;
        f.panel(u,u+.015,y+.302,y+.316,'#ffe595','lamp',.145);
      }
      break;
    }
    case 'ramrajAS':
      glazing(.028,.971,.609,1.353,6,'#52666b');
      for(const u of [.04,.812]){
        band(u,u+.142,.567,height,'#ae8752');
        for(let j=0;j<5;j++)band(u+j*.027,u+j*.027+.011,.567,height,'#ebcb8e',.085);
      }
      for(const u of [.09,.707])for(let i=0;i<4;i++)band(u,u+.186,.049+i*.046,.086+i*.046,i%2?'#e3c099':white,.022);
      band(.006,.994,.324,.634,'#c9a354',.059);
      band(.02,.98,.34,.618,'#064f2d');
      sign('RAMRAJ',.5,.485,1.424,.225);
      band(.202,.797,.984,1.114,'#064f2d');
      sign('COTTON  •  LINEN',.5,1.048,.906,.093,'#ffdf68');
      break;
    case 'joyAS':
      band(.008,.992,.447,height,'#ae122e');
      band(.054,.946,.493,height-.04,'#c20e30',.07);
      for(const u of [.025,.762]){
        band(u,u+.213,.019,.44,'#dba766');
        band(u+.031,u+.182,.067,.389,'#f8e1b4',.071);
        f.panel(u+.059,u+.155,y+.115,y+.357,'#b65d34','window-light',.079);
      }
      band(.019,.981,.332,.45,'#e7c48c',.159);
      sign('జోయాలుక్కాస్',.5,1.649,.922,.161);
      band(.046,.954,.898,1.216,white,.078);
      sign('JOYALUKKAS',.5,1.059,1.195,.302);
      break;
    case 'sanathSky':
      for(let i=0;i<6;i++)for(let j=0;j<15;j++){
        const a=(j+.016)/15,b=(j+.983)/15,h=.985+i*.265;
        f.panel(a,b,y+h,y+h+.261,['#ddd5c6','#eee8dc','#adaba1','#b29a83','#ccc6bf'][(7*i+j*3+i*j)%5],'metal',.035);
      }
      glazing(.01,.99,.591,.976,21);
      band(.343,.657,.582,.984,'#66635e');
      sign('SKY MALL',.5,.785,1.536,.238,'#fff0cd');
      band(.007,.993,.352,.553,'#292e36');
      sign('FREEDOM FITNESS',.147,.454,1.46,.128);
      sign('FRY PIZZAS',.367,.454,.92,.127,'#f4b472');
      for(const u of [.416,.617,.769,.904]){
        band(u,u+.057,.043,.304,'#ae2428');
        band(u+.005,u+.052,.095,.25,'#eb8755',.071);
      }
      for(const u of [.109,.681]){
        band(u,u+.183,.013,.073,'#aaa596',.223);
        for(let j=0;j<=10;j++)band(u+j*.018,u+.003+j*.018,.073,.174,steel,.218);
        band(u,u+.183,.174,.184,steel,.219);
      }
      break;
  }
  yield;
  approach(art,key,f,y);
}
