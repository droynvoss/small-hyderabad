import {boundary,treeBelt} from './cantonment-landscape';
import {createPedestrians} from './site-pedestrians';
import type {SiteCoverage} from './site-detail-fade';
import type {CitySite} from './city-site-places';
import {gable,yard} from './heritage-district-kit';
import {parkedCar} from './saidabad-art';
import type {MapPoint} from './transit-data';
import {aocElephant,type MarredpallyKey} from './marredpally-places';
import {frame,oval,type Ring,type SiteArt,type Point3} from './site-model-kit';
import {edgeFacing,facadeMark,poleLight,roofEdge,walls} from './hitec-facade';
import {block,glazedLevel,lettering,roof} from './streetscape-model-kit';

const chalk='#e7e4cb';

function railFence(art:SiteArt,p:Ring,height:number,color:string) {
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],[a,b]=p[i];
    const count=Math.ceil(Math.hypot(a-x,b-z)/.73);
    let last:Point3|undefined;
    for(let k=0;k<=count;k++){
      const t=k/count,px=x+(a-x)*t,pz=z+(b-z)*t,y=art.floor(px,pz);
      const tip:Point3=[px,y+height,pz];
      art.cylinder(px,pz,.017,height,y,color,5);
      if(last){
        art.beam(last,tip,.024,color);
        if(height<.8)art.beam([last[0],last[1]-height*.64,last[2]],[px,y+height*.36,pz],.016,color);
      }
      last=tip;
    }
  }
}

function* cricket(art:SiteArt) {
  // Keep the side gate, playing square and practice bays in the same
  // orientation. The service lane runs just outside the west fence.
  const q=yard(art,464.36,-401.1,.38);
  const fence:Ring=[q.at(-2.84,-.94),q.at(-2.84,-3.75),q.at(3.14,-3.4),
    q.at(3.5,1.4),q.at(3.68,3.88),q.at(-2.84,3.88),q.at(-2.84,-.05)];
  art.grade(fence,.049,'#b29e7b');
  railFence(art,fence,.32,'#607665');
  art.path([q.at(-3.02,-.5),q.at(-2.68,-.5),q.at(-2.68,3.55)],.19,.078,'#d2b894');
  const outfield=oval(...q.at(.02,-.94),2.55,2.46,48,-q.turn);
  art.grade(outfield,.074,'#738957');
  const rope=oval(...q.at(.02,-.94),2.45,2.36,48,-q.turn);
  art.path([...rope,rope[0]],.017,.084,'#dad4ac');
  art.grade(q.rectangle(0,-.94,.72,2.4),.088,'#bb9569');
  for(const sign of [-1,1]){
    const v=-.94+sign*1.006;
    for(const line of [v,v-sign*.122])art.path([q.at(-.27,line),q.at(.27,line)],.017,.104,chalk);
    for(const u of [-.038,0,.038]){
      const [x,z]=q.at(u,v);
      art.cylinder(x,z,.009,.081,art.floor(x,z)+.105,chalk,5);
    }
  }
  yield;
  // The five lanes open towards the outfield and share six mesh dividers.
  const first=-2.35,spacing=.68,front=1.68,back=3.67;
  for(let lane=0;lane<5;lane++){
    const u=first+(lane+.5)*spacing;
    art.grade(q.rectangle(u,(front+back)/2,spacing-.048,back-front),.085,lane%2?'#af8459':'#bf9668');
    art.path([q.at(u-.245,back-.34),q.at(u+.245,back-.34)],.019,.10,chalk);
    for(const offset of [-.034,0,.034]){
      const [x,z]=q.at(u+offset,back-.21);
      art.cylinder(x,z,.008,.078,art.floor(x,z)+.09,chalk,5);
    }
  }
  function net(a:MapPoint,b:MapPoint){
    railFence(art,[a,b],.52,'#345d50');
    for(const h of [.102,.28,.36,.44])
      art.beam([a[0],art.floor(...a)+h,a[1]],[b[0],art.floor(...b)+h,b[1]],.009,'#5a8272');
  }
  for(let i=0;i<=5;i++){
    const u=first+i*spacing;
    net(q.at(u,front),q.at(u,back));
  }
  net(q.at(first,back),q.at(first+5*spacing,back));
  const hut=block(art,{p:[[467.01,-400.41],[467.56,-400.23],[467.86,-401.14],[467.31,-401.32]],h:.38},'#a98869','#958470',[-1,0]);
  roof(art,hut,'#a6a092',false);
  for(const [u,v] of [[-2.61,-3.47],[2.9,-3.16],[3.29,3.52],[-2.55,3.58]])
    poleLight(art,...q.at(u,v),1.12);
}

function* circle(art:SiteArt) {
  const [x,z]=[432.58,-419.27],y=art.floor(x,z);
  art.cylinder(x,z,.57,.075,y,'#bbb4a0',16,.54);
  art.cylinder(x,z,.50,.042,y+.069,'#7e885e',16,.48);
  art.cylinder(x,z,.23,.035,y+.109,'#b6aca0',12);
  art.box(x,z,.24,.22,.19,y+.132,'#8a7770',.28);
  art.box(x,z,.148,.03,.051,y+.229,'#c6a06c',.28);
  art.ellipsoid(x,z,y+.386,.068,.092,.047,'#b39a6f',.28);
  art.ellipsoid(x,z-.012,y+.501,.037,.046,.034,'#b59a6e',.28);
  art.ellipsoid(x-.014,z+.023,y+.423,.076,.019,.047,'#c2ac82',.28);
  railFence(art,[...oval(x,z,.41,.39,14),[x+.41,z]],.15,'#757d74');
}

