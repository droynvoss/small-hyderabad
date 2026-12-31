import { bronzeFigure } from './rajiv-bronze';
import { lakeCityBuildings } from './lake-city-buildings';
import { facadeMark, poleLight, walls } from './hitec-facade';
import { ravindraBharathi } from './ravindra-bharathi-model';
import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { block, curtain, lettering, roof } from './streetscape-model-kit';
import type { CitySite } from './city-site-places';
import type { MapPoint } from './transit-data';
import survey from './waterfront-survey.json';
import { eatStreet, lakeFrontPark } from './lakefront-venues';
import { tankBundBuilders } from './tank-bund-models';

const stone='#c2b8a7';

function siteFrame(art:SiteArt,[x,z]:MapPoint,turn:number){
  const c=Math.cos(turn),s=Math.sin(turn),y=art.floor(x,z);
  const at=(u:number,v:number):MapPoint=>[x+c*u-s*v,z+s*u+c*v];
  const point=(u:number,v:number,h:number):Point3=>{
    const [x,z]=at(u,v);
    return [x,y+h,z];
  };
  const box=(u:number,v:number,w:number,d:number,h:number,low:number,color:string)=>{
    const [x,z]=at(u,v);
    art.box(x,z,w,d,h,y+low,color,-turn);
  };
  return {y,turn,at,point,box,ring:(points:Ring)=>points.map(([u,v])=>at(u,v))};
}

