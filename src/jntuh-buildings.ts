import { yard } from './heritage-district-kit';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { schoolSign } from './school-signs';
import { oval, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { CampusStructure } from './campus-site-models';

// Entries use a surveyed wall and the nearest unobstructed path. Roof cores
// are interior points, since the centroid can lie in a courtyard or a recess.
type Wing = {
  title:string; levels:number; side:number; width:number; depth:number;
  walk:MapPoint; core:MapPoint; stone:string; accent:string;
};
const wings:Record<string,Wing>={
  'jntu-admin':{title:'ADMINISTRATIVE BLOCK',levels:3,side:12,width:1.57,depth:1.01,
    walk:[-769.876,-1020.326],core:[-768.18,-1016.2],stone:'#e1e1d9',accent:'#265489'},
  exams:{title:'EXAMINATION BRANCH',levels:4,side:5,width:1.12,depth:.61,
    walk:[-772.931,-1015.9],core:[-772.59,-1012.86],stone:'#d9cbb9',accent:'#86553d'},
  library:{title:'UNIVERSITY LIBRARY',levels:3,side:8,width:1.13,depth:.52,
    walk:[-777.785,-1008.023],core:[-780.64,-1008.11],stone:'#e6decc',accent:'#63402e'},
  management:{title:'SCHOOL OF MANAGEMENT STUDIES',levels:3,side:0,width:1.66,depth:.24,
    walk:[-758.657,-1014.242],core:[-760.31,-1012.06],stone:'#debfa5',accent:'#8f4732'},
  sit:{title:'SCHOOL OF INFORMATION TECHNOLOGY',levels:5,side:0,width:1.61,depth:.46,
    walk:[-766.048,-1009.633],core:[-765.81,-1005.67],stone:'#c7d3ce',accent:'#245872'},
  guest:{title:'GUEST HOUSE',levels:2,side:3,width:1.2,depth:.4,
    walk:[-751.674,-1013.444],core:[-751.55,-1011.91],stone:'#e4c49e',accent:'#914936'},
  godavari:{title:'GODAVARI HOSTEL',levels:2,side:4,width:1.3,depth:.39,
    walk:[-798.639,-961.81],core:[-798.17,-959.21],stone:'#cdad8d',accent:'#714939'},
  b2:{title:'B2',levels:3,side:13,width:.61,depth:.24,
    walk:[-772.709,-956.236],core:[-775.65,-957.16],stone:'#ccae8d',accent:'#774834'},
  a2:{title:'A2',levels:3,side:0,width:.78,depth:.26,
    walk:[-780.078,-953.055],core:[-782.02,-953.21],stone:'#dec9ac',accent:'#734838'},
  a3:{title:'A3',levels:2,side:1,width:.55,depth:.21,
    walk:[-778.781,-945.46],core:[-778.02,-948.39],stone:'#d5b79e',accent:'#7b5245'},
};

const ivory='#f3ede0';
function entrance(art:SiteArt,face:Wall,wing:Wing,base:number,top:number,admin:boolean){
  const {title,width,depth,walk,accent}=wing;
  const [x,,z]=face.point(.5,0);
  const q=yard(art,x,z,Math.atan2(-face.nx,face.nz));
  const h=base+(admin?.495:Math.min(.357,(top-base)*.43));
  art.path([[x,z],q.at(0,depth*.83),walk],Math.min(width*.55,.39),.112,'#cebd9d');
  const half=Math.min(.275,width*.292/face.length);
  face.panel(.5-half,.5+half,base,h,'#344850','glass',.071);
  for(let i=-2;i<=2;i++){
    const t=.5+i*half*.48;
    face.panel(t-.012/face.length,t+.012/face.length,base,h,ivory,'metal',.08);
  }
  for(let i=0;i<4;i++){
    const v=depth*(.18+.16*i),y=q.grade(0,v)-.024;
    q.box(0,v,width*.70,depth*.17,Math.max(.045,base+.049-.026*i-y),y,'#af9c82');
  }
  for(const s of [-1,1]){
    const u=s*width*.423,v=depth*.83,y=q.grade(u,v)-.036;
    q.box(u,v,.065,.075,h-y,y,ivory);
    q.box(u,v,.087,.096,.117,y+.043,accent);
    if(width>1&&depth>.31){
      const [a,b]=q.at(u,depth*.41),g=art.floor(a,b);
      art.cylinder(a,b,.05,.083,g+.026,'#ae6541',8,.069);
      art.rock(a,b,.077,.113,g+.117,'#507a43',s);
    }
  }
  q.box(0,depth*.5,width,depth,.051,h,ivory);
  q.box(0,depth-.023,width,.032,.018,h-.019,'#ffdc9a','lamp');
  const span=Math.min(face.length*.91,Math.max(width,face.length*.65),title.length*.143);
  const d=span/face.length*.5;
  face.ledge(.5-d,.5+d,h+.059,h+.24,.119,accent);
  facadeMark(face,title,.5,h+.147,span*.95,.128,.132,ivory,true,null);
  if(admin){
    schoolSign(face,'JNTUH',top-.14,.143,1.14,.31);
    for(const t of [.055,.945])face.ledge(t-.023,t+.023,h+.05,top+.07,.136,ivory);
  }
  art.glow(...q.at(0,depth*.72),h-.066,1.3,1.8);
}

// Formal roundel on the lawn opposite the administration portico.
function nehruGarden(art:SiteArt){
  const x=-769.012,z=-1023.157,y=art.floor(x,z);
  const q=yard(art,x,z,.78);
  const gold='#dcaa42';
  art.grade(oval(x,z,.96,.96,36),.071,'#d2c4a7');
  art.grade(oval(x,z,.81,.81,36),.079,'#66864d');
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12;
    if(i%6===0)continue;
    const [px,pz]=q.at(.688*Math.cos(a),.688*Math.sin(a));
    art.rock(px,pz,.111,.103,art.floor(px,pz)+.096,i%3?'#426f44':'#c77842',a);
  }
  q.box(0,0,.53,.49,.138,y,'#b8ab92');
  q.box(0,0,.34,.32,.29,y+.138,'#974837');
  q.box(0,0,.398,.378,.034,y+.428,'#f1deb7');
  q.box(0,.166,.181,.014,.103,y+.238,gold);
  for(const side of [-1,1]){
    q.box(.037*side,0,.043,.061,.116,y+.46,gold);
    art.beam(q.point(.066*side,0,y+.74),q.point(.088*side,.028,y+.599),.039,gold);
  }
  art.cylinder(x,z,.084,.197,y+.555,gold,9,.064);
  art.rock(x,z,.054,.071,y+.794,gold);
  q.box(0,0,.109,.073,.022,y+.846,'#f7ce68');
  art.uplight(...q.at(0,.38),1.8,2.1);
}

