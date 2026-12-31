import { facadeMark, walls, type Wall } from './hitec-facade';
import { block, glazedLevel, roof, type Exterior } from './streetscape-model-kit';
import { buildFrontage } from './landmark-boundaries';
import type { Ring, SiteArt } from './site-model-kit';
import plan from './marriott-quarter-plan.json';

type Site=typeof plan[number];
const ivory='#fff4de',blue='#175386',slate='#344954',stone='#d2c3aa';
const panes={band:'punched' as const,frame:'#c7b698',colors:['#365361','#577280','#36505a'],pitch:.34};

function fascia(f:Wall,y:number,caption:string,paint:string,ink:string,t=.5,width=.88,height=.145) {
  f.ledge(t-width/2,t+width/2,y-height/2,y+height/2,.058,paint);
  facadeMark(f,caption,t,y,f.length*width*.93,height*.82,.069,ink);
}

function* apartments(o:Exterior,tower:boolean){
  const {grade,top,faces}=o;
  const count=tower?10:5,dy=(top-grade-.31)/count;
  for(const f of faces){
    if(f.length<.225)continue;
    f.panel(.05,.95,grade+.04,grade+.29,slate,'solid');
    const bays=Math.max(1,Math.round(f.length/.48));
    for(let i=0;i<bays;i++){
      f.ledge(i/bays,i/bays+.048/f.length,grade+.022,top,.035,tower?ivory:'#ab6552');
    }
    for(let i=0;i<count;i++){
      const y=grade+.31+i*dy;
      glazedLevel(f,i,y,y+dy,panes);
      f.ledge(0,1,y,y+.032,.048,tower?'#e0dfd4':ivory);
      if(tower&&f.length>1.24){
        for(let j=0;j<bays;j++){
          const [x,,z]=f.point((j+.5)/bays,0,.041);
          f.art.arch(x,z,y+.052,.155,dy*.68,Math.atan2(f.nx,f.nz),'#345062',false);
        }
      }
    }
    yield;
  }
}

// The two southern blocks have different sections. The taller galleries
// have a street stair, while the low building wraps an open planted court.
function* galleries(art:SiteArt,o:Exterior,court:boolean){
  const {grade:y,faces,front:f,top,part}=o;
  const n=court?2:5,step=(top-y)/n;
  for(const face of faces){
    const bays=Math.max(2,Math.round(face.length/.52));
    for(let i=0;i<n;i++){
      const bottom=y+step*i;
      if(i===n-1)glazedLevel(face,i,bottom,bottom+step,{...panes,band:'ribbon'});
      else{
        face.panel(.01,.99,bottom+.04,bottom+step-.022,'#414343','solid');
        for(let j=0;j<bays;j++){
          face.panel((j+.21)/bays,(j+.72)/bays,bottom+.047,bottom+.25,'#203241','glass',.018);
        }
        for(const h of [.068,.103,.139])face.ledge(.006,.994,bottom+h,bottom+h+.013,.055,'#925d45');
      }
      face.ledge(0,1,bottom,bottom+.055,.065,ivory);
    }
    for(let j=0;j<bays;j++)face.ledge(j/bays,j/bays+.061/face.length,y+.018,top,.062,court?'#cb9450':ivory);
    face.ledge(0,1,top-.035,top+.028,.091,court?'#d2a464':ivory);
    yield;
  }
  if(court){
    const inner=part.holes![0];
    art.grade(inner,.033,'#97aa6b');
    for(const face of walls(art,inner,true)){
      glazedLevel(face,0,y,y+.414,panes);
      glazedLevel(face,1,y+.428,top,panes);
      face.ledge(0,1,top-.04,top+.065,.04,ivory);
    }
    const [x,,z]=f.point(.5,0,.081);
    art.arch(x,z,y+.034,.55,.48,Math.atan2(f.nx,f.nz),blue,false);
    art.arch(x+f.nx*.009,z+f.nz*.009,y+.033,.436,.436,Math.atan2(f.nx,f.nz),'#263136',false);
    return;
  }
  for(let i=0;i<4;i++){
    const a=.36+i*.07;
    art.beam(f.point(a,y+.398,.237),f.point(a+.035,y+.341,.237),.013,'#e3a338');
    art.beam(f.point(a+.035,y+.341,.237),f.point(a+.07,y+.398,.237),.013,'#d06324');
  }
  f.ledge(.34,.66,y+.414,y+.458,.26,'#1763a1');
  for(let i=0;i<11;i++){
    const a=.055+.032*i,h=y+.04+(i+1)*.032;
    f.ledge(a,a+.033,y+.022,h,.224,ivory);
    art.beam(f.point(a,h,.211),f.point(a,h+.102,.211),.015,ivory);
  }
  art.beam(f.point(.055,y+.174,.211),f.point(.407,y+.528,.211),.018,ivory);
  for(let i=0;i<8;i++){
    const [x,,z]=f.point(.16+i*.096,0,-.82);
    art.box(x,z,.314,.55,.041,top+.044,'#365471',Math.atan2(f.nx,f.nz),'glass');
  }
}

