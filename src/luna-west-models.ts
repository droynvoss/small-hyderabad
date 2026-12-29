import { walls, type Wall, facadeMark, roofEdge } from './hitec-facade';
import type { Ring, SiteArt, Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { LunaWestKey, LunaWestVenue } from './luna-west-places';
import { lunaWestSites } from './luna-west-places';

// Outlines from building tiles -3_-2 and -4_-2, starting at the street wall.
// Sai Nilayam's short front bay is inset to clear the Road 45 pavement.
// Reference views for the lettering, outdoor seating, gates and planting:
// https://www.swiggy.com/restaurants/1039942/dineout/photos
// https://www.zomato.com/hyderabad/daak-coffee-house-jubilee-hills/photos
// https://www.wedmegood.com/wedding-venues/Fat-Pigeon-Bar-Hop-1065184
// https://www.district.in/dining/hyderabad/the-citadel-jubilee-hills
// https://www.swiggy.com/restaurants/hyderabad/jubilee-hills/united-kitchens-of-india-454594/dineout
const survey:Record<LunaWestVenue,[Ring,string,string,string,number,number]>={
  grano:[[[-548.62,-251.73],[-547.3,-250.39],[-546.79,-250.9],[-546.35,-250.45],[-545.4,-251.38],[-547.16,-253.17]],'GRANO','#ece6db','#27282a',2,1.074],
  daak:[[[-552.2,-252.45],[-553.38,-253.2],[-554.37,-251.64],[-553.18,-250.89]],'DAAK COFFEE HOUSE','#e0cdb1','#752f23',2,.61],
  pigeon:[[[-600.81,-229.66],[-598.79,-228.02],[-597.49,-229.62],[-599.51,-231.26]],'FAT PIGEON','#9f6650','#303237',5,.37],
  citadel:[[[-589.30,-219.74],[-588.31,-218.94],[-588.02,-219.29],[-587.76,-219.09],[-587,-220.04],[-588,-220.85],[-588.8,-219.86],[-589.04,-220.05]],'THE CITADEL','#cfb997','#213b32',3,.24],
  kitchens:[[[-608.64,-236.85],[-607.54,-235.92],[-606.44,-237.22],[-607.55,-238.15]],'UNITED KITCHENS OF INDIA','#debf93','#613d2f',3,.825],
};

function plan([x,,z]:Point3):MapPoint{return [x,z];}

function garland(art:SiteArt,a:Point3,b:Point3){
  let last=a;
  for(let j=1;j<=12;j++){
    const t=j/12;
    const p:Point3=[a[0]+(b[0]-a[0])*t,a[1]-.071*Math.sin(t*Math.PI),a[2]+(b[2]-a[2])*t];
    art.beam(last,p,.006,'#282926');
    if(j%2)art.cylinder(...plan(p),.016,.028,p[1]-.029,'#ffd692',7,.011,'lamp');
    last=p;
  }
}

function pot(art:SiteArt,p:Point3,size=.067){
  const [x,y,z]=p;
  art.cylinder(x,z,size*.74,size*1.44,y,'#bd7850',9,size);
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5;
    art.cylinder(x+Math.cos(a)*size*.52,z+Math.sin(a)*size*.52,size*.59,size*(1.45+i%3*.44),y+size*1.19,
      ['#32684a','#61904a','#769946'][i%3],7,.005);
  }
}

function table(art:SiteArt,p:Point3,tint:string){
  const [x,y,z]=p;
  art.cylinder(x,z,.014,.075,y,'#342e29',7);
  art.cylinder(x,z,.075,.013,y+.075,'#bc8650',12);
  art.cylinder(x,z,.011,.024,y+.088,'#fff2b5',6,.014,'lamp');
  for(const side of [-1,1]){
    art.cylinder(x,z+.122*side,.021,.041,y,'#4a413c',6);
    art.cylinder(x,z+.122*side,.043,.018,y+.041,tint,9);
    art.cylinder(x,z+.162*side,.024,.06,y+.044,tint,8);
  }
}

