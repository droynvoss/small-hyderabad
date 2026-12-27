import { districtGrounds } from './district-grounds';
import margins from './north-district-grounds.json';
import { compoundWall, gardenTree, shrub } from './alwal-scenery';
import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { cross, doorOn, flutedColumn, gable, wideSteps, yard } from './heritage-district-kit';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { northDistrictSites, type NorthDistrictKey } from './north-district-places';
import survey from './north-district-survey.json';

type Key=keyof typeof survey;
const white='#f5f1e6',blue='#21466b',ink='#263641',red='#a53533',gold='#cf9e42';

// Street edge, storeys, entrance position, forecourt depth, facade and trim.
// The survey follows the tile footprints, cut back along the narrow road edges.
const fronts={
  sheesh:[0,2,0.5,0.55,"#f1deae","#dcad48"],
  indira:[0,2,0.5,0.665,"#f7f1df","#ac4738"],
  sanchalan:[0,6,0.5,1.54,"#ebefea","#90b5ca"],
  rrc:[0,2,0.5,0.44,"#e6ddca","#31618e"],
  hongkong:[0,3,0.5,0.49,"#ead9b7","#796055"],
  cgo:[0,10,.5,.74,white,'#e9edef'],
  gst:[0,8,0.5,0.24,"#f1f0e4","#94b2c0"],
  gulf:[1,2,.534,.23,'#d2ad80','#6e3836'],
  khair:[0,2,.5,.321,'#f3f1df','#bf9a43'],
  anthony:[0,1,.5,.566,'#f4e7cb','#ad6651'],
  mahakali:[0,1,.5,.358,'#f2ca82','#9d4a2f'],
  jamia:[0,2,.5,.363,'#f7f4ea','#52795c'],
  govt:[1,2,.635,.309,'#f0dfba','#b78572'],
  convent:[1,2,.467,.344,'#f3dfa8','#b77467'],
  basket:[2,1,.736,.654,'#b5bfc0','#477089'],
  bhagya:[0,3,.678,.324,'#dfd7c3','#697685'],
  royal:[3,4,.417,.376,'#dadacf','#735948'],
  gauthami:[2,4,.558,.335,'#f4e6ce','#cc6d36'],
  aviation:[2,1,.247,.41,'#e0e4db','#388689'],
  win:[3,1,.509,.54,'#ece0ca','#826650'],
  vijaya:[2,4,.58,.27,'#e4ddd1','#405282'],
  ratna:[2,4,.49,.27,'#c1c7c7','#88969f'],
  moksh:[1,2,.5,.343,'#f1ede1','#ac865b'],
  yatri:[0,4,.19,1.18,'#e5d0ad','#893937'],
  grace:[0,2,.5,.35,'#f6f4e9','#a89274'],
  gurdwara:[0,2,.5,.375,'#fdf9e9','#d3ac65'],
  emri:[1,3,.45,.36,'#f1e9d4','#26618d'],
  speech:[5,3,.35,.86,'#efbd95','#bc6952'],
  books:[3,4,.52,.415,'#b9b8b0','#7a8586'],
  club:[0,2,.82,1.31,'#edddbf','#a53d38'],
  andrews:[0,1,.5,.243,white,'#b56646'],
  sweekaar:[0,4,.46,.375,'#eee8d5','#196044'],
  chai:[1,3,.56,.399,'#f0e7d1','#477463'],
  passport:[1,6,.41,.58,'#c3ced0','#556d7b'],
  chest:[3,2,.5,.338,'#e5cda5','#98725c'],
  brkr:[0,3,.49,.367,'#e9debf','#835348'],
  parsi:[0,1,.41,.442,white,'#ad624c'],
  siddh:[2,1,.51,4.05,'#c7b6a0','#746b62'],
  iic:[2,4,.51,.285,'#e9e4d8','#6d7883'],
  khoja:[0,2,.5,.39,white,'#b09a71'],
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
  sheesh:[[-170.463,-332.369],[-170.408,-330.089]],
  indira:[[34.039,79.987]],
  sanchalan:[[474.524,-375.993]],
  rrc:[[509.302,-390.111]],
  hongkong:[[253.938,-408.388]],
  cgo:[[305.853,-209.683]],
  gst:[[94.923,40.443]],
  gulf:[[88.965,-651.151]],khair:[[-355.398,-292.982]],anthony:[[299.976,-586.53]],
  mahakali:[[274.872,-616.274]],jamia:[[243.815,-761.759]],govt:[[341.44,-396.413]],
  convent:[[-24.417,-392.47]],basket:[[-290.406,-692.777]],bhagya:[[-136.049,-980.994]],
  royal:[[-131.428,-992.662]],gauthami:[[-160.384,-940.785]],aviation:[[120.942,-740.176]],
  win:[[-385.064,-1318.46]],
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
  const street=key==='gulf'||key==='mujtaba'||key==='naresh'||key==='iic'||key==='books'||key==='vijaya'||key==='ratna'||key==='moksh';
  const left=key==='parsi'?.146:key==='club'?.195:.033,right=key==='emri'?.91:.967;
  const gate=Math.min((key==='gurdwara'?.631:.29)/f.length,(door-left)*.76,(right-door)*.74);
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
  if(key==='gurdwara'){
    for(const side of [-1,1])for(let i=0;i<4;i++)shrub(art,...pt(.5+side*(1.064+i*.386)/f.length,.187),.095,i,true);
    return;
  }
  if(key==='sanchalan'){
    // The covered link to Rail Nilayam passes over the divided road.
    const a:Ring[number]=[476.18,-371.38],b:Ring[number]=[480.24,-373.82];
    const span=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const deck=yard(art,...a,Math.atan2(b[1]-a[1],b[0]-a[0]));
    const level=Math.max(deck.grade(0,0),deck.grade(span,0),deck.grade(span/2,0))+.73;
    deck.box(span/2,0,span,.292,.065,level,'#aaaba3');
    deck.box(span/2,0,span+.04,.329,.039,level+.355,'#7293a2');
    for(const side of [-1,1]){
      deck.box(span/2,side*.135,span,.021,.104,level+.064,'#d1d5ca');
      for(let i=0;i<=12;i++)deck.box(i*span/12,side*.135,.018,.018,.196,level+.163,'#54676d');
    }
    for(const end of [0,span]){
      const ground=deck.grade(end,0);
      deck.box(end,0,.137,.25,level-ground+.04,ground-.04,'#b4ad9d');
      for(let i=0;i<13;i++){
        const v=(end===0?-1:1)*(.64-i*.053);
        const bottom=deck.grade(end,v)-.03;
        deck.box(end,v,.268,.055,(ground+(level+.065-ground)*(i+1)/13)-bottom,bottom,'#c4bbab');
      }
    }
    bed(.066,.934,.83,1.322,'#a19887',.065);
    for(const a of [.094,.59]){
      lot(a,a+.315,.35,6);
      for(let i=0;i<6;i++)shrub(art,...pt(a+i*.064,.179),.099,i,true);
    }
    for(const t of [.062,.346,.656,.936])tree(t,1.328,.652,15);
    for(const t of [.448,.552])poleLight(art,...pt(t,.614),.67);
    return;
  }
  if(key==='cgo'||key==='indira'){
    for(const t of key==='cgo'?[.902]:[.098,.902]){
      tree(t,depth*.54,.741,17);
      poleLight(art,...pt(t<.5?t+.094:t-.094,depth*.63),.473);
    }
    if(key==='cgo'){
      const [x,z]=pt(.121,.491),h=art.floor(x,z)+.065,angle=Math.atan2(f.nx,f.nz);
      art.box(x,z,.366,.272,.266,h,white,angle);
      art.box(x,z,.384,.282,.108,h+.141,'#346080',angle,'glass');
      art.box(x,z,.408,.321,.035,h+.27,'#a2b5c1',angle);
      for(const t of [.232,.296,.704,.768])art.parkVehicle('scooter',...pt(t,.279),Math.atan2(f.nz,f.nx),.176);
    }else{
      art.path([pt(.641,.543),pt(.698,.553),pt(.725,.289),pt(.667,.233)],.129,.067,'#b5aaa2');
    }
    return;
  }
  if(key==='sheesh'||key==='hongkong'){
    for(const t of [.167,.833])art.parkVehicle('scooter',...pt(t,.315),Math.atan2(f.nz,f.nx),.157);
    return;
  }
  if(key==='rrc'){
    for(const t of [.081,.919])shrub(art,...pt(t,.19),.114,12,true);
    return;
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
  }else if(key==='basket'){
    bed(.045,.624,.196,.592,'#908d7c',.069);
    for(let i=0;i<5;i++)bed(.045+i*.143,.048+i*.143,.241,.591,'#e9e4c8',.083);
    poleLight(art,...pt(.866,.366),.651);
  }else if(key==='win'||key==='anthony'){
    for(const t of [.089,.911]){
      tree(t,.249,key==='anthony'?.51:.89,t>.5?7:21);
      shrub(art,...pt(t+.025,.352),.086,53,true);
      poleLight(art,...pt(t+.048,.281),.533);
    }
    if(key==='win')for(let i=0;i<3;i++)art.parkVehicle('scooter',...pt(.192+i*.041,.232),Math.atan2(f.nz,f.nx),.176);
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
  }else if(!['gurdwara','grace','khair','jamia','anthony','mahakali','basket','aviation','khoja','gst','cgo'].includes(key)){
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

  const traditional=key==='khair'||key==='jamia'||key==='anthony'||key==='mahakali'||key==='khoja'||key==='chest'||key==='parsi'||key==='grace'||key==='gurdwara'||key==='andrews';
  const glass=key==='milestone'||key==='mithona'||key==='passport'||key==='siddh'||key==='moksh';
  const rise=height/levels;
  for(const [index,g] of faces.entries()){
    if(key==='basket'||key==='aviation'){
      if(index!==edge)for(let i=0,n=Math.ceil(g.length/.688);i<n;i++){
        g.ledge(i/n,(i+.044)/n,y,top,.027,trim);
        g.panel((i+.074)/n,(i+.956)/n,top-.239,top-.098,'#4a737f','glass');
      }
      continue;
    }
    if((key==='sheesh'&&index!==edge)||(key==='cgo'&&index===edge))continue;
    if(g.length<.236||(index===edge&&(key==='books'||key==='ratna')))continue;
    const front=index===edge;
    if(front&&traditional&&key!=='chest'&&key!=='parsi')continue;
    const bays=Math.max(1,Math.round(g.length/(traditional?.448:glass?.674:.497)));
    for(let j=0;j<levels;j++){
      const h=y+rise*j;
      if(!j&&front&&!traditional)continue;
      if(j)g.ledge(.005,.995,h-.019,h+.037,.036,trim);
      for(let i=0;i<bays;i++){
        const t=(i+.5)/bays;
        if(traditional&&(front||((key==='khair'||key==='jamia'||key==='andrews'||key==='gurdwara'||key==='khoja')&&g.length>.8))){
          if(front&&Math.abs(t-door)*w<.394&&!j)continue;
          const kind=key==='gurdwara'?'scallop':(key==='andrews'||key==='khair'||key==='jamia')?'pointed':'round';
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
  const porch=(center:number,span:number,h:number,d:number,color:string)=>{
    const l=center-span*.5/w,r=center+span*.5/w;
    band(l,r,h,h+.052,color,d);
    for(const t of [l+.042/w,r-.042/w])flutedColumn(art,...s.at(w*t,d-.045),y,h,.026,paint,color);
  };
  const half=Math.min(.237/w,.175);
  if(traditional){
    if(key!=='jamia'&&key!=='khair'&&key!=='gurdwara')doorOn(art,f,door,y+.021,half*w*1.94,Math.min(.55,rise*.926),trim,'#41362d',key==='andrews'?'pointed':'round');
  }else{
    const bays=Math.max(3,Math.round(w/.49));
    for(let i=0;i<bays;i++){
      if(key==='basket'||key==='win'||key==='aviation')continue;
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
    case 'sheesh':{
      // Single-screen Art Deco cinema. The entrance screen projects past
      // the dark auditorium, with two curved returns under the lettering.
      band(0,1,.406,1.243,white,.052);
      for(let i=0;i<11;i++){
        const t=(i+.5)/11;
        band(t-.021,t+.021,.447,1.232,trim,.067);
      }
      for(const t of [.044,.956]){
        art.cylinder(...s.at(t*w,.052),.064,.791,y+.413,white,16);
      }
      for(const t of [.243,.5,.757]){
        f.panel(t-.084,t+.084,y+.547,y+.856,ink,'glass',.072);
        for(let j=0;j<4;j++)band(t-.076+j*.048,t-.069+j*.048,.547,.858,white,.079);
        for(let j=0;j<3;j++)band(t-.084,t+.084,.614+.082*j,.624+.082*j,white,.079);
      }
      band(.062,.938,.949,1.129,white,.081);
      facadeMark(f,'SHEESH-MAHAL',.5,y+1.037,1.04,.119,.091,red,false,null);
      band(-.016,1.016,.347,.421,white,.283);
      band(-.018,1.018,.355,.368,trim,.288);
      for(const t of [.143,.857]){
        band(t-.074,t+.074,.04,.325,ink,.05);
        f.panel(t-.054,t+.054,y+.091,y+.29,'#ac804b','metal',.056);
      }
      break;
    }
    case 'indira':{
      for(const a of [.026,.676]){
        band(a,a+.298,.038,1.115,'#746e64',.053);
        for(let i=0;i<=12;i++)band(a+i*.0245,a+i*.0245+.005,.038,1.115,white,.067);
        for(let i=0;i<=12;i++)band(a,a+.298,.042+i*.087,.061+i*.087,white,.07);
      }
      for(const t of [.356,.41,.59,.644])band(t-.015,t+.015,.015,.87,trim,.149);
      band(.327,.673,.87,.911,white,.225);
      porch(.5,.947,.435,.243,white);
      wideSteps(art,s,w*.5,.374,1.002,.148,.084,y,'#747372',4);
      band(.18,.82,height+.007,height+.175,white,.045);
      facadeMark(f,'ఇందిరా ప్రియదర్శిని',.5,top+.092,1.79,.13,.068,trim,false,null);
      break;
    }
    case 'sanchalan':
    case 'gst':{
      const rail=key==='sanchalan';
      for(let i=0;i<levels;i++){
        const h=rise*i;
        for(const t of [.061,.176,.295,.389,.611,.705,.824,.939]){
          band(t-.011,t+.011,h+.027,h+.095,'#f3f0df',.079);
          band(t-.009,t+.001,h+.038,h+.079,'#6e787d',.085);
        }
        if(i)band(.453,.547,h+.041,h+.332,rail?'#6ca0b1':'#537a89',.056);
      }
      for(const t of [.442,.556])band(t-.008,t+.008,.026,height+.105,white,.107);
      for(let i=-2;i<=2;i++)band(.499+.017*i,.503+.017*i,.442,height,paint,.073);
      porch(.5,1.144,.369,rail?.289:.162,trim);
      if(rail){
        for(const [i,text] of ['సంచాలన్ భవన్','संचालन भवन','SANCHALAN BHAVAN'].entries()){
          const x=.5+(i-1)*.294;
          band(x-.118,x+.118,height+.014,height+.234,white,.038);
          facadeMark(f,text,x,top+.122,1.735,.141,.055,'#1d5279',false,null);
        }
      }else{
        band(.403,.597,height+.017,height+.251,white,.041);
        facadeMark(f,'GST BHAVAN',.5,top+.138,1.45,.167,.069,'#34506d',false,null);
        art.beam(f.point(.629,y,.131),f.point(.629,y+1.557,.131),.019,'#717878');
        art.flag(f.point(.629,y+1.533,.131),.402,.257,s.angle,'india');
      }
      break;
    }
    case 'rrc':
      for(const t of [.081,.241,.759,.919])band(t-.017,t+.017,.04,height,white,.054);
      porch(.5,1.05,.378,.203,white);
      for(const t of [.145,.855])band(t-.022,t+.022,0,.608,trim,.329);
      band(.117,.883,.501,.664,trim,.351);
      facadeMark(f,'SOUTH CENTRAL RAILWAY SPORTS COMPLEX',.5,y+.584,w*.71,.077,.364,white,true,null);
      break;
    case 'hongkong':
      // The mixed-use arcade is open to S D Road with individual shop
      // transoms and display bays. Leave unconfirmed tenant signs off.
      for(const t of [.035,.282,.718,.965])band(t-.016,t+.016,.014,height+.021,white,.065);
      for(const t of [.153,.847]){
        band(t-.106,t+.106,.045,.311,'#604636',.061);
        for(let i=0;i<3;i++){
          const x=t-.093+i*.064;
          f.panel(x,x+.055,y+.068,y+.302,'#47818c','glass',.069);
          for(let j=0;j<3;j++)band(x,x+.055,.11+j*.06,.123+j*.06,white,.074);
        }
      }
      for(const h of [.363,.768])band(.012,.988,h,h+.044,trim,.188);
      for(let i=0;i<18;i++)band(.019+.0535*i,.069+.0535*i,.34,.371,i%2?'#b75a43':'#ecd7a3',.191);
      break;
    case 'cgo':{
      // Kavadiguda Road, January 2026. The long upper drums sit inboard
      // of the two shorter ones, with four white-framed bays in between.
      const drum=(u:number,r:number,low:number,high:number)=>{
        const at=(i:number,h:number)=>s.point(u+r*Math.cos(i*Math.PI/12),.049+r*.86*Math.sin(i*Math.PI/12),y+h);
        const cap:Ring=[];
        for(let i=0;i<=12;i++){
          const [x,,z]=at(i,high);
          cap.push([x,z]);
          if(i===12)break;
          art.surface([at(i,low),at(i+1,low),at(i+1,high),at(i,high)],i<6?'#245e96':'#2973a7','glass');
          art.beam(at(i,low),at(i,high),.009,'#95bbcb');
          for(let j=low+rise;j<high-.035;j+=rise)art.beam(at(i,j),at(i+1,j),.012,'#b2ccdb');
        }
        art.prism(cap,y+high,.047,white,'#e0e4dc');
        art.prism(cap,y+low-.042,.042,white,white);
      };
      for(const side of [-1,1]){
        drum(w*.5+side*1.107,.298,rise*3,height+.024);
        drum(w*.5+side*1.696,.284,.059,rise*3-.04);
      }
      for(let j=1;j<levels;j++){
        const lo=y+j*rise;
        for(const u of [-1.701,-.564,-.188,.188,.564,1.701]){
          if(j<3&&Math.abs(u)>1)continue;
          const t=.5+u/w;
          f.panel(t-.133/w,t+.133/w,lo+.071,lo+rise-.05,'#285a7a','glass',.021);
          f.ledge(t-.009/w,t+.009/w,lo+.071,lo+rise-.05,.031,white);
        }
      }
      band(.286,.714,rise*3-.111,rise*3+.011,'#20598d',.082);
      facadeMark(f,'C.G.O. TOWERS',.5,y+rise*3-.052,1.109,.093,.095,white,true,null);
      porch(.5,.995,.392,.304,white);
      for(const side of [-1,1]){
        const x=w*.5+side*1.181;
        for(let row=0;row<7;row++){
          for(let i=0;i<4;i++)s.box(x+(i-1.5)*.32,-.75-row*.72,.303,.65,.043,top+.070,'#375368','glass');
          s.box(x,-.75-row*.72,1.292,.656,.069,top,'#929fa2','metal');
        }
      }
      const mid=w*.5,peak=s.point(mid,-2.91,top+.555);
      const base=s.rectangle(mid,-2.91,.91,1.29);
      art.prism(base,top,.114,white,white);
      for(let i=0;i<4;i++){
        const [x,z]=base[i],[a,b]=base[(i+1)%4];
        art.surface([[x,top+.114,z],[a,top+.114,b],peak],'#7e919a','glass');
        art.beam([x,top+.114,z],peak,.021,white);
      }
      break;
    }
    case 'gulf':
      // Recessed bakery frontage with display shelves behind narrow mullions.
      for(let i=0;i<6;i++){
        const a=.032+.157*i;
        if(i!==2&&i!==3){
          f.panel(a,a+.132,y+.062,y+.345,'#84492a','glass',.041);
          for(let j=0;j<3;j++)band(a,a+.132,.103+.086*j,.121+.086*j,'#d39655',.047);
        }
        art.surface([f.point(a,y+.524,.025),f.point(a+.156,y+.524,.025),
          f.point(a+.156,y+.412,.169),f.point(a,y+.412,.169)],i%2?'#eae0bd':trim);
      }
      band(.031,.969,.369,.412,trim,.169);
      break;
    case 'khair':
    case 'jamia':{
      const large=key==='jamia',r=large?.61:.474;
      const [x,z]=s.at(w*.5,-r-.354);
      // The drum and corner minarets share the centreline of the front arcade.
      art.cylinder(x,z,r+.055,.138,top,paint,24);
      art.cylinder(x,z,r+.075,.043,top+.138,trim,24);
      art.dome(x,z,r,r*.963,top+.181,paint);
      art.cylinder(x,z,.022,.159,top+.173+r*.963,gold,10,.006);
      for(let i=0;i<20;i++){
        const a=i*Math.PI/10;
        art.cylinder(x+(r+.053)*Math.cos(a),z+(r+.053)*Math.sin(a),.018,.111,top+.027,trim,6);
      }
      for(const side of [-1,1]){
        const [u,v]=s.at(w*.5+side*(w*.5-.236),-.228);
        const ledge=top+(large?.82:.58);
        art.cylinder(u,v,.164,ledge-top+.016,top-.012,white,12,.116);
        for(const h of [top+.058,ledge-.103,ledge])art.cylinder(u,v,.183,.04,h,trim,12);
        art.cylinder(u,v,.086,.218,ledge+.039,ink,10);
        for(let n=0;n<8;n++){
          const a=n*Math.PI/4;
          art.cylinder(u+.11*Math.cos(a),v+.11*Math.sin(a),.017,.228,ledge+.031,white,6);
        }
        art.cylinder(u,v,.172,.039,ledge+.257,white,12);
        art.dome(u,v,.138,.162,ledge+.296,large?trim:white);
        art.cylinder(u,v,.016,.095,ledge+.45,gold,6,.004);
        for(let j=0;j<2;j++)for(let i=0;i<(large?4:3);i++){
          const bay=(w*.5-.56)/(large?4:3);
          const t=.5+side*(.56+(i+.5)*bay)/w;
          doorOn(art,f,t,y+rise*(j+.118),bay*.81,rise*.78,trim,ink,'pointed');
        }
      }
      band(.5-.49/w,.5+.49/w,0,height+.135,white,.081);
      const gate=walls(art,s.rectangle(w/2,.043,.98,.089))[2];
      doorOn(art,gate,.5,y+.034,.773,height-.049,trim,'#254541','pointed');
      band(.5-.521/w,.5+.521/w,height+.102,height+.153,trim,.146);
      for(let i=0;i<17;i++)if(Math.abs((i+.5)/17-.5)*w>.535){
        const t=(i+.5)/17;
        band(t-.014,t+.014,height-.009,height+.074,paint,.029);
      }
      break;
    }
    case 'anthony':{
      // Mudfort's twin cream belfries frame a recessed central portico.
      gable(art,s,w/2,-.574,w+.037,1.2,top,.284,'#a85842','#854839',.188);
      for(const side of [-1,1]){
        const u=w/2+side*(w/2-.238),bell=top+.542;
        s.box(u,-.185,.466,.465,bell-y,y,paint);
        const tower=walls(art,s.rectangle(u,-.185,.466,.465));
        for(const face of tower){
          doorOn(art,face,.5,top+.118,.239,.33,trim,ink,'pointed');
          face.ledge(0,1,top+.048,top+.095,.018,white);
        }
        s.box(u,-.185,.512,.516,.061,bell,white);
        s.box(u,-.185,.409,.414,.082,bell+.061,trim);
        cross(art,s,u,-.185,bell+.143,.289,red);
        doorOn(art,f,.5+side*.224,y+.108,.294,.459,trim,ink,'pointed');
      }
      porch(.5,.799,.464,.245,paint);
      gable(art,s,w/2,.105,.84,.326,y+.516,.211,trim,'#955b39',.351);
      break;
    }
    case 'mahakali':{
      for(const side of [-1,1])for(let i=0;i<3;i++){
        const t=.5+side*(.2+i*.1);
        doorOn(art,f,t,y+.054,.268,.406,trim,'#54362c','scallop');
      }
      // A stepped shrine and a separate gateway over the front mandapa.
      const topColors=['#b15437','#ecc376','#b57253','#539c96'];
      for(const [t,d,n] of [[door,-.286,4],[door,-1.219,5]]){
        for(let j=0;j<n;j++){
          const width=.873-j*.133;
          s.box(w*t,d,width,.485-j*.045,.053,top+j*.145,topColors[j%4]);
          s.box(w*t,d,width-.057,.432-j*.051,.094,top+j*.145+.053,'#eaca92');
          for(let k=-1;k<2;k++){
            const [x,z]=s.at(w*t+width*k*.289,d+.193-j*.026);
            art.dome(x,z,.048,.094,top+j*.145+.047,topColors[(j+k+1)%4]);
          }
        }
        for(let j=-1;j<2;j++){
          const [x,z]=s.at(w*t+.098*j,d);
          art.cylinder(x,z,.038,.106,top+n*.145,gold,8,.011,'gold');
        }
      }
      for(const t of [.05,.15,.25,.35,.65,.75,.85,.95])flutedColumn(art,...s.at(t*w,.144),y,.51,.032,paint,trim);
      band(.017,.982,.508,.553,trim,.198);
      band(.015,.984,.554,.593,paint,.218);
      break;
    }
    case 'govt':
      for(const g of [faces[0],faces[2]]){
        g.ledge(.018,.982,y+.399,y+.441,.073,trim);
        for(let j=0;j<8;j++)g.ledge(.023+j*.126,.041+j*.126,y,top,.061,white);
      }
      porch(door,.785,.336,.199,trim);
      break;
    case 'convent':
      for(let i=0;i<9;i++){
        const a=.028+i*.112;
        band(a,a+.018,0,height,trim,.064);
        band(a-.004,a+.022,.821,.951,paint,.072);
      }
      porch(door,1.052,.342,.19,paint);
      break;
    case 'basket':
      for(let i=0;i<4;i++){
        const a=.032+i*.151;
        band(a,a+.14,.051,.598,trim,.084);
        f.panel(a+.009,a+.131,y+.104,y+.555,'#455865','metal',.088);
        for(let j=0;j<6;j++)band(a+.009,a+.131,.141+j*.067,.151+j*.067,'#849293',.093);
        band(a,a+.14,.041,.125,'#898e86',.194);
      }
      for(let j=0;j<28;j++)band(.017+j*.034,.022+j*.034,.721,height,'#a7b8c0',.035);
      band(.016,.977,.615,.677,trim,.248);
      for(let j=0;j<4;j++)s.box(w*(.165+j*.216),-1.46,.815,.47,.075,top,'#7e949e');
      break;
    case 'bhagya':
      for(let j=0;j<3;j++){
        const base=j*rise;
        for(const t of [.052,.262,.823])band(t,t+.048,base+.018,base+rise,trim,.083);
        band(.024,.966,base+rise-.059,base+rise,paint,.115);
      }
      porch(door,.881,.348,.184,trim);
      break;
    case 'royal':
      for(let i=0;i<5;i++)band(.741+i*.042,.764+i*.042,0,height,trim,.095);
      for(let j=1;j<levels;j++){
        const base=j*rise;
        f.panel(.157,.681,y+base+.063,y+base+.335,'#335365','glass',.051);
        band(.117,.71,base+.033,base+.09,white,.123);
      }
      porch(door,.871,.354,.225,trim);
      break;
    case 'gauthami':
      for(const t of [.019,.236,.797,.942])band(t,t+.039,.024,height,trim,.072);
      for(let j=1;j<levels;j++){
        const h=j*rise;
        band(.242,.811,h,h+.073,paint,.109);
        band(.244,.81,h+.139,h+.155,trim,.108);
        for(let k=0;k<7;k++)band(.263+.089*k,.272+.089*k,h+.07,h+.141,ink,.094);
      }
      porch(door,.85,.341,.212,trim);
      break;
    case 'aviation':
      band(.386,.965,.031,.628,trim,.058);
      for(let i=0;i<5;i++){
        const l=.396+i*.112;
        band(l,l+.103,.04,.604,'#b6c4bf',.067);
        f.panel(l,l+.103,y+.389,y+.513,'#365565','glass',.071);
      }
      band(.019,.984,.619,.686,trim,.114);
      for(let i=0;i<11;i++)s.box(.128+i*.249,-1,.018,1.94,.044,top,'#869792');
      break;
    case 'win':
      for(let j=0;j<8;j++){
        const t=.034+j*.132;
        if(Math.abs(t-door)>.165){
          doorOn(art,f,t,y+.101,.482,.84,white,'#496475','round');
          flutedColumn(art,...s.at((t+.054)*w,.083),y,1.023,.045,white,trim);
        }
      }
      band(.008,.985,1.016,1.09,white,.138);
      band(.011,.988,1.084,1.128,trim,.122);
      porch(door,1.73,.827,.311,white);
      for(let j=0;j<5;j++)band(.382+j*.058,.405+j*.058,.367,.804,trim,.074);
      break;

    case 'iic':
      for(const t of [.035,.871]){
        band(t,t+.094,.034,height,white);
        for(let j=0;j<6;j++)band(t,t+.094,.195+j*.218,.235+j*.218,trim,.092);
      }
      for(let j=1;j<levels;j++){
        const base=j*rise;
        f.panel(.195,.799,y+base+.046,y+base+rise-.042,'#246384','glass',.053);
        for(const t of [.347,.496,.645])band(t,t+.012,base+.046,base+rise-.042,'#b7c3c1',.064);
      }
      porch(door,.805,.396,.171,trim);
      break;
    case 'khoja':
      for(let j=0;j<2;j++)for(let i=0;i<5;i++){
        if(!j&&i===2)continue;
        const t=(i+.5)/5;
        doorOn(art,f,t,y+j*rise+.079,.37,.414,trim,ink,'round');
        band(t-.004,t+.004,j*rise+.085,j*rise+.371,paint,.053);
      }
      for(let i=0;i<=5;i++)band(i/5-.012,i/5+.012,.017,height+.081,paint);
      porch(.5,.621,.475,.18,trim);
      band(.004,.996,1.124,1.21,white);
      for(let i=0;i<9;i++)band(.061+i*.103,.115+i*.103,1.184,1.26,trim,.071);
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
      for(let j=1;j<levels;j++)band(.911,.985,j*rise+.033,(j+1)*rise,paint,.064);
      break;
    case 'state':
      for(let i=0;i<6;i++){
        const t=.469+i*.084;
        band(t,t+.019,0,.634,white);
      }
      porch(door,1.068,.397,.352,white);
      band(.025,.977,.62,.721,white,.096);
      for(const t of [.153,.361])band(t,t+.021,.437,.62,white,.057);
      break;
    case 'mithona':
      for(const t of [.038,.339,.86])band(t,t+.037,.012,height,trim,.059);
      for(let j=1;j<levels;j++)band(.013,.988,rise*j-.047,rise*j+.024,'#bec4bf',.092);
      porch(door,1.05,.36,.308,trim);
      break;
    case 'agro':
      sign('AGROMECH',.5,.696,.902,.238,white,blue,.076);
      porch(door,.833,.37,.244,trim);
      facadeMark(f,'ENTRANCE',door,y+.395,.519,.041,.253,white);
      for(let i=0;i<6;i++)band(.077+i*.052,.095+i*.052,0,.462,'#bcc4c4',.038);
      break;
    case 'mujtaba':
      band(.026,.977,.036,.885,'#422b25',.058);
      for(let i=0;i<7;i++)f.panel(.044+i*.131,.16+i*.131,y+.045,y+.357,'#543b2b','glass',.064);
      for(let i=0;i<23;i++)band(.058+i*.039,.071+i*.039,.457,.856,'#654a3e',.067);
      band(.027,.971,.378,.4,'#e34c38',.13);
      break;
    case 'nrsc':
      for(const t of [.206,.49]){
        band(t,t+.017,.012,height,trim,.081);
        band(t+.017,t+.027,.012,height,'#adbbac',.051);
      }
      for(let j=1;j<levels;j++)band(.226,.49,j*rise-.017,j*rise+.049,white,.089);
      for(let j=0;j<8;j++)band(.605+j*.046,.619+j*.046,.034,height,trim,.083);
      porch(door,1.119,.401,.268,trim);
      break;
    case 'milestone':{
      for(const g of [f,faces[5]]){
        for(let i=0;i<4;i++)g.ledge(.046+i*.297,.069+i*.297,y,top,.064,'#c8c6b9');
        g.ledge(.014,.988,top-.041,top+.034,.084,trim);
      }
      porch(door,1.073,.367,.296,trim);
      band(.632,.865,.005,.347,ink,.092);
      for(let j=0;j<3;j++)band(.646,.846,.244+j*.041,.254+j*.041,'#838787',.099);
      break;
    }
    case 'naresh':
      for(let i=1;i<levels;i++)band(.028,.972,rise*i-.021,rise*i+.038,trim,.117);
      for(const t of [.046,.905])band(t,t+.046,.012,height,trim,.067);
      for(let j=1;j<levels;j++){
        const h=rise*j;
        band(.116,.892,h+.098,h+.116,ink,.118);
        for(let i=0;i<7;i++)band(.122+i*.125,.129+i*.125,h+.036,h+.113,ink,.112);
      }
      porch(door,.713,.348,.18,white);
      break;
    case 'vijaya':
      for(const t of [.055,.905])band(t,t+.041,.05,height,blue);
      for(let j=1;j<levels;j++){
        const h=j*rise;
        band(.087,.918,h-.041,h+.023,'#d4dbd5',.087);
        f.panel(.41,.589,y+h+.026,y+h+.383,'#3d6678','glass',.04);
      }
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
      facadeMark(f,'Moksh',.5,top-.054,.524,.129,.066,'#fcedb8');
      porch(.5,.977,.411,.226,'#a87b4b');
      break;
    case 'yatri':
      band(.055,.328,0,height,trim,.052);
      for(const h of [.61,.965,1.32])f.panel(.086,.297,y+h-.097,y+h+.046,'#5c7775','glass',.061);
      band(.056,.325,.362,.546,'#38734e',.191);
      sign('YATRI NIVAS',door,.453,.807,.114,'#81332e',white,.198);
      porch(door,1.177,.315,.312,'#4b735d');
      break;
    case 'club':
      for(let i=0;i<7;i++)doorOn(art,f,.083+i*.095,y+.046,.343,.389,white,ink,'round');
      sign('ZOROASTRIAN CLUB',.807,.495,1.02,.112,white,red,.29);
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
      facadeMark(f,'SIDDH CONVENTION',.51,y+.978,1.318,.116,.092,white);
      porch(door,1.473,.398,.416,'#685749');
      break;
    case 'grace':{
      // The stone tower is set forward of the white sanctuary on its right.
      const tx=w+.253;
      s.box(tx,-.446,.506,1.737,height,y,paint);
      s.box(tx,.125,.506,.595,1.538,y,'#bda888');
      s.box(tx,.125,.559,.647,.055,y+1.538,white);
      const tower=walls(art,s.rectangle(tx,.125,.506,.595))[2];
      for(let i=0;i<4;i++)tower.panel(.135,.865,y+1.114+i*.091,y+1.161+i*.091,ink,'solid',.016);
      cross(art,s,tx,.125,y+1.593,.36,red);
      for(const side of [-1,1])doorOn(art,f,.5+side*.313,y+.113,.299,.36,trim,ink,'round');
      for(let i=0;i<3;i++)doorOn(art,f,(i+.5)/3,y+.633,.405,.373,trim,ink,'round');
      band(.021,.979,1.028,1.166,'#ebe8df',.045);
      facadeMark(f,'GRACE COMMUNITY BAPTIST CHURCH',.5,y+1.096,1.379,.092,.054,ink);
      break;
    }
    case 'andrews':{
      const tx=.30;
      s.box(tx,-.313,.53,.576,.898,top-.308,white);
      const tower=walls(art,s.rectangle(tx,-.313,.53,.576));
      for(const side of tower)doorOn(art,side,.5,top+.211,.242,.304,trim,ink,'pointed');
      gable(art,s,tx,-.313,.599,.637,top+.59,.278,'#be6844','#9d4a3e',.268);
      cross(art,s,tx,-.313,top+.866,.304,red);
      porch(.5,.763,.515,.176,white);
      gable(art,s,w/2,.074,.822,.312,y+.567,.186,trim,'#934633',.251);
      for(const side of [-1,1])for(let j=0;j<3;j++){
        const t=.5+side*(.668+j*.444)/w;
        doorOn(art,f,t,y+.107,.35,.811,trim,ink,'pointed');
        f.ledge(t-.002,t+.002,y+.135,y+.744,.057,white);
      }
      break;
    }
    case 'gurdwara':{
      // Set out all five domed kiosks and the stair from the same centre.
      for(const side of [-1,0,1])for(const [offset,r] of (side?[[.242,.173],[.433,.213]]:[[0,.411]])){
        const [x,z]=s.at(w*(.5+side*offset),-r-.086);
        const drum=r*.571;
        art.cylinder(x,z,r,drum,top,white,20);
        art.cylinder(x,z,r*1.085,.041,top+drum,gold,20);
        art.dome(x,z,r,r*1.16,top+drum+.041,white);
        const crown=top+drum+.037+r*1.16;
        art.cylinder(x,z,r*.16,.034,crown,gold,10,r*.117,'gold');
        art.cylinder(x,z,.022,.151,crown+.032,gold,8,.003,'gold');
      }
      for(const side of [-1,1])for(let i=0;i<4;i++){
        const t=.5+side*(.991+i*.445)/w;
        for(let j=0;j<2;j++)doorOn(art,f,t,y+.097+rise*j,.378,.457,'#d9b779',ink,'scallop');
      }
      const entry=walls(art,s.rectangle(w*.5,.046,1.512,.13))[2];
      band(.5-.756/w,.5+.756/w,0,height+.024,white,.111);
      doorOn(art,entry,.5,y+.139,1.043,.755,trim,'#274156','scallop');
      facadeMark(entry,'GURUDWARA SAHEB AMEERPET',.5,y+1.062,1.403,.108,.021,blue);
      art.dome(...s.at(w/2,.193),.041,.077,y+.701,'#ffe5a7');
      wideSteps(art,s,w*.5,.329,1.091,.115,.215,y,'#e0d7c3',5);
      for(const side of [-1,1]){
        const t=.5+side*.547/w;
        art.beam(f.point(t,y+.124,.327),f.point(t,y+.236,.125),.019,'#888c8b');
        const pole=.5+side*.824/w;
        art.beam(f.point(pole,y,.225),f.point(pole,top+.513,.225),.022,'#cf782c');
        art.flag(f.point(pole,top+.511,.225),.296,.193,s.angle,'pennant',side<0?'#f09b21':'#254c7c');
      }
      break;
    }
    case 'speech':
      band(.147,.565,0,height,'#b5614e');
      for(let i=0;i<12;i++){
        const a=Math.PI*i/6,b=a+Math.PI/6;
        const dot=(v:number)=>f.point(door+.112*Math.cos(v),y+.844+.211*Math.sin(v),.097);
        art.beam(dot(a),dot(b),.041,'#f0d1ac');
      }
      for(const t of [.234,.462])band(t,t+.016,.147,.551,'#ebceb1',.09);
      porch(door,.782,.335,.256,white);
      break;
    case 'passport':
      for(let i=0;i<7;i++)band(.03+i*.151,.04+i*.151,0,height,'#b2bcc1',.055);
      for(const t of [.332,.478])band(t,t+.009,0,height,'#98b0b8',.118);
      band(.336,.484,.456,.699,blue,.085);
      facadeMark(f,'MINISTRY OF EXTERNAL AFFAIRS',door,y+.585,1.548,.1,.095,white);
      porch(door,1.583,.407,.287,'#9cabb0');
      art.beam(f.point(door,top,-.18),f.point(door,top+.996,-.18),.018,'#696e6c');
      art.flag(f.point(door,top+.982,-.18),.578,.384,s.angle,'india');
      break;
    case 'chai':
      for(const t of [.177,.806])band(t,t+.034,.033,height,trim,.061);
      for(const t of [.052,.882])for(let i=0;i<8;i++)band(t,t+.081,.521+i*.086,.554+i*.086,paint,.063);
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
      band(.284,.516,1.269,1.549,white,.137);
      facadeMark(f,'SWEEKAAR ACADEMY',.4,y+1.461,1.08,.094,.15,cobalt,false,null);
      facadeMark(f,'OF REHABILITATION SCIENCES',.4,y+1.35,1.19,.068,.15,cobalt,false,null);
      break;
    }
    case 'emri':
      for(const t of [.137,.232,.593,.694])band(t,t+.017,.024,height,white,.077);
      for(let i=0;i<4;i++)band(.742+i*.05,.758+i*.05,0,height,trim,.064);
      porch(door,1.182,.364,.244,blue);
      break;
    case 'chest':
      for(const t of [.063,.27,.695,.9])band(t,t+.038,.042,height,white,.071);
      porch(door,.97,.461,.221,white);
      for(let i=0;i<3;i++)s.box(door*w,.141-i*.025,.846,.252-i*.054,.026,y+i*.026,'#d4c1a3');
      break;
    case 'brkr':
      porch(door,1.513,.353,.221,'#caccbb');
      for(const t of [.185,.743])band(t,t+.047,0,height,paint,.083);
      break;
    case 'parsi':
      for(let i=0;i<5;i++)flutedColumn(art,...s.at(.177+i*.648,.14),y,.704,.027,white,white);
      band(.017,.967,.69,.746,white,.182);
      for(let j=0;j<4;j++)band(.084+j*.218,.233+j*.218,.596,.618,trim,.145);
      break;
  }
  yield;
  grounds(art,key,f);
}

export const northDistrictBuilders=Object.fromEntries(northDistrictSites.map(site=>{
  const key=site.key.slice('banjara-roadside:nd-'.length) as Key;
  return [site.key,(art:SiteArt)=>build(art,key,site.footprintHeights![0])];
})) as Record<NorthDistrictKey,(art:SiteArt)=>Generator<void>>;