export function* jntuhBuildings(art:SiteArt,structures:CampusStructure[]){
  nehruGarden(art);
  for(const {p,holes=[],height,style} of structures){
    const wing=wings[style];
    const {levels,stone,accent,core:[cx,cz]}=wing;
    const admin=style==='jntu-admin',library=style==='library',ribbon=style==='sit';
    const levelsAtEdge=p.map(point=>art.floor(...point));
    const low=Math.min(...levelsAtEdge)-.054,base=Math.max(...levelsAtEdge)+.098,top=base+height;
    art.prism(p,low,base-low,'#9a907d','#baae96',holes);
    art.prism(p,base,height,stone,'#c1bdaf',holes,'architectural');
    roofEdge(art,p,top+.028,ivory,.064);
    for(const court of holes){
      art.grade(court,.052,'#809858');
      roofEdge(art,court,top+.025,ivory,.053);
    }
    const outside=walls(art,p),front=outside[wing.side];
    for(const [i,f] of [...outside,...holes.flatMap(h=>walls(art,h,true))].entries()){
      if(f.length<.18)continue;
      const bays=Math.max(1,Math.round(f.length/(admin?.323:.467)));
      if(admin||ribbon||library){
        for(let j=1;j<bays;j++){
          const half=(admin?.023:.014)/f.length;
          f.ledge(j/bays-half,j/bays+half,base,top,.068,admin?ivory:stone);
        }
      }
      const step=(height-.058)/levels;
      for(let floor=0;floor<levels;floor++){
        const y=base+floor*step;
        if(floor===0&&f===front)continue;
        f.ledge(0,1,y+step*.828,y+step*.932,library?.099:.055,ivory);
        for(let j=0;j<bays;j++){
          const inset=ribbon?.028:admin?.095:.173;
          const a=(j+inset)/bays,b=(j+1-inset)/bays;
          const lit=(j*3+i*7+floor)%11===4;
          f.panel(a,b,y+step*(ribbon?.09:.202),y+step*.812,lit?'#f9cd91':ribbon?'#42839c':'#506977',lit?'window-light':'glass',.016);
          if(admin||library)f.panel(a,b,y+step*.527,y+step*.57,stone,'metal',.026);
          if(!admin&&!library&&!ribbon)f.panel(a,b,y+step*.14,y+step*.198,accent,'solid',.025);
        }
      }
      if(i%4===3)yield;
    }
    entrance(art,front,wing,base,top,admin);
    if(library){
      art.cylinder(cx,cz,.98,.12,top,ivory,12);
      art.cylinder(cx,cz,.89,.13,top+.12,'#789798',12,.58);
      art.cylinder(cx,cz,.6,.034,top+.25,stone,12);
    }else{
      art.box(cx,cz,.485,.41,.155,top,stone);
      art.box(cx,cz,.531,.458,.031,top+.155,ivory);
      for(const s of [-1,1])art.cylinder(cx+s*.12,cz,.091,.112,top+.186,'#636562',10);
    }
    yield;
  }
}
