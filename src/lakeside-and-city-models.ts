import { amazonCourt } from './office-courts';
import { doorOn } from './heritage-district-kit';
import type { MapPoint } from './transit-data';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, middle, type Ring, type SiteArt } from './site-model-kit';
import type { LakesideAndCityKey } from './lakeside-and-city-sites';
import { precinct, boulderClub, boulderVillas, golfEdge, infosysGachibowli, isbAcademic, lakesideSurvey } from './boulder-hills-models';

const cream='#e2dac6';
type BuildingKey=Exclude<LakesideAndCityKey,'golf'|'retreat'|'badminton'>;

function sign(face:Wall,caption:string,y:number,inkColor:string,back:string,portion=.90) {
  const pixel=Math.min(.079,face.length*portion/(caption.length*4+3));
  const half=pixel*(caption.length*4+1)/(2*face.length);
  face.panel(.5-half,.5+half,y-pixel*3.2,y+pixel*3.2,back,'solid',.072);
  word(face,caption,.5,y,pixel,inkColor,false,.078);
}

function building(art:SiteArt,key:BuildingKey,part:number,height:number,wall:string,roof:string) {
  const outline=exterior(lakesideSurvey[key][part].p),[x,z]=middle(outline),base=art.floor(x,z)-.07;
  art.prism(outline,base,height+.07,wall,roof);
  const top=base+height+.07,f=frame(outline);
  return {outline,base,top,faces:walls(art,outline),f,x,z};
}

function tables(art:SiteArt,positions:Ring,shade:string) {
  for(const [i,[x,z]] of positions.entries()){
    const y=art.floor(x,z)+.045;
    art.cylinder(x,z,.033,.15,y,'#515956',6);
    art.cylinder(x,z,.13,.022,y+.143,'#b09677',9);
    for(const side of [-1,1]){
      art.box(x+side*.16,z,.075,.082,.043,y+.059,'#968c73');
      art.box(x+side*.203,z,.018,.083,.105,y+.062,'#968c73');
    }
    if(i%2===0){
      art.cylinder(x,z,.012,.32,y+.14,'#77776a',6);
      art.cylinder(x,z,.24,.09,y+.42,shade,8,.045);
    }
  }
}

function* amazon(art:SiteArt) {
  const {outline,base,top,faces,f,x,z}=building(art,'amazon',0,6.62,'#aaaead','#adada2');
  const colors=['#63868f','#718f97','#7096a0','#567682','#77929a'];
  for(const [index,face] of faces.entries()){
    if(face.length<.45)continue;
    const bays=Math.ceil(face.length/.56);
    for(let level=0;level<15;level++){
      const low=base+.29+level*.414;
      face.panel(.008,.992,low+.054,low+.372,colors[(index+level)%colors.length],'glass',.019);
      for(let bay=0;bay<bays;bay++){
        const u=(bay+.07)/bays,v=(bay+.93)/bays;
        if((bay+level*7+index*3)%19<2)face.panel(u,v,low+.11,low+.283,'#ebcc91','lamp',.026);
        face.panel(u,u+Math.min(.05,.033/face.length),low+.045,low+.395,'#99a4a1','metal',.033);
      }
      face.ledge(0,1,low+.362,low+.417,level%4===3?.125:.055,'#c5c3b7');
    }
    if(face.length>3.5&&index%2===0)for(const u of [.06,.89])
      face.ledge(u,u+.055,base+.09,top-.12,.16,'#c1c0b5');
    yield;
  }
  roofEdge(art,outline,top,'#bbb9ae',.092);
  const main=edgeFacing(faces,.54,.84);
  // HYD13 has dark channel letters on a light tiled bay between glass strips.
  main.ledge(.305,.695,top-1.72,top-.038,.135,'#c6bbaa');
  for(let i=1;i<9;i++){
    const u=.305+.39*i/9;
    main.panel(u-.0009,u+.0009,top-1.72,top-.04,'#958d82','solid',.138);
  }
  facadeMark(main,'AMAZON',.5,top-.494,main.length*.343,.55,.148,'#202834',false);
  main.ledge(.18,.61,base+.31,base+.39,.48,'#99998f');
  for(const t of [.21,.38,.58]){
    const [u,,v]=main.point(t,base,.39);
    art.box(u,v,.08,.08,.35,base,'#b3b5ac');
    art.uplight(u,v,2.8,6);
  }
  for(const shift of [-.26,.26]){
    equipment(art,f,shift,0,.83,.59,top+.005,.25);
    const [u,v]=f.at(shift,.22);
    art.box(u,v,2.3,.75,.12,top,'#666d6c',f.angle);
    for(let i=0;i<6;i++){
      const [a,b]=f.at(shift+(i-2.5)*.023,.22);
      art.box(a,b,.24,.57,.027,top+.12,'#4d6573',f.angle);
    }
  }
  yield* amazonCourt(art);
  art.uplight(x,z,4,7);
  yield;
}

