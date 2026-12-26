import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { eastAvenue, type EastAvenueKey } from './east-avenue-places';
import outlines from './east-avenue-footprints.json';

const ivory='#fcf9ef',iron='#35404a',blue='#244b72',glass='#375567',silver='#b8c1bd',red='#c72a33',sand='#ead6b1';
// Front edge, open apron measured towards the road, storeys and wall finish.
const fronts={
  college:[0,.37,4,'#f4e3cb'], gandhi:[1,.81,3,ivory], saree:[0,1.65,4,sand],
  wooden:[0,1.53,4,ivory],pc:[2,.315,3,'#e8d7c2'],ramraj:[2,.76,4,'#e4ddc9'],
  bhavani:[2,1.19,3,'#dad2bc'],vpo:[1,.211,3,ivory],pai:[0,1.31,4,'#ea5726'],
  hmh:[2,.703,6,ivory],renova:[2,.263,5,'#e4e4df'],apex:[0,.283,4,'#e3d4bd'],
  kahani:[0,.62,1,'#efceaf'],shadan:[2,1.94,4,'#faf5e5'],spring:[2,.132,3,'#f4dec4'],
  tiffins:[2,.181,2,'#f6e4c7'],nagole:[0,.71,2,'#efe5ca'],
} as const;

function streetFace(k:EastAvenueKey,f:Wall,y:number,h:number){
  const bar=(a:number,b:number,l:number,t:number,c:string,d=.05)=>f.ledge(a,b,y+l,y+t,d,c);
  const mark=(s:string,t:number,v:number,w:number,r:number,c=ivory)=>facadeMark(f,s,t,y+v,w*f.length,r,.086,c);
  const panes=(a:number,b:number,l:number,t:number,n:number,m=1,c=glass)=>{
    const dx=(b-a)/n,dy=(t-l)/m;
    bar(a,b,l,t,silver,.022);
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const start=a+i*dx,v=l+j*dy;
      f.panel(start+.004,start+dx-.004,y+v+.01,y+v+dy-.01,(i+j)%4?c:'#628396','glass',.027);
      f.panel(start+.004,start+dx-.004,y+v+dy*.82,y+v+dy-.01,'#8ca8af','glass',.03);
    }
  };
  const windows=(n:number,m:number,l=.65,t=h-.04)=>{
    const r=(t-l)/m;
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=(i+.14)/n,b=(i+.86)/n,v=l+r*j;
      panes(a,b,v+.023,v+r*.77,2);
      bar(a-.009,b+.009,v,v+.021,ivory,.061);
    }
  };
  const entrance=(a:number,b:number,n:number,base=.077)=>{
    panes(a,b,base,.409,n);
    bar(a,b,.406,.431,iron,.078);
    f.panel(a,b,y+.38,y+.393,'#ffd69b','lamp',.04);
    for(const s of [-1,1]){
      const u=(a+b)*.5+s*.018;
      bar(u-.005,u+.005,.182,.27,silver,.046);
    }
  };
  if(k==='shadan'){
    for(let j=0;j<4;j++)for(let i=0;i<15;i++){
      const t=(i+.5)/15,v=y+.066+j*.448;
      const [x,,z]=f.point(t,v,.024);
      f.art.arch(x,z,v,.321,.336,Math.atan2(f.nx,f.nz),glass,false,'glass');
      bar(t-.032,t+.032,v-y+.342,v-y+.383,ivory,.09);
      bar(t-.033,t-.026,v-y,v-y+.363,'#e6d6bd',.064);
    }
    bar(.37,.63,.054,.524,iron);
    entrance(.39,.61,8);
    bar(.354,.646,.45,.53,ivory,.59);
    bar(.354,.646,h-.166,h+.038,ivory,.064);
    mark('SHADAN HOSPITAL',.5,h-.066,.269,.141,'#28577a');
    return;
  }
  if(k==='kahani'){
    bar(.01,.99,.045,h,ivory,.015);
    for(const a of [.058,.659]){
      panes(a,a+.286,.092,.397,4,1,'#654937');
      for(let i=0;i<6;i++)bar(a+i*.054,a+.01+i*.054,.088,.401,'#a97346');
    }
    entrance(.393,.607,2);
    mark('KAHANI',.5,.559,.472,.214,red);
    return;
  }
  const twin=k==='wooden'||k==='saree'||k==='ramraj'||k==='pai';
  if(twin){
    bar(.021,.979,.039,.19,iron);
    entrance(.031,.969,6,.162);
  }else entrance(.045,.955,6);
  switch(k){
    case 'wooden':
      panes(.045,.955,.635,h-.041,7,4);
      for(const a of [.012,.946])bar(a,a+.042,.42,h,ivory,.066);
      bar(.05,.58,.428,.629,ivory);
      mark('SBI',.314,.53,.423,.162,blue);
      bar(.58,.955,.428,.629,'#c45475');
      mark('Lickies',.766,.529,.339,.092);
      bar(.04,.96,.945,1.234,'#2d3238',.071);
      mark('WOODEN STREET',.5,1.09,.824,.123);
      bar(.02,.98,h-.167,h,ivory,.07);
      mark('YALA SPACE',.5,h-.083,.624,.104,iron);
      break;
    case 'saree':
      bar(.015,.985,.444,h,'#e9cd91');
      for(let j=0;j<19;j++)bar(.022+j*.051,.027+j*.051,.815,h-.074,'#ae8251',.056);
      bar(.019,.981,.489,.783,'#f4e0b6',.062);
      mark('SRI SWARNA KANCHI',.5,.638,.904,.117,'#8f302e');
      // Gilded elephant profile on the fluted central panel.
      f.art.surface([[.27,.96],[.26,1.26],[.32,1.36],[.56,1.39],[.67,1.34],[.731,1.25],
        [.733,1.05],[.793,1.087],[.747,.992],[.692,1.02],[.654,1.139],[.582,1.116],
        [.578,.958],[.507,.958],[.486,1.104],[.364,1.104],[.35,.96]].map(([t,v])=>f.point(t,y+v,.068)),'#96562e','gold');
      bar(.597,.625,1.234,1.262,ivory,.079);
      break;
    case 'pc':
      panes(.017,.983,.705,h-.134,8,2);
      bar(.008,.992,.431,.704,'#782637',.071);
      mark('SRI VENKATRAMANA JEWELLERS',.5,.566,.941,.09,'#fbe8bc');
      bar(.008,.992,h-.137,h,iron);
      mark('BHAVI LIGHT HOUSE',.5,h-.065,.721,.084);
      break;
    case 'ramraj':
      panes(.023,.977,.643,h-.061,5,3);
      bar(.001,.451,.421,.635,'#221e29');
      mark('CaratLane',.223,.508,.402,.064);
      f.art.surface([[.19,.58],[.23,.614],[.27,.58],[.23,.55]].map(([t,v])=>f.point(t,y+v,.067)),'#e392b7');
      for(const v of [.425,1.12]){
        bar(.451,.997,v,v+.264,'#0c593c');
        bar(.451,.997,v,v+.032,'#f7c826',.065);
        mark('RAMRAJ',.721,v+.145,.507,.178);
      }
      break;
    case 'pai':
      panes(.024,.976,.683,1.16,7,2);
      bar(.012,.988,.422,.686,'#ef5421');
      mark('Electronics • Appliances • Mobiles',.5,.536,.91,.07);
      for(const [t,v,w] of [[.5,1.559,.41],[.145,1.318,.218],[.855,1.318,.218]]){
        mark('PAI INTERNATIONAL',t,v,w,w*f.length*.9);
      }
      for(let i=0;i<5;i++){
        const a=.054+i*.184;
        bar(a,a+.145,.707,.938,ivory,.056);
        bar(a+.019,a+.124,.768,.919,[blue,red,iron][i%3],.061);
      }
      bar(.11,.89,h+.03,h+.253,'#e84b1b');
      for(const a of [.15,.8])bar(a,a+.026,h-.03,h+.045,iron);
      mark('PAI INTERNATIONAL',.5,h+.139,.582,.191);
      break;
    case 'bhavani':
      panes(.033,.967,.704,h-.065,9,2);
      bar(.004,.996,.432,.704,'#fac936');
      mark('SRI BHAVANI RESTAURANT',.5,.565,.882,.128,'#97252a');
      bar(.044,.474,.268,.409,iron,.063);
      mark('SR HELMETS',.258,.34,.371,.072);
      for(let i=0;i<5;i++)bar(.063+i*.078,.117+i*.078,.139,.22,i%2?red:ivory);
      break;
    case 'vpo':
      windows(3,2,.651);
      for(const t of [.014,.913])bar(t,t+.067,.055,h,red,.064);
      bar(.079,.916,.428,.644,red);
      mark('POST EMBLEM',.204,.539,.217,.154);
      mark('INDIA POST',.616,.554,.518,.092);
      mark('VANASTHALIPURAM',.616,.475,.51,.054);
      break;
    case 'college':
      windows(4,3,.437,h-.265);
      for(let i=0;i<3;i++)bar(.012,.988,.437+i*.317,.469+i*.317,'#d6978d');
      for(let i=0;i<33;i++)bar(.021+i*.029,.026+i*.029,.466,h-.285,'#554d47',.04);
      bar(.008,.992,h-.263,h,ivory,.058);
      mark('NARAYANA JUNIOR COLLEGE',.5,h-.131,.912,.217,blue);
      break;
    case 'hmh':
      for(let j=0;j<5;j++){
        const low=.71+j*.379;
        panes(.047,.953,low,low+.263,15,2);
        bar(.019,.981,low+.259,low+.334,ivory,.092);
      }
      bar(.007,.993,.434,.691,ivory);
      mark('HYDERABAD',.361,.613,.609,.127,'#14636e');
      mark('MULTISPECIALITY HOSPITAL',.361,.492,.611,.075,red);
      mark('CT CENTRE',.835,.546,.228,.076,blue);
      bar(.79,.836,.103,.314,'#46ac59');
      bar(.768,.858,.17,.246,'#46ac59');
      break;
    case 'renova':
      panes(.024,.976,.636,h-.36,8,4);
      for(let i=0;i<16;i++)bar(.038+i*.061,.056+i*.061,.611,h-.33,silver,.084);
      bar(.009,.991,h-.355,h,ivory,.063);
      mark('RENOVA HOSPITALS',.5,h-.181,.91,.314,blue);
      bar(.007,.993,.43,.611,iron);
      mark('EMERGENCY',.5,.523,.491,.102,'#ff493c');
      break;
    case 'apex':
      panes(.037,.963,.719,h-.073,8,3);
      for(const a of [.045,.85])bar(a,a+.105,.707,h,'#dfcba7',.067);
      bar(.002,.998,.427,.774,ivory,.069);
      mark('APEX HOSPITALS',.5,.604,.881,.299,blue);
      break;
    case 'gandhi':
      windows(4,2);
      bar(.002,.998,.427,.654,red);
      mark('POST EMBLEM',.143,.545,.205,.158);
      mark('INDIA POST',.612,.568,.55,.105);
      mark('GANDHI NAGAR',.612,.475,.396,.06);
      for(const a of [.006,.941])bar(a,a+.051,.046,h,red,.07);
      bar(.005,.995,h-.061,h+.012,red);
      break;
    case 'spring':
      windows(4,2,.443,h-.235);
      bar(.007,.993,h-.248,h,'#ebebea');
      mark('LIFESPRING HOSPITAL',.5,h-.123,.905,.136,'#1b6bb5');
      break;
    case 'tiffins':
      panes(.046,.954,.74,h-.05,6);
      bar(.009,.991,.432,.719,'#f7cd63');
      mark('SRI RAGHAVENDRA',.5,.623,.887,.12,'#9a2724');
      mark('TIFFINS',.5,.501,.366,.088,'#225937');
      for(let j=0;j<23;j++)bar(.019+j*.042,.061+j*.042,.407,.447,j%2?ivory:'#e8ad8a',.106);
      break;
    case 'nagole':
      panes(.088,.905,.566,.932,6);
      bar(.006,.994,.935,h,'#15366c');
      mark('STATE BANK OF INDIA',.5,1.039,.899,.099);
      bar(.022,.274,.722,.891,blue);
      mark('SBI ATM',.148,.805,.223,.064);
      bar(.027,.974,.432,.573,'#92402c');
      mark('SICILIANA',.35,.501,.541,.082);
      break;
  }
}