function terrace(art:SiteArt,w:Wall,y:number){
  const at=w.point;
  for(const t of [.05,.95])for(const d of [-.105,-1.93]){
    art.beam(at(t,y,d),at(t,y+.39,d),.028,'#1d2327');
  }
  for(const t of [.05,.5,.95])art.beam(at(t,y+.39,-.105),at(t,y+.39,-1.93),.024,'#283135');
  for(let j=0;j<5;j++){
    const d=-.105-j*.455;
    if(j===0||j===4)art.beam(at(.05,y+.39,d),at(.95,y+.39,d),.024,'#283135');
    for(const t of [.05,.5])garland(art,at(t,y+.39,d),at(t+.45,y+.39,d));
  }
  for(const j of [0,1,2])for(const i of [0,1,2,3,4]){
    const p=at(.14+.18*i,y,-.42-j*.59);
    if(j===1&&i===2)pot(art,p,.146);
    else table(art,p,['#db753d','#9d4841','#419e91','#c79e3e'][(i+j)%4]);
  }
  for(const t of [.065,.94])pot(art,at(t,y,-.23),.078);
}

function forecourt(art:SiteArt,k:LunaWestVenue,w:Wall,y:number,reach:number){
  const at=w.point;
  const ground=(t:number,d:number)=>plan(at(t,y,d));
  art.grade([ground(.015,0),ground(.985,0),ground(.985,reach),ground(.015,reach)],.023,'#cebc9e');
  art.path([ground(.5,0),ground(.5,reach+.095)],.362,.036,'#e4d5bc');
  const depth=Math.min(.175,reach*.55);
  for(let j=0;j<3;j++)w.ledge(.345,.655,y-.09+j*.026,y-.064+j*.026,depth-j*depth/3,'#bcab94');
  if(k==='grano'){
    const roof=y+.366;
    for(const t of [.24,.84,.94])pot(art,at(t,y-.047,.841),.081);
    // An open steel stair on the street side, clear of the café entrance.
    for(let j=0;j<16;j++){
      const low=y+j*.035,d=.986-j*.042;
      const step=[ground(.024,d),ground(.17,d),ground(.17,d-.044),ground(.024,d-.044)];
      art.prism(step,low,.022,'#28292a');
      if(j%3===0)art.beam(at(.17,low,d),at(.17,low+.115,d),.012,'#2b2825');
    }
    for(const t of [.025,.17])art.beam(at(t,y,.986),at(t,y+.55,.313),.019,'#242523');
    art.beam(at(.17,y+.115,.986),at(.17,y+.664,.313),.014,'#242523');
    w.ledge(.02,.18,y+.539,y+.562,.321,'#262727');
    for(const t of [.193,.91]){
      art.beam(at(t,y,.535),at(t,roof,.535),.019,'#28292a');
      table(art,at(t===.193?.267:.8,y-.03,.27),'#db6c2d');
    }
    for(let i=0;i<=6;i++){
      const t=.195+i*.12;
      art.beam(at(t,roof,.015),at(t,roof,.545),.014,'#303236');
    }
    art.beam(at(.195,roof,.54),at(.915,roof,.54),.021,'#303236');
    art.surface([at(.195,roof,.015),at(.915,roof,.015),at(.915,roof,.54),at(.195,roof,.54)],'#9ebabf','roof-glazing');
    garland(art,at(.195,roof,.525),at(.915,roof,.525));
  }
  if(k==='kitchens'){
    const d=.555;
    for(const t of [.15,.85]){
      art.beam(at(t,y-.11,d),at(t,y+.49,d),.066,'#553a2b');
      art.beam(at(t,y+.455,d),at(t,y+.455,0),.044,'#6c4c36');
    }
    const gate=[ground(.08,d+.05),ground(.92,d+.05),ground(.92,d-.055),ground(.08,d-.055)];
    art.prism(gate,y+.415,.176,'#4b2b20');
    const street=walls(art,gate).find(f=>f.nx*w.nx+f.nz*w.nz>.98)!;
    facadeMark(street,survey[k][1],.5,y+.504,street.length*.94,.146,.016,'#fff1c8');
    for(const t of [.07,.93])art.tree(...ground(t,.322),.63,'#64874b');
  }
  if(k==='citadel'){

    for(const t of [.156,.84]){
      const d=.081;
      w.ledge(t-.094,t+.094,y+.42,y+.48,d,'#8e6241');
      for(const u of [-.064,0,.064])pot(art,at(t+u,y+.48,.048),.034);
    }
  }
  if(k==='daak'){
    for(const t of [.08,.92])art.beam(at(t,y-.044,.24),at(t,y+.594,.24),.014,'#37281e');
    for(const h of [.408,.59])garland(art,at(.08,y+h,.24),at(.92,y+h,.24));
  }
  if(k!=='citadel')for(const t of [k==='grano'?.203:.085,.915])pot(art,at(t,y-.049,reach*(k==='grano'?.095:.63)),k==='grano'?.055:.075);
  art.glow(...ground(.5,.126),y+.31,1.4,1.7);
}