function* prasads(art:SiteArt,_survey:unknown,site:CitySite) {
  const f=siteFrame(art,site.center,.274),p=survey.prasads[0].ring as Ring;
  const base=Math.min(f.y,...p.map(([x,z])=>art.floor(x,z)))-.11;
  const first=-4.67,ivory='#e4e5da',trim='#c7d4d6';
  const plinth=f.ring([[-2.84,first],[3.18,first],[3.18,0],[-2.84,0]]);
  art.prism(plinth,base,f.y+.42-base,'#acb7b6','#bec8c5');

  // The blue curtain wall curves from the steps all the way to the roof.
  // Use complete panes. Mullions cover their joins without cracks at dusk.
  const glass=(a:number,v:number,lift=0):Point3=>f.point(-.56-(2.28+lift)*Math.cos(a),v,.42+(3.18+lift)*Math.sin(a));
  const colors=['#19558f','#2267a3','#2976b2','#3382c3','#468fc7','#70a9cd','#91bbda'];
  const bands=14,bays=20;
  for(let row=0;row<bands;row++){
    const a=row/bands*Math.PI/2,b=(row+1)/bands*Math.PI/2;
    for(let bay=0;bay<bays;bay++){
      const v=first*(1-bay/bays),end=first*(1-(bay+1)/bays);
      const light=Math.floor(row*.34)+((bay*11+row*7)%9<3?1:0)+(bay>5&&bay<10?1:0);
      art.surface([glass(a,v),glass(a,end),glass(b,end),glass(b,v)],colors[light],'glass');
      if(row<9&&(bay+row*3)%8<2)art.surface([
        glass(a+.027,v+.035,.008),glass(a+.027,end-.035,.008),glass(b-.022,end-.035,.008),glass(b-.022,v+.035,.008),
      ],(row+bay)%4===0?'#f5c682':'#a0cdee','window-light');
      if(bay)art.beam(glass(a,v,.012),glass(b,v,.012),bay%5===0?.025:.012,bay%5===0?'#b2ccdd':'#285687');
    }
    art.beam(glass(a,first,.016),glass(a,0,.016),.017,row%4===0?'#a6c4d8':'#345e85');
    for(const v of [first,0])art.beam(glass(a,v,.036),glass(b,v,.036),.132,ivory,.16);
    if(row%3===0)yield;
  }
  const endWall=(v:number)=>[
    ...Array.from({length:bands+1},(_,i)=>glass(i/bands*Math.PI/2,v)),
    f.point(3.18,v,3.60),f.point(3.18,v,.42),
  ];
  art.surface(endWall(first),ivory);
  art.surface(endWall(0).reverse(),trim);
  f.box(1.31,first/2,3.74,-first,.084,3.57,'#edf0e7');
  f.box(3.14,first/2,.08,-first,3.17,.42,ivory);
  f.box(-.56,first/2,.115,-first,.12,3.54,trim);

  // Raised blue channel letters and mounting rails on the short, curved end.
  const gable=walls(art,plinth)[0];
  for(const h of [2.78,3.03,3.28])f.box(.94,first-.027,3.64,.022,.016,h,'#9ba6a9');
  facadeMark(gable,'PRASADS',.628,f.y+3.03,3.47,.595,.082,'#182e64');
  for(let i=0;i<6;i++){
    f.box(-.5+i*.57,first-.09,.035,.18,.024,2.595,'#5f676e');
    f.box(-.5+i*.57,first-.17,.073,.04,.054,2.605,'#323d51');
  }
  // Basement entrance under the north end. Keep the lane between the
  // parking aisle and the portal clear of the raised pedestrian terrace.
  const at=(u:number,v:number,h:number):Point3=>{
    const [x,z]=f.at(u,v);return [x,art.floor(x,z)+h,z];
  };
  art.grade(f.ring([[1.11,-6.67],[2.62,-6.67],[2.42,-4.66],[1.31,-4.66]]),.114,'#687180');
  for(const side of [-1,1]){
    const u=1.865+side*.56;
    art.beam(at(1.865+side*.72,-6.49,.153),at(u,-4.76,.144),.056,trim);
    f.box(u,first-.053,.077,.12,.53,0,'#344051');
    for(let n=0;n<4;n++)f.box(u,first-.12,.078,.023,.048,.025+n*.107,'#e9a83b');
  }
  gable.panel(.696,.867,f.y-.04,f.y+.5,'#141f2c','solid',.042);
  gable.ledge(.678,.885,f.y+.5,f.y+.691,.141,'#204877');
  facadeMark(gable,'P   BASEMENT',.781,f.y+.596,.92,.135,.16,'#fffae7',true,null);
  f.box(1.476,first-.2,.07,.09,.33,.1,'#ebad36');
  f.box(1.79,first-.2,.63,.037,.043,.4,'#f3f1e9');
  for(let i=0;i<4;i++)f.box(1.57+i*.15,first-.22,.059,.011,.044,.4,'#d25749');
  art.glowAt(f.point(1.87,first-.22,.42),1.42,3.2);

  const hall=block(art,{p:f.ring([[-2.87,.025],[3.18,.025],[3.18,4.68],[-2.87,4.68]]),h:3.47},
    ivory,'#ced4d4',[-.96,-.27]);
  roof(art,hall,'#e8e9df',false);
  const front=hall.front;
  // The paired display cases flank a concave white arch of blue glass.
  const peak=(t:number)=>hall.grade+.64+2.36*Math.exp(-((t-.50)**2)*46);
  for(let i=0;i<24;i++){
    const a=.094+i*.812/24,b=.094+(i+1)*.812/24;
    art.surface([front.point(a,hall.grade+.29,.042),front.point(a,peak(a),.042),
      front.point(b,peak(b),.042),front.point(b,hall.grade+.29,.042)],['#164885','#183978','#194c8d'][i%3],'glass');
    art.beam(front.point(a,peak(a),.049),front.point(b,peak(b),.049),.043,'#eff1e9');
    if(i%2===0)art.beam(front.point(a,hall.grade+.29,.05),front.point(a,peak(a),.05),.014,'#6185a5');
  }
  for(const [t,title] of [[.21,'THE ODYSSEY'],[.79,'INTO THE DEEP']] as const){
    front.ledge(t-.128,t+.128,hall.grade+1.33,hall.grade+3.097,.071,'#7e939c');
    front.ledge(t-.122,t+.122,hall.grade+1.36,hall.grade+3.064,.086,'#eef1e7');
    facadeMark(front,title,t,hall.grade+2.212,1.105,1.622,.105,'#172c41');
    for(const offset of [-.082,0,.082]){
      art.beam(front.point(t+offset,hall.grade+3.13),front.point(t+offset,hall.grade+3.13,.21),.023,'#626970');
      const [x,y,z]=front.point(t+offset,hall.grade+3.108,.21);
      art.box(x,z,.044,.085,.037,y,'#ffdfa1',-f.turn,'lamp');
    }
  }
  for(const face of hall.faces){
    if(face===front)continue;
    for(const t of [.12,.87])for(let row=0;row<5;row++){
      const radius=.044+row*.005;
      art.surface(Array.from({length:10},(_,i)=>{
        const a=i*Math.PI/5;
        return face.point(t+Math.cos(a)*radius/face.length,hall.grade+.58+row*.48+Math.sin(a)*radius,.036);
      }),'#344f6b','glass');
    }
  }
  for(const [u,v,w,d] of [[1.27,1.85,1.76,2.86],[.11,3.99,1.33,.77]]){
    art.box(...f.at(u,v),w,d,.073,hall.top,'#a0acae',-f.turn);
    for(let j=0;j<7;j++)art.box(...f.at(u,v-d*.45+j*d*.15),w,.027,.041,hall.top+.068,'#ced4cf',-f.turn);
  }
  yield;

  // The canopy rises above the bank of entrance doors, with two fan stays.
  art.grade(f.ring([[-3.72,-4.93],[-2.81,-4.93],[-2.81,4.65],[-3.72,4.65]]),.121,'#c2bdb1');
  const door=walls(art,f.ring([[-2.88,-3.86],[-2.88,-.71],[-2.80,-.71],[-2.80,-3.86]]))[0];
  door.ledge(0,1,f.y+.38,f.y+.91,.029,'#345375');
  for(let i=0;i<10;i++){
    const a=.012+i*.099,b=a+.089;
    door.panel(a,b,f.y+.418,f.y+.849,'#1c4776','glass',.041);
    door.panel(a+.007,b-.007,f.y+.467,f.y+.826,'#d3ad77','window-light',.05);
  }
  const canopy=(i:number,u:number)=>f.point(u,-3.64+i*.165,.953+.205*Math.sin(Math.PI*i/16));
  for(let i=0;i<16;i++){
    art.surface([canopy(i,-2.74),canopy(i,-3.63),canopy(i+1,-3.63),canopy(i+1,-2.74)],'#88a7bc','metal');
    art.beam(canopy(i,-3.63),canopy(i+1,-3.63),.057,'#b9c7cc');
    if(!(i%2))art.beam(canopy(i,-2.77),canopy(i,-3.63),.024,'#e9e8dd');
    const [x,y,z]=canopy(i,-3.54);
    art.box(x,z,.035,.056,.035,y-.04,'#ffd382',-f.turn,'lamp');
  }
  for(const v of [-3.43,-1.21])for(const u of [-3.55,-3.28,-3.04]){
    art.beam(f.point(-2.55,v,1.95),f.point(u,v,.99),.018,'#354454');
  }
  for(let i=0;i<7;i++)f.box(-3.45+i*.081,-2.34,.089,4.37,.057,.075+i*.048,'#aaa99f');
  for(const v of [-3.43,-.99,1.52,3.55])art.glowAt(f.point(-3.13,v,.69),2.75,6.3);
  // Connect both street openings along the terrace and soften the gable
  // without covering the sign or the turn down to the parking portal.
  art.path(f.ring([[-4,-6.49],[-3.6,-5.64],[-3.6,5.11],[-3.88,5.11]]),.25,.133,'#cfc1a9');
  art.grade(f.ring([[-2.95,-6.31],[.93,-6.31],[1.11,-4.93],[-2.95,-4.93]]),.089,'#508454');
  for(const [i,u] of [-2.55,-1.82,-1.09,-.36,.37].entries()){
    const [x,z]=f.at(u,-5.49);
    art.tree(x,z,i===0?1.18:1.01,'#2b6e51',i%2===0,'canopy');
  }
  for(let i=0;i<13;i++){
    const [x,z]=f.at(-2.84+.302*i,-6.14);
    art.rock(x,z,.177,.232,art.floor(x,z)+.071,i%3===0?'#417652':'#326c49',i);
  }
  for(const v of [.34,2.06,3.88]){
    const [x,z]=f.at(-3.18,v);
    art.cylinder(x,z,.155,.13,art.floor(x,z)+.12,'#cbba9d',10);
    art.tree(x,z,.865,'#386546',true,'canopy');
  }
  yield;

  // The small radial-roof restaurant and the cinema steps share the frontage.
  const restaurant=block(art,{p:survey.prasads[1].ring as Ring,h:.83},'#b6a28a','#aa8569',[.34,.91]);
  yield* curtain(restaurant,1,{band:'ribbon',pitch:.25,frame:'#987b62',colors:['#6f8582','#536a6b','#788983']},.17,.14);
  const [rx,rz]=[5.55,-80.02],ry=restaurant.top;
  art.profile(rx,rz,ry,[[1.51,0],[1.40,.053],[1.20,.122],[.19,.38],[0,.39]],'#b89274',24);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    art.beam([rx+Math.cos(a)*1.43,ry+.064,rz+Math.sin(a)*1.43],[rx,ry+.391,rz],.013,'#98816d');
  }
  for(const t of [.10,.52,.88]){
    const [x,,z]=restaurant.front.point(t,0,.095);
    art.glow(x,z,art.floor(x,z)+.40,1.85,3.4);
  }
}

