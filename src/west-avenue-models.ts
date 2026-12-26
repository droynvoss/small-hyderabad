import { compoundWall, gardenTree } from './alwal-scenery';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './west-avenue-survey.json';
import { westAvenueSites, type WestAvenueVenue } from './west-avenue-places';

// Street-facing ring edge, clear paving at each end, entry fraction, floors, shell.
// The Star loading lane runs directly along the shop. The two cinema forecourts
// have neighbouring buildings along part of their width.
const street={
  arjun:[3,.35,.34,.155,2,'#f3f1ea'],
  bajaj:[1,.41,.56,.65,5,'#ddd9d2'],
  fresh:[2,2.56,2.46,.48,6,'#e4d4c4'],
  vijetha:[7,.423,.38,.67,5,'#e8ddd3'],
  tata:[3,.39,.44,.782,2,'#d2d7d8'],
  star:[1,.085,.072,.39,2,'#b7b7b2'],
  milk:[1,.48,.49,.463,2,'#eadccd'],
  shubham:[1,1.05,.88,.5,10,'#f4f1e9'],
  cycle:[0,.53,.69,.56,4,'#dfbe97'],
  supreme:[1,.36,.47,.29,1,'#d1d3cd'],
  ankura:[3,.78,.75,.37,7,'#ecece6'],
  ira:[1,1.29,1.76,.263,2,'#f4f1e9'],
  samastha:[3,.38,.36,.54,2,'#ac644c'],
  svc:[1,.34,.34,.34,2,'#e0d7c3'],
  peoples:[3,.41,.4,.62,4,'#f0e8dc'],
  blue:[0,.365,.053,.27,3,'#efe0ba'],
  klm:[0,.64,.63,.51,4,'#d6d1cb'],
} satisfies Record<WestAvenueVenue,[number,number,number,number,number,string]>;

const cream='#fffaf0',ink='#243345',gold='#e6ac49',slate='#42596a',wine='#883132',silver='#b5bfc0';

function panes(w:Wall,a:number,b:number,lo:number,hi:number,n:number,m:number,ribbon=false){
  const dx=(b-a)/n,dy=(hi-lo)/m,gap=ribbon?.022:.16;
  for(let j=0;j<m;j++){
    const y=lo+dy*j;
    for(let i=0;i<n;i++){
      const u=a+(i+gap)*dx,v=a+(i+1-gap)*dx;
      w.panel(u,v,y+dy*(ribbon?.04:.2),y+dy*(ribbon?.98:.84),
        ribbon?['#426676','#417388','#527785','#396478'][(3*i+j)%4]:'#445b67','glass',.018);
      if(!ribbon&&v-u>.1)w.panel((u+v)/2-.003,(u+v)/2+.003,y+dy*.2,y+dy*.84,silver,'metal',.023);
    }
    w.ledge(a,b,y,y+(ribbon?.019:.032),ribbon?.028:.041,ribbon?ink:silver);
  }
}

