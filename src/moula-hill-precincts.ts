import {yard,archedWing} from './heritage-district-kit';
import {graniteShelf,distanceToRoute} from './hill-granite-model';
import {seededRandom} from './geo.mjs';
import type {SiteArt,Ring,Point3} from './site-model-kit';
import type {SiteSurvey} from './heritage-site-models';

const ivory='#efe6cf',stone='#b4a38b',jade='#427366',brass='#ca9d42';
function terrace(art:SiteArt,outline:Ring){
  const heights=outline.map(p=>art.floor(...p));
  const low=Math.min(...heights)-.1,top=Math.max(...heights)+.084;
  art.prism(outline,low,top-low,'#948574',stone);
  return top;
}

// Join the ends of each panel on the slope, including at bends.
function wall(art:SiteArt,path:Ring,height=.28){
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[a,b]=path[i],n=Math.ceil(Math.hypot(a-x,b-z)/.46);
    let prev:Point3=[x,art.floor(x,z)+height,z];
    for(let j=1;j<=n;j++){
      const u=x+(a-x)*j/n,v=z+(b-z)*j/n;
      const next:Point3=[u,art.floor(u,v)+height,v];
      art.beam(prev,next,.078,ivory);
      const low=Math.min(prev[1],next[1])-height-.05;
      art.surface([prev,next,[u,low,v],[prev[0],low,prev[2]]],stone);
      if(j===n)art.box(u,v,.097,.097,height+.12,next[1]-height,ivory);
      prev=next;
    }
  }
}

function grove(art:SiteArt,locations:Ring,scale=1){
  for(const [i,[x,z]] of locations.entries()){
    art.tree(x,z,(.88+(i*7%9)*.087)*scale,['#36593e','#62783e','#405e32','#51764e','#2e5340'][i%5]);
  }
}
function light(art:SiteArt,x:number,z:number){
  const y=art.floor(x,z);
  art.cylinder(x,z,.016,.68,y,'#48564e',6);
  art.lamp(x,z,y+.68);
}

function hall(art:SiteArt,x:number,z:number,w:number,d:number,turn:number,h:number,cap=false){
  const q=yard(art,x,z,turn),base=q.rectangle(0,0,w,d);
  const y=terrace(art,base);
  archedWing(art,q.rectangle(0,0,w-.07,d-.07),y,h,ivory,'#c9b78f',1);
  q.box(0,0,w,d,.032,y+h,ivory);
  for(const side of [-1,1]){
    q.box(0,side*(d/2-.026),w,.053,.073,y+h+.026,ivory);
    q.box(side*(w/2-.026),0,.053,d-.103,.073,y+h+.026,ivory);
  }
  if(cap){
    const r=Math.min(w,d)*.294;
    art.cylinder(x,z,r,.089,y+h+.031,ivory,16);
    art.dome(x,z,r,r*.94,y+h+.12,jade);
    art.cylinder(x,z,.016,.13,y+h+.1+r*.94,brass,7);
  }
  return base;
}

function* ridgeSteps(art:SiteArt,route:Ring,landing:number){
  const half=.168;
  for(let i=1;i<route.length;i++){
    const [ax,az]=route[i-1],[bx,bz]=route[i];
    const q=yard(art,ax,az,Math.atan2(bz-az,bx-ax)),len=Math.hypot(bz-az,bx-ax);
    const count=Math.ceil(len/.128);
    const level=(u:number)=>Math.max(q.grade(u,-half),q.grade(u,half))+.053;
    const end=i===route.length-1?landing:level(len);
    for(let j=0;j<count;j++){
      const u=len*(j+.5)/count,bottom=Math.min(q.grade(u,-half),q.grade(u,half))-.053;
      const top=Math.max(level(u),level(0)+(end-level(0))*(j+1)/count);
      q.box(u,0,len/count+.015,.376,top-bottom,bottom,j%5?stone:ivory);
    }
    for(const side of [-half,half]){
      const n=Math.ceil(len/.5);
      let prev=q.point(0,side,level(0)+.205);
      for(let j=0;j<=n;j++){
        const u=j*len/n,y=j===n?end:level(u),next=q.point(u,side,y+.205);
        q.box(u,side,.024,.024,.258,y-.05,jade);
        if(j)art.beam(prev,next,.021,jade);
        prev=next;
      }
    }
    yield;
  }
}