function* ravindra(art:SiteArt) {
  yield* ravindraBharathi(art,survey.ravindra[0].ring as Ring);
}
function* ntrGhat(art:SiteArt,_survey:unknown,site:CitySite) {
  const [x,z]=site.center,y=art.floor(x,z),tau=2*Math.PI;
  const ground=oval(x,z,4.18,3.77,42,.18);
  art.grade(ground,.048,'#80916d');
  const walk=oval(x,z,3.79,3.40,42,.18);
  art.path([...walk,walk[0]],.47,.080,'#a78c76');
  const black='#505554',dark='#3f4645';
  const base=Math.min(y,...oval(x,z,2.52,2.28,12).map(([x,z])=>art.floor(x,z)))-.09;
  for(let i=0;i<8;i++){
    art.prism(oval(x,z,2.81-i*.115,2.59-i*.112,46,.12),base+i*.043,.09,black,i%2?'#77756a':'#888373');
  }
  for(const a of [Math.PI/4,Math.PI*.75,Math.PI*1.25,Math.PI*1.75]){
    const u=x+Math.cos(a)*1.54,v=z+Math.sin(a)*1.40;
    art.cylinder(u,v,.14,.28,base+.35,'#414b4a',12,.115);
    art.cylinder(u,v,.112,1.22,base+.61,black,12,.115);
    for(let fluting=0;fluting<12;fluting++){
      const phase=fluting/12*tau;
      art.cylinder(u+.108*Math.cos(phase),v+.108*Math.sin(phase),.013,1.14,base+.65,'#77766b',5);
    }
    art.ellipsoid(u,v,base+1.90,.113,.145,.111,'#585d58');
    for(const d of [-.024,.024])art.ellipsoid(u+d,v+.093,base+1.919,.017,.025,.015,'#838079');
  }
  const crownPoint=(a:number,level:number):Point3=>{
    const crest=.415*Math.max(0,Math.cos(a*2+.65))**1.2+.098*Math.sin(a*3+.2);
    const edge=.028*Math.cos(a*26);
    const radius=[1.80,1.89,1.87,1.73,1.46,1.38,1.65][level];
    const h=[1.79,1.87,1.98,2.05+edge,2.08+crest,2.05+crest,1.905][level];
    return [x+Math.cos(a)*radius,base+h,z+Math.sin(a)*radius*.89];
  };
  const metal=['#565b57','#6b6d65','#8a8576','#c7c4b5','#ddd7c6','#a19f90'];
  for(let i=0;i<72;i++){
    const a=i*tau/72,b=(i+1)*tau/72;
    for(let j=0;j<6;j++){
      art.surface([crownPoint(a,j),crownPoint(a,j+1),crownPoint(b,j+1),crownPoint(b,j)],metal[j],'metal');
    }
    if(i%24===0)yield;
  }
  art.box(x,z,1.65,1.21,.20,base+.39,'#a49375',.15);
  art.box(x,z,1.48,1.07,.054,base+.585,'#6e7166',.15);
  art.box(x,z,.89,.57,.119,base+.623,dark,.15);
  for(let i=0;i<7;i++){
    const dx=(i-3)*.115,dz=-.29-Math.abs(i-3)*.055;
    art.beam([x+dx,base+.55,z+dz],[x+dx*.32+.045,base+.90+(3-Math.abs(i-3))*.097,z+dz+.15],
      .042,'#4c5553',.062);
  }

  const approach:Ring=[[57.13,-80.12],[58.52,-81.67],[59.95,-83.26],[61.89,-84.48],[64.18,-85.12]];
  const direction=[.794,-.608] as const,cross=[-.608,-.794] as const;
  art.path(approach,.86,.115,'#ab8770');
  for(const [u,v] of approach.slice(1,4)){
    const h=art.floor(u,v)+.07;
    for(const side of [-1,1]){
      for(let k=0;k<6;k++){
        const a=k/6,b=(k+1)/6;
        const arc=(t:number):Point3=>[u+cross[0]*side*.77*(1-t**1.4),h+.79*t,v+cross[1]*side*.77*(1-t**1.4)];
        art.beam(arc(a),arc(b),.038,'#4b5150',.048);
      }
      const px=u+cross[0]*side*.56+direction[0]*.23,pz=v+cross[1]*side*.56+direction[1]*.23,py=art.floor(px,pz);
      art.cylinder(px,pz,.074,.12,py,'#ad8c66',10,.086);
      art.rock(px,pz,.103,.135,py+.113,'#627b57');
    }
  }
  for(const a of [.24,1.16,2.03,3.1,4.06]){
    const [u,v]=[x+3.0*Math.cos(a),z+2.75*Math.sin(a)];
    const h=art.floor(u,v);
    art.uplight(u,v,3.4,6.8);
    for(let i=0;i<4;i++){
      art.ellipsoid(u+i*.102,v-.20,h+.107,.069,.039,.071,['#c98d65','#b98785','#d1af75'][i%3]);
    }
  }
  for(const [u,v] of [[56.04,-83.28],[52.7,-78.72],[57.41,-77.22],[61.72,-83.0]] as Ring)
    art.tree(u,v,.75,'#6c855b',true);
}

