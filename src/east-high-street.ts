import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { southIndiaStore } from './south-india-front';

// The edge in the surveyed street ring, frontage setback, paved return and
// available roof depth. The service lanes in front are already in the map.
const shops={
  kothapetTrends:[1,.26,.433,2.38,'#253755','#c8c6b9','TRENDS'],
  kothapetKfc:[2,0,.674,3.19,'#d6072d','#a77d5e','KFC'],
  kothapetSilks:[1,.31,.768,6.04,'#794528','#d8c4a8','SOUTH INDIA SHOPPING MALL'],
  supraja:[1,.24,.797,2.88,'#238481','#ebebe2','SUPRAJA HOSPITALS'],
  nakshatra:[3,0,1.59,2.17,'#185887','#f4f1e4','NAKSHATRA HOSPITALS'],
  nissan:[1,.89,1.012,3.3,'#392f34','#b6bfc3','NISSAN'],
  klm:[2,.394,.708,1.68,'#323337','#a39e9c','KLM FASHION MALL'],
  hastinapuram:[3,0,1.735,2.27,'#d93028','#dedbd5','RELIANCE DIGITAL'],
  santosh:[2,.682,.411,.825,'#00739e','#b5a996','DOMINOS PIZZA'],
  moula:[0,.696,1.012,3.86,'#246449','#e9dfc6','DMART'],
} as const;
type Shop=keyof typeof shops;
const white='#fff8e7',glass='#34586e',steel='#bfc7c5',lit='#ebca97';

function shopfront(face:Wall,a:number,b:number,y:number,h:number,bays:number,color:string){
  const step=(b-a)/bays;
  face.ledge(a,b,y,y+h,.033,color);
  for(let j=0;j<bays;j++){
    const t=a+j*step,door=j===bays/2||j===bays/2-1;
    face.panel(t+step*.05,t+step*.96,y+(door?.011:.066),y+h-.036,door?'#608591':glass,'glass',.046);
    if(!door)face.panel(t+step*.056,t+step*.944,y+h-.089,y+h-.064,lit,'lamp',.052);
  }
}

