import type { CitySite } from './city-site-places';
import { yard } from './heritage-district-kit';
import { metroDepotDispatch } from './metro-depot-motion';
import { greenTail,offsetMetroLine,jbsRail } from './metro-depot-routes';
import { parkedTrain } from './metro-depot-kit';
import type { SiteCoverage } from './site-detail-fade';
import { frame,type Ring,type SiteArt } from './site-model-kit';

export function* buildJbsDepot(art:SiteArt) {
  // The permanent guideway owns the railheads and stops at every zoom.
  // Subdivide the long straight before sampling the elevated walkway.
  const [start,next]=greenTail;
  const tail:Ring=Array.from({length:26},(_,i)=>[start[0]+(next[0]-start[0])*i/26,start[1]+(next[1]-start[1])*i/26]);
  tail.push(...greenTail.slice(1,14));
  const idle=offsetMetroLine(tail,-.23),[sx,sz]=idle[0],[ex,ez]=idle[1];
  const turn=Math.atan2(ez-sz,ex-sx),bay=yard(art,sx,sz,turn);
  parkedTrain(art,frame(bay.rectangle(6,0,8,.42)),0,1,1.96,(x,z)=>jbsRail(art,x,z));
  for(const [x,z] of [[334.60,-486.02],[333.07,-472.64],[332.42,-464.6],[335.21,-451.70]] as Ring){
    const y=jbsRail(art,x,z)-.04,q=yard(art,x,z,z<-461?turn:.84);
    for(const a of [-.71,.71]){
      q.box(0,a,.076,.073,.71,y-.02,'#848f86');
      q.box(0,a,.12,.091,.065,y-.012,'#9ba59b');
      q.box(.07,a,.18,.088,.076,y+.636,'#ead6a8','lamp');
      const p=q.at(.07,a);art.glow(...p,y+.68,1.25,1.65);
    }
    art.beam(q.point(0,-.78,y+.71),q.point(0,.78,y+.71),.031,'#85968b');
  }
  for(const side of [-1,1]){
    const walk=offsetMetroLine(tail,side*.68);
    for(let i=1;i<walk.length;i++){
      const [x,z]=walk[i-1],[a,b]=walk[i];
      const y=jbsRail(art,x,z)-.03,h=jbsRail(art,a,b)-.03;
      art.beam([x,y,z],[a,h,b],.083,'#b2b3a9',.10);
      art.beam([x,y+.142,z],[a,h+.142,b],.024,'#86988c');
    }
  }
  const [x,z]=offsetMetroLine(tail,-.60)[28],q=yard(art,x,z,1.53),h=jbsRail(art,x,z)+.05;
  q.box(0,-.09,.072,.051,.42,h,'#5a685f');
  q.box(0,-.09,.075,.058,.175,h+.35,'#68706a');
  q.box(.039,-.09,.018,.027,.028,h+.412,'#c78568','accent-lamp');
  yield;
}

export function createDepotActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  return metroDepotDispatch(site,art,coverage,'metro-green');
}