function* trinity(art:SiteArt) {
  // The developed parcel, frontages, two towers and pool are aligned against
  // Namishree's site plan and the visible breaks in the aerial roof line.
  const podium:Ring=[[427.82,-428.85],[428.17,-429.32],[437.90,-429.65],[438.48,-429.4],
    [438.61,-426.85],[437.96,-426.08],[429.18,-421.90],[428.27,-422.31],[427.93,-423.71]];
  const first:Ring=[[428.84,-428.31],[429.46,-428.69],[432.24,-428.78],[432.36,-427.37],
    [432.81,-426.39],[432.72,-425.20],[432.40,-425.18],[432.34,-423.98],[431.30,-423.80],
    [431.28,-423.40],[429.56,-423.38],[429.48,-424.19],[428.92,-424.27]];
  const second:Ring=[[433.74,-428.86],[436.83,-428.97],[437.02,-428.00],[437.49,-427.91],
    [437.49,-426.67],[436.53,-426.57],[436.49,-425.97],[435.52,-425.82],[434.74,-425.31],
    [433.89,-425.36],[433.55,-426.03],[433.35,-427.25]];
  const marble='#e4e1d7',limestone='#b8a684',screen='#696d67',trim='#c9b89b';
  const base=block(art,{p:podium,h:1.03},'#716559','#ada491',[.50,.87]);
  const {front,grade:y,top:deck}=base;
  for(const face of base.faces){
    if(face.length<.8)continue;
    const street=face.nx*.50+face.nz*.87>.24;
    const bays=Math.max(2,Math.round(face.length/1.08));
    for(let bay=0;bay<bays;bay++){
      const a=(bay+.07)/bays,b=(bay+.93)/bays;
      for(let level=0;level<2;level++){
        const low=y+.08+level*.392,high=low+.324;
        face.panel(a,b,low,high,trim,'solid',.052);
        face.panel(a+.012/bays,b-.012/bays,low+.025,high-.026,street?'#576c70':'#6c6e65','glass',.066);
        if(street){
          for(let pane=1;pane<4;pane++){
            const u=a+(b-a)*pane/4;
            face.panel(u-.0036/bays,u+.0036/bays,low+.029,high-.029,'#d0c6b7','metal',.072);
          }
          const pane=a+(b-a)*(.26+(bay%2)*.23);
          face.panel(pane,pane+(b-a)*.30,low+.06,high-.045,level===0?'#ebcf9b':'#dfc298','window-light',.078);
          face.ledge(a,b,low-.012,low+.008,.105,'#aba398');
        }
      }
      face.ledge((bay+.01)/bays,(bay+.055)/bays,y+.04,y+.92,.129,'#a9967d');
    }
    face.ledge(.014,.986,y+.440,y+.480,.102,'#b7a78d');
    face.ledge(.014,.986,y+.869,y+.98,.108,'#95826d');
    if(street)face.ledge(.013,.987,y+.988,y+1.056,.163,'#cdc0a7');
  }
  lettering(front,'ZUDIO',y+.762,'#f1eee7',.037,.33,.091);
  lettering(front,'STYLE UNION',y+.759,'#ede5d7',.034,.72,.091);
  lettering(front,'TRINITY',y+.917,'#e2cb9a',.035,.52,.121);
  for(let level=0;level<3;level++)front.ledge(.23,.86,y+.014+level*.021,y+.035+level*.021,.236-level*.041,'#bab0a2');
  const [doorX,,doorZ]=front.point(.58,y,.21);
  art.path([[doorX,doorZ],[434.77,-423.65],[434.63,-423.19]],.63,.052,'#beb3a0');
  art.path([[438.61,-428.51],[438.82,-427.58],[438.61,-426.89]],.44,.079,'#a19d91');
  yield;

  const pool:Ring=[[437.52,-428.61],[438.22,-428.65],[438.27,-426.93],[437.57,-426.90]];
  const tiles:Ring=[[437.37,-428.74],[438.36,-428.79],[438.41,-426.69],[437.46,-426.65]];
  art.prism(tiles,deck,.028,'#c5bcab','#b3b0a2',[pool]);
  art.water(pool,0,'#4a9db2',[],deck+.015);
  roofEdge(art,pool,deck+.032,'#dfd6bc',.058);
  const gardenBeds:Ring[]=[
    [[428.90,-423.44],[429.85,-423.51],[430.39,-422.48],[429.16,-422.36]],
    [[433.22,-425.88],[433.62,-425.87],[434.03,-424.13],[433.38,-423.83]],
    [[435.61,-425.58],[436.28,-426.34],[437.48,-426.39],[437.03,-425.79],[435.58,-425.03]],
    [[428.24,-427.28],[428.67,-427.32],[428.72,-424.40],[428.35,-424.51]],
  ];
  for(const [bed,outline] of gardenBeds.entries())art.prism(outline,deck,.048,'#b0a287',bed%2?'#7e8b60':'#879365');
  for(const [x,z,r] of [[430.17,-423.16,.21],[432.67,-424.47,.23],[434.19,-424.92,.28],[436.62,-425.81,.22],
    [437.36,-426.51,.24],[438.22,-426.81,.14],[428.50,-425.30,.14],[428.47,-426.47,.14]]){
    art.cylinder(x,z,.024,.23,deck+.04,'#8e785d',6);
    art.rock(x,z,r,r*.78,deck+.22,'#74855b',x*.84);
    art.ellipsoid(x+r*.32,z,deck+.34,r*.48,r*.47,r*.57,'#84965b');
  }
  roofEdge(art,podium,deck+.067,'#c4b89f',.081);
  yield;

  for(const [index,ring] of [first,second].entries()){
    const floorStep=.324,floors=14,baseY=deck+.075,top=baseY+floors*floorStep+.14;
    art.prism(ring,deck,top-deck,marble,'#cbc5b6');
    const faces=walls(art,ring);
    const road=edgeFacing(faces,.44,.90);
    const longSide=edgeFacing(faces,-1,0);
    for(const face of faces){
      if(face.length<.36)continue;
      const main=face===road||face===longSide||face.nx>.65;
      const core=main?.16:.105;
      const hasBalcony=main&&face.length>1.28;
      for(let level=0;level<floors;level++){
        const low=baseY+level*floorStep;
        for(const [a,b] of main?[[.075,.392],[.618,.918]]:[[.16,.32],[.44,.56],[.68,.84]]){
          face.panel(a,b,low+.078,low+.249,'#626960','glass',.020);
          if((level*11+index*4+Math.floor(a*100))%9<2)face.panel(a+.013,b-.013,low+.09,low+.238,'#ddc58f','window-light',.026);
          if(hasBalcony){
            face.ledge(a-.023,b+.020,low+.049,low+.081,.164,marble);
            face.panel(a-.005,b+.005,low+.087,low+.139,'#a6a9a1','metal',.154);
            face.ledge(a-.015,b+.017,low+.267,low+.293,.118,'#dbd6c9');
          }
          if(main)face.panel((a+b)*.5,(a+b)*.5+.012,low+.075,low+.253,'#949181','metal',.027);
        }
        if(main)face.panel(.47,.53,low+.094,low+.199,'#53615c','glass',.024);
        face.panel(.026,.974,low+.016,low+.032,'#c1bfb2','solid');
        if(level%2===1)yield;
      }
      if(main){
        face.ledge(.414,.414+core,baseY-.045,top+.09,.066,face===road?limestone:screen);
        for(let i=0;i<28;i++){
          const low=baseY+i*.155;
          face.panel(.427,.414+core-.011,low,low+.019,face===road?'#8b7e66':'#a2a397','metal',.071);
        }
        face.ledge(.038,.061,baseY-.045,top+.08,.073,index%2?'#bdb2a0':'#c8bdac');
      }
    }
    lettering(road,'TRINITY',top-.37,'#ece1cb',.029,.49,.083,false);
    roofEdge(art,ring,top+.066,marble,.089);
    const axis=frame(ring);
    for(const [u,v] of [[-.53,.24],[.47,-.54],[1.16,.63]]){
      const [x,z]=axis.at(u,v);
      art.box(x,z,.42,.42,.20,top,'#aaa497',axis.angle);
      art.box(x,z,.46,.46,.043,top+.19,'#c2b9a5',axis.angle);
    }
    for(const [u,v,w,d] of [[-.66,-.59,.58,.50],[.67,.65,.58,.56],[-.62,.68,.48,.54],[.73,-.52,.68,.43]]){
      const [x,z]=axis.at(u,v);
      art.box(x,z,w,d,.055,top+.012,'#978c70',axis.angle);
      art.box(x,z,w-.053,d-.058,.016,top+.067,'#849364',axis.angle);
    }
    yield;
  }
}