function prayerHall(art:SiteArt,{front:f,grade:y,top,faces}:Exterior){
  for(const face of faces){
    face.ledge(.01,.99,top-.12,top-.08,.052,'#409278');
    const n=Math.round(face.length/.39);
    for(let j=0;j<n;j++){
      const [x,,z]=face.point((j+.5)/n,0,.024);
      const angle=Math.atan2(face.nx,face.nz);
      art.arch(x,z,y+.06,.31,.587,angle,'#9ccabb');
      art.arch(x+face.nx*.015,z+face.nz*.015,y+.075,.246,.524,angle,'#295950');
    }
  }
  const [x,,z]=f.point(.86,0,-.18);
  art.cylinder(x,z,.126,.73,top,ivory,12,.094);
  for(const h of [.07,.38,.62])art.cylinder(x,z,.145,.047,top+h,'#4b9676',12);
  art.profile(x,z,top+.71,[[.1,0],[.118,.074],[.087,.14],[.01,.237]],'#79b59d',12);
  art.cylinder(x,z,.012,.106,top+.935,'#bd9856');
  f.ledge(.33,.67,y+.62,y+.673,.19,'#378767');
}

function workshop(o:Exterior){
  const {front:f,grade:y,top}=o;
  for(let i=0;i<4;i++){
    const a=i*.25;
    f.panel(a+.012,a+.236,y+.034,y+.43,i===1?slate:blue,'metal',.017);
    for(let j=0;j<6;j++)f.panel(a+.012,a+.236,y+.09+j*.052,y+.1+j*.052,'#43799f','metal',.021);
  }
  for(const side of o.faces)side.ledge(0,1,top-.033,top+.01,.051,'#bd2e2b');
  // The shed has a narrow ridge tapering into the clipped corner.
  const ring=o.part.p;
  const west=ring[0],east=ring[1];
  const peak:[number,number,number]=[(west[0]+east[0])/2,top+.236,(west[1]+east[1])/2];
  const ridge:[number,number,number]=[252.72,top+.236,-220.73];
  const rim=(i:number):[number,number,number]=>[ring[i][0],top+.04,ring[i][1]];
  f.art.surface([rim(0),rim(1),peak],'#caced0');
  f.art.surface([rim(1),rim(2),ridge,peak],'#d8d9d3');
  f.art.surface([peak,ridge,rim(5),rim(0)],'#ebebe3');
  for(let i=2;i<5;i++)f.art.surface([rim(i),rim(i+1),ridge],'#c6c9c7');
  f.art.beam(peak,ridge,.038,ivory);
  for(let i=1;i<11;i++){
    const s=i/11;
    const topEdge:[number,number,number]=[peak[0]+s*(ridge[0]-peak[0]),ridge[1],peak[2]+s*(ridge[2]-peak[2])];
    f.art.beam(topEdge,[west[0]+s*(ring[5][0]-west[0]),top+.053,west[1]+s*(ring[5][1]-west[1])],.018,'#b1b7ba');
  }
  fascia(f,y+.506,'BOSCH',ivory,'#c71d22',.195,.36);
  fascia(f,y+.506,'Deccan Car Service',blue,ivory,.68,.595);
}

