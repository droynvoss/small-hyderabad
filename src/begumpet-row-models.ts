import { compoundWall, gardenTree } from './alwal-scenery';
import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './begumpet-row-survey.json';

export type BegumpetKey=keyof typeof survey;

export function inBegumpetRow(key:string):key is BegumpetKey {
  return Object.hasOwn(survey,key);
}

// Survey edge facing the street, storeys, finish, trim, entrance, clear depths
// to the kerb at either end. Side lanes and service loops stay in the road layer.
const fronts={
  laxmiFab: [0,7,'#e5e4da','#263e48',.38,.49,.49],
  daram:    [3,1,'#d6ae81','#834636',.58,.30,.31],
  bhima:    [0,4,'#dad7cf','#846638',.58,.23,.76],
  iciciVR:  [0,4,'#e5d7ba','#9a3224',.41,.81,.91],
  abhiruchi:[1,3,'#ddd0b3','#674232',.52,.30,.32],
  indiana:  [2,3,'#eee9da','#35465c',.269,.50,.50],
  roxana:   [10,4,'#ebece4','#42888d',.46,1.05,1.07],
  winvision:[3,5,'#eee9de','#0b796c',.66,1.1,1.38],
  plazaHyd: [9,6,'#dda652','#a9673c',.79,.99,1.04],
  asvins:   [2,4,'#f4efe4','#923844',.623,.26,.315],
} satisfies Record<BegumpetKey,[number,number,string,string,number,number,number]>;

function court(art:SiteArt,key:BegumpetKey,f:Wall,y:number){
  const [,,paint,trim,t,left,right]=fronts[key],angle=Math.atan2(f.nx,f.nz);
  const p=(s:number,d:number):Ring[number]=>{
    const [x,,z]=f.point(s,0,d);
    return [x,z];
  };
  const gate=Math.min(.16,.249/f.length),rail=.032/f.length,depth=(s:number)=>left+s*(right-left);
  const large=left>.8,blind=key==='abhiruchi';
  art.grade([p(.01,0),p(.99,0),p(.99,right),...(key==='bhima'?[p(.335,.76),p(.335,.085),p(.01,.085)]:[p(.01,left)])],.078,'#bdb4a3');
  art.path([p(t,.008),p(t,depth(t))],2*gate*f.length,.091,'#dfd6c2');
  for(let v=.078;v<depth(t)-.038;v+=.096)
    art.path([p(t-gate,v),p(t+gate,v)],.012,.097,'#b2a68e');
  const door=.14/f.length;
  f.panel(t-door,t+door,y+.01,y+.316,'#234153','glass',.04);
  for(const u of [t-door,t,t+door])f.ledge(u-rail*.31,u+rail*.31,y+.01,y+.31,.055,blind?'#77513b':'#e2ddd3');
  for(const u of [t-door*.18,t+door*.18])f.ledge(u-.003,u+.003,y+.1,y+.19,.06,'#e1bc7b');
  const roof=Math.min(.407,depth(t)*.54),half=blind?.477:Math.min(.204,.32/f.length);
  f.ledge(t-half,t+half,y+.308,y+.353,roof,trim);
  f.panel(t-half,t+half,y+.323,y+.333,'#ffdc8d','lamp',roof+.003);
  if(blind)for(let i=0;i<27;i++){
    const a=.048+i*.035;
    f.ledge(a,a+.015,y+.31,y+.359,roof+.009,'#b88553');
  }
  art.glow(...p(t,roof*.84),y+.281,.96,2);
  for(const side of [-1,1]){
    const edge=side<0?.03:.97,d=depth(edge),end=t+side*(gate+.047/f.length);
    const planter=edge-side*.091/f.length;
    if(key==='bhima'&&side===-1)continue;
    if(large){
      compoundWall(art,[p(edge,.061),p(edge,d-.069)],.171,paint);
      if(key==='plazaHyd'||(key==='winvision'&&side===1)){
        compoundWall(art,[p(edge,d-.069),p(end,depth(end)-.069)],.156,paint);
        if(key==='plazaHyd')gardenTree(art,...p(planter-side*.049,.51),.89,63+side,'palm');
      }
      poleLight(art,...p(end+side*.025,d-.124),.51);
    }
    const [u,v]=p(planter,large?.212:d*.62),base=art.floor(u,v)+.081;
    art.box(u,v,.119,.119,.071,base,'#a36e50',angle);
    art.rock(u,v,.075,.064,base+.104,'#597e47',41+side,'canopy');
    if(blind||key==='iciciVR'||key==='daram'){
      const a=p(edge,d-.031),b=p(end,depth(end)-.031);
      art.path([a,b],.032,.123,blind?'#343338':'#897763');
      for(let j=0;j<=8;j++){
        const q=edge+(end-edge)*j/8,[x,z]=p(q,depth(q)-.031);
        art.cylinder(x,z,.008,.113,art.floor(x,z)+.063,'#3b4140',5);
      }
    }
  }
  if(key==='roxana'){
    parkingSpaces(art,p(.068,.42),p(.335,.42),3,1,.096);
    parkingSpaces(art,p(.594,.42),p(.932,.42),4,1,.096);
  }else if(key==='winvision')parkingSpaces(art,p(.079,.458),p(.416,.458),2,1,.096);
}

