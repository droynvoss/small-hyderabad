import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls } from './hitec-facade';
import { perimeter } from './campus-arrivals';
import type { Ring, SiteArt } from './site-model-kit';
import plan from './raj-plan.json';

// Ten metres per map unit. Existing road ribbons carry through the grounds.
// Plan edges and building shapes use the city survey and Esri World Imagery.
// The crests, track, pavilion and teaching blocks reference the campus sites.
// Heights, tree positions, planting and unmarked entrances are illustrative.
type Plot={p:Ring;holes:Ring[]};
type Wing=Plot & {kind:string;h:number;entry?:number;solar?:[number,Ring];roof?:[number,number,number]};
type Rectangle=[number,number,number,number,number];
type Campus={
  blocks:Wing[];pads:Plot[];aprons:Plot[];trees:[number,number,number][];
  gates:[number,number,number][];walls:Ring[];walks:Ring[];parking:Rectangle[];
  fields:(Plot & {furrows:Ring[]})[];orchard:Ring;courts:Rectangle[];track:Rectangle|null;
};
const ivory='#f8efdb',iron='#465862',glass='#395863',bottle='#16654c';
const canopy=['#457749','#518751','#629141','#3b6944','#84a545','#367858'];
const crops=['#7d905d','#9f985f','#968563','#a38963','#718962','#89986a','#9d8b66','#ada17c'];

function stand(art:SiteArt,main:boolean){
  const q=main?yard(art,-543.8,884.78,-.07):yard(art,-610.65,1002.36,1.64);
  const w=main?3.4:3.75,d=main?1.56:1.12;
  const y=Math.max(...q.rectangle(0,0,w,d).map(p=>art.floor(...p)))+.04;
  q.box(0,d*.27,w,d*.44,.73,y,ivory);
  for(let row=0;row<8;row++){
    const v=-d*.5+(row+.5)*d*.55/8;
    q.box(0,v,w,d*.55/8,.057*(row+1),y,'#d7ded9');
    for(const side of [-1,1])q.box(w*side*.235,v,w*.39,d*.04,.011,y+.057*(row+1),'#a4bfc9');
  }
  for(let i=-2;i<=2;i++){
    q.box(w*i*.24,-.33*d,.042,.042,.91,y,iron);
    art.beam(q.point(w*i*.24,-.34*d,y+.72),q.point(w*i*.24,.16*d,y+.92),.025,iron);
  }
  q.box(0,0,w,d,.056,y+.914,main?'#92baca':'#bbc4be');
  for(let i=-8;i<=8;i++)q.box(i*w/17,0,.018,d,.019,y+.97,'#d4dfdd');
  if(main){
    const f=walls(art,q.rectangle(0,0,w,d))[0];
    f.ledge(.19,.81,y+.728,y+.969,.021,bottle);
    facadeMark(f,'PJTAU SPORTS COMPLEX',.5,y+.85,w*.55,.154,.034,ivory,false,null);
  }
}