function* golf(art:SiteArt) {
  yield* precinct(art,'golf');
  const {areas}=lakesideSurvey.golf;
  let flags=0;
  for(const [index,{p,k}] of areas.entries()){
    const [x,z]=middle(p);
    const spread=Math.max(...p.map(([u,v])=>Math.hypot(u-x,v-z)));
    const sand=k==='sand';
    const color=sand?'#e0cfab':spread>8?['#83a36f','#99b67b','#90b178'][index%3]:'#a9c687';
    art.grade(p,sand?.055:.050,color);
    if(!sand&&spread>9){
      const start=Math.min(...p.map(([x])=>x)),end=Math.max(...p.map(([x])=>x));
      for(let band=start+1.4;band<end-1;band+=2.6){
        const sections:number[]=[];
        for(let i=0;i<p.length;i++){
          const [a,b]=p[i],[c,d]=p[(i+1)%p.length];
          if((a<band)===(c<band))continue;
          sections.push(b+(d-b)*(band-a)/(c-a));
        }
        sections.sort((a,b)=>a-b);
        for(let i=1;i<sections.length;i+=2)if(sections[i]-sections[i-1]>.9)
          art.path([[band,sections[i-1]+.25],[band,sections[i]-.25]],.27,.053,
            index%2?'#a0b882':'#94ae79');
      }
    }
    if(!sand&&spread>=.9&&spread<2.95&&flags<18){
      flags++;
      const y=art.floor(x,z)+.055;
      art.cylinder(x,z,.012,.28,y,'#e3ded0',6);
      art.flag([x,y+.28,z],.135,.10,.10,'pennant','#aa694b');
    }
    yield;
  }
  // Small fixtures are illustrative, outside the mapped play surfaces.
  for(const [x,z,a] of [[-1197,-274,.34],[-1218,-269,.57],[-1200,-232,.47],[-1234,-220,.46],[-1179,-264,.32],[-1253,-249,.65]]){
    const y=art.floor(x,z);
    art.rock(x,z,a,a*.70,y,'#aaa59a',x);
    art.rock(x+a*.85,z-a*.37,a*.66,a*.52,y,'#b4aa9d',z);
  }
  for(const [x,z] of [[-1176,-306],[-1179,-304],[-1203,-274]])poleLight(art,x,z,.82);
}

