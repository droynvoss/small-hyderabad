import { apartmentYard } from './kbr-housing';
import type { SiteArt } from './site-model-kit';
import { build, type Block } from './kbr-block';
import type { KbrNorthWestKey } from './kbr-nw-places';
import survey from './kbr-nw-survey.json';

export const kbrNorthWestBuilders=Object.fromEntries(Object.entries(survey).map(([id,block])=>
  ['kbr-nw:'+id,function*(art:SiteArt){
    yield* apartmentYard(art,id);
    yield* build(art,block as unknown as Block);
  }])) as Record<KbrNorthWestKey,(art:SiteArt)=>Generator<void>>;
