import { townships, type TownshipKey } from './township-places';
import {westRetailSites,type WestRetailKey} from './lvpei-west-places';
import {midRetailSites,type MidRetailKey} from './lvpei-mid-places';
import {eastRetailSites,type EastRetailKey} from './lvpei-east-places';
import {highStreetSites,type HighStreetKey} from './high-street-places';
import {raoSites,type RaoKey} from './as-rao-places';
import {ridingSites,type RidingKey} from './riding-places';
import { highRiseSites, type HighRiseKey } from './high-rise-places';
import { centralDistrictSites, type CentralDistrictKey } from './central-district-places';
import { northDistrictSites, type NorthDistrictKey } from './north-district-places';
import { eastDistrictSites, type EastDistrictKey } from './east-district-places';
import { westDistrictSites, type WestDistrictKey } from './west-district-places';
import { northAvenueSites, type NorthAvenueKey } from './north-avenue-places';
import { eastAvenueSites, type EastAvenueKey } from './east-avenue-places';
import { westAvenueSites, type WestAvenueVenue } from './west-avenue-places';
import { campusInfill, campusSupplements, type InfillKey } from './campus-infill-places';
import { southTenants, abidsShopSites, cityLifeSites, cityLifeFootprints, type CityLifeKey } from './city-life-places';
import precinctOwnership from './surveyed-precinct-ownership.json';
import { sailingAnnexeSite } from './sailing-annexe-layout';
import { hotelSites, type HotelSiteKey } from './hotel-district-places';
import { golcondaCourtFootprints } from './golconda-ruin-survey';
import { palaceReplacedAnnexes } from './chowmahalla-layout';
import { khajagudaBuildingSites, type KhajagudaBuildingKey } from './khajaguda-building-places';
import { gachibowliSportsSites, type GachibowliSportsKey } from './gachibowli-sports-places';
import { hitexApproachSites, type HitexApproachKey } from './hitex-approach-places';
import { anandbaghSites, type AnandbaghKey } from './anandbagh-places';
import { kompallySites, type KompallyKey } from './kompally-places';
import { kbrNorthWestSites, type KbrNorthWestKey } from './kbr-nw-places';
import { kbrNorthEastSites, type KbrNorthEastKey } from './kbr-ne-places';
import { kbrSouthEastSites, type KbrSouthEastKey } from './kbr-se-places';
import { kbrInfillSites, type KbrInfillKey } from './kbr-infill-places';
import { lunaWestSites, type LunaWestKey } from './luna-west-places';
import { lunaCafeSites, type LunaCafeKey } from './luna-cafes-places';
import { jubileeDiningSites, type JubileeDiningKey } from './jubilee-dining-places';
import { neighbourSites, type NeighbourKey } from './churrolto-neighbours-places';
import { banjaraDiningSites, type BanjaraDiningKey } from './banjara-dining-places';
import { lunaEastSites, type LunaEastKey } from './luna-east-places';
import { industrialWorksSites, type IndustrialWorksKey } from './industrial-works-places';
import { activeSportsSites, type ActiveSportsKey } from './active-sports-places';
import { smallWorksSites, type SmallWorksKey } from './small-works-places';
import { localHallSites, type LocalHallKey } from './local-halls-places';
import { academySites, type AcademyKey } from './academy-places';
import { factorySites, type FactoryKey } from './factory-places';
import { estateSites, type EstateKey } from './estate-places';
import { westLandscapeSites, type WestLandscapeKey } from './west-landscape-places';
import { additionalHeritageSites, type AdditionalHeritageKey } from './additional-heritage-places';
import type { NampallyKey } from './nampally-places';
import { lakdikapulSites, type LakdikapulKey } from './lakdikapul-places';
import { eastCorridorSites, type EastCorridorKey } from './east-corridor-places';
import { additionalCivicSites, type AdditionalCivicKey } from './additional-civic-places';
import { saidabadSites, type SaidabadKey } from './saidabad-places';
import { southNeighborhoodSites, type SouthNeighborhoodKey } from './south-neighborhood-places';
import { southeastSites, type SoutheastKey } from './southeast-places';
import { saroornagarSites, type SaroornagarKey } from './saroornagar-places';
import { waterfrontSites, type WaterfrontKey } from './waterfront-places';
import { lowerTankBundSites, type LowerTankBundKey } from './lower-tank-bund-places';
import { infrastructureSites, type InfrastructureKey } from './infrastructure-places';
import { industrialLandmarks, type IndustrialLandmarkKey } from './industrial-landmark-places';
import { kukatpallyLandmarks, type KukatpallyLandmarkKey } from './kukatpally-landmark-places';
import { kukatpallySites, type KukatpallyKey } from './kukatpally-places';
import { workyardSites, type WorkyardKey } from './workyard-places';
import type { MahindraSurroundsKey } from './mahindra-surrounds-places';
import { nizampetSites, type NizampetKey } from './nizampet-places';
import { metroStreetSites, type MetroStreetKey } from './metro-street-places';
import { blueMetroSites, type BlueMetroKey } from './blue-metro-places';
import { eastMetroSites, type EastMetroKey } from './east-metro-places';
import { kompallyMoreSites, type KompallyMoreKey } from './kompally-more-places';
import { trimulgherrySites, type TrimulgherryKey } from './trimulgherry-places';
import { suchitraSites, type SuchitraKey } from './suchitra-places';
import { raamSites, type RaamKey } from './raam-places';
import { rajSites, type RajKey } from './rajendranagar-places';
import { sites as sagarWestSites } from './sagar-west-places';
import { sites as sagarEastSites } from './sagar-east-places';
import { sites as sagarSouthSites } from './sagar-south-places';
import { sites as ranigunjSites } from './ranigunj-places';
import { marriottQuarterSites, type MarriottQuarterKey } from './marriott-quarter-places';
import { mgWestSites, type MgWestKey } from './mg-west-places';
import { bazaarRowSites, type BazaarRowKey } from './bazaar-row-places';
import { paradiseRowSites, type ParadiseRowKey } from './paradise-row-places';
import { madhapurSites, type MadhapurKey } from './madhapur-campus-places';
import { westernCourtSites, type WesternCourtKey } from './western-court-places';
import { yamjalBeltSites, type YamjalBeltKey } from './yamjal-belt-places';
import { sathamraiSites, type SathamraiKey } from './sathamrai-places';
import { shamshabadBeltSites, type ShamshabadBeltKey } from './shamshabad-belt-places';
import { gundlaSites, type GundlaKey } from './gundla-places';
import { kattedanSites, type KattedanKey } from './kattedan-places';
import { freightSites, type FreightKey } from './freight-places';
import { synergySites } from './synergy-places';
import { bowenpallySites, type BowenpallyKey } from './bowenpally-places';
import { westMetroSites, type WestMetroKey } from './west-metro-places';
import { kotiAbidsSites, type KotiAbidsKey } from './koti-abids-places';
import { musiSites, type MusiKey } from './musi-places';
import type { MapPoint } from './transit-data';
import { westDiscoverySites, type WestDiscoveryKey } from './west-discovery-places';
import { inorbitSites, type InorbitKey } from './inorbit-places';
import { districtSites, type DistrictKey } from './district-places';
import { secunderabadSites, type SecunderabadKey } from './secunderabad-sites';
import { secunderabadLocalLandmarks } from './secunderabad-additions';
import { oldCitySites, type OldCityKey } from './old-city-places';
import { campusAndAvenueSites } from './campus-site-places';
import { osmaniaExpansionSites, type OsmaniaKey } from './osmania-expansion-places';
import { osmaniaCampusInfill, type OsmaniaCampusKey } from './osmania-campus-infill-places';
import { westCampusSites, type WestCampusKey } from './west-campus-places';
import { uohCampusSites, type UohCampusKey } from './uoh-campus-places';
import { iiitCampusSites, type IiitCampusKey } from './iiit-campus-places';
import { manuuNeighbourhoodSites, type ManuuNeighbourhoodKey } from './manuu-neighbourhood-places';
import { manuuCampusSites, type ManuuCampusKey } from './manuu-campus-places';
import falaknumaMapCorrections from './falaknuma-map-corrections.json';
import { skylineSites, type SkylineKey } from './skyline-site-places';
import { hitecFillSites, type HitecFillKey } from './hitec-fill-places';
import { districtHeritageSites, type DistrictHeritageKey } from './heritage-district-places';
import { westernAndStationSites, type WesternAndStationKey } from './western-and-station-sites';