function wing(art:SiteArt,{p,holes,h,entry,kind,solar,roof}:Wing,academy:boolean){
  if(kind==='stand'||kind==='westStand')return stand(art,kind==='stand');
  const grade=p.map(v=>art.floor(...v)),y=Math.max(...grade)+.05,low=Math.min(...grade)-.045;
  const top=y+h,small=kind==='annex',hall=kind==='hall'||kind==='indoor';
  const wall=academy?'#e8dac1':kind==='vet'?'#f3dfbf':hall?'#dddacb':'#e6d6b6';
  const trim=academy?'#aa6044':hall?'#466b77':'#9e6446';
  art.prism(p,low,top-low,wall,hall?'#8aaaba':small?'#b7af99':'#d1c8b5',holes);
  const outer=walls(art,p);
  if(small){
    const face=outer.reduce((a,b)=>a.length>b.length?a:b);
    if(face.length>.48)face.panel(.13,.87,y+h*.29,y+h*.73,glass,'glass',.015);
    return;
  }
  roofEdge(art,p,top+.024,ivory,.058);
  for(const hole of holes){
    roofEdge(art,hole,top+.024,ivory,.058);
    art.grade(hole,.043,'#7fa45c');
  }
  const floors=hall?1:Math.max(1,Math.round(h/.408)),step=h/floors;
  for(const f of [...outer,...holes.flatMap(r=>walls(art,r,true))]){
    if(f.length<.44)continue;
    const bays=Math.max(1,Math.round(f.length/(hall?.84:.58)));
    for(let j=0;j<floors;j++){
      const base=y+j*step;
      if(f.length>1)f.ledge(.01,.99,base+step*.82,base+step*.917,.035,ivory);
      for(let i=0;i<bays;i++){
        const a=(i+.135)/bays,b=(i+.865)/bays;
        f.panel(a,b,base+step*(hall?.48:.29),base+step*.798,glass,'glass',.012);
        if(f.length>1.45)f.ledge(a,b,base+step*.227,base+step*.29,.023,trim);
      }
    }
    if(f.length>1.75)for(let i=1;i<bays;i+=2){
      const t=i/bays;
      f.ledge(t-.024/f.length,t+.024/f.length,y+.04,top,.036,ivory);
    }
  }
  // Array positions and stair cores are inset from parapets and inner courts.
  if(solar){
    const [turn,rows]=solar;
    for(const [x,z] of rows){
      const row=yard(art,x,z,turn);
      row.box(0,0,.66,.354,.041,top+.013,'#9da4a4');
      row.box(0,0,.63,.326,.012,top+.054,'#394e69', 'roof-glazing');
      row.box(0,0,.014,.323,.008,top+.066,'#97abc1');
    }
  }else if(roof){
    const q=yard(art,...roof);
    q.box(0,0,.54,.38,.208,top,wall);
    q.box(0,0,.603,.437,.036,top+.208,ivory);
    q.box(0,.191,.124,.015,.181,top,iron);
  }
  if(entry===undefined)return;
  const face=outer[entry],width=Math.min(1.76,face.length*.89),u=width*.5/face.length;
  face.panel(.5-u*.53,.5+u*.53,y,y+.326,'#243f46','glass',.055);
  face.ledge(.5-u,.5+u,y+.33,y+.384,.18,trim);
  for(const t of [.5-u*.88,.5+u*.88]){
    const [x,,z]=face.point(t,y,.135);
    art.box(x,z,.044,.044,.34,y,ivory);
  }
  const logo=kind==='academy'?'NAARM':kind==='faculty'?'PJTAU':undefined;
  if(logo||kind==='vet'){
    const caption=logo??'PVNRTVU';
    face.ledge(.5-u,.5+u,y+.385,y+.735,.065,'#fffef4');
    facadeMark(face,caption,.5,y+.56,width*.92,.316,.078,bottle,false,logo);
  }
}

// Two true semicircles and parallel straights keep the lanes equally spaced.
function athletics(art:SiteArt,[x,z,w,d,a]:Rectangle,main:boolean){
  const q=yard(art,x,z,a*Math.PI/180),straight=(d-w)/2;
  const lap=(r:number)=>{
    const loop:Ring=[];
    for(const side of [-1,1])for(let i=0;i<=20;i++){
      const t=Math.PI*i/20;
      loop.push(q.at(side*r*Math.cos(t),side*(straight+r*Math.sin(t))));
    }
    return loop;
  };
  const count=main?8:4;
  art.grade(lap(w/2),.048,main?'#bd7650':'#b29468');
  art.grade(lap(w/2-count*.12),.057,'#8ead59');
  for(let i=0;i<=count;i++){
    const line=lap(w/2-i*.12);
    art.path([...line,line[0]],.014,.069,'#f4dfbc');
  }
  art.path([q.at(w/2,straight),q.at(w/2-count*.12,straight)],.032,.071,ivory);
  if(main){
    art.grade(q.rectangle(0,0,.54,2.45),.066,'#d3b87d');
    for(const end of [-1,1]){
      art.path([q.at(-.26,end),q.at(.26,end)],.018,.077,ivory);
      for(const u of [-.04,0,.04])q.box(u,end,.013,.013,.086,q.grade(u,end)+.071,ivory);
    }
  }else{
    const lines=q.rectangle(0,0,5.9,10.2);
    art.path([...lines,lines[0]],.027,.071,ivory);
    art.path([q.at(-2.95,0),q.at(2.95,0)],.023,.071,ivory);
    for(const v of [-5.1,5.1]){
      for(const u of [-.37,.37])q.box(u,v,.022,.022,.25,q.grade(u,v)+.068,ivory);
      q.box(0,v,.785,.025,.022,q.grade(0,v)+.316,ivory);
    }
  }
}