function* srilaRetail(art:SiteArt,wing:Ring,limestone:string,trim:string){
  const shop=block(art,{p:wing,h:2.96},limestone,'#b9aa91',[-.97,-.24]);
  const window='#404f54',recess='#514e42';
  const {front:face,grade:y}=shop;
  const retail=face,frontAngle=Math.atan2(face.nx,face.nz);
  for(const t of [.035,.265,.553,.787,.962]){
    retail.ledge(t-.014,t+.014,y+.053,y+.806,.21,trim);
    for(let fluting=-1;fluting<=1;fluting++){
      const u=t+fluting*.0061;
      retail.panel(u-.0014,u+.0014,y+.11,y+.754,'#b0a085','solid',.216);
    }
  }
  for(const [a,b] of [[.051,.252],[.279,.539],[.568,.773],[.802,.947]]){
    retail.panel(a,b,y+.071,y+.489,'#565750','glass',.054);
    retail.panel(a,b,y+.546,y+.791,'#364d5b','glass',.06);
    for(let j=0;j<5;j++){
      const left=a+(b-a)*j/5;
      retail.panel(left+.009,left+(b-a)*.18,y+.103,y+.444,'#889575','glass',.067);
      if(j<4)retail.panel(left+.012,left+(b-a)*.168,y+.114,y+.431,'#f9d58d','window-light',.073);
    }
  }
  retail.ledge(.023,.982,y+.423,y+.565,.255,'#254d77');
  retail.ledge(.038,.967,y+.788,y+.872,.273,'#b6402f');
  lettering(retail,'RATNADEEP SELECT',y+.496,'#eeeadd',.043,.525,.263,true);
  lettering(retail,'GNX FITNESS',y+.827,'#f5ebda',.027,.50,.279,true);
  const stepDepth=.33;
  for(let step=0;step<3;step++){
    retail.ledge(.33,.71,y+.012+step*.025,y+.041+step*.025,stepDepth-step*.061,'#56564f');
  }
  yield;

  const base=y+.91,step=.282;
  for(const [level,low] of Array.from({length:6},(_,i)=>[i,base+i*step])){
    const openingTop=low+.233;
    face.panel(.334,.654,low+.04,openingTop,recess,'solid',.026);
    face.ledge(.309,.686,low+.012,low+.072,level>=4?.235:.30,trim);
    face.ledge(.309,.686,openingTop,openingTop+.048,.28,trim);
    for(const t of [.31,.667])face.ledge(t,t+.021,low+.07,openingTop,.282,trim);
    const glazing=level===4;
    if(glazing){
      for(let windowBay=0;windowBay<6;windowBay++){
        const a=.342+windowBay*.050;
        face.panel(a,a+.047,low+.083,openingTop-.017,'#5d6155','glass',.195);
        if(windowBay===1||windowBay===4)face.panel(a+.002,a+.045,low+.101,openingTop-.039,'#e8c99a','window-light',.201);
      }
    }else{
      for(let bar=0;bar<4;bar++)face.panel(.338,.653,low+.082+bar*.022,low+.09+bar*.022,
        level===0?trim:'#596b6a','metal',.268);
      for(const baluster of [.355,.407,.467,.526,.587,.641])
        face.panel(baluster-.0035,baluster+.0035,low+.062,low+.159,level===0?trim:'#657478','metal',.273);
      if(level===2||level===3)face.panel(.385,.628,low+.13,openingTop-.034,'#666450','glass',.032);
    }

    for(const t of [.174,.809]){
      const [wx,,wz]=face.point(t,low,.025);
      if(level===2||level===4||level===5)art.arch(wx,wz,low+.072,face.length*.115,.190,frontAngle,recess,false);
      else face.panel(t-.055,t+.055,low+.068,low+.228,recess,'solid',.029);
      face.panel(t-.043,t+.042,low+.080,low+.197,window,'glass',.044);
      for(const f of [-.042,-.014,.014,.042])
        face.panel(t+f-.0019,t+f+.0019,low+.078,low+.194,'#a19b88','metal',.052);
      face.ledge(t-.063,t+.063,low+.042,low+.063,.097,trim);
      if(level===1||level===4)face.panel(t-.04,t+.04,low+.083,low+.187,'#bfab83','window-light',.055);
    }
    const [a,b,c]=[face.point(.73,low+.07,.038),face.point(.765,low+.07,.038),face.point(.747,low+.194,.038)];
    art.surface([a,b,c],'#8b8069');
    art.surface([face.point(.735,low+.081,.041),face.point(.760,low+.081,.041),face.point(.747,low+.171,.041)],'#494d42');
    face.ledge(.021,.313,low+.02,low+.033,.027,'#baa684');
    face.ledge(.683,.973,low+.02,low+.033,.027,'#baa684');
    yield;
  }
  const crown=y+2.625;
  for(const offset of [0,.069,.102])face.ledge(.014,.984,crown+offset,crown+offset+.042,.15+offset*.45,trim);
  for(let i=1;i<37;i++){
    const t=i/38;
    face.ledge(t-.007,t+.007,crown+.003,crown+.041,.167,'#ad9b7d');
  }
  for(const t of [.327,.665]){
    const [a,,b]=face.point(t,crown,.227);
    art.taperedRod([a,crown-.14,b],[a,crown+.27,b],.069,.052,trim,12);
    art.box(a,b,.164,.14,.043,crown+.25,trim,frontAngle);
  }
  for(let i=0;i<26;i++){
    const t=.306+i*.0144,mid=t+.0072;
    const notch=Math.max(0,1-(Math.abs(mid-.365)/.037)**2,1-(Math.abs(mid-.627)/.036)**2);
    face.ledge(t,t+.0144,crown+.28,crown+.423-.109*Math.sqrt(notch),.262,trim);
  }
  const [ax,,az]=face.point(.497,crown,.093);
  art.arch(ax,az,crown-.071,face.length*.343,.338,frontAngle,'#454d45',false,'glass');
  face.ledge(.307,.685,crown+.243,crown+.284,.286,'#e6d0aa');

  for(const side of shop.faces){
    if(side===face||side.length<.55)continue;
    for(let floor=0;floor<6;floor++){
      const low=base+floor*step;
      glazedLevel(side,floor,low,low+.237,{band:'punched',
        colors:['#596760','#69756e','#76796d'],frame:'#cbb899',pitch:.70});
    }
  }
  roof(art,shop,'#c6b597');
  const [entryX,,entryZ]=retail.point(.52,y,.19);
  art.path([[entryX,entryZ],[446.66,-424.82],[446.44,-424.89]],.36,.056,'#a7a08d');
}

