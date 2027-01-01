import survey from './saidabad-survey.json';
import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import { bench, visitors } from './southeast-art';
import { publicBlock, trees } from './saidabad-art';
import { block, roof } from './streetscape-model-kit';

const chalk='#eee6d2',iron='#38494a',rust='#97614a';
const glass=['#516774','#537687','#547e80'];

// Follow the terrain in short bays. Adjacent bays share a post and the
// gate jambs terminate the run, including on the angled roadside.
function compound(art:SiteArt,line:Ring,paint='#aed0b4'){
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z;
    const length=Math.hypot(dx,dz),q=yard(art,x,z,Math.atan2(dz,dx));
    const n=Math.ceil(length/.86),w=length/n;
    for(let k=0;k<n;k++){
      const u=k*w,y=q.grade(u,0),next=q.grade(u+w,0);
      q.box(u,0,.086,.096,.36,y-.04,paint);
      q.box(u+w/2,0,w,.057,.225+Math.abs(next-y)/2,Math.min(y,next)-.035,paint);
      for(const h of [.19,.29])art.beam(q.point(u,0,y+h),q.point(u+w,0,next+h),.025,iron);
    }
  }
}

function court(art:SiteArt,q:Yard,w:number,d:number){
  art.grade(q.rectangle(0,0,w,d),.056,'#c78661');
  const edge=q.rectangle(0,0,w-.21,d-.23);
  art.path([...edge,edge[0]],.018,.066,chalk);
  for(const u of [-w*.27,0,w*.27])art.path([q.at(u,.11-d/2),q.at(u,d/2-.11)],.018,.067,chalk);
  for(const v of [-1,1])q.box(0,v*(d/2-.074),.034,.034,.31,q.grade(0,v*d/2)+.053,iron);
}

function* academic(art:SiteArt,part:{p:number[][];h:number},label='',holes?:Ring[]){
  const levels=Math.round(part.h/.36);
  const b=yield* publicBlock(art,part,{wall:'#e5ddc4',top:'#d7d6ca',frame:'#f6eedc',
    glass,levels,heading:[-.12,1],holes});
  for(const f of b.faces){
    if(f.length<2.2)continue;
    for(let i=1;i<=levels;i++){
      const y=b.grade+.105+(part.h-.199)*i/levels;
      f.ledge(.006,.994,y-.035,y,.09,'#b1cabb');
      if(f.length>3)f.ledge(.006,.994,y-.267,y-.23,.075,chalk);
    }
  }
  if(label){
    const f=b.front;
    f.ledge(.06,.94,b.top-.07,b.top+.099,.115,'#255956');
    word(f,label,.5,b.top+.014,Math.min(.026,f.length*.2/label.length),chalk,false,.125,'lamp');
    const [x,,z]=f.point(.5,b.grade);
    const door=yard(art,x,z,.125);
    door.box(0,.155,.88,.37,.052,b.grade+.385,'#f6e9cb');
    door.box(0,.028,.59,.07,.31,b.grade+.067,iron);
    for(const side of [-1,1])door.box(side*.38,.295,.061,.062,.39,b.grade,chalk);
    art.glow(...door.at(0,.23),b.grade+.32,1.6,2.8);
  }
  yield;
  return b;
}

function entrance(art:SiteArt){
  const q=yard(art,468.51,580.71,.197),y=q.grade(0,0);
  for(const side of [-1,1]){
    const u=side*1.52;
    q.box(u,0,2,.135,.45,y-.036,'#353537');
    q.box(u,0,2,.15,.025,y+.412,chalk);
    const f=edgeFacing(walls(art,q.rectangle(u,0,2,.135)),0,1);
    word(f,side<0?'BHOJ REDDY ENGINEERING COLLEGE':'SANGAM LAXMIBAI VIDYAPEET',.5,y+.292,.016,chalk);
    word(f,side<0?'M H GUPTA HIGH SCHOOL':'BOJJAM NARASIMHULU PHARMACY COLLEGE',.5,y+.16,.012,chalk);
    q.box(side*.52,0,.137,.18,.55,y-.04,'#534c46');
    q.box(side*.52,0,.157,.20,.035,y+.508,chalk,'lamp');
    for(let k=0;k<11;k++)q.box(side*.49,-k*.045,.016,.014,.371,y+.058,iron);
    for(const h of [.099,.371])q.box(side*.49,-.23,.022,.48,.026,y+h,iron);
  }
}

