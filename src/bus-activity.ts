import * as T from 'three';
import type { MapPoint } from './transit-data';
import type { BusSiteKey } from './bus-places';
import { SiteArt, setModelNight } from './site-model-kit';
import { smoothRoad } from './road-layout.mjs';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { TerrainField } from './terrain';
import { mgbsOutdoorBays } from './mgbs-layout';
import { musiRoadDeck } from './musi-bridges';
import { hayatBusRoutes, hayatDepotRoutes } from './hayathnagar-bus-routes';
import { chengicherlaDepotRoutes, uppalDepotRoutes } from './east-bus-routes';

export type TerminalKey=Extract<BusSiteKey,'bus:jbs'|'bus:mgbs'>|'ecil-area:depot'|'southeast:bus'|'southeast:depots'|
  'uppal-east:uppal-bus'|'uppal-east:chengicherla-bus';
export type BusRoute={bay:MapPoint;turn:number;exit:MapPoint[];offset:number;livery:number};
export type BusActivity=ReturnType<typeof createBusActivity>;

const at=([x,z]:MapPoint,angle:number,u:number,v:number):MapPoint=>[
  x+Math.cos(angle)*u-Math.sin(angle)*v,z+Math.sin(angle)*u+Math.cos(angle)*v,
];
const jbsTurn=-.064;
const jbsExit:MapPoint[]=[
  [358.91,-472.61],[359.42,-473.16],[359.28,-475.82],[358.75,-478.52],
  [358.23,-479.36],[346.17,-479.17],[343.95,-479.39],[341.47,-479.84],
  [338.25,-481.01],[337.01,-481.53],[335.84,-481.71],
];
const mgbsExit:MapPoint[]=[
  [194.27,305.12],[195.03,309.38],[196.66,310.66],[200.36,312.17],[207.26,313.27],
  [210.58,310.68],[219.07,301.00],[222.7,295.80],[222.97,294.95],[222.44,293.74],
  [214.10,287.12],[213.38,285.77],[214.02,283.58],[215.48,283.03],
  [220.97,288.22],[225.46,293.22],[225.74,294.42],[224.72,297.42],
  [222.97,300.57],[219.72,303.77],[218.44,304.64],[217.78,305.78],[218.09,306.06],[221.34,308.96],[223.61,310.98],[225.63,312.93],
];
export const movingJbsBays=[5,10];
export const movingMgbsBays=[0,3,6];
export const kushaigudaBays:MapPoint[]=[
  [1071.64,-699.18],[1072.21,-699.74],[1072.78,-700.30],[1073.35,-700.86],
  [1073.92,-701.42],[1074.49,-701.98],[1075.06,-702.54],
];
export const kushaigudaBayHeading=-2.24;
export const movingKushaigudaBays=[1,5];
const kushaigudaExit:MapPoint[]=[
  [1069.19,-702.95],[1068.06,-704.02],[1066.78,-705.07],[1065.51,-706.23],
  [1064.02,-707.24],[1062.87,-707.03],[1062.04,-706.05],[1059.34,-702.48],
  [1056.03,-697.37],[1053.54,-693.59],[1051.55,-691.69],
];
const departureRoutes:Record<TerminalKey,BusRoute[]>={
  'uppal-east:uppal-bus':uppalDepotRoutes,
  'uppal-east:chengicherla-bus':chengicherlaDepotRoutes,
  'southeast:bus':hayatBusRoutes,
  'southeast:depots':hayatDepotRoutes,
  'bus:jbs':movingJbsBays.map((i,index)=>({
    bay:at([352.38,-475.99],jbsTurn,-5+i*.725,2.98),
    turn:jbsTurn+1.27,
    exit:[at([352.38,-475.99],jbsTurn,-3.76+i*.725,3.72),...jbsExit],
    offset:index*23,livery:index?2:0,
  })),
  'bus:mgbs':movingMgbsBays.map((bay,index)=>({
    bay:mgbsOutdoorBays[bay].p,turn:.691+Math.PI*.39,
    exit:index===2?[[197.81,305.32],[198.51,307.32],[200.36,312.17],...mgbsExit.slice(4)]
      :[index===1?[195.96,304.25]:[194.26,302.87],...mgbsExit],
    offset:index*22,livery:[1,3,2][index],
  })),
  'ecil-area:depot':movingKushaigudaBays.map((i,index)=>({
    bay:kushaigudaBays[i],turn:kushaigudaBayHeading,
    exit:[...(index?[[1073.67,-702.96],[1072.64,-703.39]] as MapPoint[]:[[1070.88,-701.04]] as MapPoint[]),...kushaigudaExit],
    offset:index?34:14,livery:index?0:1,
  })),
};