function* srila(art:SiteArt){
  const lowerShell:Ring=[[452.48,-422.74],[458.00,-421.68],[458.74,-422.45],[459.17,-426.48],
    [453.46,-427.57],[452.59,-426.77]];
  // Aerial rooflines show two rear wings and a recessed terrace between the four roof gardens.
  const streetWing:Ring=[[452.48,-422.74],[458.00,-421.68],[458.74,-422.45],[458.94,-423.81],
    [456.95,-424.19],[456.84,-423.70],[454.79,-424.09],[454.89,-424.57],[452.71,-424.98]];
  const rearWings:Ring[]=[
    [[452.78,-425.34],[453.02,-426.98],[453.49,-427.51],[455.31,-427.17],
      [455.15,-426.24],[454.73,-426.32],[454.54,-425.02]],
    [[455.92,-427.05],[459.04,-426.48],[458.99,-424.26],[457.19,-424.60],
      [457.30,-425.43],[455.73,-425.73]],
  ];
  const wing:Ring=[[447.42,-425.70],[451.86,-424.91],[451.40,-422.98],[446.92,-423.83]];
  const limestone='#d0bb99',trim='#e2cfaf';
  const y=block(art,{p:lowerShell,h:2.53},limestone,'#b0a998',[.19,.98]).grade;
  const terrace=y+2.53,streetRoof=y+3.41,storey=.355;
  yield* srilaRetail(art,wing,limestone,trim);
  art.prism(streetWing,terrace,streetRoof-terrace,limestone,'#a99e88');
  for(const [ring,base,levels] of [[lowerShell,y+.70,5],[streetWing,terrace+.055,2]] as const){
    const upper=ring===streetWing;
    for(const face of walls(art,ring)){
      if(face.length<.65)continue;
      for(let level=0;level<levels;level++){
        const low=base+level*storey;
        glazedLevel(face,level,low,low+.279,{band:'punched',
          colors:['#4e5e59','#68726a','#505957'],frame:'#b5a88c',pitch:.78});
        face.ledge(.07,.93,low-.019,low+.031,.077,trim);
        if(face.length<1.9||!upper&&level===0)continue;
        for(const t of [.25,.70]){
          face.ledge(t-.097,t+.097,low+.013,low+.049,.158,trim);
          face.panel(t-.085,t+.085,low+.051,low+.126,'#69776a','metal',.140);
        }
      }
      if(!upper)face.panel(.02,.98,y+.11,y+.43,'#9b957f','solid');
    }
    yield;
  }
  roofEdge(art,streetWing,streetRoof+.047,'#c6b394',.078);
  for(const [wingIndex,ring] of rearWings.entries()){
    const top=y+(wingIndex===0?3.36:3.41);
    art.prism(ring,terrace,top-terrace,limestone,'#aaa18d');
    roofEdge(art,ring,top+.035,'#cbbb9e',.075);
    for(const side of walls(art,ring)){
      if(side.length<.65)continue;
      for(let floor=0;floor<2;floor++){
        const low=terrace+.055+floor*storey;
        glazedLevel(side,floor,low,low+.305,{band:'punched',
          colors:['#465654','#526460','#6e7567'],frame:'#ac9d7f',pitch:.67});
        side.ledge(.025,.975,low,low+.052,.093,trim);
      }
    }
    yield;
  }
  // The light roofs sit by the corners of the paved central terrace.
  const roofGardens=[
    {x:453.85,z:-426.83,w:1.42,d:.90,base:y+3.36,core:[454.67,-426.12]},
    {x:457.95,z:-426.07,w:1.48,d:.90,base:y+3.41,core:[456.66,-425.93]},
    {x:453.42,z:-423.22,w:1.42,d:.63,base:streetRoof,core:[454.26,-424.32]},
    {x:457.27,z:-422.55,w:1.56,d:.60,base:streetRoof,core:[456.19,-424.02]},
  ];
  const gardenAngle=-Math.atan2(1.06,5.52);
  for(const {x,z,w,d,base,core:[a,b]} of roofGardens){
    art.box(x,z,w,d,.041,base,'#65715a',gardenAngle);
    art.box(x,z,w*.55,d*.68,.048,base+.04,'#a09b87',gardenAngle);
    art.box(a,b,.57,.51,base-terrace+.12,terrace,'#bcb29e',gardenAngle);
    art.box(a,b,.61,.55,.048,base+.119,'#efe5cf',gardenAngle);
  }
  art.box(455.46,-425.26,1.03,.72,.10,terrace,'#97988a',-.71);
  art.box(455.48,-425.27,.54,.41,.065,terrace+.10,'#bdb5a3',-.71);
  // The side walkway links the western wing to the main building above the driveway.
  const bridgeFrom:Point3=[451.52,y+1.20,-424.66],bridgeTo:Point3=[452.71,y+1.20,-424.44];
  art.beam(bridgeFrom,bridgeTo,.24,'#b5a58a',.077);
  for(const offset of [-.13,.13]){
    art.beam([bridgeFrom[0],y+1.31,bridgeFrom[2]+offset],
      [bridgeTo[0],y+1.31,bridgeTo[2]+offset],.028,trim);
  }

  art.grade([[447.42,-425.70],[446.92,-423.83],[446.56,-423.91],[447.05,-425.79]],.055,'#aca28f');
}

