import {fuelPlots,rameshwarCanopy,type FuelPlot,type FuelKey} from './fuel-places';
import {yard} from './heritage-district-kit';
import {facadeMark,walls} from './hitec-facade';
import type {Ring,SiteArt} from './site-model-kit';

const liveries={
  bp:{mark:'BHARAT PETROLEUM EMBLEM',name:'Bharat Petroleum',base:'#145389',stripe:'#ffcd25',panel:'#fff8d5'},
  ioc:{mark:'INDIAN OIL',name:'IndianOil',base:'#23396c',stripe:'#f5812b',panel:'#fffaf0'},
  hp:{mark:'HP',name:'HP',base:'#1b5692',stripe:'#ed363d',panel:'#f7f8f8'},
  shell:{mark:'SHELL',name:'Shell',base:'#d53529',stripe:'#ffcf21',panel:'#fff9e8'},
};

// The forecourt tapers to the kerb. The lane to the west and the building
// immediately south are separate parcels. Keep both clear of the pumps.
function rameshwarApron(art:SiteArt,q:ReturnType<typeof yard>,w:number,d:number){
  const perimeter:Ring=[q.at(-w/2,d/2),q.at(-w/2,-d/2),q.at(w/2,-d/2),
    [-272.39,-251.96],[-270.05,-251.49]];
  art.grade([...perimeter,[-270.14,-247.91]],.062,'#b2b0a7');
  for(let i=1;i<perimeter.length;i++){
    const a=perimeter[i-1],b=perimeter[i],low=Math.min(art.floor(...a),art.floor(...b));
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]),turn=Math.atan2(a[1]-b[1],b[0]-a[0]);
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,top=art.floor(x,z)+.206;
    art.box(x,z,length,.036,top-low,low,'#c7c3b3',turn);
    art.box(x,z,length,.042,.02,top,'#73787c',turn);
    art.box(...b,.055,.055,.21,art.floor(...b)+.042,'#e3ded0');
  }
  // Separate the two movements at the street without blocking either throat.
  const separator=yard(art,-270.344,-249.052,.04);
  separator.box(0,0,.195,.448,.051,separator.grade(0,0)+.062,'#f0dba9');
  for(const v of [-.14,0,.14]){
    const p=separator.at(0,v);
    art.ellipsoid(...p,art.floor(...p)+.135,.078,.076,.09,'#496c40');
  }
  // Two-wheelers stand along the back edge of the northern service bay.
  for(let i=0;i<4;i++){
    const u=1.657,v=-.64+i*.169;
    q.box(u,v,.306,.009,.004,q.grade(u,v)+.063,'#eee5d1');
    if(i<3)art.parkVehicle('scooter',...q.at(u,v+.083),q.turn,.189,.066);
  }
  art.parkVehicle('car',...q.at(-.014,.172),q.turn+Math.PI/2,.386,.066,'#e0e2df');
  art.parkVehicle('scooter',...q.at(-.849,.392),q.turn+Math.PI/2,.19,.066);
  for(const [x,z,h] of [[-272.16,-251.62,.61],[-271.81,-251.54,.52],[-270.33,-251.29,.57]])
    art.tree(x,z,h,'#416440');
}

function* forecourt(art:SiteArt,[id,brand,x,z,turn,w,d]:FuelPlot){
  const q=yard(art,x,z,turn),{name,mark,base,stripe,panel}=liveries[brand];
  const kiosk=d>1.95,wings=w>2.8?3:w>1.28?2:1;
  const cw=w*.83,cd=d*(kiosk?.57:.73),v=kiosk?d*.083:0;
  const roof=q.rectangle(0,v,cw,cd);
  const top=Math.max(...roof.map(p=>art.floor(...p)))+.535;
  if(id===rameshwarCanopy)rameshwarApron(art,q,w,d);
  else art.grade(q.rectangle(0,0,w,d),.062,'#b2b0a7');
  art.prism(roof,top,.103,base,'#e6e6da');
  for(const [i,face] of walls(art,roof).entries()){
    face.ledge(0,1,top+.079,top+.104,.009,stripe);
    face.ledge(0,1,top-.011,top+.003,.01,panel);
    if(i%2===0){
      facadeMark(face,name,.5,top+.042,Math.min(cw*.64,name.length*.068),.063,.009,'#fff7ed',true,null);
      for(const t of [.10,.90])facadeMark(face,name,t,top+.043,.082,.077,.012,panel,true,mark);
    }
  }
  for(let i=0;i<wings;i++){
    const u=((i+.5)/wings-.5)*cw,ground=q.grade(u,v)+.063;
    q.box(u,v,.187,cd*.91,.038,ground,'#cfc8b6');
    q.box(u,v,.083,.083,top-ground,ground,panel);
    q.box(u,v,.087,.087,.047,ground+.205,stripe);
    for(const s of [-1,1]){
      const at=v+s*cd*.254,y=ground+.037;
      q.box(u,at,.107,.098,.134,y,base);
      q.box(u,at,.111,.102,.068,y+.118,panel);
      q.box(u,at,.113,.069,.03,y+.14,'#243738','glass');
      q.box(u,at,.113,.083,.013,y+.119,stripe);
      for(const side of [-1,1]){
        const a=q.point(u+side*.054,at,y+.134),b=q.point(u+side*.082,at+s*.037,y+.033);
        art.beam(a,b,.007,'#303638');
        art.beam(b,q.point(u+side*.055,at+s*.042,y+.099),.007,'#303638');
      }
      q.box(u,v+s*cd*.398,.116,.036,.087,ground+.035,stripe);
      q.box(u,at,.247,.054,.014,top-.015,'#fff4dc','lamp');
    }
    art.glow(...q.at(u,v),top-.035,1.5,2.65);
    yield;
  }
  if(kiosk){
    const y=q.grade(0,-d*.386)+.058;
    q.box(0,-d*.386,w*.61,.378,.301,y,'#ddd7bf');
    q.box(0,-d*.386,w*.63,.421,.056,y+.301,base);
    q.box(0,-d*.386,w*.63,.425,.015,y+.342,stripe);
    for(let i=-2;i<=2;i++)q.box(i*w*.113,-d*.386+.191,w*.10,.012,i?.143:.232,
      y+(i?.084:.003),i?'#4b6974':'#ecd4a3',i?'glass':'lamp');
  }
  const sx=w*.5-.119,sz=d*.5-.071,y=q.grade(sx,sz)+.06;
  // On tight plots the canopy can mask the inward-facing emblem.
  // Raise the sign head while leaving the price strips at street level.
  const clearance=sz-.045-(v+cd*.5);
  const head=clearance<.27&&sx-.097<cw*.5?Math.max(y+.405,top+.135):y+.405;
  q.box(sx,sz,.19,.086,head-y+.245,y,base);
  q.box(sx,sz,.201,.09,.023,head+.245,stripe);
  q.box(sx,sz,.194,.089,.238,head,panel);
  for(const face of walls(art,q.rectangle(sx,sz,.194,.089)).filter(f=>f.length>.15)){
    facadeMark(face,name,.5,head+.119,.174,.215,.006,base,true,mark);
    for(let i=0;i<3;i++)face.panel(.12,.88,y+.19+i*.065,y+.22+i*.065,i===2?stripe:panel,'lamp',.006);
  }
}

export const fuelBuilders=Object.fromEntries(fuelPlots.map(plot=>
  ['fuel:'+plot[0],(art:SiteArt)=>forecourt(art,plot)])) as Record<FuelKey,(art:SiteArt)=>Generator>;

