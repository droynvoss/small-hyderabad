import type { Arcade } from './city-life-models';
import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, walls, word } from './hitec-facade';
import type { SiteArt } from './site-model-kit';
import { parkedCar } from './saidabad-art';

const trim='#dfcfaf',metal='#525960',glass='#415864';
export const parking={x:52.11,z:170.37,angle:-1.39};
// The permanent displays come first. The remaining three fill in on Sundays.
// Keep openings at the school gates and across the service drive.
export const marketWalk={x:119.79,regular:[130.16,132.01,134.31,135.12,136.93,138.59],sunday:[132.82,137.76,139.42]};

export function parkingTower(art:SiteArt){
  const {x,z,angle}=parking,q=yard(art,x,z,angle);
  const y=q.grade(0,0)+.106;
  art.grade(q.rectangle(0,.17,5.31,2.86),.072,'#a2a096');
  art.path([q.at(2.07,1.23),q.at(2.03,1.68),q.at(.39,1.68),q.at(0,1.43),q.at(0,.81)],.41,.083,'#7f8180');
  art.path([q.at(0,1.43),q.at(-.38,1.68),q.at(-2.34,1.68)],.41,.085,'#7f8180');
  // Open-sided puzzle racks, a central lift shaft and five commercial storeys above.
  q.box(0,0,4.64,2.02,.17,y-.17,'#aaa595');
  q.box(0,-.76,4.64,.5,2.4,y,metal);
  for(let i=0;i<8;i++){
    const b=y+i*.34;
    for(const side of [-1,1]){
      q.box(side*1.36,.15,1.88,1.72,.048,b,'#a7aaab');
      q.box(side*1.36,1.027,1.88,.033,.037,b+.035,i%2?'#a1b3b4':'#ced5cf','metal');
      if(i===7)continue;
      for(let j=0;j<3;j++){
        const u=side*(.74+j*.61);
        q.box(u,.505,.51,.86,.025,b+.051,'#60686a');
        if((j+i*3+side)%4===0)continue;
        const paint=['#ac5c43','#ddd8cc','#607e90','#a7a69a'][(j+i+side+1)%4];
        q.box(u,.721,.206,.443,.1,b+.094,paint);
        q.box(u,.701,.19,.24,.078,b+.185,glass,'glass');
        q.box(u,.714,.166,.17,.023,b+.257,paint);
      }
    }
  }
  for(const u of [-2.29,-1.69,-1.06,-.419,.419,1.06,1.69,2.29]){
    q.box(u,.99,.051,.067,2.42,y,metal);
    q.box(u,.99,.011,.078,2.41,y,'#f1cd89','accent-lamp');
  }
  const top=y+2.42;
  q.box(0,0,4.7,2.06,1.87,top,'#bdb9ab');
  for(const face of walls(art,q.rectangle(0,0,4.7,2.06))){
    const count=Math.ceil(face.length/.24);
    for(let i=0;i<5;i++){
      const b=top+i*.371;
      face.panel(.017,.983,b+.04,b+.326,glass,'glass');
      face.ledge(0,1,b,b+.045,.048,'#cbc5b6');
      for(let j=1;j<count;j++){
        face.ledge((j-.055)/count,(j+.055)/count,b+.036,b+.34,.04,'#898c88');
        if((i+j)%5===0)face.panel((j-.86)/count,(j-.085)/count,b+.055,b+.301,'#c6b38c','window-light',.019);
      }
    }
  }
  q.box(0,0,4.82,2.17,.084,top+1.87,creamRoof);
  for(const u of [-1.77,-1.18,1.18,1.77])q.box(u,-.32,.49,.87,.07,top+1.97,'#425667','roof-glazing');
  q.box(0,-.04,1.32,1.21,.24,top+1.94,metal);
  q.box(0,1.149,3.18,.13,.273,top-.015,'#424550');
  word(walls(art,q.rectangle(0,1.149,3.18,.13))[2],'NAMPALLY PARKING',.5,top+.12,.034,'#ffe0ac',false,.015,'lamp');
  for(const side of [-1,1]){
    q.box(1.81*side,1.25,.68,.19,.092,y,'#968c7e');
    art.tree(...q.at(1.81*side,1.25),.86,'#537046',true,'canopy');
    poleLight(art,...q.at(2.25*side,1.18),.56);
  }
  for(const side of [-1,1])parkedCar(art,...q.at(side*1.18,1.253),angle,side===1?'#4d6977':'#e3ded3');
}
const creamRoof='#d2cbbc';

