import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import survey from './paradise-row-survey.json';

type Plot=typeof survey[number];
const ivory='#fff6df',ash='#728084',ink='#283842',blue='#365c70',brass='#dfaa61';

// Outlines run counterclockwise on screen. Front indices are surveyed edges.
// Depth stops short of the adjacent street or building even on the narrow lanes.
function at(f:Wall,t:number,d:number):[number,number]{
  const [x,,z]=f.point(t,0,d);
  return [x,z];
}

function board(f:Wall,caption:string,y:number,h:number,back:string,paint:string,a=.05,b=.95){
  f.ledge(a,b,y-h/2,y+h/2,.046,back);
  facadeMark(f,caption,(a+b)/2,y,(b-a)*f.length*.89,h*.75,.055,paint);
}

function windowBand(f:Wall,y:number,height:number,bays:number,offset:number){
  for(let i=0;i<bays;i++){
    const a=(i+.17)/bays,b=(i+.83)/bays;
    f.panel(a,b,y,y+height,(i+offset)%4?blue:'#64828a','glass');
    f.panel((a+b)/2-.006,(a+b)/2+.006,y,y+height,ash,'metal',.018);
  }
}

// The college has open arched galleries. The hall and the dining room use
// fewer, wider arches with a second recessed colour around the spring line.
function arches(f:Wall,y:number,h:number,n:number,accent:string){
  const angle=Math.atan2(f.nx,f.nz);
  for(let j=0;j<n;j++){
    const t=(j+.5)/n;
    f.art.arch(...at(f,t,.012),y,.84*f.length/n,h,angle,accent,false);
    f.art.arch(...at(f,t,.02),y,.735*f.length/n,h-.024,angle,ink,false,'glass');
    f.ledge(j/n,(j+.14)/n,y,y+h*.56,.038,ivory);
  }
  f.ledge(0,1,y-.027,y+.02,.058,ivory);
}

function upper(f:Wall,plot:Plot,start:number,top:number){
  const {style,levels,accent,wall}=plot;
  const dh=(top-start)/Math.max(1,levels-1);
  const n=Math.max(3,Math.round(f.length/(style==='college'?.58:.47)));
  for(let j=1;j<levels;j++){
    const y=start+(j-1)*dh;
    if(style==='college'||style==='mandapam'||style==='screens'){
      arches(f,y+.05,dh*.74,n,style==='college'?'#c0b6a1':accent);
      if(style==='screens'){
        for(let i=0;i<n;i+=2)for(let k=1;k<6;k++){
          const t=(i+k/6)/n;
          f.ledge(t-.015/n,t+.015/n,y+.03,y+dh,.063,brass);
        }
      }
      continue;
    }
    if(['park','ribs','showroom','oxford','sbi','clinic'].includes(style)){
      f.panel(.025,.975,y+.012,y+dh-.02,j%2?'#336079':'#447484','glass');
      for(let i=1;i<n;i++){
        const t=i/n;
        f.ledge(t-.009/f.length,t+.009/f.length,y,y+dh,style==='ribs'?.098:.036,ivory);
      }
      f.ledge(.018,.982,y,y+.038,.059,style==='oxford'?accent:ivory);
      if(style==='park'||style==='oxford'){
        for(const t of [.12,.81])f.ledge(t,t+.07,y,y+dh,.07,wall);
      }
      continue;
    }
    if(style==='silks'){
      for(let i=0;i<n;i++){
        const t=(i+.5)/n;
        f.ledge(t-.41/n,t+.41/n,y+.014,y+dh-.015,.024,accent);
        f.panel(t-.31/n,t+.31/n,y+.03,y+dh-.03,ivory,'solid',.031);
        for(let k=-1;k<=1;k++)f.panel(t+(k-.11)*.17/n,t+(k+.11)*.17/n,y+.056,y+dh-.056,brass,'metal',.04);
      }
      continue;
    }
    windowBand(f,y+.064,dh*.62,n,j);
    if(['quarters','arcade','balcony','inn'].includes(style)){
      const depth=Math.min(plot.depth,.124);
      f.ledge(.017,.983,y,y+.026,depth,ivory);
      f.panel(.027,.973,y+.026,y+.093,accent,'solid',depth);
      f.panel(.027,.973,y+.107,y+.12,ink,'metal',depth);
      for(let i=1;i<n;i+=2)f.ledge(i/n-.014,i/n+.014,y+.024,y+dh,depth,wall);
    }else f.ledge(.016,.984,y+dh*.83,y+dh*.9,.044,ivory);
  }
}