function apron(art:SiteArt,k:EastAvenueKey,q:Yard,w:number,d:number,y:number){
  const side=w*.457;
  const plant=(x:number,z:number,h:number)=>{
    q.box(x,z,.094,.094,.088,y+.04,'#a86445');
    q.box(x,z,.103,.103,.016,y+.119,sand);
    art.tree(...q.at(x,z),h,h>.5?'#396549':'#72904c');
  };
  const bike=(x:number,z:number)=>art.parkVehicle('scooter',...q.at(x,z),q.turn+1.32,.171,.061);
  if(k==='shadan'){
    // Preserve the small detached booth at the west end of the forecourt.
    art.grade(q.rectangle(0,(d+.662)/2,w*.955,d-.662),.05,'#c8bdac');
    art.grade(q.rectangle(.637,.331,w*.955-1.274,.662),.05,'#c8bdac');
  }else art.grade(q.rectangle(0,d/2,w*.955,d),.05,'#c8bdac');
  art.glow(...q.at(0,.09),y+.365,.528,1.4);
  for(const s of [-1,1]){
    q.box(s*side,d/2,.029,d,.068,y+.041,'#b6ad9c');
    if(d>.42){
      q.box(s*side,d/2,.023,d,.014,y+.189,iron);
      for(let j=0;j<=4;j++)q.box(s*side,.021+(d-.042)*j/4,.018,.019,.096,y+.102,iron);
    }
  }
  if(k==='shadan'){
    for(const s of [-1,1]){
      q.box(s*.91,.524,.072,.075,.421,y+.04,ivory);
      for(let j=0;j<4;j++){
        const u=s*(1.37+j*.476);
        if(s>0||j!==2){
          plant(u,.46,.783+j*.065);
          art.cylinder(...q.at(u,.46),.028,.283,y+.058,ivory,9);
        }
        q.box(u,.998,.03,.538,.008,y+.057,ivory);
        if(j%2===0)art.parkVehicle('car',...q.at(u+s*.227,.992),q.turn+Math.PI/2,.437,.065,j?silver:blue);
      }
      q.box(2.096*s,1.67,1.909,.128,.114,y+.055,'#5d8042');
    }
    return;
  }
  if(k==='pai'||k==='ramraj'||k==='wooden'||k==='saree'){
    q.box(0,.233,w*.291,.46,.016,y+.053,'#494842');
    for(const s of [-1,1]){
      for(let j=0;j<6;j++){
        q.box(s*w*.285,.067+j*.057,w*.262,.06,.117-.018*j,y+.053,ivory);
        q.box(s*w*.156,.064+j*.058,.014,.016,.108,y+.163-.018*j,iron);
      }
      art.beam(q.point(s*w*.156,.067,y+.272),q.point(s*w*.156,.361,y+.184),.012,silver);
      plant(s*side*.899,.467,.234);
      if(k==='saree')for(let j=0;j<7;j++){
        const p=q.at(s*side*.897+.038*Math.cos(j),.467+.04*Math.sin(j));
        art.cylinder(...p,.021,.033,y+.231+j*.005,red,6);
      }
      if(d>.82)for(let i=0;i<3;i++)bike(s*(.189+i*.118),d-.21);
    }
    return;
  }
  if(k==='pc'){
    for(let i=0;i<4;i++)bike(-.573+i*.154,.193);
    for(let i=0;i<4;i++)q.box(.522,.061+.058*i,.329,.058,.092-.02*i,y+.052,ivory);
    return;
  }
  if(k==='nagole'){
    // The exterior flight ascends from the east end to the first-floor bank.
    for(let i=0;i<15;i++){
      const u=w*(.397-i*.026),v=.085+i*.034;
      q.box(u,.208,w*.028,.207,.027,y+v,iron);
      q.box(u,.312,.011,.012,.118,y+v,iron);
    }
    art.beam(q.point(w*.397,.311,y+.2),q.point(w*.033,.311,y+.677),.013,silver);
    q.box(-.034,.175,.172,.27,.038,y+.547,iron);
    bike(-.367,.433);
    plant(-.53,.17,.375);
    return;
  }
  if(k==='kahani'){
    for(const s of [-1,1]){
      const u=s*.545;
      q.box(u,.581,.417,.058,.258,y+.053,'#edb392');
      plant(u,.482,.669);
      art.cylinder(...q.at(u,.238),.017,.122,y+.055,iron,8);
      art.cylinder(...q.at(u,.238),.099,.019,y+.173,'#a76f49',12);
      for(const j of [-1,1])q.box(u+.141*j,.24,.075,.068,.068,y+.054,iron);
    }
    for(let i=-6;i<=6;i++)q.box(i*.101,.117,.023,.024,.029,y+.464+.002*i*i,'#ffce86','lamp');
    return;
  }
  if(k==='vpo'||k==='gandhi'||k==='college'){
    for(const s of [-1,1]){
      const u=w*s;
      q.box(u*.337,d-.031,w*.258,.037,.074,y+.053,ivory);
      q.box(u*.337,d-.031,w*.258,.016,.018,y+.245,iron);
      for(let j=0;j<12;j++)q.box(u*(.212+j*.022),d-.031,.011,.015,.123,y+.126,iron);
      q.box(u*.204,d-.031,.063,.066,.243,y+.053,k==='college'?iron:red);
      plant(u*.354,Math.max(.115,d*.388),k==='gandhi'?.827:.266);
    }
    if(k!=='college'){
      q.box(-.218,.094,.079,.073,.156,y+.054,red);
      q.box(-.218,.134,.056,.01,.014,y+.169,iron);
    }
  }else{
    if(d>.165)plant(-side+.082,.101,k==='hmh'?.876:.269);
    if(d>.391)for(let i=0;i<3;i++)bike(.25+i*.137,d-.133);
    if(k==='hmh'||k==='bhavani')art.parkVehicle('car',...q.at(-.653,d-.189),q.turn,.382,.065,silver);
  }
  for(let j=0;j<3;j++)q.box(0,.041+j*.029,.307,.032,.047-j*.011,y+.043,ivory);
}

