import { estateGate, estateWall } from './estate-boundary';
import { gable, wideSteps, yard, type Yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls, word } from './hitec-facade';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { pickupCar } from './district-activity';
import { along } from './southeast-art';
import type { CinemaDistrictKey } from './district-cinema-places';

const silver='#d8d9d2',ivory='#f4ebd3',steel='#50595c',blue='#385364',warm='#f1be68';
const paints=['#eff0e3','#678595','#8c4744','#b4b1a8','#454e5b'];

function pavement(art:SiteArt,q:Yard,u:number,v:number):Point3{
  return q.point(u,v,q.grade(u,v)+.078);
}

// All signboards face the positive local depth axis.
function board(art:SiteArt,q:Yard,u:number,v:number,w:number,h:number,y:number,
  caption:string,paint:string,ink=ivory){
  q.box(u,v,w,.049,h,y,paint);
  const face=walls(art,q.rectangle(u,v,w,.049))[2];
  if(caption==='MINISO')facadeMark(face,caption,.5,y+h*.5,w*.78,h*.84,.006,ink);
  else word(face,caption,.5,y+h*.51,Math.min(w/(caption.length*4+4),h*.134),ink,false,.006,'lamp');
}

function glazing(q:Yard,u:number,v:number,w:number,h:number,y:number,n:number,rows:number,trim=steel){
  q.box(u,v,w,.029,h,y,blue,'glass');
  for(let i=0;i<=n;i++)q.box(u+w*(i/n-.5),v+.018,.014,.026,h,y,trim);
  for(let j=0;j<=rows;j++)q.box(u,v+.021,w,.028,.014,y+h*j/rows,trim);
}

function bays(art:SiteArt,q:Yard,u:number,v:number,count:number,scooters=false){
  const length=scooters?.19:.403,step=scooters?.133:.237;
  for(let i=0;i<count;i++){
    const x=u+(i-(count-1)/2)*step;
    if(i%6!==3)art.parkVehicle(scooters?'scooter':'car',...q.at(x,v),q.turn+(scooters?1.36:Math.PI/2),length,.069,paints[i%5]);
    if(!scooters)art.path([q.at(x-step/2,v-.226),q.at(x-step/2,v+.226)],.012,.073,ivory);
  }
}

function planter(art:SiteArt,q:Yard,u:number,v:number,size:number){
  const y=q.grade(u,v)+.063;
  art.cylinder(...q.at(u,v),.125,.093,y,'#aa8061',10,.153);
  art.cylinder(...q.at(u,v),.145,.008,y+.094,'#756454',10);
  art.tree(...q.at(u,v),size,'#587749');
  for(let i=0;i<7;i++){
    const a=i*2*Math.PI/7;
    art.rock(...q.at(u+.092*Math.cos(a),v+.092*Math.sin(a)),.068,.063,y+.105,i%2?'#719854':'#8da25c',a);
  }
}