function market(f:Wall,y:number,p:Plot){
  const {style,accent}=p;
  const n=Math.max(3,Math.round(f.length/.42));
  f.panel(.015,.985,y,y+.293,ink,'glass');
  for(let j=0;j<=n;j++){
    const t=.015+.97*j/n;
    f.ledge(t-.011/f.length,t+.011/f.length,y,y+.3,.031,ash);
    if(j===n||j===Math.floor(n/2))continue;
    const a=t+.04/n,b=t+.90/n,mid=(a+b)*.5;
    if(style==='showroom'||style==='tech'){
      // Screens with tilted highlights above a row of boxed stock.
      f.panel(a,b,y+.102,y+.238,'#162934','solid',.023);
      f.panel(a+.04/n,b-.04/n,y+.115,y+.227,j%2?'#67bcc4':'#cb8254','glass',.026);
      for(let k=0;k<3;k++)f.panel(a+k*.27/n,a+(k*.27+.24)/n,y+.018,y+.081,k===1?brass:ivory,'solid',.027);
    }else if(style==='music'){
      for(const delta of [-.17,.17]){
        const [x,z]=at(f,mid+delta/n,.036);
        const finish=j%2?'#e6b65d':'#bf6a42';
        f.art.ellipsoid(x,z,y+.094,.047,.05,.047,finish);
        f.art.ellipsoid(x,z,y+.145,.037,.042,.037,finish);
        f.art.cylinder(x,z,.009,.095,y+.16,brass,6);
      }
    }else if(style==='chai'||style==='sweets'||style==='slice'){
      f.ledge(a,b,y+.02,y+.095,.059,'#a86a4c');
      for(let k=0;k<2;k++){
        const h=y+.10+k*.057;
        f.panel(a,b,h,h+.009,ivory,'solid',.037);
        for(let m=0;m<4;m++)f.panel(a+m*.21/n,a+(m*.21+.18)/n,h+.01,h+.046,m%2?brass:'#f7d59c','solid',.03);
      }
    }else{
      f.panel(a,b,y+.035,y+.26,j%2?blue:'#567583','glass',.022);
      f.panel(a,b,y+.211,y+.222,ivory,'lamp',.026);
    }
  }
  const canopy=Math.min(.144,p.depth*.78);
  f.ledge(.015,.985,y+.283,y+.306,canopy,accent);
  if(['arcade','balcony','chai','tech','sweets'].includes(style)){
    for(let j=0;j<n;j++){
      const shade=[accent,'#264d68','#9a5640','#32726a'][j%4];
      f.ledge((j+.03)/n,(j+.97)/n,y+.317,y+.412,.029,shade);
      for(let k=0;k<4;k++)f.panel((j+k*.24+.036)/n,(j+k*.24+.15)/n,y+.259,y+.302,ivory,'solid',canopy+.003);
    }
  }
  f.art.glowAt(f.point(.5,y+.164,.071),.54,1.2);
}

