import { Mesh } from 'three';
import { METRES_PER_MAP_UNIT } from './geo.mjs';
import { drawMgbsInterchange } from './mgbs-interchange';
import { mgbsStationId } from './mgbs-layout';
import { drawAmeerpetInterchange } from './ameerpet-interchange';
import { walls, word } from './hitec-facade';
import { METRO_TRAIN_HEIGHT } from './motion';
import { metroProfile, type MetroPlatform, type StationArm } from './metro-station-data';
import { metroTrackLift } from './metro-track-height';
import { SiteArt } from './site-model-kit';
import { yard } from './heritage-district-kit';
import { drawUppalSkywalk } from './uppal-skywalk';
import { addStationAccessStructures } from './station-access-structures';
import { raidurgArmLabels } from './raidurg-walk-layout';
import { drawRaidurgSkywalk } from './raidurg-skywalk';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { TerrainField } from './terrain';
import type { MapPoint, Station } from './transit-data';

type Frame=ReturnType<typeof yard>;
const concrete='#bec3bd',steel='#849499',shade='#a0aca8',glass='#65838a';
const shell='#91aeb9',fascia='#c2d1ce',dark='#5b686a',safety='#e2d292';
const lbNagarArmLabels=['B','A','C','D'] as const;
const links:Record<string,MapPoint[][]> = {
  'metro-panjagutta':[[[-145.9,-262.1],[-148.75,-261.22],[-149.81,-260.29]]],
  'metro-irrum-manzil':[[[-92.34,-171.78],[-97.52,-173.64],[-99.72,-172.21]]],
  'metro-hitec-city':[[[-867.0,-489.35],[-862.44,-486.15],[-859.29,-483.05]]],
  'metro-parade-grounds':[[[343.12,-425.57],[343.56,-432.22],[344.2,-437.21]]],
};

// Visible photovoltaic banks on the two shoulders of the vaulted roof.
// The interchanges have their own structures. Keep bare sheet roofs elsewhere.
const solarStations=new Set([
  'miyapur','jntu-college','kphb-colony','kukatpally','erragadda','esi-hospital','s-r-nagar',
  'panjagutta','khairatabad','lakdi-ka-pul','assembly','nampally','gandhi-bhavan','malakpet',
  'new-market','musarambagh','dilsukh-nagar','chaitanyapuri','victoria-memorial','l-b-nagar',
  'stadium','habsiguda','tarnaka','rasoolpura','prakash-nagar','madhura-nagar','madhapur',
  'hitec-city','raidurg','secunderabad-west'
].map(id=>'metro-'+id));

function cover(art:SiteArt,s:Frame,side:number,center:number,len:number,edge:number,y:number,width:number,solar:boolean) {
  const ribs=[[0,0],[.23,.19],[.48,.23],[.72,.18],[1,.035]];
  const point=(u:number,v:number,h:number)=>s.point(side*(edge+u*width),v,y+h);
  for(let i=1;i<ribs.length;i++){
    const [a,ay]=ribs[i-1],[b,by]=ribs[i];
    for(let j=0;j<7;j++){
      const v=center+len*(j/7-.5),end=v+len/7;
      art.surface([point(a,v,ay),point(b,v,by),point(b,end,by),point(a,end,ay)],solar?(j%3?'#e7e3d4':'#dadbd2'):(i+j)%6===0?'#b5c9ca':'#c8d7d6','metal');
    }
    if(solar&&(i===2||i===3)){
      // Follow each roof slope. Gaps between modules reveal the light metal ribs.
      const corner=(t:number,v:number)=>point(a+(b-a)*t,center+len*v,ay+(by-ay)*t+.021);
      for(const [offset,span,count] of [[-.477,.126,4],[-.314,.628,20],[.351,.126,4]]){
        for(let k=0;k<count;k++){
          const l=offset+span*k/count,r=l+span/count-.013/len;
          art.surface([corner(.07,l),corner(.93,l),corner(.93,r),corner(.07,r)],
            k%5===1?'#405b70':i===2?'#294659':'#345568','metal');
        }
      }
    }
    for(const v of [center-len*.5,center+len*.5])art.beam(point(a,v,ay),point(b,v,by),.037,fascia);
  }
  art.beam(point(1,center-len*.5,.035),point(1,center+len*.5,.035),.066,fascia);
  art.beam(point(0,center-len*.5,0),point(0,center+len*.5,0),.040,steel);
  for(let i=1;i<30;i++){
    const v=center+len*(i/30-.5);
    for(let j=1;j<ribs.length;j++){
      const [a,ay]=ribs[j-1],[b,by]=ribs[j];
      art.beam(point(a,v,ay+.005),point(b,v,by+.005),i%5===0?.021:.009,i%5===0?fascia:'#819da4');
    }
  }
}