export function* qadam(art:SiteArt,geo:SiteSurvey){
  const [summit,outpost]=geo.shapes!,path=geo.stairs![0];
  const site=yard(art,957.31,-648.25,-2.56),y=terrace(art,summit);
  const [x,z]=site.at(0,-.07);
  art.cylinder(x,z,.521,.072,y,ivory,12);
  art.cylinder(x,z,.433,.532,y+.072,'#f7f1dd',12);
  for(let i=0;i<12;i++){
    const a=(i+.5)*Math.PI/6;
    const bay=yard(art,x,z,a);
    art.arch(...bay.at(0,.424),y+.08,.185,.398,bay.angle,'#b9a37d');
    art.arch(...bay.at(0,.431),y+.091,.146,.344,bay.angle,i===7?jade:'#ded5be');
    bay.box(.11,.417,.027,.035,.51,y+.08,ivory);
  }
  art.cylinder(x,z,.481,.048,y+.572,ivory,24);
  art.cylinder(x,z,.444,.079,y+.62,'#bad1bb',24);
  art.dome(x,z,.433,.39,y+.69,'#f3f0df');
  art.cylinder(x,z,.026,.155,y+1.07,brass,8,.012);
  art.ellipsoid(x,z,y+1.159,.045,.042,.045,brass);
  // The stair reaches the northeast corner, not the middle of a side.
  const rim:Ring=[[957.19,-648.96],...summit.slice(1),[957.69,-648.69]];
  for(let i=1;i<rim.length;i++){
    const [a,b]=rim[i-1],[c,d]=rim[i];
    art.box((a+c)/2,(b+d)/2,Math.hypot(c-a,d-b),.047,.146,y,ivory,-Math.atan2(d-b,c-a));
  }
  for(const [a,b] of rim)art.box(a,b,.081,.081,.202,y,stone);
  art.glowAt(site.point(0,.51,y+.4),1.6,2.7);
  art.path(path,.388,.047,stone);
  yield* ridgeSteps(art,path,y);
  hall(art,957,-649.43,.73,.38,-.13,.295);
  hall(art,959.22,-648.49,.55,.373,-.09,.318);
  art.path([[958.77,-649.93],[959.12,-649.16],[959.21,-648.68]],.172,.078,stone);
  wall(art,[[956.69,-649.91],[956.18,-649.58],[956.06,-648.62],[956.48,-647.83],[956.82,-647.61]],.195);
  for(const p of [[966.18,-655.58],[962.51,-653.7],[959.6,-650.17]] as Ring)light(art,...p);
  grove(art,[[955.7,-649.38],[956.13,-650.04],[956.83,-650.44],[958.01,-650.47],[959.72,-649.8],
    [963.58,-655.54],[965.01,-656.13],[966.99,-655.65],[967.13,-654.64],[961.38,-651],[955.66,-648.08]]);
  yield;
  // The second enclosure sits on the high ledge southeast of the shrine.
  const q=yard(art,970.01,-633.28,.057),h=terrace(art,outpost);
  for(const s of [-1,1]){
    q.box(s*1.01,0,.073,1.57,.3,h,stone);
    q.box(0,s*.739,2.02,.069,.26,h,ivory);
  }
  q.box(-.52,-.12,.841,1,.44,h,'#887567');
  q.box(-.52,-.12,.899,1.07,.057,h+.44,'#c1afa3');
  wall(art,[[968.01,-631.46],[968.49,-631.43],[968.49,-631.78]],.3);
  const random=seededRandom(853);
  for(const [a,b,c,d] of [[943,-633,954,-645],[952,-632,958,-642],[958,-642,969,-639],
    [957,-629,965,-628],[965,-628,973,-630],[973,-630,974,-636],[948,-655,955,-656],[973,-648,975,-646]]){
    // Irregular islands of scrub follow the crevices, leaving open rock between them.
    for(let i=0;i<6;i++){
      const t=(i+random())/6,u=a+t*(c-a)+random()-.5,v=b+t*(d-b)+random()-.5;
      for(let j=0;j<6;j++){
        const x=u+Math.cos(j*2.4)*j*.26,z=v+Math.sin(j*2.4)*j*.23;
        if(distanceToRoute([x,z],path)<.86||Math.hypot(x-970,z+633.28)<1.78||z< -657)continue;
        if(j<3)art.tree(x,z,.62+random()*.79,i%2?'#506b3d':'#335431');
        else art.rock(x,z,.32+random()*.16,.37,art.floor(x,z)-.09,j===3?'#84865b':'#597046',i);
      }
    }
    yield;
  }
  for(const [i,[u,v,a]] of [[951,-651,-.78],[950,-645,-.88],[945,-638,-1.1],[947,-641,-1.02],
    [955,-652,-.93],[956,-645,-.71],[960,-646,-.89],[964,-648,-1.17],[968,-649,-1.22],[971,-645,-1.27],
    [965,-642,.36],[975,-640,.18],[979,-638,1.28],[977,-633,.78],[963,-636,.18],[959,-636,-.57]].entries()){
    if(distanceToRoute([u,v],path)<2)continue;
    const length=.82+random()*1.28,depth=.3+random()*.6;
    graniteShelf(art,[u,v,length,depth,.4+random()*.32,a],i);
    const ledge=yard(art,u,v,a);
    for(let j=0;j<5;j++){
      const [x,z]=ledge.at(length*(random()*2-1),depth*(.92+.46*random()));
      art.rock(x,z,.12+random()*.24,.16+random()*.22,art.floor(x,z)-.235,'#968575',j);
    }
    if(i%3===0)art.path([ledge.at(-length*1.42,-.3),ledge.at(-.6,-depth),ledge.at(.3,-depth-.1),ledge.at(length*1.34,-depth*.49)],.046,-.289,'#8b7767');
    if(i%5===0)yield;
  }
}