import { lakesideAndCitySites, type LakesideAndCityKey } from './lakeside-and-city-sites';

import { easternAndIsbSites, type EasternAndIsbKey } from './eastern-and-isb-sites';
import { civicAndSchoolSites, savedPlaceSites, type SurveyedLandmarkKey } from './civic-and-school-places';
import { venueSites, type VenueKey } from './venue-places';

import { busSites, type BusSiteKey } from './bus-places';
import { neighbourhoodSites, type NeighbourhoodKey } from './neighbourhood-places';
import { fringeSites, type FringeKey } from './fringe-places';
import { outerSites, type OuterKey } from './outer-landmark-places';
import { metroNearbySites, type MetroNearbyKey } from './metro-nearby-places';
import { requestedLandmarks, type RequestedLandmarkKey } from './requested-landmark-places';
import { banjaraLandmarks, type BanjaraLandmarkKey } from './banjara-landmark-places';
import { jubileeLandmarks, type JubileeLandmarkKey } from './jubilee-landmark-places';
import { gvkSurroundsSites, type GvkSurroundsKey } from './gvk-surrounds-places';
import { districtSites as outerDistrictSites, type DistrictKey as OuterDistrictKey } from './outer-district-places';
import { financialPrecinctSites, type FinancialPrecinctKey } from './financial-precinct-places';
import { nanakramgudaSurroundsSites, type NanakramgudaSurroundsKey } from './nanakramguda-surrounds-places';
import { ecilAreaSites, type EcilAreaKey } from './ecil-area-places';
import { sunnamCheruvuSite } from './sunnam-cheruvu-place';
import { sainikpuriEducationSites, type SainikpuriEducationKey } from './sainikpuri-education-places';

import { hitecCampusSites, type HitecCampusKey } from './hitec-campus-places';
import { raidurgDevelopmentSites, type RaidurgDevelopmentKey } from './raidurg-development-places';
import type { RaidurgWalkKey } from './raidurg-walk-layout';
import { kbrPerimeterSites, type KbrPerimeterKey } from './kbr-perimeter-places';
import { techPrecinctSites, type TechPrecinctKey } from './tech-precinct-places';
import { gudimalkapurPlaces, type GudimalkapurKey } from './gudimalkapur-places';
import { westernStreetscapeSites, type BanjaraHillKey, type RaidurgAreaKey } from './western-streetscape-places';

import { alwalSites, type AlwalKey } from './alwal-places';
import { cantonmentSites, type AocKey, type CantonmentKey } from './cantonment-places';
import { neredmetSites, type NeredmetKey } from './neredmet-places';
import type { DistrictArtKey } from './district-art-places';
import { yapralLandmarks, type YapralKey } from './yapral-places';
import { bolarumGroundSites, type BolarumGroundKey } from './bolarum-places';
import { tenHeritageSites, type TenHeritageKey } from './ten-heritage-places';
import { tenPublicSites, type TenPublicKey } from './ten-public-places';
import { icrisatSites, type IcrisatKey } from './icrisat-place';
import { heritageAdditionSites, type HeritageAdditionKey } from './heritage-addition-places';
import { newLandmarkSites, type NewLandmarkKey } from './new-landmark-places';
import { neighborhoodLandmarks, type NeighborhoodLandmarkKey } from './neighborhood-landmark-places';
import { precincts, type PrecinctKey } from './precinct-places';
import { eastLanes, type EastLaneKey } from './lane-east-places';
import { heritageLanes, type HeritageLaneKey } from './lane-heritage-places';
import { marketLanes, type MarketLaneKey } from './lane-market-places';
import { cinemaDistricts, type CinemaDistrictKey } from './district-cinema-places';
import { shrineDistricts, type ShrineDistrictKey } from './district-shrine-places';
import { recreationDistricts, type RecreationDistrictKey } from './district-recreation-places';
import { gardenDistricts, type GardenDistrictKey } from './district-garden-places';
import { sainikpuriAvenueSites, sainikpuriAvenueBlocks, type SainikpuriAvenueKey } from './sainikpuri-avenue-places';
import {fuelSites,type FuelKey} from './fuel-places';
import { marredpallySites, type MarredpallyKey } from './marredpally-places';
import moulaFootprints from './moula-rail-footprints.json';
import { showroomSites, type ShowroomKey } from './showroom-places';
import { decemberLandmarkSites, type DecemberLandmarkKey } from './december-landmark-places';
import { myHomeAbhra } from './my-home-abhra-places';
import { raidurgVenueSites, type RaidurgVenueKey } from './raidurg-venue-places';

import { hillsPublicSites, type HillsPublicSiteKey } from './hills-public-sites-places';

import { jubileeVenues, type JubileeVenueKey } from './jubilee-venue-places';

import { tradingSites, type StreetKey } from './commercial-places';
import { frontageSites, type FrontageKey } from './minister-road-places';
export type CitySiteKey = 'keshav-engineering'|'keshav-smarak'|TownshipKey|HighRiseKey|CentralDistrictKey|NorthDistrictKey|`ecil-area:ed-${EastDistrictKey}`|WestDistrictKey
  |NorthAvenueKey|`ecil-area:ea-${EastAvenueKey}`|`jubilee-venue:wa-${WestAvenueVenue}`
  |FuelKey|AnandbaghKey|KompallyKey|KbrNorthWestKey|KbrNorthEastKey|KbrSouthEastKey|KbrInfillKey|LunaWestKey|LunaCafeKey|LunaEastKey|NeighbourKey|BanjaraDiningKey|JubileeDiningKey|IndustrialWorksKey|ActiveSportsKey|SmallWorksKey|LocalHallKey|AcademyKey|FactoryKey|EstateKey|FrontageKey|StreetKey|'mind14'|InfillKey|CityLifeKey|JubileeVenueKey|HillsPublicSiteKey| 'bhooja'|'tombs'|'fort'|'palace'|'museum'|'zoo'|'iskcon'|'stadium'|'parade'|'club'
  |'my-home-abhra'|'ktm-showroom'|'ramalayam'|'durgam-waterfront'|'sanjeevaiah-park'|'sunnam-cheruvu'|ShowroomKey|MarredpallyKey|InorbitKey|DecemberLandmarkKey|WestDiscoveryKey|TenHeritageKey|TenPublicKey|IcrisatKey|NampallyKey|LakdikapulKey|EastCorridorKey|AocKey
  |'moula'|'qadam'|'cantonment-siding'|'moula-diesel-yard'|'moula-emu-yard'|'falak'|'kohenur'|'hyatt'|'kbr'|HotelSiteKey|'vihara'
  |OsmaniaKey|OsmaniaCampusKey|UohCampusKey|'st-francis'|IiitCampusKey|ManuuCampusKey|ManuuNeighbourhoodKey|'mahindra'|'osmania'|'osmania-library'|'osmania-law'|'osmania-landscape'|'mah-laqa-bai'|'iiit'|'uoh'|'jntuh'|'manuu'|'malla'|'bits'|'anurag'|'concu'
  |BanjaraHillKey|KbrPerimeterKey|TechPrecinctKey|GudimalkapurKey|RaidurgAreaKey|RaidurgVenueKey|RaidurgDevelopmentKey|HitecCampusKey|RaidurgWalkKey|BanjaraLandmarkKey|JubileeLandmarkKey|GvkSurroundsKey|NanakramgudaSurroundsKey|FinancialPrecinctKey|OuterDistrictKey|EcilAreaKey|SainikpuriEducationKey
  |SkylineKey|HitecFillKey|DistrictHeritageKey|WesternAndStationKey|LakesideAndCityKey|EasternAndIsbKey|DistrictKey|SecunderabadKey|OldCityKey|SurveyedLandmarkKey|VenueKey|BusSiteKey|FringeKey|NeighbourhoodKey|OuterKey|MetroNearbyKey|MusiKey|MetroStreetKey|BlueMetroKey|EastMetroKey|WestMetroKey|RajKey|GundlaKey|WesternCourtKey|YamjalBeltKey|SathamraiKey|ShamshabadBeltKey|KattedanKey|FreightKey|MadhapurKey|ParadiseRowKey|BazaarRowKey|MgWestKey|MarriottQuarterKey|`ranigunj:${string}`|`sagar:${string}`|'iil-gachibowli'|'tcs-synergy'|BowenpallyKey|RaamKey|SuchitraKey|TrimulgherryKey|KompallyMoreKey|KotiAbidsKey|NizampetKey|WorkyardKey|MahindraSurroundsKey|KukatpallyKey|KukatpallyLandmarkKey|IndustrialLandmarkKey|InfrastructureKey|RequestedLandmarkKey|LowerTankBundKey|WaterfrontKey|SaroornagarKey|SoutheastKey|SouthNeighborhoodKey|SaidabadKey|GachibowliSportsKey|HitexApproachKey|WestLandscapeKey|AdditionalHeritageKey|AdditionalCivicKey|KhajagudaBuildingKey|AlwalKey|CantonmentKey|BolarumGroundKey|YapralKey|NeredmetKey|DistrictArtKey|WestCampusKey|HeritageAdditionKey|NewLandmarkKey|NeighborhoodLandmarkKey|PrecinctKey|SainikpuriAvenueKey|EastLaneKey|HeritageLaneKey|MarketLaneKey|CinemaDistrictKey|ShrineDistrictKey|RecreationDistrictKey|GardenDistrictKey|RidingKey|RaoKey|HighStreetKey|WestRetailKey|MidRetailKey|EastRetailKey;