function* northCity(art:SiteArt){
  const q=yard(art,132.91,-1091.36,-1.261),y=q.grade(0,3.41)+.093;
  const bronze='#90664a',clay='#af8263',charcoal='#49494b',teal='#577883';
  art.grade(q.rectangle(.144,.077,8.96,7.76),.053,'#c2b197');
  art.path([q.at(-4.21,3.79),q.at(4.53,3.79)],.48,.065,'#bbaea1');
  q.box(0,-.089,8.49,6.839,3.17,y-.47,'#a09b8f');
  q.box(0,-.11,8.57,6.89,.105,y+2.68,'#cdc6b9');
  roofEdge(art,q.rectangle(0,-.11,8.50,6.83),y+2.82,silver,.074);
  // Service elevations have open parking decks, screened vents and stair cores.
  for(const s of [-1,1]){
    const side=yard(art,...q.at(s*4.25,-.085),q.turn-s*Math.PI/2);
    for(let j=0;j<6;j++){
      side.box(0,.015,6.774,.085,.066,y+.419*j,'#cecbc1');
      for(let i=0;i<8;i++){
        side.box((i-3.5)*.81,.016,.623,.043,.159,y+.419*j+.135,j<2?steel:teal,'glass');
        if(j<2)side.box((i-3.5)*.81,.048,.651,.033,.028,y+.419*j+.201,silver);
      }
    }
    side.box(.93*s,.045,.681,.164,2.84,y-.078,'#95806c');
    for(let i=0;i<6;i++)side.box(.93*s,.139,.528,.029,.107,y+.11+i*.43,steel);
    yield;
  }
  const back=yard(art,...q.at(0,-3.511),q.turn+Math.PI);
  for(let i=-4;i<=4;i++){
    back.box(.849*i,.014,.085,.083,2.667,y,'#beb5a7');
    for(let j=0;j<5;j++)back.box(.849*i+.186,.014,.216,.053,.145,y+.25+j*.423,steel);
  }
  // South and west roof volumes surround the central glazed light well.
  q.box(-2.95,-.274,2.31,5.94,.607,y+2.785,'#c8c2b4');
  q.box(.98,-2.537,5.55,1.4,.42,y+2.785,'#b8b6ad');
  for(const [u,v,w,d,h] of [[-2.95,-.274,2.36,5.99,.607],[.98,-2.537,5.59,1.44,.42],[1.32,.714,2.17,1.12,.18]]){
    q.box(u,v,w,d,.04,y+2.785+h,'#ece7d8');
    for(let i=0;i<Math.floor(w/.22);i++)q.box(u-w/2+.113+i*.22,v,.015,d,.015,y+2.825+h,'#d1d0c6');
  }
  q.box(1.32,.714,2.12,1.08,.18,y+2.785,'#c6c0b5');
  q.box(-1.073,-.133,1.204,2.681,.119,y+2.785,teal,'glass');
  for(let j=-5;j<=5;j++)q.box(-1.073,-.133+j*.242,1.21,.022,.024,y+2.903,silver);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++){
    const u=.023+i*.599,v=-1.311+j*.445;
    q.box(u,v,.528,.373,.159,y+2.785,'#c7c8bd');
    for(const s of [-1,1])art.cylinder(...q.at(u+s*.122,v),.099,.019,y+2.944,steel,10);
  }
  yield;
  glazing(q,0,3.35,8.37,.606,y,31,2,silver);
  for(const s of [-1,1]){
    const x=s*2.765;
    q.box(x,3.378,2.98,.108,2.274,y+.597,bronze);
    for(let i=0;i<17;i++){
      const u=x+(i-8)*.172;
      q.box(u,3.443,.144,.044,2.221,y+.622,i%5===1?clay:i%5===2?'#856049':bronze);
    }
    for(let j=0;j<5;j++)q.box(x,3.469,2.969,.016,.012,y+.64+j*.443,'#785744');
    const fin=s*3.683;
    q.box(fin,3.482,.86,.109,2.327,y+.493,charcoal);
    for(let j=0;j<10;j++)q.box(fin+(j-4.5)*.087,3.548,.039,.055,2.287,y+.523,j%2?'#949b9a':'#b3b2a8','metal');
    q.box(x,3.461,2.963,.269,.069,y+.48,silver);
    for(let i=0;i<6;i++)q.box(x+(i-2.5)*.478,3.435,.072,.091,.497,y-.016,silver);
    yield;
  }
  glazing(q,0,3.45,2.55,2.672,y,10,11,'#8c9995');
  for(const s of [-1,1])q.box(1.25*s,3.48,.081,.114,2.73,y,silver);
  for(let j=0;j<5;j++)q.box(0,3.48,2.48,.057,.047,y+.516*j,steel);
  // Rounded fascia of the drop-off canopy above the entrance glazing.
  const arc=(i:number,h:number)=>q.point(Math.cos(i*Math.PI/20)*1.381,3.488+Math.sin(i*Math.PI/20)*.461,y+h);
  for(let i=0;i<20;i++){
    art.surface([q.point(0,3.488,y+.739),arc(i,.739),arc(i+1,.739)],'#b0aca1');
    art.surface([arc(i,.61),arc(i,.739),arc(i+1,.739),arc(i+1,.61)],charcoal);
    art.beam(arc(i,.615),arc(i+1,.615),.014,warm);
  }
  for(const side of [-1,1])art.cylinder(...q.at(side*1.04,3.719),.041,.625,y,silver,10);
  board(art,q,0,3.564,2.731,.346,y+2.513,'TNR NORTH CITY',charcoal);
  board(art,q,0,3.567,2.36,.164,y+2.348,'MALL & MULTIPLEX',charcoal,warm);
  board(art,q,2.209,3.511,1.73,.382,y+2.196,'CINEPOLIS','#263e69','#f2d252');
  board(art,q,-2.219,3.511,1.753,.344,y+2.19,'SHOPPERS STOP','#29292a');
  for(const [u,h,caption,paint] of [[-2.31,1.48,'INTUNE','#be4b39'],[-2.03,.905,'STYLE UNION',steel],
    [2.16,1.49,'MINISO','#d80018'],[2.39,.875,'BURGER KING','#af3930']] as const){
    if(caption==='MINISO')board(art,q,u,3.515,.42,.42,y+h-.086,caption,paint);
    else board(art,q,u,3.515,1.183,.247,y+h,caption,paint);
  }
  yield;
  for(const u of [-3.92,-1.53,1.53,3.92]){
    planter(art,q,u,3.768,.78);
    art.glow(...q.at(u,3.73),y+.449,2.68,5);
  }
  for(const s of [-1,1]){
    const strip=yard(art,...q.at(s*2.73,3.875),q.turn+Math.PI*.5);
    bays(art,strip,0,0,2);
    for(let j=0;j<5;j++)q.box(s*(1.8+j*.106),3.951,.063,.31,.009,q.grade(s*(1.8+j*.106),3.95)+.067,ivory);
  }
  art.passengerWalk(pavement(art,q,-1.3,3.846),pavement(art,q,1.3,3.846),7,'stand');
  art.passengerWalk(pavement(art,q,-.67,3.651),pavement(art,q,.68,3.651),3,'stand');
  art.glow(...q.at(0,3.825),y+.45,3.16,8);
}