function forecourt(art:SiteArt,o:Exterior){
  const angle=-2.28;
  const pad:Ring=[[246.84,-215.3],[248.61,-217.65],[251.45,-215.7],[251,-213.96]];
  art.grade(pad,.027,'#c6bbae');
  glazedLevel(o.front,0,o.grade,o.top,{...panes,band:'ribbon'});
  const x=248.61,z=-216.2,y=art.floor(x,z)+.034;
  const at=(u:number,v:number):[number,number]=>[x+u*Math.cos(angle)+v*Math.sin(angle),z-u*Math.sin(angle)+v*Math.cos(angle)];
  for(const u of [-.52,.52]){
    art.box(...at(u,0),.43,.29,.046,y,stone,angle);
    art.box(...at(u,-.052),.093,.083,.54,y,ivory,angle);
    art.box(...at(u,.078),.184,.105,.203,y+.04,ivory,angle);
    art.box(...at(u,.135),.13,.018,.077,y+.138,slate,angle);
    art.lamp(...at(u,0),y+.495);
  }
  const ring:Ring=[at(-1,-.58),at(1,-.58),at(1,.58),at(-1,.58)];
  art.prism(ring,y+.528,.139,ivory,'#bcb8aa');
  for(const f of walls(art,ring)){
    f.ledge(0,1,y+.526,y+.55,.016,'#c9372d');
    f.ledge(0,1,y+.64,y+.67,.016,slate);
    if(f.length>1.7)facadeMark(f,'TotalEnergies',.5,y+.595,.87,.09,.02,'#da3928');
  }
  art.parkVehicle('scooter',...at(.26,.24),angle+.9,.19,.039,'#b43731');
}

// The short drives end at the gates, with a separate walk into each
// building. No perimeter is taken across the lanes between the two wings.
function arrivals(art:SiteArt,slug:string) {
  switch(slug){
    case 'star-cafe-kavadiguda':
      art.grade([[236.15,-224.36],[236.37,-224.84],[237.34,-224.66],[237.04,-223.97]],.029,'#c5b69f');
      art.parkVehicle('scooter',237.035,-224.394,1.095,.19,.035,'#a85532');
      break;
    case 'alpine-towers':{
      art.path([[236.98,-206.71],[236.35,-207.1],[235.57,-207.1],[234.93,-206.82]],.485,.039,'#c1b9a6');
      for(let i=0;i<3;i++){
        const x=235.16+i*.273,z=-207.49;
        art.parkVehicle('car',x,z,3.07,.35,.045,['#4b5867','#d3c9ad','#842e23'][i]);
      }
      break;
    }
    case 'r-convention':
      art.path([[234.45,-202.99],[234,-203.23],[233.59,-203.47]],.47,.041,'#c7b7a1');
      break;
    case 'kavadiguda-court':
      // Recessed entries along the north lane and low red grille sections.
      for(let i=0;i<2;i++){
        const x=239.86+2.79*i,z=-202.57+1.338*i;
        for(const side of [-1,1]){
          const u=x+side*.239,v=z+side*.115,y=art.floor(u,v);
          art.box(u,v,.058,.058,.241,y,'#af4635');
          art.box(u,v,.081,.081,.037,y+.24,ivory);
          for(const h of [.084,.169])art.beam([u,y+h,v],[u+.40*side,y+h,v+.19*side],.018,'#a04432');
        }
      }
      break;
    case 'masjid-hazrat-ali-kavadiguda':
      art.path([[233.76,-220.78],[233.55,-221.23],[233.72,-222.4],[234.21,-224.93]],.405,.039,'#d0bfa3');
      for(const [x,z] of [[232.73,-222.26],[233.22,-223.53],[234.6,-222.14],[234.75,-223.09]]){
        art.tree(x,z,1.09,'#406744');
      }
      break;
    case 'english-union-boys':
      art.path([[249.91,-210.28],[250.39,-210.17]],.342,.04,'#c8b595');
      break;
    case 'gowshala-courtyard':
      art.path([[214.99,-182.71],[216.26,-182.36]],.538,.04,'#c6ad87');
      break;
    case 'gowshala-lower-tank-bund':
      art.path([[217.36,-189.74],[217.85,-189.53]],.404,.04,'#bcac97');
      break;
    case 'deccan-car-service':
      art.path([[249.89,-219.76],[250.24,-219.47]],.83,.038,'#bbb6ac');
      for(const [x,z] of [[254.37,-220.40],[254.59,-220.32]]){
        // North of the parts shed, on the narrow return of the yard.
        art.parkVehicle('scooter',x,z,1.18,.176,.044);
      }
      break;
  }
}