export function* begumpetRow(art:SiteArt,key:BegumpetKey,height:number){
  const [edge,levels,stone,trim]=fronts[key],ring=survey[key] as Ring;
  const q=frame(ring),faces=walls(art,ring),f=faces[edge],y=art.floor(q.x,q.z)+.075;
  const base=Math.min(...ring.map(pt=>art.floor(...pt)),y)-.105,top=y+height;
  art.prism(ring,base,top-base,stone,'#cecdc4');
  roofEdge(art,ring,top+.028,stone,.045);
  if(key!=='daram')equipment(art,q,0,0,Math.min(.55,q.w*.3),.271,top+.011,.116);
  yield;
  const office=key==='roxana'||key==='laxmiFab'||key==='plazaHyd';
  for(const [i,w] of faces.entries()){
    if(w.length<.24)continue;
    const n=Math.max(1,Math.round(w.length/(office?.356:.434)));
    const start=w===f?1:0,dy=(height-.054)/levels;
    for(let row=start;row<levels;row++){
      if(w===f&&(key==='abhiruchi'||key==='asvins'||key==='winvision'))continue;
      const h=row*dy+y,gap=office?.028:.134;
      for(let j=0;j<n;j++){
        const glass=key==='roxana'?'#387981':key==='plazaHyd'?'#366360':key==='laxmiFab'?'#243c48':'#465f76';
        w.panel((j+gap)/n,(j+1-gap)/n,h+.076,h+dy-.023,glass,'glass',.009);
        if((7*row+j*3+i)%13===2)w.panel((j+.17)/n,(j+.82)/n,h+.08,h+dy-.029,'#ffcf86','window-light',.012);
      }
      w.ledge(.001,.999,h+.009,h+.062,.028,stone);
    }
    if(key==='plazaHyd'&&w.length>.7){
      for(let j=0;j<n;j+=2)w.ledge(j/n,(j+.284)/n,y+.406,top,.061,'#eab15b');
    }
    if(i%4===0)yield;
  }
  const band=(a:number,b:number,low:number,high:number,paint:string,depth=.073)=>f.ledge(a,b,y+low,y+high,depth,paint);
  const logo=(caption:string,t:number,h:number,width:number,size:number,ink:string)=>
    facadeMark(f,caption,t,y+h,width,size,.095,ink);
  const panes=Math.ceil(f.length/.31);
  for(let j=0;j<panes;j++){
    f.panel((j+.025)/panes,(j+.975)/panes,y+.018,y+.396,'#2f4e5b','glass',.012);
    if(j)band((j-.04)/panes,(j+.04)/panes,.014,.363,key==='abhiruchi'?'#a07047':stone,.022);
  }
  switch(key){
    case 'laxmiFab':
      for(const u of [.016,.897])band(u,u+.085,.414,height,'#f1efe9',.054);
      band(.01,.99,.37,.635,'#f8f4ec');
      logo('FABINDIA',.5,.5,1.02,.215,'#982823');
      band(.134,.866,height-.729,height-.184,'#21323f');
      logo('CULT FIT',.5,height-.451,.788,.411,'#fffefa');
      break;
    case 'daram':
      band(.003,.997,.37,.675,'#f9f7ef');
      logo('DARAM',.5,.525,1.46,.288,'#803027');
      for(let i=0;i<9;i++){
        const a=.017+i*.106;
        band(a,a+.091,.354,.387,i%2?'#bd4938':'#e1bc88',.12);
        if(i<4)f.panel(a,a+.08,y+.055,y+.281,['#ca5e42','#487781','#d9a453','#943953'][i],'window-light',.017);
      }
      break;
    case 'iciciVR':
      band(.005,.995,.371,.687,'#f6f4ed');
      logo('ICICI BANK',.5,.534,.995,.222,'#92291a');
      band(.005,.995,.361,.401,'#df7b2d',.081);
      for(const u of [.012,.908])band(u,u+.08,.694,height,trim,.046);
      break;
    case 'bhima':
      for(let i=0;i<3;i++){
        f.panel(.017,.983,y+.783+i*.365,y+1.081+i*.365,'#22517d','glass',.039);
        band(0,1,1.086+i*.365,1.144+i*.365,'#e4dfd6');
      }
      band(.008,.992,.366,.774,'#393333');
      logo('BHIMA',.5,.575,1.03,.338,'#f7cc6d');
      band(.084,.916,.416,.438,'#af3027',.088);
      for(const u of [.008,.718])for(let i=0;i<10;i++)band(u,u+.259,.039+i*.027,.057+i*.027,'#a9b3b8',.051);
      break;
    case 'abhiruchi':
      band(.007,.993,.371,height,'#302f32',.04);
      for(let i=0;i<43;i++){
        const a=.007+i*.023;
        band(a,a+.009,.38,height,'#514844',.055);
      }
      band(.027,.289,.841,1.249,'#fff2d5');
      facadeMark(f,'ABHIRUCHI',.158,y+1.045,.398,.392,.095,'#932a1c',true,'ABHIRUCHI FOODS');
      logo('ABHIRUCHI',.534,1.135,.749,.142,'#fff2cf');
      logo('SWAGRUHA FOODS',.534,.949,.793,.101,'#fff2cf');
      break;
    case 'indiana':
      // Two shop bays beneath the shared off-white upper storeys.
      for(const h of [.72,1.19]){
        band(.01,.99,h,h+.132,stone,.097);
        band(.01,.99,h+.132,h+.151,'#b8b4a8',.106);
      }
      for(const u of [.014,.486,.951])band(u,u+.035,.012,height,stone,.084);
      band(.049,.486,.362,.652,'#f2ecdc');
      band(.049,.486,.641,.69,'#ac3b32');
      logo('INDIANA SPORTS',.267,.502,1.612,.192,'#284271');
      band(.521,.951,.351,.491,'#315987',.168);
      band(.521,.951,.35,.375,'#a4cee0',.172);
      for(let i=0;i<5;i++){
        const a=.061+i*.029;
        band(a,a+.018,.047,.236,'#cda16c',.022);
        band(a+.006,a+.012,.236,.307,'#dc653e',.022);
      }
      break;
    case 'roxana':
      band(.142,.839,height-.038,height+.287,'#f5f4ec');
      logo('ROXANA',.337,height+.126,1.073,.212,'#191919');
      logo('JUSTDIAL',.674,height+.126,.824,.213,'#151515');
      for(let i=0;i<3;i++){
        const h=.726+i*.558;
        band(.103,.882,h,h+.192,'#d4e8f3');
        logo('VIVO',.493,h+.092,.583,.168,'#1160b7');
      }
      for(const u of [.011,.882])band(u,u+.09,.025,height,'#edece2',.059);
      band(.22,.754,.38,.558,'#2c6473');
      logo('ROXANA TOWERS',.487,.469,1.542,.116,'#f7e9cc');
      break;
    case 'winvision':
      for(let i=0;i<4;i++){
        const h=.642+i*.395;
        f.panel(.026,.976,y+h,y+h+.352,'#295567','glass',.024);
        band(.02,.98,h+.338,h+.39,stone,.041);
        band(.617,.652,h,h+.359,stone,.044);
      }
      band(.011,.178,.639,height-.154,'#59443b');
      band(.004,.996,.367,.634,trim);
      logo('WIN VISION OPTICALS',.5,.506,1.446,.131,'#fff5de');
      band(.024,.976,height-.156,height+.364,'#fffee9');
      logo('WIN VISION',.5,height+.102,1.263,.462,'#254536');
      break;
    case 'plazaHyd':
      band(.12,.947,height-.175,height+.18,'#754530');
      logo('HOTEL THE PLAZA',.535,height,1.809,.223,'#ffdf8e');
      band(.015,.986,.386,.654,'#7f4731');
      logo('TOURISM PLAZA',.5,.523,1.644,.153,'#fff7de');
      break;
    case 'asvins':
      band(.006,.995,.351,height,stone,.04);
      f.panel(.744,.911,y+.401,top-.041,'#325477','glass',.051);
      for(let j=1;j<4;j++)band(.744,.911,.385+j*.337,.412+j*.337,stone,.061);
      logo('ASVINS',.381,.906,.762,.806,'#ad232f');
      break;
  }
  yield;
  court(art,key,f,y);
}
