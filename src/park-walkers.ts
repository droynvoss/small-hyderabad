import { kbrApproach, kbrEastTurn, kbrInnerFork, kbrWestTurn } from './kbr-visitor-layout';
import type { CitySite } from './city-site-places';
import { createPedestrians, type PedestrianRoute } from './site-pedestrians';
import type { SiteArt } from './site-model-kit';
import type { SiteCoverage } from './site-detail-fade';
import sanjeevaiah from './sanjeevaiah-walks.json';
import {northEast, northWest, southShore, westShore} from './durgam-waterfront-paths';

const routes:Record<string,PedestrianRoute[]>={
  kbr:[
    {path:[[-444.67,-167.24],[-446.83,-166.25],[-449.04,-166.13],[-455.26,-166.48],
      [-459.11,-166.51],[-462.72,-167.28],[-466.64,-168.56],[-471.68,-168.63],[-477.95,-171.27]],count:10,speed:.124,offset:.168},
  ],
  'west-discovery:kbr-gate':[
    {path:[...kbrApproach,kbrWestTurn,[-413.45,-196.60],[-413.95,-196.90]],count:3,speed:.115,offset:.181},
    {path:[kbrInnerFork,kbrEastTurn,[-410.46,-193.18],[-410.11,-191.78],
      [-410.53,-189.49],[-410.75,-178.44],[-411,-173.5],[-410.92,-168.38]],count:12,speed:.127,offset:.181},
    {path:[[-413.45,-196.6],[-421.22,-189.24],[-433.12,-176.16],[-439.15,-170.4],
      [-443.54,-168.16],[-444.67,-167.24]],count:16,speed:.121,offset:.168},
    {path:[[-419.83,-187.73],[-419.43,-186.47],[-418.96,-183.13],[-420.1,-180.37],
      [-420.87,-179.73],[-421.54,-178.56],[-421.96,-177.25],[-421.89,-176.74]],count:4,speed:.103,offset:.166},
  ],
  'waterfront:peoplesPlaza':[
    {path:[[6.79,-159.87],[6.79,-153.22],[7.12,-152.93],[9.19,-152.93],[9.34,-153.15],[9.34,-159.92],[9,-160.57],[7.07,-160.57]],
      closed:true,count:19,speed:.098,offset:.073},
    {path:[[8.04,-160.29],[8.09,-153.81],[8.09,-151.35],[8.78,-150.22]],count:7,speed:.132,offset:.077},
  ],
  'durgam-waterfront':[
    {path:westShore,count:6,speed:.112,offset:.146},
    {path:southShore,count:14,speed:.109,offset:.146},
    {path:northWest,count:9,speed:.121,offset:.146},
    {path:northEast,count:13,speed:.112,offset:.146},
  ],
  'sanjeevaiah-park':[
    {path:sanjeevaiah.promenade as PedestrianRoute['path'],count:7,speed:.117,offset:.123},
    {path:sanjeevaiah.spine as PedestrianRoute['path'],count:5,speed:.111,offset:.112},
  ],
};

export function createParkWalkers(site:CitySite,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal){
  const paths=routes[site.key];
  if(!paths)return;
  const walkers=createPedestrians(art,site.center,coverage,paths);
  if(site.key==='durgam-waterfront')return {...walkers,maxSpan:102,radius:site.radius};
  if(site.key!=='west-discovery:kbr-gate'&&site.key!=='kbr')return {...walkers,maxSpan:102};

  let moveBirds:((time:number)=>void)|undefined;
  void import('./kbr-peafowl').then(({addPeafowl})=>addPeafowl(walkers.group,site.center,art,coverage,signal,site.key==='kbr'))
    .then(update=>{moveBirds=update;})
    .catch(error=>{if(!signal.aborted)console.warn('Could not load KBR peafowl',error);});
  return {group:walkers.group,maxSpan:site.key==='kbr'?102:86,focus:site.center,radius:site.key==='kbr'?site.radius:40,update(time:number){
    walkers.update(time);
    moveBirds?.(time);
  }};
}