function stairs(art:SiteArt,s:Frame,arm:StationArm,edge:number,floor:number,trim:string,label?:typeof lbNagarArmLabels[number]) {
  const [x,z,dir]=arm;
  const side=Math.sign(x),walkWidth=.53,riseLength=2.02;
  const landingZ=z+dir*riseLength,[gx,gz]=s.at(x,landingZ);
  const base=art.floor(gx,gz)+.041;
  if(floor-base<.26)return;
  const inner=edge*side;
  s.box((inner+x)/2,z,Math.abs(x-inner)+.32,walkWidth,.10,floor-.10,concrete);
  s.box((inner+x)/2,z-.29,Math.abs(x-inner)+.28,.061,.29,floor,steel, 'glass');
  s.box((inner+x)/2,z+.29,Math.abs(x-inner)+.28,.061,.29,floor,steel, 'glass');
  s.box((inner+x)/2,z,Math.abs(x-inner)+.4,.73,.068,floor+.55,shell,'metal');
  art.passengerWalk(s.point(x,z,floor+.01),s.point(x,landingZ,base+.013),3,'stairs');
  const stepCount=17;
  for(let i=0;i<stepCount;i++){
    const v=z+dir*riseLength*(i+.5)/stepCount;
    const at=floor+(base-floor)*(i+1)/stepCount;
    s.box(x,v,.48,riseLength/stepCount+.012,.081,at-.067,i%4===0?fascia:concrete);
    s.box(x-.04,v+dir*.047,.32,.014,.011,at+.014,i%2===0?'#b9b583':'#8a9990');
  }
  for(const u of [x-.255,x+.255]){
    art.beam(s.point(u,z,floor-.05),s.point(u,landingZ,base),.065,concrete);
    art.beam(s.point(u,z,floor+.19),s.point(u,landingZ,base+.19),.035,steel);
    art.beam(s.point(u,z,floor+.52),s.point(u,landingZ,base+.58),.041,fascia);
    for(const t of [0,.5,1]){
      const v=z+dir*riseLength*t,y=floor+(base-floor)*t;
      art.beam(s.point(u,v,y),s.point(u,v,y+.55),.027,steel);
    }
  }
  const canopy=(u:number,t:number)=>s.point(x+u,z+dir*riseLength*t,floor+.53+(base+.06-floor)*t);
  for(const [a,b] of [[-.33,-.23],[-.23,.23],[.23,.33]]){
    art.surface([canopy(a,0),canopy(b,0),canopy(b,1),canopy(a,1)],a===-.23?'#9abec6':shell,a===-.23?'roof-glazing':'metal');
  }
  for(let i=1;i<=5;i++)art.beam(canopy(-.33,i/5),canopy(.33,i/5),.015,fascia);
  s.box(x,landingZ+dir*.18,.74,.47,.051,base-.049,'#b1b4a6');
  s.box(x,landingZ,.59,.07,.12,base+.42,trim);
  art.glow(gx,gz,base+.49,2.45,4.6);
  if(!label){
    // Illuminated line-coloured entrance marker and tactile approach.
    s.box(x,landingZ,.42,.056,.112,base+.445,'#334d62');
    s.box(x,landingZ,.43,.062,.019,base+.437,trim);
    const sign=walls(art,s.rectangle(x,landingZ,.42,.058))[dir>0?2:0];
    word(sign,'METRO',.50,base+.498,.015,'#f6f2da',false,.01,'lamp');
    for(const offset of [.07,.15,.23])s.box(x,landingZ+dir*offset,.52,.018,.008,base+.005,safety);
  }
  if(label){
    const sign=walls(art,s.rectangle(x,landingZ,.60,.082))[dir>0?2:0];
    sign.panel(.005,.995,base+.394,base+.548,'#315e7b','metal',.025);
    word(sign,`ARM ${label}`,.50,base+.501,.021,'#e9eddb',false,.031,'lamp');
    for(const across of [x-.30,x+.30]){
      s.box(across,landingZ+dir*.12,.035,.08,.56,base-.028,steel);
      art.beam(s.point(across,landingZ+dir*.14,base+.57),s.point(x,landingZ+dir*.14,base+.658),.031,fascia);
    }
    for(const offset of [.075,.16,.245])
      s.box(x,landingZ+dir*offset,.57,.017,.009,base+.007,'#d2b467');
  }
  if(label?(label==='A'||label==='C'):dir>0) {
    // Glass lift tower and sill next to the street landing.
    const u=x-side*.46,v=z+dir*.29,[a,b]=s.at(u,v),low=art.floor(a,b);
    const height=Math.max(.38,floor+.51-low);
    s.box(u,v,.34,.44,height,low,glass,'glass');
    for(const ax of [-.16,.16])for(const av of [-.21,.21]){
      s.box(u+ax,v+av,.042,.042,height,low,steel);
    }
    s.box(u,v,.40,.48,.064,low+height,fascia);
    s.box(u,v+.228,.21,.026,.28,low+.023,dark);
  }
}

