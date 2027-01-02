import { illustrateProps } from './illustrated-material';
import { estateAdditions } from './estate-places';
import {aocElephant} from './marredpally-places';
import {installParkedFleet} from './parked-fleet';
import { campusInfill, campusSupplements } from './campus-infill-places';
import { cityLifeFootprints, cityLifeSites } from './city-life-places';
import type {createVanGoghProjection} from './van-gogh-model';
import type { createLowerTankBundActivity } from './lower-tank-bund-activity';
import type { createInfrastructureActivity } from './infrastructure-activity';
import type { Workyard } from './workyard-places';
import type { createWorkyardActivity } from './workyard-activity';
import type { SiteSurvey } from './heritage-site-models';
import { SiteArt } from './site-model-kit';
import { createPedestrians } from './site-pedestrians';
import * as T from 'three';
import { createSiteWater } from './district-water';
import type { CitySite, CitySiteKey } from './city-site-places';
import { hotelSites } from './hotel-district-places';
import { campusAndAvenueSites } from './campus-site-places';
import { westCampusSites } from './west-campus-places';
import { uohCampusSites } from './uoh-campus-places';
import { iiitCampusSites } from './iiit-campus-places';
import { manuuNeighbourhoodSites } from './manuu-neighbourhood-places';
import { manuuCampusSites } from './manuu-campus-places';
import { skylineSites } from './skyline-site-places';
import { hitecFillSites } from './hitec-fill-places';
import { bundPaving, bundPlinths } from './memorial-measurements';
import { ambedkarMeasurements, districtHeritageSites } from './heritage-district-places';
import { westernAndStationSites } from './western-and-station-sites';
import { lakesideAndCitySites } from './lakeside-and-city-sites';
import { easternAndIsbSites } from './eastern-and-isb-sites';
import type { TerrainField } from './terrain';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { createTerminalBuses } from './bus-models';
import type { createZooActivity } from './zoo-activity';
import type { createUppalCricket } from './uppal-cricket';
import type { createWaterParkActivity } from './wonderla-activity';
import type { createDistrictGroundPatch } from './district-ground-patch';
import type { ArtDistrict } from './district-art-palette';
import type { DepotLine } from './metro-depot-routes';
import type { MapPoint } from './transit-data';
import type {loadPaintedAsset,PaintedAsset} from './painted-asset';
import { masabStatue } from './neighborhood-landmark-water';

let surveyedCampusModels:Promise<SiteModels>|undefined;
const surveyedPrecinctIds=new Set([
  'osmania-general-hospital','moazzam-jahi-market','begum-bazaar',
  'aza-khana-e-zohra',
  'state-central-library','salar-jung-museum','public-gardens','sanjeevaiah',
  'mir-alam-tank','hyderabad-botanical-garden','khajaguda-hills','ccmb-habsiguda','iict-tarnaka','st-marys-basilica-secunderabad',
]);

type Builders = Partial<Record<CitySiteKey, (art:SiteArt,survey:SiteSurvey,site:CitySite,sculpted?:boolean)=>Generator>>;
export type SiteActivity={group:T.Group;update:(time:number,joinClear?:()=>boolean)=>void;
  maxSpan?:number;metroLine?:DepotLine;focus?:MapPoint;radius?:number};
const hotelKeys=new Set(hotelSites.map(site=>site.key));
const olderSites=new Set<CitySiteKey>(['bhooja','museum','zoo','iskcon','stadium','parade','club']);
const campusKeys=new Set(campusAndAvenueSites.map(site=>site.key));
const skylineKeys=new Set(skylineSites.map(site=>site.key));
const hitecFillKeys=new Set(hitecFillSites.map(site=>site.key));
const districtHeritageKeys=new Set(districtHeritageSites.map(site=>site.key));
const westernAndStationKeys=new Set(westernAndStationSites.map(site=>site.key));
const easternAndIsbKeys=new Set(easternAndIsbSites.map(site=>site.key));
const lakesideAndCityKeys=new Set(lakesideAndCitySites.map(site=>site.key));
type SiteModels = {builders:Builders;survey?:Partial<Record<CitySiteKey,SiteSurvey>>;batchSize?:number;centerBatches?:boolean;
  createActivity?:(site:CitySite,art:SiteArt,coverage:SiteCoverage,signal?:AbortSignal)=>SiteActivity|undefined;
  addDetails?:(model:T.Group,art:SiteArt,coverage:SiteCoverage,signal:AbortSignal,site:CitySite)=>Promise<void>;
  createProjection?:typeof createVanGoghProjection;
  createTerminalBuses?:typeof createTerminalBuses;
  createZooActivity?:typeof createZooActivity;
  createUppalCricket?:typeof createUppalCricket;
  createWaterParkActivity?:typeof createWaterParkActivity;
  createWorkyardActivity?:typeof createWorkyardActivity;
  createInfrastructureActivity?:typeof createInfrastructureActivity;
  createLowerTankBundActivity?:typeof createLowerTankBundActivity;
  createDistrictGroundPatch?:typeof createDistrictGroundPatch;};
let decemberLandmarkModels:Promise<SiteModels>|undefined;
let originalModels:Promise<SiteModels>|undefined, newerModels:Promise<SiteModels>|undefined, campusModels:Promise<SiteModels>|undefined;
let fortModels:Promise<SiteModels>|undefined,tombModels:Promise<SiteModels>|undefined,palaceModels:Promise<SiteModels>|undefined;
let sunnamModels:Promise<SiteModels>|undefined;
let mahLaqaModels:Promise<SiteModels>|undefined;
let skylineModels:Promise<SiteModels>|undefined;
let hitecFillModels:Promise<SiteModels>|undefined;
let districtHeritageModels:Promise<SiteModels>|undefined;
let westernAndStationModels:Promise<SiteModels>|undefined;
let easternAndIsbModels:Promise<SiteModels>|undefined;
let lakesideAndCityModels:Promise<SiteModels>|undefined;
let hyderabadGolfModels:Promise<SiteModels>|undefined;
let moulaYardModels:Promise<SiteModels>|undefined;
let districtModels:Promise<SiteModels>|undefined;
let secunderabadModels:Promise<SiteModels>|undefined;
let oldCityModels:Promise<SiteModels>|undefined;
let musiModels:Promise<SiteModels>|undefined;
let metroStreetModels:Promise<SiteModels>|undefined;
let blueMetroModels:Promise<SiteModels>|undefined;
let eastMetroModels:Promise<SiteModels>|undefined;
let westMetroModels:Promise<SiteModels>|undefined;
let bowenpallyModels:Promise<SiteModels>|undefined;
let raamModels:Promise<SiteModels>|undefined;
let suchitraModels:Promise<SiteModels>|undefined;
let trimulgherryModels:Promise<SiteModels>|undefined;
let kompallyMoreModels:Promise<SiteModels>|undefined;
let kotiAbidsModels:Promise<SiteModels>|undefined;
let nizampetModels:Promise<SiteModels>|undefined;
let industrialLandmarkModels:Promise<SiteModels>|undefined;
let infrastructureModels:Promise<SiteModels>|undefined;
let brkrModels:Promise<SiteModels>|undefined;
let sailingAnnexeModels:Promise<SiteModels>|undefined;
let requestedModels:Promise<SiteModels>|undefined;
let heritageAdditionModels:Promise<SiteModels>|undefined;
let newLandmarkModels:Promise<SiteModels>|undefined;
let precinctModels:Promise<SiteModels>|undefined;
let neighborhoodLandmarkModels:Promise<SiteModels>|undefined;
let westRetailModels:Promise<SiteModels>|undefined;
let midRetailModels:Promise<SiteModels>|undefined;
let eastRetailModels:Promise<SiteModels>|undefined;
let raoModels:Promise<SiteModels>|undefined;
let ridingModels:Promise<SiteModels>|undefined;
let ktmShowroomModels:Promise<SiteModels>|undefined;
let showroomModels:Promise<SiteModels>|undefined;
let ramalayamModels:Promise<SiteModels>|undefined;
let banjaraModels:Promise<SiteModels>|undefined;
let gudimalkapurModels:Promise<SiteModels>|undefined;
let hillsPublicModels:Promise<SiteModels>|undefined;
let jubileeVenueModels:Promise<SiteModels>|undefined;
let banjaraHillsModels:Promise<SiteModels>|undefined;
let kbrPerimeterModels:Promise<SiteModels>|undefined;
let techPrecinctModels:Promise<SiteModels>|undefined;
let raidurgAreaModels:Promise<SiteModels>|undefined;
let raidurgWalkModels:Promise<SiteModels>|undefined;
let hitecCampusModels:Promise<SiteModels>|undefined;
let raidurgDevelopmentModels:Promise<SiteModels>|undefined;
let raidurgVenueModels:Promise<SiteModels>|undefined;
let myHomeAbhraModels:Promise<SiteModels>|undefined;
let jubileeModels:Promise<SiteModels>|undefined;
let westDiscoveryModels:Promise<SiteModels>|undefined;
let inorbitModels:Promise<SiteModels>|undefined;
let gvkModels:Promise<SiteModels>|undefined;
let outerDistrictModels:Promise<SiteModels>|undefined;
let financialModels:Promise<SiteModels>|undefined;
let nanakramgudaModels:Promise<SiteModels>|undefined;
let highRiseModels:Promise<SiteModels>|undefined;
let centralDistrictModels:Promise<SiteModels>|undefined;
let northDistrictModels:Promise<SiteModels>|undefined;
let eastDistrictModels:Promise<SiteModels>|undefined;
let westDistrictModels:Promise<SiteModels>|undefined;
let northAvenueModels:Promise<SiteModels>|undefined;
let eastAvenueModels:Promise<SiteModels>|undefined;
let westAvenueModels:Promise<SiteModels>|undefined;
let ecilModels:Promise<SiteModels>|undefined;
let sainikpuriAvenueModels:Promise<SiteModels>|undefined;
let sainikpuriEducationModels:Promise<SiteModels>|undefined;
let workyardModels:Promise<SiteModels>|undefined;
let kukatpallyLandmarkModels:Promise<SiteModels>|undefined;
let kukatpallyModels:Promise<SiteModels>|undefined;
let mahindraCampus:Promise<SiteModels>|undefined,isbCampusModels:Promise<SiteModels>|undefined,bitsCampusModels:Promise<SiteModels>|undefined;
let osmaniaModels:Promise<SiteModels>|undefined,osmaniaCampusModels:Promise<SiteModels>|undefined;
let mahindraSurroundings:Promise<SiteModels>|undefined;
let civicAndSchoolModels:Promise<SiteModels>|undefined;
let savedPlaceModels:Promise<SiteModels>|undefined;
let hitexModels:Promise<SiteModels>|undefined;
let vanGoghModels:Promise<SiteModels>|undefined;
let campusVenueModels:Promise<SiteModels>|undefined;
let diningModels:Promise<SiteModels>|undefined;
let busModels:Promise<SiteModels>|undefined;
let jbsBusModels:Promise<SiteModels>|undefined;
let metroNearbyModels:Promise<SiteModels>|undefined;
let lowerTankBundModels:Promise<SiteModels>|undefined;
let waterfrontModels:Promise<SiteModels>|undefined;
let sanjeevaiahModels:Promise<SiteModels>|undefined;
let saroornagarModels:Promise<SiteModels>|undefined;
let saidabadModels:Promise<SiteModels>|undefined;
let southNeighborhoodModels:Promise<SiteModels>|undefined;
let southeastModels:Promise<SiteModels>|undefined;
let gachibowliSportsModels:Promise<SiteModels>|undefined;
let khajagudaBuildingModels:Promise<SiteModels>|undefined;
let hitexApproachModels:Promise<SiteModels>|undefined;
let westLandscapeModels:Promise<SiteModels>|undefined;
let additionalHeritageModels:Promise<SiteModels>|undefined;
let nampallyModels:Promise<SiteModels>|undefined;
let lakdikapulModels:Promise<SiteModels>|undefined;
let eastCorridorModels:Promise<SiteModels>|undefined;
let miyapurDepotModels:Promise<SiteModels>|undefined;
let jbsMetroDepotModels:Promise<SiteModels>|undefined,uppalMetroDepotModels:Promise<SiteModels>|undefined;
let additionalCivicModels:Promise<SiteModels>|undefined;
let alwalModels:Promise<SiteModels>|undefined;
let mcemeModels:Promise<SiteModels>|undefined;
let cantonmentModels:Promise<SiteModels>|undefined;
let aocModels:Promise<SiteModels>|undefined;
let bolarumModels:Promise<SiteModels>|undefined;
let yapralModels:Promise<SiteModels>|undefined;
let neredmetModels:Promise<SiteModels>|undefined;
let uohCampusModels:Promise<SiteModels>|undefined;
let iiitCampusModels:Promise<SiteModels>|undefined;
let manuuNeighbourhoodModels:Promise<SiteModels>|undefined;
let manuuCampusModels:Promise<SiteModels>|undefined;
let westCampusModels:Promise<SiteModels>|undefined;

