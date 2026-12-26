import { districtGrounds } from './district-grounds';
import margins from './north-district-grounds.json';
import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { doorOn, flutedColumn, gable, yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { northDistrictSites, type NorthDistrictKey } from './north-district-places';
import survey from './north-district-survey.json';

type Key=keyof typeof survey;
const white='#f5f1e6',blue='#21466b',ink='#263641',red='#a53533',gold='#cf9e42';

// Street edge, storeys, entrance position, forecourt depth, facade and trim.
// The survey follows the tile footprints, cut back along the narrow road edges.
const fronts={
  vijaya:[2,4,.58,.27,'#e4ddd1','#405282'],
  ratna:[2,4,.49,.27,'#c1c7c7','#88969f'],
  moksh:[1,2,.5,.343,'#f1ede1','#ac865b'],
  yatri:[0,4,.19,1.18,'#e5d0ad','#893937'],
  grace:[1,2,.42,.35,'#f6f4e9','#a89274'],
  gurdwara:[1,2,.57,.375,'#fdf9e9','#d3ac65'],
  emri:[1,3,.45,.36,'#f1e9d4','#26618d'],
  speech:[5,3,.35,.86,'#efbd95','#bc6952'],
  books:[3,4,.52,.415,'#b9b8b0','#7a8586'],
  club:[0,2,.82,1.31,'#edddbf','#a53d38'],
  andrews:[2,1,.54,.243,white,'#b56646'],
  sweekaar:[0,4,.46,.375,'#eee8d5','#196044'],
  chai:[1,3,.56,.399,'#f0e7d1','#477463'],
  passport:[1,6,.41,.58,'#c3ced0','#556d7b'],
  chest:[3,2,.5,.338,'#e5cda5','#98725c'],
  brkr:[0,3,.49,.367,'#e9debf','#835348'],
  parsi:[0,1,.41,.442,white,'#ad624c'],
  siddh:[2,1,.51,4.05,'#c7b6a0','#746b62'],
  iic:[2,4,.51,.285,'#e9e4d8','#6d7883'],
  khoja:[3,2,.205,.39,white,'#b09a71'],
  vora:[13,8,.391,1.47,'#e5d1b8','#9f735a'],
  state:[0,1,.256,.647,'#ebd196','#d09556'],
  mithona:[6,4,.658,.613,'#a3a8a8','#545c64'],
  agro:[1,2,.656,.907,'#dfded5','#265285'],
  mujtaba:[0,2,.536,.324,'#604745','#452d2a'],
  nrsc:[4,3,.353,.595,'#e5dac5','#498089'],
  milestone:[3,5,.34,1.067,'#cfc7b9','#4b5459'],
  naresh:[3,5,.56,.389,'#e4d5bf','#7b6554'],
} satisfies Record<Key,[number,number,number,number,string,string]>;

// Kerbs snapped to the surrounding street tile. The hotel and convention hall
// have offset drives, while the guest house has a short alley along its wall.
const approaches:Partial<Record<Key,Ring>>={
  iic:[[-218.781,-231.788]],khoja:[[196.6,-399.47]],vora:[[-311.45,-349.846]],
  state:[[-106.818,-299.264]],mithona:[[228.719,-397.894]],agro:[[-211.221,-592.232]],
  mujtaba:[[325.076,-582.559]],nrsc:[[-213.57,-1301.689]],milestone:[[293.814,-2080.377]],
  naresh:[[-129.812,-369.993]],
  vijaya:[[-332.441,-351.791]],ratna:[[-330.63,-351.628]],moksh:[[234.552,-274.653]],
  grace:[[255.418,-642.867]],gurdwara:[[-179.834,-343.278]],emri:[[353.683,-1872.473]],
  speech:[[261.476,-713.665]],books:[[-214.984,-412.001]],andrews:[[356.917,-437.67]],
  sweekaar:[[330.645,-460.817]],chai:[[301.426,-615.311]],passport:[[351.38,-380.27]],
  chest:[[-324.106,-447.511]],brkr:[[-322.6,-483.416]],
};

function grounds(art:SiteArt,key:Key,f:Wall){
  const [,,door,depth,,trim]=fronts[key];
  const pt=(t:number,r:number):Ring[number]=>{
    const [x,,z]=f.point(t,0,r);
    return [x,z];
  };
  const bed=(l:number,r:number,a:number,b:number,color:string,offset:number)=>{
    art.grade([pt(l,a),pt(l,b),pt(r,b),pt(r,a)],offset,color);
  };
  const tree=(t:number,r:number,h:number,seed:number)=>{
    gardenTree(art,...pt(t,r),h,seed,seed%2?'palm':'shade');
    shrub(art,...pt(t,r),.102,seed+4,true);
  };
  const lot=(l:number,r:number,start:number,count:number)=>{
    bed(l,r,start-.037,start+.474,'#a9a494',.071);
    parkingSpaces(art,pt(l,start),pt(r,start),count,1,.082);
    for(let i=0;i<count;i++){
      if(i%4===2)continue;
      art.parkVehicle('car',...pt(l+(i+.5)*(r-l)/count,start+.214),Math.atan2(f.nz,f.nx),.377,.078,
        ['#815246','#eee6d7','#e8dabc','#45657f'][i%4]);
    }
  };
  const street=key==='mujtaba'||key==='naresh'||key==='iic'||key==='books'||key==='vijaya'||key==='ratna'||key==='moksh';
  const left=key==='parsi'?.146:key==='club'?.195:.033,right=key==='grace'?.84:key==='emri'?.91:.967;
  const gate=Math.min(.29/f.length,(door-left)*.76,(right-door)*.74);
  bed(left,right,0,depth,street?'#d1c4ac':'#c4b8a1',.048);
  bed(door-gate,door+gate,0,depth,'#dcd1b9',.062);
  const link=approaches[key];
  if(link)art.path([pt(door,depth-.029),...link],Math.min(.254,gate*f.length*1.62),.069,'#dcd1b9');
  if(street){
    for(const t of [left+.067,right-.067]){
      const [x,z]=pt(t,depth*.51);
      art.cylinder(x,z,.061,.092,art.floor(x,z)+.052,trim,8,.075);
      shrub(art,x,z,.072,4,true);
    }
    for(let i=0;i<3;i++)bed(door-gate*.95,door+gate*.95,.024,.146-i*.042,'#e9e2d1',.068+i*.017);
    return;
  }

  // A gap at each entry keeps the boundary out of the walking or driving lane.
  const rear=depth>.66?.16:.075;
  if(key==='parsi'){
    art.path([pt(door,.313),pt(.052,.313)],.148,.072,'#dcd1b9');
    art.path([pt(.07,.422),pt(.97,.422)],.044,.089,'#746f65');
    return;
  }
  if(depth>.48){
    for(const [a,b] of [[left,door-gate],[door+gate,right]]){
      if(key==='yatri'&&a===left)continue;
      const edge=a===left?a:b;
      const path:Ring=[pt(edge,0),pt(edge,depth-.066),pt(a===left?b:a,depth-.066)];
      compoundWall(art,path,.124,'#96988b');
    }
  }else{
    for(const [a,b] of [[left,door-gate],[door+gate,right]]){
      const h=depth-.042;
      art.path([pt(a,h),pt(b,h)],.058,.082,'#ac9c84');
      for(const t of [a,b]){
        const [x,z]=pt(t,h);
        art.cylinder(x,z,.034,.128,art.floor(x,z)+.038,trim,8);
      }
    }
  }
  if(key==='siddh'){
    bed(.061,.942,.41,depth-.145,'#518953',.065);
    bed(.059,.942,.367,.726,'#d3c6aa',.071);
    bed(.451,.569,.68,depth,'#d3c6aa',.073);
    bed(.061,.94,2.987,3.48,'#afa794',.072);
    lot(.133,.40,3.481,4);
    lot(.62,.865,3.481,4);
    for(let i=0;i<5;i++)for(const t of [.101,.903])tree(t,.86+i*.465,.83+(i%2)*.18,31+i);
    for(let i=0;i<7;i++)for(const t of [.407,.612])shrub(art,...pt(t,.933+i*.287),.123,13+i,i%2===0);
    for(const r of [1.1,2.59])for(const t of [.446,.573])poleLight(art,...pt(t,r),.52);
    art.path([pt(door,depth-.05),[149.29,-1431.57],[149.61,-1431.23],[149.68,-1430.48],[149.51,-1429.11]],.477,.076,'#a39c90');
    return;
  }
  if(key==='club'||key==='yatri'){
    const club=key==='club';
    const a=club?.247:.405,b=club?.642:.804;
    bed(a-.05,b+.036,.12,.77,'#b6b4a9',.064);
    lot(a,b,.177,club?5:4);
    bed(club?a-.05:door-gate,club?door+gate:b+.036,.628,1.043,'#9b9c90',.075);
    for(let i=0;i<3;i++)tree(a+.03+i*.13,depth-.177,.633,i+11);
    poleLight(art,...pt(b+.047,.465));
    if(club){
      art.path([pt(door,depth-.038),[194.71,-420.313]],.415,.063,'#b4ad9e');
    }else{
      art.path([pt(door,.805),[203.276,-422.41],[203.632,-422.473],[203.827,-422.793],[203.858,-425.554]],.431,.063,'#b4ad9e');
    }
  }else if(key==='milestone'){
    // The two-level basement access is recessed under the northern corner.
    bed(.174,.859,.59,.952,'#9d988b',.07);
    bed(.633,.859,.018,.61,'#797c79',.071);
    for(let j=0;j<6;j++){
      bed(.655,.836,.124+j*.066,.14+j*.066,'#dad0b8',.079);
    }
    for(const t of [.635,.863])compoundWall(art,[pt(t,.065),pt(t,.608)],.14,'#a7a697');
    tree(.121,.461,.74,16);
    tree(.919,.639,.79,39);
    poleLight(art,...pt(.515,.463),.535);
  }else if(key==='agro'){
    lot(.099,.438,.116,2);
    bed(.101,.715,.551,.726,'#adaba1',.067);
    tree(.877,.503,.781,13);
  }else if(key==='vora'){
    bed(.13,.895,.563,1.24,'#aaa393',.069);
    lot(.632,.883,.126,1);
    tree(.825,1.213,.797,25);
    shrub(art,...pt(.159,.33),.081,55,true);
  }else if(key==='state'){
    bed(.385,.873,.056,.575,'#668f4d',.067);
    for(const t of [.097,.431,.715,.899])tree(t,.342,.703+Math.abs(.5-t),13+Math.round(10*t));
    for(let i=0;i<5;i++)shrub(art,...pt(.474+i*.046,.494),.111,33+i,true);
  }else if(key==='nrsc'){
    bed(.068,.255,.051,.503,'#649255',.068);
    for(let i=0;i<4;i++)tree(.444+.135*i,.286,.738,21+i);
    // Outdoor launch vehicle display at the outreach centre.
    const [x,z]=pt(.158,.285),ground=art.floor(x,z)+.075;
    art.cylinder(x,z,.19,.077,ground,'#c3b9a6',12);
    art.cylinder(x,z,.062,.807,ground+.072,white);
    for(const y of [.187,.498,.712])art.cylinder(x,z,.066,.049,ground+y,'#343c44');
    art.cylinder(x,z,.077,.143,ground+.874,white,10,.019);
    for(const t of [.144,.172]){
      const [u,v]=pt(t,.287);
      art.cylinder(u,v,.032,.406,ground+.087,white,8);
      art.cylinder(u,v,.032,.072,ground+.493,'#c36642',8,.007);
    }
  }else if(key==='sweekaar'){
    for(const [a,b] of [[.044,door-gate-.023],[door+gate+.023,.953]]){
      bed(a,b,.144,.289,'#497243',.072);
      const count=Math.ceil((b-a)*f.length/.265);
      for(let i=0;i<count;i++){
        const [x,z]=pt(a+(i+.5)*(b-a)/count,.222);
        art.box(x,z,(b-a)*f.length/count,.112,.105,art.floor(x,z)+.063,i%2?'#376435':'#426e3c',Math.atan2(f.nx,f.nz),'canopy');
      }
    }
  }else if(key==='speech'){
    lot(.56,.882,.167,2);
    bed(.55,.897,.591,.74,'#aeab9d',.069);
    shrub(art,...pt(.147,.452),.102,87);
  }else{
    for(const [a,b] of [[left+.023,door-gate-.024],[door+gate+.024,right-.023]]){
      const count=Math.min(8,Math.floor((b-a)*f.length/.314));
      if(count===0)continue;
      bed(a,b,.068,depth-rear,'#63894e',.065);
      for(let i=0;i<count;i++){
        const t=a+(i+.5)*(b-a)/count;
        if(depth>.31&&i%3===0&&(t<.24||t>.75))tree(t,depth*.56,.68,i+29);
        else shrub(art,...pt(t,depth*.5),Math.min(.096,depth*.276),18+i,i%3===0);
      }
    }
    if(f.length>3.6)poleLight(art,...pt(door+gate+.026,depth*.68),.41);
  }
}

function* build(art:SiteArt,key:Key,height:number){
  districtGrounds(art,margins[key]);
  yield;
  const [edge,levels,door,,paint,trim]=fronts[key];
  const ring=survey[key] as Ring,q=frame(ring),faces=walls(art,ring),f=faces[edge];
  const y=art.floor(q.x,q.z)+.078,top=y+height,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.094;
  const [ox,,oz]=f.point(0,y),w=f.length,s=yard(art,ox,oz,Math.atan2(-f.nx,f.nz));
  const tiled=key==='andrews'||key==='parsi';
  art.prism(ring,base,top-base,paint,tiled?trim:'#cfc7b5');
  if(!tiled)roofEdge(art,ring,top+.024,paint,.049);
  if(key==='andrews')gable(art,s,w*.5,-.596,w+.056,1.31,top,.36,trim,'#914c3c',.24);
  else if(key==='parsi'){
    gable(art,s,w*.47,-.34,w*1.08,.745,top,.205,trim,'#8e4e39',.236);
    gable(art,s,w+.653,-1.07,1.38,3.14,top,.285,trim,'#944b38',.34);
  }else if(key!=='gurdwara'&&key!=='grace'){
    const t=key==='chest'?.31:key==='siddh'?.68:.68;
    const length=Math.min(.548,w*.249);
    const u=t*w;
    s.box(u,-.435,length,.318,.133,top,'#adb2af');
    for(let i=0;i<4;i++)s.box(u,-.344-i*.062,length*.88,.033,.014,top+.133,'#4d646b');
    if(w>3.52){
      s.box(.214*w,-.437,.505,.33,.151,top,'#d8d1bb');
      s.box(.214*w,-.437,.556,.38,.04,top+.151,trim);
    }
  }
  yield;

  const traditional=key==='khoja'||key==='chest'||key==='parsi'||key==='grace'||key==='gurdwara'||key==='andrews';
  const glass=key==='milestone'||key==='mithona'||key==='passport'||key==='siddh'||key==='moksh';
  const rise=height/levels;
  for(const [index,g] of faces.entries()){
    if(g.length<.236||(index===edge&&(key==='books'||key==='ratna')))continue;
    const front=index===edge;
    const bays=Math.max(1,Math.round(g.length/(traditional?.448:glass?.674:.497)));
    for(let j=0;j<levels;j++){
      const h=y+rise*j;
      if(!j&&front&&!traditional)continue;
      if(j)g.ledge(.005,.995,h-.019,h+.037,.036,trim);
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        if(traditional&&front){
          if(Math.abs(t-door)*w<.394&&!j)continue;
          const kind=key==='gurdwara'?'scallop':key==='andrews'?'pointed':'round';
          doorOn(art,g,t,h+rise*.139,Math.min(.33,g.length/bays*.82),rise*.716,trim,ink,kind);
        }else{
          const inset=glass?.025:traditional?.208:.141;
          const low=h+(glass?.064:.185)*rise,high=h+(glass?.96:.812)*rise;
          g.panel((i+inset)/bays,(i+1-inset)/bays,low,high,
            glass?['#2e6681','#3e758d','#446e82'][(i+j)%3]:'#375769','glass');
          if(front||glass)g.ledge(t-.012/bays,t+.012/bays,low,high,.023,glass?'#a1b5bb':paint);
        }
      }
    }
    if(index%6===4)yield;
  }

  const band=(a:number,b:number,low:number,high:number,color:string,depth=.077)=>f.ledge(a,b,y+low,y+high,depth,color);
  const sign=(name:string,t:number,h:number,width:number,high:number,bg:string,color=white,depth=.106)=>{
    const r=width*.54/w;
    band(t-r,t+r,h-high*.615,h+high*.615,bg,depth);
    facadeMark(f,name,t,y+h,width,high,depth+.009,color);
  };
  const cross=(t:number,baseY:number,size:number)=>{
    s.box(t*w,-.145,.041,.04,size,baseY,red);
    s.box(t*w,-.145,size*.63,.045,.042,baseY+.61*size,red);
  };
  const porch=(center:number,span:number,h:number,d:number,color:string)=>{
    const l=center-span*.5/w,r=center+span*.5/w;
    band(l,r,h,h+.052,color,d);
    for(const t of [l+.042/w,r-.042/w])flutedColumn(art,...s.at(w*t,d-.045),y,h,.026,paint,color);
  };
  const half=Math.min(.237/w,.175);
  if(traditional){
    doorOn(art,f,door,y+.021,half*w*1.94,Math.min(.55,rise*.926),trim,'#41362d',key==='gurdwara'?'scallop':'round');
  }else{
    const bays=Math.max(3,Math.round(w/.49));
    for(let i=0;i<bays;i++){
      f.panel((i+.053)/bays,(i+.947)/bays,y+.049,y+Math.min(.46,rise*.918),'#26516a','glass',.023);
    }
    band(door-half,door+half,.003,.345,ink,.037);
    for(const k of [-1,1]){
      const t=door+k*half*.469;
      f.panel(t-half*.428,t+half*.428,y+.015,y+.317,'#417a88','glass',.046);
      band(t-k*half*.30-.007/w,t-k*half*.30+.007/w,.117,.208,'#e9d8ae',.055);
    }
  }
  switch(key){
    case 'iic':
      for(const t of [.035,.871]){
        band(t,t+.094,.034,height,white);
        for(let j=0;j<6;j++)band(t,t+.094,.195+j*.218,.235+j*.218,trim,.092);
      }
      sign('IIC TECHNOLOGIES',.5,1.44,1.344,.288,white,red);
      porch(door,.805,.396,.171,trim);
      break;
    case 'khoja':
      for(const t of [.039,.337,.925])band(t,t+.038,.017,height+.12,paint);
      porch(door,.621,.475,.18,trim);
      band(.021,.982,1.124,1.21,white);
      for(let i=0;i<9;i++)band(.042+i*.103,.096+i*.103,1.184,1.26,trim,.071);
      sign('JAMATKHANA',.209,.595,.634,.081,white,ink);
      break;
    case 'vora':
      for(let j=1;j<levels;j++){
        const low=y+j*rise;
        for(const g of faces){
          if(g.length<.94)continue;
          g.ledge(.062,.938,low,low+.037,.103,trim);
          g.panel(.062,.938,low+.033,low+.118,'#788782','glass',.104);
          g.ledge(.062,.938,low+.116,low+.132,.108,white);
        }
      }
      porch(door,.814,.375,.313,white);
      sign('VORA TOWERS',.459,.556,1.11,.155,'#694633',white,.136);
      break;
    case 'state':
      for(let i=0;i<6;i++){
        const t=.469+i*.084;
        band(t,t+.019,0,.634,white);
      }
      porch(door,1.068,.397,.352,white);
      band(.025,.977,.62,.721,white,.096);
      band(.108,.408,.695,.851,trim,.078);
      sign('STATE GUEST HOUSE',door,.739,1.154,.114,trim);
      break;
    case 'mithona':
      for(const t of [.038,.339,.86])band(t,t+.037,.012,height,trim,.059);
      band(.037,.964,1.107,1.544,white);
      sign('TATA',.198,1.329,.456,.331,white,blue);
      sign('TATA PROJECTS',.619,1.337,1.416,.204,white,blue);
      porch(door,1.05,.36,.308,trim);
      sign('MITHONA TOWERS I',.654,.527,1.364,.116,ink);
      break;
    case 'agro':
      sign('AGROMECH',.5,.766,1.508,.472,white,blue);
      porch(door,.833,.37,.244,trim);
      sign('ENTRANCE',door,.435,.7,.096,trim,white,.251);
      for(let i=0;i<6;i++)band(.077+i*.052,.095+i*.052,0,.462,'#bcc4c4',.038);
      break;
    case 'mujtaba':
      band(.026,.977,.036,.885,'#422b25',.058);
      for(let i=0;i<7;i++)f.panel(.044+i*.131,.16+i*.131,y+.045,y+.357,'#543b2b','glass',.064);
      sign('MUJTABA GRILLS',.5,.723,2.091,.271,'#322623','#ffcc4b');
      sign('SHAWARMA',.5,.471,1.088,.108,'#ab2a25');
      band(.027,.971,.378,.4,'#e34c38',.13);
      break;
    case 'nrsc':
      band(.138,.596,.465,1.411,white);
      sign('ISRO',.216,.949,.685,.572,white,blue);
      sign('NATIONAL REMOTE SENSING CENTRE',.439,1.104,1.906,.127,white,blue);
      sign('OUTREACH FACILITY',.44,.804,1.777,.179,white,blue);
      for(let j=0;j<8;j++)band(.605+j*.046,.619+j*.046,.034,height,trim,.083);
      porch(door,1.119,.401,.268,trim);
      break;
    case 'milestone':{
      for(const g of [f,faces[5]]){
        for(let i=0;i<4;i++)g.ledge(.046+i*.297,.069+i*.297,y,top,.064,'#c8c6b9');
        g.ledge(.014,.988,top-.217,top+.034,.084,ink);
      }
      sign('MILESTONE',.5,2.119,1.95,.213,ink,white);
      porch(door,1.073,.367,.296,trim);
      band(.632,.865,.005,.347,ink,.092);
      sign('P',.75,.427,.19,.166,'#0e6088');
      break;
    }
    case 'naresh':
      for(let i=1;i<levels;i++)band(.028,.972,rise*i-.021,rise*i+.038,trim,.117);
      for(const t of [.046,.905])band(t,t+.046,.012,height,trim,.067);
      sign('NARESH IT',.5,1.276,1.421,.251,'#182c4b',white,.126);
      sign('DURGA BHAVANI PLAZA',.5,.531,1.383,.119,trim);
      porch(door,.713,.348,.18,white);
      break;
    case 'vijaya':
      for(const t of [.055,.905])band(t,t+.041,.05,height,blue);
      sign('VIJAYA DIAGNOSTIC CENTRE',.5,1.435,.878,.311,white,blue);
      band(.187,.913,.378,.409,'#9ca5ab',.146);
      break;
    case 'ratna':{
      // Recessed dark curtain wall within the grey surround. Each side bay
      // has its own white frame rather than sharing the shop fascia.
      band(.021,.979,.639,height-.041,'#8e989d',.039);
      for(const a of [.064,.824])for(let i=0;i<3;i++){
        const h=.719+i*.37;
        band(a-.012,a+.123,h,h+.267,white,.062);
        f.panel(a,a+.111,y+h+.024,y+h+.243,'#2f4959','glass',.067);
        band(a+.048,a+.057,h+.027,h+.24,white,.071);
      }
      band(.215,.785,.674,height-.062,'#1e2b35',.061);
      for(let j=0;j<3;j++)for(let i=0;i<4;i++){
        const left=.223+i*.14,h=.687+j*.375;
        f.panel(left,left+.135,y+h,y+h+.364,j===1?'#25425a':'#183346','glass',.067);
      }
      const navy='#154c91';
      band(.012,.988,.327,.371,'#c92135',.124);
      band(.012,.988,.371,.648,navy,.117);
      facadeMark(f,'RATNADEEP',.5,y+.514,w*.906,.239,.126,white);
      break;
    }
    case 'books':{
      const pane='#28799a',stone='#9c9e9a',joint='#787e7e',brass='#e0ad31';
      // Two deeply set balcony galleries beside the tall round-headed window.
      for(const [a,b] of [[.009,.069],[.379,.422],[.762,.806],[.932,.989]]){
        band(a,b,.654,height,stone,.087);
        for(let i=0;i<6;i++)band(a,b,.708+i*.158,.716+i*.158,joint,.091);
      }
      for(let j=0;j<2;j++){
        const h=.742+j*.435;
        f.panel(.422,.762,y+h,y+h+.404,'#273743','glass',.02);
        f.panel(.809,.932,y+h,y+h+.382,pane,'glass',.02);
        band(.417,.764,h,h+.057,stone,.105);
        band(.417,.764,h+.151,h+.169,'#49545c',.113);
        for(let k=0;k<7;k++)band(.428+.053*k,.434+.053*k,h+.055,h+.155,'#60686b',.101);
      }
      const baseY=y+1.268;
      f.panel(.071,.379,y+.793,baseY,pane,'glass',.046);
      for(let k=0;k<12;k++){
        const arch=(step:number)=>f.point(.225+.154*Math.cos(step*Math.PI/12),baseY+.313*Math.sin(step*Math.PI/12),.046);
        const a=arch(k),b=arch(k+1);
        art.surface([f.point(.225,baseY,.046),a,b],pane,'glass');
        art.beam(a,b,.026,white);
      }
      for(let i=-1;i<=1;i++)band(.221+i*.077,.229+i*.077,.793,i===0?1.581:1.533,'#e2e1cf',.053);
      band(.071,.379,1.263,1.279,white,.057);
      band(.021,.979,.551,.785,brass,.095);
      sign('KIRAN GASTRO & LIVER CLINIC',.5,.67,w*.867,.151,'#211f1e',white,.104);
      sign('HIMALAYA BOOK WORLD',.5,.432,w*.901,.175,'#084b39',white,.123);
      break;
    }
    case 'moksh':
      for(const t of [.026,.826]){
        band(t,t+.148,0,height,white,.071);
        for(let i=0;i<4;i++)band(t+.017+i*.032,t+.029+i*.032,.123,1.15,gold,.089);
      }
      sign('MOKSH BANQUETS',.5,.914,.846,.425,white,red);
      porch(.5,.977,.411,.226,'#a87b4b');
      break;
    case 'yatri':
      band(.055,.328,0,height,trim,.052);
      for(const h of [.61,.965,1.32])f.panel(.086,.297,y+h-.097,y+h+.046,'#5c7775','glass',.061);
      sign('YATRI NIVAS',door,.486,1.143,.166,'#81332e');
      porch(door,1.177,.315,.312,'#4b735d');
      break;
    case 'club':
      for(let i=0;i<7;i++)doorOn(art,f,.083+i*.095,y+.046,.343,.389,white,ink,'round');
      sign('ZOROASTRIAN CLUB',.516,.748,2.685,.226,white,red);
      porch(door,.796,.338,.29,trim);
      break;
    case 'siddh':
      for(let i=0;i<11;i++){
        const a=.035+i*.085;
        if(Math.abs(a-door)>.09)f.panel(a,a+.081,y+.06,y+.786,'#356064','glass',.039);
        band(a,a+.007,.053,.924,trim,.072);
      }
      band(.013,.987,.788,1.17,'#8e8070');
      for(let i=0;i<9;i++)band(.365+i*.034,.379+i*.034,.427,.764,'#a57e46',.091);
      sign('SIDDH CONVENTION',.5,.973,2.63,.232,'#685749');
      porch(door,1.473,.398,.416,'#685749');
      break;
    case 'grace':
      band(.783,.988,0,1.497,'#bda888',.105);
      band(.762,.996,1.472,1.531,white,.125);
      for(let i=0;i<4;i++)band(.809,.959,1.121+i*.072,1.161+i*.072,ink,.113);
      s.box(.886*w,-.132,.32,.28,.36,top,trim);
      cross(.883,top+.36,.36);
      sign('GRACE COMMUNITY',.401,.67,1.075,.117,white,ink);
      sign('BAPTIST CHURCH',.401,.525,1.075,.101,white,ink);
      break;
    case 'andrews':
      s.box(.127*w,-.372,.485,.509,.953,top-.346,white);
      gable(art,s,.127*w,-.372,.59,.61,top+.6,.273,'#be6844','#9d4a3e',.25);
      cross(.128,top+.572,.45);
      porch(door,.763,.532,.145,white);
      gable(art,s,door*w,.034,.789,.292,y+.581,.177,trim,'#934633',.118);
      sign('ST. ANDREW’S CHURCH',.54,.914,1.768,.16,white,red);
      break;
    case 'gurdwara':
      for(const [t,r] of [[.087,.19],[.303,.15],[.57,.367],[.821,.16],[.939,.186]]){
        const [x,z]=s.at(w*t,-r-.075);
        art.cylinder(x,z,r,.124,top,white,16);
        art.cylinder(x,z,r*1.085,.043,top+.121,gold,16);
        art.dome(x,z,r,r*1.18,top+.157,white);
        art.cylinder(x,z,.035,.169,top+.139+r*1.18,gold,8,.006,'gold');
      }
      band(.406,.734,.66,1.274,white,.088);
      sign('GURUDWARA SAHEB',.572,1.074,1.503,.148,white,blue);
      sign('AMEERPET',.572,.86,1.17,.118,white,blue);
      porch(door,.953,.588,.214,white);
      art.beam(f.point(.323,y,.235),f.point(.323,top+.49,.235),.026,'#cf782c');
      art.flag(f.point(.323,top+.49,.235),.307,.215,s.angle,'pennant','#f09b21');
      break;
    case 'speech':
      band(.147,.565,0,height,'#b5614e');
      sign('AYJNISHD',door,.822,1.067,.173,white,blue);
      sign('SOUTHERN REGIONAL CENTRE',.5,.551,1.613,.109,blue);
      porch(door,.782,.335,.256,white);
      break;
    case 'passport':
      for(let i=0;i<7;i++)band(.03+i*.151,.04+i*.151,0,height,'#b2bcc1',.055);
      band(.278,.541,.007,height+.134,blue,.075);
      sign('REGIONAL PASSPORT OFFICE',door,1.389,2.73,.249,blue);
      sign('MINISTRY OF EXTERNAL AFFAIRS',door,1.078,2.57,.139,blue);
      porch(door,1.583,.407,.287,'#9cabb0');
      art.beam(f.point(door,top,-.18),f.point(door,top+.996,-.18),.018,'#696e6c');
      art.flag(f.point(door,top+.982,-.18),.578,.384,s.angle,'india');
      break;
    case 'chai':
      sign('CHAI INDIA',.5,.634,1.901,.346,white,blue);
      porch(door,.899,.351,.215,trim);
      break;
    case 'sweekaar':{
      const green='#196044',cream='#efe2c3',cobalt='#255690';
      band(.014,.986,1.256,height+.05,cream,.057);
      band(.008,.992,height+.042,height+.083,green,.071);
      for(const t of [.021,.238,.626,.948])band(t,t+.023,.008,1.281,cream,.066);
      // Segment the canopy at its seams and keep the sign panels on the
      // outer fascia, clear of the sloping roof and its projecting supports.
      for(let i=0;i<12;i++){
        const a=.014+i*.081,b=a+.08;
        art.surface([f.point(a,y+.798,.042),f.point(b,y+.798,.042),
          f.point(b,y+.662,.249),f.point(a,y+.662,.249)],i%2?'#268059':'#206e49','metal');
        band(a,b,.627,.666,green,.251);
        art.beam(f.point(a,y+.799,.042),f.point(a,y+.664,.249),.013,'#50966b');
      }
      for(let j=0;j<8;j++){
        const a=.024+j*.12;
        band(a,a+.108,.479,.618,white,.229);
        band(a+.004,a+.104,.523,.607,cobalt,.235);
      }
      band(.212,.588,1.184,1.649,cobalt,.137);
      sign('SWEEKAAR UPKAAR',.4,1.467,1.805,.217,white,cobalt,.151);
      sign('REHABILITATION CENTRE',.4,1.263,1.663,.101,cobalt,white,.149);
      break;
    }
    case 'emri':
      band(.136,.722,.486,.891,white);
      sign('EMRI GREEN HEALTH SERVICES',.426,.687,2.447,.19,white,blue);
      band(.73,.93,0,height,blue);
      sign('108',.83,.861,.677,.321,red);
      porch(door,1.182,.364,.244,blue);
      break;
    case 'chest':
      sign('GOVERNMENT CHEST HOSPITAL',.5,.722,2.44,.187,'#f9eccd','#793932');
      porch(door,.97,.461,.221,white);
      for(let i=0;i<3;i++)s.box(door*w,.141-i*.025,.846,.252-i*.054,.026,y+i*.026,'#d4c1a3');
      break;
    case 'brkr':
      porch(door,1.513,.353,.221,'#caccbb');
      sign('DR. BRKR GOVERNMENT',.49,.764,2.414,.16,'#8e3432');
      sign('AYURVEDIC COLLEGE',.49,.546,2.414,.157,'#8e3432');
      break;
    case 'parsi':
      for(let i=0;i<5;i++)flutedColumn(art,...s.at(.177+i*.648,.14),y,.704,.027,white,white);
      band(.017,.967,.69,.746,white,.182);
      sign('PARSI DHARAMSHALA',door,.656,1.483,.124,'#783e30',white,.193);
      break;
  }
  yield;
  grounds(art,key,f);
}

export const northDistrictBuilders=Object.fromEntries(northDistrictSites.map(site=>{
  const key=site.key.slice('banjara-roadside:nd-'.length) as Key;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
})) as Record<NorthDistrictKey,(art:SiteArt)=>Generator<void>>;