function* thapar(art:SiteArt) {
  const x=504.62,z=-573.29;
  const ring=(offset:number)=>oval(x,z,6.45+offset,7.4+offset,64,.09);
  const track=ring(0),inside=ring(-.68);
  art.grade(track,.042,'#b49472',[inside]);
  art.grade(inside,.049,'#8a885e');
  for(let i=0;i<=5;i++){
    const stripe=ring(-.035-i*.122);
    art.path([...stripe,stripe[0]],.015,.061,'#e1caaa');
  }
  const fence=ring(.36);
  boundary(art,fence.slice(3),.2);
  const gate=yard(art,511.5,-573.29,Math.PI/2),y=gate.grade(0,0);
  for(const u of [-1.05,1.05])gate.box(u,0,.16,.2,.51,y,'#c4bdad');
  gate.box(0,0,2.26,.19,.17,y+.49,'#e6ceb0');
  lettering(walls(art,gate.rectangle(0,0,2.26,.19))[0],'THAPAR STADIUM',y+.574,'#534644',.025,.5,.017,false);
  boundary(art,[fence[3],gate.at(1.05,0)],.2);
  boundary(art,[fence[63],gate.at(-1.05,0)],.2);
  art.path([[511.11,z],[513.8,z],[515.18,-573.91],[517.06,-573.05]],.49,.052,'#c9b994');
  yield;
  // Stepped spectator terraces follow the outer edge, leaving all lanes clear.
  for(const start of [7,18,29,43,49]){
    for(let n=start;n<start+4;n++){
      const a=fence[n],b=fence[n+1],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const bay=yard(art,(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0]));
      const base=bay.grade(0,0);
      for(let t=0;t<4;t++){
        const d=-.15-t*.16;
        bay.box(0,d,length+t*.015,.16,.23+.067*t,base-.06,'#b0a28c');
        bay.box(0,d,length-.03,.11,.042,base+.17+.067*t,n<43?'#506e8e':'#bb8f62');
      }
    }
  }
  for(const [u,v,turn,paint] of [[501.67,-581.55,-.31,'#ac5644'],[506.64,-582.16,.08,'#536f91']] as const){
    const p=yard(art,u,v,turn),base=p.grade(0,0);
    p.box(0,-.43,2.21,.33,.61,base,'#d9caad');
    for(let i=-2;i<=2;i++)p.box(i*.53,.37,.054,.054,.62,base,'#eee0bf');
    gable(art,p,0,0,2.36,1.28,base+.6,.23,paint,'#855949',.14);
  }
  yield* treeBelt(art,'stadium');
}