function hall(art:SiteArt,q:Yard,w:number,d:number,y:number,paint:string,roof:string){
  q.box(0,-.044,w,d-.088,1.547,y-.252,paint,'lime-plaster');
  gable(art,yard(art,...q.at(0,-.044),q.turn+Math.PI*.5),0,0,d-.06,w+.055,y+1.285,.239,roof,'#b7afa2');
  for(const s of [-1,1]){
    q.box(s*w/2,-.033,.046,d-.09,.071,y+1.23,ivory);
    for(let i=0;i<5;i++)q.box(s*(w/2+.012),-d*.395+i*d*.158,.031,.173,.108,y+1.011,steel,'glass');
  }
  q.box(0,-d/2-.007,w,.051,.059,y+.426,ivory);
  for(let i=-1;i<=1;i++)q.box(.45*i,-d/2-.015,.154,.061,.283,y,steel);
}

function* vyjayanthi(art:SiteArt){
  const q=yard(art,928.08,-265.95,2.094),y=q.grade(0,1.954)+.097;
  const edge:Ring=[q.at(-.63,4.30),q.at(-2.61,4.04),q.at(-3.593,-1.205),q.at(-1.221,-1.39),
    q.at(-1.174,-2.124),q.at(1.31,-2.124),q.at(2.365,-.77),q.at(2.335,4.61),q.at(.627,4.38)];
  art.grade(edge,.051,'#b7a691');
  estateWall(art,edge);
  estateGate(art,[edge[0],edge[8]],'VYJAYANTHI');
  art.path([q.at(0,4.658),q.at(0,3.892),q.at(-2.02,3.655),q.at(-2.09,-.89)],.511,.067,'#a49b8c');
  hall(art,q,1.653,3.93,y,'#c2b6a3','#e1dfd4');
  for(const side of [-1,1]){
    q.box(side*.917,-.381,.193,2.656,.571,y-.14,'#c5b4a1');
    q.box(side*.917,-.381,.225,2.699,.043,y+.426,ivory);
    for(let j=0;j<5;j++)q.box(side*1.017,-1.451+.528*j,.03,.221,.146,y+.189,steel,'glass');
  }
  yield;
  // Red and ochre bands across the entrance apron.
  art.grade(q.rectangle(0,2.945,2.295,1.972),.069,'#c59866');
  for(let j=0;j<16;j++)art.path([q.at(-1.112+j*.147,1.967),q.at(-1.112+j*.147,3.931)],.069,.073,'#ae6c52');
  const graphite='#49434b',red='#a44236';
  q.box(0,1.923,1.873,.15,1.513,y-.08,graphite);
  glazing(q,0,2.011,1.805,.401,y,8,1);
  q.box(0,2.048,1.847,.051,.067,y+.367,red);
  q.box(0,2.134,1.223,.279,.076,y+.408,red);
  for(let i=-1;i<=1;i++)q.box(.514*i,2.154,.061,.073,.408,y,'#e2b143');
  for(let i=-4;i<=4;i++)q.box(i*.208,2.002,.006,.01,.946,y+.437,'#827878');
  for(let j=0;j<5;j++)q.box(0,2.002,1.843,.01,.008,y+.532+.212*j,'#827878');
  // Cut metal crest above a broad illuminated film hoarding.
  for(let i=0;i<24;i++){
    const u=-.929+i*.0775;
    art.beam(q.point(u,2,y+1.416),q.point(u+.0775,2,y+1.502),.008,steel);
    art.beam(q.point(u,2,y+1.502),q.point(u+.0775,2,y+1.416),.008,steel);
  }
  q.box(0,2,1.873,.026,.019,y+1.501,steel);
  board(art,q,0,2.037,1.718,.172,y+1.191,'VYJAYANTHI',graphite);
  q.box(0,2.046,1.322,.057,.603,y+.534,'#713e40');
  for(let i=-2;i<=2;i++){
    const u=.223*i;
    art.ellipsoid(...q.at(u,2.078),y+.914,.081,.124,.019,i%2?'#dda57a':'#c78557',q.angle);
    art.ellipsoid(...q.at(u,2.085),y+.747,.136,.109,.018,i%2?'#385163':'#524042',q.angle);
  }
  board(art,q,0,2.093,.894,.102,y+.559,'NOW SHOWING',steel,warm);
  art.glow(...q.at(0,2.38),y+.58,2.789,5);
  yield;
  const tickets=yard(art,...q.at(1.452,3.398),q.turn+Math.PI*.5);
  const t=tickets.grade(0,0)+.066;
  tickets.box(0,0,.964,.516,.433,t-.071,'#c48562');
  glazing(tickets,0,.264,.824,.159,t+.099,4,1);
  board(art,tickets,0,.305,.878,.104,t+.247,'TICKETS',red);
  tickets.box(0,0,1.035,.653,.041,t+.369,ivory);
  bays(art,q,-.789,2.635,4,true);
  // Orient the entire stripe and vehicle row parallel to the surveyed wall.
  const [a,b]=[edge[2],edge[1]],turn=Math.atan2(b[1]-a[1],b[0]-a[0]);
  const wall=yard(art,...a,turn);
  const parking=yard(art,...wall.at(1.95,-.425),turn);
  bays(art,parking,0,0,11);
  bays(art,q,1.611,.579,7,true);
  pickupCar(art,q);
  art.passengerWalk(pavement(art,q,.152,4.148),pavement(art,q,.152,2.315),6,'stand');
  art.passengerWalk(pavement(art,q,.908,3.71),pavement(art,q,.908,2.938),2,'stand');
  for(const [u,v] of [[-2.242,3.66],[-2.891,-.959],[1.942,4.128],[1.679,-.619]]){
    planter(art,q,u,v,.815);
    poleLight(art,...q.at(u+.2,v),.509);
  }
}