function* render(art:SiteArt,site:Site){
  const wall=site.wall as Ring;
  if(wall.length){
    art.grade(wall,.022,site.slug==='alpine-towers'?'#b6b98c':'#d7c7aa');
    yield* buildFrontage(art,[wall],{masonry:'#d7ccbc',cap:ivory,iron:'#375c53',base:.11,rail:.112,pitch:.68});
    for(const [x,z] of [wall[0],wall[wall.length-1]]){
      const h=art.floor(x,z);
      art.lamp(x,z,h+.291);
    }
  }
  arrivals(art,site.slug);
  for(const part of site.parts){
    const {p,h,style,holes}=part;
    const paint=style==='cafe'?'#e2b267':style==='auto'?'#d79176':style==='wings'?'#e3c6a5':'#eee5d3';
    const heading=style==='cafe'?Math.PI-.33:style==='dhaba'?Math.PI-.23:site.angle;
    const o=block(art,{p:p as Ring,h,holes:holes as Ring[]},paint,'#c2bcb0',[Math.sin(heading),Math.cos(heading)]);
    const {grade:y,front:f}=o;
    switch(style){
      case 'tower':case 'wings':case 'dhaba':
        yield* apartments(o,style==='tower');
        if(style==='dhaba')fascia(f,y+.291,'LAXMI BALAJI FAMILY DHABA','#8a2d27',ivory,.5,.96,.122);
        break;
      case 'galleries':case 'court':yield* galleries(art,o,style==='court');break;
      case 'bosch':workshop(o);break;
      case 'fuel':forecourt(art,o);break;
      case 'mosque':prayerHall(art,o);break;
      case 'hall':
        for(const face of o.faces){
          face.panel(.03,.97,y+.044,y+.34,'#283c41','glass');
          glazedLevel(face,1,y+.35,y+.83,{...panes,band:'ribbon',colors:['#204869','#2e5978']});
          for(let i=0;i<6;i++)face.ledge(.024+.182*i,.06+.182*i,y+.038,y+.82,.047,ivory);
        }
        fascia(f,y+.783,'R CONVENTION','#135846','#ffe283',.5,.66,.159);
        f.ledge(.18,.82,y+.32,y+.38,.221,'#bb9a6f');
        break;
      case 'auto':case 'cafe':{
        const cafe=style==='cafe';
        const n=cafe?2:3;
        for(const side of o.faces){
          for(let i=1;i<n;i++)glazedLevel(side,i,y+i*h/n,y+(i+1)*h/n,panes);
          side.ledge(0,1,y+.365,y+.399,.044,cafe?stone:'#993d33');
        }
        f.panel(.04,.96,y+.02,y+.294,cafe?'#382f28':'#135486','metal');
        if(cafe){
          for(const t of [.24,.5,.76]){
            const [x,,z]=f.point(t,0,.04);
            art.arch(x,z,y+.438,f.length*.22,.289,Math.atan2(f.nx,f.nz),'#333c41',false);
          }
          f.ledge(.045,.955,y+.248,y+.274,.117,'#765637');
          f.panel(.076,.43,y+.07,y+.225,'#304451','glass',.041);
          f.ledge(.079,.448,y+.093,y+.12,.108,'#bf8e60');
          f.panel(.52,.88,y+.035,y+.242,'#182935','glass',.043);
          f.ledge(.515,.889,y+.035,y+.052,.161,stone);
          for(const t of [.19,.33,.62,.81]){
            const [x,,z]=f.point(t,y,.083);
            art.lamp(x,z,y+.239);
          }
          fascia(f,y+.34,'STAR CAFE',ivory,'#291f15');
        }else{
          fascia(f,y+.33,'ROYAL AUTO PARTS',blue,ivory,.5,.95,.122);
          fascia(f,y+.443,'Castrol','#147042',ivory,.26,.417,.093);
          fascia(f,y+.443,'Mobil',ivory,blue,.739,.417,.093);
        }
        break;
      }
      default:{
        const levels=Math.max(1,Math.round(h/.345));
        for(const side of o.faces){
          for(let i=0;i<levels;i++)glazedLevel(side,i,y+i*h/levels,y+(i+1)*h/levels,panes);
          if(style==='school')side.ledge(.005,.995,o.top-.09,o.top-.025,.032,blue);
        }
        f.panel(.385,.615,y+.022,y+.285,slate,'metal',.039);
        f.ledge(.329,.671,y+.278,y+.325,.107,style==='school'?blue:stone);
      }
    }
    roof(art,o,ivory,['tower','auto','annex','school'].includes(style));
    yield;
  }
  for(const [i,[x,z]] of site.trees.entries()){
    art.tree(x,z,.637+.091*(i%5),['#45724c','#506f3d','#2e6047'][i%3]);
  }
}

export const marriottQuarterBuilders:Record<string,(art:SiteArt)=>Generator<void>>=Object.fromEntries(
  plan.map(site=>['marriott-quarter:'+site.slug,(art:SiteArt)=>render(art,site)])
);