function* football(art:SiteArt) {
  const hockey=yard(art,515.29,-587.35,-.19);
  art.grade(hockey.rectangle(0,0,10.9,6.5),.04,'#a09271');
  const pitch=hockey.rectangle(0,0,9.14,5.5);
  art.path([...pitch,pitch[0]],.022,.059,chalk);
  for(const u of [-2.29,0,2.29])art.path([hockey.at(u,-2.75),hockey.at(u,2.75)],.02,.059,chalk);
  for(const side of [-1,1]){
    const arc=Array.from({length:25},(_,i)=>{
      const t=i*Math.PI/24;
      return hockey.at(side*(4.57-1.46*Math.sin(t)),1.46*Math.cos(t)+(i<12?.18:-.18));
    });
    art.path(arc,.021,.059,chalk);
    hockey.box(side*4.68,0,.18,.38,.2,hockey.grade(side*4.68,0)+.04,'#d0c3a0');
  }
  yield;
  const x=534.8,z=-591.6,a=-1.08;
  const c=Math.cos(a),s=Math.sin(a);
  const at=(u:number,v:number):MapPoint=>[x+u*c-v*s,z+u*s+v*c];
  const rect=(u:number,v:number,w:number,d:number):Ring=>[at(u-w/2,v-d/2),at(u+w/2,v-d/2),at(u+w/2,v+d/2),at(u-w/2,v+d/2)];
  const paint=(p:Ring)=>art.path([...p,p[0]],.025,.071,'#e0d8bc');
  art.grade(rect(0,0,10.36,6.08),.040,'#9f8c67');
  art.grade(rect(0,0,9.10,5.66),.051,'#85845c');
  for(let j=0;j<6;j++)art.grade(rect((j-2.5)*1.49,0,1.49,5.42),.057,j%2?'#878762':'#80865e');
  paint(rect(0,0,8.98,5.40));
  const center=oval(x,z,.66,.66,22);
  paint(center);
  art.path([at(0,-2.70),at(0,2.70)],.024,.071,chalk);
  for(const end of [-1,1]){
    paint(rect(end*4.04,0,.89,2.28));
    paint(rect(end*4.30,0,.36,1.38));
    const [px,pz]=at(end*4.51,0);
    const ground=art.floor(px,pz)+.073;
    const upright=(u:number,v:number,y:number):Point3=>{
      const [a,b]=at(u,v);return [a,ground+y,b];
    };
    for(const v of [-.34,.34])
      art.beam(upright(end*4.51,v,.06),upright(end*4.51,v,.32),.027,chalk);
    art.beam(upright(end*4.51,-.35,.32),upright(end*4.51,.35,.32),.024,chalk);
  }
  for(const ground of [hockey,yard(art,x,z,a)]){
    const p=ground.rectangle(0,0,11.25,6.81);
    railFence(art,[ground.at(-.54,-3.405),p[0],p[3],p[2],p[1],ground.at(.54,-3.405)],.23,'#636d55');
  }
  yield* treeBelt(art,'pitches');
}

function* elephant(art:SiteArt) {
  const {center:[x,z],plinth,bearing}=aocElephant,y=art.floor(x,z);
  art.box(x,z,.53,.91,.13,y,'#928671',bearing);
  art.box(x,z,.48,.83,plinth-.12,y+.12,'#b4aa98',bearing);
  yield;
}

