import type { CitySite } from './city-site-places';
import { deerActivity, forestPark, forestWalkers } from './east-forest-models';
import { lakeBank, lakeWalkers } from './east-lake-models';
import { busYard, highwayActivity, highwayWorks, kaman } from './east-street-models';
import type { SiteCoverage } from './site-detail-fade';
import type { SiteArt } from './site-model-kit';

export { createTerminalBuses } from './bus-models';

export const eastBuilders={
  'uppal-east:deer':(art:SiteArt)=>forestPark(art,'deer'),
  'uppal-east:shanthi':(art:SiteArt)=>forestPark(art,'shanthi'),
  'uppal-east:jatayu':(art:SiteArt)=>forestPark(art,'jatayu'),
  'uppal-east:uppal-bus':(art:SiteArt)=>busYard(art,'uppal'),
  'uppal-east:chengicherla-bus':(art:SiteArt)=>busYard(art,'cheng'),
  'uppal-east:kamans':(art:SiteArt,_:unknown,site:CitySite)=>kaman(art,site),
  'uppal-east:nalla':(art:SiteArt)=>lakeBank(art,'nalla'),
  'uppal-east:peer':(art:SiteArt)=>lakeBank(art,'peer'),
  'uppal-east:chintal':(art:SiteArt)=>lakeBank(art,'chintal'),
  'uppal-east:work':(art:SiteArt,_:unknown,site:CitySite)=>highwayWorks(art,site),
};

export function createEastActivity(site:CitySite,art:SiteArt,coverage:SiteCoverage){
  if(site.key==='uppal-east:deer')return deerActivity(site,art,coverage);
  if(site.key==='uppal-east:shanthi'||site.key==='uppal-east:jatayu')
    return forestWalkers(site,art,coverage,site.key==='uppal-east:shanthi'?'shanthi':'jatayu');
  if(site.key==='uppal-east:nalla')return lakeWalkers(site,art,coverage);
  if(site.key==='uppal-east:work')return highwayActivity(site,art,coverage);
}
