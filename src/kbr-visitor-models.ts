import { yard, type Yard } from './heritage-district-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { kbrApproach, kbrMainGate, kbrGateWest, kbrGateEast, kbrVisitorLots, type KbrVisitorLot } from './kbr-visitor-layout';
import { oval, type SiteArt } from './site-model-kit';

const metal='#485359',stone='#979582',gold='#b9a363',olive='#758458',dust='#aa9e85';
const cars=['#b8b7ac','#59686f','#ddd9ce','#7f6c62','#63716b','#aeb5b3'];

function car(q:Yard,u:number,v:number,y:number,color:string){
  q.box(u,v,.164,.371,.072,y+.017,color);
  q.box(u,v-.018,.145,.177,.062,y+.080,'#5e757b','glass');
  q.box(u,v-.021,.141,.136,.015,y+.142,color);
  for(const side of [-1,1])for(const axle of [-1,1]){
    q.box(u+side*.072,v+axle*.11,.028,.063,.048,y,'#454b48');
  }
}

function bike(q:Yard,u:number,v:number,y:number,color:string){
  q.box(u,v,.052,.175,.031,y+.032,color);
  q.box(u,v-.025,.055,.071,.016,y+.063,'#424849');
  for(const axle of [-1,1]){
    q.box(u,v+axle*.073,.023,.059,.060,y,'#464b47');
  }
  q.box(u,v+.052,.080,.022,.015,y+.093,'#646e6b','metal');
}

function peacock(art:SiteArt,q:Yard,u:number,height:number,side:number){
  const [x,z]=q.at(u,-.027);
  art.ellipsoid(x,z,height+.125,.146,.096,.071,'#437779',q.angle);
  const [a,b]=q.at(u-side*.099,-.037);
  art.taperedRod([a,height+.135,b],[a,height+.313,b],.050,.033,'#3d696f',9);
  art.ellipsoid(a,b,height+.326,.053,.043,.043,'#406f73',q.angle);
  const crown=q.point(u-side*.119,-.039,height+.398);
  art.beam([a,height+.338,b],crown,.016,'#658989');
  for(const foot of [-.05,.05]){
    art.beam(q.point(u+foot,-.028,height+.01),q.point(u+foot,-.028,height+.111),.017,gold);
  }
  const tip=u+side*.67;
  art.surface([q.point(u+side*.035,-.06,height+.174),q.point(tip,-.052,height-.112),
    q.point(tip,.075,height-.134),q.point(u+side*.005,.075,height+.089)],'#506e55');
  art.beam(q.point(u+side*.031,.092,height+.163),q.point(tip,.097,height-.11),.024,'#5f8668');
  for(let i=1;i<7;i++){
    const [x,z]=q.at(u+side*(.04+i*.084),.086);
    art.ellipsoid(x,z,height+.144-i*.039,.035,.016,.027,i%2?'#6e9775':'#437576',q.angle);
  }
}

function gateLeaf(art:SiteArt,q:Yard,u:number,side:number,y:number){
  // Both halves hinge toward the park, keeping the visitor path clear.
  const at=(s:number,h:number)=>q.point(u+side*s*.181,s*.62,y+h*.66);
  art.beam(at(0,.09),at(1,.09),.024,metal);
  art.beam(at(0,.26),at(1,.26),.018,gold);
  for(let i=0;i<=13;i++){
    const t=i/13,high=.51+.108*Math.sin(t*Math.PI);
    art.beam(at(t,.102),at(t,high),.014,metal);
    const [x,y,z]=at(t,high);
    art.cylinder(x,z,.018,.049,y,gold,6,.003,'gold');
    if(i>0){
      const s=(i-1)/13,prev=.51+.108*Math.sin(s*Math.PI);
      art.beam(at(s,prev-.026),at(t,high-.026),.022,gold);
    }
  }
}

function seat(art:SiteArt,x:number,z:number,turn:number){
  const q=yard(art,x,z,turn),y=q.grade(0,0);
  q.box(0,0,.334,.124,.034,y+.130,'#9b927e');
  q.box(0,.063,.334,.029,.106,y+.151,'#a29a84');
  for(const u of [-.123,.123])q.box(u,0,.035,.098,.131,y,'#807f71');
}