const stations={
  sangeet:{
    // The south-east corner is cut back above the SD Road driveway.
    roof:[[425.44,-403.13],[428.69,-402.58],[428.43,-401.04],[427.62,-401.18],[427.52,-400.56],[425.07,-400.98]] as Ring,
    yard:[[424.64,-403.72],[428.91,-403.00],[428.49,-399.68],[423.98,-400.32]] as Ring,
    access:[[[424.23,-399.70],[424.57,-400.91]],[[428.02,-399.15],[428.23,-400.63]],[[428.41,-401.67],[429.32,-401.53]]] as Ring[],
  },
  pearl:{
    roof:[[467.41,-388.71],[465.28,-389.45],[464.65,-387.61],[466.78,-386.87]] as Ring,
    yard:[[463.66,-387.51],[465.2,-391.31],[468.51,-389.64],[467.39,-385.76]] as Ring,
    access:[[[463.77,-386.42],[464.52,-387.67]],[[466.82,-385.06],[467.35,-386.89]]] as Ring[],
    rear:[466.65,-389.99] as MapPoint,
  },
};

function* sangeetBays(art:SiteArt,y:number,f:ReturnType<typeof frame>){
  const q=yard(art,f.x,f.z,-f.angle);
  const blue='#135492',gold='#ffc737',white='#e8ebe4';
  railFence(art,[[424.21,-401.48],[424.68,-403.68],[428.89,-402.97],[428.76,-402.23]],.26,'#53636a');
  const office=block(art,{p:q.rectangle(-.33,-1.354,1.51,.355),h:.47},white,'#a3aaab',[-.16,.99]);
  office.front.ledge(.01,.99,office.top-.119,office.top,.046,blue);
  lettering(office.front,'SERVICE',office.top-.06,white,.017,.5,.052);
  for(const t of [.19,.48,.78]){
    office.front.panel(t-.119,t+.119,office.grade+.114,office.top-.143,'#405666','glass',.025);
    office.front.panel(t-.097,t+.097,office.grade+.15,office.top-.156,'#ecd8a9','window-light',.032);
  }
  // Light strips follow the cutback over the side driveway.
  for(let i=-2;i<=2;i++){
    const u=i*.66,d=u>.79?1.45:2.07;
    q.box(u,-1.037+d/2,.047,d,.016,y+.594,white);
  }
  const sign=yard(art,427.44,-400.11,q.turn),base=sign.grade(0,0)+.071;
  sign.box(0,0,.63,.187,.089,base,'#a89978');
  sign.box(0,0,.50,.114,1.09,base+.086,blue);
  sign.box(0,0,.52,.13,.058,base+1.163,gold,'lamp');
  const fascia=edgeFacing(walls(art,sign.rectangle(0,0,.50,.115)),-.16,1);
  fascia.panel(.04,.96,base+.777,base+1.15,gold,'lamp',.012);
  facadeMark(fascia,'BP',.5,base+.966,.344,.352,.023,blue,false,'BHARAT PETROLEUM EMBLEM');
  for(const [i,name] of ['PETROL','DIESEL','SPEED'].entries()){
    const h=base+.644-i*.166;
    lettering(fascia,name,h,i===2?gold:white,.016,.50,.019);
    fascia.panel(.1,.9,h-.084,h-.071,white,'solid',.015);
  }
  art.glow(427.44,-400.11,base+1.05,1.3,2.6);
  yield;
  for(const u of [-1.22,-.64,.59,1.18]){
    const v=u>0?.33:.56;
    for(const side of [-1,1]){
      const a=u+side*.044;
      art.beam(q.point(a,v,q.grade(a,v)+.083),q.point(u,v+.11,q.grade(u,v+.11)+.083),.018,white);
    }
    q.box(u,v-.047,.018,.154,.01,q.grade(u,v)+.073,white);
  }
  for(const [u,v] of [[-1.48,-.65],[-.39,-.65],[.39,-.65],[1.48,-.65],[-.39,.91],[.39,.91]]){
    q.box(u,v,.23,.093,.02,y+.465,'#fff5d6','lamp');
  }
  for(const [u,v] of [[-.96,.56],[.96,.39],[-.96,-.56],[.96,-.56]]){
    const base=q.grade(u,v)+.07;
    art.cylinder(...q.at(u,v),.027,.142,base,gold,8);
    art.cylinder(...q.at(u,v),.028,.041,base+.069,blue,8);
  }
  parkedCar(art,...q.at(-.59,.075),q.turn+Math.PI/2,'#c1cdce');
  parkedCar(art,...q.at(1.33,.96),q.turn+Math.PI/2,'#9a4542');
  for(let i=0;i<4;i++){
    const u=-1.56+.19*i,v=1.335,base=q.grade(u,v)+.07;
    for(const d of [-.078,.078])art.ellipsoid(...q.at(u,v+d),base+.029,.016,.032,.033,'#343a40',q.angle);
    q.box(u,v,.07,.14,.052,base+.046,i%2?blue:'#aa4536');
    q.box(u,v-.03,.063,.084,.019,base+.095,'#353837');
    q.box(u,v+.067,.097,.021,.018,base+.114,'#879290');
  }
  for(let i=0;i<6;i++)q.box(-1.66+.19*i,1.34,.012,.29,.008,q.grade(-1.66+.19*i,1.34)+.071,white);
}

export function forecourtActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.key!=='marredpally:sangeet-fuel')return;
  const f=frame(stations.sangeet.roof);
  const visitors=createPedestrians(art,site.center,coverage,[
    {path:[f.at(-1.86,1.08),f.at(-1.83,-.86),f.at(-1.43,-1.04),f.at(-.36,-1.04)],count:3,speed:.107,offset:.079},
    {path:[f.at(-.65,1.44),f.at(.23,1.46),f.at(.63,1.46)],count:2,speed:.092,offset:.077},
  ]);
  return {...visitors,maxSpan:44};
}