function* pvStatue(art:SiteArt,_survey:unknown,site:CitySite) {
  const [x,z]=site.center,y=art.floor(x,z);
  // Join the outer plaza to the bend in the lakeside walk, leaving the
  // bollards around the inner memorial and the approach to the tablets clear.
  art.grade([[13.18,-114.12],[14.53,-114.15],[15.61,-111.95],[15.98,-110.97],
    [14.86,-111.03],[13.58,-111.65],[13.21,-112.51]],.038,'#659553');
  art.path([[15.36,-112.45],[15.9,-112.32]],.31,.065,'#c5baa5');
  for(const [a,b] of [[13.54,-113.42],[14.25,-113.79],[15.41,-111.39]] as Ring)
    art.tree(a,b,.82,'#50845b',true);
  for(const [start,end] of [[.49,1.59],[3.14,4.99]]){
    const bed:Ring=Array.from({length:14},(_,i)=>{
      const t=start+(end-start)*i/13;
      return [x+1.025*Math.cos(t),z+.95*Math.sin(t)];
    });
    art.path(bed,.15,.062,'#486c43');
    bed.forEach(([a,b],i)=>{
      const floor=art.floor(a,b);
      art.rock(a,b,.085,.064,floor+.092,'#477448',i,'canopy');
      if(i%2===0)art.rock(a,b,.045,.025,floor+.158,i%4?'#cd6845':'#edad55');
    });
  }
  const base=oval(x,z,.92,.86,28,.05);
  art.grade(base,.056,'#bfb7a5');
  // Octagonal granite drum with recessed light panels and bronze tablets.
  // Budget 12 feet for the pedestal above the plaza. Reports of the whole
  // monument vary between 26 and 28 feet. Match the upper estimate.
  const plinth=12*.3048/10,ground=y+.056;
  const level=(h:number)=>ground+h*plinth;
  const facing=-.45,step=Math.PI/4;
  const tier=(radius:number,low:number,h:number,side:string,top=side)=>
    art.prism(oval(x,z,radius,radius,8,facing+step/2),level(low),level(low+h)-level(low),side,top);
  tier(.337,0,.11,'#50575a','#818682');
  tier(.313,.11,.09,'#a7a39a','#bfbba9');
  tier(.292,.20,.06,'#525956');
  tier(.281,.26,.68,'#4e5453');
  tier(.289,.94,.04,'#6e736e','#96978b');
  tier(.293,.98,.02,'#454d4c');
  for(let i=0;i<8;i++){
    const angle=facing+i*step,c=Math.cos(angle),s=Math.sin(angle);
    const panel=(r:number,w:number,d:number,h:number,low:number,color:string)=>
      art.box(x+s*r,z+c*r,w,d,level(low+h)-level(low),level(low),color,angle);
    panel(.26,.189,.006,.66,.27,'#d0cbbb');
    panel(.264,.151,.005,.54,.326,'#655e51');
    panel(.267,.141,.002,.515,.338,'#948671');
    panel(.269,.086,.002,.017,.756,'#514c45');
    for(let line=0;line<12;line++){
      panel(.269,line%4===3?.072:.116,.0015,.005,.7-line*.027,'#716653');
    }
  }
  bronzeFigure(art,x,ground+plinth,z,'rao',facing);
  yield;
  // Slim steel posts with a slack chain on each bay, clear of the tablets.
  const rail=oval(x,z,.64,.60,20);
  for(const [i,[u,v]] of rail.entries()){
    const [a,b]=rail[(i+1)%rail.length],p=art.floor(u,v),q=art.floor(a,b);
    art.cylinder(u,v,.006,.119,p+.055,'#9fa9a7',6);
    art.cylinder(u,v,.012,.007,p+.17,'#c1c2b5',8);
    const chain=(t:number):Point3=>[u+t*(a-u),p+t*(q-p)+.167-.105*t*(1-t),v+t*(b-v)];
    for(let j=0;j<4;j++)art.beam(chain(j/4),chain((j+1)/4),.0035,'#737674');
  }
  art.uplight(x-.65,z-.38,2.8,5.5);art.uplight(x+.37,z+.62,2.6,5.1);
  yield;
}