async function loadOriginalModels():Promise<SiteModels> {
  const [shapes,{heritageBuilders},{publicSiteBuilders,createZooActivity,createUppalCricket}]=await Promise.all([
    import('./city-site-geometry.json'),import('./heritage-site-models'),import('./public-site-models'),
  ]);
  return {survey:shapes.default as unknown as SiteModels['survey'],builders:{...heritageBuilders,...publicSiteBuilders},createZooActivity,createUppalCricket};
}

let hotelModels:Promise<SiteModels>|undefined;

async function loadNewerModels():Promise<SiteModels> {
  const [shapes,{buildItcKohenur},{buildParkHyatt},{neighborhoodSiteBuilders}]=await Promise.all([
    import('./city-landmark-survey.json'),import('./itc-kohenur-model'),import('./park-hyatt-model'),import('./neighborhood-site-models'),
  ]);
  return {survey:shapes.default as unknown as SiteModels['survey'],
    builders:{kohenur:buildItcKohenur,hyatt:buildParkHyatt,...neighborhoodSiteBuilders}};
}

async function loadCampusModels():Promise<SiteModels> {
  const [shapes,{campusBuilders}]=await Promise.all([
    import('./campus-survey.json'),import('./campus-site-models'),
  ]);
  return {survey:shapes.default as unknown as SiteModels['survey'],builders:campusBuilders};
}

function yieldToBrowser() {
  const scheduler=(globalThis as typeof globalThis & {scheduler?:{yield?:()=>Promise<void>}}).scheduler;
  return scheduler?.yield
    ? scheduler.yield()
    : new Promise<void>(resolve=>setTimeout(resolve,0));
}

async function loadSkylineModels():Promise<SiteModels> {
  const {skylineBuilders}=await import('./skyline-site-models');
  return {builders:skylineBuilders};
}

async function loadHitecFillModels():Promise<SiteModels> {
  const {hitecFillBuilders}=await import('./hitec-fill-models');
  return {builders:hitecFillBuilders};
}

async function loadDistrictHeritageModels():Promise<SiteModels> {
  const {districtHeritageBuilders}=await import('./heritage-district-models');
  return {builders:districtHeritageBuilders};
}

