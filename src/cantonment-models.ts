import { gardenTree, shrub } from './alwal-scenery';
import { secunderabadClub, trimulgherryJail } from './cantonment-heritage';
import { deccanClub } from './secunderabad-club-grounds';
import { allSaints, garrisonWesley } from './cantonment-churches';
import { saintsWalk, wesleyWalk } from './cantonment-churchyards';
import { karkhana, karkhanaWalk, lalBazaar, lalWalk, marketWalk, rythuBazaar, schoolWalk, stMichaels } from './cantonment-streets';
import type { CantonmentKey } from './cantonment-places';
import type { CitySite } from './city-site-places';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { roofEdge, walls } from './hitec-facade';
import type { SiteCoverage } from './site-detail-fade';
import type { Ring, SiteArt } from './site-model-kit';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';

const exposed:Ring[]=[
  [[411.55,-830.16],[414.37,-831.53],[417.04,-829.77],[417.82,-826.10],[419.02,-822.78],[418.39,-818.65],
    [415.83,-817.15],[414.15,-819.02],[413.87,-822.08],[411.02,-825.89]],
  [[417.38,-818.95],[420.35,-820.37],[422.18,-818.41],[424.07,-815.45],[424.41,-813.14],[426.42,-811.64],
    [424.48,-809.86],[420.62,-810.89],[417.15,-812.31],[416.29,-815.73]],
  [[408.56,-821.03],[410.09,-822.1],[411.57,-820.99],[410.41,-818.76],[408.95,-818.31],[407.87,-819.72]],
  [[421.85,-827.63],[423.68,-828.01],[424.70,-826.13],[424.62,-824.67],[423.11,-824.1],[421.75,-825.10]],
  [[427.18,-817.99],[428.33,-819.35],[430.38,-817.53],[430.86,-815.21],[428.6,-815.44],[427.02,-816.07]],
  [[413.10,-814.81],[414.16,-814.33],[414.74,-812.83],[413.61,-812.31],[412.36,-813.08]],
];
const stone=['#a09581','#a99d88','#b2a58e','#918878','#aaa18d','#baad94'];