function* build(art:SiteArt,k:LunaWestVenue){
  const [ring,name,plaster,trim,floors,reach]=survey[k];
  const h=lunaWestSites.find(site=>site.key==='luna-west:'+k)!.footprintHeights![0];
  const grades=ring.map(p=>art.floor(...p)),base=Math.min(...grades)-.045;
  const y=Math.max(...grades)+.084,top=y+h;
  art.prism(ring,base,y-base,'#87796b');
  art.prism(ring,y,h,plaster,k==='pigeon'?'#ab7252':'#bbafa0');
  const faces=walls(art,ring),front=faces[0];
  for(const w of faces){
    const main=w===front;
    if(w.length<.37)continue;
    const count=main?(k==='pigeon'?6:3):Math.max(1,Math.round(w.length/.412));
    for(let j=0;j<floors;j++){
      const low=y+j*h/floors,high=low+h/floors;
      w.ledge(0,1,high-.043,high,main?.05:.022,main?trim:'#ede1cd');
      for(let i=0;i<count;i++){
        const l=(i+(main?.055:.14))/count,r=(i+1-(main?.055:.14))/count;
        const sill=low+(j===0&&main?0:.079);
        const lintel=high-(main&&j===floors-1&&k!=='pigeon'?.161:.069);
        w.panel(l,r,sill,lintel,trim,'metal',.015);
        w.panel(l+.013,r-.013,sill+.016,lintel-.015,main?'#4a6667':'#576c70','glass',.023);
        if(main){
          w.ledge(l,l+.015,sill,lintel,.033,trim);
          w.ledge((l+r)/2-.005,(l+r)/2+.005,sill,lintel,.031,'#cfa877');
          if((j+i)%3===1)w.panel(l+.03,r-.03,lintel-.046,lintel-.029,'#ffcd85','lamp',.028);
        }
      }
      if(main&&k==='citadel'&&j>0){
        for(const t of [.08,.29,.69,.9])w.ledge(t-.025,t+.025,low,high-.03,.068,'#926b44');
      }
    }
    yield;
  }
  const height=k==='pigeon'?.294:k==='grano'?.229:.182;
  const light=k==='daak'||k==='pigeon';
  const back=light?'#efe1bd':k==='citadel'?'#241f26':trim;
  front.ledge(.03,.97,top-height+.022,top+.022,.075,back);
  facadeMark(front,name,.5,top+.022-height*.5,front.length*.89,height*.94,.085,light?'#231d18':'#fff6d7');
  if(k==='citadel'||k==='daak'||k==='grano'){
    const t=k==='daak'?.82:.18;
    const badge=k==='citadel'?'CITADEL EMBLEM':k==='daak'?'DAAK':'GRANO BADGE';
    const width=k==='daak'?.316:.212;
    const half=width/(2*front.length)+.008;
    front.ledge(t-half,t+half,y+.087,y+.348,.051,k==='daak'?'#4b0906':'#211e20');
    facadeMark(front,badge,t,y+.218,width,.244,.059,'#fff5da');
  }
  roofEdge(art,ring,top+.047,trim,.095);
  if(k==='pigeon')terrace(art,front,top+.008);
  else{
    for(const t of [.22,.51]){
      const p=plan(front.point(t,top,k==='citadel'?-.31:-1.14));
      art.cylinder(...p,.099,.14,top,'#526066',12);
      art.cylinder(...p,.102,.021,top+.14,'#859296',12);
    }
    if(k==='citadel')for(const t of [.098,.88])pot(art,front.point(t,top,-.127),.083);
    if(k==='grano')for(const t of [.12,.34,.63,.87])pot(art,front.point(t,top,-.12),.078);
  }
  yield;
  forecourt(art,k,front,y,reach);
}

export const lunaWestBuilders=Object.fromEntries((Object.keys(survey) as LunaWestVenue[]).map(k=>
  [`luna-west:${k}`,(art:SiteArt)=>build(art,k)])) as Record<LunaWestKey,(art:SiteArt)=>Generator<void>>;