let districtArtModels:Promise<SiteModels>|undefined;
let tenHeritageModels:Promise<SiteModels>|undefined,tenPublicModels:Promise<SiteModels>|undefined;
let icrisatModel:Promise<SiteModels>|undefined,vanasthaliModel:Promise<SiteModels>|undefined,mirAlamModel:Promise<SiteModels>|undefined;
let durgamWaterfrontModels:Promise<SiteModels>|undefined,marredpallyModels:Promise<SiteModels>|undefined;
let lifeModels:Promise<SiteModels>|undefined;
async function loadLifeModels():Promise<SiteModels>{
  const [{buildNeighbourhood},{cityLifeActivity}]=await Promise.all([
    import('./city-life-models'),import('./city-life-activity'),
  ]);
  return {builders:Object.fromEntries(cityLifeSites.map(site=>[site.key,(art:SiteArt)=>buildNeighbourhood(art,site)])),
    createActivity:cityLifeActivity,batchSize:18};
}
let infillModels:Promise<SiteModels>|undefined;
function modelsFor(key:CitySiteKey) {
  if(key.startsWith('sagar:west-'))return import('./sagar-west')
    .then<SiteModels>(({builders})=>({builders,batchSize:16,centerBatches:true}));
  if(key.startsWith('sagar:east-'))return import('./sagar-east')
    .then<SiteModels>(({builders})=>({builders,batchSize:16,centerBatches:true}));
  if(key.startsWith('sagar:'))return import('./sagar-south')
    .then<SiteModels>(({builders})=>({builders,batchSize:16,centerBatches:true}));
  if(key.startsWith('paradise-row:'))return import('./paradise-row-models')
    .then<SiteModels>(({paradiseRowBuilders})=>({builders:paradiseRowBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('bazaar-row:'))return import('./bazaar-row-models')
    .then<SiteModels>(({bazaarRowBuilders})=>({builders:bazaarRowBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('mg-west:'))return import('./mg-west-models')
    .then<SiteModels>(({mgWestBuilders})=>({builders:mgWestBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('marriott-quarter:'))return import('./marriott-quarter-models')
    .then<SiteModels>(({marriottQuarterBuilders})=>({builders:marriottQuarterBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('ranigunj:'))return import('./ranigunj-models')
    .then<SiteModels>(({builders,addDetails})=>({builders,addDetails,batchSize:16,centerBatches:true}));
  if(key.startsWith('madhapur-campus:'))return import('./madhapur-campus-models')
    .then<SiteModels>(({madhapurBuilders})=>({builders:madhapurBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('western-court:'))return import('./western-court-models')
    .then<SiteModels>(({westernCourtBuilders})=>({builders:westernCourtBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('yamjal-belt:'))return import('./yamjal-belt-models')
    .then<SiteModels>(({yamjalBeltBuilders})=>({builders:yamjalBeltBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('sathamrai:'))return import('./sathamrai-models')
    .then<SiteModels>(({sathamraiBuilders})=>({builders:sathamraiBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('shamshabad-belt:'))return import('./shamshabad-belt-models')
    .then<SiteModels>(({shamshabadBeltBuilders})=>({builders:shamshabadBeltBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('gundla:'))return import('./gundla-models')
    .then<SiteModels>(({gundlaBuilders})=>({builders:gundlaBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('kattedan:'))return import('./kattedan-models')
    .then<SiteModels>(({kattedanBuilders})=>({builders:kattedanBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('freight:'))return import('./freight-models')
    .then<SiteModels>(({freightBuilders})=>({builders:freightBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('raj-campus:'))return import('./rajendranagar-models')
    .then<SiteModels>(({rajBuilders})=>({builders:rajBuilders,batchSize:16,centerBatches:true}));
  if(key==='tcs-synergy'||key==='iil-gachibowli')return import('./synergy-campus')
    .then<SiteModels>(({campusBuilders})=>({builders:campusBuilders,batchSize:16,centerBatches:true}));
  if(key==='keshav-engineering')return import('./keshav-engineering')
    .then<SiteModels>(({engineeringCampus})=>({builders:{'keshav-engineering':engineeringCampus}}));
  if(key==='keshav-smarak')return import('./keshav-smarak')
    .then<SiteModels>(({smarakCollege})=>({builders:{'keshav-smarak':smarakCollege}}));
  if(key.startsWith('township:'))return import('./township-models')
    .then<SiteModels>(({townshipModels})=>townshipModels(key as import('./township-places').TownshipKey));
  if(key.startsWith('high-rise:'))return highRiseModels??=import('./high-rise-models')
    .then<SiteModels>(({highRiseBuilders})=>({builders:highRiseBuilders,batchSize:16,centerBatches:true}))
    .catch(error=>{highRiseModels=undefined;throw error;});
  if(key.startsWith('central-district:'))return centralDistrictModels??=import('./central-district-models')
    .then<SiteModels>(({centralDistrictBuilders})=>({builders:centralDistrictBuilders,batchSize:18,centerBatches:true}));
  if(key.startsWith('banjara-roadside:nd-'))return northDistrictModels??=import('./north-district-models')
    .then<SiteModels>(({northDistrictBuilders})=>({builders:northDistrictBuilders,batchSize:18,centerBatches:true}));
  if(key.startsWith('ecil-area:ed-'))return eastDistrictModels??=import('./east-district-models')
    .then<SiteModels>(({eastDistrictBuilders})=>({builders:eastDistrictBuilders,batchSize:18,centerBatches:true}));
  if(key.startsWith('jubilee-venue:wd-'))return westDistrictModels??=import('./west-district-models')
    .then<SiteModels>(({westDistrictBuilders})=>({
      builders:westDistrictBuilders,batchSize:18,centerBatches:true,
      async addDetails(model,art,coverage,signal,site){
        if(site.key!=='jubilee-venue:wd-skoda')return;
        const {addSkodaCars}=await import('./pps-skoda-showroom');
        if(!signal.aborted)addSkodaCars(model,art,coverage,signal);
      },
    }));
  if(key.startsWith('jubilee-venue:wa-'))return westAvenueModels??=import('./west-avenue-models')
    .then<SiteModels>(({westAvenueBuilders})=>({builders:westAvenueBuilders,batchSize:18,centerBatches:true}));
  if(key.startsWith('banjara-roadside:na-'))return northAvenueModels??=import('./north-avenue-models')
    .then<SiteModels>(({northAvenueBuilders})=>({builders:northAvenueBuilders,batchSize:18,centerBatches:true}));
  if(key.startsWith('ecil-area:ea-'))return eastAvenueModels??=import('./east-avenue-models')
    .then<SiteModels>(({eastAvenueBuilders})=>({builders:eastAvenueBuilders,batchSize:18,centerBatches:true}));
  if(key.startsWith('frontage:'))return import('./minister-road-models').then<SiteModels>(m=>({
    builders:{[key]:m.frontage},createActivity:m.activity,batchSize:18,centerBatches:true,
  }));
  if(key.startsWith('trading:'))return import('./commercial-models').then<SiteModels>(async m=>({
    createTerminalBuses:key==='trading:Depots'?(await import('./bus-models')).createTerminalBuses:undefined,
    builders:{[key]:m.buildDistrict},createActivity:m.districtActivity,addDetails:m.addShopDetails,batchSize:14,
  }));
  if(key.startsWith('campus-infill:')){
    return infillModels??=import('./campus-infill-models').then<SiteModels>(({campusDetails})=>({
      builders:Object.fromEntries(campusInfill.map(site=>[site.key,(art:SiteArt)=>campusDetails(art,site)])),batchSize:28,centerBatches:true,
    })).catch(error=>{infillModels=undefined;throw error;});
  }
  if(key.startsWith('city-life:'))return lifeModels??=loadLifeModels().catch(error=>{lifeModels=undefined;throw error;});
  if(key==='metro-nearby:osmania-medical-college'||key==='metro-nearby:csir-ngri'){
    return surveyedCampusModels??=import('./surveyed-precincts').then<SiteModels>(({surveyedPrecinct})=>({
      builders:{
        'metro-nearby:osmania-medical-college':art=>surveyedPrecinct(art,'osmania-medical-college'),
        'metro-nearby:csir-ngri':art=>surveyedPrecinct(art,'csir-ngri'),
      },batchSize:16,
    })).catch(error=>{surveyedCampusModels=undefined;throw error;});
  }
  if(key.startsWith('sainikpuri-avenue:')||key.startsWith('sainikpuri-block:'))return sainikpuriAvenueModels??=import('./sainikpuri-avenue-models')
    .then<SiteModels>(({sainikpuriAvenueBuilders,sainikpuriBlockBuilders})=>({builders:{...sainikpuriAvenueBuilders,...sainikpuriBlockBuilders},batchSize:14}))
    .catch(error=>{sainikpuriAvenueModels=undefined;throw error;});
  if(key.startsWith('fuel:'))return import('./fuel-models').then<SiteModels>(({fuelBuilders})=>({builders:fuelBuilders}));
  if(key.startsWith('marredpally:'))return marredpallyModels??=import('./marredpally-models')
    .then<SiteModels>(({marredpallyBuilders,forecourtActivity})=>({builders:marredpallyBuilders,createActivity:forecourtActivity,batchSize:16}))
    .catch(error=>{marredpallyModels=undefined;throw error;});
  if(key==='durgam-waterfront')return durgamWaterfrontModels??=Promise.all([
    import('./durgam-waterfront-model'),import('./durgam-fountains'),
  ]).then<SiteModels>(([{buildDurgamWaterfront},{createDurgamActivity}])=>({
    builders:{'durgam-waterfront':buildDurgamWaterfront},createInfrastructureActivity:createDurgamActivity,batchSize:20,
  })).catch(error=>{durgamWaterfrontModels=undefined;throw error;});
  if(key==='bus:jbs')return jbsBusModels??=import('./jbs-frontage')
    .then<SiteModels>(({jbsWithFrontage,createTerminalBuses,createJbsFrontageActivity})=>({
      builders:{'bus:jbs':jbsWithFrontage},createTerminalBuses,createActivity:createJbsFrontageActivity,
    })).catch(error=>{jbsBusModels=undefined;throw error;});
  if(key==='infra:depot')return uppalMetroDepotModels??=import('./uppal-depot-model')
    .then<SiteModels>(({buildUppalDepot,createUppalDepotActivity})=>({
      builders:{'infra:depot':buildUppalDepot},createActivity:createUppalDepotActivity,batchSize:13,
    })).catch(error=>{uppalMetroDepotModels=undefined;throw error;});
  if(key==='jbs-metro-depot')return jbsMetroDepotModels??=import('./other-metro-depots')
    .then<SiteModels>(({buildJbsDepot,createDepotActivity})=>({builders:{'jbs-metro-depot':buildJbsDepot},createActivity:createDepotActivity}))
    .catch(error=>{jbsMetroDepotModels=undefined;throw error;});
  if(key==='miyapur-metro-depot')return miyapurDepotModels??=import('./miyapur-depot-model')
    .then<SiteModels>(({miyapurDepot,miyapurActivity})=>({builders:{'miyapur-metro-depot':miyapurDepot},createActivity:miyapurActivity}))
    .catch(error=>{miyapurDepotModels=undefined;throw error;});
  if(key.startsWith('uppal-east:'))return eastCorridorModels??=import('./east-corridor-models')
    .then<SiteModels>(({eastBuilders,createEastActivity,createTerminalBuses})=>({builders:eastBuilders,createActivity:createEastActivity,createTerminalBuses}))
    .catch(error=>{eastCorridorModels=undefined;throw error;});
  if(key.startsWith('ten-heritage:'))return tenHeritageModels??=import('./ten-heritage-models')
    .then<SiteModels>(({tenHeritageBuilders,tenHeritageSurvey,createTenHeritageActivity})=>({
      builders:tenHeritageBuilders,survey:tenHeritageSurvey,createActivity:createTenHeritageActivity}))
    .catch(error=>{tenHeritageModels=undefined;throw error;});
  if(key==='ten-public:nims'||key==='ten-public:nin'||key.startsWith('tarnaka:'))return tenPublicModels??=import('./ten-public-models')
    .then<SiteModels>(({tenPublicBuilders})=>({builders:tenPublicBuilders}))
    .catch(error=>{tenPublicModels=undefined;throw error;});
  if(key==='icrisat-campus')return icrisatModel??=import('./icrisat-model')
    .then<SiteModels>(({icrisatCampus})=>({builders:{'icrisat-campus':icrisatCampus}}))
    .catch(error=>{icrisatModel=undefined;throw error;});
  if(key==='civic:deer')return vanasthaliModel??=import('./vanasthali-park')
    .then<SiteModels>(({vanasthaliPark,vanasthaliActivity})=>({builders:{'civic:deer':vanasthaliPark},createActivity:vanasthaliActivity}))
    .catch(error=>{vanasthaliModel=undefined;throw error;});
  if(key==='civic:miralam')return mirAlamModel??=import('./mir-alam-bund')
    .then<SiteModels>(({mirAlamBund})=>({builders:{'civic:miralam':mirAlamBund}}))
    .catch(error=>{mirAlamModel=undefined;throw error;});
  if(key.startsWith('manuu-neighbourhood:'))return manuuNeighbourhoodModels??=import('./manuu-neighbourhood-models')
    .then<SiteModels>(({manuuNeighbourhoodBuilder})=>({
      builders:Object.fromEntries(manuuNeighbourhoodSites.map(site=>[site.key,manuuNeighbourhoodBuilder])),
      batchSize:25,centerBatches:true,
    }))
    .catch(error=>{manuuNeighbourhoodModels=undefined;throw error;});
  if(key==='manuu'||key.startsWith('manuu-campus:'))return manuuCampusModels??=import('./manuu-campus-models')
    .then<SiteModels>(({manuuCampusBuilder})=>({
      builders:{manuu:manuuCampusBuilder,...Object.fromEntries(manuuCampusSites.map(site=>[site.key,manuuCampusBuilder]))},
      batchSize:23,centerBatches:true,
    }))
    .catch(error=>{manuuCampusModels=undefined;throw error;});
  if(key.startsWith('iiit-campus:'))return iiitCampusModels??=import('./iiit-campus-buildings')
    .then<SiteModels>(({iiitCampusBuilder})=>({
      builders:Object.fromEntries(iiitCampusSites.map(site=>[site.key,iiitCampusBuilder])),
      batchSize:22,centerBatches:true,
    }))
    .catch(error=>{iiitCampusModels=undefined;throw error;});
  if(key.startsWith('uoh-campus:'))return uohCampusModels??=import('./uoh-campus-models')
    .then<SiteModels>(({uohCampusBuilder})=>({
      builders:Object.fromEntries(uohCampusSites.map(site=>[site.key,uohCampusBuilder])),
      batchSize:22,centerBatches:true,
    }))
    .catch(error=>{uohCampusModels=undefined;throw error;});
  if(key.startsWith('west-campus:'))return westCampusModels??=import('./west-campus-models')
    .then<SiteModels>(({westCampusBuilder})=>({builders:Object.fromEntries(westCampusSites.map(site=>[site.key,westCampusBuilder]))}))
    .catch(error=>{westCampusModels=undefined;throw error;});
  if(key.startsWith('district-art:'))return districtArtModels??=import('./district-art-models')
    .then<SiteModels>(({districtArtBuilders,createDistrictGroundPatch})=>({builders:districtArtBuilders,createDistrictGroundPatch}))
    .catch(error=>{districtArtModels=undefined;throw error;});
  if(key.startsWith('neredmet:'))return neredmetModels??=import('./neredmet-models')
    .then<SiteModels>(({neredmetBuilders})=>({builders:neredmetBuilders}))
    .catch(error=>{neredmetModels=undefined;throw error;});
  if(key.startsWith('yapral-corridor:'))return yapralModels??=import('./yapral-models')
    .then<SiteModels>(({yapralBuilders})=>({builders:yapralBuilders}))
    .catch(error=>{yapralModels=undefined;throw error;});
  if(key.startsWith('bolarum-grounds:'))return bolarumModels??=import('./bolarum-models')
    .then<SiteModels>(({bolarumGroundBuilders})=>({builders:bolarumGroundBuilders}))
    .catch(error=>{bolarumModels=undefined;throw error;});
  if(key.startsWith('aoc:'))return aocModels??=import('./aoc-models')
    .then<SiteModels>(({aocBuilders})=>({builders:aocBuilders}))
    .catch(error=>{aocModels=undefined;throw error;});
  if(key.startsWith('cantonment:'))return cantonmentModels??=import('./cantonment-models')
    .then<SiteModels>(({cantonmentBuilders,createCantonmentActivity})=>({builders:cantonmentBuilders,createActivity:createCantonmentActivity}))
    .catch(error=>{cantonmentModels=undefined;throw error;});
  if(key.startsWith('alwal:mceme'))return mcemeModels??=import('./mceme-model')
    .then<SiteModels>(({mcemeBuilders})=>({builders:mcemeBuilders,batchSize:23}))
    .catch(error=>{mcemeModels=undefined;throw error;});
  if(key.startsWith('alwal:'))return alwalModels??=import('./alwal-models')
    .then<SiteModels>(({alwalBuilders})=>({builders:alwalBuilders}))
    .catch(error=>{alwalModels=undefined;throw error;});
  if(key.startsWith('khajaguda-building:'))return khajagudaBuildingModels??=import('./khajaguda-building-models')
    .then<SiteModels>(({khajagudaBuildingBuilders})=>({builders:khajagudaBuildingBuilders}))
    .catch(error=>{khajagudaBuildingModels=undefined;throw error;});
  if(key.startsWith('gachibowli-sports:'))return gachibowliSportsModels??=import('./gachibowli-sports-models')
    .then<SiteModels>(({gachibowliSportsBuilders})=>({builders:gachibowliSportsBuilders}))
    .catch(error=>{gachibowliSportsModels=undefined;throw error;});
  if(key.startsWith('hitex-approach:'))return hitexApproachModels??=import('./hitex-approach-models')
    .then<SiteModels>(({hitexApproachBuilders})=>({builders:hitexApproachBuilders}))
    .catch(error=>{hitexApproachModels=undefined;throw error;});
  if(key.startsWith('anandbagh:'))return import('./anandbagh-models')
    .then<SiteModels>(({anandbaghBuilders})=>({builders:anandbaghBuilders}));
  if(key.startsWith('kompally:'))return import('./kompally-models')
    .then<SiteModels>(({kompallyBuilders})=>({builders:kompallyBuilders}));
  if(key.startsWith('kbr-nw:'))return import('./kbr-nw-models')
    .then<SiteModels>(({kbrNorthWestBuilders})=>({builders:kbrNorthWestBuilders}));
  if(key.startsWith('kbr-ne:'))return import('./kbr-ne-models')
    .then<SiteModels>(({kbrNorthEastBuilders})=>({builders:kbrNorthEastBuilders}));
  if(key.startsWith('kbr-se:'))return import('./kbr-se-models')
    .then<SiteModels>(({kbrSouthEastBuilders})=>({builders:kbrSouthEastBuilders}));
  if(key.startsWith('kbr-infill:'))return import('./kbr-infill-models')
    .then<SiteModels>(({kbrInfillBuilders})=>({builders:kbrInfillBuilders}));
  if(key.startsWith('luna-west:'))return import('./luna-west-models')
    .then<SiteModels>(({lunaWestBuilders})=>({builders:lunaWestBuilders}));
  if(key.startsWith('luna-cafes:'))return import('./luna-cafes-models')
    .then<SiteModels>(({lunaCafeBuilders})=>({builders:lunaCafeBuilders}));
  if(key.startsWith('jubilee-dining:'))return import('./jubilee-dining-models')
    .then<SiteModels>(({jubileeDiningBuilders})=>({builders:jubileeDiningBuilders}));
  if(key.startsWith('churrolto-neighbour:'))return import('./churrolto-neighbours-models')
    .then<SiteModels>(({neighbourBuilders})=>({builders:neighbourBuilders}));
  if(key.startsWith('banjara-dining:'))return import('./banjara-dining-models')
    .then<SiteModels>(({banjaraDiningBuilders})=>({builders:banjaraDiningBuilders}));
  if(key.startsWith('luna-east:'))return import('./luna-east-models')
    .then<SiteModels>(({lunaEastBuilders})=>({builders:lunaEastBuilders}));
  if(key.startsWith('industrial-works:'))return import('./industrial-works-models')
    .then<SiteModels>(({industrialWorksBuilders})=>({builders:industrialWorksBuilders}));
  if(key.startsWith('active-sports:'))return import('./active-sports-models')
    .then<SiteModels>(({activeSportsBuilders})=>({builders:activeSportsBuilders}));
  if(key.startsWith('small-works:'))return import('./small-works-models')
    .then<SiteModels>(({smallWorksBuilders})=>({builders:smallWorksBuilders}));
  if(key.startsWith('local-hall:'))return import('./local-halls-models')
    .then<SiteModels>(({localHallBuilders})=>({builders:localHallBuilders}));
  if(key.startsWith('academy:'))return import('./academy-models')
    .then<SiteModels>(({academyBuilders})=>({builders:academyBuilders}));
  if(key.startsWith('factory:'))return import('./factory-models')
    .then<SiteModels>(({factoryBuilders})=>({builders:factoryBuilders}));
  if(key.startsWith('estate:'))return import('./estate-models')
    .then<SiteModels>(({estateBuilders})=>({builders:estateBuilders}));
  if(key.startsWith('west-landscape:'))return westLandscapeModels??=import('./west-landscape-models')
    .then<SiteModels>(({westLandscapeBuilders})=>({builders:westLandscapeBuilders}))
    .catch(error=>{westLandscapeModels=undefined;throw error;});
  if(key.startsWith('additional-heritage:'))return additionalHeritageModels??=import('./additional-heritage-models')
    .then<SiteModels>(({additionalHeritageBuilders})=>({builders:additionalHeritageBuilders}))
    .catch(error=>{additionalHeritageModels=undefined;throw error;});
  if(key.startsWith('nampally:'))return nampallyModels??=import('./nampally-models')
    .then<SiteModels>(({nampallyBuilders,createNampallyActivity})=>({builders:nampallyBuilders,createActivity:createNampallyActivity}))
    .catch(error=>{nampallyModels=undefined;throw error;});
  if(key.startsWith('additional-civic:'))return additionalCivicModels??=import('./additional-civic-models')
    .then<SiteModels>(({additionalCivicBuilders,createGardenActivity})=>({builders:additionalCivicBuilders,createActivity:createGardenActivity}))
    .catch(error=>{additionalCivicModels=undefined;throw error;});
  if(key.startsWith('saidabad:'))return saidabadModels??=import('./saidabad-models')
    .then<SiteModels>(({saidabadBuilders,saidabadActivity})=>({
      builders:saidabadBuilders,batchSize:20,createActivity:saidabadActivity,
    }))
    .catch(error=>{saidabadModels=undefined;throw error;});
  if(key.startsWith('south-neighborhood:'))return southNeighborhoodModels??=import('./south-neighborhood-models')
    .then<SiteModels>(({southNeighborhoodBuilders,southNeighborhoodActivity})=>({
      builders:southNeighborhoodBuilders,batchSize:18,createActivity:southNeighborhoodActivity,
    }))
    .catch(error=>{southNeighborhoodModels=undefined;throw error;});
  if(key.startsWith('southeast:'))return southeastModels??=import('./southeast-models')
    .then<SiteModels>(({southeastBuilders,createTerminalBuses})=>({builders:southeastBuilders,createTerminalBuses}))
    .catch(error=>{southeastModels=undefined;throw error;});
  if(key.startsWith('saroornagar:'))return saroornagarModels??=import('./saroornagar-models')
    .then<SiteModels>(({saroornagarBuilders})=>({builders:saroornagarBuilders}))
    .catch(error=>{saroornagarModels=undefined;throw error;});
  if(key.startsWith('lakdikapul:'))return lakdikapulModels??=import('./lakdikapul-models')
    .then<SiteModels>(({lakdikapulBuilders,createLakdikapulActivity})=>({builders:lakdikapulBuilders,createActivity:createLakdikapulActivity}))
    .catch(error=>{lakdikapulModels=undefined;throw error;});
  if(key==='sunnam-cheruvu')return sunnamModels??=import('./sunnam-cheruvu-model')
    .then<SiteModels>(({sunnamCheruvu})=>({builders:{'sunnam-cheruvu':sunnamCheruvu},batchSize:16,centerBatches:true}))
    .catch(error=>{sunnamModels=undefined;throw error;});
  if(key==='sanjeevaiah-park')return sanjeevaiahModels??=import('./sanjeevaiah-park-model')
    .then<SiteModels>(({sanjeevaiahPark})=>({builders:{'sanjeevaiah-park':sanjeevaiahPark},batchSize:15}))
    .catch(error=>{sanjeevaiahModels=undefined;throw error;});
  if(key.startsWith('waterfront:'))return waterfrontModels??=import('./waterfront-models')
    .then<SiteModels>(({waterfrontBuilders})=>({builders:waterfrontBuilders}))
    .catch(error=>{waterfrontModels=undefined;throw error;});
  if(key.startsWith('lower-tank-bund:'))return lowerTankBundModels??=import('./lower-tank-bund-models')
    .then<SiteModels>(({lowerTankBundBuilders,createLowerTankBundActivity})=>({builders:lowerTankBundBuilders,createLowerTankBundActivity}))
    .catch(error=>{lowerTankBundModels=undefined;throw error;});
  if(key.startsWith('ecil-area:'))return ecilModels??=import('./ecil-area-models')
    .then<SiteModels>(({ecilAreaBuilders,createTerminalBuses})=>({builders:ecilAreaBuilders,createTerminalBuses}))
    .catch(error=>{ecilModels=undefined;throw error;});
  if(key.startsWith('sainikpuri-education:'))return sainikpuriEducationModels??=import('./sainikpuri-education-models')
    .then<SiteModels>(({sainikpuriEducationBuilders})=>({builders:sainikpuriEducationBuilders}))
    .catch(error=>{sainikpuriEducationModels=undefined;throw error;});
  if(key==='saved:sarath'||key.startsWith('tech-precinct:'))return techPrecinctModels??=import('./tech-precinct-models')
    .then<SiteModels>(({techPrecinctBuilders,harshaDisplay})=>({
      builders:techPrecinctBuilders,batchSize:18,centerBatches:true,
      async addDetails(model,art,coverage,signal,site){
        if(site.key!=='tech-precinct:toyota')return;
        const {addShowroomDisplay}=await import('./showroom-model');
        if(!signal.aborted)addShowroomDisplay(model,art,coverage,signal,'toyota',harshaDisplay(art));
      },
    }))
    .catch(error=>{techPrecinctModels=undefined;throw error;});
  if(key.startsWith('kbr-perimeter:'))return kbrPerimeterModels??=import('./kbr-perimeter-models')
    .then<SiteModels>(({kbrPerimeterBuilders})=>({builders:kbrPerimeterBuilders}))
    .catch(error=>{kbrPerimeterModels=undefined;throw error;});
  if(key.startsWith('jubilee-venue:'))return jubileeVenueModels??=import('./jubilee-venue-models')
    .then<SiteModels>(({jubileeVenueBuilders})=>({builders:jubileeVenueBuilders,batchSize:18,centerBatches:true}))
    .catch(error=>{jubileeVenueModels=undefined;throw error;});
  if(key.startsWith('hills-public:'))return hillsPublicModels??=import('./hills-public-sites-models')
    .then<SiteModels>(({hillsPublicBuilders})=>({builders:hillsPublicBuilders}))
    .catch(error=>{hillsPublicModels=undefined;throw error;});
  if(key.startsWith('banjara-hills:'))return banjaraHillsModels??=import('./banjara-hills-models')
    .then<SiteModels>(({banjaraHillsBuilders})=>({builders:banjaraHillsBuilders}))
    .catch(error=>{banjaraHillsModels=undefined;throw error;});
  if(key.startsWith('hitec-campus:'))return hitecCampusModels??=import('./hitec-campus-models')
    .then<SiteModels>(({hitecCampusBuilders})=>({builders:hitecCampusBuilders}))
    .catch(error=>{hitecCampusModels=undefined;throw error;});
  if(key==='my-home-abhra')return myHomeAbhraModels??=import('./my-home-abhra-model')
    .then<SiteModels>(({myHomeAbhraBuilders})=>({builders:myHomeAbhraBuilders}))
    .catch(error=>{myHomeAbhraModels=undefined;throw error;});
  if(key.startsWith('raidurg-venue:'))return raidurgVenueModels??=import('./raidurg-venue-models')
    .then<SiteModels>(({raidurgVenueBuilders})=>({builders:raidurgVenueBuilders}))
    .catch(error=>{raidurgVenueModels=undefined;throw error;});
  if(key.startsWith('raidurg-development:'))return raidurgDevelopmentModels??=import('./raidurg-development-models')
    .then<SiteModels>(({raidurgDevelopmentBuilders})=>({builders:raidurgDevelopmentBuilders}))
    .catch(error=>{raidurgDevelopmentModels=undefined;throw error;});
  if(key.startsWith('raidurg-area:'))return raidurgAreaModels??=import('./raidurg-area-models')
    .then<SiteModels>(({raidurgAreaBuilders})=>({builders:raidurgAreaBuilders}))
    .catch(error=>{raidurgAreaModels=undefined;throw error;});
  if(key.startsWith('raidurg-walk:'))return raidurgWalkModels??=import('./raidurg-walk-models')
    .then<SiteModels>(({raidurgWalkBuilders})=>({builders:raidurgWalkBuilders}))
    .catch(error=>{raidurgWalkModels=undefined;throw error;});
  if(key==='ramalayam')return ramalayamModels??=import('./ramalayam-model')
    .then<SiteModels>(({buildRamalayam})=>({builders:{ramalayam:buildRamalayam}}))
    .catch(error=>{ramalayamModels=undefined;throw error;});
  if(key.startsWith('showroom:'))return showroomModels??=import('./showroom-model')
    .then<SiteModels>(({showroomBuilders,addShowroomDetails})=>({
      builders:showroomBuilders,addDetails:addShowroomDetails,
    })).catch(error=>{showroomModels=undefined;throw error;});
  if(key.startsWith('lvpei-west:'))return westRetailModels??=import('./lvpei-west-models')
    .then<SiteModels>(({westRetailBuilders})=>({builders:westRetailBuilders,batchSize:8,centerBatches:true}))
    .catch(error=>{westRetailModels=undefined;throw error;});
  if(key.startsWith('lvpei-mid:'))return midRetailModels??=import('./lvpei-mid-models')
    .then<SiteModels>(({midRetailBuilders})=>({builders:midRetailBuilders,batchSize:8,centerBatches:true}))
    .catch(error=>{midRetailModels=undefined;throw error;});
  if(key.startsWith('lvpei-east:'))return eastRetailModels??=import('./lvpei-east-models')
    .then<SiteModels>(({eastRetailBuilders})=>({builders:eastRetailBuilders,batchSize:8,centerBatches:true}))
    .catch(error=>{eastRetailModels=undefined;throw error;});
  if(key.startsWith('as-rao:')||key.startsWith('high-street:'))return raoModels??=import('./as-rao-models')
    .then<SiteModels>(({raoBuilders})=>({builders:raoBuilders,batchSize:8,centerBatches:true}))
    .catch(error=>{raoModels=undefined;throw error;});
  if(key.startsWith('riding:'))return ridingModels??=import('./riding-models')
    .then<SiteModels>(({ridingBuilders,addRidingDetails})=>({builders:ridingBuilders,addDetails:addRidingDetails}))
    .catch(error=>{ridingModels=undefined;throw error;});
  if(key==='ktm-showroom')return ktmShowroomModels??=import('./ktm-showroom-model')
    .then<SiteModels>(({buildKtmShowroom,addKtmShowroomDetails})=>({
      builders:{'ktm-showroom':buildKtmShowroom},addDetails:addKtmShowroomDetails,
    })).catch(error=>{ktmShowroomModels=undefined;throw error;});
  if(key.startsWith('gudimalkapur:'))return gudimalkapurModels??=import('./gudimalkapur-models')
    .then<SiteModels>(({gudimalkapurBuilders})=>({builders:gudimalkapurBuilders}))
    .catch(error=>{gudimalkapurModels=undefined;throw error;});
  if(key.startsWith('banjara-landmark:'))return banjaraModels??=import('./banjara-landmark-models')
    .then<SiteModels>(({banjaraLandmarkBuilders})=>({builders:banjaraLandmarkBuilders}))
    .catch(error=>{banjaraModels=undefined;throw error;});
  if(key.startsWith('inorbit:'))return inorbitModels??=import('./inorbit-models')
    .then<SiteModels>(({inorbitBuilders})=>({builders:inorbitBuilders}))
    .catch(error=>{inorbitModels=undefined;throw error;});
  if(key.startsWith('west-discovery:'))return westDiscoveryModels??=import('./west-discovery-models')
    .then<SiteModels>(({westDiscoveryBuilders})=>({builders:westDiscoveryBuilders}))
    .catch(error=>{westDiscoveryModels=undefined;throw error;});
  if(key.startsWith('jubilee-landmark:'))return jubileeModels??=import('./jubilee-landmark-models')
    .then<SiteModels>(({jubileeLandmarkBuilders})=>({builders:jubileeLandmarkBuilders}))
    .catch(error=>{jubileeModels=undefined;throw error;});
  if(key.startsWith('gvk-surrounds:'))return gvkModels??=import('./gvk-surrounds-models')
    .then<SiteModels>(({gvkSurroundsBuilders})=>({builders:gvkSurroundsBuilders}))
    .catch(error=>{gvkModels=undefined;throw error;});
  if(key.startsWith('outlying:'))return outerDistrictModels??=import('./outer-district-models')
    .then<SiteModels>(({districtBuilders,districtActivity})=>({builders:districtBuilders,createActivity:districtActivity}))
    .catch(error=>{outerDistrictModels=undefined;throw error;});
  if(key.startsWith('financial-precinct:'))return financialModels??=import('./financial-precinct-models')
    .then<SiteModels>(({financialBuilders,financialActivity})=>({builders:financialBuilders,createActivity:financialActivity}))
    .catch(error=>{financialModels=undefined;throw error;});
  if(key.startsWith('nanakramguda:'))return nanakramgudaModels??=import('./nanakramguda-surrounds-models')
    .then<SiteModels>(({nanakramgudaSurroundsBuilders})=>({builders:nanakramgudaSurroundsBuilders}))
    .catch(error=>{nanakramgudaModels=undefined;throw error;});
  if(key.startsWith('east-lane:'))return import('./lane-east-models')
    .then<SiteModels>(({eastLaneBuilders})=>({builders:eastLaneBuilders,batchSize:14}));
  if(key.startsWith('heritage-lane:'))return import('./lane-heritage-models')
    .then<SiteModels>(({heritageLaneBuilders})=>({builders:heritageLaneBuilders,batchSize:14}));
  if(key.startsWith('market-lane:'))return import('./lane-market-models')
    .then<SiteModels>(({marketLaneBuilders})=>({builders:marketLaneBuilders,batchSize:14}));
  if(key.startsWith('cinema-district:'))return import('./district-cinema-models')
    .then<SiteModels>(({cinemaDistrictBuilders})=>({builders:cinemaDistrictBuilders,batchSize:14}));
  if(key.startsWith('shrine-district:'))return import('./district-shrine-models')
    .then<SiteModels>(({shrineDistrictBuilders})=>({builders:shrineDistrictBuilders,batchSize:14}));
  if(key.startsWith('recreation-district:'))return import('./district-recreation-models')
    .then<SiteModels>(({recreationDistrictBuilders})=>({builders:recreationDistrictBuilders,batchSize:14}));
  if(key.startsWith('garden-district:'))return import('./district-garden-models')
    .then<SiteModels>(({gardenDistrictBuilders})=>({builders:gardenDistrictBuilders,batchSize:14}));
  if(key.startsWith('precinct:'))return precinctModels??=import('./precinct-models')
    .then<SiteModels>(({precinctBuilders})=>({builders:precinctBuilders,batchSize:14}))
    .catch(error=>{precinctModels=undefined;throw error;});
  if(key.startsWith('neighborhood-landmark:'))return neighborhoodLandmarkModels??=import('./neighborhood-landmark-models')
    .then<SiteModels>(({neighborhoodLandmarkBuilders})=>({builders:neighborhoodLandmarkBuilders,batchSize:14}))
    .catch(error=>{neighborhoodLandmarkModels=undefined;throw error;});
  if(key.startsWith('december-landmark:'))return decemberLandmarkModels??=import('./december-landmark-models')
    .then<SiteModels>(({decemberLandmarkBuilders:builders})=>({builders}))
    .catch(error=>{decemberLandmarkModels=undefined;throw error;});
  if(key.startsWith('new-landmark:'))return newLandmarkModels??=import('./new-landmark-models')
    .then<SiteModels>(({newLandmarkBuilders,createCyclingActivity})=>({builders:newLandmarkBuilders,createActivity:createCyclingActivity,batchSize:17}))
    .catch(error=>{newLandmarkModels=undefined;throw error;});
  if(key.startsWith('heritage-addition:'))return heritageAdditionModels??=import('./heritage-addition-models')
    .then<SiteModels>(({builders,createRacecourseHorses})=>({builders,batchSize:19,
      createActivity:(site,art,_coverage,signal)=>createRacecourseHorses(site,art,signal)}))
    .catch(error=>{heritageAdditionModels=undefined;throw error;});
  if(key.startsWith('requested-landmark:'))return requestedModels??=import('./requested-landmark-models')
    .then<SiteModels>(({requestedLandmarkBuilders,createWaterParkActivity})=>({builders:requestedLandmarkBuilders,createWaterParkActivity}))
    .catch(error=>{requestedModels=undefined;throw error;});
  if(key.startsWith('local:')&&key!=='local:trim')return import('./neighbourhood-models')
    .then<SiteModels>(({neighbourhoodBuilders,neighbourhoodActivity})=>({builders:neighbourhoodBuilders,createActivity:neighbourhoodActivity,batchSize:16,centerBatches:true}));
  if(key==='local:trim'||key==='fringe:umda'||key==='fringe:banda'||key==='fringe:kurma')return import('./fringe-lakes')
    .then<SiteModels>(({lakeBuilders})=>({builders:lakeBuilders,batchSize:24,centerBatches:true}));
  if(key.startsWith('fringe:'))return import('./fringe-models')
    .then<SiteModels>(({fringeBuilders})=>({builders:fringeBuilders,batchSize:16,centerBatches:true}));
  if(key.startsWith('outer:'))return import('./outer-landmark-models')
    .then<SiteModels>(({outerBuilders,escapeActivity})=>({builders:outerBuilders,createActivity:escapeActivity,batchSize:16,centerBatches:true}));
  if(key.startsWith('metro-nearby:'))return metroNearbyModels??=import('./metro-nearby-models')
    .then<SiteModels>(({metroNearbyBuilders})=>({builders:metroNearbyBuilders}))
    .catch(error=>{metroNearbyModels=undefined;throw error;});
  if(key.startsWith('bus:'))return busModels??=import('./bus-models')
    .then<SiteModels>(({busBuilders,createTerminalBuses,createMgbsPassengers})=>({
      builders:busBuilders,createTerminalBuses,createActivity:createMgbsPassengers,
    }))
    .catch(error=>{busModels=undefined;throw error;});
  if(key==='venue:vanGogh')return vanGoghModels??=import('./van-gogh-model')
    .then<SiteModels>(({vanGoghBuilders,createVanGoghProjection})=>({builders:vanGoghBuilders,createProjection:createVanGoghProjection}))
    .catch(error=>{vanGoghModels=undefined;throw error;});
  if(key==='venue:hitex')return hitexModels??=import('./hitex-model')
    .then<SiteModels>(({hitexBuilders})=>({builders:hitexBuilders}))
    .catch(error=>{hitexModels=undefined;throw error;});
  if(key==='venue:hicc'||key==='venue:novotel'||key==='venue:hitexGrounds')return campusVenueModels??=import('./hitex-campus-model')
    .then<SiteModels>(({campusVenueBuilders})=>({builders:campusVenueBuilders}))
    .catch(error=>{campusVenueModels=undefined;throw error;});
  if(key.startsWith('venue:'))return diningModels??=import('./dining-models')
    .then<SiteModels>(({diningBuilders})=>({builders:diningBuilders}))
    .catch(error=>{diningModels=undefined;throw error;});
  if(key.startsWith('civic:'))return civicAndSchoolModels??=import('./civic-and-school-models')
    .then<SiteModels>(({civicAndSchoolBuilders})=>({builders:civicAndSchoolBuilders}))
    .catch(error=>{civicAndSchoolModels=undefined;throw error;});
  if(key.startsWith('saved:'))return savedPlaceModels??=import('./saved-place-models')
    .then<SiteModels>(({savedPlaceBuilders})=>({builders:savedPlaceBuilders}))
    .catch(error=>{savedPlaceModels=undefined;throw error;});
  if(key.startsWith('kukatpally-landmark:'))return kukatpallyLandmarkModels??=import('./kukatpally-landmark-models')
    .then<SiteModels>(({kukatpallyLandmarkBuilders})=>({builders:kukatpallyLandmarkBuilders}))
    .catch(error=>{kukatpallyLandmarkModels=undefined;throw error;});
  if(key.startsWith('kukatpally:'))return kukatpallyModels??=import('./kukatpally-models')
    .then<SiteModels>(({kukatpallyBuilders})=>({builders:kukatpallyBuilders}))
    .catch(error=>{kukatpallyModels=undefined;throw error;});
  if(key.startsWith('ou-campus:'))return osmaniaCampusModels??=import('./osmania-campus-infill-models')
    .then<SiteModels>(({osmaniaCampusBuilders})=>({builders:osmaniaCampusBuilders,batchSize:23,centerBatches:true}))
    .catch(error=>{osmaniaCampusModels=undefined;throw error;});
  if(key.startsWith('ou:'))return osmaniaModels??=import('./osmania-expansion-models')
    .then<SiteModels>(({osmaniaExpansionBuilders})=>({builders:osmaniaExpansionBuilders,batchSize:20,centerBatches:true}))
    .catch(error=>{osmaniaModels=undefined;throw error;});
  if(key==='bits')return bitsCampusModels??=import('./bits-campus-model')
    .then<SiteModels>(({buildBitsCampus})=>({builders:{bits:buildBitsCampus},batchSize:46,centerBatches:true}))
    .catch(error=>{bitsCampusModels=undefined;throw error;});
  if(key==='st-francis')return import('./st-francis-college').then<SiteModels>(({college})=>({builders:{'st-francis':college}}));
  if(key==='mahindra')return mahindraCampus??=import('./mahindra-campus-model')
    .then<SiteModels>(({buildMahindraCampus})=>({builders:{mahindra:buildMahindraCampus}}))
    .catch(error=>{mahindraCampus=undefined;throw error;});
  if(key.startsWith('mahindra-surrounds-'))return mahindraSurroundings??=import('./mahindra-surrounds-models')
    .then<SiteModels>(({mahindraSurroundBuilders})=>({builders:mahindraSurroundBuilders}))
    .catch(error=>{mahindraSurroundings=undefined;throw error;});
  if(key==='infra:sailing-annexe')return sailingAnnexeModels??=Promise.all([
    import('./sailing-annexe-model'),import('./infrastructure-activity'),
  ]).then<SiteModels>(([{buildSailingAnnexe},{createInfrastructureActivity}])=>({
    builders:{'infra:sailing-annexe':buildSailingAnnexe},createInfrastructureActivity,batchSize:16,
  })).catch(error=>{sailingAnnexeModels=undefined;throw error;});
  if(key==='infra:brkr-bhavan')return brkrModels??=import('./brkr-bhavan-model')
    .then<SiteModels>(({buildBrkrBhavan})=>({builders:{'infra:brkr-bhavan':buildBrkrBhavan}}))
    .catch(error=>{brkrModels=undefined;throw error;});
  if(key.startsWith('infra:'))return infrastructureModels??=Promise.all([import('./infrastructure-models'),import('./infrastructure-activity')])
    .then<SiteModels>(([{infrastructureBuilders},{createInfrastructureActivity}])=>({builders:infrastructureBuilders,createInfrastructureActivity}))
    .catch(error=>{infrastructureModels=undefined;throw error;});
  if(key.startsWith('industrial:'))return industrialLandmarkModels??=import('./industrial-landmark-models')
    .then<SiteModels>(({industrialLandmarkBuilders})=>({builders:industrialLandmarkBuilders}))
    .catch(error=>{industrialLandmarkModels=undefined;throw error;});
  if(key.startsWith('workyard:'))return workyardModels??=Promise.all([import('./workyard-models'),import('./workyard-activity')])
    .then<SiteModels>(([{workyardBuilders},{createWorkyardActivity}])=>({builders:workyardBuilders,createWorkyardActivity}))
    .catch(error=>{workyardModels=undefined;throw error;});
  if(key.startsWith('nizampet:'))return nizampetModels??=import('./nizampet-models')
    .then<SiteModels>(({nizampetBuilders})=>({builders:nizampetBuilders}))
    .catch(error=>{nizampetModels=undefined;throw error;});
  if(key.startsWith('metro-street:'))return metroStreetModels??=import('./metro-street-models')
    .then<SiteModels>(({ metroStreetBuilders })=>({builders:metroStreetBuilders}))
    .catch(error=>{metroStreetModels=undefined;throw error;});
  if(key.startsWith('blue-metro:'))return blueMetroModels??=import('./blue-metro-models')
    .then<SiteModels>(({ blueMetroBuilders })=>({builders:blueMetroBuilders}))
    .catch(error=>{blueMetroModels=undefined;throw error;});
  if(key.startsWith('east-metro:'))return eastMetroModels??=import('./east-metro-models')
    .then<SiteModels>(({ eastMetroBuilders })=>({builders:eastMetroBuilders}))
    .catch(error=>{eastMetroModels=undefined;throw error;});
  if(key.startsWith('kompally-more:'))return kompallyMoreModels??=import('./kompally-more-models')
    .then<SiteModels>(({ kompallyMoreBuilders })=>({builders:kompallyMoreBuilders}))
    .catch(error=>{kompallyMoreModels=undefined;throw error;});
  if(key.startsWith('trimulgherry:'))return trimulgherryModels??=import('./trimulgherry-models')
    .then<SiteModels>(({ trimulgherryBuilders })=>({builders:trimulgherryBuilders}))
    .catch(error=>{trimulgherryModels=undefined;throw error;});
  if(key.startsWith('suchitra:'))return suchitraModels??=import('./suchitra-models')
    .then<SiteModels>(({ suchitraBuilders })=>({builders:suchitraBuilders}))
    .catch(error=>{suchitraModels=undefined;throw error;});
  if(key.startsWith('raam:'))return raamModels??=import('./raam-models')
    .then<SiteModels>(({ raamBuilders })=>({builders:raamBuilders}))
    .catch(error=>{raamModels=undefined;throw error;});
  if(key.startsWith('bowenpally:'))return bowenpallyModels??=import('./bowenpally-models')
    .then<SiteModels>(({ bowenpallyBuilders })=>({builders:bowenpallyBuilders}))
    .catch(error=>{bowenpallyModels=undefined;throw error;});
  if(key.startsWith('west-metro:'))return westMetroModels??=import('./west-metro-models')
    .then<SiteModels>(({ westMetroBuilders })=>({builders:westMetroBuilders}))
    .catch(error=>{westMetroModels=undefined;throw error;});
  if(key.startsWith('koti-abids:'))return kotiAbidsModels??=import('./koti-abids-models')
    .then<SiteModels>(({kotiAbidsBuilders})=>({builders:kotiAbidsBuilders}))
    .catch(error=>{kotiAbidsModels=undefined;throw error;});
  if(key.startsWith('musi:'))return musiModels??=import('./musi-models')
    .then<SiteModels>(({musiBuilders})=>({builders:musiBuilders}))
    .catch(error=>{musiModels=undefined;throw error;});
  if(key.startsWith('old-city:'))return oldCityModels??=import('./old-city-models')
    .then<SiteModels>(({oldCityBuilders,createOldCityActivity,merchantRoofs})=>({
      builders:oldCityBuilders,createActivity:createOldCityActivity,
      addDetails:async(model,art,_coverage,_signal,site)=>{
        if(site.key==='old-city:0')model.userData.tenantRoofs=merchantRoofs(art);
      },
    }))
    .catch(error=>{oldCityModels=undefined;throw error;});
  if(key.startsWith('secunderabad:')||key==='alfa')return secunderabadModels??=import('./secunderabad-models')
    .then<SiteModels>(({secunderabadBuilders})=>({builders:secunderabadBuilders}))
    .catch(error=>{secunderabadModels=undefined;throw error;});
  if(key.startsWith('district:'))return districtModels??=import('./district-models')
    .then<SiteModels>(({districtBuilders,pearlCars})=>({
      builders:districtBuilders,
      async addDetails(model,art,coverage,signal,site){
        if(site.id!=='ncl-pearl')return;
        const {addDealerDisplay}=await import('./dealer-display');
        if(signal.aborted)return;
        const cars=pearlCars(art);
        addDealerDisplay(model,coverage,signal,'showroom-seltos',cars.kia);
        addDealerDisplay(model,coverage,signal,'showroom-safari',cars.tata);
      },
    }))
    .catch(error=>{districtModels=undefined;throw error;});
  if(key==='isbCampus')return isbCampusModels??=Promise.all([
    import('./eastern-and-isb-models'),import('./isb-landscape'),
  ]).then<SiteModels>(([{easternAndIsbBuilders},{drawIsbLandscape}])=>({
    builders:{isbCampus:function* (art){
      yield* easternAndIsbBuilders.isbCampus(art);
      yield* drawIsbLandscape(art);
    }},
    batchSize:34,
  })).catch(error=>{isbCampusModels=undefined;throw error;});
  if(easternAndIsbKeys.has(key))return easternAndIsbModels??=import('./eastern-and-isb-models')
    .then<SiteModels>(({easternAndIsbBuilders})=>({builders:easternAndIsbBuilders}))
    .catch(error=>{easternAndIsbModels=undefined;throw error;});
  if(key==='cantonment-siding'||key==='moula-diesel-yard'||key==='moula-emu-yard')return moulaYardModels??=import('./moula-yard-model')
    .then<SiteModels>(({moulaYardBuilders})=>({builders:moulaYardBuilders,batchSize:17}))
    .catch(error=>{moulaYardModels=undefined;throw error;});
  if(key==='hyderabadGolf')return hyderabadGolfModels??=import('./hyderabad-golf-model')
    .then<SiteModels>(({hyderabadGolf})=>({builders:{hyderabadGolf},batchSize:22}))
    .catch(error=>{hyderabadGolfModels=undefined;throw error;});
  if(lakesideAndCityKeys.has(key))return lakesideAndCityModels??=import('./lakeside-and-city-models')
    .then<SiteModels>(({lakesideAndCityBuilders})=>({builders:lakesideAndCityBuilders,batchSize:36,centerBatches:true}))
    .catch(error=>{lakesideAndCityModels=undefined;throw error;});
  if(westernAndStationKeys.has(key))return westernAndStationModels??=import('./western-and-station-models')
    .then<SiteModels>(({westernAndStationBuilders})=>({builders:westernAndStationBuilders}))
    .catch(error=>{westernAndStationModels=undefined;throw error;});
  if(districtHeritageKeys.has(key))return districtHeritageModels??=loadDistrictHeritageModels().catch(error=>{districtHeritageModels=undefined;throw error;});
  if(hitecFillKeys.has(key))return hitecFillModels??=loadHitecFillModels().catch(error=>{hitecFillModels=undefined;throw error;});
  if(key==='mah-laqa-bai')return mahLaqaModels??=import('./mah-laqa-bai-model')
    .then<SiteModels>(({mahLaqaTomb})=>({builders:{'mah-laqa-bai':mahLaqaTomb},batchSize:9}))
    .catch(error=>{mahLaqaModels=undefined;throw error;});
  if(hotelKeys.has(key))return hotelModels??=import('./hotel-site-models')
    .then<SiteModels>(({hotelSiteBuilders})=>({builders:hotelSiteBuilders,batchSize:14}))
    .catch(error=>{hotelModels=undefined;throw error;});
  if(campusKeys.has(key))return campusModels??=loadCampusModels().catch(error=>{campusModels=undefined;throw error;});
  if(skylineKeys.has(key))return skylineModels??=loadSkylineModels().catch(error=>{skylineModels=undefined;throw error;});
  if(key==='fort')return fortModels??=Promise.all([import('./city-site-geometry.json'),import('./golconda-fort')])
    .then<SiteModels>(([shapes,{buildGolcondaFort,createGolcondaActivity}])=>({
      survey:shapes.default as unknown as SiteModels['survey'],builders:{fort:buildGolcondaFort},
      createActivity:createGolcondaActivity,batchSize:26,
    })).catch(error=>{fortModels=undefined;throw error;});
  if(key==='tombs')return tombModels??=Promise.all([import('./city-site-geometry.json'),import('./qutb-tombs-model')])
    .then<SiteModels>(([shapes,{buildQutbTombs}])=>({
      survey:shapes.default as unknown as SiteModels['survey'],builders:{tombs:buildQutbTombs},batchSize:24,
    })).catch(error=>{tombModels=undefined;throw error;});
  if(key==='palace')return palaceModels??=Promise.all([import('./city-site-geometry.json'),import('./chowmahalla-model')])
    .then<SiteModels>(([shapes,{buildChowmahalla}])=>({
      survey:shapes.default as unknown as SiteModels['survey'],builders:{palace:buildChowmahalla},
    })).catch(error=>{palaceModels=undefined;throw error;});
  if(olderSites.has(key))return originalModels??=loadOriginalModels().catch(error=>{originalModels=undefined;throw error;});
  return newerModels??=loadNewerModels().catch(error=>{newerModels=undefined;throw error;});
}

// Most landmarks need more than one module. Start those requests together
// so the main building no longer waits for a chain of later round trips.
export function siteModules(site:CitySite){
  const {id,key}=site;
  const supplemental=!key.startsWith('city-life:')&&(key==='banjara-landmark:hotel'||Object.hasOwn(cityLifeFootprints,id));
  return Promise.all([
    modelsFor(key),
    Object.hasOwn(estateAdditions,key)?import('./estate-models'):undefined,
    supplemental?import('./city-life-models'):undefined,
    supplemental&&!key.startsWith('lower-tank-bund:')?import('./city-life-activity'):undefined,
    key==='requested-landmark:waverock'?import('./financial-precinct-models'):undefined,
    campusSupplements.has(id)?import('./campus-infill-models'):undefined,
    surveyedPrecinctIds.has(id)?import('./surveyed-precincts'):undefined,
    key.startsWith('alwal:')||key==='nilayam'||key==='sainikpuri-education:indus'?import('./alwal-walks'):undefined,
    key==='waterfront:peoplesPlaza'||key==='kbr'||key==='west-discovery:kbr-gate'||key==='sanjeevaiah-park'||key==='durgam-waterfront'
      ?import('./park-walkers'):undefined,
    // The aircraft landmark must not depend on the live flights layer.
    key==='raidurg-development:kingfisher'&&typeof document!=='undefined'
      ?import('./observed-aircraft').then(m=>m.loadAirframeMeshes()):undefined,
  ]);
}

// Dynamic imports share the browser module cache. Only assemble geometry
// after selection, even if the pointer leaves the search result.
export async function prefetchCitySite(site:CitySite){
  try{await siteModules(site);}catch{/* The selected site's normal load handles errors. */}
}

export async function createCitySite(site:CitySite,terrain:TerrainField,signal:AbortSignal,coverage:SiteCoverage={value:1},waterTime={value:0},
  waitForDetail?:()=>Promise<void>|undefined,prelinkFleet?:(mesh:T.InstancedMesh)=>void) {
  if(signal.aborted)return;
  const [models,estate,neighbourhood,streetActivity,financial,campus,precincts,pedestrianModule,parkWalk]=await siteModules(site);
  if(signal.aborted)return;
  const afterImport=waitForDetail?.();
  if(afterImport)await afterImport;
  if(signal.aborted)return;
  const build=models.builders[site.key],survey=models.survey?models.survey[site.key]:{};
  if(!build||!survey)throw new Error(`Missing artwork for ${site.id}`);
  // Avoid uploading the entire school, including its distant sports grounds,
  // the first time a corner of the campus enters the Begumpet view.
  const cell=site.id==='hyderabad-public-school-begumpet'?28:site.id==='shilparamam-madhapur'?14:models.batchSize;
  const art=new SiteArt(site,terrain,cell,models.centerBatches);
  const sculptureName:PaintedAsset|undefined=site.key==='ambedkar'?'ambedkar':
    site.key==='lower-tank-bund:bund'?'papanna':
    site.key==='marredpally:elephant'?'elephant-statue':
    site.key==='neighborhood-landmark:masab'?'masab-seated-buddha':undefined;
  let sculpture:Awaited<ReturnType<typeof loadPaintedAsset>>|undefined;
  let disposeSculpture:((asset:NonNullable<typeof sculpture>)=>void)|undefined;
  try {
    if(sculptureName){
      const {loadPaintedAsset,disposePaintedAsset}=await import('./painted-asset');
      disposeSculpture=disposePaintedAsset;
      sculpture=await loadPaintedAsset(sculptureName).catch(()=>undefined);
      if(signal.aborted)return;
    }
    // Leave time for input and a repaint while assembling the prioritized site.
    const slice=4;
    let deadline=performance.now()+slice;
    const resumeDetail=async()=>{
      await (waitForDetail?.()??yieldToBrowser());
      const afterYield=waitForDetail?.();
      if(afterYield)await afterYield;
      deadline=performance.now()+slice;
    };
    for(const _ of build(art,survey,site,Boolean(sculpture))){
      if(performance.now()>=deadline)await resumeDetail();
      if(signal.aborted)return;
    }
    if(estate){
      for(const _ of estate.buildEstate(art,estateAdditions[site.key as keyof typeof estateAdditions])){
        if(performance.now()>=deadline)await resumeDetail();
        if(signal.aborted)return;
      }
    }
    if(neighbourhood){
      for(const _ of neighbourhood.buildNeighbourhood(art,site)){
        if(performance.now()>=deadline)await resumeDetail();
        if(signal.aborted)return;
      }
    }
    if(financial){
      for(const _ of financial.precinct(art,'wave')){
        if(performance.now()>=deadline)await resumeDetail();
        if(signal.aborted)return;
      }
    }
    if(campus){
      for(const _ of campus.campusDetails(art,site)){
        if(performance.now()>=deadline)await resumeDetail();
        if(signal.aborted)return;
      }
    }
    if(precincts){
      for(const _ of precincts.surveyedPrecinct(art,site.id)){
        if(performance.now()>=deadline)await resumeDetail();
        if(signal.aborted)return;
      }
    }
    const beforeFinish=waitForDetail?.();
    if(beforeFinish)await beforeFinish;
    if(signal.aborted)return;
    const projection=models.createProjection&&await models.createProjection(site.center,art,coverage,signal);
    if(signal.aborted){
      projection?.geometry.dispose();
      projection?.material.map?.dispose();
      projection?.material.dispose();
      return;
    }
    const waters:ReturnType<typeof createSiteWater>[]=[];
    const model=new T.Group();
    const batches=art.finishBatches(model,coverage,({feature,geometry})=>{
      const water=createSiteWater(feature,waterTime);
      applySiteCoverage(water.material,coverage,true);
      const mesh=new T.Mesh(geometry,water.material);
      mesh.name='site-water';
      waters.push(water);
      return mesh;
    });
    deadline=performance.now()+slice;
    for(const _ of batches){
      if(performance.now()>=deadline)await resumeDetail();
      if(signal.aborted){
        projection?.geometry.dispose();
        projection?.material.map?.dispose();
        projection?.material.dispose();
        return;
      }
    }
    if(projection)model.add(projection);
    if(waters.length)model.userData.waterSurfaces=waters;
    if(models.createDistrictGroundPatch&&site.key!=='district-art:ridge'){
      model.userData.districtCanopies=model.children.slice();
      const patch=await models.createDistrictGroundPatch(site.key.slice('district-art:'.length) as ArtDistrict,terrain,coverage,signal);
      if(patch){
        patch.position.sub(model.position);
        model.add(patch);
      }
    }
    const siteActivity=art.pedestrianRoutes
      ?{...createPedestrians(art,site.center,coverage,art.pedestrianRoutes),radius:site.radius,maxSpan:96}
      :streetActivity?.cityLifeActivity(site,art,coverage)
      ??models.createActivity?.(site,art,coverage,signal)
      ??pedestrianModule?.createAlwalPedestrians(site,art,coverage)
      ??parkWalk?.createParkWalkers(site,art,coverage,signal);
    if(siteActivity){
      model.userData.siteActivity=siteActivity;
      model.add(siteActivity.group);
    }
    if(site.key==='stadium'&&models.createUppalCricket&&survey.shapes?.[0]){
      const activity=models.createUppalCricket(site.center,art.floor,coverage,survey.shapes[0]);
      model.userData.uppalCricket=activity;
      model.add(activity.group);
    }
    if(site.key==='zoo'&&models.createZooActivity&&survey.paths){
      const activity=models.createZooActivity(site.center,art.floor,coverage,survey.paths,signal);
      model.userData.zooActivity=activity;
      model.add(activity.group);
    }
    if((site.key==='requested-landmark:wonderla'||site.key==='requested-landmark:jalavihar')&&models.createWaterParkActivity){
      const activity=models.createWaterParkActivity(art.floor,coverage,site.key==='requested-landmark:wonderla');
      model.userData.waterParkActivity=activity;
      model.add(activity.group);
    }
    if((site.key==='trading:Depots'||site.key==='bus:jbs'||site.key==='bus:mgbs'||site.key==='ecil-area:depot'||site.key==='southeast:bus'||site.key==='southeast:depots'||
      site.key==='uppal-east:uppal-bus'||site.key==='uppal-east:chengicherla-bus')&&models.createTerminalBuses){
      const activity=models.createTerminalBuses(site.key,terrain,coverage,signal);
      activity.group.position.set(-site.center[0],0,-site.center[1]);
      model.userData.busActivity=activity;
      model.add(activity.group);
    }
    if(site.key.startsWith('workyard:')&&models.createWorkyardActivity){
      const activity=models.createWorkyardActivity(site.key.slice('workyard:'.length) as Workyard,terrain);
      if(activity){
        activity.group.position.set(-site.center[0],0,-site.center[1]);
        model.userData.workyardActivity=activity;
        model.add(activity.group);
      }
    }
    const activity=models.createLowerTankBundActivity?.(site,art,coverage);
    if(activity){
      model.userData.lowerTankBundActivity=activity;
      model.add(activity.group);
    }
    if(models.createInfrastructureActivity){
      const activity=models.createInfrastructureActivity(site,terrain);
      if(activity){
        activity.group.position.set(-site.center[0],0,-site.center[1]);
        model.userData.infrastructureActivity=activity;
        model.add(activity.group);
      }
    }
    if(sculpture){
      const figure=new T.Mesh(sculpture.geometry,sculpture.material);
      if(sculptureName==='ambedkar'){
        figure.name='ambedkar-bronze-figure';
        figure.rotation.y=Math.PI-.043;
        figure.scale.setScalar(ambedkarMeasurements.figure);
        figure.position.y=art.floor(...site.center)+ambedkarMeasurements.plinth;
      }else if(sculptureName==='papanna'){
        figure.name='papanna-mounted-bronze';
        figure.rotation.y=.15;
        figure.scale.setScalar(bundPlinths.papanna.figure);
        figure.position.y=art.floor(...site.center)+bundPaving+bundPlinths.papanna.plinth;
      }else if(sculptureName==='elephant-statue'){
        figure.name='aoc-elephant-statue';
        figure.rotation.y=aocElephant.bearing;
        figure.position.y=art.floor(...site.center)+aocElephant.plinth;
      }else{
        const {point:[x,z],rotation,height,plinth}=masabStatue;
        figure.name='masab-seated-buddha';
        figure.rotation.y=rotation;
        figure.scale.setScalar(height);
        figure.position.set(x-site.center[0],art.floor(x,z)+plinth,z-site.center[1]);
      }
      applySiteCoverage(figure.material,coverage,true);
      model.add(figure);
      sculpture=undefined;
    }
    if(art.parkedVehicles&&!signal.aborted){
      const {installParking}=await import('./street-parking');
      if(!signal.aborted)installParking(model,art.parkedVehicles,coverage,signal,prelinkFleet);
    }
    if(art.parkedTrains&&!signal.aborted){
      const cars=art.parkedTrains;
      model.userData.closeArtwork={span:230,load:async()=>{
        const {parkedRail}=await import('./parked-rail');
        return parkedRail(cars,model.position,coverage);
      }};
    }
    if(art.parkedBuses&&!signal.aborted)installParkedFleet(model,art.parkedBuses,coverage,signal,prelinkFleet);
    if(models.addDetails)await models.addDetails(model,art,coverage,signal,site);
    illustrateProps(model);
    return model;
  } finally {
    if(sculpture)disposeSculpture?.(sculpture);
    art.dispose();
  }
}