function* gunrock(art:SiteArt) {
  const crest=yard(art,415.61,-821.03,-.075),outer=crest.rectangle(0,0,1.73,3.72);
  const thickets:Ring[]=[
    [[402.7,-826.5],[410.99,-833.06],[412.48,-830.5],[410.87,-826.19],[411.18,-823.83],[408.14,-822.21],[406.97,-818.89],[404.31,-820.39],[402.01,-823.48]],
    [[418.92,-829.86],[422.46,-830.40],[427.74,-828.19],[429.92,-825.46],[429.60,-822.40],[424.50,-822.47],[421.88,-822.98],[419.55,-825.09]],
    [[429.29,-815.29],[431.72,-814.02],[430.26,-811.52],[427.22,-807.93],[423.45,-808.79],[424.49,-810.11],[427.37,-810.99]],
    [[409.37,-816.45],[413.0,-816.92],[414.76,-815.47],[412.62,-813.32],[411.20,-813.91]],
  ];
  for(const [i,grove] of thickets.entries()){
    art.grade(grove,.023,i%2?'#778363':'#778866');
    const random=seededRandom(317+i*34);
    const xs=grove.map(p=>p[0]),zs=grove.map(p=>p[1]);
    const [left,top,right,bottom]=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    const groveSize=i<2?58:29;
    for(let n=0;n<groveSize;n++){
      const x=left+random()*(right-left),z=top+random()*(bottom-top);
      if(!pointInPolygon(x,z,grove))continue;
      if(n%4===0)gardenTree(art,x,z,.83+random()*.45,71+i*113+n);
      else if(n%3===0)shrub(art,x,z,.20+random()*.14,31+n);
      else art.tree(x,z,.6+random()*.44,n%2?'#607858':'#677f5e');
    }
    yield;
  }
  const masonryBase=Math.min(...outer.map(at=>art.floor(...at)))-.12;
  const top=crest.grade(0,0)+.66;
  for(const [i,patch] of exposed.entries()){
    art.grade(patch,.037,stone[(i+2)%stone.length]);
    const random=seededRandom(1264+i*107);
    const xs=patch.map(p=>p[0]),zs=patch.map(p=>p[1]);
    const range=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
    for(let n=0;n<(i<2?160:38);n++){
      const x=range[0]+random()*(range[2]-range[0]),z=range[1]+random()*(range[3]-range[1]);
      const size=.16+random()*.47;
      if(!pointInPolygon(x,z,patch)||Math.abs(x-415.61)<1.20&&Math.abs(z+821.03)<2.38)continue;
      const y=art.floor(x,z);
      const ridge=i<2&&n%4===0;
      art.rock(x,z,size,ridge?.56*size:.29*size,y+.014,stone[(i+n)%stone.length],random()*3);
      if(ridge)art.rock(x+size*.69,z-size*.21,size*.56,size*.36,y+.035,stone[(i+n+2)%stone.length],random()*3);
      if(n%12===0)shrub(art,x,z,.16,n+i,false);
    }
    yield;
  }
  art.prism(outer,masonryBase,top-masonryBase,'#9b8e7b','#a39782');
  for(const face of walls(art,outer)){
    const foot=Math.max(masonryBase,crest.grade(0,0)-.04);
    for(let y=foot+.07;y<top-.15;y+=.092){
      const width=face.length<2?.21:.33,rows=Math.ceil(face.length/width);
      face.ledge(.008,.992,y,y+.015,.032,'#827969');
      for(let j=1;j<rows;j++){
        const t=(j+(Math.round(y*100)%2)*.4)/rows;
        face.panel(t-.005,t+.005,y+.020,y+.083,'#887d6d','solid',.021);
      }
    }
    const crenels=Math.round(face.length/.23);
    for(let j=0;j<crenels;j++){
      const t=(j+.5)/crenels;
      face.ledge(t-.27/crenels,t+.27/crenels,top+.033,top+.12,.095,'#9b8d77');
    }
  }
  roofEdge(art,outer,top+.019,'#b1a28b',.082);
  for(const u of [-.82,.82])for(const v of [-1.76,1.76]){
    const [x,z]=crest.at(u,v),base=art.floor(x,z)-.14;
    art.cylinder(x,z,.18,top+.17-base,base,'#968a77',8,.14);
    art.cylinder(x,z,.17,.06,top+.14,'#b09f88',8);
    art.cylinder(x,z,.15,.055,top+.20,'#958873',8,.123);
  }
  art.path([[415.0,-820.25],[414.26,-818.31],[414.17,-816.81],[415.48,-815.33]],.20,.051,'#a3947e');
  for(const [i,[x,z]] of ([[408.45,-822.87],[411.45,-817.75],[412.73,-833.63],[419.9,-822.1],
    [422.0,-831.26],[424.1,-820.68],[427.8,-812.54],[421.7,-809.5],[415.34,-810.36],[430.5,-813.63]] as Ring).entries()){
    gardenTree(art,x,z,.75+i%4*.15,231+i);
  }

}

export const cantonmentBuilders:Record<CantonmentKey,(art:SiteArt)=>Generator>={
  'cantonment:saints':allSaints,
  'cantonment:jail':trimulgherryJail,
  'cantonment:wesley':garrisonWesley,
  'cantonment:lal':lalBazaar,
  'cantonment:gunrock':gunrock,
  'cantonment:rythu':rythuBazaar,
  'cantonment:school':stMichaels,
  'cantonment:karkhana':karkhana,
  'cantonment:club':secunderabadClub,
  'cantonment:deccan':deccanClub,
};

const walks:Partial<Record<CantonmentKey,PedestrianRoute[]>>={
  'cantonment:saints':[{path:saintsWalk,count:2,offset:.052,speed:.13}],
  'cantonment:wesley':[{path:wesleyWalk,count:2,offset:.052,speed:.125}],
  'cantonment:lal':[{path:lalWalk,count:8,offset:.058,speed:.15}],
  'cantonment:rythu':[{path:marketWalk,count:5,offset:.055,speed:.14}],
  'cantonment:school':[{path:schoolWalk,count:3,offset:.054,speed:.13}],
  'cantonment:karkhana':[{path:karkhanaWalk,count:4,offset:.059,speed:.14}],
};

export function createCantonmentActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage) {
  const paths=walks[site.key as CantonmentKey];
  if(paths)return createPedestrians(art,site.center,coverage,paths);
}