function identity(f:Wall,y:number,top:number,p:Plot){
  const {style,accent}=p;
  if(p.slug==='dental-paradise'){
    board(f,'DENTAL PARADISE',top-.151,.194,ivory,'#235e72');
    board(f,'LEGEND CRYSTAL',y+.368,.113,ink,ivory);
  }
  if(p.slug==='emerald-front'){
    board(f,'EMERALD HOUSE',top-.129,.156,'#175852',ivory);
    board(f,'HP WORLD',y+.386,.147,'#1177ab',ivory,.5,.967);
  }
  switch(style){
    case 'mandapam':
      board(f,'ARYA VYSYA ABHYUDAYA SANGAM',y+.376,.126,ivory,accent);
      for(const t of [.19,.81]){
        f.art.cylinder(...at(f,t,.126),.041,.302,y,ivory,10);
        f.art.cylinder(...at(f,t,.126),.057,.031,y+.281,brass,10);
      }
      break;
    case 'college':
      f.ledge(.405,.595,top-.055,top+.235,.07,ivory);
      board(f,'SVIT',top+.1,.216,ivory,accent,.418,.582);
      f.ledge(.382,.618,y+.284,y+.343,.192,ivory);
      for(const t of [.397,.603])f.art.cylinder(...at(f,t,.148),.036,.29,y,ivory);
      break;
    case 'inn':
      board(f,'RCI',top-.15,.27,ivory,accent,.335,.665);
      board(f,'RAJ COMFORT INN',y+.391,.17,ivory,ink);
      break;
    case 'garlands':
      board(f,'ANNAPOORNA RESIDENCY',y+.392,.161,accent,ivory,.018,.982);
      for(let i=0;i<18;i++){
        const t=.04+i*.054;
        f.art.cylinder(...at(f,t,.151),.012,.054+.035*Math.sin(i*.74),y+.217-.035*Math.sin(i*.74),'#ef932b',6);
      }
      break;
    case 'sweets':board(f,'MAMTA SWEET HOUSE',y+.376,.138,accent,ivory);break;
    case 'slice':board(f,'PIZZA DEN',y+.373,.124,'#b32a27',ivory,.19,.68);break;
    case 'showroom':board(f,'BAJAJ ELECTRONICS',y+.425,.232,ivory,accent,.016,.984);break;
    case 'silks':board(f,'CHERMA’S',y+.448,.267,ivory,accent);break;
    case 'park':
      board(f,'CVK PARK SQUARE',top-.157,.207,ink,ivory,.27,.73);
      board(f,'OASIS FERTILITY',y+.971,.261,ivory,accent,.22,.78);
      break;
    case 'oxford':
      board(f,'OXFORD PLAZA',top-.123,.171,ivory,ink,.255,.745);
      board(f,'KOTAK',y+.435,.237,ivory,accent,.13,.57);
      break;
    case 'bank':board(f,'SVC BANK',y+.395,.161,accent,ivory);break;
    case 'clinic':board(f,'BSR ENT HOSPITALS',y+.398,.176,ivory,accent);break;
    case 'chai':board(f,'BLUE MOON',y+.391,.16,accent,ivory);break;
    case 'music':board(f,'NEW MUSIC PALACE',y+.4,.183,accent,ivory,.11,.89);break;
    case 'sbi':board(f,'SBI',y+.424,.224,ivory,accent,.22,.78);break;
  }
}

