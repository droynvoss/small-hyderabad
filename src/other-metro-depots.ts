import type { CitySite } from './city-site-places';
import { yard } from './heritage-district-kit';
import { metroDepotDispatch } from './metro-depot-motion';
import { depotCurve,greenTail,offsetMetroLine } from './metro-depot-routes';
import { depotRails,parkedTrain } from './metro-depot-kit';
import type { SiteCoverage } from './site-detail-fade';
import { frame,type Ring,type SiteArt } from './site-model-kit';

export function* buildJbsDepot(art:SiteArt) {
  const tail=greenTail.slice(0,14);
  for(const side of [-1,1]){
    const path=offsetMetroLine(tail,side*.23);
    yield* depotRails(art,depotCurve(art,path,()=>1.53));
    const [x,z]=path[0],y=art.floor(x,z)+1.545;
    art.box(x,z,.255,.112,.105,y,'#96786c',-.11);
    art.box(x,z-.064,.161,.024,.026,y+.057,'#d4a17a',-.11,'accent-lamp');
  }
  const idle=offsetMetroLine(tail,-.23),[sx,sz]=idle[0],[ex,ez]=idle[1];
  const turn=Math.atan2(ez-sz,ex-sx),bay=yard(art,sx,sz,turn);
  parkedTrain(art,frame(bay.rectangle(5.61,0,8.0,.42)),0,1,-1.45,1.55);
  for(const [x,z] of [[334.60,-486.02],[333.07,-472.64],[332.42,-464.6],[335.21,-451.70]] as Ring){
    const y=art.floor(x,z)+1.51,q=yard(art,x,z,1.57);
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
      const y=art.floor(x,z)+1.52,h=art.floor(a,b)+1.52;
      art.beam([x,y,z],[a,h,b],.083,'#b2b3a9',.10);
      art.beam([x,y+.142,z],[a,h+.142,b],.024,'#86988c');
    }
  }
  const [x,z]=offsetMetroLine(tail,-.23)[4],q=yard(art,x,z,1.53),h=art.floor(x,z)+1.60;
  q.box(0,-.09,.072,.051,.42,h,'#5a685f');
  q.box(0,-.09,.075,.058,.175,h+.35,'#68706a');
  q.box(.039,-.09,.018,.027,.028,h+.412,'#c78568','accent-lamp');
  yield;
}

export function createDepotActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  return metroDepotDispatch(site,art,coverage,'metro-green');
}