function* stationPlatform(art:SiteArt,station:Station,platform:MetroPlatform,trim:string,upper:boolean) {
  const [length,width,center,arms]=metroProfile(station.id,platform.line);
  const s=yard(art,...platform.p,-platform.heading);
  const ground=art.floor(...platform.p);
  const lift=metroTrackLift(platform.line,...platform.p);
  const level=ground+METRO_TRAIN_HEIGHT+lift;
  const wide=station.lines.length>1;
  const edge=Math.min(width*.50,upper?2.3:wide?1.35:1.56);
  const floor=ground+.94;
  const secunderabadEast=station.id==='metro-secunderabad-east';
  const lakdikapul=station.id==='metro-lakdi-ka-pul';
  const effectiveLength=length*.95;
  const min=center-effectiveLength*.5,max=center+effectiveLength*.5;
  s.box(0,center,edge*1.93,effectiveLength,.138,level-.245,shade);
  if(upper||!wide){
    s.box(0,center,edge*1.80,length*.76,.135,floor-.13,concrete);
    s.box(0,center,edge*1.58,length*.73,.085,floor+.40,shade);
    for(const v of [min+.90,center-length*.22,center,center+length*.22,max-.90]){
      const base=s.grade(0,v),h=floor-base;
      if(h<.12)continue;
      if(lift>0){
        for(const u of [-.66,.66])s.box(u,v,.16,.31,lift+.16,floor+.42,concrete);
        s.box(0,v,1.65,.36,.13,level-.36,shade);
      }
      s.box(0,v,.42,.50,h,base-.03,shade);
      s.box(0,v,.57,.67,.135,floor-.142,lakdikapul?'#647f9f':concrete);
      if(lakdikapul){
        for(const u of [-.33,.33])s.box(u,v,.165,.53,.076,floor-.124,'#6c87a8');
        s.box(0,v,.59,.72,.023,floor-.01,'#859bae');
      }
    }
    if(secunderabadEast){
      const entry=min+.83;
      for(const side of [-1,1]){
        s.box(side*edge*.91,center,.08,length*.78,.21,floor+.22,'#8d9997','glass');
        s.box(side*edge*.99,entry,.18,1.42,.12,floor-.095,'#bfbbb0');
        s.box(side*edge*1.08,entry,.08,1.48,.252,floor+.31,'#bdbbb0');
        const front=walls(art,s.rectangle(side*edge*1.08,entry,.087,1.46))[side===1?1:3];
        word(front,'SECUNDERABAD EAST',.5,floor+.434,.018,'#4d6363',false,.015);
        for(let b=-3;b<=3;b++)s.box(side*.84,entry+b*.161,.05,.09,.024,floor+.09,'#d9c68b');
      }
      const [x,z]=s.at(-1.16,entry+.87),base=art.floor(x,z);
      art.cylinder(x,z,.093,.65,base,'#a8a9a0',12);
      art.cylinder(x,z,.102,.05,base+.61,'#848c87',12);
    }
  }
  yield;
  for(const side of [-1,1]){
    const near=.445,across=(near+edge)*.5*side;
    s.box(across,center,edge-near,length,.111,level-.01,concrete);
    s.box(near*side,center,.041,length*.97,.015,level+.103,safety);
    s.box(edge*side,center,.064,length*.98,.083,level+.078,fascia);
    s.box(edge*side,center,.067,length*.84,.083,level+.506,trim);
    const roof=level+(upper||!wide?.77:.56);
    cover(art,s,side,center,length*.94,.34,roof,edge-.20,solarStations.has(station.id));
    yield;
    for(let bay=0;bay<16;bay++){
      const v=center+length*(bay+.5-8)/18;
      const u=side*(edge-.044);
      s.box(u,v,.063,.056,roof-level-.05,level+.104,steel);
      s.box(u,v+.21,.040,.34,.32,level+.209,bay%4===2?'#8ea3a0':glass,'glass');
      if(bay%4===0){
        s.box(across,v,.15,.43,.064,level+.15,steel);
        s.box(across,v,.12,.455,.034,level+.22,'#b4bdb6');
        s.box(u-side*.22,v,.12,.39,.030,roof-.075,'#e0c99e', 'lamp');
      }
      // Platform waiting areas, tactile paving, downlights and information kiosks.
      if(!secunderabadEast){
        const x=side*(near+.076);
        s.box(x,v,.058,length/18-.019,.011,level+.103,'#dfc391');
        if(bay%4===2){
          const post=side*(edge-.18);
          s.box(post,v,.066,.093,.372,level+.104,steel);
          s.box(post,v,.091,.235,.134,level+.37,dark);
          s.box(post-side*.048,v,.012,.185,.041,level+.431,'#f9c374','lamp');
          s.box(side*(edge-.26),v,.107,.46,.024,roof-.08,'#f0d8a7','lamp');
        }
      }
      if(secunderabadEast){
        s.box((u+side*near)*.5,v,.12,.021,.009,level+.11,'#b1a87d');
        s.box(side*(edge-.30),v,.09,.31,.025,roof-.082,'#e6d5b3','lamp');
        if(bay%5===2){
          s.box(side*(edge-.35),v,.16,.33,.04,level+.24,'#838b82','metal');
          s.box(side*(edge-.418),v,.039,.33,.125,level+.243,'#838b82','metal');
          s.box(side*(edge-.35),v,.041,.29,.138,level+.107,steel);
        }
      }
      if((upper||!wide)&&bay>1&&bay<14){
        const c=side*edge*.91;
        s.box(c,v,.048,.50,.31,floor+.073,bay%4===0?'#a3aeaa':glass,bay%4===0?'solid':'glass');
        s.box(c,v-.26,.064,.044,.37,floor+.061,steel);
      }
      if(bay%4===3)yield;
    }
    const count=Math.ceil(length/2.42);
    for(let i=0;i<count;i++){
      const [x,z]=s.at(across,center+length*((i+.5)/count-.5));
      art.glow(x,z,level+.47,2.83,3.5);
    }
    for(const v of [center-2.60,center+2.60]){
      s.box(across,v,.22,.055,.17,level+.34,trim);
      s.box(across,v+.037,.17,.018,.045,level+.4,'#c4d2bb');
    }
    for(const v of [min,max]){
      s.box(across,v,.30,.15,.43,level+.08,shade);
      s.box(across,v,.25,.18,.058,level+.49,trim);
    }
  }
  const armLabels=station.id==='metro-l-b-nagar'?lbNagarArmLabels:station.id==='metro-raidurg'?raidurgArmLabels:undefined;
  for(const [index,arm] of arms.entries()){
    if(secunderabadEast&&arm[0]>4&&arm[2]<0)continue;
    if(station.id==='metro-nampally')continue;
    stairs(art,s,arm,edge*.9,floor,trim,armLabels?.[index]);
    yield;
  }
  if(station.id==='metro-irrum-manzil'){
    // Glazed landing at the west mall link, with a sheltered turn into the concourse.
    const landing=yard(art,-97.52,-173.64,-.32);
    landing.box(0,0,1.06,1.06,.106,floor-.11,concrete);
    landing.box(0,0,1.08,1.08,.061,floor+.406,fascia);
    for(const side of [-1,1]){
      landing.box(0,side*.49,.72,.032,.225,floor+.025,glass,'glass');
      landing.box(0,side*.49,.78,.046,.042,floor+.334,trim);
    }
    art.glow(-97.52,-173.64,floor+.315,2.4,3.8);
  }
  const name=station.name.toUpperCase().replace(/\./g,'');
  const signWidth=Math.min(2.45,Math.max(.88,name.length*.104));
  for(const face of walls(art,s.rectangle(0,center,edge*2+.10,length))){
    if(face.length<length*.8)continue;
    const half=signWidth/(face.length*2);
    face.panel(.5-half,.5+half,level+.412,level+.644,'#526974','solid',.015);
    face.panel(.5-half,.5+half,level+.412,level+.435,trim,'solid',.020);
    word(face,name,.5,level+.536,Math.min(.027,(signWidth-.09)/(name.length*4)),'#f2e8d3',false,.026);
  }
  return floor;
}

