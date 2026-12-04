import { flutedColumn, yard } from './heritage-district-kit';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { roadSurfaceLift } from './map-geometry';
import { type Ring, type SiteArt } from './site-model-kit';
import { along, litWalk, railings, signAt, visitors, walk } from './southeast-art';
import { block, curtain, nightEntry, roof } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const schoolOutline:Ring=[[170.50,967.92],[166.13,967.26],[166,968.08],[165.37,967.99],[164.55,973.18],
  [165.19,973.41],[165.08,974.31],[169.51,974.98],[169.64,974.11],[169.31,974.03],
  [169.63,971.87],[169.95,971.92],[170.08,971.03],[169.76,970.92],[170.09,968.70],[170.38,968.74]];
const concrete='#b8b4a6',paint='#d6cbb3',navy='#536b75';

export function* barkasSchool(art:SiteArt){
  const q=yard(art,167.51,971.11,.149);
  const yardHole=q.rectangle(.14,.015,2.11,4.08);
  const base=Math.min(...schoolOutline.map(p=>art.floor(...p)))-.072;
  const grade=q.grade(0,0)+.06,top=grade+.98;
  art.prism(schoolOutline,base,top-base,'#c5b59e','#adab9c',[yardHole]);
  art.grade(yardHole,.087,'#b6a889');
  roofEdge(art,schoolOutline,top,'#d1c4ad',.061);
  roofEdge(art,yardHole,top-.021,'#a79176',.050);
  for(const face of [...walls(art,schoolOutline),...walls(art,yardHole)]){
    const bays=Math.floor(face.length/.46);
    for(const row of [.0,.43]){
      face.ledge(0,1,grade+row+.382,grade+row+.432,.035,'#d2c0a5');
      for(let i=0;i<bays;i++){
        const a=(i+.14)/bays,b=(i+.83)/bays;
        face.panel(a,b,grade+row+.115,grade+row+.335,'#697f7e','glass',.019);
        face.ledge(a,b,grade+row+.093,grade+row+.116,.041,'#b29e86');
        face.ledge((a+b)/2-.007,(a+b)/2+.007,grade+row+.11,grade+row+.338,.030,'#cabb9f');
        if((i+Math.round(row*3))%5===1)
          face.panel(a+.023/bays,b-.083/bays,grade+row+.146,grade+row+.307,'#d3a474','window-light',.028);
      }
    }
    yield;
  }
  const entry=edgeFacing(walls(art,schoolOutline),-1,-.12);
  nightEntry(art,entry,paint,.49,.38);
  const entryCanopy=yard(art,164.52,970.84,1.72);
  const ey=entryCanopy.grade(0,0);
  entryCanopy.box(0,0,1.17,.71,.082,ey+.39,'#c4ad91');
  for(const u of [-.51,.51])flutedColumn(art,...entryCanopy.at(u,.27),ey+.077,.313,.046,'#aa8d75');
  for(const v of [-1.72,1.72])q.box(.14,v,.90,.32,.06,grade+.075,'#9b8971');

  const track:Ring=[[159.71,967.26],[162.47,967.76],[162.91,967.85],[163.46,968.39],[164.12,969.54],
    [164.02,970.79],[163.78,971.70],[163.54,972.24],[162.93,973.03],[162.46,973.19],
    [161.20,973.14],[159.33,972.88],[159.09,972.75],[159.71,967.26]];
  art.grade(track,.066,'#b9a283');
  art.path(track,.022,.087,'#d0bf9f');
  const court=yard(art,161.25,970.33,.155),border=court.rectangle(0,0,2.15,2.63);
  art.path([...border,border[0]],.022,.098,'#e3d4b7');
  art.path([court.at(-1.075,0),court.at(1.075,0)],.023,.098,'#e3d4b7');
  for(const v of [-1.40,1.40]){
    const [x,z]=court.at(0,v),y=art.floor(x,z);
    court.box(0,v,.025,.035,.314,y+.080,'#676f68');
    court.box(0,v,.155,.04,.085,y+.357,'#c6bca5');
  }
  const forecourt:Ring=[[158.53,975.23],[161.65,975.24],[164.10,974.84],[164.30,971.97]];
  walk(art,forecourt,.52,'#b2a58d');
  litWalk(art,forecourt,2.2,-.38);
  railings(art,[[157.50,971.21],[157.9,968.12],[158.66,967.33],[162.17,967.17]],.22,'#817c66');
  signAt(art,157.77,974.81,1.71,1.05,'KV CRPF BARKAS','#745a43');
  art.uplight(164.44,971.33,2.6,5.2);
  visitors(art,[[159.26,975.12],[163.10,975.04],[164.12,972.14],[160.17,970.50]]);
}

