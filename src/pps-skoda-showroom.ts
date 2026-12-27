import type { Group } from 'three';
import type { SiteCoverage } from './site-detail-fade';
import { addDealerDisplay } from './dealer-display';
import survey from './west-district-survey.json';
import { shrub } from './alwal-scenery';
import { yard, type Yard } from './heritage-district-kit';
import { equipment, facadeMark, roofEdge, walls } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';

const silver='#c2c4bf',ivory='#f8f6e9',iron='#344145',deep='#0f3c32';

function forecourt(art:SiteArt,q:Yard,y:number){
  // One opening on the left. The road edge runs obliquely past the
  // showroom, turning into the slip lane at the eastern end of the plot.
  const pad=[q.at(-1.945,0),q.at(2.03,0),q.at(2.03,.66),q.at(1.887,.813),
    q.at(-1.886,.813),q.at(-2.029,.562)];
  const base=Math.min(...pad.map(p=>art.floor(...p)))-.05;
  art.prism(pad,base,y-.014-base,'#968e7c','#c9c0b2');
  const ramp=[q.point(-1.54,.813,y-.014),q.point(-.58,.813,y-.014),
    q.point(-.484,1.372,q.grade(-.484,1.372)+.036),q.point(-1.623,1.113,q.grade(-1.623,1.113)+.036)];
  art.surface(ramp,'#c9c0b2','ground');
  // Keep the triangular verge inside both carriageway shoulders.
  art.grade([q.at(-.46,.817),q.at(1.737,.817),q.at(.992,1.563),q.at(-.38,1.29)],.027,'#80a25c');
  for(let j=0;j<7;j++)shrub(art,...q.at(-.286+.275*j,.968),.063,48+j);
  for(const u of [-1.706,-1.58,-.526,-.404]){
    art.cylinder(...q.at(u,.753),.017,.114,y-.013,'#eabe42',8);
    for(const h of [.012,.065])art.cylinder(...q.at(u,.753),.018,.026,y+h,iron,8);
  }
  const fence=(a:number,b:number,depth:number)=>{
    const count=Math.ceil((b-a)/.059);
    for(let j=0;j<=count;j++)q.box(a+j*(b-a)/count,depth,.013,.018,.133,y-.013,iron);
    for(const h of [.016,.096])q.box((a+b)/2,depth,b-a,.018,.012,y+h,iron);
  };
  fence(-1.887,-1.77,.77);
  fence(-.323,1.873,.77);
  for(const s of [-1,1]){
    art.beam(q.point(1.88*s,.77,y+.066),q.point(2.03*s,s<0?.562:.66,y+.066),.131,iron,.036);
    q.box(s*1.764,.25,.197,.475,.066,y-.014,'#aca092');
    q.box(s*1.764,.25,.164,.444,.006,y+.052,'#64543e');
    for(const z of [.111,.256,.393])
      art.rock(...q.at(s*1.764,z),.079,.108,y+.053,z===.256?'#5a8343':'#476e3b',z*10,'canopy');
  }
  // Tall, slender palms stand in pots on the raised forecourt. Anchor
  // trunks at the paving rather than at the terrain below the podium.
  for(const [i,u] of [-.308,-.044,.212,1.205,1.83].entries()){
    const z=.676,h=y+[1.244,1.49,1.284,1.535,1.227][i];
    art.cylinder(...q.at(u,z),.068,.066,y-.014,'#918471',9,.083);
    art.taperedRod(q.point(u,z,y+.045),q.point(u,z,h),.022,.014,'#897057',7);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+i*.341,w=.22+(j%2)*.047,dx=Math.cos(a)*w,dz=Math.sin(a)*w;
      art.surface([q.point(u,z,h-.015),q.point(u+dx*.44-dz*.149,z+dz*.44+dx*.149,h+.066),
        q.point(u+dx,z+dz,h-.063),q.point(u+dx*.44+dz*.149,z+dz*.44-dx*.149,h+.053)],
        j%2?'#578244':'#416b39','canopy');
    }
  }
  for(let i=-4;i<=4;i++)q.box(i*.395,.304,.007,.599,.002,y-.014,'#aaa497');
}