function arrival(w:Wall,key:WestAvenueVenue,y:number){
  const [edge,l,r,entry,,shell]=street[key],{art,length}=w;
  const p=(t:number,d:number):Ring[number]=>{const [x,,z]=w.point(t,0,d);return [x,z]};
  const depth=(t:number)=>l+(r-l)*t;
  const wide=key==='tata',half=Math.min(.17,(wide?.34:.175)/length);
  const stone=key==='ira'||key==='samastha'||key==='cycle'?'#c9977a':'#c2bbae';
  const ramp=(a:number,b:number,da:number,db:number,start=0)=>{
    art.grade([p(a,start),p(b,start),p(b,db),p(a,da)],.066,stone);
  };
  ramp(.008,.992,l,r);
  if(key==='arjun')ramp(.008,.254,2.08,2.032,.34);
  if(key==='svc')ramp(.008,.511,1.554,1.686,.34);
  if(wide)ramp(.624,.992,1.72,1.74,.44);
  const d=key==='arjun'?2.055:key==='svc'?1.642:wide?1.72:depth(entry);
  art.path([p(entry,.003),p(entry,d-.012)],half*length*2.15,.072,wide?'#949499':'#e2d3bd');
  if(!wide&&d>.23){
    for(let j=0;j<3;j++){
      const dist=.039+j*.052;
      art.path([p(entry-half,dist),p(entry+half,dist)],.052,.1-j*.009,'#bcb7ae');
      art.path([p(entry-half,dist+.021),p(entry+half,dist+.021)],.01,.102-j*.009,cream);
    }
  }
  const doorHeight=wide?.427:.29;
  w.panel(entry-half,entry+half,y,y+doorHeight,wide?'#17222d':'#253d46','glass',.076);
  for(const t of [entry-half,entry,entry+half]){
    if(wide&&t===entry)continue;
    w.ledge(t-.01/length,t+.01/length,y,y+doorHeight,.084,silver);
  }
  if(!wide)for(const dir of [-1,1]){
    const t=entry+dir*.021/length;
    w.ledge(t-.005/length,t+.005/length,y+.09,y+.205,.093,cream);
  }
  art.glow(...p(entry,Math.min(d*.5,.16)),y+.268,1.1,1.56);
  for(const side of [0,1]){
    const t=side?.983:.017,v=t+(side?-1:1)*.093/length;
    const dist=depth(t),pot=dist<.18?.037:.066;
    if(dist>.25)compoundWall(art,[p(t,.025),p(t,dist-.03)],dist>.55?.15:.103,shell);
    if(dist<.15||key==='arjun'&&!side)continue;
    const [x,z]=p(v,dist*.68),base=art.floor(x,z)+.067;
    art.cylinder(x,z,pot,.079,base,key==='ira'?cream:'#9e6748',8,pot*1.08);
    art.rock(x,z,pot*1.18,.124,base+.077,'#63844d',side+3,'canopy');
    if(dist>.54||key==='cycle')gardenTree(art,x,z,Math.min(.78,dist*1.2),edge+side+3,key==='fresh'?'shade':'palm');
  }
  function park(start:number,dist:number,count:number,cars=false){
    const len=cars?.392:.177,step=(cars?.281:.127)/length;
    for(let i=0;i<=count;i++){
      const t=start+i*step;
      art.path([p(t,dist),p(t,dist+len+.024)],.011,.077,cream);
      if(i<count&&i!==3)art.parkVehicle(cars?'car':'scooter',...p(t+step*.5,dist+len*.55),
        Math.atan2(w.nz,w.nx),len,.074,['#575e6e','#ece4d6','#b33f34','#77a4b2'][i%4]);
    }
  }
  switch(key){
    case 'arjun':
      for(let j=0;j<10;j++)art.cylinder(...p(.519+.042*j,.301),.008,.241,y,silver,5);
      for(const z of [.024,.231])art.beam(w.point(.512,y+z,.301),w.point(.911,y+z,.301),.016,ink);
      break;
    case 'svc': park(.052,.68,5);park(.72,.105,5);break;
    case 'bajaj':park(.12,.152,4);break;
    case 'fresh':
      park(.08,1.58,3,true);park(.65,1.58,2,true);park(.13,.42,5);
      for(const t of [.07,.91])gardenTree(art,...p(t,.81),.82,12,'palm');
      for(const [a,b] of [[.03,.26],[.74,.97]])compoundWall(art,[p(a,2.33),p(b,2.33)],.135,shell);
      break;
    case 'vijetha':park(.195,.136,8);gardenTree(art,...p(.926,.252),.797,12);break;
    case 'tata':
      for(const u of [.643,.921])art.path([p(u,.12),p(u,1.68)],.024,.082,gold);
      art.parkVehicle('car',...p(.782,1.18),Math.atan2(w.nz,w.nx),.419,.075,'#d8e0e2');
      break;
    case 'milk':park(.61,.145,3);break;
    case 'shubham':park(.113,.319,2,true);park(.688,.254,2,true);break;
    case 'cycle':park(.103,.226,5);break;
    case 'supreme':park(.733,.133,7);break;
    case 'ankura':
      for(let j=0;j<7;j++){
        const t=.645+j*.047;
        art.cylinder(...p(t,.643),.008,.236,y,silver,5);
        art.rock(...p(t,.544),.062,.126,y+.028,'#537346',j,'canopy');
      }
      art.beam(w.point(.645,y+.231,.643),w.point(.927,y+.231,.643),.016,silver);
      break;
    case 'ira':
      park(.554,.64,3,true);
      for(const t of [.06,.444,.698,.852]){
        const [x,z]=p(t,.224);
        art.box(x,z,.154,.154,.109,art.floor(x,z)+.067,silver,Math.atan2(w.nx,w.nz));
        gardenTree(art,x,z,.704,Math.round(t*100),'palm');
      }
      for(const [a,b] of [[.021,.112],[.735,.979]])compoundWall(art,[p(a,depth(a)-.08),p(b,depth(b)-.08)],.124,shell);
      break;
    case 'samastha':park(.139,.097,2);break;
    case 'peoples':
      for(const t of [.09,.198,.31])art.rock(...p(t,.24),.092,.159,y,'#63834d',1,'canopy');
      break;
    case 'star':
      // Two planters by the recessed end of the long service lane.
      for(const t of [.016,.048])gardenTree(art,...p(t,.245),.412,Math.round(t*100),'palm');
      break;
  }
}