function* avenueBuilding(art:SiteArt,k:EastAvenueKey){
  const [edge,depth,levels,paint]=fronts[k];
  const ring=(outlines[k] as Ring).map(([x,z]):[number,number]=>[x,z]);
  // Some surveyed shop outlines include the raised sidewalk or the covered
  // arcade. Put the glazing behind it, keeping steps off the carriageway.
  const setback=k==='pc'?.582:k==='tiffins'?.362:k==='spring'||k==='renova'||k==='vpo'?.119:0;
  if(setback){
    const a=ring[edge],b=ring[(edge+1)%ring.length];
    const dx=b[0]-a[0],dz=b[1]-a[1],r=setback/Math.hypot(dx,dz);
    for(const p of [a,b]){p[0]+=dz*r;p[1]-=dx*r;}
    if(k==='tiffins'){a[0]+=.152;a[1]+=.039;}
  }
  const {center,footprintHeights:[h]}=eastAvenue[k];
  const y=art.floor(...center),base=Math.min(y,...ring.map(p=>art.floor(...p)))-.073;
  art.prism(ring,base,h+y-base,paint,'#bcb6ab');
  roofEdge(art,ring,y+h+.028,paint,.048);
  const r=frame(ring);
  equipment(art,r,r.w*.147,0,.394,.2,y+h,.118);
  const p=r.at(-r.w*.221,.031);
  art.cylinder(...p,.105,.124,y+h,iron,12);
  art.cylinder(...p,.116,.021,y+h+.124,silver,12);
  const faces=walls(art,ring);
  for(const [i,f] of faces.entries()){
    if(i===edge||f.length<.33)continue;
    const n=Math.max(1,Math.floor(f.length/.406));
    for(let j=0;j<levels;j++)for(let m=0;m<n;m++){
      const a=(m+.19)/n,b=(m+.815)/n,v=y+h*(j+.23)/levels;
      f.panel(a,b,v,v+.169,glass,'glass');
      f.panel(a,b,v+.119,v+.136,silver,'metal',.018);
      f.ledge(a-.013,b+.013,v+.168,v+.19,.036,ivory);
    }
    if(k==='vpo'&&i===0){
      for(let j=0;j<3;j++){
        const v=y+.131+j*.397;
        for(const t of [.185,.514,.839]){
          f.ledge(t-.122,t+.122,v,v+.246,.041,ivory);
          for(const s of [-1,1])art.beam(f.point(t,v+.087,.054),f.point(t+s*.111,v+.222,.054),.021,red);
        }
      }
    }
    if(k==='shadan')yield;
  }
  yield;
  const face=faces[edge];
  streetFace(k,face,y,h);
  yield;
  const [x,,z]=face.point(.5,y);
  const q=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  apron(art,k,q,face.length,depth,y);
}

export const eastAvenueBuilders=Object.fromEntries((Object.keys(eastAvenue) as EastAvenueKey[]).map(k=>[
  `ecil-area:ea-${k}`,(art:SiteArt)=>avenueBuilding(art,k),
]));