function* campus(art:SiteArt,key:keyof typeof plan){
  const site=plan[key] as unknown as Campus;
  for(const [i,{p,holes}] of site.pads.entries()){
    art.grade(p,.026,i%3?'#8ca65f':'#91ac66',holes);
    if(i%6===5)yield;
  }
  for(const [i,{p,holes}] of site.aprons.entries()){
    art.grade(p,.038,'#d1c5ac',holes);
    if(i%10===9)yield;
  }
  for(const [i,plot] of site.fields.entries()){
    art.grade(plot.p,.05,crops[i%crops.length],plot.holes);
    for(const row of plot.furrows)art.path(row,.048,.071,i%3?'#9eab62':'#878457');
    if(i%4===3)yield;
  }
  for(const [x,z] of site.orchard){
    art.grade(yard(art,x,z).rectangle(0,0,5.35,4.91),.043,'#b3a16d');
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
      art.tree(x+i,z+j*.91,.5+.028*(i+2),canopy[(i+j+6)%6],false,'canopy',.045);
    yield;
  }
  for(const path of site.walks)art.path(path,.237,.059,'#dbc8a9');
  if(site.track)athletics(art,site.track,key==='track');
  for(const [i,[x,z,w,d,a]] of site.courts.entries()){
    const q=yard(art,x,z,a*Math.PI/180),line=q.rectangle(0,0,w-.28,d-.32);
    art.grade(q.rectangle(0,0,w,d),.048,'#c28362');
    art.grade(line,.062,i===1?'#477894':'#4e866e');
    art.path([...line,line[0]],.022,.075,ivory);
    art.path([q.at(.14-w/2,0),q.at(w/2-.14,0)],.02,.075,ivory);
    if(i===1){
      for(const side of [-1,1]){
        const v=side*(d/2-.11),y=q.grade(0,v)+.074;
        q.box(0,v,.033,.036,.37,y,iron);
        q.box(0,v,.22,.034,.15,y+.32,ivory);
        q.box(0,v-side*.057,.07,.1,.02,y+.316,'#cf5f39');
      }
    }else q.box(0,0,w-.2,.015,.109,q.grade(0,0)+.073,iron);
  }
  yield;
  for(const [x,z,w,d,a] of site.parking){
    const q=yard(art,x,z,a*Math.PI/180);
    art.grade(q.rectangle(0,0,w,d),.044,'#95948b');
    for(let u=-w/2+.06;u<w/2-.31;u+=.33){
      art.path([q.at(u,-d/2),q.at(u,.54-d/2)],.015,.052,ivory);
      if(Math.sin(8*u)>.12)art.parkVehicle('car',...q.at(u+.165,.3-d/2),q.angle+Math.PI/2,.423);
    }
  }
  yield* perimeter(art,site.walls);
  for(const [x,z,turn] of site.gates){
    const q=yard(art,x,z,turn);
    for(const u of [-.56,.56]){
      const y=q.grade(u,0);
      q.box(u,0,.152,.197,.405,y,'#a07155');
      q.box(u,0,.17,.22,.044,y+.405,ivory);
      poleLight(art,...q.at(u,0),.74);
    }
  }
  for(const block of site.blocks){
    wing(art,block,key==='academy');
    yield;
  }
  for(const [i,[x,z,h]] of site.trees.entries()){
    art.tree(x,z,h,canopy[i%canopy.length],false,'canopy',.028);
    if(i%22===21)yield;
  }
}

export const rajBuilders={
  'raj-campus:academy':(art:SiteArt)=>campus(art,'academy'),
  'raj-campus:vet':(art:SiteArt)=>campus(art,'vet'),
  'raj-campus:track':(art:SiteArt)=>campus(art,'track'),
  'raj-campus:farm':(art:SiteArt)=>campus(art,'farm'),
};