export type CitySite = {
  key: CitySiteKey;
  id: string;
  artworkSiteId?: string;
  /** Physical host when the label and the navigation target stream separately. */
  labelHostId?: string;
  name: string;
  category: string;
  center: MapPoint;
  pin?: MapPoint;
  offsetLabel?: boolean;
  /** Outline in map coordinates for shared or non-prismatic artwork. */
  labelRoof?: MapPoint[];
  span: number;
  angle: number;
  polar?: number;
  lift: number;
  radius: number;
  detailSpan?: [full:number,hidden:number];
  importance?: number;
  labelSpan?: number;
  labelText?: string;
  labelRequiresModel?: boolean;
  campusLabel?: {switchSpan:number;kind:'campus'|'building';text:string};
  clearTrees?: [number,number,number,number];
  fact: string;
  aliases?: string[];
  footprintIds: string[];
  footprintHeights?: number[];
};

export const citySites: CitySite[] = [
  ...townships,
  ...highRiseSites,...centralDistrictSites,...northDistrictSites,...eastDistrictSites,...westDistrictSites,
  ...northAvenueSites,...eastAvenueSites,...westAvenueSites,
  ...anandbaghSites,
  ...kompallySites,
  ...factorySites,
  ...kbrNorthWestSites,
  ...kbrNorthEastSites,
  ...kbrSouthEastSites,
  ...kbrInfillSites,
  ...lunaWestSites,
  ...lunaCafeSites,
  ...lunaEastSites,
  ...jubileeDiningSites,
  ...banjaraDiningSites,
  ...neighbourSites,
  ...industrialWorksSites,
  ...activeSportsSites,
  ...smallWorksSites,
  ...localHallSites,
  ...academySites,
  ...estateSites,
  ...frontageSites,
  ...tradingSites,
  ...campusInfill,
  ...cityLifeSites,
  ...abidsShopSites,...southTenants,
  ...showroomSites,...ridingSites,...raoSites,...highStreetSites,
  ...westRetailSites,...midRetailSites,...eastRetailSites,
  ...hillsPublicSites,
  ...jubileeVenues,
  {key:'cantonment-siding',id:'cantonment-siding',name:'',category:'Secunderabad · Railway siding',
    center:[600,-662],span:62,angle:.73,lift:.36,radius:26,detailSpan:[82,146],
    fact:'',footprintIds:[],clearTrees:[591,-682,609,-644]},
  {key:'moula-diesel-yard',id:'moula-ali-diesel-loco-shed',name:'Moula Ali Diesel Loco Shed',category:'Moula Ali · Railway maintenance',
    center:[887.2,-409.4],pin:[895.5,-409.4],span:65,angle:-.88,polar:.76,lift:.5,radius:37,
    importance:4,detailSpan:[83,147],labelSpan:172,footprintIds:moulaFootprints.diesel,
    aliases:['Moula Ali Loco Shed','MLYD','Moula Ali Diesel Yard','SCR Diesel Loco Shed'],
    fact:'Moula Ali has been keeping diesel trains on the move since 1984, when South Central Railway opened this workshop.'},
  {key:'moula-emu-yard',id:'moula-ali-emu-car-shed',name:'Moula Ali EMU Car Shed',category:'Moula Ali · Railway maintenance',
    center:[991.1,-461.8],pin:[985.9,-465.9],span:66,angle:-.51,polar:.78,lift:.5,radius:41,
    importance:4,detailSpan:[84,151],labelSpan:172,footprintIds:moulaFootprints.emu,
    aliases:['MMTS EMU Car Shed','Moula Ali MMTS Car Shed','MLY EMU shed'],
    fact:'Where do the suburban trains go for a check-up? This shed was built for Hyderabad’s MMTS fleet.'},
  {key:'sanjeevaiah-park',id:'sanjeevaiah',name:'Sanjeevaiah Park',category:'Hussain Sagar · Lakefront park',
    center:[111.94,-303.38],pin:[109.70,-306.83],span:100,angle:.48,polar:.87,lift:.45,radius:59,
    detailSpan:[118,208],labelSpan:440,importance:4,
    fact:'The park takes its name from Damodaram Sanjeevaiah. You can find his memorial along the waterfront.',
    aliases:['Sanjivaiah Park','Sanjivayya Park','Sanjeeviah Park','Bamboo Garden','Cactus Garden','Rock Garden Sanjeevaiah Park','Rose Garden Sanjeevaiah Park','Butterfly Garden Sanjeevaiah Park','Maze Garden Sanjeevaiah Park'],
    footprintIds:['2a339996-75cf-4edd-9704-5a868b30fda0','1d85e91b-2469-4fd5-824f-0fb18897732a'],footprintHeights:[.62,.42],
  },
  {
    key:'durgam-waterfront',id:'durgam-cheruvu-waterfront',name:'Durgam Cheruvu Walkway',category:'Lakeside park · Sailing',
    center:[-796.5,-290.5],pin:[-804.82,-345.7],span:128,angle:.23,polar:.79,lift:0,radius:72,
    detailSpan:[149,240],importance:1,labelSpan:185,
    fact:'On the Doctor’s Colony shore, the Water School teaches people to sail small boats called dinghies.',
    aliases:['Durgam Cheruvu Walking Track','Durgam Cheruvu Lakefront Park','Secret Lake Park','Water School','Yacht Club of Hyderabad'],
    footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'durgam-cheruvu-boating-club',
    name:'Durgam Cheruvu Boating Club',category:'Madhapur · Boating',center:[-780.15,-319.55],
    pin:[-780.66,-318.59],span:12.5,angle:-.61,polar:.83,lift:.5,radius:4,labelSpan:125,
    fact:'The boarding pontoon and the sailing dock share the sheltered Doctor’s Colony bank, north of the cable bridge.',
    aliases:['Durgam Cheruvu Boating Point','Secret Lake Boating'],footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'durgam-cheruvu-view-point',
    name:'Durgam Cheruvu View Point',category:'Madhapur · Lake overlook',center:[-782.53,-323.53],
    pin:[-782.68,-323.55],span:11,angle:-.71,polar:.82,lift:.31,radius:4,labelSpan:86,
    fact:'The path loops around a square basin beside the boating club, with views across the water towards Inorbit Mall.',
    aliases:['Durgam Cheruvu Viewpoint','Secret Lake View Point'],footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'durgam-cheruvu-fountains',
    name:'Durgam Cheruvu Musical Fountains',category:'Lakefront Park · Light show',center:[-781.16,-340.14],
    span:10.5,angle:1.47,polar:1,lift:1.62,radius:4,labelSpan:110,
    fact:'The northern fountain sits off the park beside LastHouse. Switch to Night to see its coloured jets and reflections.',
    aliases:['Durgam Cheruvu Water Fountains','Durgam Cheruvu Light Show'],footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'durgam-cheruvu-west-fountain',
    name:'Durgam Cheruvu West Fountain',category:'Secret Lake · Light show',center:[-823.89,-263.48],
    span:14,angle:-.16,polar:.92,lift:1.62,radius:4,labelSpan:102,
    fact:'This floating fountain extends out from a wooded point along the western walking track.',
    aliases:['Durgam Cheruvu Southern Fountain'],footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'durgam-cheruvu-rock-viewpoint',
    name:'Durgam Cheruvu Hill View Point',category:'Rai Durg · Granite ridge',center:[-842.36,-244.1],
    pin:[-843.9,-243.1],span:24,angle:-.75,polar:.9,lift:3.2,radius:5,labelSpan:98,
    fact:'Granite outcrops break through the woodland on the hillside above the southwestern shore.',
    aliases:['Durgam Cheruvu Rock Viewpoint'],footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'durgam-cheruvu-katta-maisamma-temple',
    name:'Durgam Cheruvu Katta Maisamma Temple',category:'Madhapur · Temple',
    center:[-810.91,-232.17],span:3.55,angle:-.36,polar:.98,lift:.53,radius:1.15,labelSpan:42,
    fact:'A short path leads through the trees to a painted shrine on the south bank. Flower garlands frame the entrance.',
    aliases:['Katta Maisamma Temple Durgam Cheruvu','Durgam Cheruvu Katta Mysamma','Katta Maisamma Gudi'],footprintIds:[],
  },
  {
    key:'durgam-waterfront',artworkSiteId:'durgam-cheruvu-waterfront',id:'masjid-e-qutub-shahi-durgam-cheruvu',
    name:'Masjid-e-Qutub Shahi',category:'Durgam Cheruvu · Mosque',
    center:[-811.84,-235.75],pin:[-812.29,-236.61],span:6.35,angle:1.15,polar:.93,lift:.91,radius:2.25,labelSpan:54,
    fact:'The mosque sits close to the water where the southern walking track bends around a rocky point.',
    aliases:['Durgam Cheruvu Mosque','Masjid e Qutb Shahi Madhapur','Qutub Shahi Masjid Durgam Cheruvu'],footprintIds:[],
  },
  {
    key:'bhooja',id:'my-home-bhooja',name:'My Home Bhooja',category:'HITEC City · Residences',
    center:[-933.55,-299.6],span:46,angle:2.91,lift:12.5,radius:28,
    fact:'The residential blocks surround a long central garden, with Club Luxe at the north end and courts at the south.',
    aliases:['My Home Bhuja','Club Luxe'],
    footprintHeights:[11.6,11.6,11.6,11.6,11.6,11.6,2.6,1.2,.65],
    footprintIds:['d33bf5f6-438d-41f4-88e8-f852942c0414','70b46e4f-8a66-4451-b74e-61915353c8cc','c00082b9-e086-4e12-b3eb-530052d944ee',
      '47667cdc-2d43-4339-ad3c-8e03232f7180','d1c7f694-7fa5-4fba-82b2-eae7640ee150','ef827a0a-5f56-4aed-ab9c-03c228728fb5',
      'e2af8156-ee27-4586-904f-17a6bccbca6c','523e0d8d-8b6c-4bab-a28a-5e2da92ba0c3','580add56-1ca2-4e8b-a52e-d33646b58ec9'],
  },
  {
    key:'tombs',id:'qutb-shahi-tombs',name:'Qutb Shahi Tombs',category:'Heritage park',
    center:[-735,109.5],pin:[-743.95,120],span:97,angle:-.63,lift:4.2,radius:56,
    fact:'The stepwells do more than frame the tombs. Rainwater collected in them helped bring the historic gardens back.',
    aliases:['Qutub Shahi Tombs','Qutb Shahi Heritage Park','Seven Tombs','7 Tombs'],
    footprintIds:['a0c81ca0-5f19-4265-bc9d-3d0a8d1fe0ec','31962802-61e8-4682-8693-fe88f6f1ca93','2e3f2fae-bca7-4fe8-90ff-439e36e43550',
      '725cde95-8330-4fbf-898c-08c3f3a87883','482d61c6-ec81-4cf0-837f-2340c138448b','69665e39-5aac-4fb2-b262-89e2b31a9d1c',
      'b924b0cc-ebb9-4b00-84d8-97da37b0722e','ff58c0b8-0e33-4c1b-a486-6bedb31bf001','c5fbb240-12cb-4900-8a63-5f85f977a5b3',
      '13bba02a-2cc7-49ba-8461-b9da3e8e68eb','c2eb13f8-b095-4699-8300-0f1444509744','d55ef099-29eb-4a6c-91a5-a06725902818',
      'bafbe274-6ce7-4116-89a7-2d2aa233e8d2','a31236f9-90d1-4016-81d6-405750d114e0','f2470332-8361-4e2b-bfbc-c424db90b21a',
      // Generic footprints for the excavated rooms, great mosque and four well enclosures.
      '988a0e67-bb17-4d64-b5c0-8b0cfefab354','1fde490a-4ba2-4c93-a594-62df0073ec84','fc8d6783-a0df-4282-a2a0-ae7d6f8a7d75',
      '00069370-3b36-465f-aaa6-a684733e6a75','8a568d63-e938-4d5e-8565-fbc917be23d9','6811de2a-8fc9-4852-b909-ef1fc33b189b',
      '05dbb55a-6031-446f-aef2-3951f99ecf6e','18d2696d-cf91-4f8c-a063-b479eacd503a','48ddbb5c-2c5d-446e-a0f5-e481e0a72a8d',
      '577363c2-c90a-44ca-a541-cf9268601128','bbb33083-60ad-4317-afaa-b0395292da37','5694e4b2-7a45-44e0-bfe3-3f65bbf49ce2',
      'b560c15f-fd2a-4992-b6a6-920ff28d560f','518420d0-6ff0-49ec-99e1-87a27eccadb1','02798703-5912-48e0-b47d-6f3f61214b5e',
      '628b1621-74de-4b50-abb2-0d6e10bb5fd5','85a10ea1-7bec-4acd-b53c-e1283d79813d','cbe1e064-8f23-422c-a56f-e16f8e52c098','a7604ac0-d678-42c4-b3ce-d55b5727354d',
      '13f74227-e75e-44e9-b6c9-a1c24806552e','add3f1ca-6e55-455e-aaea-e8ce8875f633','cf0b447a-a166-494a-9683-d5f09a6e132e',
      '0b9688d7-b243-4f89-9259-62ea8bfeb8ef','5d0c0551-3ce6-4918-a2e3-139fa72c2291'],
  },
  {
    key:'fort',id:'golconda',name:'Golconda Fort',category:'Heritage site',
    center:[-680,242],pin:[-699.5,245.4],span:111,angle:1.05,lift:2.6,radius:122,detailSpan:[184,401],
    fact:'Clap under the entrance dome in just the right spot and someone at the top of the fort can hear it.',
    aliases:['Golkonda Fort','Bala Hissar','Bala Hisar','Golconda'],
    footprintIds:['e1f1fd4c-0011-48be-8358-df86f97bbeaf','10c71d04-4e07-47cd-8e44-74681a825cf6','3425c4d9-a156-4bd7-a471-e91c3cde671a',
      '0f624816-585a-483f-83bb-743c5fbcc564','9ea8060e-b64d-415b-a120-444f3745d3c3','2bfcee11-1afc-4546-aa7e-4d44a7755619',
      'fa5f6804-76b8-40bb-8bae-c38d8e75bff7','4fb82984-896d-4a22-93f3-009790e8cd13','200a0f36-aa8f-4d7a-bdb4-7c41fbe240ed',
      '96ab5adf-8453-434e-a614-7a050c4a85bd','8aa87ed9-9293-45dd-a2ec-4d22148af5db','9a199a21-91cf-4f20-99f6-0c041e2679c1',
      '31db4c6a-bb33-46ec-b866-73299e29434a',...golcondaCourtFootprints],
  },
  {
    key:'fort',id:'bala-hissar-baradari',artworkSiteId:'golconda',name:'Bala Hissar Baradari',category:'Golconda Fort · Pavilion',
    center:[-700.02,245.32],span:15,radius:4,angle:1.18,lift:2.4,labelSpan:37,footprintIds:[],
    aliases:['Bala Hisar Baradari','Balahisar Baradari'],
    fact:'By the time you reach this breezy pavilion, you’ve climbed hundreds of steps from the entrance below.',
  },
  {
    key:'fort',id:'nagina-bagh',artworkSiteId:'golconda',name:'Nagina Bagh',category:'Golconda Fort · Garden',
    center:[-668.52,224.74],span:14,radius:5,angle:.38,lift:.14,labelSpan:39,footprintIds:[],
    fact:'On the way up to the citadel, pause here and look back at the neat garden squares beside the entrance.',
  },
  {
    key:'fort',id:'rani-mahal-golconda',artworkSiteId:'golconda',name:'Rani Mahal',category:'Golconda Fort · Courtyard',
    center:[-673.13,252.95],span:7.9,radius:3.3,angle:-1.47,lift:.08,labelSpan:30,footprintIds:[],
    aliases:['Golconda light and sound show','Golconda laser show'],
    fact:'Come back in Night mode to take a seat at the fort’s light show. The real show tells the story of Golconda in three languages.',
  },
  {
    key:'palace',id:'chowmahalla-palace',name:'Chowmahalla Palace',category:'Old City · Palace',
    center:[70.3,526.3],pin:[73.35,513.14],span:44,angle:2.82,lift:.7,radius:33,clearTrees:[63.2,507.1,76.1,555.4],
    fact:'The name gives away the count. Chowmahalla means four palaces, and all four share the southern courtyard.',
    aliases:['Chowmohalla Palace','Khilwat Mubarak','Chowmahallat'],
    footprintIds:['1bfdead7-55dd-427f-bdf9-fa919038a71e','9242a627-fb43-46e1-b83b-6ca99471beab','8dc53a79-7829-45fd-be2e-ea27b2f29e74',
      '97958984-28a2-4bd0-9e49-b503a0644929','f819f672-f945-489f-8454-28cc0ffb7265','b6b82194-be1f-4966-8a1b-77997ea340a3',
      '19fb1452-581e-49e7-b9aa-cd4c6c8366be',...palaceReplacedAnnexes],
  },
  {
    key:'museum',id:'salar-jung-museum',name:'Salar Jung Museum',category:'Dar-ul-Shifa · Museum',
    center:[163.7,372.9],span:35,angle:-2.48,lift:3.2,radius:19,
    fact:'On the hour, a tiny figure steps out of the museum’s musical clock to strike a gong. At noon it strikes twelve times.',
    aliases:['Salarjung Museum','Salar Jung'],
    footprintIds:['6d494ee9-1eb1-4899-9c6c-e3f209bedebf','e392f8c4-bea3-4514-b33b-b3f573b9f07c','381b9113-36c4-42b5-9594-ca97ada24222'],
  },
  {
    key:'zoo',id:'nehru-zoological-park',name:'Nehru Zoological Park',category:'Bahadurpura · Zoo',
    center:[-209,603],pin:[-165,599],span:158,angle:.67,lift:2.6,radius:105,
    fact:'The zoo has its own miniature railway. For a closer look at the lions, visitors ride in a bus with a cage around it.',
    aliases:['Nehru Zoo','Hyderabad Zoo','Zoo Park','Mir Alam Tank Zoo'],
    footprintIds:[
      'e00434d6-fa4a-47ab-b304-4720bbff0a1b',
      '870ab8c5-2431-422b-a1a7-573279cc2431',
      '9b8db1fb-bf02-45e6-8715-7be6261f3b66',
      '1bd4b960-cb24-4e43-90b8-cd2d4d3ca44a',
      '42b97045-e354-45de-9380-038246cb0bf7',
      '5bab4a71-550a-4435-9aa0-ec72a2a80dc6',
      '66c8498d-8591-47cf-b93d-61693a97ddf0',
      '87b078d4-ab0c-4f09-891e-adf2789c2694',
      '336b14be-535c-42fa-abf1-6357807a9441',
      '907d9074-5e38-41f1-8450-99225adf72ae',
      '08fab64d-a022-455b-ad33-7ad789f978d5',
      'aa7f59b4-a850-4f77-b5ce-cec5691e7c03',
      '7b26221c-6ce7-47bc-8c0d-2d968aa14875',
      'f66f7ed0-59e7-4d1d-9cd7-13dcff21c077',
      'dd096c9f-a018-4da6-adc8-b9d97374d63a',
      '942993f7-9d89-4838-a89e-24240ba0bae8',
      '0875871f-1696-4127-93da-632709e9b2a4',
      '4d4402f1-17d6-451b-b11e-b4e8d7238495',
      'ec000a97-59e7-4963-af1b-d0068f8d08ed',
    ],
  },
  {
    key:'iskcon',id:'iskcon-secunderabad',name:'ISKCON Secunderabad',category:'St John’s Road · Temple',
    center:[429.75,-412.56],span:18,angle:1.16,lift:1.53,radius:11,clearTrees:[425.5,-416.4,432,-408.55],
    fact:'Sri Sri Radha Gopinath Mandir sits on St John’s Road near Sangeet Crossroads.',
    aliases:['Sri Sri Radha Gopinath Mandir','Hare Krishna Land Secunderabad','ISKCON Temple Secunderabad','Sangeeth ISKCON','Sangeeth bus stop'],
    footprintIds:['88a4ae06-be9f-4646-8b85-ae024f416abe','8618c462-cac8-4c0b-bee9-68d1c24fecff'],
  },
  {
    key:'stadium',id:'rajiv-gandhi-cricket-stadium',name:'Rajiv Gandhi International Cricket Stadium',category:'Uppal · Cricket',
    center:[907.7,-17.5],span:53,angle:.32,lift:4.5,radius:25,clearTrees:[894,-32,922,2.8],
    fact:'Ollie Pope scored 196 here in 2024, helping England beat India by just 28 runs in the Hyderabad Test.',
    aliases:['Uppal Stadium','Uppal Cricket Stadium','RGICS','Rajiv Gandhi Stadium'],
    footprintIds:[
      'c87b9f81-1d67-445b-89b5-824f7d590a2e',
      // Old sheds and net enclosures are rebuilt with the stadium grounds.
      'c357087e-f70e-4f04-9a89-120320df31c9','262419c9-13ad-41d8-b05a-25cc3e88988c','9abb8df0-076d-463d-8c0e-fed2f8b0c4c8',
      'd645197e-b1ef-40b6-b9ec-27c01aef574d','a2704f24-8ace-48ba-884f-8f0fb1f35858','9d8cc121-13b4-424a-941e-0072b6140e68',
      '7d57f50a-d782-48c8-9f4b-cbc594bc4a59','09c2cf89-db9e-4f3f-9b67-ae913cbf3100','a7a6c03f-2a97-4d8b-b842-7bef75aad74a',
      'f3593d0b-3322-47e5-8348-6ad933866b57','0d855db8-d8e2-46d3-8e73-b9f5ec54347c','9c277cc3-fb7b-4447-a833-ccc1b4bb8aa9',
      'ee8a5023-ad8a-4263-8d3c-70006f4cba5f','b6187dcd-2d32-427f-964a-c5b85b495acd','8674403e-f8c6-4c84-a32d-443e39999de3',
    ],
  },
  {
    key:'parade',id:'parade-grounds',name:'Parade Grounds',category:'Secunderabad · Open grounds',
    center:[289,-454.1],pin:[301,-444.3],span:107,angle:.15,lift:2.1,radius:53,
    fact:'Come Sankranti, kite flyers from around the world fill the sky above the parade ground.',
    aliases:['Parade Ground Secunderabad','Gen Krishna Rao Parade Ground'],
    footprintIds:[],
  },
  {
    key:'club',id:'country-club-begumpet',name:'Country Club, Begumpet',category:'Uma Nagar · Club',
    center:[-82.5,-357.8],pin:[-83.7,-357.2],span:24,angle:-2.89,lift:2.7,radius:11,
    fact:'The Begumpet clubhouse has a triple-arched entry, a tiled gable roof, and gardens leading to the pool terrace.',
    aliases:['Country Club Begumpet','Country Club Hospitality and Holidays'],
    footprintIds:['e4724e68-c343-4b78-996a-3a5ea871de68','a4cc82c1-a481-4343-aee8-49f60637f6cb','ae11f624-94e5-41a5-aa85-29510835bec3'],
  },
  {
    key:'qadam',id:'koh-e-qadam-e-rasool',name:'Koh e Qadam-e-Rasool',category:'Moula Ali · Hilltop shrine',
    center:[957.31,-648.25],span:29,angle:.42,polar:.86,lift:1.38,radius:24,
    detailSpan:[70,138],labelSpan:165,importance:4,clearTrees:[955.8,-650.3,959.8,-647.1],
    aliases:['Koh-e-Qadam-e-Rasool','Qadam e Rasul','Kadam Rasool','Kohe Qadam Rasool','Qadam e Rasool SAWAW'],
    fact:'Across from Moula Ali, this lower hill takes its name from a tradition that relics of the Prophet were brought here in the time of the Nizams.',
    footprintIds:['864fd2aa-d9fc-43b7-a2fe-5554c19067cb','d6b1e6d1-0177-46ea-8e3d-a014c47d027c','5e954be8-fd5f-4037-903e-c2834b5e6b43',
      '143b5c89-16fc-46d6-8da6-21ae01ec30f0','187e9611-ab38-48d1-a864-2aa9ee36fbcc'],
    footprintHeights:[.76,.32,.33,.4,.24],
  },
  {key:'moula',artworkSiteId:'moula-ali-dargah',id:'masjid-e-khamargah',name:'Masjid e Khamargah',category:'Moula Ali · Mosque',
    center:[979,-687.44],span:13,angle:.26,lift:.84,radius:3,importance:2,labelSpan:39,footprintIds:[],
    aliases:['Masjid-e-Khamargah','Masjid e Khaimargah'],
    fact:'The shady path beside the parking area leads to this mosque below the long climb to the dargah.'},
  {key:'moula',artworkSiteId:'moula-ali-dargah',id:'ashoor-khana-abul-fazlil-abbas',name:'Ashoor Khana e Abul Fazlil Abbas',category:'Moula Ali · Ashurkhana',
    center:[980.75,-702.26],span:15,angle:.17,lift:.86,radius:3,importance:2,labelSpan:44,footprintIds:[],
    aliases:['Ashurkhana Abul Fazl Abbas','Ashoor Khana Abbas'],
    fact:'Just below the summit stairs, a side path crosses the bare rock to this small shrine tucked among trees.'},
  {
    key:"moula",id:"moula-ali-dargah",name:"Moula Ali Dargah",category:"Malkajgiri · Hilltop shrine",
    center:[975,-701],pin:[974.2,-709.06],span:44,angle:0.78,lift:4.1,radius:30,
    fact:"The climb to this Qutb Shahi shrine takes you up a single granite hill, with a succession of gateways along the way.",
    aliases:["Maula Ali Dargah","Moulali Dargah","Moula Ali Hill"],
    clearTrees:[969.4,-713.1,983.5,-684.4],
    footprintHeights:[1.65,0.65,0.68,0.44,0.55,.4,.4,.4,.42,.68,.33,.63,.4,.67,.55,.4,.45,.42,.42,.32,.35,.3,.33,.37],
    footprintIds:[
      "c50e03de-63cd-4019-b109-34468eab691b","e2b6db32-0f9d-4e0a-ba9a-8e5021454b6a","adc9913e-bdf2-4486-9fc1-1d9ffbb4ee65",
      "495dc219-65f8-4c04-99a3-72fe2ec8626e","b6dcd8e5-4016-4736-b10d-0f51cef9276b",
      "68a24126-ad89-446a-90fb-4ae27bd2b207","d35c8236-5a57-45fd-9634-b8744dc907c6","88975c9b-991f-4fd8-8a5e-7e77bec66a7a",
      "444c0228-e8fd-4e62-ad38-d6a812c6fc0e","f6d29c9d-eebf-4d4d-86ac-d9d0fc9bd07e",
      "e870bc38-bc58-4f01-9d98-e0fc74cb27ef",
      "3a85a84a-f584-4896-80a8-6d023aa56829","5db20776-a4e0-41db-b308-88332868da60",
      "e38577c4-85a0-48e3-87c9-392929714bd7","c7db1221-da0a-4d7f-895f-1adc4fba1e92","17175386-03d4-4ed1-8807-0c4c890a077e",
      "820f69c4-897e-4b94-88b7-be4ed72adcc7","0f2aefb5-1f24-4c78-9436-da96509f74f7","3cb4e78a-3eee-4cf4-81e5-068496c2ec32",
      "5c8ba427-2aeb-42d1-9bca-60a953a791c6","40398c9c-0ac3-4be6-a7ca-e645311954dd","334d6c94-0fb8-4810-acc6-fa3480d8afad",
      "65f0fb8b-c02a-4f8c-83fc-092c3e43370f","222be47b-9317-4327-9c28-94ffb63fc68e",
    ],
  },
  {
    key:"falak",id:"taj-falaknuma-palace",name:"Taj Falaknuma Palace",category:"Falaknuma · Palace",
    center:[18.4,819.0],pin:[26.7,815.3],span:67,angle:2.66,lift:3.4,radius:69,detailSpan:[110,189],
    clearTrees:[14.45,812.5,31.1,835.3],
    fact:"King George V and Queen Mary were among the guests entertained at the palace’s Gol Bungalow.",
    aliases:["Falaknuma Palace","Taj Falaknuma","Mirror of the Sky"],
    footprintHeights:[2.1,.62,.7,...falaknumaMapCorrections.heights],
    footprintIds:[
      "8172c720-29aa-4dea-b81c-7658365b88b1","cc5390f8-2fd3-4682-9b19-578e69d3b8d5","362ca10a-6bd5-466b-843a-83d83e862931",
      ...falaknumaMapCorrections.ids,
    ],
  },
  {
    key:"kohenur",id:"itc-kohenur",name:"ITC Kohenur",category:"Durgam Cheruvu · Hotel",
    center:[-848.6,-304.8],pin:[-848.5,-303.9],span:28,angle:0.75,lift:4.2,radius:13,
    fact:"The hotel borrows more than its name from the Koh-i-Noor. The angled walls echo the facets of a cut diamond.",
    aliases:["ITC Koh-i-Noor","ITC Kohinoor","Kohenur Hotel"],
    footprintHeights:[5.35,.89,.18,.29,.29],
    footprintIds:[
      "86d59b32-b793-4edb-97f6-602eb3f9feb3","49c129f6-3474-4c6c-bce9-86cd3b29aa1e",
      "cc806e21-57ea-4ef9-a124-ec2ff0da86b2","6b7fda8e-9c00-4c35-b4d1-da1c6f465ae4","9c64d156-f04c-4a72-838d-2c54dd95dceb",
    ],
  },
  {
    key:"hyatt",id:"park-hyatt-hyderabad",name:"Park Hyatt Hyderabad",category:"Banjara Hills · Hotel",
    center:[-375.3,-219.7],span:19,angle:.30,polar:1.22,lift:2.65,radius:13,
    fact:"The sculpture in the atrium seems to float on water. A thin platform of reflective steel creates the illusion.",
    aliases:["Park Hyatt","Hyatt Banjara Hills"],
    footprintHeights:[3.2],
    footprintIds:[
      "abee0526-f8ad-4e21-b833-6d8a9b9313e6",
    ],
  },
  {
    key:"kbr",id:"kbr-national-park",name:"KBR National Park",category:"Jubilee Hills · Urban forest",
    center:[-482,-168],pin:[-474.25,-171.20],span:175,angle:0.64,lift:0,radius:113,
    fact:"Peacocks roam what were once the grounds of Chiran Palace, now a national park in the middle of Jubilee Hills.",
    aliases:["KBR Park","Kasu Brahmananda Reddy National Park","Chiraan Palace","Chiran Palace"],
    footprintHeights:[1.1],
    footprintIds:[
      "5855a734-ad15-470c-8b4c-071acddca834",
    ],
  },
  ...hotelSites,
  {
    key:"vihara",id:"mahabodhi-buddha-vihara",name:"Mahabodhi Buddha Vihara",category:"Mahendra Hills · Monastery",
    clearTrees:[596.3,-485.9,605.6,-477.65],center:[600.92,-481.66],pin:[602.7,-482.5],span:18,angle:.73,lift:2.5,radius:12,
    fact:"The hillside monastery has an Amaravati-inspired sandstone stupa, a vaulted shrine hall, and a Bodhi tree on a raised platform.",
    aliases:["Mahabodhi Vihara","Ananda Buddha Vihara","Anandavihara","Mahendra Hills Buddhist Temple"],
    footprintHeights:[1.39],
    footprintIds:[
      "96a56f81-7c48-4d59-b5f7-577287502a14",
    ],
  },
  ...campusAndAvenueSites,
  ...osmaniaExpansionSites,
  ...osmaniaCampusInfill,
  {key:'mah-laqa-bai',id:'mah-laqa-bai-tomb',name:'Mah Laqa Bai’s Tomb',category:'Moula Ali · Garden tomb',
    center:[1005.33,-678.18],pin:[1005.57,-678.35],span:15,angle:.50,polar:1.01,lift:.27,radius:8,
    detailSpan:[35,63],labelSpan:104,importance:4,
    fact:'Urdu poet Mah Laqa Bai Chanda rests beside her mother in a garden that still bears her name, Chanda Bagh.',
    aliases:['Mah Laqa Bai Chanda','Mah Laqa Bai Tomb','Chanda Bibi Tomb','Chandabagh Masjid','Mah Laqa Bai Garden Tomb'],
    footprintIds:['edeadaa9-0a6d-4051-a290-e74d6d1bb806','b0810565-6879-4855-a6dc-204b68197315',
      'f42e875b-cb13-4613-ab5b-7b60216f72be','893a9bfa-4222-43f2-b05e-915b390c9ca1'],
    footprintHeights:[.61,.68,.70,.53],
  },
  ...westCampusSites,
  ...uohCampusSites,
  ...iiitCampusSites,
  ...manuuCampusSites,
  ...manuuNeighbourhoodSites,
  ...skylineSites,
  ...hitecFillSites,
  ...districtHeritageSites,
  ...westernAndStationSites,
  // Preserve the Building 14 link and card while using the Optum model for both.
  {key:'mind14',id:'mindspace-building-14',artworkSiteId:'optum-mindspace-14',name:'Mindspace Building 14',
    category:'HITEC City · Offices',center:[-868.84,-356.04],span:32,radius:12,angle:.36,lift:4.24,
    aliases:['Raheja Mindspace 14','Building 14 Mindspace'],footprintIds:[],
    fact:'Optum occupies several floors of Building 14 in Raheja Mindspace.'},
  ...lakesideAndCitySites,
  ...easternAndIsbSites,
  ...alwalSites,
  ...cantonmentSites,
  ...bolarumGroundSites,
  ...yapralLandmarks,
  ...neredmetSites,
  ...districtSites,
  ...secunderabadSites,
  ...secunderabadLocalLandmarks,
  ...oldCitySites,
  ...musiSites,
  ...metroStreetSites,
  ...blueMetroSites,
  ...eastMetroSites,
  ...westMetroSites,
  ...rajSites,
  ...sagarWestSites,...sagarEastSites,...sagarSouthSites,
  ...ranigunjSites,
  ...marriottQuarterSites,
  ...mgWestSites,
  ...bazaarRowSites,
  ...paradiseRowSites,
  ...madhapurSites,
  ...westernCourtSites,
  ...yamjalBeltSites,
  ...sathamraiSites,
  ...shamshabadBeltSites,
  ...gundlaSites,
  ...kattedanSites,
  ...freightSites,
  ...synergySites,
  ...bowenpallySites,
  ...raamSites,
  ...suchitraSites,
  ...trimulgherrySites,
  ...kompallyMoreSites,
  ...kotiAbidsSites,
  ...nizampetSites,
  ...workyardSites,
  ...industrialLandmarks,
  ...infrastructureSites,
  sailingAnnexeSite,
  ...kukatpallySites,
  ...kukatpallyLandmarks,
  ...civicAndSchoolSites,
  ...decemberLandmarkSites,
  ...tenHeritageSites,
  ...tenPublicSites,
  ...icrisatSites,
  ...savedPlaceSites,
  ...venueSites,
  ...busSites,
  ...waterfrontSites,
  ...lakdikapulSites,
  ...eastCorridorSites,
  ...saroornagarSites,
  ...southeastSites,
  ...southNeighborhoodSites,
  ...saidabadSites,
  ...gachibowliSportsSites,
  ...khajagudaBuildingSites,
  ...hitexApproachSites,
  ...westLandscapeSites,
  ...additionalHeritageSites,
  ...additionalCivicSites,
  ...lowerTankBundSites,
  ...outerSites,
  ...fringeSites,
  ...neighbourhoodSites,
  ...metroNearbySites,
  ...requestedLandmarks,
  {
    key:'keshav-engineering',id:'keshav-memorial-engineering-college',name:'Keshav Memorial Engineering College',
    category:'Kachawanisingaram · Engineering college',labelText:'KMEC',importance:3,labelSpan:191,
    center:[1672,95.35],pin:[1673.31,90.4],span:23,angle:-.154,lift:1.22,radius:19,clearTrees:[1661.2,88,1679.4,107.6],
    aliases:['Keshav Memorial Engineering College(KMEC)','Administration Block Kmec','KMEC'],
    fact:'KMEC faces the playing fields at Kachawanisingaram. The drive past the basketball court leads to the neighbouring Neil Gogte Institute of Technology.',
    footprintIds:[
      '47665ff9-b496-47ba-9d98-5d8472f79808',
      '17a0f299-038a-4080-a867-4aeb7e76378f',
      '7128a1e3-bc30-429c-97e2-98dca00aec90',
      '90be2f36-6d8f-4885-9d61-7d5fddc4015b',
      'ba38afe9-e962-4a45-8e82-c08b87963d8f',
      '5c49483e-329f-44a6-9efe-cae6d82a7bb4',
      'db9d011a-ef53-4bb8-8a3f-f3125852a4ab',
      'c6e82904-449f-4827-88c3-b3efd5d9a9c1',
      '1e6d65e5-7b8d-4d39-a4bd-a673f052a085',
      '8629defc-11c4-4501-8636-1e461bf10a70',
      '18581260-34f1-498d-a2a8-26fe0a15ff0c',
      '75434f36-910a-4f54-bf82-0406a2b66d7c',
      'c12f659c-5f65-471b-83b3-8cfe0a6b476a',
      '959ac78c-cb11-48f6-93bb-51fd2cd47151',
      '417124e4-c6fe-4432-b420-ee250817c098',
      '6f9e3efd-a091-40ab-94a0-3b58dff71930',
      'f8044504-d3a7-403b-bb33-3bfc7664d485',
      '9dce37e9-d9ee-4ccc-bb64-cdd6c2a2748e',
      '79c6fa61-8d1d-4a0d-8b1f-761f7d59587e',
      'b5e67467-53eb-4e86-91f3-5947f26ca69e',
      '0dbc8300-914a-429f-a0c1-9196d0c3bb66',
      'b71b5590-e2fa-4660-8369-0a8d82a0e86a',
      '523a2193-bd6f-424d-aa20-11e6f6dc814e',
      'd71c5cec-c406-4849-aefb-bc18ff5aa950',
      'c0fa2f9f-ed30-4e07-ab15-d383b1d65905',
      '61a674e7-30f0-4966-bfcf-4fa5938326d9',
      '64010e92-ff76-4be5-a497-14a3bc4d604f',
      '2666c042-c4b4-4f8b-b63d-8103ce5e8087',
      '20d7db15-c63c-4c69-b4b5-8d57f3c809ac',
      '5b3d026e-ebae-409d-a6fb-eb02bf03a18e',
      '2276d966-25d2-40b3-add9-9cec8177c1fe',
      '4c120203-7d68-40e1-8315-c903d2e8923d',
    ],
    footprintHeights:[1.06,1.06,1.46,1.46,1.46,.55,.56,...Array(25).fill(0)],
  },{
    key:'keshav-engineering',id:'neil-gogte-institute-of-technology',artworkSiteId:'keshav-memorial-engineering-college',
    name:'Neil Gogte Institute of Technology',labelText:'NGIT',category:'Kachawanisingaram · Engineering college',
    center:[1666.1,104.9],pin:[1666.1,105.7],span:14,angle:2.99,lift:1.61,radius:6.3,labelSpan:98,importance:3,
    aliases:['NGIT','Neil Gogte College','NGIT Uppal'],footprintIds:[],
    fact:'The open galleries of NGIT overlook a tree-lined loop drive. The workshop stands beyond the main gate, beside the shared canteen.',
  },{
    key:'keshav-smarak',id:'keshav-smarak-junior-college',name:'Keshav Smarak Junior College',
    category:'Barkatpura · Junior college',center:[325.33,129.16],pin:[325.3,128.35],angle:-2.63,span:6.45,lift:1.98,radius:4.3,
    importance:3,aliases:['KSJC','Keshav Smarak College Barkatpura'],detailSpan:[58,95],labelSpan:48,
    fact:'The junior college at Barkatpura Chaman is part of the Keshav Memorial Educational Society. It offers science and commerce courses.',
    footprintIds:['37d8e015-e386-4a00-8d9c-1931c2c77b1c','57ceb916-27b1-481c-845b-960ba800b1e6'],footprintHeights:[1.79,1.79],
  },
  {
    key:'requested-landmark:kmit',artworkSiteId:'kmit-narayanaguda',id:'kmics-narayanaguda',
    name:'Keshav Memorial Institute of Commerce and Sciences',labelText:'KMICS',category:'Narayanaguda · College',
    center:[274,75.17],pin:[274.12,78.14],span:14,angle:2.955,lift:1.42,radius:6,labelSpan:48,
    aliases:['KMICS','Keshav Memorial Institute of Commerce & Sciences'],
    fact:'The main college building faces a planted quadrangle with the law college on one side and the postgraduate block across the court.',
    footprintIds:[],
  },{
    key:'requested-landmark:kmit',artworkSiteId:'kmit-narayanaguda',id:'keshav-memorial-law-college',
    name:'Keshav Memorial College of Law',labelText:'KM College of Law',category:'Narayanaguda · Law college',
    center:[271.98,74.53],pin:[272.02,73.37],span:10,angle:1.265,lift:1.22,radius:4,labelSpan:26,
    aliases:['Keshav Memorial Law College','KMCL'],fact:'The long western wing looks into the courtyard of the educational society.',footprintIds:[],
  },{
    key:'requested-landmark:kmit',artworkSiteId:'kmit-narayanaguda',id:'sardar-patel-auditorium',
    name:'Sardar Patel Auditorium',category:'Narayanaguda · Auditorium',
    center:[272.56,82.97],span:11.6,angle:.07,lift:1.47,radius:5,labelSpan:48,
    aliases:['Sardar Patel Hall KMIT'],fact:'A statue of Sardar Patel stands at the columned entrance, facing the path from the sports ground.',footprintIds:[],
  },
  ...heritageAdditionSites,
  ...newLandmarkSites,
  ...neighborhoodLandmarks,
  ...precincts,
  ...eastLanes,
  ...heritageLanes,
  ...marketLanes,
  ...cinemaDistricts,
  ...shrineDistricts,
  ...recreationDistricts,
  ...gardenDistricts,
  ...sainikpuriAvenueSites,
  ...sainikpuriAvenueBlocks,
  ...marredpallySites,
  ...fuelSites,
  ...banjaraLandmarks,
  {key:'ktm-showroom',id:'ktm-banjara-hills',name:'KTM Banjara Hills',
    category:'Banjara Hills · Motorcycle showroom',
    center:[-389.02,-212.22],pin:[-388.78,-212.26],span:13,angle:.53,polar:1.215,lift:.61,radius:2.5,
    importance:2,labelSpan:44,detailSpan:[30,53],clearTrees:[-390.47,-213.02,-388.43,-211.15],
    fact:'Varun KTM’s showroom and service centre sits beside L.V. Prasad Eye Institute, on Banjara Hills Road No. 2. The glass showroom wraps around the corner beside Ramalayam.',
    aliases:['Varun KTM Banjara Hills','KTM Husqvarna Banjara Hills','KTM Road No. 2','KTM showroom Banjara Hills'],
    footprintIds:['d5a19b20-065e-443e-85cd-4b29792e377a'],footprintHeights:[.875],
  },
  {key:'ramalayam',id:'ramalayam-banjara-hills',name:'Ramalayam',category:'Banjara Hills · Hindu temple',
    center:[-390.94,-211.39],pin:[-390.80,-210.89],span:13,angle:.40,polar:1.23,lift:.43,radius:2,
    labelSpan:36,detailSpan:[30,52],importance:2,clearTrees:[-391.51,-211.98,-390.27,-210.75],
    fact:'Ramalayam sits beside the entrance to L V Prasad Eye Institute on Road No. 2. Its painted frontage rises above the temple steps.',
    aliases:['Ramalayam Banjara Hills','Sri Rama Temple Banjara Hills'],
    footprintIds:['bd5ddd35-efeb-4a54-a828-911057170a19'],footprintHeights:[.67],
  },
  ...westDiscoverySites,
  ...inorbitSites,
  ...westernStreetscapeSites,
  ...kbrPerimeterSites,
  ...techPrecinctSites,
  ...gudimalkapurPlaces,
  ...raidurgDevelopmentSites,
  ...raidurgVenueSites,
  myHomeAbhra,
  ...hitecCampusSites,
  ...jubileeLandmarks,
  ...gvkSurroundsSites,
  ...nanakramgudaSurroundsSites,
  ...financialPrecinctSites,
  ...outerDistrictSites,
  ...ecilAreaSites,
  sunnamCheruvuSite,
  ...sainikpuriEducationSites,
];

for(const site of citySites){
  const existing=cityLifeFootprints[site.id]??(precinctOwnership as Record<string,(string|number)[][]>)[site.id];
  const extra=campusSupplements.get(site.id)?.refs;
  const replacements=extra?.length?[...(existing??[]),...extra]:existing;
  if(!replacements)continue;
  const current=new Set(site.footprintIds);
  for(const [id,height] of replacements){
    if(typeof id!=='string'||typeof height!=='number'||current.has(id))continue;
    site.footprintHeights??=site.footprintIds.map(()=>0);
    current.add(id);
    site.footprintIds.push(id);
    site.footprintHeights.push(height);
  }
}

export const citySiteById = new Map(citySites.map(site=>[site.id,site]));