function* arcades(art:SiteArt,segments:Arcade[]){
  for(const [start,end,side,depth] of segments){
    const dx=end[0]-start[0],dz=end[1]-start[1],length=Math.hypot(dx,dz);
    const [x,z]=side<0?end:start,q=yard(art,x,z,Math.atan2(dz*side,dx*side));
    const bays=Math.round(length/.655),w=length/bays;
    const y=Math.max(q.grade(0,0),q.grade(length,0),q.grade(length/2,0))+.078;
    const back=q.rectangle(length/2,-depth/2-.17,length,depth-.34);
    const plinth=Math.min(...back.map(p=>art.floor(...p)),y)-.12;
    art.prism(back,plinth,y+.585-plinth,'#978068');
    q.box(length/2,-depth/2,length,depth,.546,y+.568,'#aa9980');
    q.box(length/2,-depth/2,length+.023,depth+.094,.057,y+1.11,creamRoof);
    q.box(length/2,-depth/2,length,depth,.037,y+.558,trim);
    art.grade(q.rectangle(length/2,0,length,.74),.092,'#bfac8e');
    for(const v of [-depth,0]){
      q.box(length/2,v,length,.063,.082,y+1.166,stone);
      q.box(length/2,v,length,.073,.02,y+1.248,trim);
    }
    for(const u of [0,length]){
      q.box(u,-depth/2,.071,depth,.088,y+1.166,stone);
      for(let j=0;j<2;j++){
        const v=-.46-(depth-.55)*(j+.36)/2;
        q.box(u,v,.025,.19,.287,y+.685,glass,'glass');
        q.box(u,v,.057,.225,.038,y+.658,trim);
      }
    }
    for(let i=0;i<=bays;i++){
      const u=i*w,g=q.grade(u,0);
      q.box(u,0,.11,.155,y+.427-g,g,'#95856f');
      q.box(u,0,.135,.172,.069,g+.08,trim);
      q.box(u,0,.151,.181,.045,y+.323,trim);
      if(i===bays)break;
      const a=u+w*.5;
      q.box(a,-depth-.009,w*.53,.038,.287,y+.69,glass,'glass');
      q.box(a,-depth-.035,.019,.026,.29,y+.686,trim);
      q.box(a,-depth-.042,w*.67,.116,.039,y+.992,trim);
      q.box(a,-depth-.022,w*.74,.045,.361,y+.026,i%3===0?'#567171':'#70685f');
      q.box(a,-depth-.083,w*.83,.181,.035,y+.39,i%2?'#955c45':'#b58a59');
      if(i%2===0)q.box(a,-depth-.03,.152,.029,.033,y+.454,'#ffd091','lamp');
      if(i%4===1)q.box(a,-depth-.04,w*.44,.029,.253,y+.707,'#eed09a','window-light');
      // Model the arch as a ring of stone voussoirs, leaving a real opening beneath.
      for(let j=0;j<10;j++){
        const at=(k:number)=>q.point(a-Math.cos(k*Math.PI/10)*(w-.105)*.5,.018,y+.362+.181*Math.sin(k*Math.PI/10));
        art.beam(at(j),at(j+1),.058,j===4||j===5?trim:'#c0ae90',.124);
        art.surface([at(j),at(j+1),q.point(a-Math.cos((j+1)*Math.PI/10)*(w-.105)*.5,0,y+.565),
          q.point(a-Math.cos(j*Math.PI/10)*(w-.105)*.5,0,y+.565)],'#a29077');
      }
      q.box(a,-.327,w*.85,.026,.329,y+.015,'#4d504a','glass');
      const fascia=['#76504b','#45665d','#996b40','#4d5666'][i%4];
      q.box(a,-.294,w*.86,.044,.102,y+.334,fascia);
      for(const k of [-1,0,1]){
        q.box(a+k*.121,-.241,.094,.11,.134,y+.049,['#cf9160','#bc6557','#7b9d93'][(i+k+1)%3]);
        q.box(a+k*.121,-.238,.084,.092,.021,y+.184,'#d0ae76','gold');
      }
      const [U,V]=q.at(a,.012);
      art.arch(U,V,y+.68,w*.62,.327,q.angle,trim,false);
      art.arch(...q.at(a,.019),y+.688,w*.48,.287,q.angle,'#4e5959',false,'glass');
      q.box(a,.026,.022,.022,.26,y+.69,trim);
      q.box(a,.039,w*.71,.094,.045,y+.666,'#d0bea1');
      q.box(a,-.108,.19,.049,.021,y+.518,'#ffdb9b','lamp');
      if(i%3===1)art.glow(U,V,y+.42,1.45,3.1);
      if(i%5===0){
        q.box(a,-depth*.6,.31,.35,.116,y+1.17,stone);
        q.box(a,-depth*.6,.344,.383,.028,y+1.286,trim);
      }
      if(i%4===0)yield;
    }
  }
}
const stone='#ad9981';

