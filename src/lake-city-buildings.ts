import {fence,parking} from './waterfront-grounds';
import {yard} from './heritage-district-kit';
import {namedMark,poleLight,walls} from './hitec-facade';
import {block,curtain,gate,lettering,nightEntry,roof} from './streetscape-model-kit';
import {type Ring,type SiteArt} from './site-model-kit';

const ivory='#e9dfc8',teal='#435d65';
function* bsnl(art:SiteArt){
  const wall:Ring=[[90.1,-26.56],[89,-26.54],[89.25,-19.82],[98.96,-17.03],[101.12,-23.52],[96.12,-25.17],[93.18,-26.47],[91.49,-26.54]];
  art.grade(wall,.047,'#b8b29e');
  fence(art,wall);
  art.path([[90.8,-27.6],[90.8,-24.78],[92.06,-24.85],[95.61,-23.85]],.72,.077,'#88897e');
  parking(art,94.56,-24.89,.29,8);
  parking(art,90.55,-21.14,-1.37,7);
  const q=yard(art,96.3,-21,.276);
  for(const side of [-1,1]){
    const p=q.rectangle(side*1.49,0,2.89,4.44);
    const tower=block(art,{p,h:4.76},'#d0bda4','#b6afa2',[.27,-.96]);
    yield* curtain(tower,12,{band:'ribbon',colors:['#4a6067','#698083','#5f7073'],frame:ivory});
    for(const face of tower.faces){
      for(let i=1;i<=12;i++)face.ledge(.005,.995,tower.grade+.4+i*.349,tower.grade+.46+i*.349,.053,ivory);
      for(const t of [.06,.94])face.panel(t-.028,t+.028,tower.grade+.38,tower.top,'#d2c8ae','solid',.07);
    }
    roof(art,tower,ivory);
    if(side===-1){
      nightEntry(art,tower.front,ivory,.41);
      tower.front.ledge(.06,.94,tower.top-.03,tower.top+.23,.1,'#225077');
      namedMark(tower.front,'BSNL','BSNL BHAVAN',.50,tower.top+.098,2.01,.218,.121,ivory,1.1);
    }
    for(let i=0;i<3;i++)q.box(side*1.58,.47*i-.7,.69,.32,.14,tower.top,'#86837a');
    yield;
  }
  q.box(0,0,.125,3.48,4.61,q.grade(0,0),teal,'glass');
  for(const [x,z] of [[89.7,-25.7],[91.8,-25.9],[96.7,-24.58],[98.2,-23.91],[99.75,-23.42],[99.43,-19.7],[92.1,-20.53],[91,-22.75]]){
    art.tree(x,z,1.18,'#4f754a',false,'canopy');
    poleLight(art,x+.23,z+.21,.51);
  }
}

function* bliss(art:SiteArt){
  const q=yard(art,-32.23,-217.14,.36);
  const lot=q.rectangle(-.14,0,6.36,5.45);
  art.grade(lot,.06,'#86965c');
  fence(art,[q.at(-1.98,2.725),lot[3],lot[0],lot[1],lot[2],q.at(-.96,2.725)]);
  art.path([q.at(-1.45,3.12),q.at(-1.45,2.15),q.at(2.39,2.15),q.at(2.39,-1.23),q.at(1.86,-1.23)],.49,.09,'#c8b494');
  // Five and four apartments per floor, with the shared clubhouse west of the towers.
  for(const [v,n] of [[.82,5],[-1.25,4]]){
    const width=n*.685,level=.327,y=q.grade(0,v);
    const tower=block(art,{p:q.rectangle(0,v,width,1.39),h:6.03},'#ded3c3','#b9b09c',[0,1]);
    for(let i=0;i<17;i++){
      const base=y+.39+i*level;
      for(const side of [-1,1]){
        q.box(0,v+side*.702,width,.04,.222,base+.055,teal,'glass');
        q.box(0,v+side*.754,width+.035,.19,.033,base,ivory);
        for(let j=0;j<n;j++){
          const u=(j-(n-1)/2)*.685;
          q.box(u,v+side*.836,.512,.023,.105,base+.032,'#789399','glass');
          q.box(u-.3,v+side*.76,.065,.18,.32,base,'#ac8868');
          if((i*7+j*3)%11<3)q.box(u,v+side*.726,.35,.018,.16,base+.092,'#ffd18e','window-light');
        }
        q.box(side*width/2,v,.046,1.02,.175,base+.09,teal,'glass');
      }
      if(i%3===0)yield;
    }
    nightEntry(art,tower.front,'#b78e65',.24,.43);
    roof(art,tower,ivory);
  }
  const club=block(art,{p:q.rectangle(-2.59,.37,.98,1.84),h:1.01},'#cfa786',ivory,[1,0]);
  yield* curtain(club,2,{band:'curtain',colors:[teal],frame:ivory},.09);
  roof(art,club,ivory,false);
  art.grade(q.rectangle(-2.58,-1.43,.86,1.25),.09,'#49a6bb');
  for(let i=0;i<9;i++)art.tree(...q.at(2.82,i*.55-2.23),.78,'#55724a',i%2===0);
  for(const u of [-2.9,-2.4,-.65,.45,1.62])art.tree(...q.at(u,2.53),.62,'#58895b',true);
}

