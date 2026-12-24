import { citySites } from './city-site-places';
import { secunderabadBlocks } from './secunderabad-blocks';
import { secunderabadAdditions } from './secunderabad-additions';
import { oldCityBlocks } from './old-city-blocks';
import { musiContext } from './musi-places';
import { kotiAbidsContext } from './koti-abids-places';
import { nampallyContext } from './nampally-places';
import { lakdikapulContext } from './lakdikapul-places';
import { raidurgWalkContext } from './raidurg-walk-layout';
import { eastCorridorContext } from './east-corridor-places';
import { nizampetVillas } from './nizampet-places';
import { mahindraSurroundSites } from './mahindra-surrounds-places';
import { kukatpallyBlocks } from './kukatpally-places';
import { bhelWorksContext } from './workyard-places';
import { hitexGrounds } from './venue-places';
import { healthwayContext } from './infrastructure-places';
import { ecilStreets } from './ecil-area-places';
import { yapralContext } from './yapral-places';
import { neredmetStreets } from './neredmet-places';
import { districtArtSites } from './district-art-places';

// The renderer and offline clearance checks must cover the same artwork.
export const customSites=[...citySites.filter(site=>site.key!=='ten-public:nagalapalle'&&!site.artworkSiteId),
  ...secunderabadBlocks,
  ...secunderabadAdditions,
  ...oldCityBlocks,
  ...musiContext,
  ...kotiAbidsContext,
  ...nampallyContext,
  ...lakdikapulContext,
  ...raidurgWalkContext,
  ...eastCorridorContext,
  ...nizampetVillas,
  ...mahindraSurroundSites,
  ...kukatpallyBlocks,
  ...bhelWorksContext,
  hitexGrounds,
  ...healthwayContext,
  ecilStreets,
  ...yapralContext,
  ...neredmetStreets,
  ...districtArtSites];