function* exercisePocket(art:SiteArt){
  const q=yard(art,-409.46,-189.26,.196);
  art.grade(q.rectangle(0,0,1.52,1.17),.096,'#9f947e');
  art.path([[-410.34,-189.48],[-409.92,-189.54],q.at(-.61,-.19)],.24,.135,'#b6a991');
  for(const [i,[u,v]] of [[-.47,-.31],[.21,-.27],[-.39,.31],[.37,.31]].entries()){
    const h=q.grade(u,v)+.091;
    for(const d of [-.083,.083])q.box(u+d,v,.035,.037,.252+i*.035,h,'#598079','metal');
    art.beam(q.point(u-.093,v,h+.199+i*.034),q.point(u+.093,v,h+.199+i*.034),.031,'#c2a65e');
    if(i%2===0)q.box(u,v+.07,.108,.151,.022,h+.10,'#72886c','metal');
    else{
      const [x,z]=q.at(u,v+.05);
      art.cylinder(x,z,.065,.018,h+.071,'#7f8670',10);
    }
  }
  seat(art,...q.at(.1,.61),q.turn);
  yield;
}

export function* buildKbrMainGate(art:SiteArt) {
  const q=yard(art,...kbrMainGate,Math.atan2(kbrGateEast[1]-kbrGateWest[1],kbrGateEast[0]-kbrGateWest[0]));
  const y=q.grade(0,0);
  // A single splayed apron connects both seating bays to the loop.
  art.grade([q.at(-2.13,-1.02),q.at(-2.15,-1.63),q.at(-1.78,-1.84),
    q.at(-.72,-1.85),q.at(-.37,-2.11),q.at(.37,-2.11),q.at(.74,-1.7),
    q.at(2.81,-1.6),q.at(3.05,-1.34),q.at(3.05,-.37),q.at(.52,-.32),
    q.at(.52,0),q.at(-.52,0),q.at(-.52,-.65)],.081,'#b1a48a');
  art.path(kbrApproach,.56,.162,'#adab8e');
  art.path(kbrApproach,.44,.179,'#c2b596');
  const fork=kbrApproach[kbrApproach.length-1];
  art.grade(oval(...fork,.28,.28,20),.161,'#adab8e');
  art.grade(oval(...fork,.22,.22,20),.178,'#c2b596');
  for(const side of [-1,1]){
    q.box(side*.69,0,.184,.211,.506,y-.019,stone);
    q.box(side*.69,0,.225,.241,.046,y+.478,'#b6a88a');
    q.box(side*.69,-.109,.090,.015,.138,y+.268,'#b2af99');
    q.box(side*.86,0,.233,.073,.131,y-.010,'#948572');
    for(const h of [.15,.34])
      art.beam(q.point(side*.77,0,y+h),q.point(side*.98,0,y+h),.017,metal);
    for(const u of [.80,.86,.92,.97]){
      art.beam(q.point(side*u,0,y+.132),q.point(side*u,0,y+.35),.013,metal);
    }
    gateLeaf(art,q,side*.58,-side,y+.052);
    peacock(art,q,side*.71,y+.525,side);
  }
  const plaque=q.rectangle(.015,-.036,1.01,.078);
  art.prism(plaque,y+.642,.155,'#446078');
  word(edgeFacing(walls(art,plaque),.29,-.96),'KBR NATIONAL PARK',.50,y+.719,.0137,'#f0e5ca',false,.007,'lamp');

  const ticket=yard(art,-410.67,-195.89,.236),grade=ticket.grade(0,0);
  ticket.box(0,0,.423,.269,.283,grade,'#bcb39a');
  ticket.box(0,0,.487,.321,.043,grade+.283,'#9b9b87');
  ticket.box(0,-.141,.265,.017,.126,grade+.104,'#626f6a','glass');
  ticket.box(0,-.160,.278,.071,.020,grade+.094,'#948b76');
  word(walls(art,ticket.rectangle(0,0,.423,.30))[0],'TICKETS',.50,grade+.263,.010,'#62584c',false,.012);
  // Recess the seating and lamps into bays on the street side of
  // the jogging track. Keep both gate leaves and the crossing open.
  for(const [u,v] of [[-1.32,-1.56],[1.32,-1.42],[2.65,-1.32]]){
    seat(art,...q.at(u,v),q.turn+Math.PI);
  }
  for(const [u,v] of [[-.8,-2.53],[.8,-2.53],[-2.48,-1.69],[3.22,-1.34]]){
    const [x,z]=q.at(u,v);
    art.grade(oval(x,z,.275,.199,14,q.angle),.069,'#a7846f');
    art.grade(oval(x,z,.246,.175,14,q.angle),.078,olive);
    art.tree(x,z,Math.abs(u)>2?.83:.625,'#588247',false,'solid',.072);
  }
  poleLight(art,...q.at(-1.94,-1.61),.61);
  poleLight(art,...q.at(1.99,-1.37),.57);
  yield* exercisePocket(art);
}