export function* bhojReddy(art:SiteArt){
  // The drive and east branch are already in the street tile.
  const boundary:Ring=[[470.98,581.20],[477.08,581.84],[481.21,581.85],[484.29,582.58],
    [485.21,578.68],[485.23,567.07],[482.38,566.65],[482.19,560.21],[480.09,559.27],
    [475.05,559.14],[471.17,559.01],[470.29,558.79]];
  const seam:Ring=[[467.15,580.44],[468.62,569.86],[470.29,558.79]];
  art.grade([...boundary,...seam.slice(0,-1).reverse()],.012,'#89aa64');
  compound(art,boundary);
  entrance(art);
  yield;
  for(const [i,part] of survey.college.entries()){
    const atrium:Ring[]|undefined=i===1?[[[477.14,578.1],[478.49,578.25],[478.36,579.54],[477.26,579.47]]]:undefined;
    yield* academic(art,part,i===0?'BHOJ REDDY ENGINEERING COLLEGE':i===4?'HOSTEL':'',atrium);
  }
  const field=yard(art,475.92,565.68,.091);
  art.grade(field.rectangle(0,0,8.64,5.77),.04,'#c4a476');
  art.path([field.at(-4.32,0),field.at(4.32,0)],.22,.061,'#ead7ad');
  for(const v of [-1.45,1.45])court(art,yard(art,...field.at(0,v),.091),3.15,1.62);
  court(art,yard(art,473.09,574.14,.105),3.71,2.23);
  court(art,yard(art,482.48,579.58,.107),2.94,1.61);
  art.path([[475.62,577.35],[475.24,580.61],[471.09,580.18],[468.59,579.8]],.235,.071,'#d6c6aa');
  art.path([[477.34,562.13],[478.96,562.28],[479.26,561.07]],.23,.065,'#ccb999');
  art.path([[476.35,572.92],[476.46,572.03]],.22,.065,'#ccb999');
  art.path([[475.77,577.37],[475.86,576.44],[476.67,576.58]],.23,.066,'#ccb999');
  art.path([[481.25,571.21],[481.89,571.26]],.22,.064,'#dacaab');
  art.path([[480.98,577.11],[481.35,572.65],[481.61,569.85],[479.41,569.54],[470.21,568.74]],.28,.065,'#ccb999');
  art.path([[481.08,576.25],[477.17,575.83],[477.46,572.15]],.21,.067,'#dacaab');
  yield;
  for(const line of [
    [[469.35,580.06],[470.5,571.6],[471.15,562.15]],
    [[471.57,562.17],[480.79,562.98],[480.26,568.99],[471.25,568.21]],
    [[470.74,576.29],[475.21,576.77]],[[477.96,572.82],[477.73,575.54]],
    [[479.29,575.91],[479.59,572.89]],[[480.47,577.77],[480.13,581.13],[471.69,580.84]],
    [[484.53,581.15],[484.87,573.21]],[[481.25,580.84],[483.84,581.24]],
    [[481.65,566.64],[484.69,567.61]],[[468.59,572.03],[467.56,579.65]],
  ] as Ring[])trees(art,line,.82,1.33);
  for(const [x,z] of [[470.42,575.84],[475.23,576.22],[480.58,576.4],[481,569.13],[471.59,569.3]] as Ring)poleLight(art,x,z,.57);
  for(const z of [573,574,575])bench(art,478.44,z,1.65);
  visitors(art,[[468.2,580.11],[470.3,576.96],[472.55,580.33],[477.37,574.86],[481.1,575.62]]);
}