function* skywalk(art:SiteArt,path:MapPoint[],y:number,width=.82) {
  for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i];
    const span=Math.hypot(u-x,v-z);
    const s=yard(art,(x+u)/2,(z+v)/2,-Math.atan2(u-x,v-z));
    s.box(0,0,width,span+.072,.105,y-.11,concrete);
    s.box(0,0,width+.105,span+.09,.085,y+.39,'#97aab1','metal');
    for(const side of [-1,1]){
      s.box(side*width/2,0,.04,span,.24,y+.06,glass,'glass');
      for(let at=-span*.5;at<span*.5;at+=.54)s.box(side*width/2,at,.051,.061,.43,y,steel);
    }
    const [a,b]=s.at(0,span*.48),base=art.floor(a,b);
    if(y-base>.40)s.box(0,span*.48,.19,.22,y-base,base,shade);
    art.glow(x,z,y+.26,2.9,4.8);
    if(i%4===0)yield;
  }
}

function* drawLinks(art:SiteArt,station:Station,level:number) {
  for(const path of links[station.id]??[])yield* skywalk(art,path,level);
  if(station.id==='metro-uppal')yield* drawUppalSkywalk(art,level);
  if(station.id==='metro-raidurg')yield* drawRaidurgSkywalk(art);
}

// Opposite shoulder at the Secunderabad end of the station.
const mettugudaCrash:MapPoint=[572.0,-343.87];
const mettugudaCrashHeading=.76;