function footballGoal(art:SiteArt,x:number,z:number,angle:number){
  const q=yard(art,x,z,angle),h=.235,y=q.grade(0,0)+.08;
  for(const u of [-.348,.348]){
    art.beam(q.point(u,0,y),q.point(u,0,y+h),.018,'#ddd5bd');
    art.beam(q.point(u,0,y+h),q.point(u,.15,y),.011,'#a1a399');
  }
  art.beam(q.point(-.348,0,y+h),q.point(.348,0,y+h),.017,'#ded6c0');
  for(let i=0;i<10;i++){
    const u=(i-4.5)*.075;
    art.beam(q.point(u,0,y+h),q.point(u,.15,y),.004,'#bab7a5');
  }
}

export function* barkasMaidan(art:SiteArt){
  const q=yard(art,176.96,971.6,-.094);
  const boundary:Ring=[[173.07,966.07],[179.73,965.71],[180.37,976.70],[173.75,977.13],[173.07,966.07]];
  art.grade(boundary,.068,'#af9876');
  const field=q.rectangle(0,0,5.64,9.35);
  art.path([...field,field[0]],.024,.085,'#dacead');
  art.path([q.at(-2.82,0),q.at(2.82,0)],.021,.085,'#dfd1b0');
  const circle:Ring=Array.from({length:25},(_,i)=>q.at(.67*Math.cos(i*Math.PI/12),.67*Math.sin(i*Math.PI/12)));
  art.path(circle,.021,.085,'#dacead');
  for(const side of [-1,1]){
    const z=side*4.675;
    art.path([q.at(-1.73,z),q.at(-1.73,z-side*1.32),q.at(1.73,z-side*1.32),q.at(1.73,z)],.022,.086,'#dacead');
    const [x,pz]=q.at(0,z);
    footballGoal(art,x,pz,q.turn+(side===1?0:Math.PI));
    for(const u of [-3.02,3.02]){
      const [lx,lz]=q.at(u,side*3.92),y=art.floor(lx,lz);
      const pole=yard(art,lx,lz,q.turn);
      pole.box(0,0,.053,.056,1.09,y+.055,'#77796a');
      pole.box(0,0,.29,.062,.043,y+1.134,concrete);
      for(const offset of [-.097,0,.097])pole.box(offset,.024*side,.071,.055,.035,y+1.117,'#efd7a5','lamp');
      art.glow(lx,lz,y+1.1,3.4,4.6);
    }
  }
  railings(art,[[173.28,966.14],[173.78,977.03],[177.31,976.85]],.27,'#676f62');
  for(let i=0;i<3;i++){
    const terrace=yard(art,173.58+i*.17,972.2,-.033);
    terrace.box(0,0,.17,3.67,.045+i*.05,terrace.grade(0,0)+.068,'#a39178');
  }
  yield;

  const marketWalk:Ring=[[172.82,977.78],[176.17,977.43],[180.75,977.30],[184.80,977.15]];
  walk(art,marketWalk,.34,'#aca18c',.122);
  litWalk(art,marketWalk,2.8,-.17);
  for(const [i,[u,v]] of ([[174.22,977.96],[178.23,977.66],[183.56,977.54]] as Ring).entries()){
    const stall=yard(art,u,v,-.05),y=stall.grade(0,0)+.094;
    stall.box(0,0,.42,.24,.075,y,'#755d46');
    stall.box(0,0,.43,.26,.044,y+.092,'#ad9471');
    for(const a of [-.181,.181])for(const b of [-.099,.099])stall.box(a,b,.015,.015,.211,y+.071,'#68665a');
    for(let j=0;j<6;j++)stall.box((j-2.5)*.087,0,.087,.34,.022,y+.286,
      j%2===0?'#e0d0ae':['#9c6e58','#708d7b','#b4a060'][i]);
    for(let n=0;n<5;n++)stall.box((n-2)*.062,-.026,.028,.043,.026,y+.142,n%2===0?'#b17b50':'#81915b');
    art.glow(u,v,y+.214,.75,1.4);
  }
  const players:Ring=[[175.77,969.94],[178.09,972.25],[176.07,973.21],[177.13,969.1],[175.56,971.79],
    [178.07,968.96],[178.62,974.07],[176.34,975.79],[176.95,971.03],[175.09,973.91]];
  visitors(art,[...players,[174.13,977.58],[178.95,977.53],[182.15,977.47],[184.74,977.34]]);
  art.ellipsoid(176.19,973.16,art.floor(176.19,973.16)+.09,.016,.016,.016,'#ded3ad');
  const shops:Ring[]=[
    [[186.45,980.59],[186.51,979.19],[184.42,979.11],[184.36,980.51]],
    [[186.90,981.00],[186.95,979.69],[186.49,979.67],[186.43,980.98]],
  ];
  for(const [i,p] of shops.entries()){
    const main=i===0,h=main?.74:.52;
    const shop=block(art,{p,h},main?'#bdad92':'#b8b09c','#a39e8c',[0,-1]);
    const {front,grade}=shop;
    roof(art,shop,paint,false);
    yield* curtain(shop,1,{band:'punched',colors:['#6b8277','#818879'],frame:paint},.39,.085);
    const sections=main?3:1;
    for(let bay=0;bay<sections;bay++){
      const a=(bay+.065)/sections,b=(bay+.94)/sections;
      front.panel(a,b,grade+.06,grade+.30,'#677773','glass',.035);
      front.ledge(a,b,grade+.31,grade+.36,.145,i===0?'#a37862':'#8e9170');
      const [x,,z]=front.point((a+b)/2,0,.108);
      art.glow(x,z,grade+.26,1.08,2.2);
    }
    if(main)word(front,'HADRAMI HAREES',.50,grade+.39,.023,'#e5cf9c',false,.074,'lamp');
  }
}