function* pavement(f:Wall,y:number,p:Plot){
  const {art}=f,{depth:d,style}=p;
  if(d<.12){
    // Stay inside the frontage on shops opening directly on the kerb.
    f.ledge(.37,.63,y-.062,y-.012,Math.min(d,.073),ivory);
    return;
  }
  const angle=Math.atan2(f.nx,f.nz);
  const start=style==='mandapam'?.082:.01;
  art.grade([at(f,start,0),at(f,.99,0),at(f,.99,d),at(f,start,d)],.039,'#cbbfb0');
  for(let i=1;i<Math.floor(f.length/.39);i++){
    const t=i/Math.floor(f.length/.39);
    art.path([at(f,t,.015),at(f,t,d)],.009,.043,'#ac9f95');
  }
  const width=Math.min(f.length*.39,style==='college'?1.46:.89);
  for(let i=0;i<3;i++){
    const [x,z]=at(f,.5,Math.min(.052,d/4)*(i+.5));
    const low=art.floor(x,z)-.016;
    art.box(x,z,width+i*.04,Math.min(.052,d/4),Math.max(.057,y-low-i*.01),low,i%2?ivory:'#b5ab9d',angle);
  }
  if(d<.37)return;
  const garden=style==='quarters'||style==='balcony'||style==='screens';
  if(garden&&d>.56){
    yield* buildFrontage(art,[[at(f,.025,d-.079),at(f,.30,d-.079)],[at(f,.70,d-.079),at(f,.975,d-.079)]],
      {base:.083,rail:.095,pitch:.58,picketSpacing:.063,masonry:p.wall,iron:ink,cap:ivory});
    for(const a of [.052,.738]){
      art.grade([at(f,a,.138),at(f,a+.21,.138),at(f,a+.21,d-.135),at(f,a,d-.135)],.051,'#86a467');
      art.tree(...at(f,a+.11,d*.46),.48,'#648454',false,'solid',.052);
    }
  }else{
    for(const t of [.1,.9]){
      const [x,z]=at(f,t,.18),low=art.floor(x,z)+.036;
      art.cylinder(x,z,.064,.098,low,'#ae684a',8,.084);
      art.ellipsoid(x,z,low+.152,.097,.094,.097,'#628146');
    }
    if(d>.55&&f.length>1.88){
      for(const t of [.15,.24])art.parkVehicle('scooter',...at(f,t,.38),angle+.37,.184,.042);
      art.lakeWalk([at(f,.086,d-.083),at(f,.913,d-.083)],.04);
    }
  }
}

function* build(art:SiteArt,p:Plot){
  const ring=p.p as Ring,sides=walls(art,ring),front=sides[p.front];
  // A rear lot can be nearly a storey above the shop (Pizza Den).
  // Set the threshold from the frontage and bury the uphill foundation.
  const {low,high}=art.gradeRange(ring);
  const street=art.gradeRange([ring[p.front],ring[(p.front+1)%ring.length]]);
  const y=street.high+.047,top=Math.max(y+p.h,high+.35);
  art.prism(ring,low-.032,top-low+.032,p.wall,'#beb5a5');
  const porch=p.style==='quarters';
  for(const [index,f] of sides.entries()){
    if(index===p.front||f.length<.54)continue;
    const bays=Math.max(1,Math.floor(f.length/.62));
    const back=art.gradeRange([ring[index],ring[(index+1)%ring.length]]);
    for(let j=0;j<p.levels;j++){
      const h=(top-y)/p.levels,base=y+j*h;
      if(base+h*.25<back.high+.015)continue;
      windowBand(f,base+h*.25,h*.49,bays,j+index);
      f.panel(.01,.99,base+h*.82,base+h*.88,p.accent);
    }
    if(f.length>4)yield;
  }
  if(porch){
    windowBand(front,y+.087,.171,Math.round(front.length/.46),1);
    front.ledge(.422,.578,y,y+.263,.031,ivory);
    front.panel(.44,.56,y,y+.24,ink,'solid',.035);
    front.ledge(.388,.612,y+.248,y+.281,.16,p.accent);
  }
  else market(front,y,p);
  upper(front,p,y+(porch?.36:.433),top);
  identity(front,y,top,p);
  yield;
  roofEdge(art,ring,top+.027,ivory,.064);
  // Put the service core behind the selected frontage, including on L-shaped
  // plots where the midpoint of the bounding rectangle can fall outside.
  const angle=Math.atan2(front.nx,front.nz);
  const core=at(front,.39,-.36);
  art.box(...core,.39,.31,.19,top,p.wall,angle);
  art.box(...core,.423,.343,.024,top+.19,ivory,angle);
  art.cylinder(...core,.097,.137,top+.214,ink,10);
  if(front.length>1.62){
    const [x,z]=at(front,.73,-.37);
    equipment(art,frame(rectangularPad(x,z,.353,.262,angle)),0,0,.353,.262,top,.11);
  }
  yield* pavement(front,y,p);
}

export const paradiseRowBuilders:Record<string,(art:SiteArt)=>Generator<void>>=Object.fromEntries(
  survey.map(p=>[`paradise-row:${p.slug}`,(art:SiteArt)=>build(art,p)]),
);