export function* eastHighStreet(art:SiteArt,key:Shop,part:{p:Ring;height:number}){
  const [edge,inset,apron,depth,color,clad,name]=shops[key];
  const [ax,az]=part.p[edge],[bx,bz]=part.p[edge+1],turn=Math.atan2(bz-az,bx-ax);
  const nx=-Math.sin(turn),nz=Math.cos(turn),q=yard(art,(ax+bx)/2-nx*inset,(az+bz)/2-nz*inset,turn);
  const outline:Ring=part.p.map(([x,z],i)=>[edge,edge+1].includes(i%(part.p.length-1))?[x-inset*nx,z-inset*nz]:[x,z]);
  const f=frame(outline),base=art.floor(f.x,f.z),top=base+part.height;
  const bottom=Math.min(base,...outline.map(p=>art.floor(...p)))-.07;
  art.prism(outline,bottom,top-bottom,clad,'#bcbbaa');
  const faces=walls(art,outline),front=faces[edge],w=front.length;
  const hospital=key==='supraja'||key==='nakshatra',large=key==='moula'||key==='nissan';
  const floors=hospital?key==='supraja'?4:5:large?2:Math.round(part.height/.47);
  for(const [side,face] of faces.entries()){
    if(face===front)continue;
    face.ledge(0,1,top-.094,top-.028,.039,color);
    const count=Math.ceil(face.length/(large?.74:.43)),step=part.height/floors;
    for(let j=0;j<count;j++){
      if(large||depth>5){
        face.ledge((j+.04)/count,(j+.1)/count,base,top-.095,.033,steel);
        face.panel((j+.17)/count,(j+.94)/count,top-.399,top-.223,glass,'glass');
      }else for(let n=0;n<floors;n++){
        const y=base+step*n,lamp=(j+side+n*3)%9===1;
        face.panel((j+.11)/count,(j+.86)/count,y+.116,y+.116+step*.45,lamp?lit:glass,lamp?'lamp':'glass');
      }
    }
  }
  roofEdge(art,outline,top+.044,clad,.041);
  const shift=key==='kothapetTrends'?.36:key==='nissan'?-.23:0;
  q.box(shift,-depth*.665,w*.318,Math.min(.59,depth*.248),.141,top,clad);
  for(let i=0;i<(large?5:2);i++){
    const x=shift+.237*(i-.5)-(large?.37:0);
    q.box(x,-depth*.303,.209,.191,.078,top,steel);
    art.cylinder(...q.at(x,-depth*.303),.072,.015,top+.078,'#435256',10);
  }
  if(large||depth>5)for(const s of [-1,1])for(let i=0;i<5;i++){
    q.box(s*w*.329+shift,-depth*(.294+i*.114),w*.18,.192,.036,top,'#384e60');
  }
  yield;
  const dir=front.textDirection,at=(t:number)=>.5+dir*t;
  const cap=base+.514;
  if(key==='kothapetSilks'){
    southIndiaStore(front,base,top);
    front.ledge(.183,.817,base+.723,base+.895,.131,'#522526');
    facadeMark(front,'SOUTH INDIA JEWELLERS',.5,base+.81,1.73,.113,.142,'#fada9c');
  }else if(key==='nissan'){
    // A separate service shutter sits to the left of the glazed showroom.
    const near=dir>0?.02:.747;
    front.ledge(near,near+.232,base+.043,top-.058,.052,'#626b70');
    for(let i=0;i<12;i++)front.ledge(near+.016,near+.215,base+.07+i*.059,base+.122+i*.059,.071,steel);
    facadeMark(front,'SERVICE',near+.116,base+.963,.647,.128,.064,white);
    const a=dir>0?.269:.018;
    shopfront(front,a,a+.712,base+.065,.717,12,steel);
    front.ledge(a,a+.712,base+.782,top,.092,color);
    front.ledge(a,a+.712,base+.779,base+.81,.157,'#be202f');
    facadeMark(front,name,at(-.102),top-.24,.461,.383,.117,white);
    facadeMark(front,'Lakshmi Nissan',at(.192),top-.24,1.91,.232,.117,white);
  }else if(hospital){
    const crown=key==='nakshatra'?.468:.552;
    shopfront(front,.024,.976,base+.071,.419,8,color);
    front.ledge(.024,.976,cap,top-crown,.047,steel);
    for(let j=0;j<10;j++){
      const a=.039+j*.093;
      for(let l=0;l<3;l++){
        const dy=(top-crown-cap)/3;
        front.panel(a,a+.089,cap+l*dy+.009,cap+(l+1)*dy,((j+l)%9===3)?'#528796':'#275b7b','glass',.054);
      }
    }
    for(const t of [.016,.194,.786,.962])front.ledge(t,t+.022,base+.022,top-crown,.086,white);
    front.ledge(.006,.994,top-crown,top,.113,'#fffefd');
    if(key==='nakshatra'){
      facadeMark(front,'NAKSHATRA',.5,top-.177,1.706,.211,.136,'#1d517b');
      facadeMark(front,'HOSPITALS',.5,top-.367,1.03,.125,.136,'#ae4b23');
      front.ledge(.159,.841,top,top+.157,.065,color);
      facadeMark(front,'C. H. REDDY COMPLEX',.5,top+.082,1.328,.103,.085,white);
    }else facadeMark(front,name,.5,top-crown*.5,w*.88,crown*.906,.131,'#8e1c33');
    front.ledge(.108,.892,cap-.034,cap+.143,.252,key==='supraja'?'#125656':'#b3312c');
    facadeMark(front,key==='supraja'?'24/7 PHARMACY':'EMERGENCY 24x7',.5,cap+.061,w*.577,.119,.266,white);
    for(const u of [-1,1])q.box(u*w*.36,.223,.04,.043,.423,base+.067,steel);
  }else{
    const band=key==='klm'?.657:key==='moula'?.642:.426;
    const dark=key!=='moula';
    shopfront(front,.018,.982,base+.067,.438,w>2?12:8,color);
    const levels=Math.max(1,floors-2);
    for(let j=0;j<levels;j++){
      const gap=(top-band-cap)/levels;
      shopfront(front,.022,.978,cap+gap*j,gap,w>2?12:8,steel);
    }
    front.ledge(.014,.986,cap-.017,cap+.031,.184,color);
    front.ledge(.002,.998,top-band,top,.093,dark?color:white);
    if(key==='kothapetKfc'){
      facadeMark(front,name,at(-.25),top-.21,.34,.34,.11,white);
      facadeMark(front,'KFC',at(.121),top-.216,.483,.202,.112,white,true,null);
      for(let i=0;i<3;i++)front.ledge(.9+.032*i,.916+.032*i,top-band,top,.107,white);
    }else if(key==='klm'){
      facadeMark(front,name,at(-.209),top-.33,1.206,.574,.12,white);
      facadeMark(front,'KEEP LOVING MORE',at(.221),top-.322,1.253,.129,.121,'#ffcf4d');
      for(let j=0;j<9;j++){
        const x=dir*(-1.169+j*.104);
        q.box(x,.234,.114,.27,.039,base+.064+j*.054,steel);
        q.box(x,.364,.112,.027,.019,base+.242+j*.054,white);
        if(j%2===0)q.box(x,.364,.019,.022,.179,base+.088+j*.054,steel);
      }
    }else if(key==='moula'){
      for(const t of [.023,.833])front.ledge(t,t+.144,top-band,top,.099,color);
      facadeMark(front,name,.5,top-.319,3.13,.541,.106,color);
      for(const t of [.057,.936])front.ledge(t,t+.012,base+.01,top-band,.097,color);
      front.ledge(.028,.972,top-.046,top,.118,color);
    }else{
      facadeMark(front,name,.5,top-band*.5,w*.79,band*.779,.111,white);
      if(key==='kothapetTrends')for(let j=0;j<10;j++){
        const t=.026+j*.022;
        front.ledge(t,t+.012,cap+.035,top-band,.077,'#a7815e');
      }
    }
  }
  yield;
  // For tight parcels keep the public footpath open and constrain planting to
  // pots. A continuous return stops at the service lane on each side.
  const low=base+.061;
  art.grade(q.rectangle(0,apron*.5,w,apron),.051,key==='nissan'?'#b9b6ad':'#d1c4af');
  if(key!=='moula')for(let i=0;i<3;i++)
    q.box(0,.116-i*.031,Math.min(w*.5,.79),.204-i*.059,.019,low+i*.019,white);
  for(const s of [-1,1]){
    const edgeX=s*(w*.5-.027),x=s*(w*.5-.145),v=apron-.117;
    q.box(edgeX,apron*.5,.042,apron,.126,q.grade(edgeX,v)+.034,clad);
    art.cylinder(...q.at(x,v),.098,.091,q.grade(x,v)+.051,'#895c48',10);
    art.tree(...q.at(x,v),apron>.85?.478:.328,'#487449');
    if(large)for(let j=0;j<4;j++){
      const u=s*(w*.5-.52-.289*j);
      art.path([q.at(u-.13,.24),q.at(u-.13,apron-.137)],.014,.069,white);
      if(j===1&&s===1)continue;
      art.parkVehicle('car',...q.at(u,.536),turn+Math.PI*.5,.393,.073,['#e5e4df','#a03d36','#849bad','#dfddd3'][j]);
    }
  }
  art.glow(...q.at(0,.197),cap-.059,1.41,3.1);
  if(key==='moula'){
    const lane=w*.211;
    art.grade(q.rectangle(0,.558,lane,.912),.063,'#80898b');
    for(const side of [-1,1])q.box(side*lane*.5,.557,.034,.901,.108,base+.04,steel);
    for(let i=0;i<8;i++)q.box(-.449+i*.064,.449,.034,.693,.019,base+.061,white);
    for(const x of [-2.1,2.1])poleLight(art,...q.at(x,.89),.612);
  }else if(key==='nakshatra'||key==='hastinapuram'){
    art.path([q.at(0,.226),q.at(0,apron)],.533,.07,'#bdaf99');
    for(const s of [-1,1]){
      const x=s*w*.273;
      for(let j=0;j<3;j++)art.path([q.at(x+(j-1)*.257,.522),q.at(x+(j-1)*.257,1.147)],.014,.071,white);
      art.parkVehicle('car',...q.at(x+.126,.798),turn+Math.PI*.5,.426,.081,s>0?'#f2ebd9':'#8294ac');
      for(let j=0;j<2;j++)art.parkVehicle('scooter',...q.at(x-.115,.697+j*.224),turn+.61,.159,.083,'#345f67');
      poleLight(art,...q.at(s*(w*.5-.081),.328),.534);
    }
  }else if(key==='kothapetKfc'||key==='supraja'||key==='kothapetSilks'||key==='klm'){
    const start=key==='klm'?.65:-w*.348;
    for(let j=0;j<(w>1.9?4:2);j++)art.parkVehicle('scooter',...q.at(start+j*.104,apron*.577),turn+1.133,.163,.073,j%2?'#565765':'#ac4f34');
  }
}