function* fuel(art:SiteArt,location:keyof typeof stations) {
  const spec=stations[location],f=frame(spec.roof);
  const y=Math.max(...spec.roof.map(p=>art.floor(...p)));
  art.grade(spec.yard,.068,'#a29f91');
  for(const points of spec.access)art.path(points,.57,.091,'#a8a79c');
  if(location==='sangeet')yield* sangeetBays(art,y,f);
  else{
    const q=yard(art,f.x,f.z,-f.angle);
    railFence(art,[[464.53,-389.69],[465.2,-391.31],[468.51,-389.64],[467.85,-387.41]],.21,'#425962');
    // Two dispenser islands flank the mapped service loop.
    const sign=yard(art,466.42,-386.46,.405),foot=sign.grade(0,0)+.068;
    sign.box(0,0,.36,.121,.91,foot,'#24538a');
    sign.box(0,0,.38,.13,.061,foot+.86,'#f0bd37');
    for(let i=0;i<3;i++)sign.box(0,.068,.247,.022,.038,foot+.29+i*.096,i===2?'#ffe264':'#ecebdd','lamp');
    const logo=walls(art,sign.rectangle(0,0,.36,.122))[2];
    facadeMark(logo,'BP',.5,foot+.713,.275,.272,.027,'#ffe175',true,'BHARAT PETROLEUM EMBLEM');
    for(const s of [-1,1]){
      const [x,z]=q.at(s*.899,-.62);
      art.glow(x,z,y+.437,1.62,2.85);
      q.box(s*.899,-.62,.25,.065,.021,y+.469,'#fff5df','lamp');
      const [u,v]=q.at(s*.644,.44);
      art.cylinder(u,v,.029,.143,art.floor(u,v)+.067,'#bc4739',8);
    }
    for(let i=0;i<5;i++)q.box(0,i*.354-.71,2.18,.022,.018,y+.593,'#aaa89e');
    parkedCar(art,...q.at(.12,-.37),q.turn+1.57,'#b3c1bc');
    const [a,b]=stations.pearl.rear,base=art.floor(a,b)+.069;
    art.box(a,b,.65,.43,.32,base,'#b8ac95',f.angle);
    art.box(a,b,.69,.47,.06,base+.31,'#9ea4a1',f.angle);
    yield;
  }
  art.prism(spec.roof,y+.49,.103,'#1f557e','#d9d8ce');
  const faces=walls(art,spec.roof);
  // Canopy fascia sits above the open bays.
  for(const face of faces)face.ledge(.0,1,y+.573,y+.608,.044,'#e8bf45');
  const front=edgeFacing(faces,-.36,.94);
  if(location==='sangeet'){
    for(const face of faces)face.ledge(.0,1,y+.476,y+.5,.036,'#fae1a3');
    const side=edgeFacing(faces,1,.16);
    facadeMark(side,'BHARAT',.5,y+.533,.18,.112,.045,'#fff9d6',true,'BHARAT PETROLEUM EMBLEM');
  }
  facadeMark(front,'BP',.225,y+.533,.12,.102,.045,'#fff9d6',true,'BHARAT PETROLEUM EMBLEM');
  lettering(front,'Bharat Petroleum',y+.533,'#fff9d6',.015,.56,.045,true);
  for(const u of [-.29,.29]){
    const [px,pz]=f.at(u*f.w,0),ground=art.floor(px,pz)+.073;
    art.box(px,pz,.17,.69,.039,ground,'#d1c2a1',f.angle);
    art.box(px,pz,.074,.084,y+.468-ground,ground+.026,'#dedcd0',f.angle);
    for(const v of [-.24,.24]){
      const [a,b]=f.at(u*f.w,v);
      art.box(a,b,.106,.079,.167,ground+.035,'#327696',f.angle);
      art.box(a,b,.082,.086,.072,ground+.13,'#e9ddb7',f.angle);
      art.box(a,b,.067,.093,.03,ground+.145,'#4d5759',f.angle);
      if(location==='sangeet')for(const side of [-1,1]){
        const hose=(du:number,h:number):Point3=>{
          const [x,z]=f.at(u*f.w+side*du,v);
          return [x,ground+h,z];
        };
        art.beam(hose(.045,.18),hose(.088,.067),.009,'#27313a');
        art.beam(hose(.088,.067),hose(.058,.105),.009,'#27313a');
        art.beam(hose(.058,.105),hose(.061,.151),.015,v>0?'#67a052':'#f8bf37');
      }
    }
    const [lx,lz]=f.at(u*f.w,.42);
    art.box(lx,lz,.18,.065,.024,y+.463,'#e8dba7',f.angle,'lamp');
    art.glow(lx,lz,y+.43,2.0,3.1);
  }
}

export const marredpallyBuilders:Record<MarredpallyKey,(art:SiteArt)=>Generator>={
  'marredpally:cricket':cricket,'marredpally:circle':circle,'marredpally:trinity':trinity,'marredpally:srila':srila,
  'marredpally:thapar':thapar,'marredpally:football':football,'marredpally:elephant':elephant,
  'marredpally:sangeet-fuel':art=>fuel(art,'sangeet'),'marredpally:pearl-fuel':art=>fuel(art,'pearl'),
};

