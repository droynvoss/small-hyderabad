import { facadeMark, roofEdge, walls } from './hitec-facade';
import { grove, perimeter } from './greenlands-grounds';
import { yard } from './heritage-district-kit';
import type { Ring, SiteArt } from './site-model-kit';

// Gowra Trinity occupies the L-shaped plot between Passport Office Road
// and Chiran Fort Club Lane. The public terrace faces the short north edge.
export function* gowraTrinity(art:SiteArt,p:Ring){
  const q=yard(art,111.745,-416.38,.096);
  const lot:Ring=[[109.05,-418.26],[109.55,-418.25],[110.38,-418.23],[114.78,-418.08],
    [114.21,-413.32],[112.27,-413.45],[111.91,-409.89],[108.51,-410.18]];
  const cream='#f1ead9',peach='#deb78b',dark='#354451';
  art.grade(lot,.048,'#d0bc9f');
  perimeter(art,lot,[1],cream);
  art.path([[109.96,-418.76],[109.96,-417.66]],.72,.071,'#d0bc9f');
  const y=q.grade(0,0)+.064,top=y+2.31;
  const low=Math.min(...p.map(([x,z])=>art.floor(x,z)))-.048;
  art.prism(p,low,top-low,cream,'#c3bba9');
  roofEdge(art,p,top,cream);
  const [front,...sides]=walls(art,p);
  for(const f of [front,...sides]){

    f.ledge(0,1,top-.185,top-.165,.082,dark);
    if(f===front)continue;
    const n=Math.ceil(f.length/.68);
    for(let j=0;j<n;j++){
      if(j%4===1)f.panel(j/n,(j+1)/n,y,top+.049,peach);
      for(let i=0;i<5;i++){
        const h=y+.206+i*.396;
        f.panel((j+.154)/n,(j+.846)/n,h,h+.184,'#42628b','glass',.022);
        f.ledge((j+.115)/n,(j+.885)/n,h-.021,h,.038,cream);
      }
    }
  }
  for(const side of [-1,1]){
    const t=.5+side*.209;
    front.panel(t-.067,t+.067,y,top+.065,peach);
    for(const offset of [.205,.315,.433])for(let j=0;j<4;j++){
      const t=.5+side*offset,b=y+.686+j*.39,half=offset>.42?.026:.044;
      front.panel(t-half,t+half,b,b+.177,'#345b85','glass',.022);
      front.ledge(t-half-.006,t+half+.006,b-.023,b,.035,cream);
    }
  }
  // Tapered four-storey glass bay with a stone fin and a suspended keystone.
  const panel=(a:number,b:number,h:number,k:number,ink:string,d:number)=>{
    const at=(t:number,z:number)=>front.point(.5+t,y+z,d);
    art.surface([at(-a,h),at(a,h),at(b,k),at(-b,k)],ink,'glass');
  };
  panel(.079,.142,.55,2.135,'#28528a',.037);
  for(let i=-4;i<=4;i++)art.beam(front.point(.5+i*.01975,y+.55,.048),
    front.point(.5+i*.0355,y+2.135,.048),.011,i%4===0?cream:'#345071');
  for(let i=1;i<4;i++){
    const w=.079+.063*i/4,b=y+.55+i*.396;
    art.beam(front.point(.5-w,b,.05),front.point(.5+w,b,.05),.012,dark);
  }
  panel(.033,.012,.55,1.58,cream,.064);
  panel(.016,.016,1.74,1.97,peach,.064);
  panel(.018,.035,2.13,2.395,peach,.07);
  q.box(-.97,3.95,.84,.73,.24,top,'#dbd0b9');
  q.box(-.97,3.95,.92,.79,.039,top+.24,cream);
  yield;

  front.panel(.12,.86,y+.15,y+.51,'#263b4e','glass',.041);
  front.ledge(.24,.75,y+.502,y+.552,.38,cream);
  front.ledge(.26,.74,y+.381,y+.504,.386,'#173960');
  facadeMark(front,'PASSPORT SEVA KENDRA',.5,y+.444,2.08,.108,.399,'#fff6e3');
  facadeMark(front,'GOWRA TRINITY',.863,y+.582,1.01,.113,.061,'#452f26',false);
  for(const t of [.27,.43,.57,.73])front.ledge(t-.008,t+.008,y+.146,y+.494,.338,peach);
  q.box(0,-.26,4.05,.52,.179,y-.025,'#b4a38f');
  for(let i=0;i<6;i++)q.box(0,-.55-i*.069,1.24,.07,.174-i*.026,y-.038,'#e8d7be');
  for(const u of [-.65,.65]){
    art.beam(q.point(u,-.52,y+.258),q.point(u,-.953,y+.111),.018,dark);
    for(const v of [-.52,-.95])q.box(u,v,.022,.022,.134,v<-.7?y-.02:y+.13,dark);
  }
  for(let i=0;i<11;i++)art.parkVehicle('scooter',...q.at(.57+i*.143,-1.39),.31,.179,.061);
  for(let i=0;i<5;i++)art.parkVehicle('scooter',...q.at(-1.96+i*.148,-.92),-.28,.179,.061);
  for(const [x,z] of [[109.33,-417.79],[109.93,-417.82],[114.13,-417.69]]){
    const floor=art.floor(x,z)+.064;
    art.cylinder(x,z,.014,.274,floor,dark,6);
    art.cylinder(x,z,.218,.083,floor+.27,'#be4137',10,.041);
    art.box(x,z,.217,.116,.104,floor,'#b88959');
  }
  grove(art,[[114.43,-417.6],[114.22,-416.61],[114.13,-414.61],[109.12,-416.2],
    [109.04,-415.11],[108.94,-413.82],[108.82,-412.19],[108.65,-410.82]],.88);
  art.lakeWalk([[110.19,-418.39],[110.47,-417.84],[111.71,-417.58],[111.74,-417.37]],.061);
  for(const side of [-1,1]){
    for(let k=0;k<6;k++)q.box(side*(.7+k*.242),-.501,.018,.018,.096,y+.154,dark);
    for(const h of [.19,.25])q.box(side*1.304,-.502,1.22,.016,.016,y+h,dark);
  }
  art.glow(111.74,y+.403,-417.02,1.58,5);
}