function* eeshwar(art:SiteArt){
  const q=yard(art,-397.04,429.58,-3.01),y=q.grade(0,2.039)+.086;
  // The local service loop surrounds the entire theatre. The wall runs outside it.
  const edge:Ring=[q.at(-1.479,3.465),q.at(1.825,3.237),q.at(1.87,.677),q.at(1.873,-3.196),
    q.at(-2.24,-3.211),q.at(-2.244,2.272)];
  art.grade(edge,.027,'#baa98f');
  estateWall(art,edge,true);
  hall(art,q,2.522,4.236,y,'#ebdbbf','#d3c4aa');
  yield;
  const east=yard(art,...q.at(-1.263,0),q.turn+Math.PI*.5);
  // A continuous painted chevron folds up the auditorium flank to meet the tiled lobby.
  const band=(u:number,h:number)=>east.point(u,.018,y+h);
  art.surface([band(-2.042,.31),band(-1.021,.998),band(-.92,.491),band(-1.68,.096)],'#a94843');
  art.surface([band(-1.021,.998),band(.309,.998),band(.309,.491),band(-.92,.491)],'#ac4f48');
  for(const u of [-1.446,-.918,-.423]){
    for(const h of [.542,.946])glazing(east,u,.04,.231,.081,y+h,2,1,silver);
  }
  const front=yard(art,...q.at(0,2.029),q.turn);
  for(const [wall,w,start] of [[east,2.118,.017],[front,2.597,-1.294]] as const){
    const columns=wall===east?12:14;
    wall.box(start+w/2,.044,w,.101,1.028,y+.382,silver,'metal');
    for(let i=0;i<=columns;i++)wall.box(start+i*w/columns,.096,.009,.008,1.032,y+.38,'#979c98');
    for(let i=0;i<=7;i++)wall.box(start+w/2,.097,w,.007,.009,y+.38+i*.146,'#9ea09d');
    wall.box(start+w/2,.049,w,.084,.261,y+.221,silver);
    glazing(wall,start+w/2,.057,w-.076,.252,y,columns,1);
    if(wall===east){
      glazing(wall,1.608,.103,1.041,.396,y+.439,7,3);
      for(let i=0;i<4;i++){
        const u=.559+i*.357;
        wall.box(u,.104,.125,.014,.064,y+.817+i*.141,steel);
        for(let j=0;j<3;j++)wall.box(u,.115,.118,.01,.008,y+.825+j*.018,'#929584');
      }
    }else glazing(wall,0,.103,2.585,.396,y+.439,15,3);
    yield;
  }
  for(const u of [-1.013,-.348,.348,1.013])front.box(u,.129,.062,.128,.373,y,silver);
  front.box(0,.214,2.531,.475,.057,y+.301,steel);
  wideSteps(art,front,0,.394,1.86,.047,.191,y-.047,silver,3);
  board(art,front,0,.443,1.32,.116,y+.27,'SVC CINEMAS','#223c58',warm);
  for(const [wall,u] of [[east,1.464],[front,-.604]] as const){
    for(const side of [-1,1])wall.box(u+.374*side,.044,.027,.024,.211,y+1.399,steel);
    board(art,wall,u,.059,1.126,.186,y+1.478,'EESHWAR','#3f4240','#ffe4ab');
  }
  art.glow(...front.at(0,.524),y+.281,2.565,6);
  bays(art,q,.604,-2.719,8);
  bays(art,east,-.427,.283,15,true);
  art.passengerWalk(pavement(art,front,-1.283,.547),pavement(art,front,1.28,.547),7,'stand');
  art.passengerWalk(pavement(art,east,.815,.548),pavement(art,east,1.937,.548),3,'stand');
  for(const [u,v] of [[-1.482,-1.728],[-2.004,1.036],[1.277,2.552]]){
    planter(art,q,u,v,.688);
    poleLight(art,...q.at(u+.025,v-.239),.48);
  }
}

export const cinemaDistrictBuilders:Record<CinemaDistrictKey,(art:SiteArt)=>Generator<void>>={
  'cinema-district:tnr':northCity,
  'cinema-district:vyjayanthi':vyjayanthi,
  'cinema-district:eeshwar':eeshwar,
};