function bakery(art:SiteArt){
  const q=yard(art,104.27,240.25,-1.51),y=q.grade(0,0)+.082;
  q.box(0,0,1.46,2.68,1.16,y-.12,'#c3ac93');
  q.box(0,0,1.52,2.74,.059,y+1.04,creamRoof);
  q.box(0,.18,.69,.77,.119,y+1.1,'#998e82');
  for(const face of walls(art,q.rectangle(0,0,1.46,2.68))){
    face.panel(.04,.96,y+.577,y+.946,'#45636d','glass');
    for(let j=1;j<6;j++)face.ledge(j/6-.01,j/6+.01,y+.55,y+.98,.039,trim);
  }
  q.box(0,1.361,1.48,.063,.447,y,'#393936','glass');
  for(let i=0;i<2;i++)for(const s of [-1,1]){
    for(let j=0;j<5;j++)q.box(s*(.256+i*.17),1.41,.151,.05,.048,y+.057+j*.052,
      ['#cb614e','#e4b964','#588894','#d397ad'][(i+j)%4]);
    q.box(s*.181,1.42,.021,.025,.34,y,creamRoof);
  }
  q.box(0,1.406,1.52,.135,.171,y+.371,'#504847');
  const fascia=walls(art,q.rectangle(0,1.406,1.52,.135))[2];
  word(fascia,'KARACHI BAKERY',.58,y+.459,.021,'#fff1d7',false,.018,'lamp');
  facadeMark(fascia,'KB',.099,y+.456,.244,.153,.018,'#f883ad',true,'KARACHI EMBLEM');
  for(let j=0;j<10;j++)q.box(-.68+j*.15,1.45,.038,.026,.018,y+.357,'#ffe3ad','lamp');
  art.grade(q.rectangle(0,1.638,1.69,.513),.087,'#c0ab92');
  art.uplight(...q.at(0,1.59),1.82,5.3);
  for(const u of [-.52,-.32,.42,.61]){
    for(const v of [1.612,1.787])art.ellipsoid(...q.at(u,v),y+.041,.043,.041,.019,'#393d39',q.angle);
    q.box(u,1.71,.083,.177,.075,y+.051,u>0?'#ad614b':'#465965');
    q.box(u,1.682,.072,.098,.024,y+.13,'#3f4444');
    q.box(u,1.786,.113,.023,.066,y+.119,metal);
  }
}

export function* streetScene(art:SiteArt,id:string,runs?:Arcade[]){
  if(runs)yield* arcades(art,runs);
  if(id==='karachi-bakery-mj-market')bakery(art);
  if(id==='abids-sunday-book-bazaar'){
    const {x}=marketWalk;
    art.path([[x,129.75],[x,133.19]],1.02,.089,'#bda990');
    art.path([[x,133.91],[x,139.87]],1.02,.089,'#bda990');
    for(const z of [130.51,132.44,135.51,137.34,139.85])poleLight(art,x+.48,z,.53);
    for(const [u,v] of [[120.74,132.62],[120.93,137.57],[120.73,140.29]])
      art.tree(u,v,1.13,'#52754e',false,'canopy');
  }
}