function busPath(route:BusRoute) {
  // Keep the first bus-length on the bay's heading before turning into the aisle.
  const points=[route.bay,at(route.bay,route.turn,.74,0),...route.exit];
  const rounded=smoothRoad(points,2.9);
  const path=new T.CatmullRomCurve3(rounded.map(([x,z]:MapPoint)=>new T.Vector3(x,0,z)),false,'centripetal');
  path.arcLengthDivisions=Math.ceil(path.getLength()*15)+90;
  path.updateArcLengths();
  return path;
}

export function createBusActivity(key:TerminalKey,terrain:TerrainField,coverage:SiteCoverage,
  build:(art:SiteArt,type:number)=>void,signal?:AbortSignal) {
  const group=new T.Group(),p=new T.Vector3(),tip=new T.Vector3();
  group.name='terminal-bus-activity';
  const floor=(x:number,z:number)=>terrain.sampleSurface(x,z);
  const fleet=departureRoutes[key].map(route=>{
    const art=new SiteArt({id:'TGSRTC bus',center:[0,0]},terrain);
    const meshCoverage={value:0};
    build(art,route.livery);
    const model=new T.Group(),proxy=art.finish(meshCoverage),path=busPath(route);
    model.add(proxy);
    const duration=Math.max(13,path.getLength()/1.48);
    group.add(model);
    return {model,proxy,route,path,duration,meshCoverage,detail:undefined as T.Mesh|undefined};
  });
  const cityBus=key==='bus:jbs'?fleet.find(({route})=>route.livery===0):undefined;
  let requested=false;
  const setNight=(night:boolean)=>fleet.forEach(({proxy})=>setModelNight(proxy,night));
  const update=(seconds:number,animate=true,span=Infinity)=>{
    if(cityBus&&span<54&&!requested){
      requested=true;
      void import('./painted-asset').then(({loadPaintedAsset})=>loadPaintedAsset('bus')).then(({geometry,material})=>{
        if(signal?.aborted){geometry.dispose();material.map?.dispose();material.dispose();return;}
        applySiteCoverage(material,cityBus.meshCoverage,true);
        const detail=new T.Mesh(geometry,material);
        detail.name='JBS close city bus';
        detail.rotation.y=Math.PI/2;
        detail.visible=false;
        cityBus.model.add(detail);
        cityBus.detail=detail;
      }).catch(()=>{});
    }
    for(const {model,proxy,detail,route,path,duration,meshCoverage} of fleet){
      const cycle=duration+31;
      const t=animate?((seconds+route.offset)%cycle+cycle)%cycle:8;
      const exit=t-11;
      const fraction=T.MathUtils.clamp(exit/duration,0,1);
      // Start slowly from the stand and accelerate as the bus enters its loop.
      const distance=fraction*fraction*(2-fraction);
      path.getPointAt(distance,p);
      path.getTangentAt(distance,tip);
      model.rotation.y=-Math.atan2(tip.z,tip.x);
      const y=key==='bus:mgbs'?musiRoadDeck(p.x,p.z,'tertiary',1,floor):undefined;
      model.position.set(p.x,y??floor(p.x,p.z)+.121,p.z);
      const visibility=T.MathUtils.smoothstep(t,0,2)*(1-T.MathUtils.smoothstep(exit,duration-3,duration));
      meshCoverage.value=coverage.value*visibility;
      model.visible=meshCoverage.value>.01;
      if(detail){
        detail.visible=span<48;
        proxy.visible=!detail.visible;
      }
    }
  };
  return {group,update,setNight};
}