function* rotaryLot(art:SiteArt,q:Yard){
  // Six open machinery frames carry paired trays, leaving the lower entrances visible.
  const bottom=Math.max(q.grade(0,-.22),q.grade(-1.78,0),q.grade(1.78,0))+.075;
  q.box(0,0,3.70,.65,.064,bottom-.044,'#94968a');
  for(let unit=0;unit<6;unit++){
    const u=(unit-2.5)*.598;
    const finish='#889387',edge='#9fa39a';
    for(const side of [-1,1]){
      const x=u+side*.272;
      for(const v of [-.268,.268])q.box(x,v,.031,.044,1.44,bottom,finish,'metal');
      for(let row=0;row<5;row++){
        const low=bottom+.132+row*.237;
        art.beam(q.point(x,-.26,low),q.point(x,.264,low+.226),.019,edge);
      }
      for(const v of [-.266,.266]){
        art.beam(q.point(x,v,bottom+.126),q.point(u,v,bottom+.018),.018,edge);
      }
    }
    for(const v of [-.266,.266]){
      for(let row=1;row<7;row++){
        const h=bottom+row*.199;
        art.beam(q.point(u-.286,v,h),q.point(u+.286,v,h),.023,finish);
      }
      const points=[q.point(u-.272,v,bottom+1.425),q.point(u-.181,v,bottom+1.498),
        q.point(u+.181,v,bottom+1.498),q.point(u+.272,v,bottom+1.425)];
      for(let i=1;i<points.length;i++)art.beam(points[i-1],points[i],.029,edge);
    }
    for(let row=0;row<6;row++){
      const h=bottom+.052+row*.226;
      for(const side of [-1,1]){
        const x=u+side*.126;
        q.box(x,.012,.218,.51,.024,h,'#565c58','metal');
        for(const v of [-.238,.262])q.box(x,v,.228,.017,.017,h+.014,'#a6a875','metal');
        if(row>0&&(unit*7+row*2+side+8)%5<2)
          car(q,x,.019,h+.022,cars[(unit+row)%cars.length]);
      }
    }
    if(unit%2===0)q.box(u,-.266,.25,.047,.115,bottom+.26,'#9ca091','metal');
    yield;
  }
  for(const u of [-1.54,1.56]){
    const v=.68,y=q.grade(u,v);
    q.box(u,v,.094,.091,.274,y,'#6c8277');
    q.box(u,v-.048,.071,.018,.090,y+.137,'#b1c5ab','glass');
    q.box(u,v,.041,.042,.021,y+.277,'#a3bd97', 'lamp');
  }
}

export function* buildKbrVisitorLot(art:SiteArt,key:KbrVisitorLot){
  const spec=kbrVisitorLots[key],bikes='bike' in spec,rotary='rotary' in spec;
  const q=yard(art,...spec.center,spec.angle);
  art.grade(spec.area,.078,bikes||'unpaved' in spec?dust:'#97998e');
  art.path(spec.entry,bikes?.24:.40,.093,bikes?'#aaa184':'#a5a296');
  art.path(spec.walk,.20,.163,'#b8aa8d');
  const [row,count]=spec.stalls,pitch=bikes?.124:.249;
  for(let i=0;i<count;i++){
    const u=(i-(count-1)/2)*pitch;
    const v=rotary?.543:row;
    // Ground-level bays share the same laterally spaced modules as the park's parking courts.
    if(!bikes)art.path([q.at(u-.111,v-.167),q.at(u-.111,v+.191)],.014,.095,'#d9d3bb');
    const y=q.grade(u,v)+.086;
    if((i*3+key.length)%7>=4)continue;
    if(rotary||bikes)bike(q,u,v,y,i%2?'#777c72':'#58696a');
    else car(q,u,v,y,cars[i%cars.length]);
  }
  if('charger' in spec){
    const u=.91,v=-.25,y=q.grade(u,v);
    q.box(u,v,.088,.091,.235,y+.03,'#6b8277');
    q.box(u,v+.05,.056,.017,.069,y+.147,'#c1d1b0','glass');
    q.box(u,v,.036,.041,.016,y+.263,'#a3bd97','lamp');
  }
  if(rotary)yield* rotaryLot(art,q);
  else yield;
  const [x,z]=spec.walk[0];
  poleLight(art,x+.18,z+.16,.48);
}