function* glass(art:SiteArt) {
  const {outline,base,top,faces,f}=building(art,'glass',0,.46,'#a79c8b','#8e8779');
  for(const face of faces){
    if(face.length<.28)continue;
    face.ledge(.02,.98,base+.26,top-.032,.045,'#574d44');
    const count=Math.max(1,Math.floor(face.length/.26));
    for(let i=0;i<count;i++){
      face.panel((i+.07)/count,(i+.92)/count,base+.096,base+.315,i%3?'#708986':'#5a7671','glass',.054);
      if(i%4===0)face.panel((i+.12)/count,(i+.82)/count,base+.105,base+.255,'#e7c27c','lamp',.057);
    }
  }
  roofEdge(art,outline,top,'#978d7d',.036);
  equipment(art,f,.12,.14,.34,.25,top,.11);
  const annex=building(art,'glass',1,.34,'#b5ab97','#aa9a7f');
  roofEdge(art,annex.outline,annex.top,'#777063',.032);
  const front=edgeFacing(faces,.49,.88);
  sign(front,'GLASS ONION',top-.045,'#f4e7c4','#62594d');
  const terrace:Ring=[[-1174.98,-299.69],[-1172.9,-299.93],[-1172.48,-298.52],[-1174.85,-298.21]];
  art.grade(terrace,.051,'#c0ae93');
  tables(art,[[-1174.63,-299.34],[-1174.20,-299.24],[-1173.69,-299.28],[-1173.17,-299.31],
    [-1174.57,-298.73],[-1174.02,-298.70],[-1173.47,-298.75]],'#eee3cd');
  for(const [u,v] of [terrace[2],terrace[3]]){poleLight(art,u,v,.38);art.uplight(u,v,1.4,4);}
  yield;
}

function* olive(art:SiteArt) {
  for(const [index,height] of [.45,.39,.83,.58].entries()){
    const {outline,base,top,faces,f}=building(art,'olive',index,height,'#e7e2d3',index===2?'#a78370':'#ded5bf');
    roofEdge(art,outline,top,cream,.043);
    const front=edgeFacing(faces,-.76,-.65);
    for(let i=0;i<Math.max(2,Math.floor(front.length/.32));i++){
      const count=Math.max(2,Math.floor(front.length/.32));
      doorOn(art,front,(i+.5)/count,base+.07,.16,.27,'#f7eedc','#6e8d91','round',true);
    }
    if(index===2){
      sign(front,'OLIVE BISTRO',top-.12,'#deddbb','#48554c');
      equipment(art,f,0,.22,.30,.31,top,.093);
    }
    yield;
  }
  const patio:Ring=[[-761.17,-273.97],[-759.94,-273.23],[-760.97,-272.70],[-762.16,-273.45]];
  art.grade(patio,.048,'#c4b8a1');
  tables(art,[[-761.44,-273.52],[-761.01,-273.38],[-760.59,-273.27],[-761.28,-273.10]],'#dfd4bb');
  art.path([[-762.02,-274.5],[-761.95,-274.06],[-761.52,-273.78],[-761.17,-273.62]],.22,.051,'#f1e4c6');
  for(const [x,z] of [[-761.83,-274.2],[-761.97,-273.41],[-760.24,-273.11]]){
    art.tree(x,z,.38,'#789474');
    art.uplight(x,z,1.5,5);
  }
}

function* paradise(art:SiteArt) {
  const {outline,base,top,faces,f}=building(art,'paradise',0,1.32,'#b4b8b5','#a69e8e');
  for(const face of faces){
    if(face.length<.24)continue;
    face.ledge(0,1,base+.32,base+.40,.14,'#eae4ce');
    face.panel(.012,.988,base+.46,top-.09,'#6c8790','glass',.027);
    const count=Math.max(2,Math.round(face.length/.28));
    for(let i=0;i<count;i++){
      face.panel((i+.06)/count,(i+.14)/count,base+.43,top-.045,'#acaeac','metal',.039);
      if(i%6===2)face.panel((i+.22)/count,(i+.87)/count,base+.53,base+.70,'#ecd0a3','lamp',.051);
    }
    face.ledge(0,1,top-.11,top-.024,.055,'#d6cfb9');
  }
  const front=edgeFacing(faces,.91,-.42);
  // The restaurant, bakery and pickup counters share a red fascia.
  front.ledge(.024,.976,top-.407,top-.082,.08,'#94202a');
  facadeMark(front,'PARADISE',.5,top-.243,front.length*.88,.296,.089,'#fff7ea');
  front.ledge(.01,.99,base+.303,base+.449,.148,'#92202b');
  for(const [i,label] of ['BAKERY','CAFE','TAKEAWAY'].entries()){
    facadeMark(front,label,(i+.5)/3,base+.377,Math.min(front.length*.245,label.length*.052),.068,.156,'#fff4de');
  }
  for(const u of [.17,.41,.65,.83])doorOn(art,front,u,base+.035,.34,.255,'#ddcdb2','#577375','round',true);
  roofEdge(art,outline,top,'#d4c9ae',.05);
  equipment(art,f,-.2,.18,.66,.31,top,.15);
  const [x,z]=f.at(.25,.19);
  art.box(x,z,1.32,.43,.19,top,'#9a9b83',f.angle);
  for(const u of [.22,.61,.83]){
    const [x,,z]=front.point(u,base,.39);
    art.uplight(x,z,1.95,4.7);
  }
  yield;
}

