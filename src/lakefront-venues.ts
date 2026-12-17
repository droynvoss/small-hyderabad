import { yard } from './heritage-district-kit';
import { walls, word } from './hitec-facade';
import { oval, type SiteArt, type Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';

function cafeTable(art:SiteArt,x:number,z:number,y:number,shade?:string){
  art.cylinder(x,z,.023,.13,y,'#47474a',6);
  art.cylinder(x,z,.132,.018,y+.13,'#e3cc9e',10);
  for(const sign of [-1,1]){
    art.box(x+sign*.185,z,.105,.122,.09,y,'#765646');
    art.box(x+sign*.23,z,.019,.122,.107,y+.083,'#977552');
  }
  if(!shade)return;
  art.cylinder(x,z,.011,.381,y+.147,'#6e5c4d',7);
  art.cylinder(x,z,.306,.116,y+.429,shade,8,.027);
  art.cylinder(x,z,.031,.026,y+.545,'#e7c898',7);
}

// The halls follow the bend between PVNR Marg and the water. Leave the
// jetty opening and the public footway outside the south pavilion clear.
export function* eatStreet(art:SiteArt){
  const paving:MapPoint[]=[[1.52,-195.67],[5.22,-195.68],[4.99,-193.14],[5.37,-187.05],
    [5.44,-185.82],[4.88,-185.74],[5.03,-182.33],[3.06,-182.14],[2.26,-190.45]];
  art.grade(paving,.069,'#c9b99b');
  const shades=['#bd523b','#edd596','#417e80'];
  for(const [x,z,width,depth,angle] of [[2.65,-191.81,1.01,4.19,-.096],[3.23,-187.88,1.42,2.52,-.086],
    [3.96,-183.96,1.77,2.79,-.064],[2.49,-198.64,1.36,4.62,-.4]]){
    const hall=yard(art,x,z,angle);
    const y=Math.max(...hall.rectangle(0,0,width,depth).map(p=>art.floor(...p)))+.09;
    hall.box(0,0,width,depth,.36,y-.32,'#b99773');
    hall.box(-.14,0,width-.28,depth,.45,y+.04,'#e2d5b8');
    const bays=Math.round(depth/.64);
    for(let j=0;j<bays;j++){
      const v=depth*((j+.5)/bays-.5),u=width/2-.264;
      hall.box(u,v,.033,depth/bays-.07,.29,y+.14,'#34535a','glass');
      hall.box(u+.085,v,.22,depth/bays-.081,.028,y+.157,'#b58259');
      hall.box(u+.087,v,.235,depth/bays-.035,.041,y+.399,shades[j%3]);
      hall.box(u+.014,v,.047,.221,.052,y+.318,'#f3c480','lamp');
      hall.box(width/2-.021,v-depth/(2*bays),.035,.034,.48,y+.04,'#6f6656');
    }
    for(const s of [-1,1]){
      const roof=(v:number)=>hall.point(s*(width/2+.056),v,y+.537);
      const d=depth/2+.062;
      art.surface([roof(-d),roof(d),hall.point(0,d,y+.694),hall.point(0,-d,y+.694)],s>0?'#d8c9a9':'#bea987');
      for(let j=0;j<=bays;j++){
        const v=d*(j*2/bays-1);
        art.beam(roof(v),hall.point(0,v,y+.695),.022,'#f2e8d5');
      }
    }
    art.glow(...hall.at(width*.57,0),y+.383,2.62,4.5);
    yield;
  }
  const deck=yard(art,4.19,-191.7,-.078),h=deck.grade(0,0)+.121;
  deck.box(0,0,1.57,4.41,.15,h-.15,'#ae825e');
  for(let j=0;j<8;j++)for(let i=0;i<2;i++){
    const [x,z]=deck.at(i*.69-.354,(j-3.5)*.532);
    cafeTable(art,x,z,h,(j+i)%2?shades[j%3]:undefined);
  }
  const sign=deck.rectangle(0,-2.252,1.56,.08);
  art.prism(sign,h+.36,.27,'#3e504b');
  for(const s of [-1,1])deck.box(s*.7,-2.25,.046,.049,.446,h-.08,'#564c40');
  word(walls(art,sign)[2],'EAT STREET',.5,h+.495,.081,'#fadd9f',false,.016,'lamp');
  for(const [x,z] of [[4.05,-197.68],[4.72,-198.08],[4.7,-195.33],[4.63,-194.52],[4.37,-186.03],[3.21,-181.83]]){
    art.tree(x,z,.87,'#55855a',true,'canopy');
  }
  // Separate dining terraces, with open fronts towards the lake.
  for(const [i,[x,z,w,d,angle]] of [[2.65,-191.81,1.01,4.19,-.096],[3.23,-187.88,1.42,2.52,-.086],
    [3.96,-183.96,1.77,2.79,-.064]].entries()){
    const bistro=yard(art,x,z,angle),base=Math.max(...bistro.rectangle(0,0,w,d).map(p=>art.floor(...p)))+.09;
    const board=bistro.rectangle(w/2+.042,0,.06,d*.79);
    art.prism(board,base+.461,.243,['#336459','#254965','#874733'][i]);
    word(walls(art,board)[1],['LAKE DISTRICT','BY THE BAY','THE WATERFRONT'][i],.5,base+.581,.029,'#fff0ba',false,.016,'lamp');
    for(const s of [-1,1])bistro.box(w/2+.02,s*d*.33,.04,.046,.48,base,'#735542');
    if(i===0)continue;
    const terrace=yard(art,i===1?4.68:5.43,z,angle);
    terrace.box(0,0,1.06,d*.92,.157,base-.169,'#a28869');
    for(const v of [-.91,-.32,.32,.91]){
      cafeTable(art,...terrace.at(0,v),base,i===1?(v<0?shades[1]:shades[2]):v<0?'#b35943':'#eaca9b');
      terrace.box(.51,v,.04,.053,.44,base-.28,'#66553c');
    }
    terrace.box(.51,0,.031,d*.91,.028,base+.14,'#e4d6ad');
    art.glow(...terrace.at(0,0),base+.37,2.2,2.4);
    yield;
  }
  // Piled landing with an open boarding edge at the pontoon.
  const jetty=yard(art,6.62,-196.77,.045),level=art.floor(5.46,-196.82)+.23;
  jetty.box(-.53,0,2.94,.42,.103,level-.103,'#947553');
  jetty.box(1.16,0,.65,1.86,.136,level-.136,'#90765e');
  for(let j=0;j<22;j++)jetty.box(-1.93+.125*j,0,.11,.422,.013,level,'#bd9870');
  for(const s of [-1,1]){
    for(let i=0;i<=6;i++)jetty.box(-1.91+i*.452,.196*s,.027,.025,.53,level-.389,'#47473e');
    jetty.box(-.554,.196*s,2.76,.027,.021,level+.139,'#e9d7b7');
    for(const u of [.9,1.42]){
      jetty.box(u,s*.85,.065,.065,.92,level-.81,'#585951');
      art.lamp(...jetty.at(u,s*.85),level+.11);
    }
  }
}

// The shoreline and existing footpath form the outer and inner limits.
// Follow the bends with a ramp at either end rather than bridging the path.
export function* lakeFrontPark(art:SiteArt){
  const line:MapPoint[]=[[-26.44,-266.72],[-25.34,-267.14],[-23.14,-271.88],[-21.3,-276.2],
    [-20.12,-278.27],[-19.38,-280.84],[-19.85,-280.93]];
  const points:Point3[]=[];
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,d=Math.hypot(dx,dz);
    const n=Math.ceil(d/.26);
    for(let k=0;k<n;k++){
      const t=k/n,wave=(i===1||i===line.length-1)?0:.224*Math.sin(Math.PI*2*t);
      const a=x+t*dx+wave*dz/d,b=z+t*dz-wave*dx/d;
      const rise=Math.min(1,Math.hypot(a+26.44,b+266.72)/3.3,Math.hypot(a+19.85,b+280.93)/3.3);
      points.push([a,art.floor(a,b)+.093+.384*rise,b]);
    }
  }
  points.push([-19.85,art.floor(-19.85,-280.93)+.093,-280.93]);
  for(let i=1;i<points.length;i++){
    const [x,y,z]=points[i-1],[a,b,c]=points[i],length=Math.hypot(a-x,c-z);
    const angle=-Math.atan2(c-z,a-x);
    art.box((x+a)/2,(z+c)/2,length+.029,.393,.055,(y+b)/2-.052,i%2?'#b08d69':'#b69474',angle);
    if(i%4===0){
      const grade=art.floor(x,z);
      art.cylinder(x,z,.062,y-grade,grade-.034,'#676c67',8);
      art.glow(x,z,y+.09,1.93,2.4);
      art.box(x,z,.073,.403,.014,y-.043,'#fcdfa4',angle,'lamp');
    }
    for(const sign of [-1,1]){
      if(sign===-1&&Math.hypot(x+20.28,z+278.14)<.79)continue; // Opening onto the lookout
      const offset=(index:number,h:number):Point3=>{
        const [u,v,w]=points[index],p=points[Math.max(0,index-1)],q=points[Math.min(points.length-1,index+1)];
        const f=.183*sign/Math.hypot(q[0]-p[0],q[2]-p[2]);
        return [u+f*(q[2]-p[2]),v+h,w-f*(q[0]-p[0])];
      };
      art.beam(offset(i-1,.14),offset(i,.14),.016,'#ddd0af');
      art.beam(offset(i-1,.049),offset(i,.049),.012,'#695f54');
      art.beam(offset(i,0),offset(i,.14),.014,'#695f54');
    }
    if(i%16===0)yield;
  }
  const walk:MapPoint[]=[[-26.38,-266.78],[-24.23,-272.02],[-21.82,-277.03],[-20.18,-279.72]];
  for(let i=1;i<walk.length;i++){
    const [x,z]=walk[i-1],dx=walk[i][0]-x,dz=walk[i][1]-z,d=Math.hypot(dx,dz);
    for(let k=0;k<d-.38;k+=.56){
      const u=x+dx*k/d,v=z+dz*k/d;
      if(Math.abs(v+272.02)<.59)continue;
      const a=u+dz*.83/d,b=v-dx*.83/d;
      art.grade(oval(a,b,.62,.56,9),.071,'#739058');
      art.tree(a,b,.77+.21*Math.sin(4*k),k%2<1?'#537556':'#406642',k%3<.5,'canopy');
      art.tree(u+dz*.398/d,v-dx*.398/d,.27,k%2<1?'#9faa54':'#a77757',false,'canopy');
      if(Math.round(k/.56)%4===1){
        art.box(u+dz*.58/d,v-dx*.58/d,.37,.12,.094,art.floor(u,v)+.054,'#ab7953',-Math.atan2(dz,dx));
      }
    }
    yield;
  }
  // Raised lookout, with a gap in the inland rail for the boardwalk.
  const lookout=yard(art,-19.93,-278.14,.424),level=lookout.grade(0,0)+.495;
  for(let i=0;i<13;i++){
    const v=(i-6)*.159,w=1.11-.036*Math.abs(i-6);
    lookout.box(.016,v,w,.152,.082,level-.082,i%2?'#b59670':'#bc9871');
  }
  for(const sign of [-1,1]){
    for(const u of [-.32,.4]){
      const [x,z]=lookout.at(u,sign*.827),base=art.floor(x,z);
      art.cylinder(x,z,.061,level-base+.17,base-.018,'#666d68',8);
    }
    art.beam(lookout.point(-.33,.84*sign,level+.139),lookout.point(.4,.84*sign,level+.139),.025,'#f2d68c');
    lookout.box(.114,sign*.637,.38,.109,.079,level,'#6c4e36');
    art.lamp(...lookout.at(.41,sign*.833),level+.173);
  }
  art.beam(lookout.point(.4,-.84,level+.139),lookout.point(.4,.84,level+.139),.027,'#f2d68c');
  yield;
  const garden:MapPoint[]=[[-27.1,-265.6],[-25.95,-269.51],[-24.21,-273.57],[-21.76,-278.51],
    [-19.61,-282.98],[-17.02,-286.68],[-15.78,-287],[-16.67,-285.16],[-19.21,-283.12],
    [-20.89,-279.12],[-23.41,-273.14],[-25.26,-269.1],[-27.1,-265.6]];
  art.grade(garden,.042,'#79954f');
  art.path(garden,.21,.092,'#d1be98');
  for(const [i,[x,z]] of garden.slice(1,8).entries()){
    const pad=yard(art,x,z,.414);
    const y=pad.grade(0,0)+.09;
    for(const s of [-1,1])pad.box(s*.407,0,.063,.074,.46,y,'#594438');
    for(let k=-2;k<=2;k++)pad.box(k*.212,0,.136,.75,.043,y+.443,'#b77850');
    pad.box(0,.299,.68,.131,.107,y,'#917151');
    art.glow(x,z,y+.37,1.8,2.3);
    if(i%2)yield;
  }
  for(let i=0;i<30;i++){
    const z=-281.27+i*.497,x=-22.02-(z+281.27)*.455;
    art.tree(x,z,.72+.31*Math.cos(i),i%2?'#619152':'#548053',i%4===0,'canopy');
    if(i%3===0)art.lamp(x+.25,z,art.floor(x,z)+.391);
  }
}
