import { yard } from './heritage-district-kit';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import { middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { roadTwoSites, type RoadTwoKey } from './western-and-station-sites';
import grounds from './road-two-grounds.json';
import survey from './western-and-station-survey.json';

const sandstone='#ddc7aa',silver='#c7c8bd',steel='#2e424d',cream='#efebda';
const roadFrame=(art:SiteArt)=>yard(art,-1321.94,-135.455,.471);

// Grass is cut around the mapped roads. Never draw a second copy of the
// driveway. Adjacent lots share a single boundary run with gaps at the gates.
export function* roadTwoGrounds(art:SiteArt,key:keyof typeof grounds){
  const {garden,walls:runs,trees,walks}=grounds[key];
  const g=roadFrame(art);
  for(const [p,...holes] of garden as Ring[][])art.grade(p,.029,key==='cyientIT'?'#849462':'#a3a784',holes);
  yield* buildFrontage(art,runs as Ring[],{masonry:'#b8ab92',cap:cream,iron:steel,base:.12,rail:.125,pitch:1.34,picketSpacing:.19});
  for(const p of walks)art.path(p as Ring,.288,.061,'#d3c2a6');
  for(const [i,[x,z,h]] of trees.entries()){
    art.tree(x,z,h,['#658346','#406d4f','#547938','#719146'][i%4],i%9===1);
    if(i%20===0)yield;
  }
  if(key==='aquilaA'||key==='aquilaB'){
    for(const u of key==='aquilaA'?[6.16]:[-8.04,-.41]){
      const y=g.grade(u,-4.89);
      g.box(u,-4.89,.4,.65,.35,y+.029,sandstone);
      g.box(u,-4.89,.414,.664,.142,y+.196,'#376070','glass');
      g.box(u,-4.89,.54,.79,.052,y+.37,silver);
      art.lamp(...g.at(u,-5.16),y+.39);
    }
  }
  if(key==='aquilaB'){
    art.grade(g.rectangle(-7.05,.3,.74,9.14),.052,'#bcac98');
    for(const v of [-3.57,-.94,1.69,4.26]){
      const y=g.grade(-7.31,v);
      g.box(-7.31,v,.12,.44,.081,y+.069,sandstone);
      g.box(-6.79,v,.034,.034,.42,y+.06,steel);
      g.box(-6.79,v,.072,.072,.091,y+.48,'#fff2cf','lamp');
      art.lamp(...g.at(-6.79,v),y+.524);
    }
  }
}

function entry(art:SiteArt,f:Wall,y:number,width:number,projection:number){
  const d=width/(2*f.length);
  f.panel(.5-d,.5+d,y+.029,y+.447,'#284455','glass',.068);
  f.ledge(.5-d,.5+d,y+.446,y+.497,projection,cream);
  for(const s of [-1,1]){
    const [x,,z]=f.point(.5+s*d*.89,y,projection*.83);
    art.cylinder(x,z,.025,.43,y+.018,silver,8);
    art.glow(x,z,y+.424,1.26,2.8);
  }
}

function* hospital(art:SiteArt,p:Ring,h:number){
  const q=yard(art,...middle(p),.529),base=q.grade(0,0),top=base+h;
  const brick='#a36142',glass='#548580';
  art.prism(p,base-.13,h+.13,brick,'#bcbaa9');
  roofEdge(art,p,top+.038,sandstone,.053);
  for(const f of walls(art,p)){
    // Survey rings can start at any corner. The short north face looks
    // down the arrival lane, opposite the plot's rear service court.
    const end=f.length<5;
    for(let j=0;j<18;j++){
      const y=base+j*h/18;
      if(end){
        for(const [l,r] of [[.012,.264],[.736,.988]]){
          f.panel(l,r,y+.043,y+.224,'#344d54','glass',.018);
          f.ledge(l,r,y+.222,y+.376,.058,sandstone);
        }
      }else{
        for(let k=0;k<26;k++){
          const t=(k+.5)/26;
          f.panel(t-.011,t+.011,y+.075,y+.307,'#476472',(j*9+k*11)%29<3?'window-light':'glass',.018);
        }
      }
      if(j%5===0)yield;
    }
    if(end){
      f.panel(.298,.702,base+.04,top-.03,glass,'glass',.028);
      for(let j=1;j<17;j++)f.panel(.298,.702,base+j*h/18,base+j*h/18+.041,steel,'metal',.049);
      for(let j=1;j<9;j++)f.panel(.30+.05*j,.304+.05*j,base+.09,top-.85,steel,'metal',.048);
      for(const t of [.27,.704]){
        f.ledge(t,t+.026,base,top+.048,.093,cream);
        f.ledge(t-.022,t+.046,top-.43,top+.086,.108,brick);
      }
      if(f.nz<0){
        f.panel(.322,.678,top-.868,top-.065,'#f3f3ea','floodlit',.077);
        facadeMark(f,'CONTINENTAL HOSPITALS',.5,top-.463,1.29,.734,.089,'#126d65');
        entry(art,f,base,1.62,.295);
      }
    }else{
      for(const t of [.113,.874])f.ledge(t,t+.012,base+.4,top+.04,.062,sandstone);
      for(const j of [1,7,13,17])f.ledge(.01,.99,base+j*h/18,base+j*h/18+.045,.049,cream);
    }
  }
  q.box(0,-3.37,3.52,2.71,.27,top,cream);
  q.box(-1.35,.92,.81,5.79,.23,top,silver);
  for(let j=0;j<7;j++)for(const s of [-1,1]){
    const u=s*.74,v=-1.42+j*.88;
    q.box(u,v,.72,.64,.118,top+.026,'#9b9b91');
    art.cylinder(...q.at(u,v),.244,.04,top+.144,steel,10);
  }
}

function* paradigm(art:SiteArt,p:Ring,h:number){
  const q=yard(art,...middle(p),.57),base=q.grade(0,0),top=base+h;
  const plan:Ring=[];
  for(let i=0;i<4;i++)for(let j=0;j<=5;j++){
    const angle=(i-1)*Math.PI/2+j*Math.PI/10;
    plan.push(q.at((i<2?1.76:-1.76)+.35*Math.cos(angle),(i===1||i===2?4.475:-4.475)+.35*Math.sin(angle)));
  }
  art.prism(plan,base-.14,h+.14,steel,'#b7bab6');
  const faces=walls(art,plan);
  for(const [index,f] of faces.entries()){
    const main=f.length>2;
    f.panel(0,1,base+.05,top-.08,'#4279a1','glass',.011);
    for(let j=0;j<19;j++){
      const y=base+j*h/19;
      f.panel(0,1,y+.066,y+.327,j<4?'#385467':j%3?'#5889ac':'#6895b5','glass',.016);
      f.panel(0,1,y+.358,y+.395,silver,'metal',.023);
      if(main&&j>1){
        const t=((j*47+index*19)%83)/100;
        f.panel(t+.022,t+.118,y+.131,y+.267,'#89a7b6','window-light',.02);
      }
    }
    if(main){
      const n=Math.ceil(f.length/.284);
      for(let k=1;k<n;k++)f.panel((k-.031)/n,(k+.031)/n,base+.055,top-.06,'#334d62','metal',.03);
      f.ledge(.142,.185,base,top,.064,'#514844');
      f.ledge(.198,.21,base,top,.057,steel);
      if(index===5){
        f.panel(.56,.81,top-.963,top-.085,'#f8f7ef','floodlit',.072);
        facadeMark(f,'TCS',.685,top-.522,1.91,.74,.09,'#153852');
      }
      if(index===17)entry(art,f,base,1.95,.38);
      if(index===23){
        f.panel(.27,.73,top-1.18,top-.12,steel,'metal',.076);
        facadeMark(f,'RAJAPUSHPA',.5,top-.65,1.32,.953,.095,cream);
      }
    }
    if(index%5===0)yield;
  }
  roofEdge(art,plan,top+.038,'#504f50',.112);
  q.box(.82,-.35,1.31,6.64,.25,top,'#a1a098');
  for(let i=0;i<9;i++){
    q.box(-.73,-3.74+i*.93,1.33,.813,.146,top+.025,silver);
    for(const s of [-1,1])art.cylinder(...q.at(-.73+s*.32,-3.74+i*.93),.246,.03,top+.171,steel,10);
  }
  const g=roadFrame(art);
  art.grade(g.rectangle(-19,-5.28,3.2,1.04),.043,'#8e928b');
  for(let i=0;i<=8;i++)g.box(-20.48+i*.37,-5.28,.018,.65,.01,g.grade(-20.48+i*.37,-5.28)+.058,cream);
}

function* cyient(art:SiteArt,plans:Ring[],heights:number[]){
  for(const [i,p] of plans.entries()){
    const [x,z]=middle(p),base=art.floor(x,z),h=heights[i],top=base+h,levels=[7,7,5,3,2][i];
    const stone=i===3?'#bd9473':'#ded7bd';
    art.prism(p,base-.14,h+.14,stone,'#c2bcae');
    roofEdge(art,p,top+.034,silver,.046);
    const faces=walls(art,p);
    for(const [j,f] of faces.entries()){
      for(let k=0;k<levels;k++){
        const y=base+k*h/levels;
        f.panel(.026,.974,y+.054,y+h/levels-.068,i===3?'#4a6662':'#416c77','glass',.018);
        f.ledge(0,1,y+h/levels-.069,y+h/levels-.028,.043,cream);
        if(f.length>2&&k%2)f.panel(.33,.48,y+.08,y+h/levels-.081,'#99a3a5','window-light',.023);
      }
      if(f.length>1.3){
        const n=Math.ceil(f.length/.61);
        for(let l=1;l<n;l++)f.ledge(l/n-.006,l/n+.006,base+.035,top,.057,stone);
      }
      if(!i&&!j){
        f.panel(.27,.73,top-.714,top-.073,'#124563','metal',.08);
        facadeMark(f,'CYIENT',.5,top-.39,2.18,.39,.092,cream);
      }
    }
    const q=yard(art,x,z,.561);
    if(i<3){
      const count=i===2?3:5;
      for(let j=0;j<count;j++)for(const s of [-1,1])
        q.box(s*(i===2?.55:.84),(j-(count-1)/2)*.57,i===2?.98:1.48,.485,.056,top+.025,'#2e464e','glass');
    }else if(i===3){
      art.cylinder(x,z,1.10,.133,top,'#365867',8,.29,'glass');
      art.cylinder(x,z,.32,.08,top+.134,cream,8);
    }
    yield;
  }
  const q=roadFrame(art);
  // The central landscaped island is ringed by the existing campus lane.
  const island=q.at(-37.19,-.1);
  art.grade(oval(...island,1.69,1.69,32),.049,'#799959');
  for(let i=0;i<5;i++){
    const r=.76+i*.186;
    art.path(Array.from({length:18},(_,j)=>q.at(-37.19+r*Math.cos(.36+j*.138),-.10+r*Math.sin(.36+j*.138))),.117,.084+i*.023,sandstone);
  }
  for(const [u,v] of [[-38,-.75],[-36.51,-.89],[-37.18,-.29]])art.tree(...q.at(u,v),1.12,'#4a713f',false);
  const pitch=yard(art,...q.at(-30.47,4.24),.551);
  art.grade(pitch.rectangle(0,0,5.63,4.03),.046,'#598059');
  art.path([...pitch.rectangle(0,0,5.01,3.49),pitch.at(-2.505,-1.745)],.019,.065,cream);
  art.path([pitch.at(0,-1.735),pitch.at(0,1.735)],.021,.065,cream);
  art.path(oval(...pitch.at(0,0),.51,.51,26),.021,.065,cream);
  for(const s of [-1,1])art.path([pitch.at(s*2.5,-.77),pitch.at(s*1.93,-.77),pitch.at(s*1.93,.77),pitch.at(s*2.5,.77)],.019,.065,cream);
  for(const u of [-31.15,-29.34]){
    art.grade(q.rectangle(u,-3.14,1.52,3.2),.048,'#5f8981');
    const edges=q.rectangle(u,-3.14,1.29,2.89);
    art.path([...edges,edges[0]],.02,.068,cream);
    q.box(u,-3.14,1.46,.018,.116,q.grade(u,-3.14)+.052,steel);
  }
  // Circular utility terrace next to the learning centre.
  const tank=q.at(-23.63,-4.71),y=art.floor(...tank);
  art.cylinder(...tank,1.18,.162,y+.03,sandstone,24);
  art.cylinder(...tank,.99,.024,y+.194,'#749b9c',24);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3;
    art.beam([tank[0],y+.232,tank[1]],[tank[0]+Math.cos(t),y+.234,tank[1]+Math.sin(t)],.024,cream);
  }
}

export function* roadTwo(art:SiteArt,key:RoadTwoKey){
  yield* roadTwoGrounds(art,key);
  const plans=survey[key].map(record=>record.p as Ring);
  const heights=roadTwoSites.find(site=>site.key===key)!.footprintHeights;
  if(key==='continental')yield* hospital(art,plans[0],heights[0]);
  else if(key==='paradigm')yield* paradigm(art,plans[0],heights[0]);
  else yield* cyient(art,plans,heights);
}