function* lakeHotel(art:SiteArt){
  const q=yard(art,161.63,-109.62,.57);
  const plot=q.rectangle(.2,0,5.86,5.62),a=q.at(-2.73,.91),b=q.at(-2.73,-.91);
  art.grade(plot,.046,'#b5ac96');
  fence(art,[b,plot[0],plot[1],plot[2],plot[3],a]);
  gate(art,b,a,teal);
  art.path([q.at(-3.82,0),q.at(-1.53,0)],.79,.082,'#988d78');
  art.path([q.at(-2.05,0),q.at(-2.05,-2.21),q.at(2,-2.21),q.at(2,1.98)],.49,.087,'#948f80');
  parking(art,...q.at(2.64,-.29),.57+Math.PI/2,10);
  for(const [u,v] of [[-2.31,2.27],[-2.38,1.18],[2.62,2.26],[-2.39,-1.31],[2.62,-2.35]]){
    art.tree(...q.at(u,v),.98,'#497444',true,'canopy');
    poleLight(art,...q.at(u+.17,v),.47);
  }
  const hotel=block(art,{p:q.rectangle(0,0,3.01,3.09),h:3.84},'#e1ceac','#bfae94',[-.83,-.55]);
  yield* curtain(hotel,9,{band:'punched',colors:[teal,'#536d72'],frame:ivory});
  nightEntry(art,hotel.front,'#9a684e');
  roof(art,hotel,ivory);
  for(const s of [-1,1]){
    q.box(-1.87,s*.82,.061,.07,.48,q.grade(-1.87,s*.82),'#b38b68');
    q.box(-1.855,s*1.22,.26,.55,.128,q.grade(-1.855,s*1.22)+.052,'#577e45');
  }
  q.box(-1.77,0,.64,1.94,.08,hotel.grade+.458,'#a6654d');
  q.box(-1.77,0,.58,1.88,.014,hotel.grade+.441,'#ffe3af','lamp');
  hotel.front.ledge(.04,.96,hotel.top-.12,hotel.top+.18,.07,'#7f433b');
  lettering(hotel.front,'HOTEL LAKE VIEW',hotel.top+.025,ivory,.033,.5,.09);
  for(const t of [.06,.32,.68,.94])hotel.front.panel(t-.019,t+.019,hotel.grade+.4,hotel.top-.13,'#945c45','solid',.077);
}