const deck:Ring=[[106.93,876.15],[118.83,872.39],[135.25,866.70],[152.08,860.15]];
const parallelDeck:Ring=[[107.10,876.90],[111.31,875.45],[119.10,873.07],[135.41,867.42],[152.47,861.03]];

function outerRail(art:SiteArt,route:Ring,side:number){
  const posts:MapPoint[]=route.map(([x,z],i)=>{
    const a=route[Math.max(0,i-1)],b=route[Math.min(route.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    return [x-dz/length*.325*side,z+dx/length*.325*side];
  });
  const ride=.54+roadSurfaceLift({k:'trunk'});
  const y=(p:MapPoint)=>art.floor(...p)+ride;
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.4);
    let previous=a;
    for(let n=1;n<=steps;n++){
      const next:MapPoint=[a[0]+(b[0]-a[0])*n/steps,a[1]+(b[1]-a[1])*n/steps];
      art.beam([previous[0],y(previous)+.050,previous[1]],[next[0],y(next)+.050,next[1]],.104,'#a3a297',.068);
      art.beam([previous[0],y(previous)+.131,previous[1]],[next[0],y(next)+.131,next[1]],.021,'#767b70');
      art.cylinder(...next,.016,.086,y(next)+.072,'#767b70',6);
      if(n%3===1)art.box(...next,.05,.043,.024,y(next)+.081,'#e2c894',0,'lamp');
      previous=next;
    }
  }
}

export function* chandrayanguttaJunction(art:SiteArt){
  outerRail(art,deck,-1);
  outerRail(art,parallelDeck,1);
  for(const [x,z] of [[111.2,875.05],[118.18,872.91],[128.46,869.49],[138.14,866.08]] as Ring){
    const base=art.floor(x,z),pier=yard(art,x,z,-.32);
    pier.box(0,0,.23,.19,.51,base,concrete);
    pier.box(0,0,.24,.55,.089,base+.49,'#a09c8f');
  }
  for(const [x,z] of [[109.69,871.85],[127.83,867.63],[124.53,876.51],[133.59,881.35]] as Ring)
    poleLight(art,x,z,.67);
  yield;
  for(const [x,z,w,d,heading] of [[110.35,870.82,.97,.30,.46],[125.80,868.85,1.02,.28,-.33],
    [128.82,878.34,.89,.30,.84]]){
    const stop=yard(art,x,z,heading),y=stop.grade(0,0)+.12;
    stop.box(0,0,w,d,.071,y,'#b0a38e');
    stop.box(0,-.112,w*.95,.034,.293,y+.061,'#788b82','glass');
    stop.box(0,0,w+.072,d+.069,.051,y+.378,navy);
    for(const u of [-w*.43,w*.43])for(const v of [-.114,.114])
      stop.box(u,v,.033,.031,.332,y+.069,'#687269');
    stop.box(0,-.055,w*.64,.118,.036,y+.162,'#9b8267');
    stop.box(0,.086,w*.64,.043,.014,y+.355,'#e5cf9f','lamp');
    art.glow(x,z,y+.32,1.51,2.7);
  }
}

