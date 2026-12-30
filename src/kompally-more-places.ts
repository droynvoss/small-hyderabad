import type {CitySite} from './city-site-places';
import index from './kompally-more-index.json';

export type KompallyMoreKey=`kompally-more:${string}`;

export const kompallyMoreSites:CitySite[]=index.map(s=>({
  ...s,key:`kompally-more:${s.id}`,center:s.center as CitySite['center'],
  importance:s.span>15?3:2,labelSpan:s.span>15?114:56,
  detailSpan:s.span>15?[75,120]:[49,94],
}));