export function* vidyapeet(art:SiteArt){
  const rim:Ring=[[466.04,580.22],[463.12,579.73],[454.25,577.71],[455.66,568.06],[456.98,558.54],[470.29,558.79]];
  art.grade([...rim,[468.62,569.86],[467.15,580.44]],.012,'#90af6c');
  compound(art,rim);
  yield;
  for(const [i,part] of survey.vidyapeet.entries()){
    const b=yield* academic(art,part,i===3?'M H GUPTA HIGH SCHOOL':i===1?'SANGAM LAXMIBAI VIDYAPEET':'');
    if(i<2){
      const q=yard(art,i?461.6:462.4,i?567.75:561,.137);
      for(let j=-3;j<=3;j++)for(const v of [-.36,.32]){
        q.box(j*.74,v,.71,.54,.046,b.top+.048,'#335572','roof-glazing');
        q.box(j*.74,v,.014,.54,.01,b.top+.094,'#aab8b7');
      }
    }
  }
  const yardWest=yard(art,460.32,574.35,.154);
  art.grade(yardWest.rectangle(0,0,7.48,4.87),.037,'#cbab7a');
  court(art,yardWest,3.12,1.65);
  art.path([[468.73,578.51],[466.75,578.12],[467.96,569.76],[464.92,569.31]],.26,.067,'#d4c2a3');
  art.path([[467.2,574.66],[465.98,574.47]],.24,.068,'#d4c2a3');
  art.path([[466.64,578.18],[466.71,577.63],[463.54,577.19],[462.44,576.43]],.21,.069,'#d4c2a3');
  court(art,yard(art,467.99,562.36,1.71),4.35,2.05);
  art.path([[460.08,563.89],[458.68,563.66]],.22,.063,'#d4c2a3');
  art.path([[462.26,562.14],[462.04,564.25],[461.76,566.5]],.23,.064,'#d4c2a3');
  art.path([[466.29,559.65],[466.18,560.44],[465.48,560.36]],.21,.063,'#d4c2a3');
  art.path([[464.94,569.49],[465.1,570.54]],.23,.064,'#d4c2a3');
  yield;
  for(const line of [
    [[456.57,571.65],[456.1,575.93]],[[457.44,571.44],[463.71,572.35]],
    [[458.37,576.16],[462.62,576.91]],[[464.99,579.63],[455.44,577.86]],
    [[467.24,577.78],[468.49,570.88]],[[469.67,565.18],[470.22,559.26]],
    [[459.65,562.62],[464.62,563.36]],[[459.28,565.01],[464.47,565.86]],
    [[456.07,567.33],[457.06,560.39]],[[466.15,569.14],[466.58,565.7]],
  ] as Ring[])trees(art,line,.8,1.38);
  for(const z of [571.45,574.21,577.55])poleLight(art,467.12+(578-z)*.146,z,.53);
  visitors(art,[[467.33,574],[467.68,572.1],[464.88,577.43],[459.26,575.56],[463.68,564.49]]);
}

function* residentialTower(art:SiteArt,q:Yard,u:number){
  const part={p:q.rectangle(u,0,2.42,7.42),h:7.28};
  const b=block(art,part,'#edeae0','#dcdad2',[.28,-1]);
  roof(art,b,'#f7f3e6',false);
  for(const v of [-2.45,0,2.45]){
    q.box(u,v,1.06,.87,.29,b.top,'#d7d4c8');
    q.box(u,v,1.12,.93,.046,b.top+.29,chalk);
    q.box(u+.26,v,.36,.47,.064,b.top+.337,'#64757a','metal');
  }
  for(const [index,f] of b.faces.entries()){
    const long=f.length>4,bays=long?12:4;
    f.panel(0,1,b.grade+.052,b.grade+.34,iron,'glass');
    for(let j=0;j<=bays;j++){
      const a=j/bays;
      f.ledge(Math.max(0,a-.03/f.length),Math.min(1,a+.03/f.length),b.grade,b.grade+.375,.048,chalk);
      if(j===bays)continue;
      const balcony=j%4===0||j%4===3;
      const t=(j+1)/bays;
      if(balcony){
        f.panel(a,t,b.grade+.36,b.top-.04,'#6a5047','solid',.019);
        f.ledge(a,a+.044/f.length,b.grade+.36,b.top,.165,'#794f38');
        f.ledge(t-.044/f.length,t,b.grade+.36,b.top,.165,'#794f38');
      }
      for(let floor=0;floor<22;floor++){
        const y=b.grade+.36+floor*.312;
        const pad=(balcony?.155:.29)/bays,seed=floor*13+j*17+index*7+(u>0?5:0);
        f.panel(a+pad,t-pad,y+.059,y+.245,glass[seed%3],'glass',.027);
        if(seed%7<2)f.panel(a+pad,t-pad,y+.064,y+.24,'#f3c685','window-light',.03);
        if(balcony){
          f.ledge(a,t,y,y+.041,.17,chalk);
          f.panel(a+.006,t-.006,y+.048,y+.129,'#495559','metal',.16);
          f.panel(a,t,y+.131,y+.145,'#2d3737','metal',.168);
        }
      }
      if(j%3===2)yield;
    }
  }
}