// Lorven Tiara, Kothaguda. The ground shop and the curved, bronze-glass
// office floors occupy the same building but have different setbacks.
export function* skodaShowroom(art:SiteArt,ring:Ring,height:number){
  const {q,y}=showroomFrame(art,ring);
  const base=Math.min(...ring.map(p=>art.floor(...p)))-.09;
  const top=y+height,head=y+.546;
  const upper=[ring[0],q.at(1.841,0),q.at(1.945,-.021),q.at(2.025,-.076),q.at(2.067,-.166),
    q.at(2.078,-.237),ring[3],ring[4]];
  art.prism(upper,base,y-base,'#b4b5ae','#ece2ce');
  art.prism([ring[0],q.at(-1.819,0),q.at(-1.819,-.81),q.at(1.792,-.81),q.at(1.792,0),
    ...upper.slice(1)],y,head-y,'#eceadf');
  art.prism(upper,head,top-head,'#857570','#c5b9a8');
  roofEdge(art,upper,top+.018,silver,.039);
  equipment(art,frame(upper),0,0,.682,.269,top+.009,.136);
  const faces=walls(art,upper),front=faces[0];
  for(const [j,f] of faces.entries()){
    const n=Math.max(1,Math.round(f.length/.298)),rounded=j>=1&&j<=4;
    if(rounded){f.panel(0,1,head,top,silver,'metal',.023);continue;}
    for(let row=0;row<8;row++){
      const z=head+(top-head)*row/8,h=(top-head)/8;
      for(let k=0;k<n;k++)f.panel((k+.005)/n,(k+.995)/n,z,z+h-.009,
        ['#8f716a','#9c8077','#937770','#aa8d7f'][(k*7+row%2+j)%4],'glass',.012);
      if(j===0&&row===6){
        f.ledge(0,.75,z+h-.012,z+h,.021,silver);
        f.ledge(.936,1,z+h-.012,z+h,.021,silver);
      }else f.ledge(0,1,z+h-.012,z+h,.021,silver);
    }
    if(j>4)f.panel(.032,.968,y+.066,head-.104,'#4d5c61','glass');
  }
  facadeMark(front,'AWFIS',.843,top-.164,.636,.222,.046,'#f0e6ff',false);
  yield;
  const fascia=walls(art,ring)[0];
  fascia.ledge(.003,.991,y+.41,head+.007,.059,ivory);
  facadeMark(fascia,'SKODA',.658,y+.478,.636,.084,.072,deep,false);
  facadeMark(fascia,'PPS',.909,y+.479,.213,.074,.071,'#333831',false,null);
  q.box(0,-.391,3.61,.782,.029,y+.396,'#f4ead6');
  q.box(0,-.785,3.59,.024,.092,y+.075,deep);
  q.box(-.926,-.4,.054,.81,.395,y,silver);
  for(const u of [-1.595,-1.127,-.594,-.034,.511,1.022,1.52]){
    q.box(u,-.189,.362,.033,.011,y+.381,'#fff4c9','lamp');
  }
  const panes=[-1.819,-1.372,-.926,-.714,-.502,-.19,.386,.972,1.576,1.792];
  for(const u of panes)q.box(u,.014,.018,.028,.409,y,silver);
  // The same translucent material used on glazed roofs allows vehicles to
  // remain visible behind the mullions, including at night.
  for(let i=1;i<panes.length;i++){
    const a=panes[i-1]+.009,b=panes[i]-.009;
    art.surface([q.point(a,.011,y),q.point(b,.011,y),q.point(b,.011,y+.41),q.point(a,.011,y+.41)],
      i<3?'#3d636e':'#a0cbcd','roof-glazing');
  }
  for(const u of [-.744,-.684])q.box(u,.037,.009,.016,.109,y+.091,iron);
  q.box(-.714,.059,.421,.118,.017,y-.015,silver);
  for(const u of [-1.588,-1.145])q.box(u,-.293,.322,.223,.116,y,'#646265');
  for(const u of [-1.253,.115,1.256])art.glow(...q.at(u,-.114),y+.285,.668,1.75);
  for(let k=0;k<4;k++)q.box(.57,-.195*k-.11,2.31,.006,.001,y,'#b0aaa2');
  yield;
  forecourt(art,q,y);
}

function showroomFrame(art:SiteArt,ring:Ring){
  const [[ax,az],[bx,bz]]=ring;
  const q=yard(art,(ax+bx)/2,(az+bz)/2,Math.atan2(bz-az,bx-ax));
  const y=Math.max(q.grade(-1.8,.6),q.grade(1.8,.6),q.grade(0,0))+.079;
  return {q,y};
}

export function addSkodaCars(model:Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal){
  const {q,y}=showroomFrame(art,survey.skoda.ring as Ring);
  const spot=(u:number,v:number,angle:number,paint:string)=>{
    const [x,z]=q.at(u,v);
    return {x,z,y:y+(v>0?-.014:0)+.002,turn:-q.turn-angle,paint};
  };
  addDealerDisplay(model,coverage,signal,'showroom-kushaq',[
    spot(.718,-.287,-.831,'#c22c24'),spot(.509,.329,-.39,'#c3cbd1'),
  ]);
  addDealerDisplay(model,coverage,signal,'showroom-kodiaq',[spot(1.347,-.291,.85,'#eee8d8')]);
  addDealerDisplay(model,coverage,signal,'showroom-octavia',[
    spot(.089,-.292,.698,'#3679a5'),spot(1.408,.313,.29,'#bd3728'),
  ]);
}