function* shadab(art:SiteArt) {
  for(const [i,h] of [1.17,.67,.43].entries()){
    const {outline,base,top,faces,f}=building(art,'shadab',i,h,'#b7b0a2','#a39c8d');
    const face=edgeFacing(faces,.36,.92);
    if(i===0){
      for(const side of faces.filter(a=>a.length>.38)){
        side.ledge(0,1,base+.34,base+.41,.10,'#3c4944');
        side.panel(.025,.975,base+.48,top-.11,'#6f8c86','glass',.03);
        for(let j=1;j<6;j++){
          const u=j/6;
          side.panel(u-.008,u+.008,base+.48,top-.11,'#c5c1ab','metal',.038);
        }
        side.ledge(0,1,top-.16,top-.11,.05,'#b7b09c');
      }
      sign(face,'HOTEL SHADAB',base+.37,'#ece5cb','#5e3433');
      for(const u of [.22,.50,.78])doorOn(art,face,u,base+.035,.27,.24,'#cbbd9e','#5b7771','round',true);
      equipment(art,f,.12,.08,.30,.23,top,.10);
      for(const t of [.26,.72]){
        const [x,,z]=face.point(t,base,.23);
        art.uplight(x,z,1.5,3.2);
      }
    }
    roofEdge(art,outline,top,'#c3b49c',.037);
    yield;
  }
}

function* nimrah(art:SiteArt) {
  const store:Ring=[[99.94,486.31],[100.63,486.41],[100.65,487.77],[99.97,487.71]];
  const [x,z]=middle(store),base=art.floor(x,z)-.026,top=base+.94;
  art.prism(store,base,.94,'#d3cfc3','#a39f92');
  roofEdge(art,store,top,'#d5cdbb',.035);
  const face=edgeFacing(walls(art,store),1,-.16);
  face.panel(0,1,base+.509,base+.896,'#302e32','solid',.044);
  facadeMark(face,'NIMRAH',.5,base+.767,1.02,.168,.06,'#e64338');
  facadeMark(face,'CAFE & BAKERY',.5,base+.598,.96,.084,.06,'#fff4dc');
  face.panel(.01,.99,base+.381,base+.504,'#ffefd6','solid',.05);
  facadeMark(face,'SINCE 1993',.5,base+.447,.44,.046,.062,'#ac352a',false);
  for(let i=0;i<16;i++){
    const color=i%2?'#fdf0dd':'#ce4537',a=i/16,b=(i+1)/16;
    face.ledge(a,b,base+.32,base+.355,.193,color);
    face.panel(a,b,base+.281,base+.326,color,'solid',.194);
  }
  face.panel(.055,.945,base+.046,base+.30,'#655f51','solid',.043);
  face.panel(.07,.94,base+.062,base+.137,'#c1ad8f','glass',.077);
  face.panel(.09,.91,base+.145,base+.165,'#d7b779','lamp',.082);
  for(const t of [.15,.47,.78]){
    const [u,,v]=face.point(t,base,.10);
    art.uplight(u,v,1.25,4);
  }
  yield;
}