function mettugudaBystanders(art:SiteArt) {
  const q=yard(art,...mettugudaCrash,mettugudaCrashHeading);
  for(const u of [-.25,.25]){
    const standing=u>0,v=standing?.161:.20,shirt=standing?'#557376':'#b5a36a';
    const level=q.grade(u,v)+.084;
    if(standing){
      q.box(u-.019,v,.028,.029,.074,level,'#55545b');
      q.box(u+.019,v,.028,.030,.080,level,'#55545b');
    }else{
      q.box(u+.038,v+.012,.078,.039,.027,level+.015,'#444e5b');
      q.box(u+.077,v-.002,.042,.036,.024,level+.001,'#424741');
    }
    const shoulder=level+(standing?.084:.025);
    q.box(u,v,.067,.036,.068,shoulder,shirt);
    art.ellipsoid(...q.at(u,v),shoulder+.089,.028,.031,.025,'#5f625e');
    art.beam(q.point(u-.033,v,shoulder+.052),q.point(u-.051,v+.027,shoulder+.005),.016,shirt);
  }
}

function* drawStation(art:SiteArt,station:Station,platforms:MetroPlatform[],colors:Map<string,string>) {
  for(const platform of platforms){
    const s=yard(art,...platform.p,-platform.heading);
    const [length,,center]=metroProfile(station.id,platform.line);
    const y=s.grade(0,0)+METRO_TRAIN_HEIGHT+metroTrackLift(platform.line,...platform.p)+.112;
    const half=Math.min(5.5,length*.42);
    for(const side of [-1,1]){
      art.passengerWalk(s.point(side*.655,center-half,y),s.point(side*.655,center+half,y),9,'metro');
    }
  }
  if(station.id==='metro-ameerpet'){
    const red=platforms.find(platform=>platform.line==='metro-red');
    const blue=platforms.find(platform=>platform.line==='metro-blue');
    if(red&&blue){
      yield* drawAmeerpetInterchange(art,red,blue);
      return;
    }
  }
  if(station.id===mgbsStationId){
    const red=platforms.find(platform=>platform.line==='metro-red');
    const green=platforms.find(platform=>platform.line==='metro-green');
    if(red&&green){
      yield* drawMgbsInterchange(art,red,green);
      return;
    }
  }
  let concourse=art.floor(...station.p)+.94;
  for(const platform of platforms){
    const upper=metroTrackLift(platform.line,...platform.p)>.3;
    concourse=yield* stationPlatform(art,station,platform,colors.get(platform.line)??'#77929a',upper);
  }
  addStationAccessStructures(art,station.id,platforms,concourse);
  yield* drawLinks(art,station,concourse);
  if(station.id==='metro-mettuguda')mettugudaBystanders(art);
}