function boardwalk(art:SiteArt,walk:Ring) {
  art.path(walk,.69,.092,'#b1ac9c');
  art.path(walk,.61,.105,'#c6bdab');
  for(let i=1;i<walk.length;i++){
    const a=walk[i-1],b=walk[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const at=(t:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*t+.30,z=a[1]+(b[1]-a[1])*t;
      return [x,art.floor(x,z)+.28,z];
    };
    const count=Math.ceil(length/.46);
    for(let k=0;k<count;k++){
      const p=at(k/count),q=at((k+1)/count);
      // Open the inner promenade railing onto the two spectator approaches.
      if(Math.abs(p[2]+158.5)<.52||Math.abs(p[2]+154.12)<.52)continue;
      art.beam(p,q,.018,'#6d7c71');
      art.cylinder(p[0],p[2],.014,.175,p[1]-.175,'#66776d',6);
    }
  }
}

function loveHyd(art:SiteArt) {
  const f=siteFrame(art,[10.86,-148.18],Math.PI*.49);
  f.box(0,0,1.26,.35,.086,.068,'#b4aea0');
  // Freestanding letters and a red heart with matching faces on both
  // sides. Keep the sculpture silhouetted against the water.
  f.box(0,0,1.32,.315,.037,.15,'#575757');
  const outline:Ring=Array.from({length:36},(_,i)=>{
    const t=i*Math.PI/18;
    return [-.466+.164*Math.sin(t)**3,.382+.011*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))];
  });
  for(const v of [-.06,.06]){
    const face=outline.map(([u,h])=>f.point(u,v,h));
    art.surface(v<0?face:face.reverse(),'#e81d31','lamp');
  }
  outline.forEach(([u,h],i)=>{
    const [a,b]=outline[(i+1)%outline.length];
    art.surface([f.point(u,-.06,h),f.point(a,-.06,b),f.point(a,.06,b),f.point(u,.06,h)],'#a32733');
  });
  const strokes:Ring[]=[
    [[-.23,.202],[-.23,.518]],[[-.026,.202],[-.026,.518]],[[-.23,.358],[-.026,.358]],
    [[.055,.518],[.183,.358],[.305,.518]],[[.183,.358],[.183,.2]],
    [[.391,.202],[.391,.508],[.506,.508],[.576,.481],[.612,.426],[.612,.281],[.563,.217],[.49,.202],[.391,.202]],
  ];
  for(const stroke of strokes)for(let j=1;j<stroke.length;j++){
    const [a,h]=stroke[j-1],[b,k]=stroke[j];
    art.beam(f.point(a,0,h),f.point(b,0,k),.059,'#fffaf0',.094);
  }
  for(const u of [-.56,-.17,.185,.528])art.lamp(...f.at(u,.122),f.y+.182);
  const [x,z]=f.at(0,-.32);
  art.glow(x,z,art.floor(x,z)+.36,2.1,4.5);
}