function* library(art:SiteArt) {
  const {outline,base,top,faces,f}=building(art,'library',0,1.91,'#dad4c3','#b8af9b');
  for(const face of faces){
    if(face.length<.42)continue;
    face.ledge(0,1,base+.45,base+.51,.065,'#eee5cf');
    face.ledge(0,1,base+1.36,base+1.44,.075,'#e5dcc9');
    const bays=Math.max(1,Math.round(face.length/.52));
    for(let j=0;j<bays;j++)for(const y of [base+.51,base+1.04]){
      const t=(j+.5)/bays;
      doorOn(art,face,t,y,.18,.28,'#eee5d3','#526968','pointed',(j+Math.floor(y*4))%4===0);
    }
    yield;
  }
  const front=edgeFacing(faces,-.13,.99);
  const t=.50,[x,,z]=front.point(t,base,.09),heading=Math.atan2(front.nx,front.nz);
  art.arch(x,z,base+.30,1.52,1.60,heading,'#f0e8d3');
  art.arch(x+front.nx*.024,z+front.nz*.024,base+.31,1.15,1.41,heading,'#8e9893');
  art.arch(x+front.nx*.05,z+front.nz*.05,base+.31,.91,1.19,heading,'#d8ceba');
  art.arch(x+front.nx*.065,z+front.nz*.065,base+.31,.69,.77,heading,'#54635b',true,'glass');
  const [u,,v]=front.point(t,base,.163);
  art.ellipsoid(u,v,base+1.30,.19,.19,.033,'#628983',heading);
  art.ellipsoid(u+front.nx*.028,v+front.nz*.028,base+1.30,.12,.12,.023,'#7b9b92',heading);
  for(let i=0;i<6;i++){
    const [a,,b]=front.point(t,base,.17+i*.122),ground=art.floor(a,b);
    const tread=Math.max(ground+.058,base+.305-i*.05);
    art.box(a,b,2.13+i*.049,.128,tread-ground+.06,ground-.06,'#d9cfb8',heading);
  }
  front.ledge(.16,.84,base+1.51,base+1.539,.089,'#eae1cf');
  word(front,'STATE CENTRAL LIBRARY',.50,base+1.555,.030,'#61574b',false,.042);
  for(const t of [.11,.23,.77,.89]){
    const [a,,b]=front.point(t,base,.108);
    art.cylinder(a,b,.063,1.36,base+.30,'#e6dcca',10,.045,'lime-plaster');
    art.cylinder(a,b,.082,.055,base+1.61,'#eae2cc',10);
  }
  roofEdge(art,outline,top,'#ddd4bf',.071);
  equipment(art,f,-.17,.13,.49,.28,top,.13);
  for(const offset of [-.25,.25]){
    const [a,,b]=front.point(t+offset,base,.79);
    art.uplight(a,b,3.1,8);
  }
  const [a,,b]=front.point(.50,base,1.01);
  art.path([[a,b],[140.53,346.45],[140.30,347.45]],.81,.074,'#b5ad99');
  const beds:MapPoint[][]=[[[141.30,346.08],[142.20,346.26],[142.65,345.79],[141.35,345.45]],
    [[143.79,344.80],[144.83,345.04],[145.07,344.31],[144.21,344.09]]];
  for(const bed of beds){
    art.grade(bed,.045,'#7f8f63');
    art.path([...bed,bed[0]],.063,.068,'#b4a98d');
    const [x,z]=middle(bed);art.tree(x,z,.66,'#6f855d');
    yield;
  }
}

export const lakesideAndCityBuilders:Record<Exclude<LakesideAndCityKey,'hyderabadGolf'>,(art:SiteArt)=>Generator>={
  retreat:art=>precinct(art,'retreat'),badminton:art=>precinct(art,'badminton'),
  amazon,golf,glass,olive,paradise,shadab,nimrah,library,boulderClub,boulderVillas,golfEdge,isbAcademic,infosysGachibowli,
};