// Keep the tennis court on the lake side and the simulator halls parallel
// to the long side of the plot, behind the Necklace Road entrance.
function* thrill(art:SiteArt){
  const q=yard(art,97.1,-335.45,.76);
  const wall:Ring=[q.at(-.75,-3.15),q.at(-1.97,-3.16),q.at(-2.24,4.83),q.at(-1.32,5.95),
    q.at(3.29,5.76),q.at(3.32,-2.78),q.at(.58,-3.14)];
  art.grade(wall,.062,'#bcada1');
  fence(art,wall);
  art.path([q.at(-.05,-5.88),q.at(-.05,4.77)],.65,.1,'#e0c9a6');
  for(const side of [-1,1]){
    for(const v of [-4.65,-3.71])art.tree(...q.at(side*.73,v),.78,'#487756',true);
    poleLight(art,...q.at(side*.58,-3.48),.56);
  }
  const y=q.grade(0,-3);
  // The glazed upper lobby and luminous fascia at the head of the arcade.
  const portal=q.rectangle(-.04,-3,1.98,.282);
  q.box(-.04,-3,1.98,.282,.532,y+.518,'#235267','glass');
  for(let i=-5;i<=5;i++)q.box(-.04+i*.189,-3.15,.022,.031,.546,y+.52,'#47546a');
  for(const v of [-3.163,-2.835])for(const h of [.534,1.034]){
    q.box(-.04,v,2.078,.046,.043,y+h,'#fcba65','lamp');
  }
  for(let i=0;i<6;i++){
    const u=-.81+i*.312;
    q.box(u,-3.154,.167,.019,.024,y+.635+.097*(i%3),['#e45889','#78ecdd','#fbb353'][i%3],'lamp');
  }
  q.box(-.04,-3,2.03,.294,.036,y+1.066,'#283347');
  lettering(walls(art,portal)[0],'Thrill City',y+1.202,'#ff7545',.055,.5,.02);
  for(const s of [-1,1]){
    q.box(-.04+s*.84,-3,.122,.244,.529,y,'#3b405c');
    q.box(-.04+s*.84,-3.127,.065,.03,.485,y+.045,'#66dbc7','lamp');
    q.box(-.04+s*.52,-3,.029,.052,.241,y+1.1,'#9e5946');
    art.glow(...q.at(s*.751,-3.29),y+.624,2.86,3.73);
  }
  const court=q.rectangle(-1.27,.5,1.51,3.15);
  art.grade(court,.09,'#508c7d');
  const lines=q.rectangle(-1.27,.5,1.17,2.41);
  art.path([...lines,lines[0]],.026,.109,ivory);
  for(const v of [-.14,1.14])art.path([q.at(-1.85,v),q.at(-.68,v)],.022,.11,ivory);
  art.path([q.at(-1.27,-.14),q.at(-1.27,1.14)],.022,.11,ivory);
  q.box(-1.27,.5,1.41,.021,.12,q.grade(-1.27,.5)+.097,ivory);
  yield;
  for(const [i,[u,v,w,d,h]] of [[1.76,-1.32,2.53,2.31,1.02],[1.86,1.13,2.36,2.14,.9],[1.68,3.94,2.9,2.84,1.26]].entries()){
    art.path([q.at(-.04,v),q.at(u-w/2,v)],.39,.1,'#e0c9a6');
    const hall=block(art,{p:q.rectangle(u,v,w,d),h},'#8f674f',ivory,[-.725,-.69]);
    const front=hall.front;
    front.panel(.06,.94,hall.grade+.11,hall.top-.26,teal,'glass');
    front.ledge(.01,.99,hall.top-.24,hall.top-.026,.08,'#463c42');
    lettering(front,['THRILL CITY','SIGNATURE GRILLS','SIMULATOR'][i],hall.top-.136,ivory,.031,.5,.093);
    for(let j=0;j<11;j++)q.box(u+(j-5)*w/11,v,.033,d,.035,hall.top,'#c3bbac');
    for(const side of [-1,1])q.box(u+side*w*.41,v,.083,d,.049,hall.top,'#ca7146');
    nightEntry(art,front,ivory,.225);
    yield;
  }
  for(const [i,v] of [-2,2.96,4.65].entries()){
    const [x,z]=q.at(-1.24,v),h=art.floor(x,z)+.082;
    art.cylinder(x,z,.687,.085,h,'#5e5c62',20);
    art.cylinder(x,z,.139,.44,h+.081,'#aa896a',10);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      art.cylinder(x+.45*Math.sin(a),z+.45*Math.cos(a),.123,.155,h+.09,['#aa4742','#4b818e','#efb449'][(j+i)%3],7);
    }
    art.cylinder(x,z,.61,.23,h+.47,i===1?'#3c8494':'#c97850',12,.085);
    poleLight(art,...q.at(-.5,v),.54);
  }
  for(let i=0;i<12;i++)art.tree(...q.at(3.61,-2.35+i*.69),.86,'#517555',i%3===0);
}