function* peoplesPlaza(art:SiteArt) {
  const plaza:Ring=[[4.71,-162.64],[8.48,-164.10],[11.05,-163.23],[12.65,-160.12],[12.47,-154.62],
    [11.71,-149.51],[9.40,-148.3],[5.80,-148.9],[4.92,-152.6],[4.62,-157.0]];
  art.grade(plaza,.053,'#ada88f');
  const eventGround:Ring=[[5.57,-161.9],[9.21,-162.14],[10.72,-160.4],[10.5,-151.53],[6.01,-151.48],[5.55,-157.5]];
  art.grade(eventGround,.068,'#8b9c84');
  art.path([...eventGround,eventGround[0]],.26,.086,'#c5c1ae');
  const shore:Ring=[[7.95,-163.43],[12.67,-162.68],[13.23,-162.24],[13.33,-161.68],[13.22,-157.67],
    [12.28,-151.1],[11.54,-148.77],[10.34,-148.41]];
  boardwalk(art,shore);
  for(const [side,x] of [[-1,5.19],[1,10.94]]){
    for(let i=0;i<7;i++){
      const z=-160.17+i*1.46,y=art.floor(x,z);
      if(i%2!==0)art.tree(x+side*.13,z,.74,'#738961',true);
      art.box(x,z,.17,.45,.052,y+.105,'#a38466');
      for(const offset of [-.14,.14])art.box(x,z+offset,.115,.043,.067,y+.062,'#77796a');
      poleLight(art,x-side*.13,z+.36,.58);
    }
  }
  for(const [i,part] of survey.peoplesPlaza.entries()){
    const pad=block(art,{p:part.ring as Ring,h:[.54,.34,.36][i]},'#b8ad92','#a7a08e',[-.91,.19]);
    const {front,grade,top}=pad;
    front.ledge(.04,.96,grade+.073,top-.08,.035,'#394d4c');
    front.ledge(.02,.98,top-.074,top+.046,.13,'#b2aaa0');
    for(const t of [.13,.86]){
      const [x,,z]=front.point(t,0,.08);
      art.glow(x,z,grade+.32,2.7,5.2);
    }
    if(i===0){
      front.ledge(.06,.94,top-.12,top+.009,.156,'#6b7f75');
      lettering(front,'PEOPLES PLAZA',top-.051,'#ebe1c5',.026,.5,.169);
    }
    yield;
  }
  art.path([[4.52,-152.02],[5.6,-152.12],[6.52,-151.28],[8.51,-150.01],[10.76,-149.03]],.53,.092,stone);
  // Keep the changing food stalls on the edges of the event lawn. The
  // lake walk, Love Hyderabad sculpture and west entrance stay unobstructed.
  const signs=['IRANI CHAI','BIRYANI','CHAAT','ICE CREAM','DOSA','KEBABS','CORN','JUICE','COFFEE','KULFI'];
  for(const [i,title] of signs.entries()){
    const east=i>=5,cx=east?10.044:6.067,cz=-159.99+i%5*1.57;
    const s=siteFrame(art,[cx,cz],east?Math.PI/2:-Math.PI/2);
    const fabric=['#aa543d','#28776c','#be8236','#627e9d','#97565b'][i%5];
    s.box(0,0,1.19,.584,.383,.081,'#d7c0a2');
    s.box(0,.283,1.04,.051,.238,.191,'#365357');
    s.box(0,.346,1.1,.171,.102,.098,fabric);
    for(const a of [-.559,.559])s.box(a,.316,.057,.052,.359,.118,stone);
    s.box(0,0,1.233,.774,.046,.467,fabric);
    for(let j=0;j<11;j++){
      s.box((j-5)*.109,.437,.108,.22,.033,.368,j%2?'#eecb99':fabric);
      s.box((j-5)*.094,.357,.069,.059,.057,.203,['#d5aa59','#de7146','#91a350'][j%3]);
    }
    const face=walls(art,s.ring([[-.601,-.289],[.601,-.289],[.601,.406],[-.601,.406]]))[2];
    face.panel(0,1,s.y+.391,s.y+.524,fabric);
    lettering(face,title,s.y+.456,'#ffe5b0',.018,.5,.022);
    art.glowAt(s.point(0,.466,.37),1.5,2.86);
    const [tx,tz]=s.at(-.04,1.267),base=art.floor(tx,tz)+.073;
    art.cylinder(tx,tz,.021,.297,base,'#816953',7);
    art.cylinder(tx,tz,.164,.027,base+.115,'#af8360',12);
    art.cylinder(tx,tz,.338,.131,base+.295,fabric,10,.03);
    for(const a of [-.259,.259])art.cylinder(...s.at(a,1.267),.069,.108,base,'#c8a783',7);
    yield;
  }
  // Route the two spectator approaches between the existing shore kiosks.
  for(const [z,x] of [[-158.5,13.22],[-154.12,12.72]]){
    art.path([[10.53,z],[11.38,z],[x,z]],.308,.096,'#dcc7a7');
    for(const side of [-1,1]){
      const [a,b]=[11.59,z+side*.302],y=art.floor(a,b);
      art.cylinder(a,b,.107,.128,y+.053,'#87674c',8,.133);
      art.ellipsoid(a,b,y+.189,.14,.127,.14,'#638b49');
    }
  }
  for(const x of [6.12,10.06]){
    for(let i=0;i<4;i++){
      const z=-159.99+i*1.57;
      const bulb=(t:number):Point3=>[x,art.floor(x,z+t*1.57)+.786-.57*t*(1-t),z+t*1.57];
      if(!i)art.cylinder(x,z,.018,.285,art.floor(x,z)+.51,'#675138',6);
      art.cylinder(x,z+1.57,.018,.285,art.floor(x,z+1.57)+.51,'#675138',6);
      for(let j=0;j<8;j++){
        art.beam(bulb(j/8),bulb((j+1)/8),.009,'#645a53');
        const [a,h,b]=bulb(j/8);
        if(j%2)art.cylinder(a,b,.024,.041,h-.038,'#ffe1a4',7,.015,'lamp');
      }
    }
    yield;
  }
  loveHyd(art);
}

export const waterfrontBuilders={
  ...tankBundBuilders,
  ...lakeCityBuildings,
  'waterfront:eatStreet':eatStreet,
  'waterfront:lakeFrontPark':lakeFrontPark,
  'waterfront:prasads':prasads,
  'waterfront:ntrGhat':ntrGhat,
  'waterfront:ravindra':ravindra,
  'waterfront:pvStatue':pvStatue,
  'waterfront:peoplesPlaza':peoplesPlaza,
};