// The two compounds flank the stair. The eastern branch already has a
// mapped path as far as the landing at the foot of the Abbas shrine.
export function* moulaCourts(art:SiteArt){
  const upper:Ring=[[969.49,-706.3],[969.18,-709.56],[969.39,-712.24],[972.68,-712.36],
    [975.75,-712.13],[976.38,-710.03],[977.04,-708.93],[976.99,-706.18],[976.41,-705.8]];
  wall(art,upper,.34);
  wall(art,[[969.49,-706.3],[970.38,-706.16]]);
  wall(art,[[970.86,-706.16],[971.84,-706.16]]);
  wall(art,[[976.41,-705.8],[976.32,-706.18]]);
  art.path([[972.19,-706.32],[971.47,-706.37],[971.56,-709.6],[971.64,-711.38],[974.38,-711.49]],.257,.119,'#cdbc9e');
  art.path([[970.61,-705.55],[970.61,-706.34]],.216,.115,stone);
  hall(art,972.19,-711.59,.62,.46,.024,.323,true);
  grove(art,[[969.88,-711.61],[970.61,-711.73],[971.44,-711.75],[972.94,-711.84],[973.93,-711.87],
    [975.01,-711.41],[975.63,-711.21],[975.99,-709.37],[970.08,-709.38],[970.84,-709.01],
    [969.72,-708.58],[970.06,-707.52],[970.68,-706.95],[971.22,-707.84],[976.8,-705.77],[977.27,-705.22]]);
  light(art,970.92,-706.76);
  yield;
  const east:Ring=[[979.94,-700.76],[979.38,-702.13],[979.49,-703.67],[980.96,-703.87],
    [981.82,-703.36],[982.05,-702.17],[981.51,-701.06],[980.63,-700.68]];
  art.grade(east,.066,'#a29776');
  wall(art,east);
  art.path([[977.94,-697.35],[980.32,-700.46]],.418,.157,'#c3b79e');
  const threshold=yard(art,980.29,-700.71,.09);
  for(const side of [-1,1]){
    const base=threshold.grade(side*.341,0);
    threshold.box(side*.341,0,.119,.151,.68,base,ivory);
    threshold.box(side*.341,0,.156,.188,.052,base+.62,stone);
    art.dome(...threshold.at(side*.341,0),.075,.112,base+.672,jade);
  }
  hall(art,980.88,-702.25,1.1,.66,.117,.57,true);
  hall(art,980.25,-703.09,.82,.364,-.15,.316);
  art.path([[980.32,-700.46],[980.26,-700.92],[980.53,-701.48],[980.85,-701.96]],.295,.168,ivory);
  const flag=yard(art,979.98,-701.55,.12),fy=flag.grade(0,0);
  flag.box(0,0,.23,.23,.174,fy,stone);
  art.cylinder(...flag.at(0,0),.016,.97,fy+.17,brass,7);
  art.surface([flag.point(0,0,fy+1.13),flag.point(.382,.041,fy+1.095),flag.point(0,0,fy+.94)],jade);
  light(art,980.93,-701.37);
  grove(art,[[979.6,-702.15],[979.93,-702.56],[979.48,-703.35],[980.26,-703.68],[981.27,-703.22],
    [981.8,-702.76],[981.69,-701.93],[981.41,-701.36],[979.61,-701.54],[981.94,-704.53],
    [982.63,-705.79],[983.27,-705.1],[982.64,-704.17],[983.1,-703.32],[983.81,-704.55],
    [982.26,-706.35],[981.83,-705.47],[982.49,-707.21],[982.94,-707.55],[983.1,-706.68]]);
  yield;

  // Small isolated shelter and the angular parapet west of the lower path.
  hall(art,974.22,-694.48,.68,.71,-.18,.39);
  wall(art,[[974.39,-694.98],[975.42,-695.36],[977.27,-695.87],[978.92,-694.28],[979.08,-693.72]],.191);
  art.path([[974.24,-694.14],[974.66,-693.82],[975.62,-692.15],[976.76,-690.07],[977.06,-689.46]],.166,.065,'#bcab8d');

  // West side of the arrival court, looking uphill from the gateway.
  const west:Ring=[[976.23,-689.28],[977.1,-690.61],[978.74,-690.23],[979.39,-689.43],
    [980.25,-688.56],[981.85,-686.93],[981.79,-684.42],[978.44,-684.24],[977.18,-685.78]];
  art.grade(west,.063,'#9d946e');
  wall(art,[...west.slice(6),west[0],...west.slice(1,3)],.245);
  wall(art,[[981.81,-685.47],[981.79,-684.42]],.22);
  hall(art,977.7,-689.22,1.05,1.2,-.093,.48);
  const mosque=yard(art,979,-687.44,-.12);
  const roof=terrace(art,mosque.rectangle(0,0,1.42,1.06))+.56;
  archedWing(art,mosque.rectangle(0,0,1.36,.994),roof-.56,.56,ivory,stone,1);
  for(const s of [-1,1]){
    mosque.box(0,s*.46,1.34,.064,.107,roof,ivory);
    mosque.box(s*.638,0,.064,.89,.107,roof,ivory);
    const p=mosque.at(s*.596,.427);
    art.cylinder(...p,.065,.38,roof,ivory,8);
    art.dome(...p,.076,.106,roof+.37,jade);
  }
  mosque.box(0,-.014,.919,.434,.152,roof,'#887665');
  mosque.box(0,-.014,.941,.458,.035,roof+.152,ivory);
  hall(art,979.29,-686.06,.51,1.02,-.05,.36,true);
  hall(art,980.02,-685.09,2.11,.61,-.042,.345);
  art.path([[979.47,-690.48],[978.92,-689.72],[978.64,-688.41],[979.98,-688.41],
    [980.14,-687.3],[979.96,-686.33],[980.89,-685.76],[981.89,-686.47],[982.97,-686.96]],.238,.118,'#c4b290');
  art.path([[978.64,-688.41],[977.84,-688.31],[977.72,-688.61]],.207,.119,ivory);
  art.path([[979.96,-686.33],[979.91,-686.78],[978.89,-686.75],[978.87,-686.93]],.188,.117,stone);
  light(art,978.36,-688.7);
  light(art,980.51,-687.84);
  light(art,981.6,-686.59);
  yield;
  grove(art,[[975.81,-688.27],[976.11,-689.57],[976.65,-690.17],[976.99,-691.04],[977.62,-690.5],
    [978.55,-690.85],[978.8,-691.71],[979.99,-691.47],[980.61,-692.15],[981.24,-692.55],[982.19,-692.39],
    [976.45,-688.65],[976.98,-687.83],[977.61,-687.61],[976.55,-687.02],[975.85,-687.36],[977.35,-686.57],
    [978.02,-686.45],[977.79,-685.69],[977.22,-686.12],[976.01,-686.06],[975.47,-685.69],
    [978.46,-689.53],[979.43,-688.81],[980.64,-687.1],[981.18,-686.56],[980.52,-686.54],
    [981.47,-685.54],[981.53,-684.76],[978.18,-685.18],[979.84,-691.99],[980.49,-692.8],[981.61,-693.19]],1.13);
  yield;
  // Larger rock fragments fan out along the bare edge under the trees.
  const random=seededRandom(169);
  for(let i=0;i<40;i++){
    const x=973.26+random()*2.63,z=-688.75+random()*2.57;
    if(z> -686.83+(x-973.26)*.72)continue;
    art.rock(x,z,.18+random()*.28,.24+random()*.31,art.floor(x,z)-.202,i%3?'#aa9987':'#908273',i);
  }
  yield;
  for(let i=0;i<90;i++){
    const x=975.1+random()*5.98,z=-685.2+random()*2.1;
    if((z< -684.14&&x>978.21)||z> -684.99+(x-975.1)*.74)continue;
    art.rock(x,z,.1+random()*.22,.16+random()*.16,art.floor(x,z)-.19,i%3?'#aa9987':'#908273',i);
  }
}