async function yieldToBrowser() {
  const scheduler=(globalThis as typeof globalThis & {scheduler?:{yield?:()=>Promise<void>}}).scheduler;
  if(scheduler?.yield)await scheduler.yield();
  else await new Promise<void>(resolve=>setTimeout(resolve,0));
}

export async function createMetroArtwork(station:Station,platforms:MetroPlatform[],colors:Map<string,string>,
  terrain:TerrainField,coverage:SiteCoverage,signal:AbortSignal,waitForDetail?:()=>Promise<void>|undefined) {
  const beforeBuild=waitForDetail?.();
  if(beforeBuild)await beforeBuild;
  if(signal.aborted)return;
  const art=new SiteArt({id:station.id,center:station.p},terrain);
  try {
    let deadline=performance.now()+12;
    for(const _ of drawStation(art,station,platforms,colors)){
      if(signal.aborted)return;
      if(performance.now()<deadline)continue;
      await (waitForDetail?.()??yieldToBrowser());
      const afterYield=waitForDetail?.();
      if(afterYield)await afterYield;
      if(signal.aborted)return;
      deadline=performance.now()+12;
    }
    if(signal.aborted)return;
    if(station.id!=='metro-mettuguda')return art.finish(coverage);

    const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
    const bike=await loadPaintedAsset('ktm-duke-390').catch(()=>undefined);
    if(signal.aborted){
      if(bike)disposePaintedAsset(bike);
      return;
    }
    const model=art.finish(coverage);
    if(bike){
      const [x,z]=mettugudaCrash;
      const {geometry,material}=bike;
      geometry.rotateX(1.42);
      geometry.computeBoundingBox();
      const metersToMap=1/METRES_PER_MAP_UNIT;
      const restingHeight=(geometry.boundingBox?.min.y??0)*metersToMap;
      const mesh=new Mesh(geometry,material);
      mesh.name='ktm-duke-390';
      mesh.scale.setScalar(metersToMap);
      mesh.position.set(x-station.p[0],art.floor(x,z)+.035-restingHeight,z-station.p[1]);
      mesh.rotation.y=-mettugudaCrashHeading;
      applySiteCoverage(material,coverage,true);
      model.add(mesh);
    }
    return model;
  } finally {
    art.dispose();
  }
}