function* gyan(art:SiteArt){
  const q=yard(art,88.31,-347.05,.64);
  // Turn with the western inlet and stop before Thrill City's lakeside path.
  const edge:Ring=[[-.74,-1.83],[-5.62,-1.84],[-12.68,-1.18],[-14.91,-.69],[-14.98,.27],
    [-10.97,.43],[-9.14,.79],[-8.25,2.47],[-6.91,2.73],[1.07,2.61],[7.85,2.24],[8.22,-1.67],[.74,-1.83]];
  const plot=edge.map(p=>q.at(...p));
  art.grade(plot,.047,'#82975e');
  fence(art,plot);
  gate(art,plot[0],plot[plot.length-1],teal);
  art.path([q.at(0,-2.39),q.at(0,-.65)],.76,.085,'#d3bf9e');
  const loop=q.rectangle(0,.08,10.72,2.34);
  for(const [u,v] of [[-13.4,-.21],[-12,-.48],[-10.6,-.43],[-9.2,-.63],[-7.86,.33],[-7.1,1.76],[6.39,.91],[7.3,-.07],[6.88,-1.14]]){
    art.tree(...q.at(u,v),1.28,'#49784b',false,'canopy');
  }
  for(const s of [-1,1]){
    for(const v of [-.58,.62]){
      q.box(s*4.96,v,.18,.53,.085,q.grade(s*4.96,v)+.052,'#896746');
      q.box(s*5.04,v,.036,.53,.119,q.grade(s*4.96,v)+.125,'#ab9272');
    }
  }
  art.path([...loop,loop[0]],.24,.09,'#baaf92');
  const y=q.grade(0,0);
  for(let i=0;i<4;i++)q.box(0,0,1.86-i*.14,1.63-i*.14,.047,y+.072+.046*i,i%2?ivory:'#947759');
  q.box(0,0,.81,.97,.143,y+.256,'#685858');
  for(const s of [-1,1]){
    q.box(.66*s,-.4,.085,.096,.51,y+.26,ivory);
    poleLight(art,...q.at(s*1.05,-.43),.53);
    for(let i=0;i<9;i++){
      art.tree(...q.at(s*(1.28+i*.59),1.91),.78+.27*(i%3),'#4d7444',i%4===0);
      art.ellipsoid(...q.at(s*(1.39+i*.36),-.62),y+.138,.21,.112,.148,i%2?'#719049':'#b99859');
    }
  }
  for(const s of [-1,1])for(let j=-3;j<=3;j++){
    const [x,z]=q.at(s*.488,j*.13);
    art.ellipsoid(x,z,y+.287,.069,.046,.063,j%2?'#db8737':'#f4cf58');
  }
  // Gyan Bhoomi's pale stepped memorial has a dark, flower-framed
  // central slab and a taller inscribed tablet at the back.
  const tablet=q.rectangle(0,-.44,.796,.116);
  art.prism(tablet,y+.296,.402,'#443f3a');
  q.box(0,-.44,.866,.16,.039,y+.69,'#dfcbb2');
  for(const f of [0,2])lettering(walls(art,tablet)[f],'P. V. NARASIMHA RAO',y+.557,ivory,.012,.5,.014);
  for(let i=0;i<5;i++)q.box(0,-.372,.41-(i%2)*.072,.009,.013,y+.395+.023*i,'#d2b381');
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const [x,z]=q.at(s*(.98+.144*j),.777),grade=art.floor(x,z)+.058;
      art.cylinder(x,z,.045,.083,grade,'#b47647',9,.07);
      art.ellipsoid(x,z,grade+.105,.081,.062,.076,j%2?'#e6a633':'#ad4563');
    }
    const bed=q.rectangle(2.78*s,.36,2.57,.49);
    art.grade(bed,.075,'#5c8039');
    for(let k=0;k<14;k++){
      const [x,z]=q.at(s*(1.586+k*.18),.352+.09*Math.sin(k));
      art.ellipsoid(x,z,art.floor(x,z)+.107,.103,.061,.098,['#f6ae46','#e9dfc9','#c8674b'][k%3]);
    }
  }
  yield;
}

export const lakeCityBuildings={'waterfront:thrill':thrill,'waterfront:gyan':gyan,'waterfront:bsnl':bsnl,'waterfront:bliss':bliss,'waterfront:lakeHotel':lakeHotel};
