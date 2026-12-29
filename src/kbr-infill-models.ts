import type { SiteArt } from './site-model-kit';
import { housingGrounds, apartmentYard, empressRoof } from './kbr-housing';
import { build, type Block } from './kbr-block';
import type { KbrInfillKey } from './kbr-infill-places';
import survey from './kbr-infill-survey.json';

export const kbrInfillBuilders=Object.fromEntries(Object.entries(survey).map(([id,block])=>
  ['kbr-infill:'+id,function*(art:SiteArt){
    const s=block as unknown as Block;
    if(id==='aditya-empress-towers')yield* housingGrounds(art,'empress');
    else yield* apartmentYard(art,id);
    if(s.style==='tower'||id==='aditya-empress-towers-club-house'){
      // Continue the approach through the gate to the internal curb.
      const [a,b]=s.path,dx=b[0]-a[0],dz=b[1]-a[1],k=.127/Math.hypot(dx,dz);
      yield* build(art,{...s,path:[a,[b[0]+dx*k,b[1]+dz*k]]});
      if(s.style==='tower')empressRoof(art,s.p,s.roof,s.h);
    }else yield* build(art,s);
  }])) as Record<KbrInfillKey,(art:SiteArt)=>Generator<void>>;