function* build(art:SiteArt,key:WestAvenueVenue,h:number){
  const ring=survey[key] as Ring,f=frame(ring),faces=walls(art,ring);
  const [edge,,,,floors,shell]=street[key],w=faces[edge],width=w.length;
  const y=art.floor(f.x,f.z)+.072,top=y+h,base=Math.min(y,...ring.map(([x,z])=>art.floor(x,z)))-.091;
  const shed=key==='supreme'||key==='tata'||key==='star',cinema=key==='arjun'||key==='svc';
  art.prism(ring,base,top-base,shell,shed?'#a7b4bf':'#b3afa4');
  roofEdge(art,ring,top+.019,shell,.053);
  if(shed){
    const count=Math.ceil(f.w/.184);
    for(let j=1;j<count;j++){
      const a=f.at(f.w*(j/count-.5),-f.d*.37),b=f.at(f.w*(j/count-.5),f.d*.37);
      art.beam([a[0],top+.012,a[1]],[b[0],top+.012,b[1]],.022,'#c3ced1');
    }
  }else{
    equipment(art,f,0,0,Math.min(.48,f.w*.215),.217,top+.008,.12);
    if(f.w>2.3)art.cylinder(...f.at(-f.w*.275,0),.118,.169,top+.011,'#536069',12);
  }
  yield;
  for(const face of faces)if(face!==w&&face.length>.28){
    if(shed||cinema){
      const n=Math.ceil(face.length/.502);
      for(let i=1;i<n;i++)face.ledge(i/n-.004,i/n+.004,y+.062,top-.06,.034,silver);
      face.ledge(0,1,top-.158,top-.094,.04,cinema?wine:slate);
      if(shed)face.panel(.055,.945,top-.286,top-.191,'#627887','glass',.017);
    }else panes(face,.022,.978,y,top-.057,Math.max(1,Math.round(face.length/.455)),floors);
  }
  yield;
  const band=(a:number,b:number,l:number,r:number,c:string,d=.064)=>w.ledge(a,b,y+l,y+r,d,c);
  const mark=(s:string,t:number,level:number,size:number,height:number,c=cream,d=.105)=>
    facadeMark(w,s,t,y+level,size,height,d,c);
  const glass=(a:number,b:number,l:number,r:number,n:number,m=1)=>panes(w,a,b,y+l,y+r,n,m,true);
  const rooms=(a:number,b:number,l:number,r:number,n:number,m:number)=>panes(w,a,b,y+l,y+r,n,m);
  const cover=(a:number,b:number,z:number,depth:number,c:string)=>{
    band(a,b,z,z+.049,c,depth);
    if(depth>.265)for(const t of [a+.015,b-.015]){
      const [x,,v]=w.point(t,0,depth-.036);
      art.cylinder(x,v,.021,z,y,silver,8);
    }
  };
  const frameBay=(a:number,b:number,l:number,r:number,c:string)=>{
    for(const t of [a,b])band(t-.022/width,t+.022/width,l,r,c,.081);
    for(const z of [l,r])band(a,b,z-.021,z+.021,c,.081);
  };
  const louvres=(a:number,b:number,l:number,r:number,n:number,c:string)=>{
    for(let i=0;i<n;i++)band(a+i*(b-a)/n,a+(i+.39)*(b-a)/n,l,r,c,.056);
  };
  glass(.025,.975,.008,.315,Math.ceil(width/.31));
  switch(key){
    case 'arjun':
      band(.012,.988,.31,.469,'#52575b',.216);
      mark('ARJUN 70MM',.5,.396,1.53,.127,cream,.234);
      band(.151,.849,.467,1.284,'#343b40');
      for(let i=0;i<12;i++){
        const a=.173+i*.0545;
        w.panel(a,a+.051,y+.536,y+1.208,i%3?'#437064':'#699786','glass',.077);
      }
      for(const t of [.086,.914]){
        w.panel(t-.062,t+.062,y+.505,y+1.199,t<.5?wine:ink,'solid',.073);
        frameBay(t-.062,t+.062,.505,1.199,cream);
        for(let j=0;j<3;j++)w.panel(t-.045,t+.045-j*.012,y+.55+j*.035,y+.565+j*.035,cream,'solid',.09);
      }
      art.surface([[.5,1.289],[.533,1.36],[.5,1.431],[.467,1.36]].map(([u,v])=>w.point(u,y+v,.045)),'#35bed1','glass');
      break;
    case 'bajaj':
      glass(.027,.982,.34,1.14,7,2);
      rooms(.03,.97,1.14,h-.07,4,2);
      band(.002,.998,.311,.564,'#13447d',.094);
      band(.002,.998,.304,.338,'#db2c2d',.101);
      mark('BAJAJ ELECTRONICS',.5,.449,1.56,.195);
      band(.025,.972,.99,1.15,'#eeeeee');
      mark('PANCHSHEEL COMPLEX',.5,1.066,1.26,.094,ink);
      for(const t of [.028,.963])band(t-.019,t+.019,.565,.99,'#d73734');
      break;
    case 'fresh':
      rooms(.025,.974,.57,h-.066,6,4);
      glass(.366,.636,.561,h-.065,4,4);
      frameBay(.366,.636,.56,h-.066,'#c1a07d');
      for(const level of [.94,1.316,1.688])for(const [a,b] of [[.03,.334],[.658,.968]])band(a,b,level,level+.038,cream,.089);
      band(0,1,.31,.57,'#a61e32',.107);
      mark('RELIANCE FRESH',.48,.454,1.395,.194,cream,.12);
      cover(.326,.643,.295,.321,'#679945');
      break;
    case 'vijetha':
      rooms(.026,.971,.59,h-.052,8,3);
      for(const t of [.16,.503,.841])glass(t-.074,t+.074,.59,h-.046,3,3);
      band(.004,.996,.307,.592,'#347b48',.11);
      band(.003,.997,.3,.329,'#519242',.14);
      mark('VIJETHA SUPERMARKETS',.109,.455,.321,.252,cream,.134);
      mark('VIJETHA',.338,.454,1.28,.175,cream,.134);
      mark('విజేత',.772,.454,.84,.182,cream,.134);
      band(.02,.978,.611,.858,'#272930');
      mark('WORKOUT',.227,.731,1.161,.137);
      mark('GYM',.801,.729,.518,.154);
      cover(.582,.755,.275,.242,cream);
      break;
    case 'tata':
      for(let i=0;i<36;i++)faces[0].ledge(i/36,(i+.93)/36,y+.012,top-.058,i%2?.029:.049,'#316196');
      for(const t of [.195,.459]){
        band(t-.116,t+.116,.018,.456,'#9babb7');
        for(let i=1;i<9;i++)band(t-.112,t+.112,i*.049,i*.049+.008,slate,.072);
      }
      band(.01,.99,.446,.735,'#f5f6f6');
      band(.01,.99,.733,.859,'#205294');
      mark('TATA',.128,.584,.317,.203,ink);
      mark('VENKATARAMANA MOTORS',.593,.606,1.47,.105,ink);
      mark('SERVICE',.75,.792,.579,.093);
      cover(.571,.938,.435,.31,'#27558a');
      break;
    case 'star':
      glass(.015,.984,.318,.82,28,2);
      band(.004,.996,.827,1.267,'#383a3e');
      louvres(.015,.29,.842,1.256,28,'#73737a');
      louvres(.689,.985,.842,1.256,30,'#73737a');
      band(.321,.641,.791,1.364,cream,.09);
      mark('STAR HYPER',.48,1.085,2.11,.515);
      band(.01,.99,.311,.386,'#ec752f',.125);
      for(const t of [.118,.302,.493,.701,.882])band(t,t+.008,.02,.816,silver);
      break;
    case 'milk':
      rooms(.019,.982,.54,h,4,1);
      band(.007,.636,.302,.57,cream,.091);
      mark('SRI ANAND MADHAVI',.324,.49,.931,.083,'#134987');
      mark('MILK MERCHANTS',.324,.378,.795,.075,wine);
      band(.028,.317,.006,.29,'#a6bcd3');
      for(let j=1;j<12;j++)band(.03,.314,j*.023,j*.023+.004,'#718793',.072);
      mark('THIRUMALA',.158,.158,.341,.254);
      band(.644,.995,.304,.569,'#186c7f');
      mark('SRI SAI',.815,.483,.417,.097);
      mark('CLINIC',.815,.374,.399,.077);
      break;
    case 'shubham':
      rooms(.013,.986,.723,h-.074,5,8);
      glass(.046,.949,.316,.717,9);
      cover(.328,.672,.454,.563,'#3a3028');
      band(.009,.319,.302,.487,ink);
      mark('CROMA',.164,.395,.643,.143);
      band(.676,.991,.302,.487,cream);
      mark('STYLE UNION',.833,.395,.653,.145,ink);
      for(const t of [.184,.404,.596,.816])band(t-.014,t+.014,.839,h-.027,cream,.107);
      band(.169,.837,.491,.823,'#773522');
      mark('SHUBHAM CELEBRATIONS',.5,.664,.865,.297);
      band(.053,.947,h-.02,h+.214,cream);
      mark('HOTEL SHUBHAM CELEBRATIONS',.5,h+.093,2.055,.147,'#bc2e31');
      break;
    case 'cycle':
      rooms(.024,.976,.581,h-.05,6,3);
      for(let i=0;i<6;i++)frameBay(.049+.157*i,.155+.157*i,.659,h-.119,'#ad5943');
      band(.013,.703,.309,.567,'#5d983f',.112);
      mark('CYCLE WORLD',.143,.438,.389,.249,cream,.13);
      mark('CYCLE WORLD MIYAPUR',.445,.433,1.411,.117,cream,.13);
      band(.714,.994,.31,.541,cream,.089);
      mark('MANAPPURAM',.853,.423,.789,.193);
      cover(.411,.708,.288,.298,ink);
      for(let i=0;i<5;i++){
        const x=.065+i*.069;
        for(const t of [x,x+.035])for(let j=0;j<8;j++){
          const at=(n:number)=>w.point(t+.008*Math.cos(n*Math.PI/4),y+.114+.031*Math.sin(n*Math.PI/4),.084);
          art.beam(at(j),at(j+1),.007,ink);
        }
        art.beam(w.point(x,y+.116,.084),w.point(x+.033,y+.18,.084),.012,gold);
      }
      break;
    case 'supreme':
      band(.015,.978,.336,1.168,'#343941');
      for(const a of [.02,.519,.774])louvres(a,a+.194,.348,1.146,18,'#555d64');
      band(.218,.496,.36,1.162,cream,.075);
      mark('SUPREME SPORTS STUDIO',.359,.766,1.784,.694,ink);
      for(const t of [.017,.209,.498,.744,.969])band(t,t+.012,.012,1.193,'#c52f37',.097);
      cover(.195,.395,.301,.207,'#d3383d');
      break;
    case 'ankura':
      glass(.045,.959,.311,.654,5);
      rooms(.041,.972,.663,h-.069,3,6);
      for(const t of [.028,.337,.676,.965])band(t-.019,t+.019,.679,h,cream);
      band(.012,.627,.455,.799,cream,.101);
      mark('ANKURA HOSPITAL',.318,.63,.656,.305,ink,.12);
      band(.652,.991,.455,.579,'#762b85');
      mark('EMERGENCY',.824,.511,.334,.059);
      cover(.048,.616,.316,.302,'#76358a');
      band(.66,.99,.014,.294,'#292c30');
      louvres(.666,.992,.023,.291,12,'#111517');
      break;
    case 'ira':
      glass(.035,.965,.31,h-.033,7,2);
      band(.012,.983,.528,h-.06,'#212329',.038);
      mark('IRA',.627,.853,.67,.24);
      mark('KITCHEN & BAR',.627,.633,1.071,.107);
      for(const t of [.073,.454])band(t-.043,t+.043,.004,.372,'#ac583b',.148);
      for(let i=0;i<18;i++){
        const at=(n:number)=>w.point(.2635+.191*Math.cos(n*Math.PI/18),y+.367+.432*Math.sin(n*Math.PI/18),.104);
        art.beam(at(i),at(i+1),.141,'#b35a3a');
      }
      for(const t of [.016,.484,.974])band(t-.013,t+.013,.015,h,cream,.092);
      cover(.522,.983,.422,.261,cream);
      break;
    case 'samastha':
      band(.018,.98,.314,.794,'#9a543f');
      for(let i=0;i<9;i++){
        const z=.324+i*.05;
        w.panel(.02,.98,y+z,y+z+.006,'#c38b6d','solid',.069);
        for(let j=0;j<9;j++){
          const t=.05+.103*j+.049*(i%2);
          w.panel(t,t+.004,y+z,y+z+.049,'#c38b6d','solid',.07);
        }
      }
      band(.079,.931,.363,.626,'#3b3027',.097);
      mark('SAMASTHA',.506,.531,.895,.112,cream,.111);
      mark('KITCHEN',.506,.416,.492,.067,gold,.111);
      cover(.036,.964,.297,.161,'#6e3e2e');
      gardenTree(art,w.point(.913,0,.23)[0],w.point(.913,0,.23)[2],.893,83);
      break;
    case 'svc':
      band(.039,.961,.345,1.198,'#9f4935');
      for(const a of [.058,.653]){
        louvres(a,a+.288,.376,1.17,20,'#cf6744');
        frameBay(a,a+.285,.371,1.165,cream);
      }
      glass(.352,.643,.389,1.151,6,2);
      band(.019,.98,1.14,1.413,'#422934');
      mark('SANGEETHA',.5,1.275,2.016,.214);
      cover(.126,.583,.294,.304,cream);
      mark('సంగీత',.784,.239,.519,.147);
      break;
    case 'peoples':
      rooms(.025,.984,.563,h-.014,3,3);
      for(let i=0;i<3;i++)frameBay(.043+i*.317,.311+i*.317,.617,h-.065,'#93999d');
      band(.012,.985,.299,.566,'#33353a');
      mark('PEOPLE’S HOSPITAL',.489,.476,1.231,.132);
      band(.043,.561,.325,.402,'#ae343b',.078);
      mark('MULTI SPECIALITY',.301,.363,.659,.063);
      band(.63,.98,.348,.404,'#2083b7',.076);
      band(.349,.905,h-.018,h+.149,cream);
      mark('PEOPLES HOSPITAL',.627,h+.068,.754,.141);
      break;
    case 'blue':
      rooms(.031,.967,.673,h-.035,3,2);
      band(.018,.98,.287,.441,'#84462e',.148);
      for(let i=0;i<17;i++)band(.023+i*.056,.031+i*.056,.288,.441,'#b46e4a',.162);
      for(const t of [.025,.51])art.beam(w.point(t,y+.372,.179),w.point(.27,y+.619,.179),.052,'#2e5689');
      band(.511,.993,.414,.636,cream,.112);
      mark('BLUE SKY',.751,.566,.489,.096,'#163e6e',.128);
      mark('BAR & RESTAURANT',.751,.46,.519,.049,'#163e6e',.128);
      break;
    case 'klm':
      glass(.048,.957,.345,h-.067,5,3);
      for(const t of [.024,.966])band(t-.019,t+.019,.039,h,'#e28639',.093);
      band(.041,.964,.592,h-.037,'#93295a');
      louvres(.049,.943,.642,1.271,15,'#b6426c');
      band(.045,.954,.834,1.381,cream,.084);
      mark('KLM FASHION MALL',.497,1.107,.806,.489);
      cover(.076,.926,.312,.213,'#b22963');
      break;
  }
  yield;
  arrival(w,key,y);
}

export const westAvenueBuilders=Object.fromEntries(westAvenueSites.map(site=>{
  const key=site.key.slice('jubilee-venue:wa-'.length) as WestAvenueVenue;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
}));
