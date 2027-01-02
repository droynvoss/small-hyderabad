import { VisibleLayer } from './visible-layer';
import {filmNagarStairs} from './raised-walk';
import { customSites } from './custom-sites';
import { compoundContext, compoundTreeClearance } from './compound-context';
import { sainikpuriTrips } from './sainikpuri-traffic';
import {indexStreetEdges,streetMargins} from './street-margins.mjs';
import { fetchMap, mapAsset } from './map-assets.ts';
import { terminalBuses } from './bus-clearance';
import precinctEdges from './precinct-edge-footprints.json';
import surveyedRetiredFootprints from './surveyed-retired-footprints.json';
import { racecourseRoadCut } from './heritage-ground-layout';
import { alignHpsCampusRoad } from './hps-campus-roads';
import { replacesSailingApproach } from './sailing-annexe-layout';
import { banjaraPerimeterArtefacts, banjaraRoadsideAccess, broadwayMassing } from './banjara-roadside-places';
import { landmarkLane } from './landmark-clearance';
import { alignJubileeVenueRoad, jubileeRockGardenTrees, jubileeVenueArtefacts, jubileeVenueMassing } from './jubilee-venue-places';
import { hotelFootprintRefinements, hotelServiceRoad, hotelTreeClearance, replacedHotelArtefacts } from './hotel-district-places';
import { retiredHpsFootprints } from './civic-and-school-places';
import { retiredHaveliFootprints } from './musi-places';
import { RailPins, type RailPinBounds } from './rail-pins';
import { createMapContext } from './map-graphics';
import type { MetroDeparture } from './metro-time';
import type { RailwayDetails } from './railway-details';
import { mgbsPavilions } from './mgbs-layout';
import { ameerpetStationFootprints } from './ameerpet-layout';
import { Minimap } from './minimap';
import { solarLighting } from './hyderabad-time.mjs';
import { SiteNightField } from './site-night-field';
import { SolarPaint, type SolarLighting } from './solar-paint';
import { setPigmentDaylight } from './illustrated-material';
import { AircraftShadows } from './aircraft-shadows';
import { canopyShadows, appendSolarShadow, buildSolarShadowGeometry, SolarShadowMesh, createSolarShadowMaterial, type SolarShadowBatch } from './solar-shadow';
import { retiredYapralFootprints } from './yapral-places';
import { districtAt, districtWeight, districtsTouching, regionalPigment, type PaintDistrict } from './district-art-palette';
import { districtOverview, fillBlockHeights, focusBlock } from './block-context';
import { StreetTerraces, rememberTerrace } from './street-terraces';
import { addDistrictRoofDetails, districtRoofColor } from './district-roofs';
import { districtWaterProfiles,paintWaterColor,waterProfileFor, type WaterProfile } from './district-water-palettes';
import { createDistrictWater } from './district-water';
import { WaterReflection } from './water-reflection';
import { neighbourhoodGardens, fitCanopiesNearRoads, gardenVerges, sainikpuriGardens } from './map-road-canopies';
import { woodlandIndex, plantWoodland } from './woodland';
import { regionalTrees } from './regional-trees';
import braouCanopy from './braou-canopy.json';
import { inKbrPilot,kbrCanopyTiles } from './kbr-pilot-area';
import { buildCanopyBatches, canopyDetail, type CanopySample, type CanopyTree } from './kbr-canopy';
import { buildKbrFacades, type KbrFacade } from './kbr-facades';
import type { RegionalWater } from './regional-water';
import { bolarumMassing, retiredBolarumFootprints } from './bolarum-massing';
import khajagudaMassing from './khajaguda-building-massing.json';
import { gachibowliSportsMassing, supersededGachibowliSportsFootprints } from './gachibowli-sports-places';
import type { LowerTankBundActivity } from './lower-tank-bund-activity';
import { hitexApproachMassing, supersededHitexApproachFootprints } from './hitex-approach-places';
import westLandscapeSurvey from './west-landscape-survey.json';
import { clearsAdditionalCivicWalks } from './additional-civic-layout';
import { onStatueWalk } from './bund-walk';
import { clearsIndiraWalks } from './lower-tank-bund-paths';
import { alignGardenWalk, clearsToyRail, joinHealthwaySpur, replacesHealthway, alignStepwellLane, lakefrontEdges, ntrPavilionIsland, replacesNtrPondPavement, stepwellOpening } from './infrastructure-places';
import { durgamShore } from './durgam-shore';
import { correctFoxSagarShoreline, saidaniStepwellOpening } from './heritage-addition-places';
import { cityPlazaRing } from './abids-footprints';
import { udayFootprint } from './uday-footprint';
import { grandHotelFootprints, landmarkGroundOpenings, retiredNewLandmarkFootprints } from './new-landmark-places';
import { qutbBaolis } from './qutb-baolis';
import { qutbAccessContains } from './qutb-access-survey';
import type { InfrastructureActivity } from './infrastructure-activity';
import { retiredIndustrialFootprints } from './industrial-landmark-places';
import { kukatpallyMassing, supersededKukatpallyFootprints } from './kukatpally-places';
import { mahindraEntranceClearances, mahindraPavementCut } from './mahindra-campus-roads';
import mahindraBoundaryFootprints from './mahindra-boundary-footprints.json';
import bitsCampusFootprints from './bits-campus-footprints.json';
import osmaniaFootprints from './osmania-expansion-footprints.json';
import { collegeLane, collegePitch, insideKmit, kmitAccess, kmitParkName } from './kmit-grounds';
import { retiredLakeshoreFootprints } from './east-corridor-places';
import { auditoriumPavementCut, clearsLakdikapulWalks, lakdikapulRoadLift, mmtsFootbridgePavementCut } from './lakdikapul-layout';
import { alignRaidurgPond, clearsRaidurgWalks } from './raidurg-walk-layout';
import { alignThammidikuntaAccess, restoreThammidikuntaShoreline, replacesDecemberLandmarkRoad, thammidikuntaCompound } from './december-landmark-layout';
import { decemberGroundOpenings } from './december-landmark-places';
import thammidikuntaRetiredFootprints from './thammidikunta-retired-footprints.json';
import { restoreSunnamShoreline, sunnamObsoleteRoad, sunnamOldFootprints } from './sunnam-cheruvu-layout';
import { raidurgSkywalkFootprints } from './raidurg-skywalk-layout';
import { clearsNampallyWalks } from './nampally-layout';
import { musiRoadDeck } from './musi-bridges';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { brickBaseColor, facadeFor, facadeMaterial, wallStrokeProfile } from './building-art';
import { ascendasAnnexMassing, retiredInorbitFootprints } from './inorbit-places';
import { createStreetLights } from './street-lights';
import { appendAwning, frontageRoads, illustratedBlock, neighbourhoodStyle, streetFace } from './neighbourhood-facades';
import { TrafficSignals } from './traffic-signals';
import secunderabadCorrections from './secunderabad-footprint-corrections.json';
import { secunderabadOverview } from './secunderabad-sites';
import { devdiForecourtFootprints, oldCityOverview } from './old-city-places';
import kamanInfill from './old-city-kaman-infill.json';
import { createMarketOverview } from './charminar-market-overview';
import laadFrontages from './laad-bazaar-frontages.json';
import { isCharminarPlazaRoad } from './charminar-pedestrian.mjs';
import { LandmarkPreviews } from './landmark-preview';
import { wonderlaOverview } from './wonderla-overview';
import { jalaviharPark, wonderlaCenter, wonderlaPark, wonderlaParking } from './wonderla-layout';
import { insideWorksite, knowledgeCityRestaurants, hitecCampusLabels, hitecCampusMassing, hitecConstructionFootprints, supersededHitecCampusFootprints } from './hitec-campus-places';
import { gardenDining } from './knowledge-garden-layout';
import { hitecOffices } from './hitec-office-data';
import { createStationModels, stationPlatforms } from './station-models';
import metroClearance from './metro-clearance.json';
import { metroDeck, offsetMetroLine } from './metro-depot-routes';
import { metroGuideway } from './metro-guideway';
import { metroProfile, metroFootprintIds, metroFrontages, uppalIslandCenter } from './metro-station-data';
import { addMetroFrontage } from './metro-streetscape';
import { lowerGuideway, metroGrade, metroTrackLift } from './metro-track-height';
import type { SiteActivity } from './city-site-models';
import { railHaltMargins } from './rail-halt-margins';
import { localRailSites, railStationById, railStationPoint, railStationSites, junctionTreeClearance, stationOwnsFootbridge, secunderabadParkingOpenings, secunderabadStationPavementCut } from './rail-station-sites';
import { retiredTerminalFootprints } from './bus-places';
import { retiredWaterfrontFootprints } from './waterfront-places';
import { citySiteById, citySites, type CitySite } from './city-site-places';
import { nimsConstructionTreeBounds } from './ten-public-places';
import { skylineFootprints, supersededSkylineFootprints } from './skyline-site-places';
import { hitecFillFootprints, supersededHitecFootprints } from './hitec-fill-places';
import { memorialTops } from './memorial-measurements';
import { serviceBounds, TransitCutaway } from './transit-cutaway';
import { coversBody, labelBody, labelProfile, labelRise } from './label-profile';
import { clampMapPolar, landmarkLabelGap, roofLabelRise, ISOMETRIC_POLAR, MAX_MAP_POLAR, MIN_MAP_POLAR, updateMapDepth } from './map-camera.mjs';
import { busMassing } from './bus-places';
import { heritageContextHeights, heritageMassing, supersededHeritageFootprints } from './heritage-district-places';
import { districtMassing } from './district-places';
import { supersededVenueFootprints, venueMassing } from './venue-places';
import { applySiteCoverage, siteDetailTarget, type SiteCoverage } from './site-detail-fade';
import { landmarkDeck } from './surprise.mjs';
import { focusedDetailSpans, framedSiteSpan, labelOrder, officeDetailSpans, overviewLandmarks, placeLeftView, siteBuildPriority, siteDetailSpans, siteImportance, siteLabelSpan, zoomTier } from './site-prominence.mjs';
import { venuePhase } from './venue-hours.mjs';
import { setModelNight, setSiteNight, setMooredBoats, SiteArt, type Ring, type SiteLightAnchor } from './site-model-kit';
import { anandbaghRetired } from './anandbagh-places';
import { retiredIsbFootprints } from './eastern-and-isb-sites';
import { retiredZooAviaryFootprints } from './zoo-layout';
import { accessWalkPoints, stationAccessIdFor, type StationAccessGeometry, type StationAccessId } from './station-access-points';
import { buddhaHeight } from './memorial-measurements';
import { nexityHosts } from './nexity-shops';
import { facadeViews, focusFrontage } from './facade-views';
import { airportLightAnchors, createApronService, requestApronFleet, setAirportNight, type createCargoTrucks } from './airport-service';
import { createMaintenanceAircraft } from './observed-aircraft';
import { addAircraftDisplay, RgiaApronActivity } from './airport-activity';
import type { ApronGate } from './airport-taxi';
import type { addKartainment } from './rgia-forecourt';
import { createRgiaPavement, setAirportPavementLighting } from './airport-pavement';
import { secondaryRunwayLights, setRunwayLights } from './airport-pavement';
import { hakimpetRunway, drawHakimpet, hakimpetBoundary, hakimpetCenter, hakimpetClearance } from './hakimpet-airfield';
import { airportPavementClearance, airportRoadClearance, falseRgiaWater, insideRgiaRotary, keepRgiaRoad, obsoleteNorthApronFootprint,
  obsoleteRgiaBuildings, obsoleteRgiaForecourtFootprint, obsoleteRgiaRotaryFootprint, plannedRgiaApron, rgiaDepartureLift,
  aeroTowerAnnex, rgiaCampusBlock, surveyedRgiaAirport } from './rgia-airfield';
import { buildAirportBlock } from './rgia-campus';
import { supersededAerocityFootprints, supersededMaxQFootprints } from './requested-landmark-places';
import { freightPreviews, insideKartainment, kartainmentCenter, maintenanceStands, rgiaDisplayStands, rgiaRemoteGates, rgiaFreightSurfaces, rgiaReplacesBuilding, rgiaTerminalParking } from './rgia-layout';
import { aircraftGroundRadius, loadAirframeMeshes } from './observed-aircraft';
import { flybySeconds, flybyStart, flybyEnd } from './begumpet-flyby';
import { begumpetCoversBuilding, parking as begumpetParking } from './begumpet-layout';
import { airshowMotion, parkedBegumpetAircraft } from './begumpet-detail';
import { begumpetFlightField, begumpetServiceField, buildBegumpetPavement, buildBegumpetTerminal } from './begumpet-airport';
import { createDurgamBridge, createSanjeevaiahFlag } from './civic-structures';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { bindMapTouch, type TouchFrame } from './map-touch';
import { cachePanViewport, easedZoom, panDamping, wheelZoomDelta } from './map-zoom.mjs';
import { trafficNetwork, alignBitsPoolRoad } from './traffic-network';
import uohCampusShores from './uoh-campus-shores.json';
import uohCampusFootprintCorrections from './uoh-campus-footprint-corrections.json';
import iiitCampusCorrections from './iiit-campus-corrections.json';
import manuuMapCorrections from './manuu-map-corrections.json';
import falaknumaMapCorrections from './falaknuma-map-corrections.json';
import { replacedMarketRoad } from './charminar-pedestrian.mjs';
import { marketClearance } from './old-city-places';
import { palaceNeighbourFootprints, replacesPalaceServiceRoad } from './chowmahalla-layout';
import { RegionalSurfacePreparation } from './regional-surface-preparation';
import { lallagudaChord } from './express-time';
import { batchRailways, buildRailwaySurfaces, createRailwayDetailTexture, railwayHighlightBands, type RailwayPath } from './rail-surfaces';
import { createRailOverhead } from './rail-overhead';
import { project, unproject, seededRandom, pointInPolygon, METRES_PER_MAP_UNIT } from './geo.mjs';
import { places, neighbourhoods, stationPlace, type Place } from './places';
import { CityMotion, METRO_TRAIN_HEIGHT, RAIL_OVERVIEW_SPAN } from './motion';
import { pavementCoverage } from './pavement-coverage';
import { buffer, polygon, strip, waterwayWidth, visitStrip, flatMesh, drawRoads, flyoverForks, roadSurfaceLift, drawWaterDetails, profiledWaterLift, createWater, regionalRoadBatches, type RoadDetail } from './map-geometry';
import { supersededRaidurgDetailFootprints } from './raidurg-development-places';
import { retiredBanjaraHotelFootprints, westernStreetscapeFootprints } from './western-streetscape-places';
import { disposeTile, RegionTiles, type Region, type Tile, type Building, type BuildingManifest, type Road, type MapPolygon } from './region';
import type { TerrainField } from './terrain';
import { createCloudBank } from './clouds';
import { expansionAt, expansions, inExpansion, reservoirSpan, type ExpansionId } from './map-expansions';
import type { ExpansionScene } from './expansion-scene';
import { minMapSpan, maxMapSpan, regionalExtent } from './view-state.mjs';
import { addMainlandPaint, createTerrainArt } from './terrain-art';
import { buildMeccaPrecinct, isMeccaCompoundBuilding } from './mecca-precinct';
import { karmanghatTankOpening } from './eastern-and-isb-sites';
import { supersededMcemeFootprints } from './alwal-places';
import { supersededSaidabadFootprints } from './saidabad-places';
import saidabadFootprintCorrections from './saidabad-footprint-corrections.json';
import { saidabadRoadLift } from './saidabad-roads.mjs';
import { LevelCrossings } from './level-crossings';
import { RailDisplay } from './rail-display';
import { gates, nearRailGrade, railCrossingBatches, railwayOverpassLift, railwayUnderpassLift, railwayUnderpassOpenings, roadNearRailGrade, trenchSideStreetCut } from './rail-crossing-models';
import { alignRkPuramShoreline } from './rk-puram';
import {alignSafilgudaShore,retiredBundBuildings} from './safilguda-shore';
import { neighborhoodWaterways } from './neighborhood-landmark-water';
import { retiredPrecinctFootprints } from './precinct-places';
import { exposedHillRock } from './rock-hill-survey';
import pahadiClearedFootprints from './pahadi-cleared-footprints.json';
import { retiredMusheerabadFootprints } from './neighborhood-landmark-places';
import { gachibowliFlyoverLift, isGachibowliDeck } from './gachibowli-junction.mjs';
import { alwalFlyoverLift, indexRoadMarkings, rkPuramFlyoverLift } from './hyderabad-flyovers.mjs';
import { lbNagarRoadDepth } from './lb-nagar-roads.mjs';
import { createRoadGrades, fitParallelRoads, isMainRoad } from './road-layout.mjs';
import { RoadClearance } from './road-clearance';
import { continuousRailways } from './rail-centrelines.mjs';
import { nagalapallePoint, nagalapalleTrackLayout } from './nagalapalle-tracks';
import moulaRailSurvey from './moula-rail-survey.json';
import lallagudaWorkshopHighlights from './lallaguda-workshop-highlights.json';
import { alignRailYardAccess } from './rail-yard-access';
import { alignLallagudaWorkshopRoad } from './lallaguda-workshop-roads';
import { alignLvpeiDriveway } from './lvpei-access-road';
import { alignBmwShowroomAccess } from './showroom-places';
import { alignSarathServiceRoad } from './mall-parking-layout';
import { flagWindTime } from './flag-cloth';
import moulaRailFootprints from './moula-rail-footprints.json';
import districtRoads from './outer-district-roads.json';
import financialPrecinctRoads from './financial-precinct-roads.json';
import pavementArtefacts from './road-obstruction-footprints.json';
import sainikpuriFootprintCorrections from './sainikpuri-footprint-corrections.json';
import { drawLocalLand, drawSecondaryAirfields } from './terrain-detail';
import { airportTerminalContains, airportTerminalSections, landmarkSections, landmarkFootprintRadius, landmarkSiteData, surveyedLandmarks, rgiaForecourtFootprintId } from './landmarks';
import { LiveFlights, type AircraftSelection } from './live-transport';
import type { MetroTimetable } from './transit-data';
import type { Airport, MapPoint, Route, Station, TransitData, TransitKind, TransportFocus } from './transit-data';

export type TimeMode='day'|'sunset'|'night';
export type { TransportFocus } from './transit-data';
type MapTarget={box:T.Box3;place:Place;visible:()=>boolean;mesh?:T.Object3D};
const airshowPickSpan=55;
// Keep a neighbouring storefront's leader to one side of the primary pin.
const roofLabelOffsets=[[0,-37],[-70,-35],[70,-35],[0,-74]];
const storefrontLabelOffsets=[[-78,-34],[78,-34],[-84,0],[84,0],[0,40]];
const overviewLabelOffsets=[
  [0,-24],[-34,-16],[34,-16],[0,-42],[-63,-10],[63,-10],[-35,-38],[35,-38],
  [-75,-30],[75,-30],[0,-63],[-97,-3],[97,-3],[-125,30],[125,30],[0,44],[-45,44],[45,44],[0,68],[-147,-16],[147,-16],
];
// Keep a clear tap target at crowded interchanges. Try the nearest
// positions first, then fan out around the controls on small screens.
const metroLabelOffsets=Array.from({length:121},(_,i)=>[(i%11-5)*27,(Math.floor(i/11)-5)*27])
  .filter(([x,y])=>x||y).sort(([x,y],[u,v])=>x*x+y*y-u*u-v*v);
const stationLabelOffsets=[
  [0,-27],[-29,0],[29,0],[-26,-27],[26,-27],[0,27],[-26,27],[26,27],
  [-55,-12],[55,-12],[-44,30],[44,30],[0,-56],[0,56],[-55,49],[55,49],
  [-78,-27],[78,-27],[-78,0],[78,0],[-78,27],[78,27],[-27,-81],[27,-81],[-27,81],[27,81],
  [-55,-56],[55,-56],[-55,70],[55,70],[-104,-18],[104,-18],[-102,22],[102,22],
];
const stationHubs=new Set([
  'metro-jbs','metro-miyapur','metro-nagole','metro-raidurg','metro-l-b-nagar',
  'rail-secunderabad-junction','rail-hyderabad-deccan-nampally','rail-kacheguda',
  'rail-lingampalli','rail-charlapalli','rail-medchal','rail-umdanagar','rail-falaknuma','rail-ghatkesar',
]);
type Label={hub?:number;element:HTMLElement;profile?:Float32Array;grade?:number;castRise?:number;gap?:number;lastOpacity?:string;lastX?:number;lastY?:number;position:T.Vector3;priority:boolean;id?:string;min?:number;max?:number;w:number;regionRank?:number;overview?:number;station?:'metro'|'rail';requiredSite?:SiteDetail;exhibit?:T.Object3D;strictMax?:boolean;offsetLabel?:boolean;roof?:CitySite['labelRoof'];campus?:{switchSpan:number;kind:'campus'|'building'}};
type SiteDetail={site:CitySite;labels?:Label[];near:number;far:number;loadSpan:number;coverage:SiteCoverage;model?:T.Group;bounds?:T.Box3;loading?:boolean;retryAt?:number;lastSeen?:number};
type CloseArtwork={span:number;load?:()=>Promise<T.Group>;group?:T.Group};
type MetroDetail={station:Station;coverage:SiteCoverage;model?:T.Group};
type CameraArrival={ready?:()=>void;done:()=>void};
type RegionalTree={x:number;z:number;s:number;kind:string};
type TreeClearance=(tree:RegionalTree,minimum:number)=>number;
type KbrTile={key:string;base:T.Group;fallback:T.Group;fit:TreeClearance;trees:CanopyTree[];
  facades:KbrFacade[];coverage:SiteCoverage;loadAfter:number;requested?:boolean;loaded?:boolean;planting?:Generator<void>;
  near?:T.Group;closeTrees?:T.Group;shade?:T.Mesh<T.InstancedBufferGeometry,T.MeshBasicMaterial>;work?:Generator<void>;started?:number};
type SiteFootprintOverview={group:T.Group;footprints:T.Object3D[]};
type TileStyle={streets:T.Group;streetOverview?:T.Group;roads:RoadDetail;buildings:SiteCoverage;
  mass:T.Group;buildingOverview?:T.Group;siteFootprintOverview?:SiteFootprintOverview;
  trees:T.Group;lights:T.Group;start:number;kbr?:KbrTile};
const dummy=new T.Object3D();
const palette=['#beb7b1','#acb9b5','#c8bbac','#b7bead','#d0c6b5','#bb9d8d','#b7b6ba','#b7b8a8'];
const landmarkMassing=[...skylineFootprints,...hitecFillFootprints,...hitecCampusMassing,ascendasAnnexMassing,...heritageMassing,...districtMassing,broadwayMassing,...jubileeVenueMassing,...venueMassing,...busMassing,...kukatpallyMassing,...westernStreetscapeFootprints,...hitexApproachMassing,...gachibowliSportsMassing,...bolarumMassing,
  ...khajagudaMassing.buildings as {tilePoint:MapPoint;building:Building}[]];
const retiredBitsFootprints=new Set(bitsCampusFootprints.retired);
const bitsSportsGround=(area:MapPolygon)=>area.k==='pitch'&&area.p.length>0&&
  area.p.every(([x,z])=>x>=1150&&x<=1202&&z>=-1547&&z<=-1494);
const cutsBitsCourtPath=(road:Road)=>{
  if((road.k!=='footway'&&road.k!=='path')||!road.p.some(([x,z])=>x>1170&&x<1177&&z>-1525&&z<-1515))return;
  return (x:number,z:number)=>bitsCampusFootprints.courts.some(ring=>pointInPolygon(x,z,ring));
};
const oldCityFootprintCorrections={...palaceNeighbourFootprints,...devdiForecourtFootprints,...precinctEdges,...marketClearance};
const secunderabadFootprintCorrections:Record<string,number[][]|null|undefined>=secunderabadCorrections;
// Survey footprints fully inside active carriageways with no corresponding building in aerial imagery.
const replacedFootprints=new Set([
  // Land parcel spanning several streets, never a building, even at overview scale.
  'b09e2b4c-9682-4b9c-8b11-b47e5daa1968', // Karimabad Co-operative Housing Society
  // Small duplicate roof outlines nested entirely inside the Tilak Road shops.
  '4ed21d6e-ffaa-4dbf-b4cb-a50badabb7b7',
    '3d189098-cc52-41ff-b492-7048e0fdcd9d',
    '842cfb9f-7354-4ce4-ad1a-92924fdca974',
  // Old sheds within the forecourts of Sapphire, Sri Sai Bhavani and Jawahar Nagar.
  '88963904-8052-4512-a1ed-e20c221500b3','6b9d5127-e6ea-48ab-bc21-49e4522a3117',
  'b569a9d9-e912-41b3-8b1c-aef78de19154','7f40fb8b-e8d7-4540-8f86-6a3328708135',
  '1d5babf1-a1c4-4c78-8b1e-29dd08217d9b','d5b3e5ab-fd67-4056-81fb-f3f4e3f4f446',
  // Superseded generic shells obstructing the Pista House entrances.
  '0bdf6213-fd4b-420a-ad5b-74ce6a81dba7','0ecfc2ff-2ab3-4fa7-913e-42de90625f3a',
  'd7af7f6c-cc98-4812-9550-14055f8de480','c74ff394-9136-4cb1-9262-bf7ed779eab7','e524bcf9-3474-4ac5-a658-42063323b9cf',
  // Small shed embedded in the Mahabodhi stupa perimeter.
  '6fe638ec-a40c-4c35-8a0d-7130197581af',
  // Obsolete huts in the wooded folds below the Secret Lake viewpoint.
  '469c6cd1-f9cb-4398-8819-8a8810103ce7','7f04c2e7-f992-4c5d-9873-327b34d49ec3',
  'bd68219b-8743-4243-8a8f-58c910a1d2e5','95d2e4f9-c2db-4d85-b35b-c98c1031d168',
  // Old block masses in the south-bank shrine groves.
  '4e0dd4f7-cc6f-4b48-ab29-0a8982018510','ff1ab0fb-6aa4-4d20-87b1-46d6081eb17c',
  '404b9508-94ac-4108-b9bf-349ce11684b8','d3de3f75-afbd-4442-adfd-7030418dc3b3',
  // Legacy kiosk and mosque masses straddling the walking track.
  '9dfa8050-f2aa-4cc5-aab3-9ff5bc9d547f','185c88c5-db59-4b7d-8524-1db56b18948f',
  'bd4a8c0d-edcc-4c3f-b2c8-2864c032876c','1394dab2-3542-4be0-97e9-a931a8586552',
  // Former island shed, tank service sheds and southern lookout infill at Durgam.
  '50ae0d86-46f1-40e1-bad7-357e92d06c4d','45ea143f-75d1-41b8-b5b6-a65544a48864',
  'c924ae58-4d54-4aa3-a650-a0cc25fda558','af0fac92-af7d-41d7-b225-936ae22ad1ab',
  'dd8f4d55-19c2-44af-928e-c4d9e7a73e56','3db7770c-2b7f-45e2-a46a-db4816e1886d',
  // Obsolete west abutment sheds, one intersecting the Durgam pier.
  '9f1a528a-6899-4912-bb9b-aea4525db5c2','c7879981-4360-4ed3-ab2e-8784214227ed',
  // Old sheds under the two new blocks and the Myscape Road plots.
  '646d29a8-3e5f-4d35-bfc4-5bafde2c3753',
  '7df68cba-4f7f-4610-b761-7bbdbb154591',
  '0dcefffd-ab9a-4255-87bc-d02fd7b03377',
  '3a2faf45-b74f-45dd-9c40-d19019ec2961',
  '91e140a0-e5e9-4020-a5d9-3cdfa88a6759',
  'b2886a31-62af-4de6-babb-02e193110396',
  'b75f5c9d-dab3-4d9e-a6a3-c84eaaf6c18a',
  '31e90e94-61be-4888-8506-0f9650c6ce79',
  '94827331-52da-403e-b6c2-2bc3d0ae4056',
  'f80afb6b-5005-4ffe-a732-9423ac7e3946',
  '8598aa67-12a6-4698-a280-8962d5fe817b',
  'bf467820-7367-450a-8ec8-be7269039938',
  '42300ee2-05fd-471b-86d2-708e2ea57ec6',
  '9416d675-3886-4525-8e31-658b02316d58',
  '51493a44-0b67-4223-b477-2f776caafc69',
  'e0f7d2fe-0eea-417d-bca8-e120a48ad08a',
  '75b1abfe-6fdb-46b9-b698-f8f5e2b46d6d',
  '4ae97dc2-45d9-4866-bdf5-3049bb06d9b0',
  'e1315c92-ac32-4e4f-b65f-f8bb2c6bfc49',
  '1f52d32e-08a8-4a1b-ac65-fa56e2858dc3',
  '804d0273-be50-4707-8006-427ee913f971',
  '15858536-3eaa-4b85-8ef3-1749a527962e',
  'cc001b32-33f8-4501-9044-a2aaa20249be',
  'a5a13a17-34d7-4eb8-ae9d-6f0ddeb9c16d',
  '419e3a64-da96-431c-8a17-280fa6e18ddf',
  '297ec2a1-f27d-4ae3-a37f-142ed0310a29',
  // Superseded by the Road No. 2 compounds and their arrival courts.
  'c5327f25-18f3-4402-97cc-6e6af00b8cbf','7586f437-0de8-4df3-91f2-7a843a95a27c',
  '060281a5-dd8d-489f-9bda-4f934877d08f','bb9c25fa-0a9f-4f6a-876f-96489336a841',
  'fd3b90d7-ce17-4954-822f-0c57307ccf29','43d190bf-2d7e-4ec1-baaf-7b8fb807932f',
  '857f54bc-2356-45cf-86d9-c485578b2404','0a3674d9-5fe9-41a4-8c21-5c06535c3d17',
  '92f805c3-c5e9-4269-8b92-746abc9129fe','dcb693a8-3eee-44f9-89e9-da829ac39c38',
  '04f28ea3-4150-415f-8533-3292448b5895','609d86e3-7608-4709-bba0-8f338e9f53e8',
  // Replaced by the Aquila gatehouses, podiums and shared landscaped forecourt.
  '95845458-0009-4471-8a33-d47f7b2ec872','82bf4fee-220a-4223-82c1-8ac0a726da61',
  '3aacd331-ccdc-4012-9089-f9fb42dba6e0','b5033aa4-420e-430e-9dd6-03ff621cf1fa',
  '5d250608-0aae-4cf4-bd78-6c2e9f555e20','20ea0eba-494d-49fc-a0fd-ca3b5fd05021',
  '97414ad9-bd58-448c-bfb4-b9d8508cd87f','5d987314-f317-498e-a2f2-afc7ed2c4a34',
  '407e52a4-c8b5-48a5-a674-83eaa0794f2b','56bf0a2f-72b6-4db3-8ec2-18469dc2163b',
  'c5bd5e54-16b6-4faf-bc3f-f15a80d15f1a','5b2132a0-0475-43a5-831a-c926ea0756b0',
  '7b6ca1d8-56f2-4ebf-94c4-8422a99f642f','99befd08-8249-4696-a8de-845d114176f6',
  '29f9d973-a779-428e-b21f-5cffc86993e8',
  // The residence and formal lawns replace the old Nilayam infill.
  '85b04ec1-a89b-4e3a-8bc5-15e4a5d4dc85','75f644f5-f73d-4f98-ada7-d690ae34d656',
  // The League's pitch-side sheds and ticket booth now belong to the compound.
  '39574987-0f62-4677-9cf8-fe8d0a812b10','28b26bb5-0e51-48ed-b045-9044ce1e1d28',
  '4a672bc3-004a-40bf-99c8-c4f6deef2832','bd77f5dd-75c1-43c4-87fa-2255569116c1',
  'df203887-75a7-49d3-9bfd-fbed2f0ce41e',...Object.values(surveyedRetiredFootprints).flat(),...banjaraPerimeterArtefacts,...jubileeVenueArtefacts,...replacedHotelArtefacts,...retiredHpsFootprints,...retiredHaveliFootprints,...falaknumaMapCorrections.retired,...manuuMapCorrections.retired,...osmaniaFootprints.retired,...sunnamOldFootprints,...thammidikuntaRetiredFootprints,...pavementArtefacts,...pahadiClearedFootprints,...retiredPrecinctFootprints,...retiredMusheerabadFootprints,...retiredNewLandmarkFootprints,...retiredInorbitFootprints,...supersededSaidabadFootprints,...supersededMcemeFootprints,...supersededSkylineFootprints,...supersededHitecFootprints,...supersededHeritageFootprints,...supersededVenueFootprints,...supersededHitexApproachFootprints,...supersededGachibowliSportsFootprints,
  ...retiredBundBuildings,...khajagudaMassing.retired,...supersededKukatpallyFootprints,...retiredIndustrialFootprints,...retiredBanjaraHotelFootprints,...supersededRaidurgDetailFootprints,...supersededHitecCampusFootprints,
  ...anandbaghRetired,...retiredIsbFootprints,...retiredZooAviaryFootprints,...retiredBolarumFootprints,...retiredYapralFootprints,...retiredLakeshoreFootprints,...retiredWaterfrontFootprints,...retiredTerminalFootprints,...raidurgSkywalkFootprints,...supersededMaxQFootprints,...supersededAerocityFootprints,
  // The RGIA canopy spans a working bus lane. Retire its solid collision box too.
  rgiaForecourtFootprintId,
  // The surveyed Punjagutta Metro model puts the station above the road.
  '2b030d23-f025-4d52-8a71-521a2e04265d',
  // Obsolete structures and duplicate gate parts on the Secretariat paths and parking areas.
  '9d9945e6-70f9-4e0d-95cc-c9ba1d915cb7','26f11b9d-b32e-4d66-945c-8fc8d046850b',
  'ae50f28f-04d3-40bc-b820-c0a2dd33d62b','35b0bb6b-0ec9-4fb8-91dc-aedf0ac07458',
  'de99aab5-0b87-44e6-89cd-5942572ed45a','791637a3-1c1b-4f94-acd9-8615a4e2c9ff',
  'b2a2d245-40c1-4819-add9-df08bf0cf7d4','bfbf100b-174b-405e-b991-9e67cead1167',
  'd310562a-ad75-487c-a30d-cdab30388580','3ca57733-89c4-4910-8d16-bd927bc1e1af',
  '8793a4f3-e250-46b3-b4b2-e49398858aed','518a0207-3a02-4f01-beee-5037ae5ae62c',
  '36ba065e-f2c8-47a0-a8fe-fd2f12b73b2a','4a6f1bbd-9f73-4386-892e-72e025627943',
  'ba98f05c-dff4-41b0-96e3-97f9d15fbf63',
  // The south overflow lot also inherited a patch of yard fixtures as buildings.
  '0f5bfff5-648e-45cc-934c-0ef811c33f2f','054dc3ab-1529-454b-9aa7-5543b7323111',
  '9c839ea9-460e-4120-9b74-e09484a7e3ed','0e25d085-fcfc-41e4-afc8-136e0b681a94',
  '1c3071ed-c903-4cbd-b862-cc816c5f76ce','639a782a-8852-4309-8d17-e0c59c54928c',
  '12f59163-8b8c-4141-9e5d-de00195d6f58','0a1ac260-e40c-4a47-a6d0-6f3c59dad934',
  // A compound wall at Falaknuma was imported as a building across the carriage drive.
  'f08a0865-047e-4362-b053-1d2ff15851dc',
]);
const campusDining=new Map([
  ...knowledgeCityRestaurants.map(shop=>[shop.id,'knowledge-city-grounds'] as const),
  ...gardenDining.map(shop=>[shop.id,'knowledge-city-garden-court'] as const),
]);
const placesById=new Map(places.map(place=>[place.id,place]));
const landmarkTotal=placesById.size.toLocaleString('en-IN');
const busSites=new Set(places.filter(p=>/bus (station|depot|stand|terminal)|TGSRTC depot/i.test(p.name+' '+p.category)).map(p=>p.id));
const metroClock=new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
const openSiteGrounds=new Set(['Gen Krishna Rao Parade Ground','Gymkhana Grounds','Nehru Zoological Park','Rajiv Gandhi International Cricket Stadium','Lal Bahadur Shastri Stadium','NTR Stadium','GMC Balayogi Athletic Stadium']);
const majorDistricts=new Set(['secunderabad','patancheru','kukatpally','gachibowli','kondapur','narsingi','uppal','lb nagar','hayathnagar','shamshabad','alwal','cherlapally','old city','hitec city','golconda','rajendranagar']);

const abidsCorrections={
  ...grandHotelFootprints,
  '5dee8be4-a0f9-402e-beb5-b7aa6a3d387f':udayFootprint,
  'e6774620-2640-4374-afcd-5e4824d25f87':[...cityPlazaRing,cityPlazaRing[0]],
};

function fixLocalMatrix(node:T.Object3D){
  node.updateMatrix();
  node.matrixAutoUpdate=false;
}

export class City {
  // Keep the artwork import behind the city chunk so its shared layouts stay bundled.
  static primeArtwork(id?:string|null){
    const entry=id?citySiteById.get(campusDining.get(id)??id):undefined;
    const site=entry?.artworkSiteId?citySiteById.get(entry.artworkSiteId):entry;
    if(site)void import('./city-site-models').then(module=>module.prefetchCitySite(site)).catch(()=>{});
  }

  readonly scene=new T.Scene();
  private readonly haze=new T.Fog(0xefece2,25000,25001);
  private readonly focusBands=document.createElement('div');
  private edgeFocus=0;
  readonly camera=new T.OrthographicCamera(-400,400,300,-300,1,25000);
  readonly renderer:T.WebGLRenderer;
  readonly controls:MapControls;
  readonly root:T.Group=new VisibleLayer();
  readonly labelRoot:HTMLElement;
  private readonly labels:Label[]=[];
  private readonly labelsById=new Map<string,Label>();
  private readonly massingByTile=new Map<string,Building[]>();
  private addLabel(label:Label){
    this.labels.push(label);
    if(label.requiredSite)(label.requiredSite.labels??=[]).push(label);
    if(label.id&&!this.labelsById.has(label.id))this.labelsById.set(label.id,label);
  }
  private measureLabel(label:Label,model:T.Object3D,span:number){
    this.labelWindow=undefined;
    // Explicit roof outlines identify an individual tenant on a shared site.
    const pin=label.position;
    label.grade=this.elevationAt(pin.x,pin.z);
    const tenant=model.userData.tenantRoofs?.get(label.id);
    if(tenant){
      label.roof=tenant.ring;
      pin.y=tenant.top;
      this.labelsDirty=true;
    }
    if(label.roof)return;
    label.profile=labelProfile(model,pin,span,label.grade,label.id);
    this.labelsDirty=true;
  }
  private readonly labelOrders:Label[][]=[];
  private sortedLabelCount=0;
  private labelFocus?:string;
  private readonly projectedLabel=new T.Vector3();
  private transitStatus?:HTMLElement;
  private citySummary=landmarkTotal+' landmarks';
  private flightStatus='';
  private nextTransitStatusAt=0;
  private tiles:RegionTiles;
  private motion:CityMotion;
  private readonly railDisplay=new RailDisplay();
  private readonly levelCrossings=new LevelCrossings(gates,this.railDisplay.visibleAt);
  private liveFlights:LiveFlights;
  private tracks=new T.Group();
  private readonly transitHighlights={
    metro:{near:new T.Group(),far:new T.Group(),bounds:new T.Box2(),ready:false},
    rail:{near:new T.Group(),far:new T.Group(),bounds:new T.Box2(),ready:false},
  };
  private treesClearOf:T.Box3[]=[];
  private landmarks=new VisibleLayer();
  private replaceBuildings:{x:number;z:number;r:number}[]=[];
  private readonly landmarkFootprints=new Set<string>([
    ...Object.values(surveyedLandmarks).flatMap(site=>site.footprintIds),
    ...citySiteById.get('wonderla-hyderabad')!.footprintIds,
    ...railStationSites.flatMap(site=>site.footprintIds),...moulaRailFootprints.diesel,...moulaRailFootprints.emu,
    ...metroFootprintIds,...ameerpetStationFootprints,...mgbsPavilions,'d23911d9-a3cd-43c7-847b-04232c16bc84',
  ]);
  private flightLabels:HTMLElement;
  private readonly railPins:RailPins;
  private readonly movingLabelObstacles:RailPinBounds[]=[];
  private readonly trainLabelObstacles:RailPinBounds[]=[];
  private transportFocus:TransportFocus='city';
  // Aircraft changes the overlay, not the network or artwork beneath it.
  private get groundFocus() {
    return this.transportFocus==='aircraft'?'city':this.transportFocus;
  }
  private readonly regionRoads=new T.Group();
  private readonly groundRail=new T.Group();
  private regionalRoadPreparation?:RegionalSurfacePreparation<Road>;
  private railwayPreparation?:RegionalSurfacePreparation<RailwayPath>;
  private crossingSurfaces?:RegionalSurfacePreparation<()=>T.Group>;
  private crossingDetails?:RegionalSurfacePreparation<()=>T.Group>;
  private readonly railDetail=new T.Group();
  private readonly roadSignals:TrafficSignals;
  private readonly overheadRoads:readonly Road[];
  private railDetailPreparation?:RegionalSurfacePreparation<RailwayPath>;
  private railDetailPlan?:ReturnType<typeof createRailOverhead>;
  private railDetailTimer?:number;
  private railDetailTexture?:T.Texture;
  private railHighlightPreparation?:{near:RegionalSurfacePreparation<RailwayPath>;far:RegionalSurfacePreparation<RailwayPath>};
  private readonly viewFrustum=new T.Frustum();
  private readonly viewProjection=new T.Matrix4();
  private readonly gesturePoint=new T.Vector3();
  private readonly gestureOffset=new T.Vector3();
  private readonly gestureDirection=new T.Vector3();
  private readonly touchMoves:{from:TouchFrame;to:TouchFrame}[]=[];
  private readonly mapInputAbort=new AbortController();
  private gestureZoom?:{target:number;x:number;y:number};
  private mobileViewport=false;
  private overviewRaster=false;
  private motionRaster=false;
  private lastSlowGestureFrame=-Infinity;
  private slowGestureFrames=0;
  private canvasFrame!:DOMRect;
  private controlGesture=false;
  private gestureMoved=false;
  private desktopOverviewSlowUntil=0;
  private mobileMotionUntil=0;
  private zoomSettleUntil=0;
  private detailWait?:{promise:Promise<void>;resume:()=>void};
  private detailedWater=new T.Group();
  private bridge:ReturnType<typeof createDurgamBridge>;
  private readonly roadGradeAt:ReturnType<typeof createRoadGrades>;
  // Tile-level indexes are unused at overview zoom. Retain the same road
  // objects as the renderer, and build each index only on its first lookup.
  private streetEdgeIndex?:Map<string,Road[]>;
  private markingIndex?:Map<string,Road[]>;
  private get streetEdges(){
    return this.streetEdgeIndex??=indexStreetEdges(this.overheadRoads,this.data.meta.tileSize);
  }
  private get roadMarkings(){
    return this.markingIndex??=indexRoadMarkings(this.overheadRoads,this.data.meta.tileSize);
  }
  private readonly roadWidth:ReturnType<typeof fitParallelRoads>;
  private flag:ReturnType<typeof createSanjeevaiahFlag>;
  private readonly elevationAt=(x:number,z:number)=>this.terrain.sampleSurface(x,z);
  private readonly fineRoadGrade=(road:Road)=>
    road.p.some(([x,z])=>x>-858&&x<-742&&z>-334&&z<-275)||isGachibowliDeck(road)||roadNearRailGrade(road.p);
  private readonly roadCut=(road:Road)=>{
    if(road.y===1&&road.k==='secondary')return (x:number,z:number)=>this.bridge.coversRoad(x,z);
    if(road.k==='footway'&&road.y===1&&road.p.some(([x,z])=>x===211.26&&z===284.66))return ()=>true;
    const sideCut=trenchSideStreetCut(road);
    if(sideCut)return sideCut;
    const raceCut=racecourseRoadCut(road);
    if(raceCut)return raceCut;
    if(road.k==='footway'&&!road.y&&road.p.some(([x,z])=>x>-988&&x<-967&&z>-606&&z<-592))
      return (x:number,z:number)=>
        (x>-979.56&&x<-979.37&&z>-593.81&&z<-593.59)||
        (x>-987.40&&x<-987.14&&z>-593.63&&z<-593.39)||
        (x>-982.19&&x<-981.89&&z>-605.23&&z<-604.97)||
        (x>-967.92&&x<-967.30&&z>-599.98&&z<-599.38);
    if((road.y??0)>=0&&road.profile!=='rgia-departures'&&
      Math.min(...road.p.map(p=>p[0]))<-39&&Math.max(...road.p.map(p=>p[0]))>-607&&
      Math.min(...road.p.map(p=>p[1]))<1986&&Math.max(...road.p.map(p=>p[1]))>1822){
      const freight=road.k==='service'||road.k==='residential'||road.k==='unclassified';
      return (x:number,z:number)=>this.cutsRgiaPavement(x,z)||insideKartainment(x,z)||
        (freight&&x>-531&&x<-177&&z>1837&&z<1898&&rgiaFreightSurfaces.some(ring=>pointInPolygon(x,z,ring)));
    }
    // The fort scene owns the hill walks, garden terraces and ticketed approach.
    if(!road.y&&(road.k==='footway'||road.k==='path')&&
      road.p.some(([x,z])=>x>-706&&x<-654&&z>210&&z<271)){
      return (x:number,z:number)=>x>=-706&&x<=-654&&z>=210&&z<=271;
    }
    // Internal paths in the Qutb tombs precinct use the surveyed limestone scene.
    if(!road.y&&road.k==='service'&&road.p.some(([x,z])=>x>-762.4&&x<-709.7&&z>89.5&&z<134)){
      return (x:number,z:number)=>x>-762.4&&x<-709.7&&z>89.5&&z<134&&(x>-750.5||z>108.5);
    }
    return cutsBitsCourtPath(road)??mahindraPavementCut(road)??secunderabadStationPavementCut(road)
      ??auditoriumPavementCut(road)??mmtsFootbridgePavementCut(road);
  };
  private readonly roadHeightAt=(x:number,z:number,road:{p:readonly (readonly number[])[];k?:string;y?:number;profile?:string})=>{
    // Ordinary surface streets never use a named flyover profile or a
    // raised deck. Preserve local trench and bridge exceptions at grade.
    if(!road.profile&&!road.y){
      const lift=lakdikapulRoadLift(x,z,road)??(nearRailGrade(x,z)
        ?railwayUnderpassLift(x,z,road)??railwayOverpassLift(x,z,road):0);
      return this.elevationAt(x,z)+lift+roadSurfaceLift(road);
    }
    if(road.profile==='rk-puram-flyover')return this.elevationAt(x,z)+rkPuramFlyoverLift(x)+roadSurfaceLift(road);
    const grade=road.profile==='alwal-flyover'?alwalFlyoverLift(x,z):
      gachibowliFlyoverLift(road.profile,x,z)??rgiaDepartureLift(x,road)??saidabadRoadLift(x,z,road)??lakdikapulRoadLift(x,z,road)??
      railwayUnderpassLift(x,z,road)??Math.max(railwayOverpassLift(x,z,road),this.roadGradeAt(x,z,road));
    const terrain=this.elevationAt(x,z)+grade+roadSurfaceLift(road);
    if(road.profile==='lb-nagar-underpass')return terrain+lbNagarRoadDepth(x,z);
    const musi=musiRoadDeck(x,z,road.k,road.y,this.elevationAt);
    if(musi!==undefined)return musi;
    if(road.y!==1||road.k!=='secondary')return terrain;
    const deck=this.bridge.deckHeightAt(x,z);
    if(deck!==undefined)return deck+.012;
    const approach=this.bridge.approachAt(x,z);
    return approach?T.MathUtils.lerp(terrain,approach.height,approach.mix):terrain;
  };
  private readonly vehicleFits=(x:number,z:number,y:number,w:number,dx:number,dz:number)=>{
    const tile=this.tiles.at(x,z);
    const size=this.data.meta.tileSize,rx=Math.abs(dx)+w,rz=Math.abs(dz)+w;
    if(tile?.object&&x-rx>=tile.x&&x+rx<tile.x+size&&z-rz>=tile.z&&z+rz<tile.z+size){
      const index=tile.object.userData.roadClearance as RoadClearance;
      return index.vehicleFits(x,z,y,w,dx,dz);
    }
    // At a streaming seam each bumper can see a different set of walls.
    return this.roadClearanceAt(x,z,y,w)>=w&&this.roadClearanceAt(x+dx,z+dz,y,w)>=w&&
      this.roadClearanceAt(x-dx,z-dz,y,w)>=w;
  };
  private readonly roadClearanceAt=(x:number,z:number,y:number,range:number)=>{
    const current=this.tiles.at(x,z);
    if(!current?.object)return range;
    const tileSize=this.data.meta.tileSize;
    if(x-range>=current.x&&x+range<current.x+tileSize&&z-range>=current.z&&z+range<current.z+tileSize){
      const index=current.object.userData.roadClearance as RoadClearance;
      return index.nearbyDistance(x,z,y,range);
    }
    const seen=new Set<T.Group>();
    let best=range;
    for(const dx of [-range,range])for(const dz of [-range,range]){
      const tile=this.tiles.at(x+dx,z+dz)?.object;
      if(!tile||seen.has(tile))continue;
      seen.add(tile);
      const index=tile.userData.roadClearance as RoadClearance;
      best=index.nearbyDistance(x,z,y,best);
      if(best===0)return 0;
    }
    return best;
  };
  private clouds:ReturnType<typeof createCloudBank>;
  private readonly buildingTiers=new WeakMap<Tile,Building[]>();
  private readonly wonderlaBounds=new T.Box3(new T.Vector3(649,-60,2076),new T.Vector3(695,60,2114));
  private wonderlaPreview?:T.Mesh;
  private marketOverview?:ReturnType<typeof createMarketOverview>;
  private sceneSpan=0;
  private labelsDirty=true;
  private readonly cameraDirection=new T.Vector3();
  private readonly cameraTarget=new T.Vector3();
  private water=createWater();
  private readonly districtWater:{
    feature:MapPolygon;profile:WaterProfile;bounds:T.Box3;
    meshes:T.Mesh<T.BufferGeometry,T.Material>[];base:T.MeshBasicMaterial;
    water?:ReturnType<typeof createDistrictWater>;retryAt:number;loadedAt:number;
  }[]=[];
  private readonly terraces=new StreetTerraces(mesh=>this.transitCutaway.attach(mesh));
  private overviewBuildings=false;
  private facadeDetail={value:0};
  private nightDetail={value:0};
  private airport:Airport;
  private transitData:TransitData;
  private stationModels?:T.Group;
  private stationLinking=false;
  private readonly stationApproach=new T.Sphere(new T.Vector3(),65);
  private readonly transitCutaway=new TransitCutaway();
  private metroModels=new VisibleLayer();
  private metroDetails:Map<string,MetroDetail>;
  private readonly guidewayGrade:ReturnType<typeof metroGrade>;
  private metroRoutes:Map<string,Route>;
  private metroColors:Map<string,string>;
  private metroRequest?:Promise<void>;
  private metroRetryAt=0;
  private metroBlockCoverage:SiteCoverage={value:0};
  private railStations=new VisibleLayer();
  private readonly localStations:typeof railStationSites;
  private readonly haltMargins:ReturnType<typeof railHaltMargins>;
  private readonly railModelById=new Map<string,T.Group>();
  private readonly forecourts:{station:T.Group;id:string;people:ReturnType<typeof import('./junction-traffic').forecourtPassengers>;load:number}[]=[];
  private junctionWorks?:{station:T.Group;cranes:ReturnType<typeof import('./junction-cranes').createJunctionCraneMotion>;traffic:ReturnType<typeof import('./junction-traffic').junctionTraffic>};
  private readonly secunderabadParkingCoverage={value:0};
  private railStationArtwork?:typeof import('./rail-station-models');
  private railStationRequest?:Promise<void>;
  private railStationRetryAt=0;
  private stationPlaces=new Map<string,Place>();
  private shufflePlaces:Place[]=[];
  private officeModels=new VisibleLayer();
  private officeRequest?:Promise<void>;
  private officeRetryAt=0;
  private siteModels=new VisibleLayer();
  private readonly freightCoverage={value:0};
  private readonly landmarkPreviews:LandmarkPreviews;
  private readonly siteDetails:SiteDetail[]=customSites.map(site=>{
    const [near,far]=siteDetailSpans(site);
    return {site,near,far,loadSpan:far+Math.min(50,far*.30),coverage:{value:0}};
  });
  // Only installed models need animation and fading while the camera moves.
  private readonly loadedSites:SiteDetail[]=[];
  private readonly detailById=new Map(this.siteDetails.map(detail=>[detail.site.id,detail]));
  private readonly wonderlaCoverage=this.detailById.get('wonderla-hyderabad')!.coverage;
  // Keep a local shortlist while models stream in. Only geometry determines
  // membership. Retry times, visibility and focus still change every frame.
  private readonly vicinity={x:NaN,z:NaN,range:0,span:0,sites:[] as SiteDetail[]};
  private readonly byLoadSpan=[...this.siteDetails].sort((a,b)=>b.loadSpan-a.loadSpan);
  private readonly officeDetails=hitecOffices.map(site=>({site,spans:officeDetailSpans(site),coverage:{value:0},model:undefined as T.Group|undefined,bounds:undefined as T.Box3|undefined}));
  private readonly siteFootprints=new Map([...this.siteDetails,...this.officeDetails]
    .flatMap(detail=>detail.site.footprintIds.map(id=>[id,detail] as const)));
  private readonly siteFootprintHeights=new Map([
    ...heritageContextHeights,
    ...customSites.flatMap(site=>site.footprintHeights?.map((height,i)=>[site.footprintIds[i],height] as const)??[]),
    ...hitecOffices.flatMap(site=>site.footprintIds.map(id=>[id,site.height] as const)),
  ]);
  private siteArtwork?:typeof import('./city-site-models');
  private siteRequest?:Promise<void>;
  private requestedSite?:SiteDetail;
  private requestedRange?:[number,number];
  private requestedSiteJob?:{detail:SiteDetail;abort:AbortController};
  private airportLandside?:T.Group;
  private readonly landsideCoverage={value:0};
  private airportLoadedAt=Infinity;
  private airportKarts?:ReturnType<typeof addKartainment>;
  private rgiaScenery?:T.Group;
  private rgiaCargo?:ReturnType<typeof createCargoTrucks>;
  private airportDetailRequest?:Promise<void>;
  private retryAirportDetailsAt=0;
  private airframeRequest?:Promise<void>;
  private airframeAssetsReady=false;
  private busTerminals:{model:T.Group;activity:import('./bus-activity').BusActivity}[]=[];
  private ntrTrainStart=0;
  private siteActivities:{model:T.Group;activity:SiteActivity}[]=[];
  private lowerTankBundActivities:{model:T.Group;activity:LowerTankBundActivity}[]=[];
  private infrastructureActivities:{model:T.Group;activity:InfrastructureActivity}[]=[];
  private workyards:{model:T.Group;activity:NonNullable<import('./workyard-activity').WorkyardActivity>}[]=[];
  private zoo?:{model:T.Group;activity:ReturnType<typeof import('./zoo-activity').createZooActivity>};
  private readonly onZooDetailReady=()=>{this.needsRender=true;};
  private uppalCricket?:{model:T.Group;activity:ReturnType<typeof import('./uppal-cricket').createUppalCricket>};
  private waterParks:{model:T.Group;activity:ReturnType<typeof import('./wonderla-activity').createWaterParkActivity>}[]=[];
  private toyTrainStart=0;
  private siteBuildAbort=new AbortController();
  private officeById=new Map(hitecOffices.map(site=>[site.id,site]));
  private airportGround?:T.Group;
  private terminalSections?:ReturnType<typeof airportTerminalSections>;
  private terminalDisplays?:T.Group;
  private nextRemoteStand=0;
  private readonly maintenanceFleet=new T.Group();
  private overlapsHakimpet?:ReturnType<typeof hakimpetClearance>;
  private hakimpetLights?:ReturnType<typeof secondaryRunwayLights>;
  private militaryDisplay?:T.Group;
  private rollingStock?:T.Group;
  private rollingStockRequest?:Promise<void>;
  private rollingStockRetryAt=0;
  private airportService?:ReturnType<typeof createApronService>;
  private rgiaField?:ReturnType<typeof createRgiaPavement>;
  private begumpetField?:Parameters<typeof setAirportPavementLighting>[0];
  private begumpetArtwork?:Generator<void,void>;
  private begumpetArtworkTimer?:number;
  private begumpetTerminal?:T.Group;
  private begumpetReady=false;
  private readonly rgiaBounds:T.Box3;
  private readonly rgiaBoundary:MapPoint[];
  private readonly overlapsRgiaPavement:ReturnType<typeof airportPavementClearance>;
  private readonly cutsRgiaPavement:ReturnType<typeof airportRoadClearance>;
  private readonly begumpetBounds:T.Box3;
  private begumpetParked?:T.Group;
  private begumpetDisplays?:ReturnType<typeof parkedBegumpetAircraft>;
  private readonly begumpetStands:T.Sphere[];
  private flyby?:ReturnType<typeof airshowMotion>;
  private readonly circuitBounds=new T.Box3(new T.Vector3(-370,-60,-800),new T.Vector3(900,140,-460));
  private readonly airshowDisplays=new Map<T.Object3D,boolean>();
  private begumpetService?:ReturnType<typeof createApronService>;
  private mapTargets:MapTarget[]=[];
  private activePlace?:{id:string;exhibit?:boolean;anchor:T.Vector3;initialSpan:number;labelSpan?:number;accessView?:{anchor:T.Vector3;span:number}};
  private stationAccessOverlay?:T.Group;
  onPlaceSelect:(place:Place)=>void=()=>{};
  onPlaceClear:()=>void=()=>{};
  onAircraftSelect:(flight:AircraftSelection)=>void=()=>{};
  onAircraftUpdate:(flight:AircraftSelection|undefined)=>void=()=>{};
  private trackedFlight?:string;
  private awaitingAircraft=false;
  private trackedTrain?:number;
  private trackedTrainNumber?:string;
  private lastTrainDetailsAt=0;
  onTrainSelect:(train:RailwayDetails)=>void=()=>{};
  onTrainUpdate:(train:RailwayDetails|undefined)=>void=()=>{};
  private trainFocusPoint=new T.Vector3();
  private beforeAircraft?:{lon:number;lat:number;span:number;angle:number;polar:number;place:string};
  private lastAircraftDetails=0;
  private readonly aircraftFocusPoint=new T.Vector3();
  private readonly siteNightField=new SiteNightField();
  private detailOffset=0;
  private detailOffsetTarget=0;
  private detailSideOffset=0;
  private detailVisibleFraction=1;
  private sun=new T.DirectionalLight('#fff9ee',2.05);
  private readonly sunPaint=new SolarPaint();
  private readonly previousSun=new SolarPaint();
  private readonly nextSun=new SolarPaint();
  private paintTransition?:number;
  private readonly solarShadows={offset:{value:new T.Vector2()},strength:{value:0}};
  private readonly aircraftShadows=new AircraftShadows(this.solarShadows,this.elevationAt);
  private readonly solarShadowMaterials=new Set<T.Material>();
  private solarShadowsVisible=false;
  private sky=new T.HemisphereLight('#edf3fa','#a6a6a1',1.40);
  private readonly drawingSize=new T.Vector2();
  private readonly viewportSize=new T.Vector2();
  private lastTime=0;
  private lastRender=0;
  private simTime=0;
  private roadTime=0;
  private roadTrafficAfter=Infinity;
  private roadTrafficTimer?:number;
  private onView:()=>void;
  private motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  private paused=this.motionQuery.matches;
  private disposed=false;
  private terrainPaint?:T.CanvasTexture;
  private terrainCutaway?:T.Object3D;
  private groundTexture?:T.CanvasTexture;
  private mainlandPaintReady?:Promise<void>;
  private regionalWater?:RegionalWater;
  private lakeGeometry?:(feature:MapPolygon)=>T.BufferGeometry|undefined;
  private regionalWaterRetryAt=0;
  private regionalPaintAfter=Infinity;
  private woodland?:ReturnType<typeof woodlandIndex>;
  private treeWaterBounds?:{feature:MapPolygon;bounds:T.Box2}[];
  private needsRender=true;
  private animation?:{from:T.Vector3;to:T.Vector3;fromZoom:number;toZoom:number;start:number;duration:number;fromAngle?:number;angleDelta?:number;fromPolar?:number;toPolar?:number;arrival?:CameraArrival};
  private waterOutline:number[][]=[];
  private overviewMap:Minimap;
  private minimapFrame?:number;
  private lastMiniPaint=-Infinity;
  private airfields:{outline:number[][];minX:number;maxX:number;minZ:number;maxZ:number}[];
  private layerState:Record<string,boolean>={labels:true,traffic:true,boats:true,trees:true,trains:true,flights:true,stations:true};
  private expansionScenes=new Map<ExpansionId,ExpansionScene>();
  private expansionPlaces=new Map<string,Place>();
  private expansionRequests=new Map<ExpansionId,number>();
  private expansionBounds=expansions.map(area=>{
    const [x,z,u,v]=area.bounds;
    return {area,box:new T.Box3(new T.Vector3(x,-42,z),new T.Vector3(u,70,v))};
  });
  private readonly regionalBounds=[...project(regionalExtent[0],regionalExtent[3]),
    ...project(regionalExtent[2],regionalExtent[1])] as [number,number,number,number];
  private expansionLoadAfter=performance.now()+1000;
  private expansionWake?:number;
  mode:TimeMode='day';
  private venueMinutes=14*60;
  selected='hussain-sagar';
  constructor(private container:HTMLElement,private data:Region,transit:TransitData,private terrain:TerrainField,surveys:BuildingManifest|undefined,metroTimetable:MetroTimetable|undefined,onView:()=>void,drivable:Road[]=data.roads,initialView?:{lon:number;lat:number;span:number;focus?:string;layers?:Record<string,boolean>},graphics=createMapContext(container.clientWidth,container.clientHeight)) {
    this.onView=onView;
    this.roadSignals=new TrafficSignals(this.elevationAt);
    this.root.add(this.roadSignals.group);
    this.data=data={...data,rail:continuousRailways([...data.rail,lallagudaChord]),
      roads:data.roads.filter(road=>!replacesPalaceServiceRoad(road)&&keepRgiaRoad(road)&&!sunnamObsoleteRoad(road)&&!replacesDecemberLandmarkRoad(road)).flatMap(alignThammidikuntaAccess).map(alignBitsPoolRoad).map(alignJubileeVenueRoad),water:neighborhoodWaterways(data.water.filter(area=>!falseRgiaWater(area)&&!(area.n==='Infinity Pool'&&area.p[0]?.[0]===1176)).flatMap(area=>{
        // The western NTR Gardens pavilion sits on masonry surrounded by the ornamental pond.
        const [x,z]=area.p[0]??[];
        if(!area.n&&!area.line&&x===16.57&&z===-76.65)return [{...area,n:'NTR Gardens pavilion pond',holes:[ntrPavilionIsland]}];
        if(!area.n&&!area.line&&x===-1071.64&&z===-297.8)return [{...area,p:manuuMapCorrections.nithmPond as MapPoint[]}];
        if(area.n==='Durgam Cheruvu')return [durgamShore(area)];
        const campusShore=area.n&&uohCampusShores[area.n as keyof typeof uohCampusShores];
        if(campusShore&&!area.line)return [{...area,...campusShore}];
        return restoreThammidikuntaShoreline(restoreSunnamShoreline(alignRaidurgPond(alignRkPuramShoreline(alignSafilgudaShore(area)))));
      })),
      parks:data.parks.filter(area=>area.n!==kmitParkName&&!collegePitch(area)&&(area.k!=='apron'||!plannedRgiaApron(area.p)))};
    this.renderer=new T.WebGLRenderer(graphics);
    this.renderer.setClearColor('#efece2');
    this.renderer.debug.checkShaderErrors=import.meta.env.DEV;
    this.renderer.outputColorSpace=T.SRGBColorSpace;
    this.renderer.toneMapping=T.NeutralToneMapping;
    this.renderer.toneMappingExposure=1;
    this.renderer.domElement.setAttribute('aria-label','Interactive isometric model of Hyderabad. Use search or the camera controls to explore.');
    this.renderer.domElement.setAttribute('role','img');
    this.renderer.domElement.className='city-canvas';
    // Keep all controls and map labels above the two feathered edge strips.
    this.focusBands.className='map-focus';
    this.focusBands.hidden=true;
    this.focusBands.setAttribute('aria-hidden','true');
    container.prepend(this.renderer.domElement,this.focusBands);
    this.scene.fog=this.haze;
    this.labelRoot=document.createElement('div');this.labelRoot.className='map-labels';container.append(this.labelRoot);
    this.flightLabels=document.createElement('div');this.flightLabels.className='map-labels';
    this.flightLabels.hidden=true;container.append(this.flightLabels);
    this.railPins=new RailPins(container,index=>this.focusRailTrain(index));
    this.overviewMap=new Minimap(document.querySelector<HTMLCanvasElement>('#minimap')!);
    this.scene.background=new T.Color('#efece2');
    this.scene.add(this.root,this.sky,this.sun);
    this.camera.position.set(750,980,1100);
    const water=[...data.water.map(correctFoxSagarShoreline),westLandscapeSurvey.ruknLake];
    // Start the expensive terrain shaders before processing the road network.
    // Keep the original scene order when mounting the finished terrain.
    this.landmarkPreviews=new LandmarkPreviews(this.root,terrain,this.nightDetail,data.landmarkPlans,this.siteNightField);
    for(const {site,coverage} of [...this.siteDetails,...this.officeDetails])
      this.landmarkPreviews.register(site,coverage);
    for(const site of freightPreviews)this.landmarkPreviews.register(site,this.freightCoverage);
    const ground=this.buildTerrain({...data,water});
    this.prelinkArtwork(ground);
    drivable=trafficNetwork(drivable);
    this.overheadRoads=drivable;
    this.roadGradeAt=createRoadGrades(drivable);
    this.roadWidth=fitParallelRoads(drivable);
    this.airport=surveyedRgiaAirport(transit.airport);
    this.rgiaBounds=this.airfieldBounds(this.airport);
    this.rgiaBoundary=(data.parks.find(park=>park.k==='aerodrome'&&park.n==='Rajiv Gandhi International Airport')?.p??[]) as MapPoint[];
    for(const [x,z] of this.rgiaBoundary)this.rgiaBounds.expandByPoint(new T.Vector3(x,this.elevationAt(x,z),z));
    this.overlapsRgiaPavement=airportPavementClearance(this.airport);
    this.cutsRgiaPavement=airportRoadClearance(this.airport);
    this.begumpetBounds=this.airfieldBounds(begumpetFlightField);
    // An edge of the padded runway box can be visible all the way from
    // Sanathnagar. Only the aprons need the parked fleet and ground crews.
    this.begumpetStands=begumpetParking.map(({at:[x,z]})=>
      new T.Sphere(new T.Vector3(x,this.terrain.sampleSurface(x,z),z),12));
    transit={...transit,routes:transit.routes.map(route=>metroGuideway(route,transit.stations,metroProfile))};
    this.transitData={...transit,airport:this.airport};
    this.localStations=localRailSites(this.transitData);
    this.haltMargins=railHaltMargins(data.meta.tileSize);
    this.guidewayGrade=metroGrade(transit.stations,this.elevationAt);
    this.metroRoutes=new Map(transit.routes.map(route=>[route.id,route]));
    this.metroColors=new Map(transit.routes.map(route=>[route.id,route.color]));
    this.metroDetails=new Map(transit.stations.filter(station=>station.kind==='metro')
      .map(station=>[station.id,{station,coverage:{value:0}}]));
    this.airfields=[...data.parks.filter(area=>area.k==='aerodrome'),{p:hakimpetBoundary}].map(({p})=>({
      outline:p,minX:Math.min(...p.map(v=>v[0])),maxX:Math.max(...p.map(v=>v[0])),
      minZ:Math.min(...p.map(v=>v[1])),maxZ:Math.max(...p.map(v=>v[1])),
    }));
    this.controls=new MapControls(this.camera,this.renderer.domElement);
    cachePanViewport(this.controls,this.viewportSize);
    this.controls.target.set(...this.targetAtLake());
    this.controls.enableDamping=true;this.controls.dampingFactor=.265;
    this.controls.screenSpacePanning=false;
    this.controls.minPolarAngle=MIN_MAP_POLAR;this.controls.maxPolarAngle=MAX_MAP_POLAR;
    this.setOrientation(Math.PI/4,ISOMETRIC_POLAR);
    this.controls.minZoom=.04;
    this.controls.zoomToCursor=true;
    this.controls.zoomSpeed=.9;this.controls.rotateSpeed=.55;
    this.controls.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.ROTATE};
    this.controls.addEventListener('start',()=>{
      this.controlGesture=true;
      this.controls.dampingFactor=panDamping(0,true);
    });
    this.controls.addEventListener('end',()=>{
      this.controlGesture=false;
      // Keep the reduced buffer and deferred uploads through the glide.
      // A plain click doesn't need the hold.
      if(this.gestureMoved||this.motionRaster)this.zoomSettleUntil=Math.max(this.zoomSettleUntil,performance.now()+115);
      this.gestureMoved=false;
    });
    this.controls.addEventListener('change',()=>{
      if(this.controlGesture){
        this.gestureMoved=true;
        this.markMobileMotion();
      }
      this.needsRender=true;this.labelsDirty=true;this.constrain();this.onView();
    });
    this.bridge=createDurgamBridge(this.elevationAt);
    // Anonymous infill shares the parent LOD fade. Explicit landmark ownership wins.
    for(const detail of this.siteDetails){
      const plot=compoundContext(detail.site.id,detail.site.key);
      if(plot)for(const id of plot.ids)if(!this.siteFootprints.has(id))this.siteFootprints.set(id,detail);
    }
    this.flag=createSanjeevaiahFlag(this.elevationAt);
    this.flag.group.name='national-flag';
    this.treesClearOf.push(new T.Box3().setFromObject(this.flag.group));
    for(const site of railStationSites){
      if(!site.forecourt)continue;
      const [x,z,width,length]=site.forecourt;
      const bounds=new T.Box3();
      for(const across of [-1,1])for(const along of [-1,1]){
        const [px,pz]=railStationPoint(site,[x+across*width/2,z+along*length/2]);
        bounds.expandByPoint(new T.Vector3(px,0,pz));
      }
      this.treesClearOf.push(bounds.expandByScalar(.6));
    }
    // Keep the handrails and elevated landings clear of tree crowns.
    for(const [x,z,u,v] of filmNagarStairs){
      this.treesClearOf.push(new T.Box3().setFromPoints([new T.Vector3(x,0,z),new T.Vector3(u,0,v)]).expandByScalar(.12));
    }
    const mahindraSportTreeClearance=[
      [-324.05,-1824.30,-318.78,-1819.15],[-329.21,-1825.20,-325.20,-1822.07],
      [-322.00,-1875.89,-317.96,-1872.93],[-326.03,-1880.43,-324.06,-1873.30],
      [-340.05,-1894.45,-327.41,-1883.20],[-346.50,-1849.08,-342.45,-1844.22],
    ];
    for(const clearTrees of [...citySites.map(site=>site.clearTrees),...mahindraSportTreeClearance,...mahindraEntranceClearances,[1142.8,-1557.4,1148.0,-1550.2],nimsConstructionTreeBounds]){
      if(!clearTrees)continue;
      const [x,z,east,south]=clearTrees;
      this.treesClearOf.push(new T.Box3(new T.Vector3(x,0,z),new T.Vector3(east,0,south)));
    }
    this.root.add(this.bridge.group,this.flag.group);
    // Link the same fallback station materials used by the first close view
    // while the CPU builds terrain. Keep city-wide launches lazy.
    const [cx,cz]=initialView?project(initialView.lon,initialView.lat):[0,0];
    const transitStart=initialView&&initialView.span<225&&transit.stations.some(({p})=>
      Math.hypot(p[0]-cx,p[1]-cz)<initialView.span+25);
    if(transitStart&&initialView.layers?.stations!==false)this.stationModels=this.buildStationModels();
    this.prelinkArtwork(this.root);
    this.landmarkPreviews.prime(cx,cz,model=>this.prelinkPrograms(model));
    this.root.add(ground);
    this.buildGroundSurfaces({...data,water},drivable);
    const northRailEdge=data.meta.bounds[1]+160;
    this.motion=new CityMotion({indexedTraffic:true,elevationRange:terrain.elevationRange,roadSignals:this.roadSignals,roads:drivable.filter(road=>!isCharminarPlazaRoad(road)),routes:transit.routes,railTracks:data.rail,
      commuterInScene:(x,z)=>z>=northRailEdge||pointInPolygon(x,z,data.boundary),
      railNames:new Map(transit.stations.map(station=>[station.id.replace(/^rail-/,''),station.name])),
      lake:this.waterOutline,metroTimetable,signal:this.siteBuildAbort.signal,
      prepareArtwork:this.prepareArtwork,onArtworkReady:()=>{this.needsRender=true;}});
    this.motion.railVisibleAt=this.railDisplay.visibleAt;
    this.motion.setReducedMotion(this.paused);
    this.motion.setElevationSampler(this.elevationAt,(x,z)=>Math.max(this.lakeSurface(),this.elevationAt(x,z)-.02),this.guidewayGrade);
    this.motion.setRoadSamplers(this.roadHeightAt,this.roadClearanceAt,this.roadWidth,this.vehicleFits);
    if(transitStart&&initialView.layers?.trains!==false)this.prelinkPrograms(this.motion.trainModels);
    this.clouds=createCloudBank(data.boundary,terrain.bounds,expansions.map(area=>({outline:area.opening,feather:area.feather})),this.sunPaint.solar);
    this.root.add(this.clouds.mesh);
    this.prelinkArtwork(this.clouds.mesh);
    // Keep route extents immediately available to mode selection, even
    // when the metro deck is still out of range.
    const point=new T.Vector2();
    for(const route of transit.routes)if(route.kind!=='metro'){
      const {bounds}=this.transitHighlights[route.kind];
      for(const [x,z] of route.p)bounds.expandByPoint(point.set(x,z));
    }
    this.root.add(this.landmarks);
    this.prepareCloseGeometry(initialView?.span??0,true);
    this.liveFlights=new LiveFlights({
      elevationAt:this.elevationAt,elevationMetres:(x,z)=>terrain.elevationMetres(x,z),
      airfields:[this.airport,begumpetFlightField],labelRoot:this.flightLabels,
      onSelect:flight=>this.focusAircraft(flight),
      onChange:()=>{this.needsRender=true;},
      onStatus:text=>{
        this.flightStatus=text;
        this.updateTransitStatus();
        this.needsRender=true;
      },
    });
    // A direct transit link must not briefly enable flights before restoreView.
    this.layerState.flights=initialView?.layers?.flights??true;
    this.liveFlights.setEnabled(initialView?.focus==='aircraft'||
      (!initialView?.focus||initialView.focus==='city')&&this.layerState.flights);
    this.tiles=new RegionTiles(data,(tile,key,group,detail)=>this.buildTile(tile,key,group,detail),()=>{this.needsRender=true;},surveys,
      {cacheSize:9,allowBuild:()=>!this.waitForDistrictDetail(true),allowFetch:()=>!this.waitForDistrictDetail(),
        warmDestination:()=>!this.mobileViewport,
        // During the last part of a desktop flight, give the destination
        // short scheduler slices. Keep manual input and phone budgets intact.
        geometryBudget:()=>this.settlingFlight?2:this.cameraMotionActive?1:5,
        prepare:group=>this.prepareArtwork(group,this.waitForTile),onMountBase:tile=>{
          // The detail tier retains its own footprint subset and clearance index.
          tile.buildings=[];tile.roads=[];tile.parks=[];tile.traffic=undefined;
        }});
    this.root.add(this.officeModels,this.railStations,this.metroModels,this.siteModels,this.tiles.root,this.motion.root,this.tracks,this.liveFlights.group,this.aircraftShadows.mesh);
    for(const {near,far} of Object.values(this.transitHighlights))this.root.add(near,far);
    // These containers stay at the map origin. Rebuilding an identity matrix
    // here would force Three.js to multiply every static descendant again.
    for(const group of [this.scene,this.root,this.tiles.root,this.landmarks,this.siteModels,
      this.officeModels,this.railStations,this.metroModels,this.tracks,this.regionRoads,this.groundRail,
      this.railDetail,this.detailedWater]){
      group.updateMatrix();
      group.matrixAutoUpdate=false;
    }
    this.buildLabels(transit);
    if(this.stationModels)this.registerStationTargets(this.stationModels);
    this.bindMapSelection();
    this.resize();window.addEventListener('resize',this.resize);
    document.addEventListener('visibilitychange',this.visibility);
    this.motionQuery.addEventListener('change',this.motionChange);
    this.renderer.domElement.addEventListener('webglcontextlost',this.contextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored',this.contextRestored);
    this.setSolarLighting(solarLighting('day'),true);
    this.renderer.setAnimationLoop(this.safeTick);
  }
  private bindMapSelection() {
    const canvas=this.renderer.domElement;
    let down:{id:number;x:number;z:number;flight?:string;train?:number}|undefined;
    const interrupt=()=>{this.cancelCamera();this.releaseBus();this.awaitingAircraft=false;this.releaseAircraft();this.releaseTrain();};
    const locate=(event:PointerEvent,frame:DOMRect)=>this.liveFlights.pick(
      this.camera,event.clientX-frame.x,event.clientY-frame.y,frame.width,frame.height,event.pointerType==='touch'?23:16);
    const locateTrain=(event:PointerEvent,frame:DOMRect)=>this.railPins.pick(
      event.clientX-frame.x,event.clientY-frame.y,Math.max(event.pointerType==='touch'?19:10,.26*frame.height/this.getSpan()));
    const select=(event:PointerEvent,pressedFlight?:string,pressedTrain?:number)=>{
      const frame=this.canvasFrame;
      const flight=pressedFlight??locate(event,frame);
      if(flight&&this.liveFlights.selectAircraft(flight))return;
      const train=pressedTrain??locateTrain(event,frame);
      if(train!==undefined&&this.focusRailTrain(train))return;
      const stop=this.buses?.pickStop(this.camera,event.clientX-frame.x,event.clientY-frame.y,
        frame.width,frame.height,Math.max(event.pointerType==='touch'?18:10,.35*frame.height/this.getSpan()),
        !!this.detailById.get('iskcon-secunderabad')?.model?.visible);
      if(stop){
        this.releaseBus();
        this.releaseTrain();
        this.releaseAircraft();
        this.clearPlaceSelection();
        this.onBusStop(stop);
        return;
      }
      const ray=new T.Raycaster();
      ray.setFromCamera(new T.Vector2((event.clientX-frame.x)/frame.width*2-1,1-(event.clientY-frame.y)/frame.height*2),this.camera);
      const hit=new T.Vector3();
      let closest:Place|undefined,near=Infinity;
      for(const entry of this.mapTargets){
        if(!entry.visible()||!ray.ray.intersectBox(entry.box,hit))continue;
        const detailedHit=entry.mesh?ray.intersectObject(entry.mesh,false)[0]:undefined;
        if(entry.mesh&&!detailedHit)continue;
        const distance=detailedHit?detailedHit.distance**2:ray.ray.origin.distanceToSquared(hit);
        if(distance<near){near=distance;closest=entry.place;}
      }
      if(closest)this.onPlaceSelect(closest);
      else if(this.trackedTrain!==undefined)this.releaseTrain();
      else if(this.activePlace){
        this.animation=undefined;
        this.clearPlaceSelection();
      }
    };
    bindMapTouch(this.container,select,
      ()=>{this.freshTouch=true;this.markMobileMotion();if(this.trackedFlight)this.finishAircraftFocus();else interrupt();},
      (previous,next)=>this.moveByTouch(previous,next),this.mapInputAbort.signal);
    this.container.addEventListener('wheel',event=>{
      if(!this.controls.enabled||!this.controls.enableZoom||!event.deltaY)return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if(this.trackedFlight)this.finishAircraftFocus();
      else if(this.trackedTrain===undefined&&!this.buses?.tracking)interrupt();
      this.queueZoom(wheelZoomDelta(event.deltaY,event.deltaMode,event.ctrlKey),event.clientX,event.clientY);
    },{capture:true,passive:false,signal:this.mapInputAbort.signal});
    canvas.addEventListener('pointerdown',event=>{
      if(!event.isPrimary){down=undefined;if(!this.trackedFlight)interrupt();return;}
      const frame=this.canvasFrame;
      down={id:event.pointerId,x:event.clientX,z:event.clientY,flight:event.button===0?locate(event,frame):undefined,
        train:event.button===0?locateTrain(event,frame):undefined};
    });
    canvas.addEventListener('pointermove',event=>{
      if(!down){
        if(!event.buttons&&event.pointerType==='mouse')canvas.classList.toggle('over-train',locateTrain(event,this.canvasFrame)!==undefined);
        return;
      }
      if(event.pointerId!==down.id||Math.hypot(event.clientX-down.x,event.clientY-down.z)<=6)return;
      canvas.classList.remove('over-train');
      down=undefined;if(!this.trackedFlight)interrupt();
    });
    canvas.addEventListener('pointerleave',()=>canvas.classList.remove('over-train'));
    canvas.addEventListener('pointercancel',()=>{down=undefined;});
    canvas.addEventListener('pointerup',event=>{
      const start=down;down=undefined;
      if(!start||event.button!==0||event.pointerId!==start.id||Math.hypot(event.clientX-start.x,event.clientY-start.z)>6)return;
      select(event,start.flight,start.train);
    });
  }
  private freshTouch=false;
  private moveByTouch(previous:TouchFrame,next:TouchFrame) {
    this.markMobileMotion();
    const last=this.freshTouch?undefined:this.touchMoves.at(-1);
    this.freshTouch=false;
    if(last&&last.to.fingers===next.fingers)last.to=next;
    else this.touchMoves.push({from:previous,to:next});
  }
  private queueZoom(change:number,x:number,y:number) {
    const {camera,controls}=this;
    const target=T.MathUtils.clamp((this.gestureZoom?.target??camera.zoom)*Math.exp(change),controls.minZoom,controls.maxZoom);
    if(target!==camera.zoom){
      this.gestureZoom={target,x,y};
      // Wheel events need not have a controls 'end' event. Hold the same
      // raster and preparation budget across the gaps between wheel ticks.
      this.zoomSettleUntil=performance.now()+145;
      this.markMobileMotion();
    }
    else this.gestureZoom=undefined;
  }
  private markMobileMotion() {
    if(!this.mobileViewport)return;
    if(!this.mobileMotionUntil)this.railDetailPreparation?.pause();
    this.mobileMotionUntil=performance.now()+160;
  }
  private get mobileInputActive() {
    return this.mobileViewport&&(this.gestureZoom!==undefined||performance.now()<this.mobileMotionUntil);
  }
  private get cameraMotionActive() {
    return this.controlGesture||this.gestureZoom!==undefined||this.animation!==undefined||this.mobileInputActive||this.zoomSettling;
  }
  private get zoomSettling(){
    return this.zoomSettleUntil!==0&&performance.now()<this.zoomSettleUntil;
  }
  private get mobileArtworkBusy() {
    return this.mobileViewport&&(this.mobileInputActive||this.animation!==undefined);
  }
  private denseDesktopOverview(span:number) {
    return !this.mobileViewport&&span>=240&&span<635
      &&this.tiles.root.visible&&this.tiles.root.children.length>=6;
  }
  private get crossingDistricts(){
    const flight=this.animation;
    if(!flight||flight.arrival)return false;
    // Begin settling once the network fits, during the slow tail of the ease.
    return ((this.camera.top-this.camera.bottom)/flight.toZoom>=750&&this.camera.zoom>flight.toZoom*1.12)||
      flight.to.distanceToSquared(this.controls.target)>14400;
  }
  private surfacePreparationBudget=()=>this.mobileArtworkBusy||this.crossingDistricts||
    ((this.gestureZoom||this.zoomSettling)&&!this.settlingFlight&&this.tiles.root.children.length>0)?0:this.cameraMotionActive?1:3;
  private usesDayDistrictDetail(span:number) {
    return this.mode==='day'&&this.transportFocus==='city'&&span>=250;
  }
  private usesDistrictOverview(span:number) {
    return span>=540&&this.mobileViewport&&this.transportFocus==='city'||
      span>=320&&this.cameraMotionActive;
  }
  private waitForDetail(duringCameraMotion=false) {
    const busy=duringCameraMotion?this.cameraMotionActive:this.mobileArtworkBusy;
    if(!busy||this.disposed)return;
    if(!this.detailWait){
      let resume!:()=>void;
      const promise=new Promise<void>(resolve=>{resume=resolve;});
      this.detailWait={promise,resume};
    }
    return this.detailWait.promise;
  }
  private flightBusyUntil=0;
  private get settlingFlight(){
    // Only borrow the tail of a flight on devices keeping up with the draw.
    // After a missed frame, allow several frames for uploads to drain.
    return !!this.animation&&!this.animation.arrival&&!this.mobileViewport&&!this.crossingDistricts&&
      !this.controlGesture&&!this.gestureZoom&&this.lastTime>=this.flightBusyUntil&&
      performance.now()-this.lastTime<14;
  }
  private waitForTile=()=>this.settlingFlight?undefined:this.waitForMobileDetail();
  private waitForMobileDetail=()=>this.waitForDetail(this.zoomSettling||this.crossingDistricts);
  private waitForSiteDetail=()=>this.waitForDetail(true);
  private waitForDistrictDetail(building=false) {
    // Let a desktop pan assemble the central tile's first close-up blocks in
    // 1 ms slices. Do not open the neighbour download queue during the pan.
    const span=this.getSpan(),{x,z}=this.controls.target;
    const centre=span<240?this.tiles.at(x,z):undefined;
    const populated=span<240?!!centre?.object:this.tiles.root.children.length>=6;
    const centrePending=building&&!this.gestureZoom&&centre?.data&&!centre.detail&&!this.mobileViewport&&!this.crossingDistricts;
    return this.waitForDetail(populated&&!centrePending);
  }
  private resumeDeferredDetail() {
    if((!this.mobileMotionUntil&&!this.zoomSettleUntil&&!this.detailWait)||this.cameraMotionActive)return;
    this.zoomSettleUntil=0;
    this.mobileMotionUntil=0;
    this.detailWait?.resume();
    this.detailWait=undefined;
    this.tiles.resumeGeometry();
    for(const scene of this.expansionScenes.values())scene.resumeGeometry();
    this.labelsDirty=true;
    this.needsRender=true;
  }
  private prelinkArtwork(group:T.Object3D) {
    this.siteNightField.attach(group);
    this.prelinkPrograms(group);
  }
  private prelinkPrograms(group:T.Object3D) {
    // Resolve uniforms offscreen as soon as the driver finishes linking.
    void this.preparePrograms(group,()=>undefined);
  }
  private prepareArtwork=(group:T.Object3D,waitForMotion=this.waitForMobileDetail):Promise<void>|undefined=>{
    if(this.disposed)return;
    const wait=waitForMotion();
    if(wait)return wait.then(()=>this.prepareArtwork(group,waitForMotion));
    // A nearby facade or canopy can cover a low locomotive just as
    // completely as a station roof. Share the same small view-space cut.
    if(group instanceof T.Group)this.transitCutaway.attach(group);
    this.siteNightField.attach(group);
    return this.preparePrograms(group,waitForMotion);
  };
  // Road, rail and vehicle materials have their own lighting. Warm their
  // existing programs without introducing additional material variants.
  // A linked program can be shared by hundreds of tiles. Querying the
  // driver again for every batch can stall the render thread during zoom.
  private readonly readyPrograms=new WeakSet<WebGLProgram>();
  private parallelCompile?:{COMPLETION_STATUS_KHR:number}|null;
  private preparePrograms=(group:T.Object3D,waitForMotion=this.waitForMobileDetail,scene=this.scene):Promise<void>|undefined=>{
    if(this.disposed)return;
    const renderer=this.renderer,gl=renderer.getContext();
    if(this.parallelCompile===undefined)this.parallelCompile=gl.getExtension('KHR_parallel_shader_compile');
    const extension=this.parallelCompile;
    if(!extension||gl.isContextLost())return waitForMotion();
    type LinkedProgram={program:WebGLProgram;getUniforms:()=>unknown;getAttributes:()=>unknown};
    const programs=new Set<LinkedProgram>();
    try{
      for(const material of renderer.compile(group,this.camera,scene)){
        const state=renderer.properties.get(material) as {currentProgram?:LinkedProgram};
        if(state.currentProgram&&!this.readyPrograms.has(state.currentProgram.program))programs.add(state.currentProgram);
      }
    }catch{return waitForMotion();}
    // A tile may still be compiling when its map or WebGL context is removed.
    const pending=()=>{
      if(this.disposed||gl.isContextLost())return false;
      for(const {program} of programs){
        if(!this.readyPrograms.has(program)&&gl.getProgramParameter(program,extension.COMPLETION_STATUS_KHR)===false)return true;
      }
      return false;
    };
    const finish=():Promise<void>|undefined=>{
      // Reading linked uniforms can block on outstanding GPU commands.
      // Do that work off the critical path of zoom and navigation frames.
      if(!programs.size)return;
      // A background link can complete mid-drag, even if it was requested
      // while idle. Postpone driver readbacks for new programs only.
      const delay=this.controlGesture||this.gestureZoom?this.waitForSiteDetail():waitForMotion();
      if(delay)return delay.then(finish);
      if(!this.disposed&&!gl.isContextLost()){
        // Three.js normally queries active uniforms and attributes on first draw.
        // Populate those caches after linking while the mesh is still off screen.
        for(const program of programs){
          if(this.readyPrograms.has(program.program))continue;
          program.getUniforms();
          program.getAttributes();
          this.readyPrograms.add(program.program);
        }
      }
      return waitForMotion();
    };
    // A fresh offscreen target can force a driver flush on the first query.
    // Give the reflection shaders a chance to link before polling them.
    if(!programs.size)return;
    if(scene===this.scene&&!this.cameraMotionActive&&!pending())return finish();
    return new Promise<void>(resolve=>{
      const poll=()=>{
        if(!this.disposed&&(this.gestureZoom||this.controlGesture)){
          const wait=this.waitForSiteDetail();
          if(wait){void wait.then(poll);return;}
        }
        if(pending())window.setTimeout(poll,12);else resolve();
      };
      window.setTimeout(poll,12);
    }).then(finish);
  };
  private gestureGround(x:number,y:number,frame:DOMRect,out:T.Vector3) {
    const point=out.set((x-frame.left)/frame.width*2-1,1-(y-frame.top)/frame.height*2,-1).unproject(this.camera);
    const direction=this.camera.getWorldDirection(this.gestureDirection);
    return point.addScaledVector(direction,(this.controls.target.y-point.y)/direction.y);
  }
  private shiftGestureAnchor(x:number,y:number,frame:DOMRect) {
    const offset=this.gesturePoint.sub(this.gestureGround(x,y,frame,this.gestureOffset));
    offset.y=0;
    this.camera.position.add(offset);
    this.controls.target.add(offset);
  }
  private updateGestures(delta:number) {
    if(!this.touchMoves.length&&!this.gestureZoom)return;
    const {camera,controls}=this;
    const frame=this.canvasFrame;
    if(!frame.width||!frame.height){this.touchMoves.length=0;return;}
    for(const {from,to} of this.touchMoves){
      camera.updateMatrixWorld();
      const pan=!this.trackedFlight;
      if(pan)this.gestureGround(from.x,from.y,frame,this.gesturePoint);
      if(to.fingers===2&&Math.min(from.distance,to.distance)>8){
        const angle=to.angle-from.angle;
        this.setOrientation(controls.getAzimuthalAngle()+Math.atan2(Math.sin(angle),Math.cos(angle)));
        this.queueZoom(Math.log(to.distance/from.distance),to.x,to.y);
      }else if(to.fingers===1&&this.trackedFlight){
        const rate=Math.PI*2*controls.rotateSpeed/frame.height;
        this.setOrientation(controls.getAzimuthalAngle()-(to.x-from.x)*rate,
          controls.getPolarAngle()-(to.y-from.y)*rate);
      }
      camera.lookAt(controls.target);
      camera.updateMatrixWorld();
      if(pan)this.shiftGestureAnchor(to.x,to.y,frame);
      if(this.gestureZoom){
        this.gestureZoom.x=to.x;
        this.gestureZoom.y=to.y;
      }
    }
    this.touchMoves.length=0;
    if(this.gestureZoom){
      const {target,x,y}=this.gestureZoom, anchored=!this.trackedFlight&&this.trackedTrain===undefined&&!this.buses?.tracking;
      camera.updateMatrixWorld();
      if(anchored)this.gestureGround(x,y,frame,this.gesturePoint);
      camera.zoom=easedZoom(camera.zoom,target,delta,this.paused);
      camera.updateProjectionMatrix();
      if(anchored)this.shiftGestureAnchor(x,y,frame);
      if(camera.zoom===target)this.gestureZoom=undefined;
      this.needsRender=true;
    }
  }
  private addTarget(model:T.Object3D,place:Place,visible:()=>boolean,precise=false) {
    model.updateWorldMatrix(true,false);
    const box=new T.Box3().setFromObject(model);
    if(!box.isEmpty())this.mapTargets.push({box:box.expandByScalar(.12),place,visible,mesh:precise?model:undefined});
    return box;
  }
  private airfieldBounds(field:Pick<Airport,'runways'|'taxiways'|'aprons'>) {
    const [low,high]=this.terrain.elevationRange;
    const bounds=new T.Box3(),point=new T.Vector3();
    for(const path of [...field.runways.map(runway=>runway.p),...field.taxiways,...field.aprons])for(const [x,z] of path){
      bounds.expandByPoint(point.set(x,low,z));
      bounds.expandByPoint(point.set(x,high,z));
    }
    return bounds.expandByScalar(48);
  }
  private prepareAirframeAssets() {
    if(this.airframeAssetsReady)return true;
    this.airframeRequest??=loadAirframeMeshes().then(()=>{
      if(this.disposed)return;
      this.airframeAssetsReady=true;
      this.needsRender=true;
    }).catch(()=>{
      // Avoid building a whole apron of legacy models on a transient failure.
      setTimeout(()=>{this.airframeRequest=undefined;this.needsRender=true;},15000);
    });
    return false;
  }

  private *buildBegumpetArtwork() {
    const group=new T.Group();
    let complete=false;
    try{
      const pavement=yield* buildBegumpetPavement(this.terrain,group);
      // Guidance lights and sign faces may first enter the frustum mid-drag.
      // Include them in the offscreen link pass, even in daylight.
      this.prelinkPrograms(group);
      this.begumpetField=pavement;
      group.visible=false;
      this.root.add(group);
      this.needsRender=true;
      complete=true;
    }finally{
      if(!complete&&group.children.length)disposeTile(group);
    }

    const terminal=yield* buildBegumpetTerminal(this.terrain,new T.Group());
    setAirportNight(terminal,this.mode==='night');
    terminal.visible=false;
    this.begumpetTerminal=terminal;
    // Keep the terminal out of the first zoom frame while the driver
    // links glass and illuminated interiors. The airfield remains visible.
    this.root.add(terminal);
    const ready=this.prepareArtwork(terminal,this.waitForSiteDetail);
    if(ready){
      const reveal=()=>{this.begumpetReady=true;this.needsRender=true;};
      void ready.then(reveal,reveal);
    }else this.begumpetReady=true;
    this.needsRender=true;
  }

  private scheduleBegumpetArtwork() {
    if(this.begumpetArtworkTimer!==undefined||this.disposed||document.hidden)return;
    this.begumpetArtwork??=this.buildBegumpetArtwork();
    this.begumpetArtworkTimer=window.setTimeout(()=>{
      this.begumpetArtworkTimer=undefined;
      if(this.disposed||document.hidden||this.cameraMotionActive)return;
      const deadline=performance.now()+(this.mobileViewport?2:4);
      do{
        if(this.begumpetArtwork?.next().done){
          this.begumpetArtwork=undefined;
          return;
        }
      }while(performance.now()<deadline);
    },12);
  }

  private readonly parkedFleet=new Map<string,ReturnType<typeof addAircraftDisplay>>();
  // Reserve all stands immediately for taxi clearance, but spread the
  // geometry, livery atlases and GPU uploads across visible frames.
  private addParkedAircraft(){
    // A direct visit to the hangars can be well outside the terminal's
    // visibility radius. Populate these four stands independently, one per frame.
    if(this.maintenanceFleet.visible&&this.airframeAssetsReady&&this.maintenanceFleet.children.length<maintenanceStands.length){
      const {p,heading,aircraft}=maintenanceStands[this.maintenanceFleet.children.length];
      const plane=createMaintenanceAircraft(...aircraft);
      plane.rotation.y=heading;
      plane.position.set(p[0],this.elevationAt(...p)+.085-(plane.geometry.boundingBox?.min.y??-.22),p[1]);
      this.maintenanceFleet.add(plane);
      return true;
    }
    const terminal=this.terminalDisplays;
    if(terminal&&this.airportGround?.visible&&terminal.children.length<rgiaTerminalParking.length){
      const {p,heading,type,airline}=rgiaTerminalParking[terminal.children.length];
      const display=addAircraftDisplay(terminal,type,airline,p,heading,this.elevationAt,.04,this.parkedFleet);
      this.liveFlights.apron?.connectDisplay(display,p,heading,airline);
      return true;
    }
    if(this.rgiaScenery?.visible){
      while(this.nextRemoteStand<rgiaDisplayStands.length){
        const {aircraft,p,heading}=rgiaDisplayStands[this.nextRemoteStand++];
        if(!aircraft)continue;
        addAircraftDisplay(this.rgiaScenery,...aircraft,p,heading,this.elevationAt,.061,this.parkedFleet);
        return true;
      }
    }
    return false;
  }

  private readonly nextAirportFrame=()=>{
    requestAnimationFrame(()=>{this.needsRender=true;});
  };
  private terminalPreparing=false;
  private updateAirport(span:number) {
    const [x,z]=this.airport.p;
    // Airfields replace the base map in every mode. Only aircraft activity depends on focus.
    const target=this.controls.target,night=this.mode==='night';
    const near=span<680&&Math.hypot(x-target.x,z-target.z)<span*.92+145;
    const rgiaVisible=this.viewFrustum.intersectsBox(this.rgiaBounds);
    const airportDetailVisible=rgiaVisible&&span<450;
    this.maintenanceFleet.visible=airportDetailVisible&&Math.hypot(target.x+151,target.z-1898)<span*1.5+20;
    if(rgiaVisible&&!this.rgiaField){
      this.rgiaField=createRgiaPavement(this.airport,this.terrain,this.nextAirportFrame);
      this.root.add(this.rgiaField.group,this.maintenanceFleet);
      this.needsRender=true;
    }
    if(this.rgiaField){
      this.rgiaField.group.visible=rgiaVisible;
      if(rgiaVisible&&this.rgiaField.update(this.mode,span))this.siteNightField.attach(this.rgiaField.group);
    }
    // Keep direct airport visits incremental too. Publish the completed
    // terminal and gate reservations together on the final slice.
    const inbound=!this.airportGround&&this.lastRender>0&&(this.liveFlights.needsAirportModel||this.liveFlights.hasApproachNear(x,z));
    if(!this.airportGround&&!this.cameraMotionActive&&(near||airportDetailVisible||inbound||this.terminalSections)&&this.prepareAirframeAssets()){
      this.terminalSections??=airportTerminalSections(this.airport.terminals,this.airport.aprons,this.terrain,this.airport.taxiways);
      const deadline=performance.now()+(this.cameraMotionActive?1:near||airportDetailVisible?(this.mobileViewport?3:5):3);
      let next=this.terminalSections.next();
      while(!next.done&&performance.now()<deadline)next=this.terminalSections.next();
      if(next.done){
        this.terminalSections=undefined;
        this.airportGround=next.value;
      }
    }
    if(this.airportGround&&!this.airportService){
      const stands=this.airportGround.userData.airportStands as MapPoint[];
      const parked=new T.Group();
      parked.name='RGIA reference aircraft at stands';
      this.terminalDisplays=parked;
      const displayParked=[...rgiaTerminalParking.map(({p,type})=>({p,radius:aircraftGroundRadius(type)})),
        ...maintenanceStands.map(({p,aircraft})=>({p,radius:aircraftGroundRadius(aircraft[0])})),
        ...rgiaDisplayStands.flatMap(({p,aircraft})=>aircraft?[{p,radius:aircraftGroundRadius(aircraft[0])}]:[])];
      this.airportService=createApronService(this.airport,this.elevationAt,[...stands,...rgiaRemoteGates.map(g=>g.stand),...displayParked.map(({p})=>p)]);
      this.liveFlights.apron=new RgiaApronActivity(this.airport,this.airportGround.userData.airportGates as ApronGate[],this.elevationAt,displayParked,this.airportService.reserved);
      setAirportNight(this.airportGround,night);
      this.airportService.setNight(night);
      // Freeze only the completed terminal, before attaching any vehicles.
      this.airportGround.traverse(object=>{
        object.updateMatrix();
        object.matrixAutoUpdate=false;
      });
      this.airportGround.add(parked,this.airportService.group,this.liveFlights.apron.group);
      this.siteNightField.attach(this.airportGround);
      // Reserve gates immediately. Avoid blocking the map on the terminal's
      // first draw while the driver is still linking its materials.
      const ready=this.preparePrograms(this.airportGround,()=>undefined);
      if(ready){
        this.terminalPreparing=true;
        const reveal=()=>{this.terminalPreparing=false;this.needsRender=true;};
        void ready.then(reveal,reveal);
      }
      this.root.add(this.airportGround);
      const airport=placesById.get('airport')!;
      this.addTarget(this.airportGround,airport,()=>this.airportGround?.visible===true);
      this.needsRender=true;
    }
    if(this.airportGround)this.airportGround.visible=near&&!this.terminalPreparing;
    if(this.liveFlights.apron)this.liveFlights.apron.group.visible=near&&span<390;
    if(airportDetailVisible&&!this.airportDetailRequest&&!this.rgiaScenery&&this.airportGround&&performance.now()>=this.retryAirportDetailsAt){
      this.airportDetailRequest=Promise.all([import('./airport-landside'),import('./rgia-scenery')])
        .then(async ([landside,airside])=>{
          if(this.disposed)return;
          const signal=this.siteBuildAbort.signal;
          const {group:forecourt,karts}=await landside.buildAirportDetail(landside.createAirportLandside(this.terrain,signal,this.landsideCoverage),signal,this.waitForSiteDetail);
          const {group,cargo}=await landside.buildAirportDetail(airside.createRgiaScenery(this.terrain,this.airport,this.rgiaBoundary,this.freightCoverage),signal,this.waitForSiteDetail);
          if(this.disposed)return;
          await Promise.all([this.prepareArtwork(forecourt),this.prepareArtwork(group)]);
          if(this.disposed)return;
          this.airportLoadedAt=performance.now();
          this.airportLandside=forecourt;
          this.airportKarts=karts;
          this.rgiaScenery=group;
          for(const canopy of group.children.filter(child=>child.name==='canopy'))canopy.visible=this.layerState.trees;
          this.rgiaCargo=cargo;
          setModelNight(this.airportLandside,this.mode==='night');
          setModelNight(this.rgiaScenery,this.mode==='night');
          cargo.setNight(this.mode==='night');
          this.airportLandside.visible=false;
          this.rgiaScenery.visible=false;
          this.root.add(this.airportLandside,this.rgiaScenery);
          this.needsRender=true;
        }).catch(error=>{
          console.warn('Could not load RGIA landside details',error);
          this.retryAirportDetailsAt=performance.now()+15_000;
        }).finally(()=>{this.airportDetailRequest=undefined;});
    }
    // Use the same coverage mask for infield planting, apron islands, trees
    // and their surroundings, including the first asynchronous reveal.
    const reveal=airportDetailVisible?T.MathUtils.smoothstep(performance.now()-this.airportLoadedAt,0,320):0;
    this.freightCoverage.value=reveal*(1-T.MathUtils.smoothstep(span,361,450));
    this.landsideCoverage.value=reveal*(1-T.MathUtils.smoothstep(span,253,320));
    if(this.airportLandside)this.airportLandside.visible=this.landsideCoverage.value>0;
    if(this.rgiaScenery)this.rgiaScenery.visible=this.freightCoverage.value>0;
    if(this.airportService)this.airportService.group.visible=near&&span<390;
    const begumpetVisible=this.viewFrustum.intersectsBox(this.begumpetBounds);
    const militaryVisible=span<540&&Math.hypot(target.x-hakimpetCenter[0],target.z-hakimpetCenter[1])<span+143;
    if(militaryVisible&&!this.militaryDisplay&&!this.cameraMotionActive){
      const art=new SiteArt({id:'hakimpet-airfield',center:hakimpetCenter},this.terrain);
      // SiteArt batches are local to the field. Aircraft and lights use world coordinates.
      this.militaryDisplay=new T.Group();
      try{this.militaryDisplay.add(drawHakimpet(art));}finally{art.dispose();}
      // Static display only. These aircraft do not enter the live flight feed.
      this.hakimpetLights=secondaryRunwayLights(hakimpetRunway,this.elevationAt);
      this.militaryDisplay.add(this.hakimpetLights);
      this.root.add(this.militaryDisplay);
    }
    if(this.militaryDisplay)this.militaryDisplay.visible=militaryVisible;
    if(militaryVisible&&this.hakimpetLights)setRunwayLights(this.hakimpetLights,this.mode,span,this.nextAirportFrame);
    if(begumpetVisible&&span<1700&&!this.begumpetTerminal&&!this.cameraMotionActive)this.scheduleBegumpetArtwork();
    if(this.begumpetField){
      this.begumpetField.group.visible=begumpetVisible&&span<1700;
      this.begumpetField.details.visible=span<465;
      if(this.begumpetField.group.visible)setAirportPavementLighting(this.begumpetField,this.mode,span,this.nextAirportFrame);
    }
    const aroundBegumpet=begumpetVisible&&span<960;
    if(this.begumpetTerminal)this.begumpetTerminal.visible=aroundBegumpet&&this.begumpetReady;
    const showStands=aroundBegumpet&&span<390&&this.begumpetStands.some(stand=>this.viewFrustum.intersectsSphere(stand));
    if(airportDetailVisible||showStands||(near&&span<390))requestApronFleet();
    const now=Date.now(),seconds=flybySeconds(now);
    const flying=!this.paused&&seconds>flybyStart&&seconds<flybyEnd&&span<1200&&this.viewFrustum.intersectsBox(this.circuitBounds);
    if((showStands||flying)&&!this.begumpetParked&&!this.cameraMotionActive&&this.prepareAirframeAssets()){
      this.begumpetParked=new T.Group();
      this.begumpetDisplays=parkedBegumpetAircraft(this.terrain,this.begumpetParked,(plane,place)=>{
        this.airshowDisplays.set(plane,true);
        const box=this.addTarget(plane,place,()=>plane.parent?.visible===true&&plane.visible&&this.getSpan()<airshowPickSpan,true);
        const position=plane.position.clone();
        position.y=box.max.y+.25;
        if(place.id==='begumpet-a380')this.flyby=airshowMotion(plane,place,position,box,this.terrain);
        this.addLabel({element:this.placeButton(place,place.name,undefined,this.labelRoot),
          position,priority:true,id:place.id,max:airshowPickSpan,strictMax:true,regionRank:5,
          exhibit:plane,w:place.name.length*7+24});
        this.labelsDirty=true;
      });
      this.root.add(this.begumpetParked);
      this.needsRender=true;
    }
    if(this.begumpetParked&&this.begumpetDisplays&&(showStands||flying)&&!this.cameraMotionActive){
      const apron=this.begumpetParked,start=apron.children.length;
      if(this.begumpetDisplays.next().done)this.begumpetDisplays=undefined;
      // The stands extend past the street viewport. Link each new airframe
      // while parked offscreen, before a wheel gesture exposes the apron.
      for(let i=start;i<apron.children.length;i++)this.prelinkPrograms(apron.children[i]);
      this.needsRender=true;
    }
    if(this.begumpetParked)this.begumpetParked.visible=showStands;
    if(this.begumpetParked&&this.flyby?.(flying?seconds:undefined,now,this.mode,this.begumpetParked,this.root)){
      if(span<airshowPickSpan)this.labelsDirty=true;
      this.needsRender=true;
    }
    if(showStands&&!this.begumpetDisplays&&!this.begumpetService&&!this.cameraMotionActive){
      this.begumpetService=createApronService(begumpetServiceField,this.elevationAt,begumpetParking.map(p=>p.at));
      this.begumpetService.setNight(night);
      this.root.add(this.begumpetService.group);
      this.needsRender=true;
    }
    if(this.begumpetService)this.begumpetService.group.visible=showStands;
  }
  private buildStationModels(){
    const coverages=new Map([...this.metroDetails].map(([id,{coverage}])=>[id,coverage]));
    const models=createStationModels(this.transitData,this.elevationAt,coverages);
    this.transitCutaway.attach(models);
    this.siteNightField.attach(models);
    this.root.add(models);
    return models;
  }
  private registerStationTargets(models:T.Group){
    for(const model of models.children){
      const place=this.stationPlaces.get(model.userData.stationId);
      if(place)this.addTarget(model,place,()=>models.visible&&model.visible&&this.getSpan()<220);
    }
  }
  private busCorridorPrepared=false;
  private warmBusCorridor(){
    if(this.busCorridorPrepared||this.disposed||!this.layerState.stations)return;
    this.busCorridorPrepared=true;
    if(!this.stationModels){
      this.stationModels=this.buildStationModels();
      this.stationModels.visible=false;
      this.registerStationTargets(this.stationModels);
    }
    // A close opening view may have built these meshes without ever drawing
    // either material. Link both during the fetch, before the route fly-in.
    void this.preparePrograms(this.stationModels,()=>undefined);
  }
  private updateStationModels(span:number,delta:number) {
    const visible=this.layerState.stations&&span<600;
    this.updateMetroArtwork(span,delta,visible);
    // Leave a zoom step for both platform shaders to link off screen.
    if(this.layerState.stations&&span<1050&&!this.stationModels&&!this.cameraMotionActive){
      // A direct airport or suburban visit need not construct every platform.
      // Include a generous approach margin so shaders link before a pan arrives.
      const approach=this.stationApproach;
      if(!this.transitData.stations.some(({p})=>{
        approach.center.set(p[0],0,p[1]);
        return this.viewFrustum.intersectsSphere(approach);
      }))return;
      this.stationModels=this.buildStationModels();
      // Metro and rail have different coverage shaders. Link one of each
      // even if the first street view contains no visible platforms.
      const variants=new Set<boolean>();
      const linking:Promise<void>[]=[];
      for(const station of this.stationModels.children){
        const covered=this.metroDetails.has(station.userData.stationId);
        if(variants.has(covered))continue;
        variants.add(covered);
        const ready=this.preparePrograms(station,()=>undefined);
        if(ready)linking.push(ready);
        if(variants.size===2)break;
      }
      this.registerStationTargets(this.stationModels);
      if(linking.length){
        this.stationLinking=true;
        const reveal=()=>{this.stationLinking=false;this.needsRender=true;};
        void Promise.all(linking).then(reveal,reveal);
      }
      this.needsRender=true;
    }
    if(!this.stationModels)return;
    this.stationModels.visible=visible&&!this.stationLinking;
    if(!this.stationModels.visible)return;
    for(const model of this.stationModels.children){
      model.visible=(this.metroDetails.get(model.userData.stationId)?.coverage.value??0)<1
        &&!(this.railStations.visible&&this.railModelById.get(model.userData.stationId)?.visible);
    }
  }
  private updateMetroArtwork(span:number,delta:number,visible:boolean) {
    const preview=this.stationAccessOverlay?.userData.station as StationAccessId|undefined;
    const previewMetro=preview==='rail-secunderabad-junction'?'metro-secunderabad-east':preview;
    this.metroModels.visible=(visible||!!previewMetro)&&span<154;
    const {x,z}=this.controls.target;
    const aspect=this.viewportSize.x/Math.max(1,this.viewportSize.y);
    const range=span*.66*Math.max(1,aspect)+20;
    let nearest:MetroDetail|undefined,rank=Infinity;
    for(const detail of this.metroDetails.values()){
      const {station,model,coverage}=detail;
      const show=visible||station.id===previewMetro;
      const zoom=show?1-(station.id==='metro-secunderabad-east'
        ?T.MathUtils.smoothstep(span,126,151):T.MathUtils.smoothstep(span,54,137)):0;
      const distance=Math.hypot(x-station.p[0],z-station.p[1]);
      const target=distance<range?zoom:0;
      if(model){
        const change=T.MathUtils.damp(coverage.value,target,14,delta);
        const next=Math.abs(change-target)<.004?target:change;
        if(coverage.value!==next){coverage.value=next;this.needsRender=true;}
        model.visible=coverage.value>0;
      }else if(show&&span<169&&distance<range){
        const score=distance-(station.id===previewMetro||station.id===this.selected?2000:0);
        if(score<rank){nearest=detail;rank=score;}
      }
    }
    if(!nearest||this.cameraMotionActive||this.metroRequest||performance.now()<this.metroRetryAt)return;
    const detail=nearest,{station,coverage}=detail;
    this.metroRequest=import('./metro-station-models').then(async artwork=>{
      if(this.disposed)return;
      const platforms=stationPlatforms(station,this.metroRoutes);
      const model=await artwork.createMetroArtwork(station,platforms,this.metroColors,this.terrain,coverage,this.siteBuildAbort.signal,this.waitForMobileDetail);
      if(!model)return;
      const prepared=this.prepareArtwork(model);
      if(prepared)await prepared;
      if(this.disposed){disposeTile(model);return;}
      model.visible=false;
      detail.model=model;
      this.metroModels.add(model);
      const label=this.labelsById.get(station.id);
      if(label)this.measureLabel(label,model,this.stationPlaces.get(station.id)?.span??24);
      setModelNight(model,this.mode==='night');
      const place=this.stationPlaces.get(station.id);
      if(place)for(const shell of model.children){
        if(shell.name==='lamp')continue;
        this.addTarget(shell,place,()=>this.metroModels.visible&&model.visible&&coverage.value>.30,true);
      }
      this.needsRender=true;
    }).catch(error=>{
      this.metroRetryAt=performance.now()+12000;
      console.warn('Could not load the metro station model',station.id,error);
    }).finally(()=>{this.metroRequest=undefined;});
  }
  private updateRailStationModels(span:number) {
    const show=this.layerState.stations;
    const junctionPreview=this.stationAccessOverlay?.userData.station==='rail-secunderabad-junction';
    this.railStations.visible=span<225&&(show||junctionPreview);
    this.secunderabadParkingCoverage.value=0;
    if(!this.railStations.visible)return;
    const {x,z}=this.controls.target;
    const aspect=this.viewportSize.x/Math.max(1,this.viewportSize.y);
    const range=span*Math.max(1,aspect)*.74+45;
    let nearest:typeof railStationSites[number]|undefined;
    let nearestDistance=range;
    for(const site of this.localStations){
      const distance=Math.hypot(site.origin[0]-x,site.origin[1]-z);
      const model=this.railModelById.get(site.id);
      const visible=site.stoppingLine?show&&span<110:show||site.id==='rail-secunderabad-junction';
      if(model){
        model.visible=visible&&distance<range;
        if(model.visible)model.userData.updateMachines?.(this.simTime,this.mode==='night');
        if(site.id==='rail-secunderabad-junction'&&model.visible)this.secunderabadParkingCoverage.value=1;
      }
      else if(visible&&distance<nearestDistance){nearest=site;nearestDistance=distance;}
    }
    if(!nearest||this.railStationRequest||this.mobileInputActive)return;
    if(!this.railStationArtwork){
      if(performance.now()>=this.railStationRetryAt){
        this.railStationRequest=import('./rail-station-models').then(artwork=>{
          if(this.disposed)return;
          this.railStationArtwork=artwork;
          artwork.setRailStationNight(this.mode==='night');
          this.needsRender=true;
        }).catch(()=>{
          this.railStationRetryAt=performance.now()+15000;
        }).finally(()=>{this.railStationRequest=undefined;});
      }
      return;
    }
    // Keep the small station visible until the detailed model's programs link.
    const model=this.railStationArtwork.createRailStation(nearest,this.elevationAt,this.data.rail);
    model.visible=false;
    this.railStations.add(model);
    const id=nearest.id;
    const prepared=this.prepareArtwork(model);
    if(prepared){
      this.railStationRequest=prepared.catch(()=>undefined).then(()=>{
        this.railStationRequest=undefined;
        if(!this.disposed)this.installRailStation(id,model);
      });
    }else this.installRailStation(id,model);
  }
  private installRailStation(id:string,model:T.Group) {
    this.railModelById.set(id,model);
    const label=this.labelsById.get(id);
    if(label)this.measureLabel(label,model,this.stationPlaces.get(id)?.span??24);
    if(model.userData.passengers)this.forecourts.push({station:model,id:id.replace(/^rail-/,''),people:model.userData.passengers,load:0});
    if(model.userData.constructionCranes)this.junctionWorks={station:model,cranes:model.userData.constructionCranes,traffic:model.userData.junctionTraffic};
    const place=this.stationPlaces.get(id);
    if(place)this.addTarget(model.children[0],place,()=>this.railStations.visible&&model.visible
      &&this.layerState.stations&&this.getSpan()<210,true);
    this.needsRender=true;
  }
  // Only remove the opposing tower in a close, aligned selection. Moving
  // away from the entrance restores it without clipping the plaza floor.
  private oppositeTower(span:number) {
    const active=this.activePlace;
    const facing=active&&span<Math.max(7.8,active.initialSpan+.35)&&active.anchor.distanceToSquared(this.controls.target)<1.44
      ?facadeViews[active.id]:undefined;
    return facing?.oppositeOffice&&Math.cos(this.controls.getAzimuthalAngle()-facing.angle)>.89
      ?facing.oppositeOffice:undefined;
  }
  private nearbySites(x:number,z:number,range:number,span:number) {
    const local=this.vicinity;
    if(local.x===x&&local.z===z&&local.range===range&&local.span===span)return local.sites;
    local.x=x;
    local.z=z;
    local.range=range;
    local.span=span;
    local.sites.length=0;
    for(const detail of this.byLoadSpan){
      if(detail.loadSpan<=span)break;
      const {center,radius}=detail.site;
      const dx=center[0]-x,dz=center[1]-z,limit=range+radius;
      if(dx*dx+dz*dz<limit*limit)local.sites.push(detail);
    }
    return local.sites;
  }
  private updateCitySites(span:number,delta:number,opposite:string|undefined) {
    const {x,z}=this.controls.target;
    const aspect=this.viewportSize.x/Math.max(1,this.viewportSize.y);
    this.loadRequestedSite();
    this.updateArtworkStatus();
    for(const detail of this.loadedSites){
      const {site,coverage,model,near,far,bounds}=detail;
      if(!model)continue;
      const hidden=site.key==='neredmet:safilguda-canopy'&&!this.layerState.trees;
      const range=detail===this.requestedSite&&site.id===this.selectedArtworkSiteId?this.requestedRange:undefined;
      const target=hidden?0:siteDetailTarget(span,range?.[0]??near,range?.[1]??far,coverage.value,!!range);
      const fading=coverage.value!==target;
      if(fading){
        const next=T.MathUtils.damp(coverage.value,target,13,delta);
        // A fast scroll can cross several detail bands in one frame.
        // Beyond twice the exit distance the footprint is sufficient.
        coverage.value=(!target&&span>2*(range?.[1]??far))||Math.abs(next-target)<.004?target:next;
      }
      const wasVisible=model.visible;
      const occluded=opposite&&(site.id===opposite||nexityHosts.get(site.id)===opposite);
      model.visible=!occluded&&coverage.value>0&&(!bounds||this.viewFrustum.intersectsBox(bounds));
      if(model.visible)detail.lastSeen=this.simTime;
      if(model.visible&&model.userData.updateMachines)
        model.userData.updateMachines(this.simTime,this.mode==='night');
      const close=model.userData.closeArtwork as CloseArtwork|undefined;
      if(close){
        const visible=model.visible&&span<close.span;
        if(close.group&&close.group.visible!==visible){
          close.group.visible=visible;
          this.needsRender=true;
        }
        if(visible&&!this.cameraMotionActive&&close.load)this.loadCloseArtwork(model,close);
      }
      if(wasVisible!==model.visible)this.labelsDirty=true;
      if(wasVisible!==model.visible||(model.visible&&fading))this.needsRender=true;
    }
    if(this.cameraMotionActive||this.siteRequest||this.requestedSiteJob)return;
    const now=performance.now(),loadRange=span*.75*Math.max(aspect,1)+25;
    const selectedArtwork=this.selectedArtworkSiteId;
    let nearby:SiteDetail|undefined,bestRank=-Infinity;
    for(const detail of this.nearbySites(x,z,loadRange,span)){
      if(detail.model||detail.loading||now<(detail.retryAt??0))continue;
      const {site,near,far}=detail;
      // The outline already supplies the correct architecture. Only prefetch
      // artwork just before its entry threshold, never across the exit halo.
      if(this.landmarkPreviews.replaces(detail.coverage)&&site.id!==selectedArtwork&&
        span>near+(far-near)*.66)continue;
      if(site.key==='neredmet:safilguda-canopy'&&!this.layerState.trees)continue;
      const dx=site.center[0]-x,dz=site.center[1]-z;
      // Load a tower before its shop fronts, unless a shop is the destination.
      const host=nexityHosts.get(site.id);
      if(host&&site.id!==selectedArtwork){
        const tower=this.detailById.get(host);
        if(tower&&!tower.model&&span<tower.loadSpan&&!tower.retryAt)continue;
      }
      const rank=siteBuildPriority(site,Math.sqrt(dx*dx+dz*dz)-site.radius,span,far,selectedArtwork);
      if(rank>bestRank){nearby=detail;bestRank=rank;}
    }
    if(!nearby)return;
    this.siteRequest=this.buildCitySite(nearby,this.siteBuildAbort.signal).finally(()=>{this.siteRequest=undefined;});
  }

  private get selectedArtworkSiteId() {
    return citySiteById.get(this.selected)?.artworkSiteId??campusDining.get(this.selected)??this.selected;
  }

  private pendingArtwork?:SiteDetail;
  private pendingFailure=false;
  onArtworkStatus:(status:'loading'|'retrying'|undefined)=>void=()=>{};
  private updateArtworkStatus(){
    const detail=this.requestedSite;
    const pending=detail&&!detail.model&&detail.site.id===this.selectedArtworkSiteId?detail:undefined;
    const failure=!!pending?.retryAt&&pending.retryAt>performance.now();
    if(this.pendingArtwork===pending&&this.pendingFailure===failure)return;
    this.pendingArtwork=pending;
    this.pendingFailure=failure;
    this.onArtworkStatus(!pending?undefined:failure?'retrying':'loading');
  }

  private loadRequestedSite() {
    const detail=this.requestedSite;
    const selected=detail&&detail.site.id===this.selectedArtworkSiteId?detail:undefined;
    if(this.requestedSiteJob){
      if(this.requestedSiteJob.detail===selected)return;
      // A module request cannot be cancelled. Stop its build, but let the
      // new destination fetch immediately even on a congested connection.
      this.requestedSiteJob.abort.abort();
      this.requestedSiteJob=undefined;
    }
    if(!selected||selected.model||selected.loading||performance.now()<(selected.retryAt??0))return;
    const abort=new AbortController();
    this.requestedSiteJob={detail:selected,abort};
    const signal=AbortSignal.any([abort.signal,this.siteBuildAbort.signal]);
    void this.buildCitySite(selected,signal).finally(()=>{
      if(this.requestedSiteJob?.abort!==abort)return;
      this.requestedSiteJob=undefined;
      this.needsRender=true;
      if(!this.disposed)this.loadRequestedSite();
    });
  }

  private async buildCitySite(detail:SiteDetail,signal:AbortSignal) {
    const {site,coverage}=detail;
    const waitForMotion=()=>{
      // The destination can assemble during its scripted camera move. Manual
      // input still has priority, and surrounding sites wait for the camera.
      if(this.requestedSite===detail&&site.id===this.selectedArtworkSiteId&&!signal.aborted){
        if(this.controlGesture||this.gestureZoom||this.mobileInputActive)return this.waitForSiteDetail();
        return;
      }
      return this.waitForSiteDetail();
    };
    detail.loading=true;
    try{
      const artwork=this.siteArtwork??=await import('./city-site-models');
      if(signal.aborted)return;
      const model=await artwork.createCitySite(site,this.terrain,signal,coverage,this.water.time,waitForMotion,
        fleet=>{if(!this.disposed)this.prelinkPrograms(fleet);});
      if(!model)return;
      const wait=waitForMotion();
      if(wait)await wait;
      if(signal.aborted){disposeTile(model);return;}
      const night=this.mode==='night';
      setModelNight(model,night);
      const prepared=this.prepareArtwork(model,waitForMotion);
      if(prepared)await prepared;
      if(signal.aborted){disposeTile(model);return;}
      // Surveyed origins are fixed. Animated children keep their own
      // transforms without forcing all facade batches to move every draw.
      fixLocalMatrix(model);
      detail.model=model;
      detail.retryAt=undefined;
      detail.bounds=new T.Box3().setFromObject(model).expandByScalar(12);
      for(const label of detail.labels??[]){
        const span=label.id?placesById.get(label.id)?.span:undefined;
        this.measureLabel(label,model,span??site.span);
      }
      model.visible=false;
      this.siteModels.add(model);
      detail.lastSeen=this.simTime;
      this.loadedSites.push(detail);
      this.trimDistantSites();
      for(const water of (model.userData.waterSurfaces??[]) as ReturnType<typeof createDistrictWater>[]){
        water.setTime(this.mode);
        water.setSolar(this.sunPaint.solar);
      }
      for(const canopy of (model.userData.districtCanopies??[]) as T.Object3D[]) canopy.visible=this.layerState.trees;
      if(site.key==='zoo')this.zoo={model,activity:model.userData.zooActivity};
      if(model.userData.uppalCricket)this.uppalCricket={model,activity:model.userData.uppalCricket};
      if(model.userData.waterParkActivity)this.waterParks.push({model,activity:model.userData.waterParkActivity});
      if(model.userData.busActivity)this.busTerminals.push({model,activity:model.userData.busActivity});
      if(model.userData.siteActivity)this.siteActivities.push({model,activity:model.userData.siteActivity});
      if(model.userData.lowerTankBundActivity)this.lowerTankBundActivities.push({model,activity:model.userData.lowerTankBundActivity});
      if(model.userData.infrastructureActivity)this.infrastructureActivities.push({model,activity:model.userData.infrastructureActivity});
      if(model.userData.workyardActivity)this.workyards.push({model,activity:model.userData.workyardActivity});
      // Consult the current clock after asynchronous model preparation.
      this.updateVenue(model);
      if(night!==(this.mode==='night'))setModelNight(model,this.mode==='night');
      setMooredBoats(model,this.motion.boatHours,this.layerState.boats);
      const place=placesById.get(site.id);
      if(place)for(const mesh of model.children){
        if(mesh.name==='site-activity'||mesh.name==='lamp'||mesh.name==='floodlight'||mesh.name==='uppal-cricket-activity'||mesh.name==='accent-lamp'||mesh.name==='window-light'||mesh.name==='zoo-activity'||mesh.name==='water-park-activity'||mesh.name==='terminal-bus-activity'||mesh.name==='workyard-activity'||mesh.name==='infrastructure-activity')continue;
        this.addTarget(mesh,place,()=>coverage.value>.32
          &&this.transportFocus!=='aircraft'&&this.getSpan()<site.span*1.8,true);
      }
      this.needsRender=true;
    }catch(error){
      if(!signal.aborted){
        detail.retryAt=performance.now()+15000;
        console.warn('Could not load the landmark model',site.id,error);
      }
    }finally{
      detail.loading=false;
    }
  }

  // Preserve the full local neighbourhood and a short history of distant
  // visits. Never evict an eligible neighbour just to rebuild it next frame.
  private trimDistantSites() {
    const keep=this.mobileViewport?8:16;
    if(this.loadedSites.length<=keep)return;
    const {x,z}=this.controls.target;
    const range=this.getSpan()*.75*Math.max(1,this.viewportSize.x/Math.max(1,this.viewportSize.y))+30;
    const distant=this.loadedSites.filter(({model,site,loading})=>model&&!loading&&!model.visible
      &&site.id!==this.selectedArtworkSiteId&&model!==this.zoo?.model&&model!==this.uppalCricket?.model
      &&Math.hypot(site.center[0]-x,site.center[1]-z)>range+site.radius);
    if(distant.length<=keep)return;
    distant.sort((a,b)=>(a.lastSeen??0)-(b.lastSeen??0));
    for(const detail of distant.slice(0,Math.min(2,distant.length-keep))){
      const model=detail.model!;
      this.loadedSites.splice(this.loadedSites.indexOf(detail),1);
      this.mapTargets=this.mapTargets.filter(entry=>entry.mesh?.parent!==model);
      this.siteActivities=this.siteActivities.filter(entry=>entry.model!==model);
      this.busTerminals=this.busTerminals.filter(entry=>entry.model!==model);
      this.infrastructureActivities=this.infrastructureActivities.filter(entry=>entry.model!==model);
      this.workyards=this.workyards.filter(entry=>entry.model!==model);
      this.waterParks=this.waterParks.filter(entry=>entry.model!==model);
      this.lowerTankBundActivities=this.lowerTankBundActivities.filter(entry=>entry.model!==model);
      model.removeFromParent();
      disposeTile(model);
      for(const water of (model.userData.waterSurfaces??[]) as ReturnType<typeof createDistrictWater>[])water.dispose();
      detail.coverage.value=0;
      detail.bounds=detail.model=undefined;
    }
  }

  private loadCloseArtwork(model:T.Group,detail:CloseArtwork) {
    const load=detail.load;
    if(!load)return;
    detail.load=undefined;
    void load().then(async group=>{
      const ready=this.prepareArtwork(group);
      if(ready)await ready;
      if(this.disposed||!model.parent){disposeTile(group);return;}
      setModelNight(group,this.mode==='night');
      group.visible=model.visible&&this.getSpan()<detail.span;
      detail.group=group;
      model.add(group);
      this.needsRender=true;
    }).catch(error=>console.warn('Could not load close landmark artwork',error));
  }
  private updateOfficeModels(span:number,delta:number,opposite:string|undefined) {
    const {x,z}=this.controls.target;
    const range=Math.max(100,span*.78*Math.max(1,this.camera.right/this.camera.top)+28);
    let nearest:typeof this.officeDetails[number]|undefined, nearestDistance=range;
    for(const detail of this.officeDetails){
      const {site,model,coverage,spans:[near,far]}=detail;
      if(model){
        const target=siteDetailTarget(span,near,far,coverage.value);
        const changing=coverage.value!==target;
        if(changing){
          const next=T.MathUtils.damp(coverage.value,target,13,delta);
          coverage.value=Math.abs(next-target)<.004?target:next;
        }
        const visible=site.id!==opposite&&coverage.value>0&&(!detail.bounds||this.viewFrustum.intersectsBox(detail.bounds));
        if(model.visible!==visible||(visible&&changing))this.needsRender=true;
        model.visible=visible;
      }else if(span<near+(far-near)*.66){
        const distance=Math.hypot(site.center[0]-x,site.center[1]-z);
        if(distance<nearestDistance){nearest=detail;nearestDistance=distance;}
      }
    }
    if(!nearest||this.cameraMotionActive||this.officeRequest||performance.now()<this.officeRetryAt)return;
    const detail=nearest,{site,coverage}=detail;
    this.officeRequest=import('./hitec-offices').then(async ({createHitecOffice})=>{
      const wait=this.waitForSiteDetail();
      if(wait)await wait;
      if(this.disposed||this.getSpan()>=detail.spans[1])return;
      const model=createHitecOffice(site,coverage);
      model.position.y=this.elevationAt(model.position.x,model.position.z)-.14;
      await this.prepareArtwork(model);
      if(this.disposed){disposeTile(model);return;}
      setModelNight(model,this.mode==='night');
      detail.model=model;
      detail.bounds=new T.Box3().setFromObject(model);
      model.visible=false;
      this.officeModels.add(model);
      const label=this.labelsById.get(site.id);
      if(label){
        this.measureLabel(label,model,placesById.get(site.id)?.span??24);
        // A wide flat slab can have all four vertices outside the local grid.
        if(!label.profile&&!label.roof){
          const c=Math.cos(site.rotation),s=Math.sin(site.rotation);
          label.roof=site.plan.map(([x,z])=>[site.center[0]+x*c+z*s,site.center[1]+z*c-x*s]);
        }
      }
      const place=placesById.get(site.id);
      if(place)this.addTarget(model,place,()=>coverage.value>.32);
      this.needsRender=true;
    }).catch(error=>{
      this.officeRetryAt=performance.now()+15000;
      console.warn('Could not load office model',site.name,error);
    }).finally(()=>{this.officeRequest=undefined;});
  }
  private targetAtLake():[number,number,number] {
    const [x,z]=project(78.4748,17.4207);
    return [x,this.terrain.sample(x,z),z];
  }
  private lakeSurface() {
    const [x,z]=project(78.4756,17.4228);
    return this.terrain.sample(x,z)+.12;
  }
  private buildTerrain(data:Region) {
    const painting=this.groundTexture=this.terrainPaint=createTerrainArt(data,this.terrain.bounds,this.landmarkPreviews);
    const well=this.siteDetails.find(detail=>detail.site.key==='infra:step');
    const saidani=this.siteDetails.find(detail=>detail.site.key==='heritage-addition:saidani');
    const tombs=this.siteDetails.find(detail=>detail.site.key==='tombs');
    const karmanghat=this.detailById.get('karmanghat-hanuman-temple');
    const ground=this.terrain.makeGround(painting,[
      ...railwayUnderpassOpenings(),
      ...secunderabadParkingOpenings.map(opening=>({...opening,coverage:this.secunderabadParkingCoverage})),
      ...[...landmarkGroundOpenings,...decemberGroundOpenings].flatMap(({key,opening})=>{
        const detail=this.siteDetails.find(candidate=>candidate.site.key===key);
        return detail?[{...opening,coverage:detail.coverage}]:[];
      }),
      ...(well?[{...stepwellOpening,coverage:well.coverage}]:[]),
      ...(saidani?[{...saidaniStepwellOpening,coverage:saidani.coverage}]:[]),
      ...(karmanghat?[{...karmanghatTankOpening,coverage:karmanghat.coverage}]:[]),
      ...(tombs?qutbBaolis.map(baoli=>({...baoli,coverage:tombs.coverage})):[]),
    ]);
    this.terrainCutaway=ground.getObjectByName('Terrain cutaway');
    // Terrain positions and normals are already stored in world coordinates.
    ground.traverse(object=>{
      object.updateMatrix();
      object.matrixAutoUpdate=false;
    });
    return ground;
  }
  private buildGroundSurfaces(data:Region,drivable:Road[]) {
    const airfields=drawSecondaryAirfields(data.roads,this.terrain,[
      [this.airport.p[0],this.airport.p[1],380],[48,-536,220],
    ]);
    this.root.add(airfields);
    this.prelinkPrograms(airfields);
    const forks=flyoverForks(drivable,this.roadWidth);
    this.regionalRoadPreparation=new RegionalSurfacePreparation(regionalRoadBatches(drivable,this.terrain.elevationRange)
      .map(({roads,bounds})=>({features:roads,bounds})),
      this.regionRoads,(roads,group)=>drawRoads(roads,group,undefined,this.elevationAt,this.roadCut,this.roadHeightAt,this.roadWidth,false,this.fineRoadGrade,forks),
      ()=>{this.needsRender=true;},this.surfacePreparationBudget,
      (mesh,span)=>{
        // The pavement carries the elevation. Only its thin vertical lip
        // and the narrow shoulder become subpixel in the district view.
        if(mesh.name==='Road flyover fascia')return span<260;
        if(mesh.name==='Road shoulder')return span<245;
        return true;
      },group=>{
        this.transitCutaway.attach(group);
        return this.preparePrograms(group);
      });
    const routes=this.transitData.routes.filter(route=>route.kind==='rail');
    this.railwayPreparation=new RegionalSurfacePreparation(batchRailways(data.rail,routes,this.terrain.elevationRange),
      this.groundRail,(paths,group)=>buildRailwaySurfaces(paths,group,this.terrain,undefined,this.railDisplay),()=>{this.needsRender=true;},
      this.surfacePreparationBudget,mesh=>mesh.name!=='railway-route-track'||this.transportFocus!=='rail',this.preparePrograms);
    const {surfaces:lakeSurfaces,lakeGeometry}=drawWaterDetails(data.water,this.detailedWater,this.elevationAt,{
      bounds:this.terrain.bounds,segments:this.terrain.surfaceSegments,waterMaterial:this.water.material,
    });
    this.lakeGeometry=lakeGeometry;
    const hussain:number[]=[];
    for(const feature of data.water){
      if(feature.line||!feature.n?.toLowerCase().includes('hussain'))continue;
      if(feature.p.length>this.waterOutline.length)this.waterOutline=feature.p;
      polygon(hussain,feature.p,this.lakeSurface(),feature.holes);
    }
    const hussainSurface=new T.Mesh(buffer(hussain),this.water.material);
    hussainSurface.name='Hussain Sagar open water';
    // A single draped coping strip keeps the public banks legible from
    // the lake overview, before the individual fence panels stream in.
    const coping:number[]=[];
    for(const {runs} of Object.values(lakefrontEdges)){
      for(const run of runs)strip(coping,run,.29,.049,{maxSegment:2,elevationAt:this.elevationAt});
    }
    this.detailedWater.add(hussainSurface,flatMesh(coping,'#c6b79c'));
    // Both the ripple animation and daylight live in uniforms. The
    // surveyed shore and metro viaduct vertices never move in map space.
    this.detailedWater.traverse(fixLocalMatrix);
    this.prelinkArtwork(this.detailedWater);
    const crossings=railCrossingBatches(this.terrain,drivable,this.roadHeightAt,this.roadWidth,this.levelCrossings.attach);
    const underpasses=new T.Group();
    const cutaway=this.transitCutaway;
    const prepare=(batches:typeof crossings.underpasses,parent:T.Group)=>new RegionalSurfacePreparation(batches,parent,
      function*(models,group){for(const build of models){const model=build();cutaway.attach(model);group.add(model);yield;}},
      ()=>{this.needsRender=true;},this.surfacePreparationBudget,undefined,this.preparePrograms);
    this.crossingSurfaces=prepare(crossings.underpasses,underpasses);
    this.railDetail.add(this.levelCrossings.arms);
    this.crossingDetails=prepare(crossings.details,this.railDetail);
    this.root.add(this.groundRail,this.railDetail,this.regionRoads,this.detailedWater,underpasses);
    for(const profile of districtWaterProfiles){
      const feature=data.water.find(area=>!area.line&&waterProfileFor(area)===profile);
      const bank=lakeSurfaces.get(profile.name);
      if(!feature||!bank||!(bank.material instanceof T.MeshBasicMaterial))continue;
      const bounds=new T.Box3(),point=new T.Vector3(),main=profile.name==='Hussain Sagar';
      const level=main?this.lakeSurface():0;
      for(const [x,z] of feature.p)bounds.expandByPoint(point.set(x,main?level:this.elevationAt(x,z),z));
      bounds.expandByScalar(2);
      this.districtWater.push({feature,profile,bounds,meshes:main?[bank,hussainSurface]:[bank],
        base:bank.material,retryAt:0,loadedAt:0});
    }
  }
  private buddhaCloseRequested=false;
  private buddhaCloseRetryAt=0;
  private buddhaFigures?:{fallback:T.Object3D;detail:T.Mesh};
  private updateBuddhaFigure(span:number) {
    const figures=this.buddhaFigures;
    if(figures){
      const close=span<(figures.detail.visible?46:35);
      if(close!==figures.detail.visible){
        figures.detail.visible=close;
        figures.fallback.visible=!close;
        this.needsRender=true;
      }
      return;
    }
    if(span>=35||this.buddhaCloseRequested||performance.now()<this.buddhaCloseRetryAt)return;
    const island=this.landmarks.getObjectByName('buddha');
    if(!island||Math.hypot(island.position.x-this.controls.target.x,island.position.z-this.controls.target.z)>span*1.4)return;
    const fallback=island.getObjectByName('buddha-figure');
    if(!fallback)return;
    this.buddhaCloseRequested=true;
    void import('./painted-asset').then(async({loadPaintedAsset,disposePaintedAsset})=>{
      if(this.disposed)return;
      const asset=await loadPaintedAsset('hussain-sagar-buddha');
      if(this.disposed){disposePaintedAsset(asset);return;}
      const detail=new T.Mesh(asset.geometry,asset.material);
      detail.rotation.y=Math.PI/2;
      detail.scale.setScalar(buddhaHeight);
      detail.position.y=.77;
      detail.name='buddha-stone-figure';
      detail.visible=this.getSpan()<46;
      this.prelinkArtwork(detail);
      island.add(detail);
      if(detail.visible)fallback.visible=false;
      this.buddhaFigures={fallback,detail};
      this.districtWater.find(lake=>lake.profile.name==='Hussain Sagar')?.water?.mirror?.invalidate();
      this.needsRender=true;
    }).catch(()=>{
      this.buddhaCloseRequested=false;
      this.buddhaCloseRetryAt=performance.now()+20_000;
    });
  }

  // The metro deck and the five central monuments are invisible at city
  // scale. Finish direct close-up launches before first paint. On zoom,
  // keep the preview until the complete group has been positioned.
  private deckSections?:Generator<void>=this.buildTransit();
  private monumentSections?:Generator<void>=this.buildLandmarks();
  private geometryTimer?:number;
  private geometryIdle?:number;
  private prepareCloseGeometry(span:number,initial=false){
    if(!(span<1850&&this.deckSections||span<1250&&this.monumentSections))return;
    // Even one generator step can create thousands of individual parts.
    // Avoid doing that on a gesture frame or over a fly-through district.
    if(!initial&&this.cameraMotionActive&&!this.deckSections)return;
    const deadline=initial?Infinity:performance.now()+(this.cameraMotionActive?1:3);
    do{
      if(this.deckSections){
        if(this.deckSections.next().done)this.deckSections=undefined;
      }else if(span<1250&&this.monumentSections){
        if(this.monumentSections.next().done)this.monumentSections=undefined;
      }else break;
    }while(performance.now()<deadline);
    this.needsRender=true;
  }
  private warmCloseGeometry=(idle?:IdleDeadline)=>{
    this.geometryIdle=undefined;
    if(this.disposed||(!this.deckSections&&!this.monumentSections))return;
    const spare=idle?Math.min(3,idle.timeRemaining()-2):3;
    if(spare>0&&!this.cameraMotionActive){
      const deadline=performance.now()+spare;
      do{
        if(this.deckSections){
          if(this.deckSections.next().done)this.deckSections=undefined;
        }else if(this.monumentSections?.next().done)this.monumentSections=undefined;
      }while((this.deckSections||this.monumentSections)&&performance.now()<deadline);
    }
    if(!this.deckSections&&!this.monumentSections)return;
    if(typeof window.requestIdleCallback==='function')this.geometryIdle=window.requestIdleCallback(this.warmCloseGeometry);
    else this.geometryTimer=window.setTimeout(this.warmCloseGeometry,48);
  };
  private *buildLandmarks() {
    const sites=landmarkSiteData();
    for(const key of ['charminar','secretariat','buddha','cyber','masjid']){
      const batch=yield* landmarkSections(new Set([key]));
      for(const model of batch.children.slice())this.landmarks.add(model);
      yield;
    }
    this.replaceBuildings=sites.flatMap(site=>{
      if(!site.model||site.id!=='buddha'||!this.landmarks.getObjectByName(site.id))return [];
      const [x,z]=project(site.lon,site.lat);
      return [{x,z,r:Math.min(3,landmarkFootprintRadius(site.model))}];
    });
    for(const model of this.landmarks.children){
      const {x,z}=model.position;
      model.position.y=model.name==='buddha'
        ? this.lakeSurface()+.12
        : this.elevationAt(x,z)-.18;
      const lights:Record<string,[number,number,number,number][]>={
        buddha:[[-.83,.86,5,9],[1.32,-.88,5,9],[1.30,.95,5,9]],
        charminar:[[-1.65,1.44,5,12],[1.6,1.44,5,12],[-1.55,-1.42,5,10],[1.55,-1.42,5,10]],
        secretariat:[[-6.2,4,8,17],[0,5.4,9,21],[6.2,4,8,17]],
        'cyber-towers':[[-3.6,3.85,8.5,15],[3.6,-3.85,8.5,15]],
      };
      model.userData.nightLights=(lights[model.name]??[]).map(([dx,dz,range,power])=>({
        position:[x+dx,this.elevationAt(x+dx,z+dz)+.34,z+dz],range,power,
      }));
      if(model.name==='buddha')
        for(const anchor of model.userData.nightLights as SiteLightAnchor[])anchor.position[1]=model.position.y+1.40;
      if(model.name==='mecca-masjid'){
        model.updateMatrix();
        // Low, warm façade wash along the prayer hall and at both end towers.
        model.userData.nightLights=[[-2.75,.80,2.55],[-1.4,.85,2.60],[0,.85,2.60],
          [1.4,.85,2.60],[2.75,.80,2.55],[-2.98,1.65,-.50],[2.98,1.65,-.50]]
          .map(([a,height,b])=>({
            position:new T.Vector3(a,height,b).applyMatrix4(model.matrix).toArray(),
            range:4.4,power:6.8,
          })) satisfies SiteLightAnchor[];
      }
      const bounds=new T.Box3().setFromObject(model);
      this.treesClearOf.push(bounds);
      model.userData.mapBounds=bounds.clone().expandByScalar(3);
    }
    const court=new SiteArt({id:'mecca-masjid-courtyard',center:[91,496]},this.terrain);
    for(const step of buildMeccaPrecinct(court))void step;
    const grounds=court.finish({value:1});
    grounds.userData.mapBounds=new T.Box3().setFromObject(grounds).expandByScalar(3);
    this.landmarks.add(grounds);
    // A city-wide launch registers buttons before the close meshes exist.
    for(const model of this.landmarks.children){
      const label=this.labelsById.get(model.name);
      const place=label&&placesById.get(model.name);
      if(label&&place){
        label.position.copy(this.registerPlaceModel(place,model));
        label.gap=place.id==='buddha'?.42:1.1;
        this.measureLabel(label,model,place.span);
      }
    }
    this.labelsDirty=true;
    this.prelinkArtwork(this.landmarks);
    setSiteNight(this.landmarks,this.mode==='night');
  }
  private *buildTile(tile:Tile,key:string,group:T.Group,detail:boolean):Generator<void|T.Group> {
    if(key==='-5_-3'&&tile.buildings.some(building=>building.id===thammidikuntaCompound.id)){
      // Keep the key used by buildingTiers stable between base and close passes.
      tile.buildings=tile.buildings.map(building=>building.id===thammidikuntaCompound.id
        ?{...building,p:thammidikuntaCompound.p}:building);
    }
    const [tileX,tileZ]=key.split('_').map(Number);
    const size=this.data.meta.tileSize;
    const paint=districtsTouching([tileX*size,tileZ*size,(tileX+1)*size,(tileZ+1)*size]);
    if(detail){
      group.name='close-buildings';
      group.userData.roadClearance=this.tiles.at((tileX+.5)*size,(tileZ+.5)*size)?.object?.userData.roadClearance;
      const coverage:SiteCoverage={value:0};
      group.userData.coverage=coverage;
      const center:MapPoint=[(tileX+.5)*size,(tileZ+.5)*size];
      let buildings=this.buildingTiers.get(tile)??[];
      const target=this.controls.target,span=this.getSpan();
      if(buildings.length>320&&span<100&&this.tiles.at(target.x,target.z)?.data===tile){
        const {first,rest}=yield* focusBlock(buildings,target.x,target.z,Math.max(22,span*1.25));
        if(first.length&&rest.length>150){
          const cell=new T.Group();
          cell.name=group.name;
          cell.userData.roadClearance=group.userData.roadClearance;
          const mask=cell.userData.coverage={value:0};
          let ready=false;
          try{
            yield* this.buildBuildingBatch(first,cell,undefined,undefined,mask,paint,center);
            ready=true;
            yield cell;
          }finally{
            if(!ready)disposeTile(cell);
          }
          buildings=rest;
        }
      }
      yield* this.buildBuildingBatch(buildings,group,undefined,undefined,coverage,paint,center);
      this.buildingTiers.delete(tile);
      group.userData.start=performance.now();
      return;
    }
    if(key==='0_2'&&!this.marketOverview){
      const market=this.siteDetails.find(({site})=>site.key==='old-city:laad');
      if(market){
        this.marketOverview=createMarketOverview(this.terrain,tile.buildings,market.coverage);
        this.root.add(this.marketOverview.mesh);
        this.needsRender=true;
      }
    }
    group.name=`District tile ${key}`;
    // HPS supplies both courts, the tennis enclosure and the front pitch.
    // Do not draw the old rectangular sports overlays through them.
    if(key==='-1_-3')tile.parks=tile.parks.filter(({k,p})=>k!=='pitch'||!p.every(([x,z])=>
      x>=-86&&x<=-63&&z>=-453&&z<=-416));
    if(key==='8_0')tile.parks=tile.parks.filter(area=>!collegePitch(area));
    if(key==='1_0')tile.parks=tile.parks.filter(area=>area.n!==kmitParkName);
    if(!this.massingByTile.size){
      for(const {building,tilePoint:[x,z]} of landmarkMassing){
        const cell=`${Math.floor(x/size)}_${Math.floor(z/size)}`;
        const batch=this.massingByTile.get(cell);
        if(batch)batch.push(building);
        else this.massingByTile.set(cell,[building]);
      }
    }
    const additions=key==='0_2'?kamanInfill:key==='-2_9'?[aeroTowerAnnex]:[];
    // Keep the real parts of neighbouring roofs when a mapped parcel crosses a surveyed site.
    const metroEdges=import.meta.env.DEV
      ?(metroClearance as Record<string,Tile['metroEdges']>)[key]
      :tile.metroEdges;
    const corrections:Record<string,number[][]|null|undefined>|undefined=key==='0_0'?abidsCorrections:
      key==='1_-2'||key==='2_-2'?secunderabadFootprintCorrections:
      key==='3_-5'||key==='4_-5'||key==='-2_-2'?sainikpuriFootprintCorrections:
      key==='1_2'||key==='2_2'?saidabadFootprintCorrections:
      key==='-2_-10'||key==='-2_-9'?mahindraBoundaryFootprints:
      key==='0_2'?oldCityFootprintCorrections:
      key==='0_1'||key==='2_3'||key==='1_0'?precinctEdges:
      key==='-1_-1'?hotelFootprintRefinements:
      key==='5_-8'||key==='6_-8'?bitsCampusFootprints.refined:
      tileX===-6&&(tileZ===-2||tileZ===-1)?manuuMapCorrections.refined:
      (tileX===-1||tileX===0)&&(tileZ===3||tileZ===4)?falaknumaMapCorrections.refined:undefined;
    const sourceBuildings=(key==='5_-8'||key==='6_-8')
      ?tile.buildings.filter(({id})=>!id||!retiredBitsFootprints.has(id))
      :tile.buildings;
    const iiitTile=key==='-7_-3';
    const campusCorrections:Record<string,Pick<Building,'p'|'holes'>[]|null|undefined>=iiitTile
      ?{...uohCampusFootprintCorrections.buildings,...iiitCampusCorrections.buildings}:uohCampusFootprintCorrections.buildings;
    const footprints=tileX>=-9&&tileX<=-7&&tileZ>=-4&&tileZ<=-2?sourceBuildings.flatMap(building=>{
      const pieces=building.id?campusCorrections[building.id]:undefined;
      return pieces===undefined?[building]:pieces?.map(piece=>({...building,...piece}))??[];
    }):corrections||metroEdges?sourceBuildings.flatMap(building=>{
      // Retire duplicate shells and retain just the street-facing remainder
      // where a surveyed building crosses a platform, stair or guideway.
      const id=building.id;
      const corrected=id&&metroEdges&&id in metroEdges?metroEdges[id]:id?corrections?.[id]:undefined;
      if(corrected===null)return [];
      if(corrected===undefined)return [building];
      return [{...building,p:corrected.map(([x,z]):MapPoint=>[x,z])}];
    }):sourceBuildings;
    const markings=this.roadMarkings.get(key)??[];
    // The station feeder used by 92A/49M is absent from the through-road
    // network. Keep its surveyed kerb without clearing every residential lane.
    const halt=this.haltMargins(key);
    const edges=this.streetEdges.get(key)??[];
    const trim=streetMargins(key==='2_-2'?[...edges,...tile.roads.filter(r=>
      r.k==='residential'&&r.p[0]?.[0]===408.97&&r.p[0][1]===-334.91)]:edges,this.roadWidth,()=>localRoads);
    const buildings:Building[]=[];
    let checked=0;
    for(const building of footprints){
      if(++checked%384===0)yield;
      const id=building.id;
      if(id&&replacedFootprints.has(id))continue;
      const owned=id&&(this.siteFootprints.has(id)||this.landmarkFootprints.has(id));
      if(!owned&&tileX===-5&&(tileZ===-2||tileZ===-3)&&insideWorksite(building.p))continue;
      let keep=owned?building:trim(building);
      if(keep&&halt&&!owned)keep=halt.building(keep);
      if(keep)buildings.push(keep);
    }
    // Infer after road and platform correction, before clearance and both detail levels.
    // Authored campuses and airport blocks keep their surveyed silhouettes.
    if(!(tileZ>=8&&tileX>=-4&&tileX<=0)){
      yield* fillBlockHeights(buildings,id=>this.siteFootprints.has(id)||this.landmarkFootprints.has(id)
        ||!!metroFrontages[id]||hitecConstructionFootprints.has(id));
    }
    for(const building of this.massingByTile.get(key)??[])buildings.push(building);
    buildings.push(...additions);
    const coverage:SiteCoverage={value:0},mass=new T.Group();
    group.add(mass);
    const subdivision:MapPoint=[(tileX+.5)*size,(tileZ+.5)*size];
    const facades=kbrCanopyTiles.has(key)?[] as KbrFacade[]:undefined;
    const clearance=new RoadClearance([],this.elevationAt,frontageRoads(edges,tile.roads,tileX*size,tileZ*size,size));
    for(let i=0;i<buildings.length;i+=384){
      clearance.add(buildings.slice(i,i+384).filter(({id})=>!id||(!replacedFootprints.has(id)&&!this.landmarkFootprints.has(id))));
      yield;
    }
    group.userData.roadClearance=clearance;
    mass.userData.roadClearance=clearance;
    const buildingOverview=yield* this.buildBuildings(tile,buildings,group,mass,coverage,paint,subdivision,facades);
    // A dense desktop tile can have hundreds of single-site draws.
    // Reuse its combined facades and shadow geometry until a site fades in.
    const siteFootprintOverview=this.mergeSiteFootprints(group,coverage);
    yield;
    const streets=new T.Group();
    const roads:RoadDetail={streets:{value:0},paths:{value:0},markings:{value:0}};
    group.add(streets);
    // The imported elevated loop at Laxmi Pinnacle crosses the building and rejoins its own access lane.
    // Sanchalan’s pedestrian bridge is drawn with its approaches.
    const tileRoads=key==='8_0'?tile.roads.filter(r=>!collegeLane(r))
      // Only the divided Uttam Nagar Road continues under the railway at
      // Safilguda. Omit the extra through lanes, including the tile seam.
      :key==='3_-4'||key==='3_-3'?tile.roads.filter(({k,p})=>{
        if(k!=='residential'||p.length!==2)return true;
        const [[x,z],[u,v]]=p;
        return !(x===715.21&&z===-604.39&&u===718.65&&v===-602.93||
          x===714.12&&z===-600.73&&u===716.43&&v===-600||
          x===716.43&&z===-600&&u===717.71&&v===-599.6);
      })
      :key==='1_0'?tile.roads.flatMap(kmitAccess):key==='1_-2'||key==='2_-2'?tile.roads.filter(road=>!stationOwnsFootbridge(road)&&
        !(road.k==='footway'&&road.y===1&&road.p[0]?.[0]===476.27&&road.p[0][1]===-370.92)&&
        !(road.k==='service'&&road.p[0]?.[0]===225.69&&road.p[0][1]===-299.8))
      :key==='-2_-2'?tile.roads.map(road=>road.y===1&&road.p.length===9
      &&road.p[0][0]===-351.93&&road.p[0][1]===-205.98
      ?{...road,y:undefined,p:road.p.slice(0,2)}:alignLvpeiDriveway(road))
      // The Snow World model includes the entire drive between its two gates.
      :key==='0_-1'?tile.roads.filter(road=>road.k!=='service'||road.p[0]?.[0]!==161.11||road.p[0][1]!==-115.6)
      // The water parks render continuous paths and entrances in the same
      // coordinates as their rides. Drop the older paths under pools and halls.
      :key==='3_10'?tile.roads.filter(road=>{
        if(road.k==='service'&&road.p[0]?.[0]===663.97&&road.p[0][1]===2086.19)return false;
        return road.k!=='footway'||!road.p.every(([x,z])=>x>665&&x<695&&z>2076&&z<2110);
      })
      :key==='0_-2'||key==='-1_-2'?tile.roads.filter(road=>
        (road.k!=='service'&&road.k!=='footway')||!road.p.some(([x,z])=>x>-12&&x<13&&z>-320&&z<-281&&pointInPolygon(x,z,jalaviharPark)))
      // The new hospital forecourt replaces the service roads and walks
      // across the lobby. Retain surrounding streets and through traffic.
      :key==='-5_-4'?tile.roads.filter(road=>{
        if(road.y||!['service','footway','path'].includes(road.k))return true;
        return !road.p.some(([x,z])=>Math.abs(.984*(x+891.2)+.179*(z+642.15))<11.22&&
          Math.abs(.984*(z+642.15)-.179*(x+891.2))<6.85);
      })
      // Durgam's rebuilt east promenade replaces this overlapping trail.
      :key==='-4_-2'?tile.roads.filter(({k,p})=>k!=='path'||p[0]?.[0]!==-782.69||p[0][1]!==-302)
      :key==='0_2'?tile.roads.filter(road=>!replacesPalaceServiceRoad(road)&&!replacedMarketRoad(road))
      :key==='-5_-1'?tile.roads.filter(road=>{
        // The landmark owns these two lakeside runs. Preserve the short entrance links.
        if(road.k!=='footway'||road.y)return true;
        return !road.p.some(([x,z])=>x===-815.84&&z===-109.04)
          ||!road.p.some(([x,z])=>x===-828.08&&z===-151.17);
      }):tile.roads;
    const uohRoads=(uohCampusFootprintCorrections.roads as Record<string,Record<string,number[][][]>|undefined>)[key];
    const manuuRoads=(manuuMapCorrections.roads as Record<string,Record<string,number[][][]>|undefined>)[key];
    const campusRoads:Record<string,number[][][]|undefined>|undefined=iiitTile
      ?{...uohRoads,...iiitCampusCorrections.roads['-7_-3']}
      :key==='-7_-1'?financialPrecinctRoads:manuuRoads??uohRoads??districtRoads[key as keyof typeof districtRoads];
    const alignedRoads=key==='3_-9'?tileRoads.flatMap(road=>{
      // Two service lines in the old tile cut straight through the flying strip.
      if(road.k!=='service')return [road];
      const [x,z]=road.p[0];
      if(x===619.93&&z===-1630.43)return [];
      if(x===635.75&&z===-1691.9)return [{...road,p:road.p.slice(0,-1)}];
      return [road];
    }):campusRoads?tileRoads.flatMap(road=>{
      const start=road.p[0],end=road.p.at(-1);
      if(!start||!end)return [road];
      const paths=campusRoads[[road.k,...start,...end].join(',')];
      return paths?paths.map(p=>({...road,p})):[road];
    }):key==='-6_0'?tileRoads.map(joinHealthwaySpur):key==='1_-2'?tileRoads.map(alignStepwellLane):
      key==='3_-2'?tileRoads.flatMap(alignLallagudaWorkshopRoad):
      key==='3_-3'||key==='3_-5'||key==='4_-3'||key==='8_-3'?tileRoads.flatMap(alignRailYardAccess):
      key==='-1_-3'?tileRoads.flatMap(alignHpsCampusRoad):
      key==='-6_-3'?tileRoads.map(alignSarathServiceRoad):
        key==='-3_-1'?tileRoads.map(alignBmwShowroomAccess):key==='5_-8'?tileRoads.map(alignBitsPoolRoad):tileRoads;
    const localRoads=alignedRoads.filter(road=>!isMainRoad(road)&&road.k!=='runway'&&road.k!=='taxiway'&&
      !replacesHealthway(road)&&!replacesNtrPondPavement(road)&&(key!=='1_-2'||!replacesSailingApproach(road))&&keepRgiaRoad(road)&&!sunnamObsoleteRoad(road)&&!replacesDecemberLandmarkRoad(road))
      .flatMap(road=>{
        const lane=landmarkLane(alignJubileeVenueRoad(key==='0_-1'?alignGardenWalk(road):road));
        const aligned=lane&&banjaraRoadsideAccess(key,lane);
        const service=aligned&&hotelServiceRoad(key,aligned);
        return service?alignThammidikuntaAccess(service):[];
      });
    const cut=halt?(road:Road)=>halt.pathCut(road)??this.roadCut(road):this.roadCut;
    if(tile.traffic||key==='4_-5'){
      const retained=new Set(localRoads);
      const loops:number[][]=[];
      let probes=0;
      for(const [ids,points] of tile.traffic??[]){
        if(!ids.every(id=>retained.has(tile.roads[id])&&!cut(tile.roads[id])))continue;
        // Check the swept lane, including long simplified segments between vertices.
        let clear=true;
        for(let i=0;i<points.length&&clear;i+=2){
          const j=(i+2)%points.length,x=points[i]/100,z=points[i+1]/100;
          const dx=points[j]/100-x,dz=points[j+1]/100-z,steps=Math.ceil(Math.hypot(dx,dz)/.4);
          for(let k=0;k<steps;k++){
            // Keep long circuits within the same incremental tile budget as roads.
            if(++probes===1024){probes=0;yield;}
            if(clearance.nearbyDistance(x+dx*k/steps,z+dz*k/steps,-Infinity,.33)<.33){clear=false;break;}
          }
        }
        if(clear)loops.push(points);
      }
      const retail=key==='4_-5'?sainikpuriTrips(localRoads,edges,this.streetEdges.get('3_-5')??[],cut):undefined;
      this.motion.attachDistrictTraffic(group,loops,retail);
    }
    yield* drawRoads([...localRoads,...markings],streets,roads,this.elevationAt,cut,this.roadHeightAt,this.roadWidth,false,this.fineRoadGrade,undefined,trim.mouth);
    const streetOverview=this.mobileViewport?new T.Group():undefined;
    if(streetOverview){
      streetOverview.name='District street overview';
      group.add(streetOverview);
      yield* drawRoads(localRoads,streetOverview,roads,this.elevationAt,cut,this.roadHeightAt,this.roadWidth,true,this.fineRoadGrade,undefined,trim.mouth);
    }
    group.userData.streetBounds=[tileX*size,tileZ*size,(tileX+1)*size,(tileZ+1)*size];
    group.userData.kerb=(x:number,z:number,dx:number,dz:number)=>{
      const stop=trim.kerb(x,z,dx,dz);
      // Adjacent local streets can still be unloaded at a tile edge.
      if(stop&&Math.abs(stop.x-subdivision[0])<size/2-.65&&Math.abs(stop.z-subdivision[1])<size/2-.65)return stop;
    };
    group.add(drawLocalLand(tile.parks.filter(area=>(area.k!=='apron'||!plannedRgiaApron(area.p))&&!bitsSportsGround(area)),this.terrain));
    yield;
    // Share one road index for poles and canopies, including the junction
    // approaches omitted from the local tile's simplified network. Painted
    // markings are slices of these same edges with nominal widths.
    let verges:ReturnType<typeof fitCanopiesNearRoads>|undefined;
    const distanceToRoad=(x:number,z:number,r:number)=>
      (verges??=fitCanopiesNearRoads([...localRoads,...edges],this.roadWidth))(x,z,r);
    const lights=createStreetLights(alignedRoads.filter(keepRgiaRoad),[tileX*size,tileZ*size,(tileX+1)*size,(tileZ+1)*size],
      this.elevationAt,(x,z)=>(key!=='1_0'||!insideKmit(x,z))&&
        clearance.nearbyDistance(x,z,-Infinity,.12)>=.12&&distanceToRoad(x,z,.04)>=.04);
    group.add(lights);
    yield;
    const {trees,fallback,fit}=yield* this.buildTrees(tile,tileX,tileZ,clearance,distanceToRoad,Boolean(facades));
    // Street activity is loaded only at walking zoom. Share the same
    // fitted road margins that exclude trees and lights from the pavement.
    group.userData.sidewalks={edges,localRoads,width:this.roadWidth,cut,distanceToRoad,
      exclusions:()=>this.streetExclusions(tileX*size,tileZ*size,(tileX+1)*size,(tileZ+1)*size)};
    group.add(trees);
    let kbr:KbrTile|undefined;
    if(facades&&fallback&&fit){
      const base=new T.Group();
      base.name='KBR canopy';
      base.visible=false;
      trees.add(fallback,base);
      kbr={key,base,fallback,fit,trees:[],facades,coverage:{value:0},loadAfter:performance.now()+300};
    }
    group.userData.style={streets,streetOverview,roads,mass,buildingOverview,siteFootprintOverview,
      buildings:coverage,trees,lights,kbr,start:performance.now()} satisfies TileStyle;
  }
  private mergeSiteFootprints(tile:T.Group,coverage:SiteCoverage):SiteFootprintOverview|undefined {
    const footprints=tile.children.filter(item=>item.name==='site-footprint');
    if(footprints.length<2)return;
    const faces:T.BufferGeometry[]=[],shadows:T.BufferGeometry[]=[];
    const shadowBounds=new T.Sphere();
    for(const footprint of footprints)for(const child of footprint.children){
      if(!(child instanceof T.Mesh))continue;
      const geometry=child.geometry;
      if(geometry.hasAttribute('facade'))faces.push(geometry);
      if(geometry.hasAttribute('shadowVertex')){
        shadows.push(geometry);
        if(geometry.boundingSphere)shadowBounds.union(geometry.boundingSphere);
      }
    }
    if(!faces.length)return;
    const geometry=mergeGeometries(faces);
    if(!geometry)return;
    const group=new T.Group();
    group.name='District landmark footprints';
    group.visible=false;
    const material=facadeMaterial(this.facadeDetail,this.nightDetail);
    applySiteCoverage(material,coverage,true);
    group.add(new T.Mesh(geometry,material));
    if(shadows.length){
      const geometry=mergeGeometries(shadows);
      if(geometry){
        geometry.boundingSphere=shadowBounds;
        const material=createSolarShadowMaterial(this.solarShadows);
        material.visible=this.solarShadowsVisible;
        applySiteCoverage(material,coverage,true);
        this.solarShadowMaterials.add(material);
        material.addEventListener('dispose',()=>this.solarShadowMaterials.delete(material));
        group.add(new T.Mesh(geometry,material));
      }
    }
    tile.add(group);
    return {group,footprints};
  }

  private *buildBuildings(tile:Tile,buildings:Building[],group:T.Group,mass:T.Group,coverage:SiteCoverage,paint:PaintDistrict[],
    subdivision?:MapPoint,pilotFacades?:KbrFacade[]):Generator<void,T.Group|undefined> {
    const replacements=new Map<{coverage:SiteCoverage},Building[]>();
    const standard:Building[]=[];
    const near:Building[]=[];
    const neighbourhood=new Map<string,{building:Building;score:number}>();
    let index=0;
    for(const building of buildings){
      if(++index%420===0)yield;
      if(building.id&&this.landmarkFootprints.has(building.id))continue;
      if(building.id&&replacedFootprints.has(building.id))continue;
      const detail=building.id?this.siteFootprints.get(building.id):undefined;
      if(detail&&this.landmarkPreviews.replaces(detail.coverage))continue;
      if(!detail){
        let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity;
        for(const [x,z] of building.p){west=Math.min(west,x);north=Math.min(north,z);east=Math.max(east,x);south=Math.max(south,z);}
        const u=(west+east)*.5-wonderlaCenter[0],v=(north+south)*.5-wonderlaCenter[1];
        if(east>649&&west<695&&south>2076&&north<2114&&(
          pointInPolygon(u,v,wonderlaPark)||pointInPolygon(u,v,wonderlaParking)||
          building.p.some(([x,z])=>pointInPolygon(x-wonderlaCenter[0],z-wonderlaCenter[1],wonderlaPark))))continue;
        if(east>-12&&west<13&&south>-320&&north<-281&&(pointInPolygon((west+east)/2,(north+south)/2,jalaviharPark)||
          building.p.some(([x,z])=>pointInPolygon(x,z,jalaviharPark))))continue;
        const width=east-west,depth=south-north,height=building.h||building.estimatedHeight||0;
        if(height>=1.4||width*depth>=5.8||(building.id&&metroFrontages[building.id])){
          standard.push(building);
        }else if(building.p.length>=4){
          const cell=Math.floor((west+east)/8.4)+','+Math.floor((north+south)/8.4);
          const score=width*depth+height*.3,current=neighbourhood.get(cell);
          if(!current||current.score<score){
            if(current)near.push(current.building);
            neighbourhood.set(cell,{building,score});
          }else near.push(building);
        }
        continue;
      }
      const batch=replacements.get(detail);
      if(batch)batch.push(building);
      else replacements.set(detail,[building]);
    }
    for(const {building} of neighbourhood.values())standard.push(building);
    this.buildingTiers.set(tile,near);
    const metroArt=standard.some(building=>building.id&&metroFrontages[building.id])
      ?new SiteArt({id:'metro-streetscape',center:[0,0]},this.terrain):undefined;
    const overview:{positions:number[];colors:number[]}[]=[];
    yield* this.buildBuildingBatch(standard,mass,undefined,metroArt,coverage,paint,subdivision,pilotFacades,overview);
    if(metroArt){
      const streetscape=metroArt.finish(this.metroBlockCoverage);
      setModelNight(streetscape,this.mode==='night');
      streetscape.visible=this.metroBlockCoverage.value>0;
      group.add(streetscape);
    }
    for(const [detail,batch] of replacements)yield* this.buildBuildingBatch(batch,group,detail,undefined,coverage,paint,subdivision);
    if(!overview?.length)return;
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    applySiteCoverage(material,coverage,true);
    const district=new T.Group();
    district.name='District roof and wall overview';
    district.visible=false;
    for(const batch of overview){
      if(!batch?.positions.length)continue;
      district.add(new T.Mesh(buffer(batch.positions,batch.colors),material));
      yield;
    }
    mass.add(district);
    return district;
  }
  private *buildBuildingBatch(buildings:Building[],group:T.Group,detail?:{coverage:SiteCoverage},
    metroArt?:SiteArt,coverage?:SiteCoverage,paint:PaintDistrict[]=[],split?:MapPoint,pilotFacades?:KbrFacade[],
    overviews?:{positions:number[];colors:number[]}[]):Generator<void> {
    if(!buildings.length)return;
    const divisions=!split?1:buildings.length>2400?8:buildings.length>550?4:2;
    const size=this.data.meta.tileSize,cell=size/divisions;
    const batches=Array.from({length:divisions**2},()=>({
      positions:[] as number[],colors:[] as number[],facades:[] as number[],
    }));
    // Retain small facade cells for culling, but combine adjacent translucent shadows.
    const shadowDivisions=Math.min(2,divisions),shadowStride=divisions/shadowDivisions;
    const shadowBatches=Array.from({length:shadowDivisions**2},():SolarShadowBatch=>({positions:[],projection:[]}));
    const concrete=palette.map(c=>new T.Color(c));
    const wall=new T.Color(),roof=new T.Color(),regionalTone=new T.Color();
    let index=0;
    let campus:SiteArt|undefined;
    const cadence=this.mobileViewport?20:24;
    const wallFloors:number[]=[];
    const entryWall=new T.Color(),entryRoof=new T.Color();
    const streetRoads=(group.userData.roadClearance as RoadClearance|undefined)?.frontages;
    for(const building of buildings) {
      if(++index%cadence===0)yield;
      const ring=building.p;
      if(ring.length<4)continue;
      const first=ring[0],last=ring.at(-1)!;
      const points=first[0]===last[0]&&first[1]===last[1]?ring.slice(0,-1):ring;
      if(points.length<3)continue;
      if(isMeccaCompoundBuilding(points))continue;
      let x=0,z=0;
      for(const point of points){x+=point[0];z+=point[1];}
      x/=points.length;z/=points.length;
      if(insideKartainment(x,z))continue;
      if(z>1821&&z<1859&&x>-468&&x<-49&&obsoleteRgiaRotaryFootprint(points as MapPoint[]))continue;
      if(obsoleteRgiaForecourtFootprint(x,z))continue;
      if(z>1690&&z<2010&&x>-702&&x<5&&(rgiaReplacesBuilding(x,z)||airportTerminalContains(x,z,this.airport.terminals)
        ||obsoleteNorthApronFootprint(x,z)||(building.id&&obsoleteRgiaBuildings.has(building.id))||this.overlapsRgiaPavement(points as MapPoint[])))continue;
      if(z>-1750&&z<-1570&&x>463&&x<753){
        this.overlapsHakimpet??=hakimpetClearance(this.data.roads);
        if(this.overlapsHakimpet(points as MapPoint[]))continue;
      }
      if(z>-645&&z<-478&&x>-150&&x<220&&begumpetCoversBuilding(x,z))continue;
      if(this.replaceBuildings.some(site=>(x-site.x)**2+(z-site.z)**2<site.r**2))continue;
      if(!detail&&z>1834&&z<2010&&x>-702&&x<5){
        const use=rgiaCampusBlock(building,x,z,this.rgiaBoundary,this.airport.aprons);
        if(use==='omit')continue;
        if(use){
          campus??=new SiteArt({id:'RGIA campus',center:[0,0]},this.terrain,32);
          buildAirportBlock(campus,building,use);
          if(use!=='utility')yield;
          continue;
        }
      }
      const frontage=building.id?metroFrontages[building.id]:undefined;
      const sourceHeight=(building.id&&this.siteFootprintHeights.get(building.id))||building.h||building.estimatedHeight
        ||(building.levels&&building.levels*.32);
      const height=sourceHeight?Math.min(sourceHeight,80):frontage?.[1]==='retail'?.57:.34;
      const ground=this.elevationAt(x,z);
      const top=this.terrain.buildingRoof(points,ground,height,wallFloors);
      const toneSeed=Math.abs(Math.round(x*31+z*17));
      const variant=toneSeed%concrete.length;
      const facade=facadeFor(building,height,toneSeed%103/103);
      const unfinished=building.id!==undefined&&hitecConstructionFootprints.has(building.id);
      wall.copy(concrete[variant]);roof.copy(wall).multiplyScalar(1.08);
      if(building.facadeColor&&/^#[\da-f]{6}$/i.test(building.facadeColor))wall.set(building.facadeColor);
      // Some survey tiles encode red clay with the literal primary colour
      // (including the small gable just east of the High Court).
      if(building.roofMaterial==='roof_tiles'&&building.roofColor?.toLowerCase()==='#ff0000')roof.set('#a5806c');
      else if(building.roofColor&&/^#[\da-f]{6}$/i.test(building.roofColor))roof.set(building.roofColor);
      const district=paint.length?districtAt(x,z,paint):undefined;
      const pilotWeight=district?districtWeight(district,x,z):0;
      const surveyColor=district?districtRoofColor(building):undefined;
      if(!building.facadeColor){
        wall.lerp(regionalPigment(regionalTone,'walls',toneSeed,x,z),.86);
        if(district)wall.lerp(district.walls[toneSeed%district.walls.length],pilotWeight);
        if(facade.finish===2)wall.lerp(brickBaseColor,.58);
      }
      if(!building.roofColor||surveyColor){
        if(!building.roofColor)roof.lerp(regionalPigment(regionalTone,'roofs',toneSeed,x,z),.88);
        if(district)roof.lerp(surveyColor??district.roofs[toneSeed%district.roofs.length],pilotWeight);
      }
      const marketPaint=building.id&&(laadFrontages as Record<string,{wallColor:string;roofColor:string}>)[building.id];
      if(marketPaint){
        wall.set(marketPaint.wallColor);
        roof.set(marketPaint.roofColor);
      }
      const style=!detail&&!marketPaint&&!frontage&&!unfinished&&!(pilotFacades&&inKbrPilot(x,z))
        ?neighbourhoodStyle(building,x,z,height,toneSeed,wall,roof,streetRoads,facade):undefined;
      if(!detail){
        // Keep hand-painted KBR elevations intact while locating the lane-facing
        // wall for the plot layer. This pass must not retint the pilot palette.
        const entry=style??(pilotFacades&&inKbrPilot(x,z)&&!marketPaint&&!frontage&&!unfinished&&height<3.5
          ?neighbourhoodStyle(building,x,z,height,toneSeed,entryWall,entryRoof,streetRoads):undefined);
        group.userData.roadClearance?.recordWall(ring,entry?.face,!!entry&&entry.profile>=5&&entry.profile<10);
      }
      if(metroArt&&frontage){
        const [station,style,name]=frontage;
        const stop=this.metroDetails.get('metro-'+station)?.station;
        if(stop)addMetroFrontage(metroArt,points as Ring,stop.p,style,ground,top,name);
      }
      const column=split?T.MathUtils.clamp(Math.floor((x-split[0]+size*.5)/cell),0,divisions-1):0;
      const row=split?T.MathUtils.clamp(Math.floor((z-split[1]+size*.5)/cell),0,divisions-1):0;
      const batchIndex=row*divisions+column;
      const {positions,colors,facades}=batches[batchIndex];
      // The district tier is never used at street scale. Reuse the larger
      // shadow cells so the same roofs take at most four draws per tile.
      const districtIndex=Math.floor(row/shadowStride)*shadowDivisions+Math.floor(column/shadowStride);
      const overview=overviews&&(overviews[districtIndex]??={positions:[],colors:[]});
      const start=positions.length;
      const quad=polygon(positions,points,top,building.holes);
      const roofProfile=/tile|slate/.test(building.roofMaterial??'')?2:
        /metal|steel/.test(building.roofMaterial??'')?3:toneSeed%5===0?1:0;
      let ridgeX=1,ridgeZ=0,longest=0;
      // Only the convex fast path uses a known diagonal. Retain surveyed
      // materials, complex outlines and authored rooftops as drawn.
      const flat=quad&&!roofProfile&&!detail&&!marketPaint&&!frontage&&!unfinished&&!surveyColor&&
        (!building.roofShape||building.roofShape==='flat')&&!building.roofMaterial&&!building.roofColor;
      if(roofProfile)for(const [i,[px,pz]] of points.entries()){
        const [ex,ez]=points[(i+1)%points.length],dx=ex-px,dz=ez-pz;
        const squared=dx*dx+dz*dz;
        if(squared<=longest)continue;
        longest=squared;
        const length=Math.sqrt(squared);
        ridgeX=dx/length;
        ridgeZ=dz/length;
      }
      for(let i=start;i<positions.length;i+=3){
        const u=positions[i]-x,v=positions[i+2]-z;
        colors.push(roof.r,roof.g,roof.b);
        if(flat){
          // Map both copies of a diagonal endpoint identically, for either winding.
          const px=positions[i],pz=positions[i+2];
          const a=px===points[0][0]&&pz===points[0][1],c=px===points[2][0]&&pz===points[2][1];
          const b=px===points[1][0]&&pz===points[1][1];
          facades.push(b||c?1:0,a||b?0:1,-1,0);
        }else facades.push(u*ridgeX+v*ridgeZ,v*ridgeX-u*ridgeZ,0,roofProfile);
      }
      if(overview)for(let j=start;j<positions.length;j+=3){
        overview.positions.push(positions[j],positions[j+1],positions[j+2]);
        overview.colors.push(roof.r,roof.g,roof.b);
      }
      if(!detail&&!unfinished&&!frontage&&!marketPaint&&!(pilotFacades&&inKbrPilot(x,z))){
        if(surveyColor){
          addDistrictRoofDetails(positions,colors,facades,points as Ring,building.holes?.length??0,top,roof,toneSeed,
            surveyColor,building,height,facade.profile);
        }else{
          // Decorrelate regular lot grids from the wall colour and window pattern.
          const plotSeed=(Math.imul(Math.round(x*100),73856093)^Math.imul(Math.round(z*100),19349663))>>>0;
          if(plotSeed%8!==0)rememberTerrace(group,building,points as Ring,x,z,top,height,roof,plotSeed,facade.profile,facade.floors,style?.face);
        }
      }
      const floorAt=([u,v]:number[])=>Math.min(top-.03,this.elevationAt(u,v)-.05);
      if(pilotFacades&&height>=.60&&!frontage&&inKbrPilot(x,z)){
        pilotFacades.push({ring:points,top,height,floor:floorAt,color:wall.clone(),roof:roof.clone(),...facade,
          seed:toneSeed,flat:!building.roofShape||building.roofShape==='flat'});
      }
      const wallsStart=positions.length;
      for(const outline of [points,...(building.holes??[])]){
        if(!outline.length)continue;
        const fitted=outline===points;
        const firstFloor=fitted?wallFloors[0]:floorAt(outline[0]);
        let lastFloor=firstFloor;
        for(let i=0;i<outline.length;i++){
          const a=outline[i],next=(i+1)%outline.length,b=outline[next];
          if(a[0]===b[0]&&a[1]===b[1])continue;
          const y1=lastFloor,y2=next===0?firstFloor:fitted?wallFloors[next]:floorAt(b);
          lastFloor=y2;
          positions.push(a[0],y1,a[1],a[0],top,a[1],b[0],top,b[1],a[0],y1,a[1],b[0],top,b[1],b[0],y2,b[1]);
          const bays=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/facade.bayWidth));
          const {floors,profile,materialKey}=facade;
          const base=facade.elevation??profile;
          const strokeProfile=unfinished?0:wallStrokeProfile(style&&outline===points?streetFace(style,a,b,base):base,bays);
          facades.push(0,0,strokeProfile,materialKey,0,floors,strokeProfile,materialKey,bays,floors,strokeProfile,materialKey,
            0,0,strokeProfile,materialKey,bays,floors,strokeProfile,materialKey,bays,0,strokeProfile,materialKey);
          for(let j=0;j<6;j++)colors.push(wall.r,wall.g,wall.b);
          if(strokeProfile>=10&&strokeProfile<40&&style){
            appendAwning(style,strokeProfile,a,b,y1,y2,top,floors,positions,colors,facades,group.userData.roadClearance);
            // Candidate only. The fitted kerb and small-building clearance
            // are available once both parts of the tile have arrived.
            if(toneSeed%3!==2)(group.userData.shopEdges??=[]).push({
              x:style.roadX,z:style.roadZ,dx:b[0]-a[0],dz:b[1]-a[1],seed:toneSeed,area:style.id,
            });
          }
        }
      }
      // Keep visible walls on taller buildings. The roof alone reads at district scale
      // for structures whose wall height projects to less than roughly one pixel.
      if(overview&&height>.68)for(let j=wallsStart;j<positions.length;j+=3){
        overview.positions.push(positions[j],positions[j+1],positions[j+2]);
        overview.colors.push(wall.r,wall.g,wall.b);
      }
      // Low-rise lanes need their cast silhouettes too. Keep the existing
      // sparse shadow batches for outlying, undecorated tiles.
      if(pilotWeight>.42||height>1||(!detail&&illustratedBlock(x,z))){
        appendSolarShadow(shadowBatches[districtIndex],points,top-ground,building.holes,pilotWeight>.42?.045:0,quad);
      }
    }
    if(campus){
      const model=new T.Group();
      group.userData.airportCampus=model;
      yield* campus.finishBatches(model,coverage??{value:1});
      setModelNight(model,this.mode==='night');
      group.add(model);
    }
    if(!batches.some(batch=>batch.positions.length))return;
    const bucket=detail?new T.Group():group;
    if(detail){
      bucket.name='site-footprint';
      bucket.userData.coverage=detail.coverage;
      group.add(bucket);
    }
    let shade:T.MeshBasicMaterial|undefined;
    for(const shadows of shadowBatches){
      if(!shadows.positions.length)continue;
      const {geometry,slope}=yield* buildSolarShadowGeometry(shadows,this.terrain);
      if(!shade){
        const shadowMaterial=createSolarShadowMaterial(this.solarShadows);
        shadowMaterial.visible=this.solarShadowsVisible;
        if(detail)applySiteCoverage(shadowMaterial,detail.coverage,false,coverage);
        else if(coverage)applySiteCoverage(shadowMaterial,coverage,true);
        this.solarShadowMaterials.add(shadowMaterial);
        shadowMaterial.addEventListener('dispose',()=>this.solarShadowMaterials.delete(shadowMaterial));
        shade=shadowMaterial;
      }
      bucket.add(new SolarShadowMesh(geometry,shade,this.solarShadows,shadows.maxHeight??0,slope));
      yield;
    }
    const material=facadeMaterial(this.facadeDetail,this.nightDetail);
    if(detail)applySiteCoverage(material,detail.coverage,false,coverage);
    else if(coverage)applySiteCoverage(material,coverage,true);
    for(const {positions,colors,facades} of batches){
      if(positions.length){
        const geometry=buffer(positions,colors);
        geometry.setAttribute('facade',new T.Float32BufferAttribute(facades,4));
        bucket.add(new T.Mesh(geometry,material));
        yield;
      }
    }
  }
  // Custom grounds supply their own street furniture and people. They
  // don't all have ordinary building footprints in the road index.
  private streetExclusions(west:number,north:number,east:number,south:number) {
    const water=this.tileWaterTest(west,north,east,south);
    const compound=compoundTreeClearance(west,north,east,south);
    const hotel=hotelTreeClearance(west,north,east,south);
    const sites=this.treesClearOf.filter(({min,max})=>min.x<east&&max.x>west&&min.z<south&&max.z>north);
    const fields=this.airfields.filter(f=>f.minX<east&&f.maxX>west&&f.minZ<south&&f.maxZ>north);
    return (x:number,z:number)=>water(x,z)||compound?.(x,z)||hotel?.(x,z)||
      sites.some(({min,max})=>x>min.x-.16&&x<max.x+.16&&z>min.z-.16&&z<max.z+.16)||
      fields.some(field=>pointInPolygon(x,z,field.outline));
  }
  private tileWaterTest(west:number,north:number,east:number,south:number) {
    this.treeWaterBounds??=this.data.water.map(feature=>{
      const bounds=new T.Box2(),point=new T.Vector2();
      for(const [x,z] of feature.p)bounds.expandByPoint(point.set(x,z));
      if(feature.line)bounds.expandByScalar(waterwayWidth(feature)/2+.12);
      return {feature,bounds};
    });
    const water=this.treeWaterBounds.filter(({bounds:{min,max}})=>min.x<east&&max.x>west&&min.y<south&&max.y>north);
    // Cull off-tile stretches of long watercourses once per tile.
    const channels:T.Line3[]=[],radii:number[]=[];
    for(const {feature} of water)if(feature.line){
      const r=waterwayWidth(feature)/2+.12;
      for(let i=1;i<feature.p.length;i++){
        const [a,b]=feature.p[i-1],[c,d]=feature.p[i];
        if(Math.max(a,c)<west-r||Math.min(a,c)>east+r||Math.max(b,d)<north-r||Math.min(b,d)>south+r)continue;
        channels.push(new T.Line3(new T.Vector3(a,0,b),new T.Vector3(c,0,d)));
        radii.push(r*r);
      }
    }
    const shore=water.filter(({feature})=>!feature.line);
    const point=new T.Vector3(),closest=new T.Vector3();
    return (x:number,z:number)=>{
      point.set(x,0,z);
      for(let i=0;i<channels.length;i++){
        if(channels[i].closestPointToPoint(point,true,closest).distanceToSquared(point)<radii[i])return true;
      }
      return shore.some(({feature,bounds:{min,max}})=>x>=min.x&&x<=max.x&&z>=min.y&&z<=max.y&&pointInPolygon(x,z,feature.p)&&
        !feature.holes?.some(hole=>pointInPolygon(x,z,hole)));
    };
  }

  private railClearance?:ReturnType<typeof fitCanopiesNearRoads>;
  private *buildTrees(data:Tile,tileX:number,tileZ:number,buildings:RoadClearance,distanceToRoad:ReturnType<typeof fitCanopiesNearRoads>,pilot:boolean) {
    const points:(RegionalTree&{h?:number})[]=[];
    const size=this.data.meta.tileSize,west=tileX*size,north=tileZ*size,east=west+size,south=north+size;
    const inTile=(x:number,z:number)=>x>=west&&x<east&&z>=north&&z<south;
    if(west<-702&&east>-783&&north<-266&&south>-344){
      for(const [x,z,height,radius] of braouCanopy){
        if(inTile(x,z))points.push({x,z,s:radius*.012,h:height*.11,kind:'survey-tree'});
      }
    }
    const random=seededRandom(16021991^Math.imul(tileX,73856093)^Math.imul(tileZ,19349663));
    const lake=project(78.475,17.424);
    const course=this.data.parks.find(feature=>feature.n==='Boulder Hills')?.p;
    this.woodland??=woodlandIndex(this.data.parks,size);
    const stands=this.woodland.get(tileX+'_'+tileZ);
    if(stands)yield* plantWoodland(stands,west,north,size,points);
    const wooded=new Set(['wood','forest','orchard']);
    const gardens=new Set(['garden','grass','park','cemetery','nature_reserve','scrub','meadow','recreation_ground']);
    for(const p of data.parks){
      const kind=p.k??'',forest=wooded.has(kind);
      // Local-only surveys still use the normal garden sampler.
      if(stands&&forest&&stands.some(({area})=>area.k===kind&&area.p[0][0]===p.p[0]?.[0]&&area.p[0][1]===p.p[0]?.[1]))continue;
      if((!forest&&!gardens.has(kind))||p.line||p.p.length<4||
        p.n==='Safilguda Park'||p.n==='Sanjeevaiah Park'||openSiteGrounds.has(p.n??'')||
        (kind==='grass'&&(pointInPolygon(...uppalIslandCenter,p.p)
          ||(course&&pointInPolygon(p.p[0][0],p.p[0][1],course)))))continue;
      let minX=Infinity,maxX=-Infinity,minZ=Infinity,maxZ=-Infinity;
      for(const [x,z] of p.p){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);}
      minX=Math.max(west,minX);maxX=Math.min(east,maxX);
      minZ=Math.max(north,minZ);maxZ=Math.min(south,maxZ);
      if(minX>=maxX||minZ>=maxZ)continue;
      const openGreen=kind==='meadow'||kind==='grass';
      const spacing=forest?2.9:kind==='scrub'?15:openGreen?22:4.1;
      const attempts=Math.min(forest?510:440,(maxX-minX)*(maxZ-minZ)/spacing);
      for(let i=0;i<attempts;i++){
        const x=minX+random()*(maxX-minX),z=minZ+random()*(maxZ-minZ);
        if(pointInPolygon(x,z,p.p)&&!p.holes?.some(hole=>pointInPolygon(x,z,hole))){
          const s=forest?.90+random()*.99:kind==='scrub'?.42+random()*.52:
            openGreen?.64+random()*.85:.78+random()*.96;
          points.push({x,z,s,kind});
        }
      }
    }
    for(const r of data.roads){
      if(!/primary|secondary|tertiary/.test(r.k)||r.y)continue;
      for(let i=1;i<r.p.length;i++){
        const a=r.p[i-1],b=r.p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(len<2||len>100||Math.hypot(a[0]-lake[0],a[1]-lake[1])>280)continue;
        for(let t=2;t<len;t+=4.8){
          const side=random()>.5?1:-1,x=a[0]+(b[0]-a[0])*t/len+(b[1]-a[1])/len*2.1*side,z=a[1]+(b[1]-a[1])*t/len-(b[0]-a[0])/len*2.1*side;
          if(inTile(x,z))points.push({x,z,s:.6+random()*.65,kind:'park'});
        }
      }
    }
    // On the residential hills, follow the side streets with small shade
    // trees. Use the same road, house, water and custom-site exclusions.
    if(west<-155&&east>-735&&north<-48&&south>-420){
      let budget=170;
      for(const road of data.roads){
        if(road.k!=='residential'||road.y)continue;
        for(let i=1;i<road.p.length&&budget;i++){
          const [x,z]=road.p[i-1],dx=road.p[i][0]-x,dz=road.p[i][1]-z;
          const len=Math.hypot(dx,dz);
          if(len<2||len>40||!inTile(x,z)||inKbrPilot(x,z))continue;
          if(((x+582)/151)**2+((z+292)/128)**2>=1&&((x+294)/139)**2+((z+155)/107)**2>=1)continue;
          const side=(random()>.5?1:-1)*1.11;
          for(let d=1;d<len&&budget;d+=3.1){
            const u=x+(dx*d+dz*side)/len,v=z+(dz*d-dx*side)/len;
            if(!inTile(u,v))continue;
            points.push({x:u,z:v,s:.48+random()*.36,kind:'garden'});
            budget--;
          }
        }
      }
    }
    // These suggestions are last so mapped vegetation always wins.
    if(data.roads.length){
      const protectedGround=data.parks.filter(p=>!p.line&&/^(parking|playground|industrial|construction|military|aerodrome|apron|cemetery|retail)$/.test(p.k??''));
      let samples=0;
      for(const tree of neighbourhoodGardens(west,north,size)){
        if(++samples%256===0)yield;
        if(!protectedGround.some(p=>pointInPolygon(tree.x,tree.z,p.p)))points.push(tree);
      }
      for(const tree of sainikpuriGardens(west,north,size)){
        if(++samples%512===0)yield;
        if(!protectedGround.some(p=>pointInPolygon(tree.x,tree.z,p.p)))points.push(tree);
      }
      for(const tree of gardenVerges(data.roads,west,north,size)){
        if(pilot&&inKbrPilot(tree.x,tree.z))continue;
        if(protectedGround.some(p=>pointInPolygon(tree.x,tree.z,p.p)))continue;
        points.push(tree);
      }
    }
    if(!points.length&&!pilot)return {trees:new T.Group()};
    const inWater=this.tileWaterTest(west,north,east,south);
    const open=data.parks.filter(area=>area.k==='pitch'||area.k==='golf_course'||area.k==='sand');
    const iiitClearings=tileX===-7&&tileZ===-3?iiitCampusCorrections.treeClearings:[];
    const manuuClearings=tileX===-6&&(tileZ===-2||tileZ===-1)?manuuMapCorrections.clearings:[];
    const nearbyManuuClearings=tileX===-6&&(tileZ===-2||tileZ===-3)?manuuMapCorrections.nearbyClearings:[];
    const palaceClearings=tileX===0&&tileZ===4?falaknumaMapCorrections.clearings:[];
    const onCompound=compoundTreeClearance(west,north,east,south);
    const onHotelGround=hotelTreeClearance(west,north,east,south);
    const [rockWest,rockNorth,rockEast,rockSouth]=jubileeRockGardenTrees.bounds;
    const insideRockGarden=west<rockEast&&east>rockWest&&north<rockSouth&&south>rockNorth;
    const reach=points.reduce((max,point)=>Math.max(max,point.s),0);
    // The KBR pilot also fits surveyed trees after the tile has loaded.
    const clearings=pilot?this.treesClearOf:this.treesClearOf.filter(({min,max})=>
      min.x<east+reach&&max.x>west-reach&&min.z<south+reach&&max.z>north-reach);
    // Reuse the verge index for the continuous railway across tile seams.
    // Rail bridges still need the same clear corridor at track height.
    const trackGap=this.railClearance??=fitCanopiesNearRoads(
      this.data.rail.filter(r=>r.k==='rail').map(({p})=>({p,k:'rail'})),()=>.54);
    const fit:TreeClearance=({x,z,s:radius},minimum)=>{
      // Leave the narrow statue strip between the two Tank Bund roads to the promenade model.
      if(onStatueWalk(x,z,radius))return 0;
      // The two school courts and the book walk have their own surveyed planting.
      if(x>119.6&&x<123.2&&z>129.3&&z<138.65)return 0;
      if(junctionTreeClearance(x,z)||qutbAccessContains(x,z)||exposedHillRock(x,z)||onHotelGround?.(x,z)||onCompound?.(x,z))return 0;
      if(insideRockGarden&&x>=rockWest&&x<=rockEast&&z>=rockNorth&&z<=rockSouth&&
        pointInPolygon(x,z,jubileeRockGardenTrees.outline))return 0;
      const s=Math.min(trackGap(x,z,radius),distanceToRoad(x,z,radius),buildings.nearbyDistance(x,z,-Infinity,radius)-.07);
      if(s<minimum||insideRgiaRotary(x,z)||!clearsToyRail(x,z,s)||!clearsIndiraWalks(x,z,s)||!clearsAdditionalCivicWalks(x,z,s)
        ||!clearsNampallyWalks(x,z,s)||!clearsLakdikapulWalks(x,z,s)||!clearsRaidurgWalks(x,z,s))return 0;
      if((iiitClearings.length&&x>-1285&&x<-1220&&z>-510&&z<-445
        &&iiitClearings.some(ring=>pointInPolygon(x,z,ring)))||
        (manuuClearings.length&&x>-1140&&x<-1075&&z>-270&&z<-195&&manuuClearings.some(ring=>pointInPolygon(x,z,ring)))||
        (nearbyManuuClearings.length&&x>-1126&&x<-1051&&z>-383&&z<-270&&nearbyManuuClearings.some(ring=>pointInPolygon(x,z,ring)))||
        (palaceClearings.length&&x>14&&x<33&&z>802&&z<829&&palaceClearings.some(ring=>pointInPolygon(x,z,ring)))||
        open.some(area=>pointInPolygon(x,z,area.p))||clearings.some(({min,max})=>x>min.x-s&&x<max.x+s&&z>min.z-s&&z<max.z+s))return 0;
      if(inWater(x,z))return 0;
      if(this.airfields.some(field=>x>=field.minX&&x<=field.maxX&&z>=field.minZ&&z<=field.maxZ&&pointInPolygon(x,z,field.outline)))return 0;
      return s;
    };
    const accepted:typeof points=[],temporary:typeof points=[];
    // Index only occupied cells. Avoid scanning an entire park per garden.
    const occupied=new Map<number,RegionalTree>();
    const cellAt=(x:number,z:number)=>Math.floor(x/1.6)*65536+Math.floor(z/1.6);
    const overlapsTree=(x:number,z:number,s:number)=>{
      const range=Math.ceil((reach+s)/1.6),key=cellAt(x,z);
      for(let i=-range;i<=range;i++)for(let j=-range;j<=range;j++){
        const other=occupied.get(key+i*65536+j);
        if(other&&(other.x-x)**2+(other.z-z)**2<(s+other.s)**2)return true;
      }
      return false;
    };
    for(const [index,point] of points.entries()){
      if(index&&index%192===0)yield;
      const {x,z}=point,key=cellAt(x,z);
      if(occupied.has(key))continue;
      const verge=point.kind==='verge';
      const s=fit(point,.38);
      if((point.kind==='courtyard'||point.kind==='shade')&&s&&overlapsTree(x,z,s))continue;
      if(verge&&s){
        // Rigid low walls need a level patch and space between adjacent beds.
        const h=this.elevationAt(x,z);
        if([[-1,0],[1,0],[0,1],[0,-1]].some(([u,v])=>Math.abs(this.elevationAt(x+s*u,z+s*v)-h)>.036*s))continue;
        if(overlapsTree(x,z,s))continue;
      }
      if(!s)continue;
      // Reserve space for the most outlying leaf tips in both canopy LODs.
      // Approximate the survey scale while its samples load. The mature
      // survey radii top out at 56 dm, and most stems are 7–11 metres high.
      if(pilot&&inKbrPilot(x,z))temporary.push({x,z,s:Math.min(s,.84),kind:'grove'});
      else accepted.push({...point,s:verge?s*.79:s});
      occupied.set(key,point.kind==='shade'?{...point,s}:point);
    }
    const understory:RegionalTree[]=[];
    const habitat=data.parks.filter(area=>!area.line&&(wooded.has(area.k??'')||area.k==='scrub'));
    for(let i=0;i<accepted.length;i++){
      if(i&&i%192===0)yield;
      const tree=accepted[i];
      const seed=Math.abs(Math.round(tree.x*731+tree.z*1091));
      // Keep small companions within the canopy's verified clearance.
      // They share its instanced garden mesh in both detail levels.
      if(tree.kind==='shade'&&tree.s>.58&&seed%3!==0){
        const a=seed*2.39996,d=tree.s*.64;
        const x=tree.x+Math.cos(a)*d,z=tree.z+Math.sin(a)*d;
        const shrub={x,z,s:tree.s*.35,kind:'shade'};
        if(fit(shrub,.16)>=shrub.s)understory.push(shrub);
        continue;
      }
      if(seed%3!==0||(!wooded.has(tree.kind)&&tree.kind!=='scrub'))continue;
      const angle=seed*2.39996,radius=tree.s*(.68+seed%7*.14);
      const x=tree.x+Math.cos(angle)*radius,z=tree.z+Math.sin(angle)*radius;
      if(!inTile(x,z)||(pilot&&inKbrPilot(x,z))||!habitat.some(area=>pointInPolygon(x,z,area.p)
        &&!area.holes?.some(hole=>pointInPolygon(x,z,hole))))continue;
      const patch={x,z,s:.17+seed%9*.026,kind:'understory'};
      const s=fit(patch,.15);
      if(s)understory.push({...patch,s});
    }
    const trees=yield* regionalTrees(accepted.concat(understory),this.elevationAt,true,this.solarShadows);
    if(accepted.length||temporary.length)trees.userData.trunks=temporary.length?accepted.concat(temporary):accepted;
    const fallback=pilot?yield* regionalTrees(temporary,this.elevationAt):undefined;
    return {trees,fallback,fit:pilot?fit:undefined};
  }
  private *plantKbrCanopy(kbr:KbrTile,samples:CanopySample[]) {
    const used=new Set<string>();
    for(const [index,[x,z,height,radius]] of samples.entries()){
      if(index%96===0)yield;
      const key=Math.floor(x/1.6)+','+Math.floor(z/1.6);
      if(used.has(key))continue;
      const tall=height>=5;
      const tree={x,z,s:radius*(tall?.015:.013),h:height*(tall?.112:.10),kind:tall?'forest':'scrub'};
      const s=kbr.fit(tree,.24);
      if(!s)continue;
      kbr.trees.push({...tree,s});
      used.add(key);
    }
    yield* buildCanopyBatches(kbr.base,kbr.trees,this.elevationAt,kbr.coverage,false);
    this.prelinkArtwork(kbr.base);
    if(kbr.trees.length)kbr.fallback.visible=false;
  }
  private *buildKbrClose(kbr:KbrTile,near:T.Group,closeTrees:T.Group) {
    yield* buildCanopyBatches(closeTrees,kbr.trees,this.elevationAt,kbr.coverage,true);
    kbr.shade=yield* canopyShadows(kbr.trees,this.elevationAt,this.solarShadows,true);
    if(kbr.shade)closeTrees.add(kbr.shade);
    const facades=new T.Group();
    facades.name='KBR facade relief';
    near.add(facades);
    yield* buildKbrFacades(facades,kbr.facades,kbr.coverage);
    this.prelinkArtwork(near);
  }
  private updateKbr(tile:T.Object3D,kbr:KbrTile,span:number,time:number,delta:number,trees:boolean) {
    const idle=!this.cameraMotionActive;
    if((trees||span<118)&&!kbr.requested&&idle&&this.lastRender&&time>=kbr.loadAfter){
      kbr.requested=true;
      void fetchMap(mapAsset('data/kbr-canopy/'+kbr.key+'.json'),{
        signal:this.siteBuildAbort.signal,priority:'low',
      }).then(response=>response.ok?response.json() as Promise<CanopySample[]>:[])
        .then(samples=>{
          if(this.disposed||!tile.parent||!samples.length)return;
          kbr.planting=this.plantKbrCanopy(kbr,samples);
          this.needsRender=true;
        }).catch(()=>{}).finally(()=>{
          kbr.loaded=true;
          if(!this.disposed)this.needsRender=true;
        });
    }
    if(kbr.planting&&(trees||span<118)&&idle){
      const until=performance.now()+(this.mobileViewport?.9:2.6);
      do{
        if(kbr.planting.next().done){
          kbr.planting=undefined;
          kbr.base.visible=kbr.trees.length>0;
          break;
        }
      }while(performance.now()<until);
      this.needsRender=true;
    }
    if(!kbr.near&&span<118&&idle&&kbr.loaded&&!kbr.planting){
      const near=new T.Group(),closeTrees=new T.Group();
      near.name='KBR close detail';
      closeTrees.name='KBR close canopy';
      near.visible=false;
      near.add(closeTrees);
      tile.add(near);
      kbr.near=near;
      kbr.closeTrees=closeTrees;
      kbr.work=this.buildKbrClose(kbr,near,closeTrees);
    }
    if(!kbr.near)return;
    if(kbr.work&&span<118&&idle){
      const budget=performance.now()+(this.mobileViewport?1.5:3);
      do{
        if(kbr.work.next().done){
          kbr.work=undefined;
          kbr.started=time;
          break;
        }
      }while(performance.now()<budget);
      this.needsRender=true;
    }
    const reveal=kbr.started===undefined?0:T.MathUtils.smoothstep(time-kbr.started,0,250);
    const target=canopyDetail(span)*reveal;
    const previous=kbr.coverage.value;
    const desired=this.cameraMotionActive?Math.min(target,previous):target;
    const eased=T.MathUtils.damp(previous,desired,19,delta);
    // A rapid zoom-out must not submit a whole close canopy at city scale.
    const blend=span>=130?0:Math.abs(eased-desired)<.004?desired:eased;
    kbr.coverage.value=blend;
    if(blend!==desired)this.needsRender=true;
    kbr.near.visible=blend>0;
    kbr.base.visible=blend<1&&!kbr.planting&&kbr.trees.length>0;
    kbr.closeTrees!.visible=trees;
    if(kbr.shade){
      kbr.shade.material.opacity=blend;
      kbr.shade.visible=blend>0&&this.solarShadows.strength.value>.002;
    }
    if(reveal>0&&reveal<1&&target>0)this.needsRender=true;
  }
  private *buildTransit() {
    const transit=this.transitData;
    const base:number[]=[],rail:number[]=[],piers:number[]=[],steel:number[]=[],frames:number[]=[];
    const lineColors=new Map<string,number[]>();
    const stops=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),transit.routes.filter(r=>r.kind==='metro').length*20);
    stops.count=0;
    const addMetroStops=(deck:number[][],grade:(x:number,z:number)=>number)=>{
      for(const end of [0,-1]){
        const [x,z]=deck.at(end)!,[a,b]=deck.at(end===0?1:-2)!;
        const angle=Math.atan2(a-x,b-z),sin=Math.sin(angle),cos=Math.cos(angle);
        const block=(u:number,v:number,w:number,d:number,y:number,h:number,color:string)=>{
          const px=x+cos*u+sin*v,pz=z-sin*u+cos*v;
          dummy.position.set(px,grade(px,pz)+METRO_TRAIN_HEIGHT+y+h/2,pz);
          dummy.rotation.set(0,angle,0);
          dummy.scale.set(w,h,d);
          dummy.updateMatrix();
          stops.setMatrixAt(stops.count,dummy.matrix);
          stops.setColorAt(stops.count++,new T.Color(color));
        };
        block(0,-.05,1.48,.1,-.24,.25,'#a5a9ab');
        block(0,-.05,1.5,.108,.01,.053,'#ddd7c3');
        for(const side of [-.23,.23]){
          for(const offset of [-.084,.084])block(side+offset,.09,.042,.21,-.05,.19,'#544e47');
          block(side,.167,.32,.066,.079,.103,'#b84d37');
          block(side,.202,.208,.012,.114,.037,'#ffedbb');
        }
      }
    };
    for(const route of transit.routes) {
      if(route.kind!=='metro')continue;
      const deck=metroDeck(route.id,route.p);
      const profile={maxSegment:2,elevationAt:(x:number,z:number)=>this.guidewayGrade(route.id,x,z)};
      if(!lineColors.has(route.color))lineColors.set(route.color,[]);
      strip(base,deck,1.48,METRO_TRAIN_HEIGHT-.07,profile);
      visitStrip(deck,1.48,METRO_TRAIN_HEIGHT-.07,profile,(a,b,c,d)=>{
        // Outer concrete faces beneath the deck.
        for(const [u,v] of [[a,c],[b,d]]){
          base.push(...u,...v,v[0],v[1]-.17,v[2],...u,v[0],v[1]-.17,v[2],u[0],u[1]-.17,u[2]);
        }
      });
      yield;
      strip(rail,deck,1.05,METRO_TRAIN_HEIGHT-.04,profile);
      strip(lineColors.get(route.color)!,deck,.075,METRO_TRAIN_HEIGHT-.018,profile);
      // Both tracks sit 0.23 map units off centre, with 1,435 mm gauge.
      const gauge=1.435/METRES_PER_MAP_UNIT;
      for(const side of [-1,1])for(const edge of [-1,1]){
        const path=offsetMetroLine(deck,side*.23+edge*gauge/2);
        strip(steel,path,.024,METRO_TRAIN_HEIGHT-.006,profile);
        yield;
      }
      addMetroStops(deck,profile.elevationAt);
      // Stop distances are measured from the passenger route, after the siding.
      let lead=0,travelled=0;
      for(let i=1;i<=deck.length-route.p.length;i++)lead+=Math.hypot(deck[i][0]-deck[i-1][0],deck[i][1]-deck[i-1][1]);
      for(let i=1;i<deck.length;i++) {
        if(i%160===0)yield;
        const a=deck[i-1],b=deck[i],distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(!distance)continue;
        for(let step=5-travelled%5;step<distance;step+=5) {
          const x=a[0]+(b[0]-a[0])*step/distance,z=a[1]+(b[1]-a[1])*step/distance;
          const ground=this.elevationAt(x,z);
          if(route.stops.some(stop=>Math.abs(stop.at+lead-travelled-step)<6.5))continue;
          const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
          const below=lowerGuideway(transit.routes,route.id,x,z);
          const top=this.guidewayGrade(route.id,x,z)+METRO_TRAIN_HEIGHT-.18;
          if(below){
            // A single shaft would pierce the lower tracks. Carry the
            // parallel platforms on twin uprights outside the train envelope.
            if(below.distance<.56&&Math.abs(Math.cos(angle-below.angle))>.92){
              const foot=this.guidewayGrade(below.line,below.x,below.z)+METRO_TRAIN_HEIGHT-.16;
              const beam=top-.06;
              for(const side of [-.68,.68]){
                frames.push(below.x+side*Math.cos(below.angle),(foot+beam)*.5,
                  below.z-side*Math.sin(below.angle),below.angle,.12,beam-foot,.30);
              }
              frames.push(below.x,beam,below.z,below.angle,1.53,.13,.33);
            }
            continue;
          }
          piers.push(x,ground,z,top-ground,angle);
        }
        travelled+=distance;
      }
      yield;
    }
    this.tracks.add(stops);
    // A single city-wide slab used to submit every viaduct from any
    // neighbourhood. Keep concrete, ballast and route paint in one batch
    // per section, with shared material and tight local bounds.
    const sections=new Map<number,{points:number[];colors:number[]}>();
    for(const [color,mesh] of [['#a5a9ab',base],['#666d70',rail],...lineColors] as [string,number[]][]){
      const [r,g,b]=new T.Color(color).toArray().map(v=>Math.round(v*255));
      for(let i=0;i<mesh.length;i+=9){
        const key=Math.floor(mesh[i]/400)*1024+Math.floor(mesh[i+2]/400);
        let section=sections.get(key);
        if(!section)sections.set(key,section={points:[],colors:[]});
        for(let j=i;j<i+9;j++)section.points.push(mesh[j]);
        section.colors.push(r,g,b,r,g,b,r,g,b);
        if(i%45000===44991)yield;
      }
    }
    const slab=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
    for(const {points,colors} of sections.values()){
      const geometry=buffer(points);
      geometry.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
      const mesh=new T.Mesh(geometry,slab);
      mesh.name='Metro guideway';
      this.tracks.add(mesh);
    }
    yield;
    // Keep the route ribbons continuous. Bucket completed triangles so a
    // street view only submits rails near it, even when a bend crosses a cell.
    const cells=new Map<number,number[]>();
    for(let i=0;i<steel.length;i+=9){
      const key=Math.floor(steel[i]/160)*1024+Math.floor(steel[i+2]/160);
      let cell=cells.get(key);
      if(!cell)cells.set(key,cell=[]);
      for(let j=i;j<i+9;j++)cell.push(steel[j]);
    }
    const rails=new T.Group();
    rails.name='transit-detail';
    const finish=new T.MeshStandardMaterial({color:'#c1c7c4',roughness:1,side:T.DoubleSide});
    for(const cell of cells.values())rails.add(new T.Mesh(buffer(cell),finish));
    this.tracks.add(rails);
    yield;

    const concrete=new T.MeshStandardMaterial({color:'#92999b'});
    const columns=new T.InstancedMesh(new T.BoxGeometry(.38,1,.39),concrete,piers.length/5);
    const heads=new T.InstancedMesh(new T.BoxGeometry(1.36,.157,.47),concrete,piers.length/5+frames.length/7);
    for(let i=0;i<piers.length;i+=5){
      const h=piers[i+3];
      dummy.position.fromArray(piers,i);
      dummy.position.y+=h*.5-.09;
      dummy.rotation.set(0,piers[i+4],0);
      dummy.scale.set(1,h-.1,1);
      dummy.updateMatrix();
      columns.setMatrixAt(i/5,dummy.matrix);
      dummy.position.y=piers[i+1]+h-.08;
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      heads.setMatrixAt(i/5,dummy.matrix);
    }
    for(let i=0;i<frames.length;i+=7){
      dummy.position.fromArray(frames,i);
      dummy.rotation.set(0,frames[i+3],0);
      dummy.scale.set(frames[i+4]/1.36,frames[i+5]/.157,frames[i+6]/.47);
      dummy.updateMatrix();
      heads.setMatrixAt(piers.length/5+i/7,dummy.matrix);
    }
    // Piers are already in route order. Share geometry and material but
    // bound each short run independently for Three's frustum test.
    for(const source of [columns,heads]){
      for(let first=0;first<source.count;first+=32){
        const count=Math.min(32,source.count-first);
        const run=new T.InstancedMesh(source.geometry,concrete,count);
        run.instanceMatrix.array.set(source.instanceMatrix.array.subarray(first*16,(first+count)*16));
        run.computeBoundingSphere();
        rails.add(run);
      }
    }
    this.tracks.traverse(fixLocalMatrix);
    this.transitCutaway.attach(this.tracks);
    this.prelinkArtwork(this.tracks);
  }
  private buildTransitHighlights(kind:TransitKind) {
    const highlight=this.transitHighlights[kind];
    if(highlight.ready)return;
    if(kind==='rail'){
      const depotSidings=[...moulaRailSurvey.diesel.stock,...moulaRailSurvey.emu.stock]
        .flatMap(([p,,,siding])=>siding?[{p:p as MapPoint[]}]:[]);
      const regionalTracks=nagalapalleTrackLayout.map(path=>({p:path.map(([x,z])=>nagalapallePoint(x,z))}));
      const workshopSidings=lallagudaWorkshopHighlights.map(p=>({p}));
      const tracks=[...this.data.rail,...depotSidings,...regionalTracks,...workshopSidings];
      const point=new T.Vector2();
      for(const {p} of tracks)for(const [x,z] of p)highlight.bounds.expandByPoint(point.set(x,z));
      const batches=batchRailways(tracks,[],this.terrain.elevationRange);
      const prepare=(group:T.Group,width:number,near:boolean)=>{
        const bands=railwayHighlightBands(width,near);
        return new RegionalSurfacePreparation(batches.slice(),group,
          (paths,part)=>buildRailwaySurfaces(paths,part,this.terrain,bands,this.railDisplay),()=>{this.needsRender=true;},this.surfacePreparationBudget);
      };
      this.railHighlightPreparation={near:prepare(highlight.near,.85,true),far:prepare(highlight.far,5.6,false)};
      highlight.ready=true;
      return;
    }
    for(const [group,width] of [[highlight.near,1.5],[highlight.far,9]] as const){
      for(const route of this.transitData.routes){
        if(route.kind!==kind)continue;
        const profile={maxSegment:3,elevationAt:(x:number,z:number)=>this.guidewayGrade(route.id,x,z)};
        const border:number[]=[],line:number[]=[];
        strip(border,route.p,width*1.54,METRO_TRAIN_HEIGHT+.07,profile);
        strip(line,route.p,width,METRO_TRAIN_HEIGHT+.145,profile);
        group.add(flatMesh(border,'#f9fcf6',false),flatMesh(line,route.color,false));
      }
    }
    highlight.ready=true;
  }
  private placeButton(p:Place,title:string,station:Label['station'],root:ParentNode) {
    const element=document.createElement('button');element.className='map-pin';element.dataset.place=p.id;
    element.type='button';element.setAttribute('aria-label',`Explore ${p.name}`);
    element.addEventListener('click',()=>this.onPlaceSelect(p));
    const dot=document.createElement('span');dot.className=station?'station-symbol rail':'pin-dot';
    if(station){
      element.classList.add('station-pin');
      element.dataset.layer='stations';
      dot.textContent='R';
      dot.setAttribute('aria-hidden','true');
      element.setAttribute('aria-label',p.name);
      element.dataset.tip=p.name;
    }
    const text=document.createElement('span');text.textContent=title;
    element.style.visibility='hidden';
    element.append(dot,text);root.append(element);
    return element;
  }
  private registerPlaceModel(p:Place,model:T.Object3D){
    this.addTarget(model,p,()=>this.getSpan()<400&&model.visible);
    return new T.Vector3(model.position.x,new T.Box3().setFromObject(model).max.y,model.position.z);
  }
  private addPlaceLabel(p:Place,terrain=this.terrain,models?:Map<string,T.Object3D>,root:ParentNode=this.labelRoot) {
      const site=citySiteById.get(p.id);
      if(site?.labelSpan===0)return; // Searchable detail without a floating pin.
      const campus=site?.campusLabel??hitecCampusLabels.get(p.id);
      const title=campus?.text??site?.labelText??p.name;
      const station=p.id==='nagalapalle-railway-station'?'rail':undefined;
      const [x,z]=site?.pin??project(p.lon,p.lat);
      const model=models?models.get(p.id):this.root.getObjectByName(p.id);
      const grade=terrain.sampleSurface(x,z);
      const pin=model
        ? this.registerPlaceModel(p,model)
        : new T.Vector3(x,grade+(site?.lift??p.lift??this.officeById.get(p.id)?.height??1.5),z);
      const zoo=p.category==='Nehru Zoo';
      const office=this.officeById.get(p.id);
      const overview=overviewLandmarks.get(p.id);
      const max=p.labelSpan??overview??(zoo?(p.span>=35?195:p.span>=22?120:p.span>=16?76:45):p.id==='ramoji-film-city'?17000:
        p.id==='airport'?4000:site?siteLabelSpan(site):office?officeDetailSpans(office)[1]*1.32:
        p.span>=130||p.model?1500:510);
      const regionRank=zoo?(p.span>=35?4:p.span>=22?3:2):site?siteImportance(site):
        p.id==='ramoji-film-city'?4:p.id==='iit-hyderabad'?5:p.model||p.id==='airport'?5:p.span>=130?4:3;
      const requiredSite=site?this.detailById.get(site.labelHostId??site.artworkSiteId??site.id):undefined;
      // Most local landmarks never enter a given view. Mount their buttons
      // only after projection and collision checks have accepted the pin.
      const city=this;
      let button=site?undefined:this.placeButton(p,title,station,root);
      this.addLabel({
        get element(){return button??=city.placeButton(p,title,station,city.labelRoot);},
        castRise:site&&memorialTops[p.id]?memorialTops[p.id]-site.lift:undefined,
        position:pin,grade,gap:model?(p.id==='buddha'?.42:1.1):1,priority:true,id:p.id,max,offsetLabel:site?.offsetLabel,roof:site?.labelRoof,w:title.length*6+(station?29:23),station,
        // The district anchor sits on Keyes High School. Hand over to campus pins up close.
        min:p.id==='central-secunderabad'?67:undefined,
        regionRank:campus?.kind==='campus'?4.5:regionRank,overview,requiredSite,campus,strictMax:p.labelSpan!==undefined,
      });
      if(model)this.measureLabel(this.labels.at(-1)!,model,p.span);
  }
  private buildLabels(transit:TransitData) {
    const labels=document.createDocumentFragment();
    const models=new Map<string,T.Object3D>();
    this.root.traverse(object=>{
      if(object.name&&!models.has(object.name))models.set(object.name,object);
    });
    for(const place of places)this.addPlaceLabel(place,this.terrain,models,labels);
    for(const station of transit.stations) {
      if(station.offMap)continue;
      const p=stationPlace(station,transit.routes);
      const detailed=railStationById.get(station.id);
      const pin=detailed?.pin??p.name;
      this.stationPlaces.set(station.id,p);
      const element=document.createElement('button');element.className='map-pin station-pin';element.type='button';element.dataset.layer='stations';
      element.setAttribute('aria-label',detailed?p.name:`${p.name}, ${p.category}`);
      element.dataset.tip=p.name;
      const symbol=document.createElement('span');symbol.className=station.kind==='metro'?'station-symbol metro':'station-symbol rail';
      symbol.textContent=station.kind==='metro'?'M':'R';
      symbol.setAttribute('aria-hidden','true');
      if(station.kind==='metro')symbol.style.background=transit.routes.find(r=>r.id===station.lines[0])?.color||'#436b82';
      const title=document.createElement('span');title.textContent=pin;
      element.append(symbol,title);
      element.addEventListener('click',()=>this.onPlaceSelect(p));
      element.style.visibility='hidden';
      labels.append(element);
      const [px,pz]=detailed?railStationPoint(detailed,detailed.focus):station.kind==='rail'?station.platforms?.[0]?.p??station.p:station.p;
      const metroLift=Math.max(0,...station.lines.map(line=>metroTrackLift(line,px,pz)));
      this.addLabel({element,position:new T.Vector3(px,this.elevationAt(px,pz)+(station.kind==='metro'?2.8+metroLift:detailed?3.1:1.3),pz),
        priority:true,gap:1,id:station.id,station:station.kind,
        hub:station.id==='rail-secunderabad-junction'?3:station.kind==='metro'&&station.lines.length>1?2:stationHubs.has(station.id)?1:0,
        max:480,w:pin.length*7+34,regionRank:detailed?4:2});
    }
    const known=new Set(neighbourhoods.map(n=>n.name.toLowerCase()));
    const regional=this.data.places.filter(p=>!known.has(p.n.toLowerCase())&&p.k!=='city');
    for(const place of regional)known.add(place.n.toLowerCase());
    this.citySummary=landmarkTotal+' landmarks · '+known.size.toLocaleString('en-IN')+' localities';
    const tag=(name:string,x:number,z:number,min:number,max:number,rank=0)=>{
      const e=document.createElement('span');e.className='neighbourhood-label';e.textContent=name;
      e.style.visibility='hidden';labels.append(e);
      const major=majorDistricts.has(name.toLowerCase());
      this.addLabel({element:e,position:new T.Vector3(x,this.elevationAt(x,z)+2,z),priority:false,min,max:major?13000:max,w:name.length*8,regionRank:major?5:rank});
    };
    for(const n of neighbourhoods) {
      const [x,z]=project(n.lon,n.lat);tag(n.name,x,z,170,4300,3);
    }
    for(const entry of regional){
      const large=entry.k==='town'||entry.k==='suburb';
      tag(entry.n,entry.p[0],entry.p[1],large?460:200,large?8500:1700,large?2:1);
    }
    this.labelRoot.append(labels);
  }
  refreshMapControls(){
    this.labelControls=undefined;
    this.labelsDirty=true;
    this.needsRender=true;
    this.drawMinimap();
  }
  private drawMinimap() {
    if(this.minimapFrame!==undefined||this.crossingDistricts)return;
    this.minimapFrame=requestAnimationFrame(time=>{
      this.minimapFrame=undefined;
      if(this.crossingDistricts)return;
      if(this.cameraMotionActive&&time-this.lastMiniPaint<48){
        this.drawMinimap();
        return;
      }
      this.lastMiniPaint=time;
      const {x,z}=this.controls.target,span=this.getSpan();
      const regional=span>=1900||expansionAt(x,z)?.extendsTerrain||x<this.terrain.bounds[0];
      const scope=regional?'regional':'city',bounds=regional?this.regionalBounds:this.data.meta.bounds;
      this.overviewMap.draw(scope,bounds,x,z,this.controls.getAzimuthalAngle(),span,()=>[
        {roads:this.overheadRoads,parks:this.data.parks,water:[...this.data.water,westLandscapeSurvey.ruknLake]},
        ...[...this.expansionScenes.values()].filter(scene=>regional||!scene.area.extendsTerrain).map(scene=>scene.miniFeatures),
      ]);
    });
  }
  private labelControls?:DOMRect[];
  private labelWindow?:{order:Label[];near:Label[];x:number;y:number;z:number;radius:number};

  // Keep the sorted order and the exact per-frame projection. At street
  // zoom, reuse the nearby candidates through small pans, turns and zooms.
  private localLabels(order:Label[],span:number,width:number,height:number){
    if(span>280)return order;
    const {x,y,z}=this.controls.target;
    const slope=Math.tan(MAX_MAP_POLAR);
    // Enclose the rotated viewport, including the offset for an open detail card.
    const radius=span/height*Math.hypot(width*.5+Math.abs(this.detailSideOffset),
      (height*.5+Math.abs(this.detailOffset))/Math.cos(MAX_MAP_POLAR));
    const cache=this.labelWindow;
    if(cache?.order===order&&Math.hypot(x-cache.x,z-cache.z)+Math.abs(y-cache.y)*slope+radius<=cache.radius)return cache.near;
    const padded=radius+Math.max(42,span*.48);
    const near=order.filter(l=>{
      // Retain moving anchors and landmarks with a second, projected roof anchor.
      // Model attachment invalidates this window. Until then a required site
      // with a fixed pin can use the same radius test as an ordinary label.
      if(l.exhibit||l.roof||l.profile||l.castRise||l.requiredSite?.model?.userData.labelRoof)return true;
      const reach=padded+slope*Math.abs(l.position.y-y);
      return Math.abs(l.position.x-x)<=reach&&Math.abs(l.position.z-z)<=reach;
    });
    this.labelWindow={order,near,x,y,z,radius:padded};
    return near;
  }
  private cardBounds?:DOMRect;
  private visibleLabels=new Set<Label>();
  private nextVisibleLabels=new Set<Label>();
  private updateLabels() {
    const {x:width,y:height}=this.viewportSize;
    const previous=this.visibleLabels,visible=this.nextVisibleLabels;
    if(this.crossingDistricts){
      // Intermediate neighbourhoods are on screen for only a few frames.
      // Avoid laying out their labels or forcing a dock measurement on click.
      for(const label of previous){
        label.element.style.visibility='hidden';
        label.element.classList.remove('selected');
      }
      previous.clear();
      this.trainLabelObstacles.length=0;
      return;
    }
    const span=this.getSpan(),tier=zoomTier(span);
    const focusKind=this.transportFocus==='metro'||this.transportFocus==='rail'?this.transportFocus:undefined;
    const localLandmarks=this.transportFocus==='city'||span<180;
    if(!this.labelControls){
      this.labelControls=Array.from(document.querySelectorAll('.tool-row,#camera-controls,#overview-map,.scale,#featured,.shuffle-button,.bottom-dock,.map-detail[open]'),
        control=>control.getBoundingClientRect());
    }
    const boxes:RailPinBounds[]=[];
    // Keep these separate from label counts and bottom-anchored pill tests.
    const bodies:RailPinBounds[]=[];
    this.trainLabelObstacles.length=0;
    for(const rect of this.labelControls){
      if(!rect.width||!rect.height)continue;
      this.trainLabelObstacles.push({x:rect.left+rect.width/2,y:rect.bottom,w:rect.width,h:rect.height});
    }
    if(this.cardBounds){
      const r=this.cardBounds;
      this.trainLabelObstacles.push({x:r.left+r.width/2,y:r.bottom,w:r.width,h:r.height});
    }
    // The three zoom tiers have independent rankings. Keep them across
    // repeated wheel reversals until the collection or pin priority changes.
    if(this.sortedLabelCount!==this.labels.length||this.labelFocus!==this.transportFocus){
      this.labelFocus=this.transportFocus;
      this.sortedLabelCount=this.labels.length;
      this.labelOrders.length=0;
    }
    // Most street labels cannot reach the district or regional tiers.
    // Retain pins whose range can be extended by selection or transit mode.
    const floor=tier===2?1200:tier===1?300:0;
    const order=this.labelOrders[tier]??=this.labels.filter(l=>l.max===undefined||l.max>floor||
      l.id==='airport'||(focusKind&&l.station===focusKind))
      .sort((a,b)=>(focusKind?Number(b.station===focusKind)-Number(a.station===focusKind):0)
        ||(focusKind?(b.hub??0)-(a.hub??0):0)
        ||(this.transportFocus==='bus'?Number(b.id==='airport')-Number(a.id==='airport'):0)
        ||(tier>0?(b.overview??0)-(a.overview??0):0)
        ||(tier===0?Number(b.overview!==undefined)-Number(a.overview!==undefined):0)
        ||labelOrder(b,tier)-labelOrder(a,tier)||(b.max??0)-(a.max??0));
    const sorted=this.localLabels(order,span,width,height);
    // District names are orientation hints. Keep room for the services
    // themselves on a narrow, fully fitted network.
    const districtLimit=width<620&&this.transportFocus!=='city'&&span>=480?2:width<620?6:span>1250?13:8;
    const labelLimit=this.cardBounds?(width<620?7:16):width<620?15:31;
    let districtCount=0;
    // Orthographic clip coordinates have w=1. Reject offscreen pins
    // before computing their fades, inspecting models or laying out text.
    // A tracked aircraft can have moved the camera since frustum culling.
    const m=this.viewProjection.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse).elements;
    // The selected pin still has first choice of screen space, even outside
    // its usual zoom tier. A new destination needn't sort thousands of pins.
    const service=this.motion.followedTrain??this.buses?.followedBus;
    if(service?.count&&span<90){
      const body=serviceBounds(service,m,width,height,this.trackedTrain!==undefined&&this.selected!=='metro-train'?1:3);
      bodies.push(body);
      this.trainLabelObstacles.push(body);
    }
    const pinned=this.labelsById.get(this.selected);
    for(let i=pinned?-1:0;i<sorted.length;i++) {
      const l=i<0?pinned!:sorted[i];
      if(i>=0&&l===pinned)continue;
      const station=l.station,networkPin=!!focusKind&&station===focusKind;
      const metroPin=networkPin&&focusKind==='metro',railPin=networkPin&&focusKind==='rail';
      // In transit mode all remaining station pins precede the other pins.
      if(boxes.length>=labelLimit&&!networkPin)break;
      if(!l.priority&&districtCount>=districtLimit)continue;
      if(l.max!==undefined&&span>=l.max&&l.id!==this.selected&&l.id!=='airport'&&!networkPin)continue;
      const point=l.position;
      const px=m[0]*point.x+m[4]*point.y+m[8]*point.z+m[12];
      if(px< -1||px>1)continue;
      // Project the highest roof corner, keeping the normal pixel gap above it.
      // The near edge changes as the map turns, even for a horizontal roof.
      const shell=l.requiredSite&&l.requiredSite.site.id===l.id?l.requiredSite.model?.userData.labelRoof:undefined;
      const roof=l.roof?roofLabelRise(point,l.roof,point.y,m):shell?roofLabelRise(point,shell.ring,shell.top,m):0;
      const rise=Math.max(roof,(l.castRise??0)*m[5],l.profile?labelRise(l.profile,point.y,m):0);
      const py=m[1]*point.x+m[5]*point.y+m[9]*point.z+m[13]+rise+
        (l.gap?landmarkLabelGap(m[5],height,l.gap):0);
      const selected=l.id===this.selected;
      const protect=span<180&&l.grade!==undefined&&(l.profile||l.roof||shell||l.castRise);
      // Reserve the selected subject even when its own pill is above the viewport.
      if(protect&&selected){
        const body=labelBody(point,l.grade!,l.profile,l.roof??shell?.ring,rise,m,width,height);
        bodies.push(body);
        this.trainLabelObstacles.push(body);
      }
      if(py>1||(py< -1&&!l.exhibit))continue;
      if(l.campus&&!selected){
        const close=span<l.campus.switchSpan;
        if(close!==(l.campus.kind==='building'))continue;
      }
      const featured=l.overview!==undefined&&span>=680&&this.transportFocus==='city';
      const regionalPin=l.id==='ramoji-film-city'||l.id==='iit-hyderabad';
      const regional=regionalPin&&span>=680&&this.transportFocus==='city';
      const offsetPin=featured||regional;
      const max=l.id==='airport'&&this.transportFocus==='city'?1500:l.max;
      // The fitted Pushpak network extends beyond the normal airport label range.
      const busAirport=this.transportFocus==='bus'&&l.id==='airport';
      const keepVisible=busAirport||(selected&&(!l.requiredSite?.site.labelRequiresModel||featured))||(focusKind&&station===focusKind);
      const opacity=(l.min===undefined?1:T.MathUtils.smoothstep(span,l.min,l.min*1.20))*
        (keepVisible||max===undefined?1:1-T.MathUtils.smoothstep(span,max*.72,max));
      // Preserve network overviews, but let users orient themselves at street scale.
      const airport=l.id==='airport'||l.id==='begumpet-airport'||l.id==='hakimpet-airfield';
      const interchange=airport||this.transportFocus==='bus'&&
        (l.id==='mahatma-gandhi-bus-station'||l.id==='jubilee-bus-station');
      let show=opacity>.006&&(!l.priority||localLandmarks||selected||interchange||
        Boolean(focusKind&&station===focusKind));
      // Keep overview destinations discoverable. At street scale do not
      // invite taps on empty plots while the corresponding model streams in.
      if(l.requiredSite&&!l.requiredSite.model?.visible){
        if((l.requiredSite.site.labelRequiresModel||l.id&&citySiteById.get(l.id)?.labelHostId)&&l.overview===undefined)show=false;
        else if(!selected&&!station&&!interchange&&span<l.requiredSite.near)show=false;
      }
      if(l.exhibit&&(!l.exhibit.visible||!l.exhibit.parent?.visible))continue;
      if(l.strictMax&&!networkPin&&max!==undefined&&span>=max&&!(l.campus&&selected))show=false;
      if(station?!this.layerState.stations:!this.layerState.labels)show=false;
      if(!show)continue;
      const x=(px*.5+.5)*width;
      // A tall nose-on view projects the wings and tail above the fuselage.
      const liftPx=l.exhibit?4.4*Math.cos(this.controls.getPolarAngle())*height/span:0;
      const y=(-py*.5+.5)*height-liftPx;
      const pz=m[2]*point.x+m[6]*point.y+m[10]*point.z+m[14];
      if(pz<=-1||pz>=1)continue;
      if(networkPin?(x<0||x>width||y<0||y>height):(x<=24||x>=width-25||y<=75||y>=height-90))continue;
      const hub=networkPin&&!!l.hub;
      const wide=networkPin&&span>=480&&!selected;
      let compact=Boolean(station&&span>(railPin?490:245)&&!selected&&!hub);
      let w=compact?(networkPin?24:21):offsetPin?l.w*.91:l.w;
      const h=l.priority?(offsetPin?20:24):17;
      // On short phones, align the compact pins to shared rows so the
      // gaps between staggered pins cannot consume a whole row of targets.
      const tight=metroPin&&compact&&this.mobileViewport&&height<=360;
      const gap=metroPin?2:7,card=this.cardBounds;
      // Labels are bottom-anchored. Reserve the whole pill below the top controls.
      const minBottom=networkPin?70:70+h;
      const fits=(u:number,v:number)=>u>w/2+5&&u<width-w/2-5&&v>=minBottom&&
        (!card||u+w/2<=card.left||u-w/2>=card.right||v<=card.top||v-h>=card.bottom)&&
        (!networkPin||v>=(tight?78:82)&&v<=height-70)&&
        !this.labelControls!.some(r=>
          u+w/2+gap>r.left&&u-w/2-gap<r.right&&v+gap>r.top&&r.width>0&&r.height>0&&v-h-gap<r.bottom)&&
        (selected||!bodies.some(b=>coversBody(u,v,w,h,b)))&&
        !boxes.some(b=>Math.abs(u-b.x)<(w+b.w)/2+gap&&v>b.y-b.h-gap&&v-h<b.y+gap);
      const baseX=tight?18+27*Math.round((x-18)/27):x;
      const baseY=tight?78+27*Math.round((y-78)/27):y;
      let u=baseX,v=baseY;
      // Keep the selected pin clear of rooftop lettering, including on
      // narrow screens where the pin can be wider than the entire tower.
      const lift=selected&&l.id?facadeViews[l.id]?.labelLift:undefined;
      if(lift&&fits(u,v-lift))v-=lift;
      // Leave breathing room between ordinary stops. Keep hub names when
      // a short leader can clear another station or a map control.
      if(wide&&!hub&&boxes.some(b=>Math.abs(b.x-x)<b.w/2+26&&Math.abs(b.y-y)<38))continue;
      if(hub){
        u=Math.max(w/2+6,Math.min(width-w/2-6,u));
        if(Math.abs(u-x)>48)u=x;
      }
      if(hub&&!fits(u,v)){
        for(const dy of [-28,28,-46,46])if(fits(u,v+dy)){v+=dy;break;}
      }
      if(networkPin&&!selected&&!compact&&!fits(u,v)){
        compact=true;
        u=baseX;w=24;
      }
      if(!fits(u,v)){
        show=false;
        const offsets=metroPin?metroLabelOffsets:railPin?stationLabelOffsets:offsetPin?overviewLabelOffsets:
          !l.offsetLabel?[]:l.roof||shell||l.profile?roofLabelOffsets:storefrontLabelOffsets;
        for(const [dx,dy] of offsets){
          if(networkPin&&Math.hypot(dx,dy)>(wide&&!hub?14:52))continue;
          // Collision retries must also respect the silhouette, including
          // overview pins which can otherwise jump below their anchor.
          if((!networkPin||span<180)&&dy>0)continue;
          if((!metroPin&&baseY+dy>height-90)||!fits(baseX+dx,baseY+dy))continue;
          u=baseX+dx;v=baseY+dy;show=true;break;
        }
      }
      if(!show)continue;
      const {element}=l;
      if(!previous.has(l))element.style.visibility='visible';
      visible.add(l);
      if(station){
        element.classList.toggle('station-compact',compact);
        element.classList.toggle('network-focus-pin',networkPin);
        element.classList.toggle('offset-station-pin',networkPin&&(u!==x||v!==y));
      }
      if(l.overview!==undefined)element.classList.toggle('overview-landmark',featured);
      if(regionalPin)element.classList.toggle('regional-landmark',regional);
      const alpha=opacity.toFixed(2);
      if(l.lastOpacity!==alpha){element.style.opacity=alpha;l.lastOpacity=alpha;}
      if(l.lastX!==u||l.lastY!==v){
        element.style.transform=`translate(${u}px, ${v}px) translate(-50%, -100%)`;
        l.lastX=u;l.lastY=v;
      }
      // A kiosk sharing its parent model can sit within one label width.
      // Displace the pill only, keeping its leader on the model.
      const shifted=u!==x||v!==y;
      if(l.offsetLabel)element.classList.toggle('offset-place-pin',shifted);
      if(offsetPin||(networkPin||l.offsetLabel)&&shifted){
        const below=v>y,anchorY=v-(below?h:0);
        const length=Math.hypot(u-x,y-anchorY);
        element.style.setProperty('--pin-origin',below?'0':'100%');
        element.style.setProperty('--pin-tail',`${length||5}px`);
        element.style.setProperty('--pin-heading',`${length?Math.atan2(u-x,y-anchorY):0}rad`);
      }
      const box={x:u,y:v,w,h};
      boxes.push(box);
      // A followed train can be inside a station. Its number may occupy
      // the station roof, but must still avoid the station's name.
      if(protect&&!selected&&!(station&&this.trackedTrain!==undefined)){
        const body=labelBody(point,l.grade!,l.profile,l.roof??shell?.ring,rise,m,width,height);
        bodies.push(body);
        this.trainLabelObstacles.push(body);
      }
      this.trainLabelObstacles.push(box);
      if(!l.priority)districtCount++;
      if(l.id)element.classList.toggle('selected',selected);
    }
    // Labels begin hidden. Only labels visible in the previous frame can need hiding.
    for(const label of previous)if(!visible.has(label)){
      label.element.style.visibility='hidden';
      label.element.classList.remove('selected');
    }
    previous.clear();
    this.visibleLabels=visible;
    this.nextVisibleLabels=previous;
    this.drawMinimap();
    const metres=this.getSpan()/height*420;
    const scale=document.querySelector<HTMLElement>('#scale-label');
    const scaleText=metres>1000?`${(metres/1000).toFixed(1)} km`:`${Math.max(10,Math.round(metres/10)*10)} m`;
    if(scale&&scale.textContent!==scaleText)scale.textContent=scaleText;
  }
  // Tile batches are in world coordinates. Test their flat extents before
  // Three traverses them, especially at street zoom near a tile corner.
  private updateBuildingBatches(group:T.Object3D,overview=false){
    for(const item of group.children){
      if(item instanceof SolarShadowMesh){
        item.visible=this.solarShadowsVisible&&this.viewFrustum.intersectsBox(item.projectedBounds);
      }else if(item instanceof T.Mesh&&item.geometry.hasAttribute('facade')){
        const bounds=item.geometry.boundingBox;
        item.visible=!overview&&(!bounds||this.viewFrustum.intersectsBox(bounds));
      }
    }
  }

  private updateDetail(span:number,delta:number,time:number) {
    this.prepareCloseGeometry(span);
    this.tracks.visible=!this.deckSections&&span<(this.transportFocus==='metro'?105:1850);
    this.groundRail.visible=span<2400;
    this.railDetail.visible=span<178;
    // Metro bounds come from the route centre lines. The deck overlay can
    // wait until it will actually be drawn, after the tab click has painted.
    if(this.transportFocus==='metro'&&span>=105&&!this.crossingDistricts)this.buildTransitHighlights('metro');
    for(const kind of ['metro','rail'] as const){
      const {near,far}=this.transitHighlights[kind],active=this.transportFocus===kind;
      near.visible=active&&(kind==='rail'||span>=105)&&span<=750;
      far.visible=active&&span>750;
    }
    this.landmarks.visible=!this.monumentSections&&span<1250;
    this.updateBuddhaFigure(span);
    if(this.landmarks.visible)for(const model of this.landmarks.children){
      const bounds=model.userData.mapBounds;
      model.visible=!bounds||this.viewFrustum.intersectsBox(bounds);
      if(model.visible)model.userData.setDistrictView?.(span);
    }
    this.flag.group.visible=span<1050;
    const height=this.viewportSize.y||720;
    const detailSpan=span/T.MathUtils.clamp(height/720,.82,1.28);
    this.facadeDetail.value=1-T.MathUtils.smoothstep(detailSpan,85,184);
    this.metroBlockCoverage.value=1-T.MathUtils.smoothstep(span,46,110);
    const opposite=this.oppositeTower(span);
    this.updateCitySites(span,delta,opposite);
    this.marketOverview?.update(span);
    // The preview is independent of district tile eviction and artwork fetches.
    if(!this.wonderlaPreview&&this.viewFrustum.intersectsBox(this.wonderlaBounds)){
      const mesh=wonderlaOverview(this.terrain);
      applySiteCoverage(mesh.material,this.wonderlaCoverage,false);
      this.wonderlaPreview=mesh;
      this.root.add(mesh);
    }
    if(this.wonderlaPreview)this.wonderlaPreview.visible=this.wonderlaCoverage.value<1;
    this.updateRailStationModels(span);
    this.updateStationModels(span,delta);
    const showLights=this.mode==='night'&&span<650,trees=span<750&&this.layerState.trees;
    const mass=1-T.MathUtils.smoothstep(span,730,1010),close=1-T.MathUtils.smoothstep(span,295,610);
    const streets=1-T.MathUtils.smoothstep(span,435,970),paths=1-T.MathUtils.smoothstep(span,175,435);
    const markings=1-T.MathUtils.smoothstep(span,105,310);
    const overview=this.usesDistrictOverview(span);
    // At district scale, keep the surveyed roof silhouettes and taller walls.
    // The detailed meshes still take over before façades become legible.
    const zooming=this.gestureZoom!==undefined||this.zoomSettling;
    this.overviewBuildings=districtOverview(zooming?span*1.32:span,height,this.mobileViewport,this.overviewBuildings);
    const nearby=span<84&&this.tiles.root.visible;
    for(const tile of this.tiles.root.children){
      if(!tile.visible)continue;
      const style=tile.userData.style as TileStyle;
      const loaded=T.MathUtils.smoothstep(time-style.start,0,240);
      if(loaded<1)this.needsRender=true;
      style.roads.streets.value=streets*loaded;
      style.roads.paths.value=paths*loaded;
      style.roads.markings.value=markings*loaded;
      style.streets.visible=!(overview&&style.streetOverview);
      if(style.streetOverview)style.streetOverview.visible=overview&&style.roads.streets.value>0;
      if(style.streets.visible)for(const mesh of style.streets.children){
        // Local road meshes use world coordinates. Their bounding spheres
        // can extend far past the last kerb at street scale.
        const bounds=mesh instanceof T.Mesh?mesh.geometry.boundingBox:null;
        mesh.visible=mesh.userData.coverage.value>0&&(mesh.name!=='Road shoulder'||detailSpan<(zooming?84:175))
          &&(!bounds||this.viewFrustum.intersectsBox(bounds));
      }
      style.buildings.value=mass*loaded;
      style.mass.visible=style.buildings.value>0;
      const showOverview=!!style.buildingOverview&&this.overviewBuildings&&this.mode==='day';
      if(style.buildingOverview)style.buildingOverview.visible=showOverview;
      if(style.mass.visible)this.updateBuildingBatches(style.mass,showOverview);
      if(nearby)this.terraces.consider(style.mass,this.viewFrustum,this.controls.target,time);
      style.trees.visible=trees;
      if(trees)style.trees.userData.setTreeDetail?.(span,loaded);
      style.lights.visible=showLights;
      if(style.kbr)this.updateKbr(tile,style.kbr,span,time,delta,trees);
      const footprints=style.siteFootprintOverview;
      // All fallback footprints use the same fade once their detailed models
      // are out of view. Keep the individual geometry during close-up crossfades.
      const merged=this.overviewBuildings&&!!footprints&&footprints.footprints.every(item=>item.userData.coverage.value===0);
      if(footprints)footprints.group.visible=merged&&style.buildings.value>0;
      for(const item of tile.children){
        if(item.name==='site-footprint')item.visible=!merged&&style.buildings.value>0&&item.userData.coverage.value<1;
        if(item.name==='metro-streetscape')item.visible=this.metroBlockCoverage.value>0;
        if(item.name==='close-buildings'){
          const opacity=T.MathUtils.smoothstep(time-item.userData.start,0,240);
          item.userData.coverage.value=close*opacity;
          item.visible=item.userData.coverage.value>0;
          if(item.visible)this.updateBuildingBatches(item);
          if(item.visible&&opacity<1)this.needsRender=true;
          if(nearby&&item.visible)this.terraces.consider(item as T.Group,this.viewFrustum,this.controls.target,time);
        }
      }
    }
    if(this.terraces.update(time,span,this.cameraMotionActive))this.needsRender=true;
    this.updateAirport(span);
    const target=this.controls.target;
    const showStock=this.layerState.stations&&span<230&&
      Math.hypot(target.x-397,target.z+298)<span+28;
    if(showStock&&!this.rollingStock&&!this.rollingStockRequest&&!this.mobileInputActive&&time>=this.rollingStockRetryAt){
      this.rollingStockRequest=import('./secunderabad-rolling-stock')
        .then(module=>module.secunderabadRollingStock(this.elevationAt,this.siteBuildAbort.signal)).then(async group=>{
          if(!group||this.disposed)return;
          group.visible=false;
          this.root.add(group);
          await this.preparePrograms(group);
          if(this.disposed)return;
          this.rollingStock=group;
          this.needsRender=true;
        }).catch(error=>{
          this.rollingStockRetryAt=performance.now()+15_000;
          console.warn('Could not load rolling stock',error);
        }).finally(()=>{this.rollingStockRequest=undefined;});
    }
    if(this.rollingStock)this.rollingStock.visible=showStock;
    this.updateOfficeModels(span,delta,opposite);
    if(this.rgiaScenery?.visible&&performance.now()-this.airportLoadedAt<340)this.needsRender=true;
    const previewBudget=this.crossingDistricts?0:this.cameraMotionActive ? .65 : 2.4;
    if(this.landmarkPreviews.update(this.viewFrustum,trees,span,previewBudget,target))this.needsRender=true;
    this.updateLandmarkLighting(span);
    for(const child of this.tracks.children){
      if(child.name==='transit-detail')child.visible=span<(zooming?235:420);
      if(child.name==='Metro guideway'&&child instanceof T.Mesh&&child.geometry.boundingBox)
        child.visible=this.viewFrustum.intersectsBox(child.geometry.boundingBox);
    }
  }
  private updateLandmarkLighting(span:number) {
    const {x,z}=this.controls.target;
    const field=this.siteNightField;
    if(!field.begin(x,z,this.mode==='night'&&span<510))return;
    const local=1-T.MathUtils.smoothstep(span,265,420);
    if(local>0){
      // One source per lamp throughout the dissolve. Both surfaces sample the
      // same light field, so fading or adding the two sets would change brightness.
      const {lamps}=this.landmarkPreviews;
      for(const [coverage,{id,model,anchors}] of lamps){
        if(!coverage.value&&model.visible&&venuePhase(id,this.venueMinutes)!=='closed')field.include(anchors,local);
      }
      for(const {model,coverage} of this.loadedSites){
        if(model?.visible&&!model.userData.venueClosed)
          field.include(model.userData.nightLights as SiteLightAnchor[],lamps.has(coverage)?local:coverage.value*local);
      }
      for(const scene of this.expansionScenes.values())
        for(const {anchors,opacity} of scene.visibleLightGroups())field.include(anchors,opacity*local);
      for(const model of this.landmarks.children)field.include(model.userData.nightLights as SiteLightAnchor[],local);
      if(this.bridge.group.visible)field.include(this.bridge.lights,local);
      if(this.metroModels.visible){
        for(const {model,coverage} of this.metroDetails.values())
          if(model?.visible)field.include(model.userData.nightLights as SiteLightAnchor[],coverage.value*local);
      }
      if(this.stationModels?.visible){
        for(const model of this.stationModels.children){
          if(model.visible&&Math.hypot(model.position.x-x,model.position.z-z)<span+35)
            field.include(model.userData.nightLights as SiteLightAnchor[],local);
        }
      }
      if(this.railStations.visible){
        for(const model of this.railStations.children)
          if(model.visible)field.include(model.userData.nightLights as SiteLightAnchor[],local);
      }
    }
    const airport=1-T.MathUtils.smoothstep(span,350,510);
    // At close range the terminal is culled independently of cargo and
    // landside buildings. Keep each set of lamps with its own visible group.
    for(const model of [this.airportGround,this.airportLandside,this.rgiaScenery,this.begumpetTerminal]){
      if(!model?.visible)continue;
      const coverage=model===this.airportLandside?this.landsideCoverage.value:
        model===this.rgiaScenery?this.freightCoverage.value:1;
      field.include(airportLightAnchors(model),airport*coverage);
    }
    if(field.finish())this.needsRender=true;
  }
  private scheduleRoadTraffic() {
    if(this.roadTrafficTimer!==undefined||!this.motion.roadTrafficPending||document.hidden||this.cameraMotionActive
      ||performance.now()<this.roadTrafficAfter||this.groundFocus!=='city'||!this.layerState.traffic||this.getSpan()>=1150)return;
    this.roadTrafficTimer=window.setTimeout(()=>{
      this.roadTrafficTimer=undefined;
      if(this.disposed||document.hidden||this.cameraMotionActive)return;
      const budget=this.mobileViewport?3:5;
      if(this.motion.prepareRoadTraffic(this.getSpan(),budget,this.prepareArtwork,
        ()=>{this.needsRender=true;})){
        if(this.motion.roadTrafficPending)this.scheduleRoadTraffic();
        else this.needsRender=true;
      }
    // Keep each slice bounded but avoid an extra frame of waiting between
    // vehicle batches on phones. Input and camera motion still suspend work.
    },4);
  }
  private scheduleRailDetail() {
    if(this.railDetailPreparation||this.railDetailTimer!==undefined||!this.railDetail.visible||
      this.mobileInputActive||document.hidden)return;
    this.railDetailTimer=window.setTimeout(()=>{
      this.railDetailTimer=undefined;
      if(this.disposed||!this.railDetail.visible||this.mobileInputActive||document.hidden)return;
      const budget=this.surfacePreparationBudget();
      if(budget){
        const plan=this.railDetailPlan??=createRailOverhead(this.data.rail,this.transitData.routes,
          this.overheadRoads,this.terrain,this.roadHeightAt,this.roadWidth);
        const deadline=performance.now()+budget;
        do{
          const step=plan.next();
          if(step.done){
            const texture=this.railDetailTexture=createRailwayDetailTexture(),overhead=step.value;
            this.railDetailPlan=undefined;
            this.railDetailPreparation=new RegionalSurfacePreparation(
              overhead.batches,this.railDetail,(paths,part)=>overhead.build(paths,part,texture),
              ()=>{this.needsRender=true;},this.surfacePreparationBudget,
              (mesh,span)=>span<145||mesh.name==='Mainline rail and sleeper detail',this.preparePrograms);
            this.railDetailPreparation.update(this.viewFrustum,this.controls.target,this.getSpan());
            return;
          }
        }while(performance.now()<deadline);
      }
      this.scheduleRailDetail();
    },12);
  }
  // Three schedules its next frame *after* the callback returns. One failed
  // update during a scene switch must not permanently stop all interaction.
  // Avoid queuing obsolete views behind a slow GPU. Input and camera
  // interpolation keep running. Never hold a settled or arrival frame.
  // Allow the CPU to prepare the next view while the GPU finishes the
  // last one. A single fence would skip a refresh even on a healthy pipeline.
  private readonly motionFences:WebGLSync[]=[];
  private waitingForDraw(time:number,moving:boolean){
    const queue=this.motionFences;
    if(!queue.length)return false;
    const gl=this.renderer.getContext() as WebGL2RenderingContext;
    if(!moving){
      for(const fence of queue)gl.deleteSync(fence);
      queue.length=0;
    }else if(queue.length>=2){
      if(time-this.lastRender<54&&gl.clientWaitSync(queue[0],0,0)===gl.TIMEOUT_EXPIRED)return true;
      gl.deleteSync(queue.shift()!);
    }
    return false;
  }
  private lastFrameError=-Infinity;
  private safeTick=(time:number)=>{
    try{this.tick(time);}
    catch(error){
      this.needsRender=this.labelsDirty=true;
      if(time-this.lastFrameError>5000){
        this.lastFrameError=time;
        console.error('Map frame failed',this.selected,error);
      }
    }
  };

  private tick=(time:number)=>{
    if(this.disposed)return;
    const frame=this.lastTime?Math.max(0,(time-this.lastTime)/1000):0;
    let delta=Math.min(frame,.08);
    this.lastTime=time;
    if(this.animation&&frame>.034)this.flightBusyUntil=time+130;
    if(document.hidden)return;
    if(this.detailOffset!==this.detailOffsetTarget){
      this.detailOffset=this.paused||Math.abs(this.detailOffset-this.detailOffsetTarget)<.5
        ?this.detailOffsetTarget:T.MathUtils.damp(this.detailOffset,this.detailOffsetTarget,15,delta);
      this.applyDetailViewport();
    }
    if(!this.paused){
      this.simTime+=delta;
      // Road travel uses elapsed time at normal interactive frame rates. The
      // animation smoothing budget would slow every vehicle on a busy frame.
      this.roadTime+=Math.min(frame,.5);
    }
    let traveling=false;
    let arrived:(()=>void)|undefined;
    const arrival=this.animation?.arrival;
    if(this.animation) {
      const a=this.animation;
      if(arrival?.ready)a.start=time;
      const t=T.MathUtils.clamp((time-a.start)/a.duration,0,1);
      const ease=arrival?T.MathUtils.smoothstep(t,.15,1):1-Math.pow(1-t,4);
      if(arrival){
        this.clouds.setArrival(t);
        this.needsRender=true;
      }
      const position=this.trackedFlight&&this.liveFlights.trackingPosition(this.trackedFlight);
      if(position)a.to.copy(position);
      else if(this.trackedTrain!==undefined&&this.motion.getTrainPosition(this.trackedTrain,this.simTime,this.trainFocusPoint)){
        a.to.copy(this.trainFocusPoint);
      }
      if(!a.from.equals(a.to)){
        this.moveCameraTarget(this.cameraTarget.lerpVectors(a.from,a.to,ease));
        traveling=t<1;
      }
      const angle=a.fromAngle===undefined||a.angleDelta===undefined?undefined:a.fromAngle+a.angleDelta*ease;
      const polar=a.fromPolar===undefined||a.toPolar===undefined?undefined:T.MathUtils.lerp(a.fromPolar,a.toPolar,ease);
      if(angle!==undefined||polar!==undefined)this.setOrientation(angle,polar);
      this.camera.zoom=a.fromZoom*Math.pow(a.toZoom/a.fromZoom,ease);this.camera.updateProjectionMatrix();
      if(t===1){
        arrived=arrival?.done;
        this.animation=undefined;
      }
    }
    this.updateGestures(delta);
    this.controls.dampingFactor=panDamping(delta||1/60,this.controlGesture);
    this.controls.update();
    const span=this.getSpan();
    // Wheel events can arrive in bursts, with no active gesture between
    // ticks. Keep background work out of those gaps. The first district
    // at an empty target still gets its normal preparation budget.
    if(this.sceneSpan&&Math.abs(span-this.sceneSpan)>this.sceneSpan*.0001)
      this.zoomSettleUntil=time+115;
    this.resumeDeferredDetail();
    if(span!==this.sceneSpan){
      this.sceneSpan=span;this.labelsDirty=true;this.needsRender=true;
      this.cameraDirection.copy(this.camera.position).sub(this.controls.target).setLength(Math.max(1350,span*1.2));
      this.camera.position.copy(this.controls.target).add(this.cameraDirection);
    }
    if(!traveling&&this.buses?.tracking&&this.moveCameraTarget(this.buses.tracking)){
      this.labelsDirty=true;
      this.needsRender=true;
    }
    if(this.trackedTrain!==undefined&&!traveling){
      const point=this.trainFocusPoint;
      const active=this.motion.getTrainPosition(this.trackedTrain,this.simTime,point);
      const differentRun=this.trackedTrainNumber!==undefined&&this.motion.getRailTrainNumber(this.trackedTrain)!==this.trackedTrainNumber;
      if(differentRun||!active||!pointInPolygon(point.x,point.z,this.data.boundary))this.releaseTrain();
      else {
        if(this.moveCameraTarget(point)){this.labelsDirty=true;this.needsRender=true;}
        if(time-this.lastTrainDetailsAt>=1000){
          this.lastTrainDetailsAt=time;
          if(this.trackedTrainNumber)this.onTrainUpdate(this.motion.getRailDetails(this.trackedTrain));
        }
      }
    }
    // Avoid rescaling for isolated wheel ticks or an ordinary smooth pan.
    // Hold one buffer size through a slow gesture and its inertial tail.
    const moving=this.cameraMotionActive;
    if(this.waitingForDraw(time,moving&&!arrived&&!arrival))return;
    // Resizing the multisampled framebuffer can itself cost a frame. An
    // isolated expensive upload should not provoke two successive resizes.
    const slow=frame>.032&&frame<.25&&time-this.lastRender<250&&
      (span>220||this.animation!==undefined||this.zoomSettling||frame>.043);
    if(!moving||time-this.lastSlowGestureFrame>190)this.slowGestureFrames=0;
    if(moving&&slow){
      this.lastSlowGestureFrame=time;
      this.slowGestureFrames++;
    }
    // Close street views tend to stall on CPU work. A single late frame
    // shouldn't force a costly reallocation, especially on a small canvas.
    const street=span<=220&&!this.animation;
    const pixels=this.viewportSize.x*this.viewportSize.y*this.renderer.getPixelRatio()**2;
    // A smaller viewport can still saturate the GPU as more districts
    // arrive. Require sustained misses before scaling it, and never shrink
    // an already small buffer. Keep the native DOM and full resting view.
    const missed=street?(pixels>1_000_000?3:5):2;
    const reduce=moving&&(this.motionRaster||this.crossingDistricts||
      (!street||pixels>650_000)&&this.slowGestureFrames>=missed);
    // Resolve both scale changes before reallocating the multisample buffer.
    // A gesture ending in the overview used to resize again on the next draw.
    const overviewChanged=!moving&&this.updateOverviewRaster(span);
    const bufferChanged=reduce!==this.motionRaster||overviewChanged;
    if(bufferChanged){
      this.motionRaster=reduce;
      this.updateDrawingBuffer();
      this.needsRender=true;
    }
    const desktopOverview=this.denseDesktopOverview(span);
    const wideOverview=this.usesDistrictOverview(span)&&this.tiles.root.visible&&this.tiles.root.children.length>=16;
    if((desktopOverview||wideOverview)&&frame>=.046&&time-this.lastRender<150)this.desktopOverviewSlowUntil=time+650;
    const pacedOverview=(desktopOverview||wideOverview)&&time<this.desktopOverviewSlowUntil;
    if(pacedOverview){
      // Keep input responsive at the display cadence. Give an expensive
      // overview draw and its scene updates about two refresh intervals.
      const sinceDraw=time-this.lastRender;
      if(sinceDraw<28&&!bufferChanged&&!arrived&&!arrival?.ready)return;
      delta=Math.min(Math.max(frame,sinceDraw/1000),.08);
    }
    this.camera.updateMatrixWorld();
    const active=this.activePlace;
    const preview=active?.accessView;
    if(active&&!this.animation&&this.labelsDirty&&
      ((active.exhibit&&span>=airshowPickSpan)||placeLeftView(span,preview?.span??active.initialSpan,active.labelSpan,this.projectedLabel.copy(preview?.anchor??active.anchor).project(this.camera)))){
      this.clearPlaceSelection();
    }
    // A few street-level views have an elevated transit deck directly overhead.
    const courtyard=this.activePlace&&facadeViews[this.activePlace.id];
    let near=1;
    if(this.activePlace&&courtyard?.courtyardDepth&&courtyard.frontage&&span<7.8){
      const offset=this.controls.target.distanceTo(this.activePlace.anchor);
      if(offset<1.2&&Math.cos(this.controls.getAzimuthalAngle()-courtyard.angle)>.89){
        const floorReach=span*.5*Math.tan(this.controls.getPolarAngle())+.12;
        near=Math.max(1,this.camera.position.distanceTo(this.controls.target)-Math.max(floorReach,courtyard.courtyardDepth));
      }
    }
    if(Math.abs(this.camera.near-near)>.001){
      this.camera.near=near;
      this.camera.updateProjectionMatrix();
      this.needsRender=true;
    }
    // A pointer-down can cancel a flight without moving the camera again.
    if(this.labelsDirty||this.needsRender||(!this.animation&&this.tiles.deferredForFlight)){
      this.tiles.update(this.camera,this.controls.target,span,this.animation);
    }
    this.viewFrustum.setFromProjectionMatrix(this.viewProjection.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse));
    if(this.paintTransition!==undefined)this.updateSolarPaint(time);
    this.updateSolarShadows();
    this.updateDetail(span,delta,time);
    if(this.labelsDirty){
      this.regionalRoadPreparation?.update(this.viewFrustum,this.controls.target,span);
      this.crossingSurfaces?.update(this.viewFrustum,this.controls.target,span);
      if(this.railDetail.visible)this.crossingDetails?.update(this.viewFrustum,this.controls.target,span);
      else this.crossingDetails?.pause();
      if(this.groundRail.visible)this.railwayPreparation?.update(this.viewFrustum,this.controls.target,span);
      else this.railwayPreparation?.pause();
      if(this.railDetail.visible&&!this.mobileInputActive&&!moving){
        if(this.railDetailPreparation)this.railDetailPreparation.update(this.viewFrustum,this.controls.target,span);
        else this.scheduleRailDetail();
      }else this.railDetailPreparation?.pause();
      if(this.railHighlightPreparation)for(const level of ['near','far'] as const){
        const preparation=this.railHighlightPreparation[level];
        if(this.transitHighlights.rail[level].visible&&!this.crossingDistricts)preparation.update(this.viewFrustum,this.controls.target,span);
        else preparation.pause();
      }
    }
    this.liveFlights.update(delta,span,this.camera,this.paused);
    if(this.begumpetParked?.visible){
      this.liveFlights.clearOccupiedStands(this.begumpetParked);
      for(const [display,shown] of this.airshowDisplays)if(shown!==display.visible){
        this.airshowDisplays.set(display,display.visible);
        this.labelsDirty=true;
      }
    }
    if(this.awaitingAircraft){
      const bounds=this.liveFlights.airspaceBounds();
      if(bounds)this.frameAircraft(bounds);
    }
    if(this.trackedFlight){
      const position=this.liveFlights.trackingPosition(this.trackedFlight);
      if(position&&time-this.lastAircraftDetails>1000){
        this.lastAircraftDetails=time;
        this.onAircraftUpdate(this.liveFlights.getAircraft(this.trackedFlight));
      }
      if(!position&&!traveling){
        this.onAircraftUpdate(undefined);
        this.releaseAircraft();
        this.constrain();
        this.labelsDirty=true;
        this.needsRender=true;
        this.onView();
      }else if(position&&!traveling&&this.moveCameraTarget(this.aircraftFocusPoint.copy(this.controls.target)
        .lerp(position,this.paused?1:1-Math.exp(-delta*8)))){
        this.camera.updateMatrixWorld();this.labelsDirty=true;this.needsRender=true;
      }
    }
    const idle=(this.paused&&this.transportFocus!=='aircraft'&&(this.transportFocus!=='city'||!this.layerState.flights))
      ||(this.transportFocus==='city'&&span>2300&&!this.liveFlights.moving);
    const nearTraffic=!this.paused&&this.groundFocus==='city'&&this.layerState.traffic&&span<520;
    const frameInterval=this.liveFlights.moving||nearTraffic?13:28;
    this.scheduleRoadTraffic();
    if(!arrived&&!this.needsRender&&!this.labelsDirty&&!this.animation&&(idle||time-this.lastRender<frameInterval))return;
    // At network scale only the HTML bus pins move. Let the region rest
    // between camera/asset changes while keeping stop and trip data current.
    if(this.transportFocus==='bus'&&span>2300&&this.buses&&!this.needsRender&&!this.labelsDirty&&!this.animation&&!arrived){
      if(time>=this.nextTransitStatusAt){
        this.positionBuses(span);
        this.updateTransitStatus();
        this.nextTransitStatusAt=time+250;
      }
      return;
    }
    this.lastRender=time;
    this.water.time.value=this.simTime;
    // The cloth has a conservative fixed bound for every fold. Its pose is
    // evaluated from absolute time, so it can skip all offscreen frames.
    if(this.flag.group.visible&&this.viewFrustum.intersectsObject(this.flag.cloth))this.flag.update(this.simTime);
    flagWindTime.value=this.simTime;
    if(this.zoo){
      const {model,activity}=this.zoo;
      if(model.visible&&span<200)activity.update(this.simTime,this.camera,this.layerState.trains,this.toyTrainStart,span,this.onZooDetailReady,this.mode==='night');
      else activity.group.visible=false;
    }
    if(this.uppalCricket){
      const {model,activity}=this.uppalCricket,target=this.controls.target;
      activity.group.visible=model.visible&&!model.userData.venueClosed&&span<94&&this.groundFocus==='city'&&
        Math.hypot(model.position.x-target.x,model.position.z-target.z)<span*.86+20;
      if(activity.group.visible)activity.update(this.simTime);
    }
    for(const {model,activity} of this.waterParks){
      const target=this.controls.target;
      activity.group.visible=model.visible&&(!model.userData.venueClosed||model.name==='wonderla-hyderabad')&&span<105&&this.groundFocus==='city'&&
        Math.hypot(model.position.x-target.x,model.position.z-target.z)<span*.86+23;
      if(activity.group.visible)activity.update(this.simTime,this.mode==='night',model.userData.venuePhase);
    }
    if(this.junctionWorks){
      const {station,cranes,traffic}=this.junctionWorks;
      cranes.group.visible=this.railStations.visible&&station.visible&&span<142;
      if(cranes.group.visible)cranes.update(this.simTime,this.mode==='night');
      traffic.group.visible=cranes.group.visible&&span<102;
      if(traffic.group.visible)traffic.update(this.simTime,this.layerState.traffic,this.motion.arrivalDemand('secunderabad-junction'));
    }
    for(const court of this.forecourts){
      const {people,station,id}=court;
      people.group.visible=this.railStations.visible&&station.visible&&span<100;
      if(!people.group.visible)continue;
      court.load=T.MathUtils.damp(court.load,this.motion.arrivalDemand(id),.22,delta);
      people.updateDensity(this.simTime,.42+.58*court.load);
    }
    if(this.airportService?.group.visible&&this.airportGround?.visible){
      this.airportService.update(this.simTime);
      this.liveFlights.apron?.updateDisplays(this.simTime);
    }
    if(this.rgiaScenery?.visible&&this.layerState.traffic&&span<330)this.rgiaCargo?.update(this.simTime);
    if(this.airportKarts){
      const target=this.controls.target;
      this.airportKarts.group.visible=this.airportLandside?.visible===true&&venuePhase('kartainment-rgia',this.venueMinutes)!=='closed'&&span<110&&
        Math.hypot(target.x-kartainmentCenter[0],target.z-kartainmentCenter[1])<span*.91+9;
      if(this.airportKarts.group.visible)this.airportKarts.update(this.simTime);
    }
    if(this.begumpetService?.group.visible)this.begumpetService.update(this.simTime);
    // Place vehicle pins against the current camera's landmark bounds.
    // A paused map may stop drawing immediately after a jump to the terminal.
    if(this.labelsDirty){this.updateLabels();this.labelsDirty=false;}
    if(this.levelCrossings.begin(this.controls.target,span,this.viewportSize.x/this.viewportSize.y)){
      this.motion.updateCrossings(this.levelCrossings,this.simTime);
      this.levelCrossings.finish(this.motion.transportTime,this.elevationAt);
    }
    this.roadSignals.update(this.roadTime,this.mode==='night',span,this.viewFrustum);
    const passengers=this.passengerFrame(span);
    const busMode=this.transportFocus==='bus';
    if(busMode&&!moving&&span<600)this.warmBusCorridor();
    const streetView=this.transportFocus==='city'&&this.layerState.traffic&&span<(this.mobileViewport?82:105);
    this.motion.roadsReady=this.roadsReady(span);
    this.motion.roadCoverageAt=span<460?this.roadCoverageAt:undefined;
    if(busMode||streetView||this.buses?.tracking){
      if(this.buses&&!(busMode&&this.crossingDistricts&&!this.buses.tracking))this.positionBuses(span,passengers);
      if(!this.busUnavailable&&(!this.buses||this.southernBuses)&&(busMode||time>=this.roadTrafficAfter&&!this.cameraMotionActive)){
        // Include the whole projected street viewport with room to pan.
        const edge=this.controls.target.z-span*Math.max(1,this.viewportSize.x/this.viewportSize.y)*1.6;
        const southOnly=!busMode&&edge>1660;
        if(!this.buses||!southOnly)void this.loadBuses(southOnly);
      }
    }else if(this.buses?.group.visible)this.buses.hide();
    terminalBuses.clear();
    for(const {model,activity} of this.busTerminals){
      activity.group.visible=model.visible&&span<135&&this.groundFocus==='city'&&
        Math.hypot(model.position.x-this.controls.target.x,model.position.z-this.controls.target.z)<span*1.1+31;
      if(activity.group.visible)activity.update(this.simTime,this.layerState.traffic&&!this.paused,this.motion.streetOccupancy,passengers);
    }
    for(const {model,activity} of this.workyards){
      const [x,z]=activity.at,target=this.controls.target;
      activity.group.visible=model.visible&&span<190&&(this.groundFocus==='city'||this.groundFocus==='rail'&&activity.group.userData.railFreight)&&
        Math.hypot(x-target.x,z-target.z)<span*.86+19;
      if(activity.group.visible)activity.update(this.simTime,this.layerState.traffic&&!this.paused,this.mode==='night',span);
    }
    for(const {model,activity} of this.siteActivities){
      const {x,z}=this.controls.target;
      const line=activity.metroLine;
      activity.group.visible=model.visible&&!model.userData.venueClosed&&span<(activity.maxSpan??82)&&
        (!line||this.transportFocus==='metro'||this.groundFocus==='city'&&this.layerState.trains)&&
        Math.hypot((activity.focus?.[0]??model.position.x)-x,(activity.focus?.[1]??model.position.z)-z)
          <span*.86+(activity.radius??24);
      if(activity.group.visible&&!this.motionQuery.matches)
        activity.update(this.simTime,line?()=>this.motion.metroTerminalClear(line,this.simTime):undefined);
    }
    for(const {model,activity} of this.lowerTankBundActivities){
      const {x,z}=this.controls.target;
      activity.group.visible=model.visible&&span<112&&
        Math.hypot(model.position.x-x,model.position.z-z)<span*.85+32;
      if(activity.group.visible)activity.update(this.simTime,this.layerState.boats&&this.motion.boatHours.sunUp,this.mode==='night');
    }
    for(const {model,activity} of this.infrastructureActivities){
      const {x,z}=this.controls.target;
      const nearby=model.visible&&span<145&&
        Math.hypot(model.position.x-x,model.position.z-z)<span*.85+(activity.radius??31);
      const start=model.name==='ntr-gardens'?this.ntrTrainStart:0;
      if(nearby)activity.update(this.simTime-start,this.mode==='night',this.layerState,this.motion.boatHours.sunUp);
      else activity.group.visible=false;
    }
    this.clouds.seconds.value=this.simTime;
    this.clouds.detail.value=1-T.MathUtils.smoothstep(span,38,250);
    this.clouds.followAircraft(this.camera,visit=>this.liveFlights.sampleVisibleAircraft(this.camera,visit));
    const expansionFading=this.updateExpansions(span,time);
    const districtWaterFading=this.updateDistrictWater(span,time);
    const regionalWaterChanged=this.updateRegionalWater(span,time);
    const overviewTraffic=span>=360||(!this.mobileViewport&&this.usesDayDistrictDetail(span))||moving&&span>=108;
    this.passengers?.drawing.update(this.tiles.root.children,this.controls.target,this.tiles.root.visible?span:Infinity,
      this.viewportSize.x/this.viewportSize.y,this.elevationAt,this.sunPaint.solar.z,moving);
    const streetLife=this.passengers?.street;
    if(!streetView||span>=48){
      this.motion.autoStands.length=0;
      if(streetLife)streetLife.group.visible=false;
    }else if(passengers){
      passengers.street.prepare(this.tiles.root.children,this.camera,this.elevationAt,this.motion.autoStands,
        this.mobileViewport,this.buses?.shelters,this.mode!=='day',passengers.drawing,this.metroDetails);
    }
    this.motion.update(this.simTime,span,this.camera,this.mode,this.roadTime,overviewTraffic,moving);
    if(passengers){
      if(this.motion.boatHours.lumbini&&Math.abs(this.controls.target.x-98)<span*2+16&&Math.abs(this.controls.target.z+92)<span+28){
        const park=this.detailById.get('lumbini-park');
        const pier=!!park?.model?.visible&&park.coverage.value>.92;
        this.motion.ferryPassengers(passengers,pier,!!this.landmarks.getObjectByName('buddha')?.visible);
      }
      if(this.metroModels.visible)this.motion.metroPassengers(passengers,this.metroDetails,this.controls.target,
        span*Math.max(1,this.viewportSize.x/this.viewportSize.y)+10);
      if(this.railStations.visible){
        for(const station of this.railStations.children){
          if(!station.visible||!station.userData.passengerWalks)continue;
          const demand=this.motion.arrivalDemand(station.name.slice(5),passengers,station.userData.platformEdges);
          passengers.walks(station,demand);
        }
      }
      if(streetView&&span<48){
        const reach=span*Math.max(1,this.viewportSize.x/this.viewportSize.y);
        const {x,z}=this.controls.target;
        // This whole walk, including its side lane, is on the same district tile.
        if(Math.abs(x+180)<20+reach&&Math.abs(z+276)<4+reach&&this.roadCoverageAt(-179,-275)>.98){
          passengers.panjagutta(this.elevationAt,roadSurfaceLift({k:'secondary'}),roadSurfaceLift({k:'residential'}));
        }
        passengers.street.animate(passengers,this.roadTime,this.elevationAt,this.roadClearanceAt,this.motion.streetOccupancy);
      }
      passengers.finish();
    }
    const {x:width,y:height}=this.viewportSize;
    // The static layout survives idle frames. Dynamic reservations live
    // for one frame only, even when labelsDirty stays false.
    const reserved=this.movingLabelObstacles;
    reserved.length=0;
    reserved.push(...this.trainLabelObstacles);
    if(this.buses?.group.visible)reserved.push(...this.buses.labelBounds);
    this.liveFlights.positionLabels(this.camera,width,height,reserved);
    const railMode=this.transportFocus==='rail';
    const cityMode=this.transportFocus==='city';
    const metroMode=this.transportFocus==='metro';
    this.railPins.position(this.motion,this.camera,width,height,!this.crossingDistricts&&(railMode||metroMode||cityMode&&span<RAIL_OVERVIEW_SPAN),
      reserved,this.mobileViewport?44:24,span>=480,metroMode);
    if(time>=this.nextTransitStatusAt){
      this.nextTransitStatusAt=time+500;
      this.updateTransitStatus();
    }
    const addedPlane=!moving&&this.addParkedAircraft();
    if(this.liveFlights.apron?.group.visible)this.liveFlights.apron.shadeEquipment(span,this.mode==='night');
    const shadows=this.aircraftShadows;
    shadows.begin(span);
    shadows.fleet(this.liveFlights.group,true);
    if(this.airportGround?.visible)shadows.fleet(this.terminalDisplays);
    shadows.fleet(this.maintenanceFleet);
    shadows.fleet(this.rgiaScenery);
    shadows.fleet(this.begumpetParked);
    // The A380 moves from the apron into world space for the flyby.
    for(const plane of this.airshowDisplays.keys())if(plane.parent===this.root)shadows.add(plane);
    shadows.finish();
    const focus=updateMapDepth(this.haze,span,this.camera.position.distanceTo(this.controls.target),
      this.controls.getPolarAngle(),this.nightDetail.value,Boolean(this.trackedFlight));
    // Quantize only the compositor strength to avoid writing styles each frame.
    const edge=cityMode?Math.round(focus*(this.mobileViewport?44:58)):0;
    if(edge!==this.edgeFocus){
      this.focusBands.hidden=!edge;
      this.focusBands.style.setProperty('--edge-focus',String(edge/100));
      this.edgeFocus=edge;
    }
    this.transitCutaway.update(this.camera,span,this.motion.followedTrain,this.buses?.followedBus);
    this.renderer.render(this.scene,this.camera);
    if(this.motionRaster){
      const gl=this.renderer.getContext() as WebGL2RenderingContext;
      const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
      if(fence)this.motionFences.push(fence);
    }
    this.needsRender=!!this.passengers?.drawing.pending||!!this.terminalSections||!!this.deckSections&&span<1850||!!this.monumentSections&&span<1250||addedPlane||regionalWaterChanged||districtWaterFading||expansionFading;
    // Leave the first map reveal to paint before indexing traffic routes.
    if(this.roadTrafficAfter===Infinity){
      this.roadTrafficAfter=time+180;
      if(this.deckSections||this.monumentSections)this.geometryTimer=window.setTimeout(this.warmCloseGeometry,250);
    }
    if(this.terrainPaint){
      this.terrainPaint=undefined;
      if(this.terrainCutaway)void this.prepareArtwork(this.terrainCutaway);
      this.terrainCutaway=undefined;
      this.regionalPaintAfter=time+850;
      void this.prepareMainlandPaint();
    }
    if(arrival?.ready){
      const ready=arrival.ready;
      arrival.ready=undefined;
      ready();
    }
    arrived?.();
  };
  private prepareMainlandPaint() {
    const painting=this.groundTexture;
    return this.mainlandPaintReady??=new Promise<void>(resolve=>{
      window.setTimeout(()=>{
        if(!painting||this.disposed){resolve();return;}
        void addMainlandPaint(painting,this.siteBuildAbort.signal,this.terrain.bounds,this.landmarkPreviews).then(changed=>{
          if(changed)this.needsRender=true;
        }).finally(resolve).catch(()=>{});
      },850);
    });
  }

  private updateExpansions(span:number,time:number) {
    const target=this.controls.target,here=expansionAt(target.x,target.z);
    // The bus overview briefly exposes both remote extensions. Let the user
    // pick a route before competing for bandwidth and building distant roads.
    // Direct approaches below bypass this delay.
    if(this.cameraMotionActive)
      this.expansionLoadAfter=time+1200;
    let fading=false;
    for(const {area,box} of this.expansionBounds){
      const visible=this.viewFrustum.intersectsBox(box);
      const scene=this.expansionScenes.get(area.id);
      if(scene){
        if(visible)fading=scene.update(this.camera,target,this.viewFrustum,span,time,this.simTime,
          this.layerState.trees,this.layerState.traffic,this.layerState.trains,!this.paused,this.groundFocus,this.selected)||fading;
        else scene.hide();
        continue;
      }
      if(!visible||time<(this.expansionRequests.get(area.id)??0))continue;
      const approachRange=area.extendsTerrain?Math.min(560,span*.75+80):Math.min(185,span*.39);
      const approaching=span<1100&&box.distanceToPoint(target)<approachRange;
      if(here!==area&&!approaching){
        const openingSpan=area.id==='ramoji'?1100:1900;
        if(span<openingSpan||this.animation)continue;
        if(time<this.expansionLoadAfter){
          this.expansionWake??=window.setTimeout(()=>{this.expansionWake=undefined;this.needsRender=true;},
            this.expansionLoadAfter-time+8);
          continue;
        }
      }
      this.expansionRequests.set(area.id,Infinity);
      void import('./expansion-scene').then(({buildExpansion})=>buildExpansion(area,this.terrain,{
        landmarkPlans:this.data.landmarkPlans,
        siteCoverage:id=>this.detailById.get(id)?.coverage,
        changed:()=>{this.needsRender=true;},
        prepare:group=>this.prepareArtwork(group,this.waitForSiteDetail),
        waitForMotion:this.waitForSiteDetail,
        addPlace:(place,terrain)=>{
          this.expansionPlaces.set(place.id,place);
          this.addPlaceLabel(place,terrain);
          if(this.selected===place.id&&!this.activePlace){
            const label=this.labels.at(-1)!;
            this.activePlace={id:place.id,anchor:label.position,initialSpan:Math.max(this.getSpan(),place.span),labelSpan:label.max};
          }
          this.labelsDirty=true;
        },
        addModel:(group,id,coverage)=>{
          const place=this.expansionPlaces.get(id)??placesById.get(id);
          if(!place)return ()=>{};
          const label=this.labelsById.get(id);
          if(label)this.measureLabel(label,group,place.span);
          const before=this.mapTargets.length;
          for(const mesh of group.children)if(mesh instanceof T.Mesh&&!/lamp|light/.test(mesh.name))
            this.addTarget(mesh,place,()=>group.visible&&group.parent?.parent?.visible===true&&coverage.value>.32
              &&this.transportFocus!=='aircraft'&&this.getSpan()<place.span*1.8,true);
          const added=new Set(this.mapTargets.slice(before));
          return ()=>{this.mapTargets=this.mapTargets.filter(entry=>!added.has(entry));};
        },
      },this.siteBuildAbort.signal,this.groundTexture,area.extendsTerrain?this.prepareMainlandPaint():undefined)).then(result=>{
        if(!result||this.disposed){result?.dispose();return;}
        this.expansionScenes.set(area.id,result);
        this.root.add(result.root);
        result.setTime(this.mode);
        result.setSolar(this.sunPaint.solar);
        this.overviewMap.invalidate();
        if(area.extendsTerrain){
          for(const place of places){
            const [x,z]=project(place.lon,place.lat);
            if(expansionAt(x,z)!==area)continue;
            const label=this.labelsById.get(place.id);
            if(label){
              const site=citySiteById.get(place.id);
              this.labelWindow=undefined;
              label.position.y=result.terrain.sampleSurface(label.position.x,label.position.z)+
                (site?.lift??place.lift??this.officeById.get(place.id)?.height??1.5);
            }
          }
          if(expansionAt(target.x,target.z)===area)this.constrain();
        }
        this.needsRender=true;this.labelsDirty=true;
      }).catch(error=>{
        this.expansionRequests.set(area.id,performance.now()+8000);
        console.warn('Could not load exterior map area',area.id,error);
      });
    }
    return fading;
  }
  private groundHeight(x:number,z:number) {
    const extension=this.expansionScenes.get('iit-hyderabad')?.terrain;
    if(extension){
      const [west,north,east,south]=extension.bounds;
      const across=Math.min(x-west,z-north,south-z);
      if(x<east&&across>0)return T.MathUtils.lerp(this.elevationAt(x,z),extension.sampleSurface(x,z),
        T.MathUtils.smoothstep(across,0,70));
    }
    return this.elevationAt(x,z);
  }
  private updateRegionalWater(span:number,time:number) {
    const {x,z}=this.controls.target;
    if(this.regionalWater)
      return this.regionalWater.update(x,z,span,this.simTime,this.mode,this.viewFrustum,this.labelsDirty,time);
    if(this.cameraMotionActive||time<this.regionalPaintAfter||span>=245||time<this.regionalWaterRetryAt)return false;
    this.regionalWaterRetryAt=Infinity;
    void import('./regional-water').then(({RegionalWater})=>{
      if(this.disposed||!this.lakeGeometry)return;
      this.regionalWater=new RegionalWater(this.data.water,this.lakeGeometry,this.elevationAt,
        ()=>!this.cameraMotionActive,this.prepareArtwork,()=>{this.needsRender=true;});
      this.regionalWater.setSolar(this.sunPaint.solar);
      this.root.add(this.regionalWater.group);
      this.needsRender=true;
    }).catch(()=>{this.regionalWaterRetryAt=performance.now()+15_000;});
    return false;
  }
  private lakeReflection(name:string){
    if(this.mobileViewport)return;
    if(name==='Hussain Sagar')return new WaterReflection(new T.Vector3(106.3,this.lakeSurface(),-117.7),6,192);
    if(name==='Durgam Cheruvu'){
      const centre=this.bridge.group.position.clone();
      return new WaterReflection(centre,32,320,this.elevationAt(centre.x,centre.z)+profiledWaterLift);
    }
    if(name==='Mir Alam Tank')return new WaterReflection(new T.Vector3(-244,this.elevationAt(-244,630),630),51,384);
  }
  private prepareReflection=(scene:T.Scene)=>this.preparePrograms(scene,this.waitForSiteDetail,scene);
  private updateDistrictWater(span:number,time:number) {
    let fading=false;
    for(const lake of this.districtWater){
      const {profile,water}=lake,[near,far]=profile.detailRange;
      const close=span<far+24&&this.viewFrustum.intersectsBox(lake.bounds);
      if(water){
        const amount=close?1-T.MathUtils.smoothstep(span,near,far):0;
        const arrival=T.MathUtils.smoothstep(time-lake.loadedAt,0,350);
        const blend=amount*arrival;
        if(blend>0){
          water.paint.value=blend;
          water.detail.value=amount;
          water.material.color.copy(lake.base.color);
          water.time.value=this.simTime;
          if(water.mirror){
            const source=this.mobileViewport?undefined:profile.name==='Hussain Sagar'?this.landmarks.getObjectByName('buddha'):
              profile.name==='Durgam Cheruvu'?this.bridge.group:this.detailById.get('mir-alam-tank')?.model;
            if(water.mirror.update(this.renderer,this.camera,source,this.cameraMotionActive,time,this.prepareReflection))fading=true;
          }
        }
        const material=blend>0?water.material:lake.base;
        for(const mesh of lake.meshes)if(mesh.material!==material)mesh.material=material;
        if(amount>0&&arrival<1)fading=true;
        continue;
      }
      if(!close||lake.retryAt>time||this.terrainPaint||this.mobileInputActive)continue;
      lake.retryAt=Infinity;
      void Promise.resolve().then(async()=>{
        if(this.disposed)return;
        const style=createDistrictWater(lake.feature,profile,undefined,undefined,this.lakeReflection(profile.name));
        // Keep the base water visible while the driver links the close-up shader.
        await this.prepareArtwork(new T.Mesh(lake.meshes[0].geometry,style.material));
        if(this.disposed){
          style.dispose();
          style.material.dispose();
          return;
        }
        style.setTime(this.mode);
        style.setSolar(this.sunPaint.solar);
        lake.water=style;
        lake.loadedAt=performance.now();
        this.needsRender=true;
      }).catch(error=>{
        lake.retryAt=performance.now()+15000;
        console.warn('Could not load lake surface art',profile.name,error);
      });
    }
    return fading;
  }
  private constrain() {
    if(this.trackedFlight||this.trackedTrain!==undefined)return;
    const [west,north,east,south]=this.regionalBounds;
    const t=this.controls.target;
    const x=T.MathUtils.clamp(t.x,west,east),nz=T.MathUtils.clamp(t.z,north,south);
    const y=this.groundHeight(x,nz);
    this.camera.position.x+=x-t.x;this.camera.position.y+=y-t.y;this.camera.position.z+=nz-t.z;
    t.set(x,y,nz);
  }
  resize=()=>{
    this.needsRender=true;this.labelsDirty=true;
    const w=this.container.clientWidth,h=this.container.clientHeight;
    this.viewportSize.set(w,h);
    // The canvas fills the map via CSS. Changing framebuffer resolution
    // never changes its client rect. Avoid layout reads inside a gesture.
    this.canvasFrame=this.renderer.domElement.getBoundingClientRect();
    this.labelControls=undefined;
    this.mobileViewport=w<=680||Math.min(w,h)<=1024&&matchMedia('(pointer: coarse)').matches;
    this.resumeDeferredDetail();
    if(!w||!h)return;
    if(!this.mobileViewport)this.overviewRaster=false;
    this.updateDrawingBuffer();
    const aspect=w/h,span=w<640?520:465;
    this.controls.minZoom=Math.min(.04,span/this.overviewFrame().span);
    this.controls.maxZoom=span/minMapSpan;
    this.camera.left=-span*aspect/2;this.camera.right=span*aspect/2;this.camera.top=span/2;this.camera.bottom=-span/2;
    this.applyDetailViewport();
  };
  private updateOverviewRaster(span:number) {
    const wide=this.usesDistrictOverview(span)&&(this.overviewRaster?span<1200:span>=600&&span<1050);
    if(this.overviewRaster===wide)return false;
    // Change density only after the gesture ends. Text and controls stay at
    // screen resolution, and closer views restore the normal WebGL density.
    this.overviewRaster=wide;
    return true;
  }

  private updateDrawingBuffer() {
    const {x:width,y:height}=this.viewportSize;
    if(!width||!height)return;
    const limit=this.motionRaster?Math.min(1,devicePixelRatio*.72,Math.sqrt(540_000/(width*height))):this.mobileViewport?(this.overviewRaster?1:1.5):1.75;
    // Bound GPU fill and multisample memory on high-DPI tablets. The DOM
    // still paints controls and labels at native resolution.
    const ratio=Math.min(devicePixelRatio,limit,this.mobileViewport?Math.max(1,Math.sqrt(1_600_000/(width*height))):Infinity);
    const size=this.renderer.getSize(this.drawingSize);
    if(size.x!==width||size.y!==height||this.renderer.getPixelRatio()!==ratio)
      this.renderer.setDrawingBufferSize(width,height,ratio);
  }

  setDetailViewport(offset:number,visibleFraction=1,card?:DOMRect,sideOffset=0) {
    if(this.detailSideOffset!==sideOffset){
      this.detailSideOffset=sideOffset;
      this.applyDetailViewport();
    }
    this.cardBounds=card;
    this.labelControls=undefined;
    this.labelsDirty=true;
    this.detailOffsetTarget=offset;
    this.detailVisibleFraction=visibleFraction;
  }
  private applyDetailViewport() {
    const {x:width,y:height}=this.viewportSize;
    if((this.detailOffset||this.detailSideOffset)&&width&&height)
      this.camera.setViewOffset(width,height,this.detailSideOffset,this.detailOffset,width,height);
    else this.camera.clearViewOffset();
    this.needsRender=true;this.labelsDirty=true;
  }
  private visibility=()=>{this.lastTime=performance.now();this.needsRender=true;};
  private motionChange=()=>{
    this.paused=this.motionQuery.matches;
    this.motion.setReducedMotion(this.paused);
    this.needsRender=true;
  };
  private contextLost=(event:Event)=>{event.preventDefault();document.querySelector('#context-warning')?.removeAttribute('hidden');};
  private contextRestored=()=>{
    this.parallelCompile=undefined;
    for(const lake of this.districtWater)lake.water?.mirror?.invalidate();
    this.needsRender=true;
    document.querySelector('#context-warning')?.setAttribute('hidden','');
  };
  getSpan() {return(this.camera.top-this.camera.bottom)/this.camera.zoom;}
  getOrientation() {return {angle:this.controls.getAzimuthalAngle(),polar:this.controls.getPolarAngle()};}
  contains(lon:number,lat:number) {const [x,z]=project(lon,lat);return pointInPolygon(x,z,this.data.boundary)||inExpansion(x,z);}
  releaseAircraft(returnToView=false) {
    if(!this.trackedFlight)return;
    this.trackedFlight=undefined;
    this.nextTransitStatusAt=0;
    this.animation=undefined;
    this.controls.enablePan=true;
    this.controls.zoomToCursor=true;
    this.liveFlights.setSelectedAircraft();
    const view=this.beforeAircraft;
    this.beforeAircraft=undefined;
    if(returnToView&&view)this.restore(view);
  }
  releaseTrain() {
    if(this.trackedTrain===undefined)return;
    this.trackedTrain=undefined;
    this.labelsDirty=true;
    this.nextTransitStatusAt=0;
    this.trackedTrainNumber=undefined;
    this.motion.setHighlightedTrain();
    this.railPins.setSelected();
    this.needsRender=true;
    this.onTrainUpdate(undefined);
  }

  shuffleAircraft() {return this.liveFlights.shuffleAircraft();}

  nextShufflePlace(previousId:string) {
    const eligible=(place:Place)=>place.id!==previousId&&place.id!==this.selected;
    if(!this.shufflePlaces.some(eligible)){
      const byId=new Map([...places,...this.stationPlaces.values(),...this.expansionPlaces.values()].map(place=>[place.id,place]));
      this.shufflePlaces=landmarkDeck().flatMap(id=>{
        const place=byId.get(id);
        return place&&this.contains(place.lon,place.lat)?[place]:[];
      });
    }
    const index=this.shufflePlaces.findIndex(eligible);
    if(index>=0)return this.shufflePlaces.splice(index,1)[0];
  }

  shuffleTrain(kind:'rail'|'metro') {
    const index=this.motion.shuffleTrain(kind,this.simTime,(x,z)=>pointInPolygon(x,z,this.data.boundary));
    return index!==undefined&&this.focusRailTrain(index);
  }

  async shuffleBus(current:()=>boolean){
    const initial=this.animation,zoom=this.camera.zoom,selected=this.selected;
    if(!this.busUnavailable){
      await this.loadBuses();
      if(this.southernBuses)await this.loadBuses();
    }
    // Don't steal the camera back if the user interacted while routes loaded.
    if(!current()||this.disposed||this.transportFocus!=='city'||this.animation!==initial||this.camera.zoom!==zoom||
      this.gestureZoom||this.selected!==selected||!this.layerState.traffic)return 'cancelled';
    const found=!this.busUnavailable&&this.buses?.shuffle(this.motion.transportTime,
      (x,z)=>pointInPolygon(x,z,this.data.boundary));
    return found?'following':'unavailable';
  }

  airfieldBoard(id:string){return this.liveFlights.airfieldBoard(id==='begumpet-airport');}

  stationBoard(id:string){
    return this.motion.stationBoard(id).map(({label,at,key})=>({label,at,
      follow:key?()=>this.focusRailTrain(this.motion.dispatchedTrain(key)):undefined}));
  }

  get boardTime(){return this.motion.transportTime;}

  metroBoard(station:string) {
    return {departures:this.motion.metroDepartures(station),now:this.motion.transportTime};
  }

  followDeparture(run:MetroDeparture) {
    const index=this.motion.metroTrainIndex(run);
    return index>=0&&this.focusRailTrain(index);
  }

  private focusRailTrain(index:number) {
    const details=this.motion.getRailDetails(index);
    const position=this.trainFocusPoint;
    if(!details||!this.motion.getTrainPosition(index,this.simTime,position))return false;
    const mmts=details.kind==='MMTS';
    const aspect=this.container.clientWidth/this.container.clientHeight;
    const metro=details.kind==='Metro';
    const span=metro?Math.max(12,7/aspect):Math.max(10,6/aspect);
    this.followTrain(index,metro?'metro-train':mmts?'mmts-train':'express-train',position,span);
    this.trackedTrainNumber=details.number;
    this.motion.setHighlightedTrain(index);
    this.railPins.setSelected(index);
    this.lastTrainDetailsAt=performance.now();
    this.onTrainSelect(details);
    return true;
  }

  private followTrain(index:number,id:string,{x,y,z}:T.Vector3,span:number) {
    this.releaseAircraft();
    this.clearPlaceSelection();
    this.trackedTrain=index;
    this.nextTransitStatusAt=0;
    this.selected=id;
    this.labelsDirty=true;
    this.flyTo(x,z,span,false,undefined,y);
  }

  clearPlaceSelection() {
    if(!this.activePlace)return;
    this.clearStationAccess();
    const {id}=this.activePlace;
    this.activePlace=undefined;
    this.updateTransitStatus();
    if(this.selected===id)this.selected='overview';
    this.labelsDirty=true;
    this.onPlaceClear();
    this.onView();
  }

  focus(place:Place,instant=false,orient=true) {
    this.clearStationAccess();
    this.releaseAircraft();
    this.releaseTrain();
    this.selected=place.id;this.labelsDirty=true;
    if(place.id==='zoo-toy-train')this.toyTrainStart=this.simTime;
    if(place.id==='ntr-gardens')this.ntrTrainStart=this.simTime;
    const aspect=this.container.clientWidth/this.container.clientHeight;
    const lakeView=place.id==='hussain-sagar'&&place.span>300;
    // The campus-wide frame is almost entirely woodland on a tall phone.
    // Frame the administration block and entrance instead.
    const site=citySiteById.get(place.id);
    const university=site?.id==='university-of-hyderabad'&&aspect<.8;
    const [x,z]=university?site.center:project(place.lon,lakeView?(aspect<.7?17.423:17.4207):place.lat);
    const area=expansionAt(x,z);
    // Selections may change the heading and framing, never the user’s tilt.
    const orientations:Record<string,number>={'secretariat':1.06,'charminar':.50,'mecca-masjid':.95,'birla-mandir':.65,'cyber-towers':.40,'durgam-bridge':-.44,'airport':.42,'begumpet-airport':.18,'central-secunderabad':secunderabadOverview.angle,'charminar-precinct':oldCityOverview.angle};
    const office=this.officeById.get(place.id);
    const detailed=railStationById.get(place.id);
    const metro=this.metroDetails.get(place.id)?.station;
    const metroAngle=metro?.platforms?.[0]?.heading;
    const facade=facadeViews[place.id];
    const angle=orient?(facade?.angle??site?.angle??place.angle??detailed?.angle??orientations[place.id]
      ??(metroAngle!==undefined?metroAngle+.88:office?office.rotation+.64:undefined)):undefined;
    const exteriorLake=reservoirSpan(place.id,aspect,angle??this.controls.getAzimuthalAngle(),this.controls.getPolarAngle());
    const exhibit=place.model==='airshow';
    const frontage=orient?focusFrontage(place.id,this.container.clientWidth,this.container.clientHeight):undefined;
    const span=frontage?Math.max(frontage[2],frontage[3]/aspect):exhibit?Math.max(place.span,11/aspect):lakeView?Math.max(place.span,380/aspect):exteriorLake?Math.max(place.span,exteriorLake)
      :place.id==='hakimpet-airfield'?Math.max(place.span,253/aspect)
      :place.id==='begumpet-airport'?Math.max(place.span,350/aspect)
      :place.id==='central-secunderabad'?Math.max(place.span,175/aspect)
      :place.id==='charminar-precinct'?Math.max(place.span,120/aspect)
      :place.id==='iit-hyderabad'?Math.max(place.span,32/aspect)
      :university?Math.min(75,framedSiteSpan(34,aspect))
      :site?framedSiteSpan(place.span,aspect)
      :detailed||metro?Math.max(place.span,place.span*.86/aspect)
      :area?Math.max(place.span,place.span*.76/aspect):place.span;
    const label=this.labelsById.get(place.id);
    // A close storefront selection may deliberately leave the roof pin off screen.
    const anchor=frontage?this.frontageAnchor(frontage):lakeView?undefined:label?.position;
    this.activePlace={id:place.id,exhibit,anchor:anchor??new T.Vector3(x,this.groundHeight(x,z),z),initialSpan:span,labelSpan:label?.max};
    this.nextTransitStatusAt=0;
    const display=label?.exhibit;
    this.flyTo(frontage?.[0]??x,frontage?.[1]??z,span,instant,angle,display?.position.y);
    this.requestArtwork(this.selectedArtworkSiteId,span);
  }

  private frontageAnchor([x,z]:readonly number[]){
    return new T.Vector3(x,this.groundHeight(x,z),z);
  }

  private requestArtwork(artworkSiteId:string|undefined,span:number,frame=span) {
    const detail=artworkSiteId?this.detailById.get(artworkSiteId):undefined;
    const range=detail?focusedDetailSpans(detail.near,detail.far,frame):undefined;
    this.requestedSite=detail&&range&&span<Math.max(detail.loadSpan,range[1])?detail:undefined;
    this.requestedRange=range;
    if(this.requestedSite?.loading&&this.detailWait){
      this.detailWait.resume();
      this.detailWait=undefined;
    }
    this.loadRequestedSite();
  }

  clearStationAccess() {
    const overlay=this.stationAccessOverlay;
    if(!overlay)return;
    for(const item of overlay.children){
      if(item instanceof T.Mesh)item.geometry.dispose();
    }
    for(const material of overlay.userData.materials as T.Material[])material.dispose();
    overlay.removeFromParent();
    this.stationAccessOverlay=undefined;
    this.needsRender=true;
  }

  showStationAccess(id:StationAccessId,geometry?:StationAccessGeometry) {
    const active=this.activePlace;
    if(!active||stationAccessIdFor(active.id)!==id)return false;
    this.clearStationAccess();
    if(!geometry)return true;
    const station=this.metroDetails.get(id)?.station;
    let points:T.Vector3[];
    if(geometry.kind==='platforms'){
      if(!station)return false;
      const platforms=stationPlatforms(station,this.metroRoutes);
      points=geometry.lines.flatMap(line=>{
        const platform=platforms.find(entry=>entry.line===line);
        if(!platform)return [];
        const [x,z]=platform.p;
        const level=this.elevationAt(x,z)+METRO_TRAIN_HEIGHT+metroTrackLift(line,x,z)+.21;
        return [new T.Vector3(x+.78*Math.cos(platform.heading),level,z+.78*Math.sin(platform.heading))];
      });
    }else if(geometry.kind==='walkway'){
      points=accessWalkPoints(geometry,this.elevationAt).map(([x,y,z])=>new T.Vector3(x,y+(geometry.roof??0)+.024,z));
    }else points=geometry.points.map(([x,z,height])=>new T.Vector3(x,this.elevationAt(x,z)+height,z));
    if(!points.length)return false;
    const overlay=new T.Group(),material=new T.MeshBasicMaterial({color:'#ffdc82',transparent:true,
      depthTest:geometry.kind==='walkway',depthWrite:false});
    overlay.name='station-access-overlay';
    overlay.userData.materials=[material];
    overlay.userData.station=id;
    if(geometry.kind==='walkway'&&points.length>1){
      const stroke=new T.MeshBasicMaterial({color:'#ffc65a',transparent:true,opacity:.9,depthWrite:false});
      overlay.userData.materials.push(stroke);
      const radius=geometry.breaks?.length||geometry.worldPath ? .081:.055;
      let start=0;
      for(const end of [...(geometry.breaks??[]),points.length]){
        if(end-start>1){
          const path=new T.CurvePath<T.Vector3>();
          for(let i=start+1;i<end;i++)path.add(new T.LineCurve3(points[i-1],points[i]));
          const line=new T.Mesh(new T.TubeGeometry(path,(end-start)*4,radius,6,false),stroke);
          line.renderOrder=80;
          overlay.add(line);
        }
        start=end;
      }
    }
    const last=points[points.length-1];
    const pins=geometry.kind==='walkway'?(points[0].equals(last)?[points[0]]:[points[0],last]):points;
    for(const [index,point] of pins.entries()){
      const shape=geometry.kind==='entrances'&&index===1
        ?new T.OctahedronGeometry(.26):new T.SphereGeometry(.21,12,8);
      const pin=new T.Mesh(shape,material);
      pin.position.copy(point);
      pin.renderOrder=81;
      overlay.add(pin);
    }
    this.root.add(overlay);
    this.stationAccessOverlay=overlay;
    const close=geometry.kind==='walkway'||geometry.kind==='entrances';
    const bounds=new T.Box3().setFromPoints(points);
    if(!close)bounds.expandByPoint(active.anchor);
    const extent=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3());
    const aspect=Math.max(.25,this.container.clientWidth/Math.max(1,this.container.clientHeight));
    let span=close
      ?Math.max(20,(Math.hypot(extent.x,extent.z)*1.2+10)/Math.min(1,aspect))
      :Math.max(active.initialSpan,(Math.max(extent.x,extent.z)*1.5+10)/Math.min(1,aspect));
    let angle:number|undefined;
    if(geometry.kind==='walkway'&&(geometry.breaks||geometry.worldPath)&&aspect<1){
      const first=points[0],view=this.getOrientation(),bearing=Math.atan2(last.x-first.x,last.z-first.z);
      const turn=Math.atan2(Math.sin(2*(bearing-view.angle)),Math.cos(2*(bearing-view.angle)))*.5;
      angle=view.angle+turn;
      const right=new T.Vector3(Math.cos(angle),0,-Math.sin(angle));
      const up=new T.Vector3(-Math.sin(angle)*Math.cos(view.polar),Math.sin(view.polar),-Math.cos(angle)*Math.cos(view.polar));
      const x=right.dot(center),y=up.dot(center);
      const width=Math.max(...points.map(point=>Math.abs(right.dot(point)-x)));
      const height=Math.max(...points.map(point=>Math.abs(up.dot(point)-y)));
      span=Math.max(20,2.2*Math.max(width/aspect,height/this.detailVisibleFraction)+8);
    }
    active.accessView={anchor:center,span};
    this.flyTo(center.x,center.z,span,false,angle);
    return true;
  }

  private focusAircraft(flight:AircraftSelection) {
    this.clearPlaceSelection();
    this.releaseTrain();
    this.awaitingAircraft=false;
    this.beforeAircraft??=this.getView();
    this.trackedFlight=flight.id;
    this.nextTransitStatusAt=0;
    this.controls.enablePan=false;
    this.controls.zoomToCursor=false;
    this.selected='aircraft';
    const {x,y,z}=flight.position;
    this.flyTo(x,z,flight.focusSpan??(flight.ground?37:28),false,undefined,y);
    this.onAircraftSelect(flight);
  }
  private moveCameraTarget(target:T.Vector3) {
    if(target.distanceToSquared(this.controls.target)<1e-10)return false;
    this.camera.position.add(this.cameraDirection.copy(target).sub(this.controls.target));
    this.controls.target.copy(target);
    return true;
  }
  private finishAircraftFocus() {
    const pending=this.animation;
    if(!this.trackedFlight||!pending)return;
    this.animation=undefined;
    if(pending.from.equals(pending.to))return;
    this.camera.zoom=pending.toZoom;
    this.camera.updateProjectionMatrix();
    const flight=this.liveFlights.getAircraft(this.trackedFlight);
    if(flight)this.moveCameraTarget(flight.position);
    this.controls.update();
    this.camera.updateMatrixWorld();
    this.needsRender=true;
  }
  private cameraIntent=0;
  private cancelCamera(){
    this.cameraIntent++;
    const arrival=this.animation?.arrival;
    this.animation=undefined;
    if(arrival){
      // The opening screen owns input until its completion callback runs.
      // A replacement flight must release it even before the first draw.
      this.clouds.setArrival(1);
      arrival.done();
    }
  }
  flyTo(x:number,z:number,span:number,instant=false,angle?:number,targetY=this.groundHeight(x,z),polar?:number,duration?:number,arrival?:CameraArrival) {
    this.cancelCamera();
    this.gestureZoom=undefined;
    this.touchMoves.length=0;
    this.needsRender=true;
    if(span<180){
      this.tiles.prefetch(x,z);
      this.regionalRoadPreparation?.prefetch(x,z);
      this.railwayPreparation?.prefetch(x,z);
    }
    const toPolar=polar===undefined?undefined:clampMapPolar(polar);
    const target=new T.Vector3(x,targetY,z),zoom=T.MathUtils.clamp((this.camera.top-this.camera.bottom)/span,this.controls.minZoom,this.controls.maxZoom);
    if(instant||this.motionQuery.matches){
      this.animation=undefined;
      this.camera.position.add(target.clone().sub(this.controls.target));
      this.controls.target.copy(target);
      if(angle!==undefined||toPolar!==undefined)this.setOrientation(angle,toPolar);
      this.camera.zoom=zoom;this.camera.updateProjectionMatrix();this.controls.update();this.onView();
      arrival?.done();
    }else {
      const fromAngle=angle===undefined?undefined:this.controls.getAzimuthalAngle();
      const turn=angle!==undefined&&fromAngle!==undefined?angle-fromAngle:undefined;
      const angleDelta=turn===undefined?undefined:Math.atan2(Math.sin(turn),Math.cos(turn));
      const fromPolar=toPolar===undefined?undefined:this.controls.getPolarAngle();
      // Nearby selections need little travel time. Preserve explicit timed arrivals.
      const travel=this.controls.target.distanceTo(target)/Math.max(1,this.getSpan());
      const zoomSteps=Math.abs(Math.log2(zoom/this.camera.zoom));
      duration??=540+Math.min(510,travel*270+zoomSteps*100+Math.abs(angleDelta??0)*92);
      this.animation={from:this.controls.target.clone(),to:target,fromZoom:this.camera.zoom,toZoom:zoom,
        start:performance.now(),duration,fromAngle,angleDelta,fromPolar,toPolar,arrival};
    }
  }
  private overviewFrame() {
    const [west,north,east,south]=this.regionalBounds;
    const aspect=this.container.clientWidth/Math.max(1,this.container.clientHeight);
    const span=Math.min(maxMapSpan,Math.max(4200,(east-west+340)/Math.max(.2,aspect),
      (south-north)*Math.cos(ISOMETRIC_POLAR)+400));
    return {x:(west+east)/2,z:(north+south)/2,span};
  }
  prepareIntroduction() {
    const frame=this.overviewFrame(),span=this.getSpan();
    const {x,y,z}=this.controls.target,{angle,polar}=this.getOrientation();
    const duration=3600;
    return {
      duration,
      play:(ready:()=>void,done:()=>void)=>{
        if(this.motionQuery.matches){done();return;}
        this.clouds.setArrival(0,angle);
        this.flyTo(frame.x,frame.z,Math.max(span,frame.span),true,angle,undefined,polar);
        this.flyTo(x,z,span,false,undefined,y,undefined,duration,{ready,done});
      },
      skip:()=>{
        this.clouds.setArrival(1);
        this.flyTo(x,z,span,true,angle,y,polar);
      },
    };
  }
  overview() {
    this.clearPlaceSelection();
    this.releaseAircraft();
    this.releaseTrain();
    if(this.transportFocus!=='aircraft')this.awaitingAircraft=false;
    const {x,z,span}=this.overviewFrame();
    this.selected='overview';this.labelsDirty=true;
    this.flyTo(x,z,span,false,0,undefined,ISOMETRIC_POLAR);
  }
  applySelectedRoute(id:string,route:import('./flight-route').FlightRoute){
    this.liveFlights.applySelectedRoute(id,route);
  }

  frameAircraft(bounds=this.liveFlights.airspaceBounds()) {
    this.awaitingAircraft=!bounds;
    if(!bounds){
      this.overview();
      return;
    }
    this.clearPlaceSelection();
    this.releaseAircraft();
    this.releaseTrain();
    const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
    const [west,north,east,south]=this.data.meta.bounds;
    const x=T.MathUtils.clamp(center.x,west,east),z=T.MathUtils.clamp(center.z,north,south);
    const aspect=Math.max(.2,this.container.clientWidth/Math.max(1,this.container.clientHeight));
    const span=Math.max(1450,(size.x+Math.abs(x-center.x)*2+480)/aspect,
      (size.z+Math.abs(z-center.z)*2)*.75+Math.max(0,bounds.max.y)*1.7+640);
    this.selected='overview';
    this.labelsDirty=true;
    this.flyTo(x,z,span,false,0,undefined,ISOMETRIC_POLAR);
  }
  private get targetHeading() {
    const {fromAngle,angleDelta}=this.animation??{};
    return fromAngle===undefined?this.controls.getAzimuthalAngle():fromAngle+(angleDelta??0);
  }
  private adjustCamera(factor=1, angle=this.targetHeading, polar=this.animation?.toPolar) {
    const pending=this.animation,{x,y,z}=pending?.to??this.controls.target;
    const zoom=(pending?.toZoom??this.camera.zoom)*factor;
    const remaining=pending?pending.start+pending.duration-performance.now():0;
    this.flyTo(x,z,(this.camera.top-this.camera.bottom)/zoom,false,angle,y,polar,Math.max(320,remaining));
  }
  zoom(factor:number) {this.adjustCamera(factor);}
  pan(dx:number,dz:number) {
    if(this.trackedFlight)return;
    this.releaseTrain();
    this.releaseBus();
    this.cancelCamera();const s=this.getSpan()*.08,d=new T.Vector3(dx*s,0,dz*s);this.camera.position.add(d);this.controls.target.add(d);this.constrain();this.onView();
  }
  rotate() {this.adjustCamera(1,this.targetHeading+Math.PI/4);}
  private setOrientation(angle?:number,polar?:number) {
    const offset=this.camera.position.clone().sub(this.controls.target);
    const orbit=new T.Spherical().setFromVector3(offset);
    if(angle!==undefined)orbit.theta=angle;
    orbit.phi=clampMapPolar(polar??orbit.phi);
    this.camera.position.copy(this.controls.target).add(offset.setFromSpherical(orbit));
  }
  north() {this.adjustCamera(1,0,ISOMETRIC_POLAR);}
  setLayer(layer:string,enabled:boolean) {
    if(!(layer in this.layerState))return;
    this.layerState[layer]=enabled;
    this.needsRender=true;
    if(layer==='labels'||layer==='stations')this.labelsDirty=true;
    if(layer==='trees'){
      for(const canopy of this.rgiaScenery?.children.filter(child=>child.name==='canopy')??[])canopy.visible=enabled;
      for(const {model} of this.loadedSites){
        const canopies=model?.userData.districtCanopies as T.Object3D[]|undefined;
        for(const canopy of canopies??[])canopy.visible=enabled;
      }
    }
    if(layer==='traffic'||layer==='boats'||layer==='trains')this.motion.setLayer(layer,enabled);
    if(layer==='boats')this.updateMooredBoats();
    if(layer==='trains'&&!enabled){this.releaseTrain();this.railPins.clear();}
    if(layer==='flights'&&this.transportFocus==='city')this.liveFlights.setEnabled(enabled);
    this.onView();
  }
  setTransportFocus(mode:TransportFocus) {
    if(this.transportFocus!==mode||mode==='city'){this.releaseAircraft();this.releaseTrain();}
    if(mode==='rail')this.buildTransitHighlights(mode);
    this.transportFocus=mode;
    this.labelControls=undefined;
    if(mode!=='aircraft')this.awaitingAircraft=false;
    this.motion.setFocus(this.groundFocus);
    if(mode==='metro'||mode==='aircraft'||mode==='bus')this.railPins.clear();
    this.buses?.hide();
    this.liveFlights.setFocus(mode==='aircraft');
    this.liveFlights.setEnabled(mode==='aircraft'||(mode==='city'&&this.layerState.flights));
    this.needsRender=true;
    this.labelsDirty=true;
    this.updateTransitStatus();
    this.onView();
  }
  frameMetro() {
    // The long Miyapur–LB Nagar axis fits vertically on phones. Preserve
    // the isometric tilt and measure the rotated routes in screen space.
    const {x:width,y:height}=this.viewportSize;
    const shortLandscape=height<=540&&width>height;
    const angle=shortLandscape?-Math.PI/6:width<height*.82?Math.PI/3:0;
    const c=Math.cos(angle),s=Math.sin(angle),tilt=Math.cos(ISOMETRIC_POLAR);
    const bounds=new T.Box2(),point=new T.Vector2();
    for(const route of this.transitData.routes){
      if(route.kind!=='metro')continue;
      for(const [x,z] of route.p)bounds.expandByPoint(point.set(c*x-s*z,(s*x+c*z)*tilt));
    }
    if(bounds.isEmpty())return;
    this.clearPlaceSelection();
    this.releaseAircraft();
    this.releaseTrain();
    const size=bounds.getSize(new T.Vector2()),center=bounds.getCenter(point);
    const left=32,right=left+(document.querySelector<HTMLElement>('.minimap-frame')?.offsetWidth??0);
    const top=shortLandscape?86:98,bottom=shortLandscape?122:this.mobileViewport?168:112;
    const span=height*Math.max(size.x/Math.max(160,width-left-right),size.y/Math.max(120,height-top-bottom));
    const u=center.x+(right-left)*span/(2*height),v=(center.y+(bottom-top)*span/(2*height))/tilt;
    this.selected='metro-network';
    this.labelsDirty=true;
    this.flyTo(c*u+s*v,c*v-s*u,span,false,angle,undefined,ISOMETRIC_POLAR);
  }
  private buses?:Awaited<ReturnType<typeof import('./bus-layer').createBusLayer>>;
  private loadingBuses?:Promise<void>;
  private busUnavailable=false;
  onBusStop:(stop:NonNullable<ReturnType<NonNullable<City['buses']>['pickStop']>>)=>void=()=>{};
  onBusDetails:(details?:import('./bus-layer').BusDetails)=>void=()=>{};
  releaseBus(){
    if(this.buses?.tracking)this.labelsDirty=true;
    this.buses?.release();
  }
  private passengers?:import('./passenger-activity').PassengerActivity;
  private loadingPassengers=false;
  private passengerFrame(span:number){
    if(!this.passengers){
      if(span<72&&!this.loadingPassengers){
        this.loadingPassengers=true;
        void import('./passenger-activity').then(async({PassengerActivity})=>{
          if(this.disposed)return;
          const people=new PassengerActivity();
          this.root.add(people.group,people.street.group,people.drawing.group);
          // Warm the actual instanced variant before the first group of
          // people becomes visible. The root owns disposal while linking.
          const ready=this.preparePrograms(people.group);
          if(ready)await ready;
          if(this.disposed)return;
          this.passengers=people;
          this.needsRender=true;
        }).catch(error=>console.warn('Passenger activity unavailable',error));
      }
      return;
    }
    const people=this.passengers;
    if(!people.begin(this.simTime,this.camera,this.mobileViewport,span,this.paused,this.motion.transportTime))return;
    if(this.airportLandside?.visible)people.walks(this.airportLandside);
    if(this.liveFlights.apron?.group.visible)this.liveFlights.apron.passengers(people);
    if(this.metroModels.visible){
      for(const {coverage,model} of this.metroDetails.values())if(model&&coverage.value>.92)people.walks(model);
    }
    for(const {model,coverage} of this.loadedSites)if(model&&coverage.value>.92)people.walks(model);
    return people;
  }

  private readonly heldAtCrossing:import('./bus-clearance').CrossingHold=(x,z,dx,dz,half,newcomer,y)=>
    this.levelCrossings.blocks(x,z,dx,dz,half,newcomer)||this.roadSignals.blocks(x,z,dx,dz,half,newcomer,y);
  // Districts stream and fade independently. The lookup uses the existing
  // numeric region grid, without searching meshes or allocating a tile key.
  private readonly roadCoverageAt=(x:number,z:number)=>
    pavementCoverage(this.tiles.at(x,z)?.object);
  private roadsReady(span:number){
    if(span>=180)return true;
    const {x,z}=this.controls.target;
    if(this.regionalRoadPreparation?.waitingAt(x,z))return false;
    const district=this.tiles.at(x,z);
    if(!district)return true;
    if(district.retryAt)return false;
    const style=district.object?.userData.style as TileStyle|undefined;
    return !!district.object?.parent&&!!style&&style.roads.streets.value>.7;
  }
  private positionBuses(span:number,passengers?:import('./passenger-activity').PassengerActivity){
    const {x,y}=this.viewportSize;
    if(!this.buses||this.busUnavailable)return;
    // A missing road tile during a fly-to hides the bus, not its selection.
    if(!this.motion.roadsReady){
      if(this.buses.group.visible)this.buses.hide(true);
      return;
    }
    try{
      this.buses.update(this.motion.transportTime,this.camera,x,y,span,this.trainLabelObstacles,this.controls.target,this.mode==='night',this.paused,this.motion.streetOccupancy,passengers,this.heldAtCrossing,this.motion.roadCoverageAt);
    }catch(error){
      // Three's animation loop will stop scheduling frames if an optional
      // layer throws. Keep camera input and the other transport modes alive.
      this.busUnavailable=true;
      this.buses.hide();
      this.updateTransitStatus();
      console.error('Bus layer paused',error);
    }
  }
  private southernBuses=false;
  private loadBuses(southOnly=false):Promise<void>{
    if(this.buses&&(!this.southernBuses||southOnly))return Promise.resolve();
    if(this.loadingBuses)return this.loadingBuses;
    return this.loadingBuses=import('./bus-layer').then(async({createBusLayer,loadBusNetwork})=>{
      const network=await loadBusNetwork(southOnly);
      if(this.disposed)return;
      const previous=this.buses;
      const next=await createBusLayer(network,this.labelRoot,this.roadHeightAt,this.roadClearanceAt,(x,z)=>{
        this.clearPlaceSelection();
        this.releaseTrain();
        this.releaseAircraft();
        this.flyTo(x,z,Math.min(this.getSpan(),14));
      },details=>{
        this.labelsDirty=true;
        this.updateTransitStatus();
        this.onBusDetails(details);
      },group=>this.preparePrograms(group,()=>undefined),
      (x,z,dx,dz)=>this.tiles.at(x,z)?.object?.userData.kerb?.(x,z,dx,dz),this.elevationAt);
      if(this.disposed){next.dispose();disposeTile(next.group);return;}
      if(previous){
        next.resume(previous.selection);
        previous.dispose(true);
        previous.group.removeFromParent();
        disposeTile(previous.group);
      }
      this.buses=next;
      this.southernBuses=southOnly;
      this.scene.add(next.group);
      this.nextTransitStatusAt=0;
      this.needsRender=true;
    }).catch(error=>{
      this.busUnavailable=true;
      console.warn('Bus routes unavailable',error);
      this.updateTransitStatus();
    }).finally(()=>{this.loadingBuses=undefined;});
  }
  async frameBus(){
    this.clearPlaceSelection();
    this.selected='bus-network';
    if(this.busUnavailable){this.busUnavailable=false;if(!this.buses)this.loadingBuses=undefined;}
    // Stop the previous flight now. A newer camera action wins while the
    // timetable downloads, even if a pan left the zoom unchanged.
    this.cancelCamera();
    this.releaseBus();
    this.gestureZoom=undefined;
    const intent=this.cameraIntent;
    const loading=this.loadBuses();
    await loading;
    if(this.southernBuses&&!this.busUnavailable)await this.loadBuses();
    if(this.cameraIntent!==intent||this.gestureZoom)return;
    if(!this.buses||this.transportFocus!=='bus'||this.disposed)return;
    const {bounds}=this.buses;
    const center=bounds.getCenter(new T.Vector2()),size=bounds.getSize(new T.Vector2());
    const aspect=this.viewportSize.x/Math.max(this.viewportSize.y,1);
    this.flyTo(center.x,center.y,Math.max((size.x+80)/aspect,size.y+120),false,0,undefined,ISOMETRIC_POLAR);
  }

  frameRail() {
    const {bounds}=this.transitHighlights.rail;
    if(bounds.isEmpty())return;
    this.clearPlaceSelection();
    this.releaseAircraft();
    this.releaseTrain();
    const center=bounds.getCenter(new T.Vector2()),size=bounds.getSize(new T.Vector2());
    const aspect=Math.max(.2,this.viewportSize.x/Math.max(1,this.viewportSize.y));
    const span=Math.max((size.x+260)/aspect,(size.y+220)*.74,1150);
    this.selected='rail-network';
    this.labelsDirty=true;
    this.flyTo(center.x,center.y,span,false,0,undefined,ISOMETRIC_POLAR);
  }
  private statusMode():TransportFocus {
    if(this.transportFocus!=='city')return this.transportFocus;
    if(this.trackedFlight)return 'aircraft';
    if(this.trackedTrain!==undefined)return this.selected==='metro-train'?'metro':'rail';
    if(this.buses?.selection)return 'bus';
    const id=this.activePlace?.id;
    if(!id)return 'city';
    if(id==='airport'||id==='begumpet-airport'||id==='hakimpet-airfield')return 'aircraft';
    if(this.metroDetails.has(id))return 'metro';
    if(this.stationPlaces.has(id)||railStationById.has(id)||id==='nagalapalle-railway-station')return 'rail';
    return busSites.has(id)?'bus':'city';
  }

  private updateTransitStatus() {
    const label=this.transitStatus??=document.querySelector<HTMLElement>('#transport-status')??undefined;
    if(!label)return;
    const mode=this.statusMode();
    let text:string,tooltip:string|undefined;
    if(mode==='bus'&&this.transportFocus==='city'&&this.buses?.selection){
      const {route}=this.buses.selection;
      const stops=route.stops.length-Number(route.parkAfterArrival);
      text=(route.pushpak?'Pushpak ':'TGSRTC ')+route.number+' · '+stops+' stops · 2026 timetable';
    }else if(mode==='bus'){
      if(this.busUnavailable)text='TGSRTC · Routes unavailable';
      else if(this.transportFocus==='city'&&!this.buses?.status)text='TGSRTC · 2026 timetable';
      else if(this.southernBuses||!this.buses?.status)text='TGSRTC · Loading routes…';
      else text=this.buses.status;
    }else if(mode==='metro'){
      const {available,active,nextDepartureAt}=this.motion.getMetroStatus();
      const count=active+' '+(active===1?'train':'trains');
      text=this.motion.metroSummary+' · '+(available?count+' · 2026 timetable':'timetable unavailable · demo trains');
      if(nextDepartureAt)tooltip=text+' · Next departure '+metroClock.format(nextDepartureAt)+' IST';
    }else if(mode==='rail'){
      const {express,mmts,timetableLabel}=this.motion.getRailwayCounts(this.simTime);
      const schedule=timetableLabel??'MMTS simulation';
      text=[`${express} mainline ${express===1?'train':'trains'}`,
        `${mmts} MMTS ${mmts===1?'train':'trains'}`,schedule].join(' \u2022 ');
    }else if(mode==='aircraft'){
      text=this.transportFocus==='city'&&!this.layerState.flights?'ADS-B · Aircraft layer off':this.flightStatus||'Checking ADS-B…';
    }else text=this.citySummary;
    if(label.textContent!==text){
      label.setAttribute('aria-live',mode==='city'||mode==='aircraft'?'off':'polite');
      label.textContent=text;
      label.dataset.tip=tooltip??text;
      label.hidden=!text;
    }
  }
  setMetroTimetable(timetable?:MetroTimetable) {
    this.motion.setMetroTimetable(timetable);
    this.updateTransitStatus();
    this.needsRender=true;
  }
  setMmtsTimetable(timetable:MetroTimetable) {
    this.motion.setMmtsTimetable(timetable);
    this.updateTransitStatus();
    this.needsRender=true;
  }
  setTime(mode:TimeMode) {
    this.setSolarLighting(solarLighting(mode),true);
  }

  private updateMooredBoats(){
    for(const model of this.siteModels.children)setMooredBoats(model,this.motion.boatHours,this.layerState.boats);
  }

  private updateVenue(model:T.Object3D){
    const phase=venuePhase(model.name,this.venueMinutes);
    if(!phase||phase===model.userData.venuePhase)return;
    model.userData.venuePhase=phase;
    model.userData.venueClosed=phase==='closed';
    for(const prop of model.userData.operatingProps??[])prop.visible=phase!=='closed';
    setModelNight(model,this.mode==='night');
    this.needsRender=true;
  }

  setSolarLighting(light:SolarLighting,immediate=false) {
    if(this.venueMinutes!==light.venueMinutes){
      this.venueMinutes=light.venueMinutes;
      for(const model of this.siteModels.children)this.updateVenue(model);
    }
    const previous=this.motion.boatHours;
    this.motion.boatHours=light.boats;
    if(previous.sunUp!==light.boats.sunUp||previous.lumbini!==light.boats.lumbini){
      this.updateMooredBoats();
      this.needsRender=true;
    }
    if(light.mode!==this.mode){
      const wasDark=this.mode==='night';
      this.mode=light.mode;
      this.liveFlights.setLighting(light.mode);
      if(wasDark!==(light.mode==='night'))this.setNightLighting();
      document.documentElement.dataset.time=light.mode;
    }
    this.previousSun.blend(this.sunPaint,this.sunPaint,0);
    this.nextSun.set(light);
    this.paintTransition=performance.now();
    this.updateSolarPaint(this.paintTransition,immediate||this.motionQuery.matches);
  }

  private setNightLighting() {
    const mode=this.mode, dark=mode==='night';
    this.updateLandmarkLighting(this.getSpan());
    this.bridge.setNight(dark);
    this.districtWater.find(lake=>lake.profile.name==='Durgam Cheruvu')?.water?.mirror?.invalidate();
    this.railStationArtwork?.setRailStationNight(dark);
    if(this.begumpetTerminal)setAirportNight(this.begumpetTerminal,dark);
    if(this.airportGround)setAirportNight(this.airportGround,dark);
    if(this.airportLandside)setModelNight(this.airportLandside,dark);
    if(this.rgiaScenery)setModelNight(this.rgiaScenery,dark);
    this.rgiaCargo?.setNight(dark);
    this.airportService?.setNight(dark);
    this.begumpetService?.setNight(dark);
    setSiteNight(this.metroModels,mode==='night');
    this.tiles.forEachCached(tile=>{
      const streetscape=tile.getObjectByName('metro-streetscape');
      if(streetscape)setModelNight(streetscape,dark);
      for(const group of tile.children){
        const airport=group.userData.airportCampus;
        if(airport)setModelNight(airport,dark);
      }
    });
    setSiteNight(this.landmarks,dark);
    setSiteNight(this.siteModels,dark);
    setSiteNight(this.officeModels,dark);
    for(const scene of this.expansionScenes.values())scene.setTime(mode);
    for(const model of this.siteModels.children)
      for(const water of (model.userData.waterSurfaces??[]) as ReturnType<typeof createDistrictWater>[])water.setTime(mode);
    for(const lake of this.districtWater)lake.water?.setTime(mode);
  }

  private updateSolarPaint(time:number,immediate=false) {
    const amount=immediate?1:T.MathUtils.smoothstep(time-(this.paintTransition??time),0,680);
    const paint=this.sunPaint;
    paint.blend(this.previousSun,this.nextSun,amount);
    if(amount===1)this.paintTransition=undefined;
    this.needsRender=true;
    (this.scene.background as T.Color).copy(paint.background);
    this.haze.color.copy(paint.background);
    this.sun.color.copy(paint.sun);
    this.sun.position.copy(paint.direction).multiplyScalar(900);
    this.sun.intensity=paint.power;
    const shadowReach=1/Math.tan(T.MathUtils.degToRad(Math.max(5,paint.altitude)));
    this.solarShadows.offset.value.set(-paint.solar.x, -paint.solar.y).multiplyScalar(shadowReach);
    this.sky.color.copy(paint.sky);
    this.sky.groundColor.copy(paint.ground);
    this.sky.intensity=paint.ambient;
    setPigmentDaylight(paint.solar.z);
    this.nightDetail.value=1-T.MathUtils.smoothstep(paint.altitude,-8,1);
    this.water.solar.value=paint.solar;
    paintWaterColor(this.water.material.color,paint.solar);
    for(const scene of this.expansionScenes.values())scene.setSolar(paint.solar);
    this.renderer.toneMappingExposure=paint.exposure;
    this.clouds.color.value.copy(paint.clouds);
    this.clouds.sky.value.copy(paint.background);
  }
  private updateSolarShadows() {
    // The projection is baked into tile attributes. Only the sun and the
    // projected size of a block should influence its shadow during navigation.
    const reach=1-T.MathUtils.smoothstep(this.sceneSpan,440,830);
    const strength=this.sunPaint.shadow*(.32+this.sunPaint.solar.w*.055)*reach;
    const visible=strength>.002;
    if(visible!==this.solarShadowsVisible){
      this.solarShadowsVisible=visible;
      for(const shade of this.solarShadowMaterials)shade.visible=visible;
    }
    this.solarShadows.strength.value=visible?strength:0;
  }
  getView() {
    const [lon,lat]=unproject(this.controls.target.x,this.controls.target.z);
    const focus=this.transportFocus==='city'?undefined:this.transportFocus;
    const stable=this.beforeAircraft??{lon,lat,span:this.getSpan(),...this.getOrientation(),place:this.activePlace?.exhibit?'overview':this.selected};
    return{...stable,focus,time:this.mode,layers:{...this.layerState}};
  }
  restore(view:{lon:number;lat:number;span:number;angle?:number;polar?:number;place?:string}) {
    this.releaseAircraft();
    this.releaseTrain();
    this.clearPlaceSelection();
    this.selected=view.place??this.selected;
    this.labelsDirty=true;
    const[x,z]=project(view.lon,view.lat);
    const label=view.place?this.labelsById.get(view.place):undefined;
    const place=label?.id&&(this.stationPlaces.get(label.id)??this.expansionPlaces.get(label.id)??placesById.get(label.id));
    if(label&&place){
      const frontage=focusFrontage(place.id,this.container.clientWidth,this.container.clientHeight);
      const anchor=frontage?this.frontageAnchor(frontage):label.position;
      this.activePlace={id:place.id,anchor,initialSpan:Math.max(place.span,view.span),labelSpan:label.max};
    }
    this.flyTo(x,z,view.span,true,view.angle,undefined,view.polar??ISOMETRIC_POLAR);
    const site=view.place?citySiteById.get(view.place):undefined;
    const frame=site?framedSiteSpan(site.span,this.container.clientWidth/this.container.clientHeight):0;
    this.requestArtwork(view.place?this.selectedArtworkSiteId:undefined,view.span,frame);
  }
  dispose() {
    this.waitingForDraw(0,false);
    if(this.roadTrafficTimer!==undefined)window.clearTimeout(this.roadTrafficTimer);
    this.detailWait?.resume();
    this.mapInputAbort.abort();
    window.clearTimeout(this.geometryTimer);
    if(this.geometryIdle!==undefined)window.cancelIdleCallback(this.geometryIdle);
    window.clearTimeout(this.begumpetArtworkTimer);
    this.begumpetArtwork?.return(undefined);
    this.regionalRoadPreparation?.dispose();
    this.railwayPreparation?.dispose();
    this.railDisplay.clear();
    this.crossingSurfaces?.dispose();
    this.crossingDetails?.dispose();
    window.clearTimeout(this.railDetailTimer);
    this.railDetailPlan=undefined;
    this.railDetailPreparation?.dispose();
    this.railHighlightPreparation?.near.dispose();
    this.railHighlightPreparation?.far.dispose();
    if(this.minimapFrame!==undefined)cancelAnimationFrame(this.minimapFrame);
    this.disposed=true;this.siteBuildAbort.abort();this.renderer.setAnimationLoop(null);this.tiles.dispose();this.buses?.dispose();this.liveFlights.dispose();this.controls.dispose();window.removeEventListener('resize',this.resize);document.removeEventListener('visibilitychange',this.visibility);this.motionQuery.removeEventListener('change',this.motionChange);
    this.siteNightField.dispose();
    this.regionalWater?.dispose();
    window.clearTimeout(this.expansionWake);
    for(const scene of this.expansionScenes.values())scene.dispose();
    const materials=new Set<T.Material>();
    this.scene.traverse(object=>{
      if(!(object instanceof T.Mesh||object instanceof T.Points||object instanceof T.LineSegments))return;
      object.geometry.dispose();
      if(object instanceof T.InstancedMesh)object.dispose();
      for(const material of Array.isArray(object.material)?object.material:[object.material])materials.add(material);
    });
    for(const lake of this.districtWater){
      materials.add(lake.base);
      if(lake.water){materials.add(lake.water.material);lake.water.dispose();}
    }
    const textures=new Set<T.Texture>();
    if(this.railDetailTexture)textures.add(this.railDetailTexture);
    for(const material of materials){
      if((material instanceof T.MeshStandardMaterial||material instanceof T.MeshBasicMaterial)&&material.map)textures.add(material.map);
      material.dispose();
    }
    for(const texture of textures)texture.dispose();
    for(const model of this.siteModels.children)
      for(const water of (model.userData.waterSurfaces??[]) as ReturnType<typeof createDistrictWater>[])water.dispose();
    this.water.material.dispose();this.clouds.dispose();this.renderer.dispose();this.focusBands.remove();this.labelRoot.remove();this.flightLabels.remove();this.railPins.dispose();this.renderer.domElement.remove();
  }
}