export function* bpsTowers(art:SiteArt){
  const q=yard(art,477,610.6,.29);
  const rim:Ring=[q.at(.68,-5.68),q.at(3.29,-5.51),q.at(3.29,4.09),q.at(2.92,6.26),
    q.at(2.42,7.21),q.at(-3.64,7.95),q.at(-3.64,-5.95),q.at(-.68,-5.77)];
  art.grade(rim,.016,'#8fae6c');
  compound(art,rim,rust);
  const loop=q.rectangle(-.19,0,6.22,8.49);
  art.path([...loop,loop[0]],.38,.052,'#948f88');
  art.path([q.at(0,-6.45),q.at(0,-4.3)],.93,.069,'#beb4a1');
  art.path([q.at(0,-4.27),q.at(0,4.34)],.27,.058,'#d9c6a8');
  yield;
  for(const side of [-1,1]){
    yield* residentialTower(art,q,side*1.56);
    for(let j=0;j<9;j++)art.parkVehicle('scooter',...q.at(side*(.98+j*.17),-4.98),-.29,.169,.051);
    for(let j=0;j<5;j++)art.tree(...q.at(side*(2.43+j*.11),-5.36),.58+.08*(j%3),'#55834f',j===0);
  }
  const y=q.grade(0,-5.73);
  for(const side of [-1,1]){
    const u=side*.705;
    q.box(u,-5.73,.41,.43,.68,y,rust);
    q.box(u,-5.73,.46,.46,.083,y+.66,'#c28763');
    q.box(u,-5.95,.25,.023,.47,y+.155,'#2f4152');
    for(const dx of [-.046,.046])q.box(u+dx,-5.968,.043,.018,.27,y+.255,'#e8bf77','lamp');
    q.box(side*.267,-5.68,.438,.025,.028,y+.184,'#fff1db');
    art.glow(...q.at(u,-5.95),y+.58,1.9,3.4);
  }
  q.box(0,-5.73,.109,.48,.24,y+.057,iron);
  q.box(0,-5.73,1.77,.37,.216,y+.688,rust);
  word(edgeFacing(walls(art,q.rectangle(0,-5.73,1.77,.37)),0,-1),'BPS TWIN TOWERS',.5,y+.8,.026,'#f9d18d',false,.018,'lamp');
  yield;
  yield* publicBlock(art,{p:q.rectangle(-1.68,6.6,1.65,1.53),h:.85},
    {wall:chalk,top:'#d3c4b1',glass,frame:'#ab815e',heading:[.28,-1],levels:2});
  art.grade(q.rectangle(.63,6.06,2.37,1.45),.061,'#ded3b7');
  art.water(q.rectangle(.63,6.06,2.04,1.12),.073,'#3da7bf');
  art.path([q.at(-1.68,4.24),q.at(-1.68,5.46),q.at(-.35,5.46)],.22,.075,'#cfb99c');
  trees(art,[q.at(-3.13,4.6),q.at(-3.13,7.36),q.at(-2.53,7.49)],.74,1.14);
  trees(art,[q.at(-.59,7.19),q.at(2.33,6.86),q.at(2.47,4.52)],.78,1.06);
  for(const u of [-2.56,2.37])for(const v of [-4.56,4.73])poleLight(art,...q.at(u,v),.54);
  visitors(art,[q.at(.15,-4.75),q.at(.075,-3.56),q.at(-1.49,5.28)]);
}
