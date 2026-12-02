import khajagudaMassing from './khajaguda-building-massing.json';
import { gachibowliSportsMassing, supersededGachibowliSportsFootprints } from './gachibowli-sports-places';
import type { LowerTankBundActivity } from './lower-tank-bund-activity';
import { hitexApproachMassing, supersededHitexApproachFootprints } from './hitex-approach-places';
import westLandscapeSurvey from './west-landscape-survey.json';
import { clearsAdditionalCivicWalks } from './additional-civic-layout';
import { clearsIndiraWalks } from './lower-tank-bund-paths';
import { clearsToyRail, healthwayContext, insideStepwellOpening, stepwellOpening } from './infrastructure-places';
import type { InfrastructureActivity } from './infrastructure-activity';
import { retiredIndustrialFootprints } from './industrial-landmark-places';
import { bhelWorksContext } from './workyard-places';
import { kukatpallyBlocks, kukatpallyMassing, supersededKukatpallyFootprints } from './kukatpally-places';
import { mahindraPavementCut } from './mahindra-campus-roads';
import { kmitPavementCut } from './kmit-grounds';
import { mahindraSurroundSites } from './mahindra-surrounds-places';
import { nizampetVillas } from './nizampet-places';
import { kotiAbidsContext } from './koti-abids-places';
import { musiContext } from './musi-places';
import { musiRoadDeck } from './musi-bridges';
import * as T from 'three';
import { facadeFor, facadeMaterial } from './building-art';
import { buildFeaturedBuilding } from './featured-buildings';
import { createStreetLights } from './street-lights';
import { secunderabadOverview } from './secunderabad-sites';
import { secunderabadBlocks } from './secunderabad-blocks';
import { secunderabadAdditions } from './secunderabad-additions';
import { oldCityOverview } from './old-city-places';
import { oldCityBlocks } from './old-city-blocks';
import { isCharminarPlazaRoad } from './charminar-pedestrian.mjs';
import { wonderlaCenter, wonderlaPark, wonderlaParking } from './wonderla-layout';
import { ecilStreets } from './ecil-area-places';
import { createHitecOffice, hitecOffices } from './hitec-offices';
import { createStationModels, stationPlatforms } from './station-models';
import { metroFootprintIds, metroFrontages, uppalIslandCenter } from './metro-station-data';
import { addMetroFrontage } from './metro-streetscape';
import { metroTrackLift } from './metro-track-height';
import { railStationById, railStationPoint, railStationSites, secunderabadStationPavementCut } from './rail-station-sites';
import { citySiteById, citySites, type CitySite } from './city-site-places';
import { skylineFootprints, supersededSkylineFootprints } from './skyline-site-places';
import { hitecFillFootprints, supersededHitecFootprints } from './hitec-fill-places';
import { clampMapPolar, ISOMETRIC_POLAR, MAX_MAP_POLAR, MIN_MAP_POLAR } from './map-camera.mjs';
import { busMassing } from './bus-places';
import { heritageMassing, supersededHeritageFootprints } from './heritage-district-places';
import { districtMassing } from './district-places';
import { hitexGrounds, supersededVenueFootprints, venueMassing } from './venue-places';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { labelOrder, officeDetailSpans, placeLeftView, siteBuildPriority, siteDetailSpans, siteImportance, siteLabelSpan, zoomTier } from './site-prominence.mjs';
import { setModelNight, setSiteNight, SiteArt, type Ring, type SiteLightAnchor } from './site-model-kit';
import { airportLightAnchors, createApronService, setAirportNight } from './airport-service';
import { createRgiaPavement, setAirportPavementLighting } from './airport-pavement';
import { begumpetCoversBuilding, begumpetFlightField, begumpetServiceField, createBegumpetPavement, createBegumpetTerminal } from './begumpet-airport';
import { createDurgamBridge, createSanjeevaiahFlag } from './civic-structures';
import { MapControls } from 'three/addons/controls/MapControls.js';
import { bindMapTouch, type TouchFrame } from './map-touch';
import { project, unproject, seededRandom, pointInPolygon } from './geo.mjs';
import { places, neighbourhoods, stationPlace, type Place } from './places';
import { CityMotion, METRO_TRAIN_HEIGHT, RAIL_TRAIN_HEIGHT } from './motion';
import { buffer, polygon, strip, flatMesh, drawRoads, roadSurfaceLift, drawWaterDetails, createWater, regionalRoadBatches, type RoadDetail } from './map-geometry';
import { supersededRaidurgDetailFootprints } from './raidurg-development-places';
import { retiredBanjaraHotelFootprints, westernStreetscapeFootprints } from './western-streetscape-places';
import { RegionTiles, type Region, type Tile, type Building, type BuildingManifest, type Road } from './region';
import type { TerrainField } from './terrain';
import { createCloudBank } from './clouds';
import { createTerrainArt } from './terrain-art';
import { alignHyderabadFlyovers, indexRoadMarkings } from './hyderabad-flyovers.mjs';
import { lbNagarRoadDepth } from './lb-nagar-roads.mjs';
import { createRoadGrades, fitParallelRoads, isMainRoad } from './road-layout.mjs';
import { RoadClearance } from './road-clearance';
import { drawLocalLand, drawSecondaryAirfields } from './terrain-detail';
import { airportTerminalContains, createAirportTerminals, createLandmarks, landmarkFootprintRadius, landmarkSiteData, surveyedLandmarks, rgiaForecourtFootprintId } from './landmarks';
import { LiveFlights, type AircraftSelection, type MetroTimetable } from './live-transport';
import type { Airport, MapPoint, Route, Station, TransitData, TransitKind, TransportFocus } from './transit-data';

export type TimeMode='day'|'sunset'|'night';
export type { TransportFocus } from './transit-data';
type MapTarget={box:T.Box3;place:Place;visible:()=>boolean;mesh?:T.Object3D};
type Label={element:HTMLElement;position:T.Vector3;priority:boolean;id?:string;min?:number;max?:number;w:number;regionRank?:number;station?:'metro'|'rail';requiredSite?:SiteDetail};
type SiteDetail={site:CitySite;near:number;far:number;loadSpan:number;coverage:SiteCoverage;model?:T.Group};
type MetroDetail={station:Station;coverage:SiteCoverage;model?:T.Group};
type CameraArrival={ready?:()=>void;done:()=>void};
type TileStyle={streets:T.Group;roads:RoadDetail;buildings:SiteCoverage;mass:T.Group;trees:T.Group;lights:T.Group;start:number};
const random=seededRandom(16021991);
const dummy=new T.Object3D();
const palette=['#beb7b1','#acb9b5','#c8bbac','#b7bead','#d0c6b5','#bb9d8d','#b7b6ba','#b7b8a8'];
const landmarkMassing=[...skylineFootprints,...hitecFillFootprints,...heritageMassing,...districtMassing,...venueMassing,...busMassing,...kukatpallyMassing,...westernStreetscapeFootprints,...hitexApproachMassing,...gachibowliSportsMassing,
  ...khajagudaMassing.buildings as {tilePoint:MapPoint;building:Building}[]];
const customSites=[...citySites,...secunderabadBlocks,...secunderabadAdditions,...oldCityBlocks,...musiContext,...kotiAbidsContext,...nizampetVillas,...mahindraSurroundSites,...kukatpallyBlocks,...bhelWorksContext,hitexGrounds,...healthwayContext,ecilStreets];
const replacedFootprints=new Set([...supersededSkylineFootprints,...supersededHitecFootprints,...supersededHeritageFootprints,...supersededVenueFootprints,...supersededHitexApproachFootprints,...supersededGachibowliSportsFootprints,
  ...khajagudaMassing.retired,...supersededKukatpallyFootprints,...retiredIndustrialFootprints,...retiredBanjaraHotelFootprints,...supersededRaidurgDetailFootprints]);
const metroClock=new Intl.DateTimeFormat('en-IN',{hour:'numeric',minute:'2-digit',timeZone:'Asia/Kolkata'});
const openSiteGrounds=new Set(['Gen Krishna Rao Parade Ground','Gymkhana Grounds','Nehru Zoological Park','Rajiv Gandhi International Cricket Stadium','Lal Bahadur Shastri Stadium','NTR Stadium','GMC Balayogi Athletic Stadium']);
const majorDistricts=new Set(['secunderabad','patancheru','kukatpally','gachibowli','kondapur','narsingi','uppal','lb nagar','hayathnagar','shamshabad','alwal','cherlapally','old city','hitec city','golconda','rajendranagar']);

export class City {
  readonly scene=new T.Scene();
  readonly camera=new T.OrthographicCamera(-400,400,300,-300,1,25000);
  readonly renderer:T.WebGLRenderer;
  readonly controls:MapControls;
  readonly root:T.Group=new T.Group();
  readonly labelRoot:HTMLElement;
  readonly minimap:HTMLCanvasElement;
  private labels:Label[]=[];
  private sortedLabels:Label[]=[];
  private labelSelection='';
  private labelZoomTier=-1;
  private readonly projectedLabel=new T.Vector3();
  private metroStatus?:HTMLElement;
  private tiles:RegionTiles;
  private motion:CityMotion;
  private liveFlights:LiveFlights;
  private tracks=new T.Group();
  private readonly transitHighlights={
    metro:{near:new T.Group(),far:new T.Group(),bounds:new T.Box2()},
    rail:{near:new T.Group(),far:new T.Group(),bounds:new T.Box2()},
  };
  private treesClearOf:T.Box3[]=[];
  private landmarks=new T.Group();
  private replaceBuildings:{x:number;z:number;r:number}[]=[];
  private readonly landmarkFootprints=new Set<string>([
    ...Object.values(surveyedLandmarks).flatMap(site=>site.footprintIds),
    ...railStationSites.flatMap(site=>site.footprintIds),
    ...metroFootprintIds,rgiaForecourtFootprintId,'d23911d9-a3cd-43c7-847b-04232c16bc84',
  ]);
  private flightLabels:HTMLElement;
  private transportFocus:TransportFocus='city';
  private readonly regionRoads=new T.Group();
  private pendingRoads:ReturnType<typeof regionalRoadBatches>=[];
  private readonly roadFrustum=new T.Frustum();
  private readonly roadProjection=new T.Matrix4();
  private detailedWater=new T.Group();
  private bridge:ReturnType<typeof createDurgamBridge>;
  private readonly roadGradeAt:ReturnType<typeof createRoadGrades>;
  private readonly roadMarkings:Map<string, Road[]>;
  private readonly roadWidth:ReturnType<typeof fitParallelRoads>;
  private flag:ReturnType<typeof createSanjeevaiahFlag>;
  private readonly elevationAt=(x:number,z:number)=>this.terrain.sampleSurface(x,z);
  private readonly roadCut=(road:Road)=>{
    if(road.y===1&&road.k==='secondary')return (x:number,z:number)=>this.bridge.coversRoad(x,z);
    const [x,z]=stepwellOpening.center;
    if(!road.y&&road.p.some(([a,b])=>Math.abs(a-x)<5&&Math.abs(b-z)<4))return insideStepwellOpening;
    return kmitPavementCut(road)??mahindraPavementCut(road)??secunderabadStationPavementCut(road);
  };
  private readonly roadHeightAt=(x:number,z:number,road:{p:readonly (readonly number[])[];k?:string;y?:number;profile?:string})=>{
    const terrain=this.elevationAt(x,z)+this.roadGradeAt(x,z,road)+roadSurfaceLift(road);
    if(road.profile==='lb-nagar-underpass')return terrain+lbNagarRoadDepth(x,z);
    const musi=musiRoadDeck(x,z,road.k,road.y,this.elevationAt);
    if(musi!==undefined)return musi;
    if(road.y!==1||road.k!=='secondary')return terrain;
    const deck=this.bridge.deckHeightAt(x,z);
    if(deck!==undefined)return deck+.012;
    const approach=this.bridge.approachAt(x,z);
    return approach?T.MathUtils.lerp(terrain,approach.height,approach.mix):terrain;
  };
  private readonly roadClearanceAt=(x:number,z:number,y:number,range:number)=>{
    const current=this.tiles.at(x,z);
    if(!current?.object)return 0;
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
  private sceneSpan=0;
  private labelsDirty=true;
  private readonly cameraDirection=new T.Vector3();
  private readonly cameraTarget=new T.Vector3();
  private water=createWater();
  private facadeDetail={value:0};
  private nightDetail={value:0};
  private airport:Airport;
  private transitData:TransitData;
  private stationModels?:T.Group;
  private metroModels=new T.Group();
  private metroDetails:Map<string,MetroDetail>;
  private metroRoutes:Map<string,Route>;
  private metroColors:Map<string,string>;
  private metroRequest?:Promise<void>;
  private metroRetryAt=0;
  private metroBlockCoverage:SiteCoverage={value:0};
  private railStations=new T.Group();
  private junctionWorks?:{station:T.Group;cranes:ReturnType<typeof import('./junction-cranes').createJunctionCraneMotion>};
  private railStationArtwork?:typeof import('./rail-station-models');
  private railStationRequest?:Promise<void>;
  private railStationRetryAt=0;
  private stationPlaces=new Map<string,Place>();
  private shufflePlaces:Place[]=[];
  private officeModels=new T.Group();
  private siteModels=new T.Group();
  private readonly siteDetails:SiteDetail[]=customSites.map(site=>{
    const [near,far]=siteDetailSpans(site);
    return {site,near,far,loadSpan:far+Math.min(50,far*.30),coverage:{value:0}};
  });
  private readonly officeDetails=hitecOffices.map(site=>({site,spans:officeDetailSpans(site),coverage:{value:0},model:undefined as T.Group|undefined}));
  private readonly siteFootprints=new Map([...this.siteDetails,...this.officeDetails]
    .flatMap(detail=>detail.site.footprintIds.map(id=>[id,detail] as const)));
  private readonly siteFootprintHeights=new Map([
    ...customSites.flatMap(site=>site.footprintHeights?.map((height,i)=>[site.footprintIds[i],height] as const)??[]),
    ...hitecOffices.flatMap(site=>site.footprintIds.map(id=>[id,site.height] as const)),
  ]);
  private siteArtwork?:typeof import('./city-site-models');
  private siteRequest?:Promise<void>;
  private airportLandside?:T.Group;
  private airportDetailRequest?:Promise<void>;
  private retryAirportDetailsAt=0;
  private busTerminals:{model:T.Group;activity:import('./bus-activity').BusActivity}[]=[];
  private ntrTrainStart=0;
  private lowerTankBundActivities:{model:T.Group;activity:LowerTankBundActivity}[]=[];
  private infrastructureActivities:{model:T.Group;activity:InfrastructureActivity}[]=[];
  private workyards:{model:T.Group;activity:NonNullable<import('./workyard-activity').WorkyardActivity>}[]=[];
  private zoo?:{model:T.Group;activity:ReturnType<typeof import('./zoo-activity').createZooActivity>};
  private uppalCricket?:{model:T.Group;activity:ReturnType<typeof import('./uppal-cricket').createUppalCricket>};
  private wonderla?:{model:T.Group;activity:ReturnType<typeof import('./wonderla-activity').createWonderlaActivity>};
  private toyTrainStart=0;
  private siteRetryAt=0;
  private siteBuildAbort=new AbortController();
  private officeById=new Map(hitecOffices.map(site=>[site.id,site]));
  private airportGround?:T.Group;
  private airportService?:ReturnType<typeof createApronService>;
  private readonly rgiaField:ReturnType<typeof createRgiaPavement>;
  private begumpetField:ReturnType<typeof createBegumpetPavement>;
  private begumpetTerminal:T.Group;
  private begumpetService?:ReturnType<typeof createApronService>;
  private mapTargets:MapTarget[]=[];
  private activePlace?:{id:string;anchor:T.Vector3;initialSpan:number;labelSpan?:number};
  onPlaceSelect:(place:Place)=>void=()=>{};
  onPlaceClear:()=>void=()=>{};
  onAircraftSelect:(flight:AircraftSelection)=>void=()=>{};
  onAircraftUpdate:(flight:AircraftSelection|undefined)=>void=()=>{};
  private trackedFlight?:string;
  private awaitingAircraft=false;
  private trackedTrain?:number;
  private trainFocusPoint=new T.Vector3();
  private beforeAircraftMode?:ReturnType<City['getView']>;
  private beforeAircraft?:{lon:number;lat:number;span:number;angle:number;polar:number;place:string};
  private lastAircraftDetails=0;
  private readonly aircraftFocusPoint=new T.Vector3();
  private siteLight=new T.PointLight('#ffc78b',0,30,2);
  private readonly landmarkLamps=Array.from({length:4},()=>new T.PointLight('#ffd4a0',0,4,2));
  private sun=new T.DirectionalLight('#f2f6ff',2.05);
  private sky=new T.HemisphereLight('#e4f0ff','#8d9694',1.35);
  private lastTime=0;
  private lastRender=0;
  private simTime=0;
  private onView:()=>void;
  private motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  private paused=this.motionQuery.matches;
  private disposed=false;
  private needsRender=true;
  private animation?:{from:T.Vector3;to:T.Vector3;fromZoom:number;toZoom:number;start:number;duration:number;fromAngle?:number;angleDelta?:number;fromPolar?:number;toPolar?:number;arrival?:CameraArrival};
  private waterOutline:number[][]=[];
  private mapBase?:HTMLCanvasElement;
  private airfields:{outline:number[][];minX:number;maxX:number;minZ:number;maxZ:number}[];
  private layerState:Record<string,boolean>={labels:true,traffic:true,boats:true,trees:true,trains:true,flights:true,stations:true};
  mode:TimeMode='day';
  selected='hussain-sagar';
  constructor(private container:HTMLElement,private data:Region,transit:TransitData,private terrain:TerrainField,private surveys:BuildingManifest|undefined,metroTimetable:MetroTimetable|undefined,onView:()=>void,drivable:Road[]=data.roads) {
    this.onView=onView;
    drivable=alignHyderabadFlyovers(drivable);
    this.roadMarkings=indexRoadMarkings(drivable,data.meta.tileSize);
    this.roadGradeAt=createRoadGrades(drivable);
    this.roadWidth=fitParallelRoads(drivable);
    this.airport=transit.airport;
    this.transitData=transit;
    this.metroRoutes=new Map(transit.routes.map(route=>[route.id,route]));
    this.metroColors=new Map(transit.routes.map(route=>[route.id,route.color]));
    this.metroDetails=new Map(transit.stations.filter(station=>station.kind==='metro')
      .map(station=>[station.id,{station,coverage:{value:0}}]));
    this.airfields=data.parks.filter(area=>area.k==='aerodrome').map(({p})=>({
      outline:p,minX:Math.min(...p.map(v=>v[0])),maxX:Math.max(...p.map(v=>v[0])),
      minZ:Math.min(...p.map(v=>v[1])),maxZ:Math.max(...p.map(v=>v[1])),
    }));
    this.renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
    this.renderer.setClearColor('#efece2');
    this.renderer.outputColorSpace=T.SRGBColorSpace;
    this.renderer.toneMapping=T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure=.96;
    this.renderer.domElement.setAttribute('aria-label','Interactive isometric model of Hyderabad. Use search or the camera controls to explore.');
    this.renderer.domElement.setAttribute('role','img');
    this.renderer.domElement.className='city-canvas';
    container.prepend(this.renderer.domElement);
    this.labelRoot=document.createElement('div');this.labelRoot.className='map-labels';container.append(this.labelRoot);
    this.flightLabels=document.createElement('div');this.flightLabels.className='map-labels';
    this.flightLabels.hidden=true;container.append(this.flightLabels);
    this.minimap=document.querySelector<HTMLCanvasElement>('#minimap')!;
    this.scene.background=new T.Color('#efece2');
    this.scene.add(this.root,this.sky,this.sun,this.siteLight);
    this.sun.position.set(-660,465,470);
    this.camera.position.set(750,980,1100);
    this.controls=new MapControls(this.camera,this.renderer.domElement);
    this.controls.target.set(...this.targetAtLake());
    this.controls.enableDamping=true;this.controls.dampingFactor=.12;
    this.controls.screenSpacePanning=false;
    this.controls.minPolarAngle=MIN_MAP_POLAR;this.controls.maxPolarAngle=MAX_MAP_POLAR;
    this.setOrientation(Math.PI/4,ISOMETRIC_POLAR);
    this.controls.minZoom=.04;this.controls.maxZoom=34;
    this.controls.zoomToCursor=true;
    this.controls.zoomSpeed=.9;this.controls.rotateSpeed=.55;
    this.controls.mouseButtons={LEFT:T.MOUSE.PAN,MIDDLE:T.MOUSE.DOLLY,RIGHT:T.MOUSE.ROTATE};
    this.controls.addEventListener('change',()=>{this.needsRender=true;this.labelsDirty=true;this.constrain();this.onView();});
    this.bridge=createDurgamBridge(this.elevationAt);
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
    for(const {clearTrees} of citySites){
      if(!clearTrees)continue;
      const [x,z,east,south]=clearTrees;
      this.treesClearOf.push(new T.Box3(new T.Vector3(x,0,z),new T.Vector3(east,0,south)));
    }
    this.root.add(this.bridge.group,this.flag.group);
    const water=[...data.water,westLandscapeSurvey.ruknLake];
    this.buildGround({...data,water},drivable);
    this.begumpetField=createBegumpetPavement(terrain);
    this.begumpetTerminal=createBegumpetTerminal(terrain);
    this.rgiaField=createRgiaPavement(this.airport,terrain);
    this.root.add(this.rgiaField.group,this.begumpetField.group,this.begumpetTerminal);
    this.clouds=createCloudBank(data.boundary,terrain.bounds);
    this.root.add(this.clouds.mesh);
    this.buildLandmarks();
    this.buildTransit(transit);
    this.motion=new CityMotion({roads:drivable.filter(road=>!isCharminarPlazaRoad(road)),routes:transit.routes,lake:this.waterOutline,metroTimetable});
    this.motion.setReducedMotion(this.paused);
    this.motion.setElevationSampler(this.elevationAt,()=>this.lakeSurface());
    this.motion.setRoadSamplers(this.roadHeightAt,this.roadClearanceAt,this.roadWidth);
    this.liveFlights=new LiveFlights({
      elevationAt:this.elevationAt,elevationMetres:(x,z)=>terrain.elevationMetres(x,z),
      airfields:[transit.airport,begumpetFlightField],labelRoot:this.flightLabels,
      onSelect:flight=>this.focusAircraft(flight),
      onChange:()=>{this.needsRender=true;},
      onStatus:text=>{
        const status=document.querySelector<HTMLElement>('#flight-status');
        if(status){status.textContent=text;status.title=text;status.hidden=!text;}
        this.needsRender=true;
      },
    });
    this.liveFlights.setEnabled(this.layerState.flights);
    this.tiles=new RegionTiles(data,(tile,key,group,detail)=>this.buildTile(tile,key,group,detail),()=>{this.needsRender=true;},surveys);
    this.root.add(this.officeModels,this.railStations,this.metroModels,this.siteModels,this.tiles.root,this.motion.root,this.tracks,this.liveFlights.group);
    for(const {near,far} of Object.values(this.transitHighlights))this.root.add(near,far);
    this.buildLabels(transit);this.buildMinimap({...data,water});
    this.bindMapSelection();
    this.resize();window.addEventListener('resize',this.resize);
    document.addEventListener('visibilitychange',this.visibility);
    this.motionQuery.addEventListener('change',this.motionChange);
    this.renderer.domElement.addEventListener('webglcontextlost',this.contextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored',this.contextRestored);
    this.setTime('day');
    this.renderer.setAnimationLoop(this.tick);
  }
  private bindMapSelection() {
    const canvas=this.renderer.domElement;
    let down:{id:number;x:number;z:number;flight?:string}|undefined;
    const interrupt=()=>{this.animation=undefined;this.awaitingAircraft=false;this.releaseAircraft();this.releaseTrain();};
    const locate=(event:PointerEvent,frame:DOMRect)=>this.liveFlights.pick(
      this.camera,event.clientX-frame.x,event.clientY-frame.y,frame.width,frame.height,event.pointerType==='touch'?23:16);
    const select=(event:PointerEvent,pressedFlight?:string)=>{
      const frame=canvas.getBoundingClientRect();
      const flight=pressedFlight??locate(event,frame);
      if(flight&&this.liveFlights.selectAircraft(flight))return;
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
      else if(this.activePlace){
        this.animation=undefined;
        this.clearPlaceSelection();
      }
    };
    bindMapTouch(this.container,select,
      ()=>{if(this.trackedFlight)this.finishAircraftFocus();else interrupt();},
      (previous,next)=>this.moveByTouch(previous,next));
    canvas.addEventListener('wheel',()=>{
      if(this.trackedFlight)this.finishAircraftFocus();
      else if(this.trackedTrain===undefined)interrupt();
    },{capture:true,passive:true});
    canvas.addEventListener('pointerdown',event=>{
      if(!event.isPrimary){down=undefined;if(!this.trackedFlight)interrupt();return;}
      const frame=canvas.getBoundingClientRect();
      down={id:event.pointerId,x:event.clientX,z:event.clientY,flight:event.button===0?locate(event,frame):undefined};
    });
    canvas.addEventListener('pointermove',event=>{
      if(!down||event.pointerId!==down.id||Math.hypot(event.clientX-down.x,event.clientY-down.z)<=6)return;
      down=undefined;if(!this.trackedFlight)interrupt();
    });
    canvas.addEventListener('pointercancel',()=>{down=undefined;});
    canvas.addEventListener('pointerup',event=>{
      const start=down;down=undefined;
      if(!start||event.button!==0||event.pointerId!==start.id||Math.hypot(event.clientX-start.x,event.clientY-start.z)>6)return;
      select(event,start.flight);
    });
  }
  private moveByTouch(previous:TouchFrame,next:TouchFrame) {
    const {camera,controls}=this;
    const frame=this.container.getBoundingClientRect();
    const groundAt=({x,y}:TouchFrame)=>{
      const point=new T.Vector3((x-frame.x)/frame.width*2-1,1-(y-frame.y)/frame.height*2,-1).unproject(camera);
      const direction=camera.getWorldDirection(this.cameraDirection);
      return point.addScaledVector(direction,(controls.target.y-point.y)/direction.y);
    };
    camera.updateMatrixWorld();
    const anchor=this.trackedFlight?undefined:groundAt(previous);
    if(next.fingers===2&&Math.min(previous.distance,next.distance)>8){
      camera.zoom=T.MathUtils.clamp(camera.zoom*next.distance/previous.distance,controls.minZoom,controls.maxZoom);
      camera.updateProjectionMatrix();
      const angle=next.angle-previous.angle;
      this.setOrientation(controls.getAzimuthalAngle()+Math.atan2(Math.sin(angle),Math.cos(angle)));
    }else if(next.fingers===1&&this.trackedFlight){
      const rate=Math.PI*2*controls.rotateSpeed/frame.height;
      this.setOrientation(controls.getAzimuthalAngle()-(next.x-previous.x)*rate,
        controls.getPolarAngle()-(next.y-previous.y)*rate);
    }
    if(anchor){
      camera.lookAt(controls.target);
      camera.updateMatrixWorld();
      const offset=anchor.sub(groundAt(next));
      offset.y=0;
      camera.position.add(offset);
      controls.target.add(offset);
    }
    controls.update();
  }
  private addTarget(model:T.Object3D,place:Place,visible:()=>boolean,precise=false) {
    model.updateWorldMatrix(true,false);
    const box=new T.Box3().setFromObject(model);
    if(!box.isEmpty())this.mapTargets.push({box:box.expandByScalar(.12),place,visible,mesh:precise?model:undefined});
  }
  private updateAirport(span:number) {
    const [x,z]=this.airport.p;
    const target=this.controls.target,show=this.transportFocus==='city'||this.transportFocus==='aircraft',night=this.mode==='night';
    const near=show&&span<680&&Math.hypot(x-target.x,z-target.z)<span*.92+145;
    this.rgiaField.group.visible=show;
    this.rgiaField.details.visible=span<465;
    setAirportPavementLighting(this.rgiaField,this.mode,span);
    if(near&&!this.airportGround){
      this.airportGround=createAirportTerminals(this.airport.terminals,this.airport.aprons,this.elevationAt);
      for(const terminal of this.airportGround.children){
        terminal.position.y=this.elevationAt(terminal.position.x,terminal.position.z)-.1;
      }
      const stands=this.airportGround.userData.airportStands as MapPoint[];
      this.airportService=createApronService(this.airport,this.elevationAt,stands);
      setAirportNight(this.airportGround,night);
      this.airportService.setNight(night);
      this.airportGround.add(this.airportService.group);
      this.root.add(this.airportGround);
      const airport=places.find(place=>place.id==='airport')!;
      this.addTarget(this.airportGround,airport,()=>this.airportGround?.visible===true);
      this.needsRender=true;
    }
    if(this.airportGround)this.airportGround.visible=near;
    if(near&&span<310&&!this.airportDetailRequest&&!this.airportLandside&&this.airportGround&&performance.now()>=this.retryAirportDetailsAt){
      const airport=this.airportGround;
      this.airportDetailRequest=import('./airport-landside')
        .then(landside=>{
          if(this.disposed)return;
          this.airportLandside=landside.createAirportLandside(this.terrain);
          setModelNight(this.airportLandside,this.mode==='night');
          this.airportLandside.visible=false;
          airport.userData.airportLights.push(...this.airportLandside.userData.nightLights);
          this.root.add(this.airportLandside);
          this.needsRender=true;
        }).catch(error=>{
          console.warn('Could not load RGIA landside details',error);
          this.retryAirportDetailsAt=performance.now()+15_000;
        }).finally(()=>{this.airportDetailRequest=undefined;});
    }
    if(this.airportLandside)this.airportLandside.visible=near&&span<320;
    if(this.airportService)this.airportService.group.visible=near&&span<390;
    const aroundBegumpet=show&&span<960&&Math.hypot(target.x-65,target.z+497)<span*.94+130;
    this.begumpetField.group.visible=show&&span<1700;
    this.begumpetField.details.visible=span<465;
    setAirportPavementLighting(this.begumpetField,this.mode,span);
    this.begumpetTerminal.visible=aroundBegumpet;
    if(aroundBegumpet&&span<390&&!this.begumpetService){
      this.begumpetService=createApronService(begumpetServiceField,this.elevationAt);
      this.begumpetService.setNight(night);
      this.root.add(this.begumpetService.group);
      this.needsRender=true;
    }
    if(this.begumpetService)this.begumpetService.group.visible=aroundBegumpet&&span<390;
  }
  private updateStationModels(span:number,delta:number) {
    const visible=this.layerState.stations&&span<600&&this.transportFocus!=='aircraft';
    this.updateMetroArtwork(span,delta,visible&&this.transportFocus!=='rail');
    if(visible&&!this.stationModels){
      const coverages=new Map([...this.metroDetails].map(([id,{coverage}])=>[id,coverage]));
      this.stationModels=createStationModels(this.transitData,this.elevationAt,coverages);
      this.root.add(this.stationModels);
      for(const model of this.stationModels.children){
        const place=this.stationPlaces.get(model.userData.stationId);
        if(place)this.addTarget(model,place,()=>this.stationModels?.visible===true&&model.visible&&this.getSpan()<220);
      }
      this.needsRender=true;
    }
    if(!this.stationModels)return;
    this.stationModels.visible=visible;
    for(const model of this.stationModels.children){
      const kind=this.metroDetails.has(model.userData.stationId)?'metro':'rail';
      model.visible=(this.transportFocus==='city'||this.transportFocus===kind)
        &&(this.metroDetails.get(model.userData.stationId)?.coverage.value??0)<1
        &&!(this.railStations.visible&&this.railStations.getObjectByName(model.userData.stationId)?.visible);
    }
  }
  private updateMetroArtwork(span:number,delta:number,visible:boolean) {
    this.metroModels.visible=visible&&span<154;
    const {x,z}=this.controls.target;
    const aspect=this.container.clientWidth/Math.max(1,this.container.clientHeight);
    const range=span*.66*Math.max(1,aspect)+20;
    let nearest:MetroDetail|undefined,rank=Infinity;
    for(const detail of this.metroDetails.values()){
      const {station,model,coverage}=detail;
      const zoom=visible?1-(station.id==='metro-secunderabad-east'
        ?T.MathUtils.smoothstep(span,126,151):T.MathUtils.smoothstep(span,54,137)):0;
      const distance=Math.hypot(x-station.p[0],z-station.p[1]);
      const target=distance<range?zoom:0;
      if(model){
        const change=T.MathUtils.damp(coverage.value,target,14,delta);
        const next=Math.abs(change-target)<.004?target:change;
        if(coverage.value!==next){coverage.value=next;this.needsRender=true;}
        model.visible=coverage.value>0;
      }else if(visible&&span<169&&distance<range){
        const score=distance-(station.id===this.selected?2000:0);
        if(score<rank){nearest=detail;rank=score;}
      }
    }
    if(!nearest||this.metroRequest||performance.now()<this.metroRetryAt)return;
    const detail=nearest,{station,coverage}=detail;
    this.metroRequest=import('./metro-station-models').then(async artwork=>{
      if(this.disposed)return;
      const platforms=stationPlatforms(station,this.metroRoutes);
      const model=await artwork.createMetroArtwork(station,platforms,this.metroColors,this.terrain,coverage,this.siteBuildAbort.signal);
      if(!model||this.disposed)return;
      model.visible=false;
      detail.model=model;
      this.metroModels.add(model);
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
    this.railStations.visible=span<225&&(this.transportFocus==='city'||this.transportFocus==='rail');
    if(!this.railStations.visible)return;
    const {x,z}=this.controls.target;
    const aspect=this.container.clientWidth/Math.max(1,this.container.clientHeight);
    const range=span*Math.max(1,aspect)*.74+45;
    let nearest:typeof railStationSites[number]|undefined;
    let nearestDistance=range;
    for(const site of railStationSites){
      const distance=Math.hypot(site.origin[0]-x,site.origin[1]-z);
      const model=this.railStations.getObjectByName(site.id);
      if(model)model.visible=distance<range;
      else if(distance<nearestDistance){nearest=site;nearestDistance=distance;}
    }
    if(!nearest)return;
    if(!this.railStationArtwork){
      if(!this.railStationRequest&&performance.now()>=this.railStationRetryAt){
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
    const model=this.railStationArtwork.createRailStation(nearest,this.elevationAt,this.data.rail);
    this.railStations.add(model);
    if(model.userData.constructionCranes)this.junctionWorks={station:model,cranes:model.userData.constructionCranes};
    const place=this.stationPlaces.get(nearest.id);
    if(place)this.addTarget(model.children[0],place,()=>this.railStations.visible&&model.visible
      &&this.layerState.stations&&this.getSpan()<210,true);
    this.needsRender=true;
  }
  private updateCitySites(span:number,delta:number) {
    const {x,z}=this.controls.target;
    const aspect=this.container.clientWidth/Math.max(1,this.container.clientHeight);
    const canLoad=!this.siteRequest&&performance.now()>=this.siteRetryAt;
    const loadRange=span*.75*Math.max(aspect,1)+25;
    let nearby:SiteDetail|undefined,bestRank=-Infinity;
    for(const detail of this.siteDetails){
      const {site,coverage,model,near,far,loadSpan}=detail;
      if(model){
        const target=1-T.MathUtils.smoothstep(span,near,far);
        if(coverage.value===target)continue;
        const next=T.MathUtils.damp(coverage.value,target,13,delta);
        const wasVisible=model.visible;
        coverage.value=Math.abs(next-target)<.004?target:next;
        model.visible=coverage.value>0;
        if(site.labelRequiresModel&&wasVisible!==model.visible)this.labelsDirty=true;
        this.needsRender=true;
      }else if(canLoad&&span<loadSpan){
        const dx=site.center[0]-x,dz=site.center[1]-z;
        const limit=loadRange+site.radius,distanceSquared=dx*dx+dz*dz;
        if(distanceSquared>=limit*limit)continue;
        const rank=siteBuildPriority(site,Math.sqrt(distanceSquared)-site.radius,span,far,this.selected);
        if(rank>bestRank){nearby=detail;bestRank=rank;}
      }
    }
    if(!nearby)return;
    const detail=nearby;
    const {site,coverage}=detail;
    this.siteRequest=(async()=>{
      const artwork=this.siteArtwork??=await import('./city-site-models');
      if(this.disposed)return;
      const model=await artwork.createCitySite(site,this.terrain,this.siteBuildAbort.signal,coverage);
      if(!model)return;
      detail.model=model;
      model.visible=false;
      this.siteModels.add(model);
      if(site.key==='zoo')this.zoo={model,activity:model.userData.zooActivity};
      if(model.userData.uppalCricket)this.uppalCricket={model,activity:model.userData.uppalCricket};
      if(model.userData.wonderlaActivity)this.wonderla={model,activity:model.userData.wonderlaActivity};
      if(model.userData.busActivity)this.busTerminals.push({model,activity:model.userData.busActivity});
      if(model.userData.lowerTankBundActivity)this.lowerTankBundActivities.push({model,activity:model.userData.lowerTankBundActivity});
      if(model.userData.infrastructureActivity)this.infrastructureActivities.push({model,activity:model.userData.infrastructureActivity});
      if(model.userData.workyardActivity)this.workyards.push({model,activity:model.userData.workyardActivity});
      artwork.setSiteNight(this.siteModels,this.mode==='night');
      const place=places.find(p=>p.id===site.id);
      if(place)for(const mesh of model.children){
        if(mesh.name==='site-activity'||mesh.name==='lamp'||mesh.name==='floodlight'||mesh.name==='uppal-cricket-activity'||mesh.name==='accent-lamp'||mesh.name==='window-light'||mesh.name==='zoo-activity'||mesh.name==='wonderla-activity'||mesh.name==='terminal-bus-activity'||mesh.name==='workyard-activity'||mesh.name==='infrastructure-activity')continue;
        this.addTarget(mesh,place,()=>coverage.value>.32
          &&this.transportFocus!=='aircraft'&&this.getSpan()<site.span*1.8,true);
      }
      this.needsRender=true;
    })().catch(error=>{
      this.siteRetryAt=performance.now()+15000;
      console.warn('Could not load the landmark model',site.id,error);
    }).finally(()=>{this.siteRequest=undefined;});
  }
  private updateOfficeModels(span:number,delta:number) {
    const {x,z}=this.controls.target;
    const range=Math.max(100,span*.78*Math.max(1,this.camera.right/this.camera.top)+28);
    let nearest:typeof this.officeDetails[number]|undefined, nearestDistance=range;
    for(const detail of this.officeDetails){
      const {site,model,coverage,spans:[near,far]}=detail;
      if(model){
        const target=1-T.MathUtils.smoothstep(span,near,far);
        if(coverage.value===target)continue;
        const next=T.MathUtils.damp(coverage.value,target,13,delta);
        coverage.value=Math.abs(next-target)<.004?target:next;
        model.visible=coverage.value>0;
        this.needsRender=true;
      }else if(span<far){
        const distance=Math.hypot(site.center[0]-x,site.center[1]-z);
        if(distance<nearestDistance){nearest=detail;nearestDistance=distance;}
      }
    }
    if(!nearest)return;
    const {site,coverage}=nearest;
    const model=createHitecOffice(site,coverage);
    nearest.model=model;
    model.visible=false;
    model.position.y=this.elevationAt(model.position.x,model.position.z)-.14;
    this.officeModels.add(model);
    const place=places.find(item=>item.id===site.id);
    if(place)this.addTarget(model,place,()=>coverage.value>.32);
    this.needsRender=true;
  }
  private targetAtLake():[number,number,number] {
    const [x,z]=project(78.4748,17.4207);
    return [x,this.terrain.sample(x,z),z];
  }
  private lakeSurface() {
    const [x,z]=project(78.4756,17.4228);
    return this.terrain.sample(x,z)+.12;
  }
  private buildGround(data:Region,drivable:Road[]) {
    const painting=createTerrainArt(data,this.terrain.bounds);
    const well=this.siteDetails.find(detail=>detail.site.key==='infra:step');
    this.root.add(this.terrain.makeGround(painting,well?{...stepwellOpening,coverage:well.coverage}:undefined));
    this.root.add(drawSecondaryAirfields(data.roads,this.terrain,[
      [this.airport.p[0],this.airport.p[1],380],[48,-536,220],
    ]));
    const features=new T.Group();
    this.pendingRoads=regionalRoadBatches(drivable,this.terrain.elevationRange);
    drawWaterDetails(data.water,this.detailedWater,this.elevationAt,{
      bounds:this.terrain.bounds,segments:this.terrain.surfaceSegments,hussainMaterial:this.water.material,
    });
    const rail:number[]=[],hussain:number[]=[];
    for(const feature of data.water){
      if(feature.line||!feature.n?.toLowerCase().includes('hussain'))continue;
      if(feature.p.length>this.waterOutline.length)this.waterOutline=feature.p;
      polygon(hussain,feature.p,this.lakeSurface(),feature.holes);
    }
    for(const track of data.rail)strip(rail,track.p,.29,.145);
    features.add(flatMesh(rail,'#7a8180'));
    this.terrain.drapeSurfaces(features);
    this.root.add(features,this.regionRoads,this.detailedWater,new T.Mesh(buffer(hussain),this.water.material));
  }
  private buildLandmarks() {
    const sites=landmarkSiteData();
    this.landmarks=createLandmarks(new Set(['charminar','secretariat','buddha','cyber','masjid']));
    this.replaceBuildings=sites.flatMap(site=>{
      if(!site.model||site.id!=='buddha'||!this.landmarks.getObjectByName(site.id))return [];
      const [x,z]=project(site.lon,site.lat);
      return [{x,z,r:Math.min(3,landmarkFootprintRadius(site.model))}];
    });
    for(const model of this.landmarks.children){
      const {x,z}=model.position;
      model.position.y=model.name==='buddha'
        ? this.lakeSurface()+.12
        : this.terrain.sample(x,z)-.18;
      if(model.name==='buddha'){
        model.userData.nightLights=[[-.83,.86],[1.32,-.88],[1.30,.95]].map(([dx,dz])=>({
          position:[x+dx,model.position.y+.32,z+dz],range:5,power:9,
        }));
      }
      this.treesClearOf.push(new T.Box3().setFromObject(model));
    }
    this.root.add(this.landmarks);
  }
  private buildVisibleRegionalRoads() {
    if(!this.pendingRoads.length)return;
    this.roadFrustum.setFromProjectionMatrix(this.roadProjection.multiplyMatrices(this.camera.projectionMatrix,this.camera.matrixWorldInverse));
    this.pendingRoads=this.pendingRoads.filter(({roads,bounds})=>{
      if(!this.roadFrustum.intersectsBox(bounds))return true;
      const draw=drawRoads(roads,this.regionRoads,undefined,this.elevationAt,this.roadCut,this.roadHeightAt,this.roadWidth);
      while(!draw.next().done){ /* Prepare the entire visible batch for this frame. */ }
      return false;
    });
  }
  private *buildTile(tile:Tile,key:string,group:T.Group,detail:boolean):Generator<void> {
    if(detail){
      group.name='close-buildings';
      const coverage:SiteCoverage={value:0};
      group.userData.coverage=coverage;
      yield* this.buildBuildingBatch(this.buildingTiers.get(tile)??[],group,undefined,undefined,coverage);
      this.buildingTiers.delete(tile);
      group.userData.start=performance.now();
      return;
    }
    group.name=`District tile ${key}`;
    const [tileX,tileZ]=key.split('_').map(Number);
    const size=this.data.meta.tileSize;
    const massing=landmarkMassing.filter(({tilePoint:[x,z]})=>Math.floor(x/size)===tileX&&Math.floor(z/size)===tileZ);
    const buildings=massing.length?[...tile.buildings,...massing.map(({building})=>building)]:tile.buildings;
    const coverage:SiteCoverage={value:0},mass=new T.Group();
    group.add(mass);
    yield* this.buildBuildings(tile,buildings,group,mass,coverage);
    const streets=new T.Group();
    const roads:RoadDetail={streets:{value:0},paths:{value:0},markings:{value:0}};
    group.add(streets);
    const localRoads=tile.roads.filter(road=>!isMainRoad(road)&&road.k!=='runway'&&road.k!=='taxiway');
    const markings=this.roadMarkings.get(key)??[];
    yield* drawRoads([...localRoads,...markings],streets,roads,this.elevationAt,this.roadCut,this.roadHeightAt,this.roadWidth);
    const clearance=new RoadClearance([],this.elevationAt);
    for(let i=0;i<buildings.length;i+=384){
      clearance.add(buildings.slice(i,i+384).filter(({id})=>!id||!replacedFootprints.has(id)));
      yield;
    }
    group.userData.roadClearance=clearance;
    group.add(drawLocalLand(tile.parks,this.terrain));
    yield;
    const lights=createStreetLights(tile.roads,[tileX*size,tileZ*size,(tileX+1)*size,(tileZ+1)*size],this.elevationAt);
    group.add(lights);
    yield;
    const trees=this.buildTrees(tile);
    group.add(trees);
    group.userData.style={streets,roads,mass,buildings:coverage,trees,lights,start:performance.now()} satisfies TileStyle;
  }
  private *buildBuildings(tile:Tile,buildings:Building[],group:T.Group,mass:T.Group,coverage:SiteCoverage):Generator<void> {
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
      if(!detail){
        let west=Infinity,north=Infinity,east=-Infinity,south=-Infinity;
        for(const [x,z] of building.p){west=Math.min(west,x);north=Math.min(north,z);east=Math.max(east,x);south=Math.max(south,z);}
        const u=(west+east)*.5-wonderlaCenter[0],v=(north+south)*.5-wonderlaCenter[1];
        if(u>-32&&u<12&&v>-13&&v<25&&(pointInPolygon(u,v,wonderlaPark)||pointInPolygon(u,v,wonderlaParking)))continue;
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
    yield* this.buildBuildingBatch(standard,mass,undefined,metroArt,coverage);
    if(metroArt){
      const streetscape=metroArt.finish(this.metroBlockCoverage);
      setModelNight(streetscape,this.mode==='night');
      streetscape.visible=this.metroBlockCoverage.value>0;
      group.add(streetscape);
    }
    for(const [detail,batch] of replacements)yield* this.buildBuildingBatch(batch,group,detail,undefined,coverage);
  }
  private *buildBuildingBatch(buildings:Building[],group:T.Group,detail?:{coverage:SiteCoverage},metroArt?:SiteArt,coverage?:SiteCoverage):Generator<void> {
    if(!buildings.length)return;
    const positions:number[]=[],colors:number[]=[],shadows:number[]=[],facades:number[]=[];
    const concrete=palette.map(c=>new T.Color(c));
    const wall=new T.Color(),roof=new T.Color();
    let index=0;
    for(const building of buildings) {
      if(++index%96===0)yield;
      const ring=building.p;
      if(ring.length<4)continue;
      const first=ring[0],last=ring.at(-1)!;
      const points=first[0]===last[0]&&first[1]===last[1]?ring.slice(0,-1):ring;
      if(points.length<3)continue;
      let x=0,z=0;
      for(const point of points){x+=point[0];z+=point[1];}
      x/=points.length;z/=points.length;
      if(z>1600&&airportTerminalContains(x,z,this.airport.terminals))continue;
      if(z>-645&&z<-478&&x>-150&&x<220&&begumpetCoversBuilding(x,z))continue;
      if(this.replaceBuildings.some(site=>(x-site.x)**2+(z-site.z)**2<site.r**2))continue;
      const frontage=building.id?metroFrontages[building.id]:undefined;
      const sourceHeight=(building.id&&this.siteFootprintHeights.get(building.id))||building.h||building.estimatedHeight;
      const height=sourceHeight?Math.min(sourceHeight,80):frontage?.[1]==='retail'?.57:.34;
      const ground=this.terrain.sample(x,z);
      const featured=!detail&&buildFeaturedBuilding(building,ground);
      if(featured){group.add(featured);continue;}
      const top=ground+height+.21;
      const toneSeed=Math.abs(Math.round(x*31+z*17));
      const variant=toneSeed%concrete.length;
      const facade=facadeFor(building,height,toneSeed%103/103);
      wall.copy(concrete[variant]);roof.copy(wall).multiplyScalar(1.08);
      if(building.facadeColor&&/^#[\da-f]{6}$/i.test(building.facadeColor))wall.set(building.facadeColor);
      if(building.roofColor&&/^#[\da-f]{6}$/i.test(building.roofColor))roof.set(building.roofColor);
      if(metroArt&&frontage){
        const [station,style,name]=frontage;
        const stop=this.metroDetails.get('metro-'+station)?.station;
        if(stop)addMetroFrontage(metroArt,points as Ring,stop.p,style,ground,top,name);
      }
      const start=positions.length;
      polygon(positions,points,top,building.holes);
      for(let i=start;i<positions.length;i+=3){
        colors.push(roof.r,roof.g,roof.b);facades.push(0,0,0,0);
      }
      for(const outline of [points,...(building.holes??[])])for(let i=0;i<outline.length;i++) {
        const a=outline[i],b=outline[(i+1)%outline.length];
        if(a[0]===b[0]&&a[1]===b[1])continue;
        const y1=Math.min(top-.03,this.terrain.sample(a[0],a[1])-.05),y2=Math.min(top-.03,this.terrain.sample(b[0],b[1])-.05);
        positions.push(a[0],y1,a[1],a[0],top,a[1],b[0],top,b[1],a[0],y1,a[1],b[0],top,b[1],b[0],y2,b[1]);
        const bays=Math.max(1,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/facade.bayWidth));
        const {floors,profile,materialKey}=facade;
        facades.push(0,0,profile,materialKey,0,floors,profile,materialKey,bays,floors,profile,materialKey,
          0,0,profile,materialKey,bays,floors,profile,materialKey,bays,0,profile,materialKey);
        for(let j=0;j<6;j++)colors.push(wall.r,wall.g,wall.b);
      }
      if(height>1){
        const dx=height*.7,dz=height*.36;
        polygon(shadows,points.map(point=>[point[0]+dx,point[1]+dz]),.17);
      }
    }
    const bucket=detail?new T.Group():group;
    if(detail){
      bucket.name='site-footprint';
      bucket.userData.coverage=detail.coverage;
      group.add(bucket);
    }
    const shade=new T.MeshBasicMaterial({color:'#263238',transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide});
    const shadow=buffer(shadows);
    this.terrain.drape(shadow);
    bucket.add(new T.Mesh(shadow,shade));
    yield;
    const material=facadeMaterial(this.facadeDetail,this.nightDetail);
    const geometry=buffer(positions,colors);
    geometry.setAttribute('facade',new T.Float32BufferAttribute(facades,4));
    const walls=new T.Mesh(geometry,material);
    if(detail){
      applySiteCoverage(material,detail.coverage,false,coverage);
      applySiteCoverage(shade,detail.coverage,false,coverage);
    }else if(coverage){
      applySiteCoverage(material,coverage,true);
      applySiteCoverage(shade,coverage,true);
    }
    bucket.add(walls);
  }
  private buildTrees(data:Tile) {
    const group=new T.Group();
    const points:{x:number;z:number;s:number}[]=[];
    const lake=project(78.475,17.424);
    const course=this.data.parks.find(feature=>feature.n==='Boulder Hills')?.p;
    for(const p of data.parks) {
      if(p.k==='pitch'||p.k==='apron'||p.k==='aerodrome'||p.k==='golf_course'||p.k==='sand'||
        p.k==='bare_rock'||p.p.length<4||openSiteGrounds.has(p.n??'')||
        (p.k==='grass'&&(pointInPolygon(...uppalIslandCenter,p.p)
          ||(course&&pointInPolygon(p.p[0][0],p.p[0][1],course)))))continue;
      const minX=Math.min(...p.p.map(a=>a[0])),maxX=Math.max(...p.p.map(a=>a[0])),minZ=Math.min(...p.p.map(a=>a[1])),maxZ=Math.max(...p.p.map(a=>a[1]));
      const attempts=Math.min(450,(maxX-minX)*(maxZ-minZ)/3.5);
      for(let i=0;i<attempts;i++) {
        const x=minX+random()*(maxX-minX),z=minZ+random()*(maxZ-minZ);
        if(pointInPolygon(x,z,p.p))points.push({x,z,s:.65+random()*.85});
      }
    }
    // A row of mature trees follows both sides of the real streets near the lake.
    for(const r of data.roads) {
      if(!/primary|secondary|tertiary/.test(r.k))continue;
      for(let i=1;i<r.p.length;i++) {
        const a=r.p[i-1],b=r.p[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(len<2||len>100||Math.hypot(a[0]-lake[0],a[1]-lake[1])>280)continue;
        for(let t=2;t<len;t+=4.8) {
          const side=random()>.5?1:-1,x=a[0]+(b[0]-a[0])*t/len+(b[1]-a[1])/len*2.1*side,z=a[1]+(b[1]-a[1])*t/len-(b[0]-a[0])/len*2.1*side;
          if(!this.waterOutline.length||!pointInPolygon(x,z,this.waterOutline))points.push({x,z,s:.6+random()*.65});
        }
      }
    }
    const clearPoints=points.filter(p=>
      clearsToyRail(p.x,p.z,p.s)&&
      clearsIndiraWalks(p.x,p.z,p.s)&&clearsAdditionalCivicWalks(p.x,p.z,p.s)&&
      !this.treesClearOf.some(bounds=>p.x>bounds.min.x&&p.x<bounds.max.x&&p.z>bounds.min.z&&p.z<bounds.max.z)&&
      !this.airfields.some(field=>p.x>=field.minX&&p.x<=field.maxX&&p.z>=field.minZ&&p.z<=field.maxZ&&pointInPolygon(p.x,p.z,field.outline))
    );
    // Instance colour already supplies the foliage tint: multiplying by another green makes canopies too dark.
    const tops=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshStandardMaterial({color:'#ffffff',flatShading:true,roughness:1}),clearPoints.length);
    const trunks=new T.InstancedMesh(new T.CylinderGeometry(.12,.17,1,5),new T.MeshStandardMaterial({color:'#9b8b6b'}),clearPoints.length);
    const c=new T.Color();
    clearPoints.forEach((p,i)=>{
      const ground=this.terrain.sample(p.x,p.z);
      dummy.position.set(p.x,ground+1.2*p.s,p.z);dummy.scale.set(p.s,p.s*1.25,p.s);dummy.rotation.set(0,random()*6,0);dummy.updateMatrix();tops.setMatrixAt(i,dummy.matrix);
      c.set(['#496350','#577459','#61785b','#596b52'][Math.floor(random()*4)]);tops.setColorAt(i,c);
      dummy.position.y=ground+.5*p.s;dummy.scale.set(p.s,p.s,p.s);dummy.updateMatrix();trunks.setMatrixAt(i,dummy.matrix);
    });
    group.add(trunks,tops);return group;
  }
  private buildTransit(transit:TransitData) {
    const base:number[]=[],rail:number[]=[],piers:number[]=[];
    const lineColors=new Map<string,number[]>();
    const railHighlights=[{border:[] as number[],line:[] as number[]},{border:[] as number[],line:[] as number[]}];
    const point=new T.Vector2();
    for(const route of transit.routes) {
      const metro=route.kind==='metro';
      const y=metro?METRO_TRAIN_HEIGHT:RAIL_TRAIN_HEIGHT;
      const color=metro?route.color:'#9d8c75';
      const profile=metro?{maxSegment:3,elevationAt:(x:number,z:number)=>metroTrackLift(route.id,x,z)}:{};
      if(!lineColors.has(color))lineColors.set(color,[]);
      strip(base,route.p,metro?1.48:.95,y-.07,profile);
      strip(rail,route.p,metro?1.05:.62,y-.04,profile);
      strip(lineColors.get(color)!,route.p,metro?.075:.24,y-.018,profile);
      const {near,far,bounds}=this.transitHighlights[route.kind];
      for(const [x,z] of route.p)bounds.expandByPoint(point.set(x,z));
      for(const [index,group] of [near,far].entries()) {
        const width=index===0?1.5:9;
        const {border,line}=metro?{border:[] as number[],line:[] as number[]}:railHighlights[index];
        strip(border,route.p,width*1.54,y+.07,profile);
        strip(line,route.p,width,y+.145,profile);
        if(metro)group.add(flatMesh(border,'#f9fcf6',false),flatMesh(line,route.color,false));
      }
      if(!metro)continue;
      let travelled=0;
      for(let i=1;i<route.p.length;i++) {
        const a=route.p[i-1],b=route.p[i],distance=Math.hypot(b[0]-a[0],b[1]-a[1]);
        if(!distance)continue;
        for(let step=5-travelled%5;step<distance;step+=5) {
          const x=a[0]+(b[0]-a[0])*step/distance,z=a[1]+(b[1]-a[1])*step/distance;
          const lift=metroTrackLift(route.id,x,z);
          piers.push(x,this.elevationAt(x,z)+.69+lift*.5,z,1+lift/1.45);
        }
        travelled+=distance;
      }
    }
    this.tracks.add(flatMesh(base,'#a5a9ab'),flatMesh(rail,'#666d70'));
    for(const [color,mesh] of lineColors)this.tracks.add(flatMesh(mesh,color));
    this.terrain.drapeSurfaces(this.tracks);
    for(const [index,group] of [this.transitHighlights.rail.near,this.transitHighlights.rail.far].entries()){
      const {border,line}=railHighlights[index];
      if(line.length)group.add(flatMesh(border,'#f9fcf6',false),flatMesh(line,'#755478',false));
    }
    for(const {near,far} of Object.values(this.transitHighlights)){
      near.visible=far.visible=false;
      this.terrain.drapeSurfaces(near);
      this.terrain.drapeSurfaces(far);
    }
    const columns=new T.InstancedMesh(new T.BoxGeometry(.47,1.45,.49),new T.MeshStandardMaterial({color:'#92999b'}),piers.length/4);
    for(let i=0;i<piers.length;i+=4){dummy.position.fromArray(piers,i);dummy.rotation.set(0,0,0);dummy.scale.set(1,piers[i+3],1);dummy.updateMatrix();columns.setMatrixAt(i/4,dummy.matrix);}
    columns.name='transit-detail';this.tracks.add(columns);
  }
  private buildLabels(transit:TransitData) {
    for(const p of places) {
      const element=document.createElement('button');element.className='map-pin';element.dataset.place=p.id;
      element.type='button';element.setAttribute('aria-label',`Explore ${p.name}`);
      element.addEventListener('click',()=>this.onPlaceSelect(p));
      const dot=document.createElement('span');dot.className='pin-dot';const text=document.createElement('span');text.textContent=p.name;
      element.append(dot,text);this.labelRoot.append(element);
      const site=citySiteById.get(p.id);
      const [x,z]=site?.pin??project(p.lon,p.lat);
      const model=this.root.getObjectByName(p.id);
      if(model)this.addTarget(model,p,()=>this.getSpan()<400&&model.visible);
      const pin=model
        ? new T.Vector3(model.position.x,new T.Box3().setFromObject(model).max.y+(p.id==='buddha'?.42:1.1),model.position.z)
        : new T.Vector3(x,this.terrain.sample(x,z)+(site?.lift??p.lift??this.officeById.get(p.id)?.height??(p.id==='inorbit-mall'?3.8:1.5))+1,z);
      const zoo=p.category==='Nehru Zoo';
      const office=this.officeById.get(p.id);
      const max=zoo?(p.span>=35?195:p.span>=22?120:p.span>=16?76:45):p.id==='airport'?4000:site?siteLabelSpan(site):office?officeDetailSpans(office)[1]*1.32:
        p.span>=130||p.model?1500:510;
      const regionRank=zoo?(p.span>=35?4:p.span>=22?3:2):site?siteImportance(site):p.model||p.id==='airport'?5:p.span>=130?4:3;
      const requiredSite=site?.labelRequiresModel?this.siteDetails.find(detail=>detail.site===site):undefined;
      this.labels.push({element,position:pin,priority:true,id:p.id,max,w:p.name.length*6+23,regionRank,requiredSite});
    }
    for(const station of transit.stations) {
      const p=stationPlace(station,transit.routes);
      const detailed=railStationById.get(station.id);
      const pin=detailed?.pin??station.name;
      this.stationPlaces.set(station.id,p);
      const element=document.createElement('button');element.className='map-pin station-pin';element.type='button';element.dataset.layer='stations';
      element.setAttribute('aria-label',detailed?p.name:`${station.name}, ${p.category}`);
      const symbol=document.createElement('span');symbol.className=station.kind==='metro'?'station-symbol metro':'station-symbol rail';
      symbol.textContent=station.kind==='metro'?'M':'R';
      if(station.kind==='metro')symbol.style.background=transit.routes.find(r=>r.id===station.lines[0])?.color||'#436b82';
      const title=document.createElement('span');title.textContent=pin;
      element.append(symbol,title);
      element.addEventListener('click',()=>this.onPlaceSelect(p));
      this.labelRoot.append(element);
      const [px,pz]=detailed?railStationPoint(detailed,detailed.focus):station.p;
      const metroLift=Math.max(0,...station.lines.map(line=>metroTrackLift(line,px,pz)));
      this.labels.push({element,position:new T.Vector3(px,this.terrain.sample(px,pz)+(station.kind==='metro'?2.8+metroLift:detailed?3.1:1.3),pz),
        priority:true,id:station.id,station:station.kind,max:480,w:pin.length*6+29,regionRank:detailed?4:2});
    }
    const known=new Set(neighbourhoods.map(n=>n.name.toLowerCase()));
    const regional=this.data.places.filter(p=>!known.has(p.n.toLowerCase())&&p.k!=='city');
    const tag=(name:string,x:number,z:number,min:number,max:number,rank=0)=>{
      const e=document.createElement('span');e.className='neighbourhood-label';e.textContent=name;this.labelRoot.append(e);
      const major=majorDistricts.has(name.toLowerCase());
      this.labels.push({element:e,position:new T.Vector3(x,this.terrain.sample(x,z)+2,z),priority:false,min,max:major?13000:max,w:name.length*8,regionRank:major?5:rank});
    };
    for(const n of neighbourhoods) {
      const [x,z]=project(n.lon,n.lat);tag(n.name,x,z,170,4300,3);
    }
    for(const entry of regional){
      const large=entry.k==='town'||entry.k==='suburb';
      tag(entry.n,entry.p[0],entry.p[1],large?460:200,large?8500:1700,large?2:1);
    }
  }
  private miniPoint(x:number,z:number) {
    const [a,b,c,d]=this.data.meta.bounds;
    const scale=Math.min(258/(c-a),198/(d-b));
    return {x:140+(x-(a+c)/2)*scale,y:110+(z-(b+d)/2)*scale,scale};
  }
  private buildMinimap(data:Region) {
    const canvas=document.createElement('canvas');canvas.width=280;canvas.height=220;const c=canvas.getContext('2d')!;
    c.fillStyle='#d8e1e6';c.fillRect(0,0,280,220);
    const path=(p:number[][])=>{c.beginPath();p.forEach((a,i)=>{const {x,y}=this.miniPoint(a[0],a[1]);i?c.lineTo(x,y):c.moveTo(x,y);});};
    c.fillStyle='#a3b8a7';for(const p of data.parks){path(p.p);c.fill();}
    c.strokeStyle='#a9b4bd';c.lineWidth=.6;for(const r of data.roads){if(/primary|secondary|trunk/.test(r.k)){path(r.p);c.stroke();}}
    c.fillStyle='#6c9cae';for(const w of data.water){path(w.p);w.line?c.stroke():c.fill();}
    this.mapBase=canvas;this.minimap.width=280;this.minimap.height=220;
  }
  private drawMinimap() {
    if(!this.mapBase)return;const c=this.minimap.getContext('2d')!;
    c.drawImage(this.mapBase,0,0);
    const t=this.controls.target,{x,y,scale}=this.miniPoint(t.x,t.z);
    c.strokeStyle='#405b4d';c.lineWidth=1.5;c.fillStyle='rgba(255,255,243,.28)';
    const w=this.getSpan()*scale,h=w/1.4;c.fillRect(x-w/2,y-h/2,w,h);c.strokeRect(x-w/2,y-h/2,w,h);
    c.beginPath();c.arc(x,y,2,0,Math.PI*2);c.fillStyle='#355d4d';c.fill();
  }
  private updateLabels() {
    const width=this.container.clientWidth,height=this.container.clientHeight;
    const span=this.getSpan(),tier=zoomTier(span);
    const boxes:{x:number;y:number;w:number;h:number}[]=[];
    if(this.labelSelection!==this.selected||this.labelZoomTier!==tier||this.sortedLabels.length!==this.labels.length){
      this.labelSelection=this.selected;
      this.labelZoomTier=tier;
      this.sortedLabels=[...this.labels].sort((a,b)=>Number(b.id===this.selected)-Number(a.id===this.selected)
        ||labelOrder(b,tier)-labelOrder(a,tier)||(b.max??0)-(a.max??0));
    }
    const districtLimit=width<620?6:span>1250?13:8;
    const labelLimit=width<620?15:31;
    const focusKind=this.transportFocus==='metro'||this.transportFocus==='rail'?this.transportFocus:undefined;
    let districtCount=0;
    for(const l of this.sortedLabels) {
      const p=this.projectedLabel.copy(l.position).project(this.camera),x=(p.x*.5+.5)*width,y=(-p.y*.5+.5)*height;
      const station=l.station;
      const selected=l.id===this.selected;
      const inBounds=p.z>-1&&p.z<1&&x>24&&x<width-25&&y>75&&y<height-90;
      const opacity=(selected&&!l.requiredSite)||(focusKind&&station===focusKind)?1:
        (l.min===undefined?1:T.MathUtils.smoothstep(span,l.min,l.min*1.20))*
        (l.max===undefined?1:1-T.MathUtils.smoothstep(span,l.max*.72,l.max));
      let show=inBounds&&opacity>.006;
      if(focusKind&&l.priority)show=inBounds&&station===focusKind;
      if(this.transportFocus==='aircraft'&&l.priority&&l.id!=='airport')show=false;
      if(l.id==='hussain-sagar'&&span<240)show=false;
      if(l.requiredSite&&!l.requiredSite.model?.visible)show=false;
      if(station&&!this.layerState.stations)show=false;
      if((!l.priority&&districtCount>=districtLimit)||boxes.length>=labelLimit)show=false;
      const compact=station&&span>245&&!selected;
      if(station)l.element.classList.toggle('station-compact',compact);
      const w=compact?21:l.w,h=l.priority?24:17;
      if(x<w/2+5||x>width-w/2-5)show=false;
      if(show&&boxes.some(b=>Math.abs(x-b.x)<(w+b.w)/2+7&&Math.abs(y-b.y)<(h+b.h)/2+7))show=false;
      const visibility=show?'visible':'hidden';
      if(l.element.style.visibility!==visibility)l.element.style.visibility=visibility;
      if(show){l.element.style.opacity=opacity.toFixed(2);l.element.style.transform=`translate(${x}px, ${y}px) translate(-50%, -100%)`;boxes.push({x,y,w,h});if(!l.priority)districtCount++;}
      if(l.id)l.element.classList.toggle('selected',selected);
    }
    this.drawMinimap();
    const metres=this.getSpan()/height*420;
    const scale=document.querySelector<HTMLElement>('#scale-label');
    if(scale)scale.textContent=metres>1000?`${(metres/1000).toFixed(1)} km`:`${Math.max(10,Math.round(metres/10)*10)} m`;
  }
  private updateDetail(span:number,delta:number,time:number) {
    const railFocus=this.transportFocus==='metro'||this.transportFocus==='rail';
    this.tracks.visible=this.transportFocus==='city'?span<1850:railFocus&&span<105;
    for(const kind of ['metro','rail'] as const){
      const {near,far}=this.transitHighlights[kind],active=this.transportFocus===kind;
      near.visible=active&&span>=105&&span<=750;
      far.visible=active&&span>750;
    }
    this.landmarks.visible=span<960;
    this.flag.group.visible=span<1050;
    this.facadeDetail.value=1-T.MathUtils.smoothstep(span,65,154);
    this.metroBlockCoverage.value=this.transportFocus==='aircraft'||this.transportFocus==='rail'?0:1-T.MathUtils.smoothstep(span,46,110);
    this.updateCitySites(span,delta);
    this.updateRailStationModels(span);
    this.updateStationModels(span,delta);
    const showLights=this.mode==='night'&&span<650,trees=span<750&&this.layerState.trees;
    const mass=1-T.MathUtils.smoothstep(span,730,1010),close=1-T.MathUtils.smoothstep(span,295,610);
    const streets=1-T.MathUtils.smoothstep(span,435,970),paths=1-T.MathUtils.smoothstep(span,175,435);
    const markings=1-T.MathUtils.smoothstep(span,105,310);
    for(const tile of this.tiles.root.children){
      if(!tile.visible)continue;
      const style=tile.userData.style as TileStyle;
      const loaded=T.MathUtils.smoothstep(time-style.start,0,240);
      if(loaded<1)this.needsRender=true;
      style.roads.streets.value=streets*loaded;
      style.roads.paths.value=paths*loaded;
      style.roads.markings.value=markings*loaded;
      for(const mesh of style.streets.children)mesh.visible=mesh.userData.coverage.value>0;
      style.buildings.value=mass*loaded;
      style.mass.visible=style.buildings.value>0;
      style.trees.visible=trees;
      style.lights.visible=showLights;
      for(const item of tile.children){
        if(item.name==='site-footprint')item.visible=style.buildings.value>0&&item.userData.coverage.value<1;
        if(item.name==='metro-streetscape')item.visible=this.metroBlockCoverage.value>0;
        if(item.name==='close-buildings'){
          const opacity=T.MathUtils.smoothstep(time-item.userData.start,0,240);
          item.userData.coverage.value=close*opacity;
          item.visible=item.userData.coverage.value>0;
          if(item.visible&&opacity<1)this.needsRender=true;
        }
      }
    }
    this.updateAirport(span);
    this.updateLandmarkLamps(span);
    this.updateOfficeModels(span,delta);
    const site=this.mode==='night'&&span<175
      ? (this.landmarks.getObjectByName(this.selected)??this.officeModels.getObjectByName(this.selected))
      : undefined;
    this.siteLight.intensity=site?88:0;
    if(site)this.siteLight.position.copy(site.position).add(new T.Vector3(4,4,4));
    for(const child of this.tracks.children)if(child.name==='transit-detail')child.visible=span<420;
  }
  private updateLandmarkLamps(span:number) {
    if(this.mode!=='night')return;
    const lamps:{anchor:SiteLightAnchor; rank:number; opacity:number}[]=[];
    const fade=1-T.MathUtils.smoothstep(span,90,166);
    if(fade>0&&this.transportFocus!=='aircraft'){
      const {x,z}=this.controls.target;
      for(const {site,model,coverage} of this.siteDetails){
        if(!model||coverage.value<.04)continue;
        const reach=span*.67+site.radius;
        if((site.center[0]-x)**2+(site.center[1]-z)**2>reach**2)continue;
        const sameSite=site.id===this.selected;
        const nearby=(model.userData.nightLights??[]) as SiteLightAnchor[];
        for(const anchor of nearby){
          const [a,,b]=anchor.position;
          const distance=Math.hypot(a-x,b-z);
          if(distance>reach)continue;
          lamps.push({anchor,opacity:fade*coverage.value,rank:distance-anchor.power*.60-(sameSite?9:0)});
        }
      }
      const buddha=this.landmarks.getObjectByName('buddha');
      for(const anchor of (buddha?.userData.nightLights??[]) as SiteLightAnchor[]){
        const distance=Math.hypot(anchor.position[0]-x,anchor.position[2]-z);
        if(distance<span*.67+8)lamps.push({anchor,opacity:fade,rank:distance-8});
      }
      if(this.metroModels.visible){
        for(const {station,model,coverage} of this.metroDetails.values()){
          if(!model?.visible||coverage.value<.04)continue;
          const sameSite=station.id===this.selected;
          for(const anchor of model.userData.nightLights as SiteLightAnchor[]){
            const [a,,b]=anchor.position;
            const distance=Math.hypot(a-x,b-z);
            if(distance>span*.67+12)continue;
            lamps.push({anchor,opacity:fade*coverage.value,rank:distance-anchor.power*.60-(sameSite?9:0)});
          }
        }
      }
      if(this.railStations.visible){
        for(const model of this.railStations.children){
          if(!model.visible)continue;
          const anchors=model.userData.nightLights as SiteLightAnchor[];
          for(const anchor of anchors){
            const [a,,b]=anchor.position,distance=Math.hypot(a-x,b-z);
            if(distance<=span*.67+10)lamps.push({anchor,opacity:fade,rank:distance-anchor.power*.6-(model.name===this.selected?9:0)});
          }
        }
      }
    }
    const airportFade=1-T.MathUtils.smoothstep(span,170,470);
    if(airportFade>0){
      const {x,z}=this.controls.target,reach=span*.85+20;
      for(const airport of [this.airportGround,this.begumpetTerminal]){
        if(!airport?.visible)continue;
        for(const anchor of airportLightAnchors(airport)){
          const [a,,b]=anchor.position,distance=Math.hypot(a-x,b-z);
          if(distance<reach)lamps.push({anchor,opacity:airportFade,rank:distance-anchor.power*.60});
        }
      }
    }
    if(lamps.length>1)lamps.sort((a,b)=>a.rank-b.rank);
    for(const [i,light] of this.landmarkLamps.entries()){
      const lamp=lamps[i];
      const intensity=lamp?lamp.anchor.power*lamp.opacity:0;
      if(light.intensity!==intensity)this.needsRender=true;
      if(lamp){
        const {position,range}=lamp.anchor;
        if(light.position.x!==position[0]||light.position.y!==position[1]||light.position.z!==position[2])this.needsRender=true;
        light.position.set(...position);
        light.distance=range;
      }
      light.intensity=intensity;
    }
  }
  private tick=(time:number)=>{
    if(this.disposed)return;
    const delta=this.lastTime?Math.min((time-this.lastTime)/1000,.08):0;this.lastTime=time;
    if(document.hidden)return;
    if(!this.paused)this.simTime+=delta;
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
    this.controls.update();
    const span=this.getSpan();
    if(span!==this.sceneSpan){
      this.sceneSpan=span;this.labelsDirty=true;this.needsRender=true;
      this.cameraDirection.copy(this.camera.position).sub(this.controls.target).setLength(Math.max(1350,span*1.2));
      this.camera.position.copy(this.controls.target).add(this.cameraDirection);
    }
    if(this.trackedTrain!==undefined&&!traveling){
      const point=this.trainFocusPoint;
      const active=this.motion.getTrainPosition(this.trackedTrain,this.simTime,point);
      if(!active||!pointInPolygon(point.x,point.z,this.data.boundary))this.releaseTrain();
      else if(this.moveCameraTarget(point)){this.labelsDirty=true;this.needsRender=true;}
    }
    this.camera.updateMatrixWorld();
    const active=this.activePlace;
    if(active&&!this.animation&&this.labelsDirty&&
      placeLeftView(span,active.initialSpan,active.labelSpan,this.projectedLabel.copy(active.anchor).project(this.camera))){
      this.clearPlaceSelection();
    }
    if(this.labelsDirty||this.needsRender)this.tiles.update(this.camera,this.controls.target,span);
    this.updateDetail(span,delta,time);
    this.liveFlights.update(delta,span,this.paused);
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
    const nearTraffic=!this.paused&&this.transportFocus==='city'&&this.layerState.traffic&&span<520;
    const frameInterval=this.liveFlights.moving||nearTraffic?13:28;
    if(!this.needsRender&&!this.labelsDirty&&!this.animation&&(idle||time-this.lastRender<frameInterval))return;
    this.lastRender=time;
    this.water.time.value=this.simTime;
    this.flag.update(this.simTime);
    if(this.zoo){
      const {model,activity}=this.zoo;
      if(model.visible&&span<200)activity.update(this.simTime,this.camera,this.layerState.trains,this.toyTrainStart);
      else activity.group.visible=false;
    }
    if(this.uppalCricket){
      const {model,activity}=this.uppalCricket,target=this.controls.target;
      activity.group.visible=model.visible&&span<94&&this.transportFocus==='city'&&
        Math.hypot(model.position.x-target.x,model.position.z-target.z)<span*.86+20;
      if(activity.group.visible)activity.update(this.simTime);
    }
    if(this.wonderla){
      const {model,activity}=this.wonderla, target=this.controls.target;
      activity.group.visible=model.visible&&span<105&&this.transportFocus==='city'&&
        Math.hypot(model.position.x-target.x,model.position.z-target.z)<span*.86+23;
      if(activity.group.visible)activity.update(this.simTime,this.mode==='night');
    }
    if(this.junctionWorks){
      const {station,cranes}=this.junctionWorks;
      cranes.group.visible=this.railStations.visible&&station.visible&&span<142;
      if(cranes.group.visible)cranes.update(this.simTime);
    }
    if(this.airportService?.group.visible&&this.airportGround?.visible)this.airportService.update(this.simTime);
    if(this.begumpetService?.group.visible)this.begumpetService.update(this.simTime);
    for(const {model,activity} of this.busTerminals){
      activity.group.visible=model.visible&&span<135&&this.transportFocus==='city'&&
        Math.hypot(model.position.x-this.controls.target.x,model.position.z-this.controls.target.z)<span*1.1+31;
      if(activity.group.visible)activity.update(this.simTime,this.layerState.traffic&&!this.paused);
    }
    for(const {model,activity} of this.workyards){
      const [x,z]=activity.at,target=this.controls.target;
      activity.group.visible=model.visible&&span<190&&this.transportFocus==='city'&&
        Math.hypot(x-target.x,z-target.z)<span*.86+19;
      if(activity.group.visible)activity.update(this.simTime,this.layerState.traffic&&!this.paused,this.mode==='night',span);
    }
    for(const {model,activity} of this.lowerTankBundActivities){
      const {x,z}=this.controls.target;
      activity.group.visible=model.visible&&span<112&&this.transportFocus!=='aircraft'&&
        Math.hypot(model.position.x-x,model.position.z-z)<span*.85+32;
      if(activity.group.visible)activity.update(this.simTime,this.layerState.boats,this.mode==='night');
    }
    for(const {model,activity} of this.infrastructureActivities){
      const {x,z}=this.controls.target;
      const nearby=model.visible&&span<145&&this.transportFocus!=='aircraft'&&
        Math.hypot(model.position.x-x,model.position.z-z)<span*.85+31;
      const start=model.name==='ntr-gardens'?this.ntrTrainStart:0;
      if(nearby)activity.update(this.simTime-start,this.mode==='night',this.layerState);
      else activity.group.visible=false;
    }
    this.clouds.seconds.value=this.simTime;
    this.clouds.detail.value=1-T.MathUtils.smoothstep(span,38,250);
    this.clouds.followAircraft(this.camera,visit=>this.liveFlights.sampleVisibleAircraft(this.camera,visit));
    this.water.detail.value=1-T.MathUtils.smoothstep(span,260,620);
    this.motion.update(this.simTime,span,this.camera,this.mode);
    this.liveFlights.positionLabels(this.camera,this.container.clientWidth,this.container.clientHeight);
    this.updateTransitStatus();
    if(this.labelsDirty){this.updateLabels();this.labelsDirty=false;}
    this.buildVisibleRegionalRoads();
    this.renderer.render(this.scene,this.camera);this.needsRender=false;
    if(arrival?.ready){
      const ready=arrival.ready;
      arrival.ready=undefined;
      ready();
    }
    arrived?.();
  };
  private constrain() {
    if(this.trackedFlight||this.trackedTrain!==undefined)return;
    const [a,b,c,d]=this.data.meta.bounds;
    const t=this.controls.target,nx=T.MathUtils.clamp(t.x,a-110,c+110),nz=T.MathUtils.clamp(t.z,b-110,d+110);
    const y=this.terrain.sample(nx,nz);
    this.camera.position.x+=nx-t.x;this.camera.position.y+=y-t.y;this.camera.position.z+=nz-t.z;
    t.set(nx,y,nz);
  }
  resize=()=>{
    this.needsRender=true;this.labelsDirty=true;
    const w=this.container.clientWidth,h=this.container.clientHeight;
    this.renderer.setSize(w,h);const aspect=w/h,span=w<640?520:465;
    this.camera.left=-span*aspect/2;this.camera.right=span*aspect/2;this.camera.top=span/2;this.camera.bottom=-span/2;this.camera.updateProjectionMatrix();
  };
  private visibility=()=>{this.lastTime=performance.now();this.needsRender=true;};
  private motionChange=()=>{
    this.paused=this.motionQuery.matches;
    this.motion.setReducedMotion(this.paused);
    this.needsRender=true;
  };
  private contextLost=(event:Event)=>{event.preventDefault();document.querySelector('#context-warning')?.removeAttribute('hidden');};
  private contextRestored=()=>{this.needsRender=true;document.querySelector('#context-warning')?.setAttribute('hidden','');};
  getSpan() {return(this.camera.top-this.camera.bottom)/this.camera.zoom;}
  getOrientation() {return {angle:this.controls.getAzimuthalAngle(),polar:this.controls.getPolarAngle()};}
  contains(lon:number,lat:number) {const [x,z]=project(lon,lat);return pointInPolygon(x,z,this.data.boundary);}
  getStats(){return {buildings:this.surveys?.footprints??this.data.meta.detailBuildingCount??this.data.meta.buildingCount,roads:this.data.meta.streetSegments};}
  releaseAircraft(returnToView=false) {
    if(!this.trackedFlight)return;
    this.trackedFlight=undefined;
    this.animation=undefined;
    this.controls.enablePan=true;
    this.controls.zoomToCursor=true;
    this.liveFlights.setSelectedAircraft();
    const view=this.beforeAircraft;
    this.beforeAircraft=undefined;
    if(returnToView&&view)this.restore(view);
  }
  releaseTrain() {this.trackedTrain=undefined;}

  shuffleAircraft() {return this.liveFlights.shuffleAircraft();}

  nextShufflePlace(previousId?:string) {
    const eligible=(place:Place)=>place.id!==previousId&&place.id!==this.selected;
    if(!this.shufflePlaces.some(eligible)){
      const unique=new Map([...places,...this.stationPlaces.values()].map(place=>[place.id,place]));
      this.shufflePlaces=[...unique.values()].filter(place=>this.contains(place.lon,place.lat));
      for(let i=this.shufflePlaces.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [this.shufflePlaces[i],this.shufflePlaces[j]]=[this.shufflePlaces[j],this.shufflePlaces[i]];
      }
    }
    const index=this.shufflePlaces.findIndex(eligible);
    if(index>=0)return this.shufflePlaces.splice(index,1)[0];
  }

  shuffleTrain(kind:'metro'|'rail') {
    const train=this.motion.shuffleTrain(kind,this.simTime,(x,z)=>pointInPolygon(x,z,this.data.boundary));
    if(!train)return;
    this.releaseAircraft();
    this.clearPlaceSelection();
    this.trackedTrain=train.index;
    this.selected=kind==='metro'?'metro-train':'mmts-train';
    this.labelsDirty=true;
    const {x,y,z}=train.position;
    this.flyTo(x,z,kind==='metro'?26:43,false,undefined,y);
    return train.name;
  }

  clearPlaceSelection() {
    if(!this.activePlace)return;
    const {id}=this.activePlace;
    this.activePlace=undefined;
    if(this.selected===id)this.selected='overview';
    this.labelsDirty=true;
    this.onPlaceClear();
    this.onView();
  }

  focus(place:Place,instant=false,orient=true) {
    this.releaseAircraft();
    this.releaseTrain();
    this.selected=place.id;this.labelsDirty=true;
    if(place.id==='zoo-toy-train')this.toyTrainStart=this.simTime;
    if(place.id==='ntr-gardens')this.ntrTrainStart=this.simTime;
    const aspect=this.container.clientWidth/this.container.clientHeight;
    const lakeView=place.id==='hussain-sagar'&&place.span>300;
    const [x,z]=project(place.lon,lakeView?(aspect<.7?17.423:17.4207):place.lat);
    const orientations:Record<string,number>={'secretariat':1.06,'charminar':.50,'inorbit-mall':-.56,'mecca-masjid':.95,'birla-mandir':.65,'cyber-towers':.40,'durgam-bridge':-.44,'airport':.42,'begumpet-airport':.18,'central-secunderabad':secunderabadOverview.angle,'charminar-precinct':oldCityOverview.angle};
    const office=this.officeById.get(place.id);
    const detailed=railStationById.get(place.id);
    const metro=this.metroDetails.get(place.id)?.station;
    const site=citySiteById.get(place.id);
    const metroAngle=metro?.platforms?.[0]?.heading;
    const angle=orient?(site?.angle??place.angle??detailed?.angle??orientations[place.id]
      ??(metroAngle!==undefined?metroAngle+.88:office?office.rotation+.64:undefined)):undefined;
    const span=lakeView?Math.max(place.span,380/aspect):place.id==='begumpet-airport'?Math.max(place.span,350/aspect)
      :place.id==='central-secunderabad'?Math.max(place.span,175/aspect)
      :place.id==='charminar-precinct'?Math.max(place.span,120/aspect)
      :site?Math.max(place.span,place.span*.77/aspect)
      :detailed||metro?Math.max(place.span,place.span*.86/aspect):place.span;
    const label=this.labels.find(entry=>entry.id===place.id);
    const anchor=lakeView?undefined:label?.position;
    this.activePlace={id:place.id,anchor:anchor??new T.Vector3(x,this.terrain.sample(x,z),z),initialSpan:span,labelSpan:label?.max};
    this.flyTo(x,z,span,instant,angle,undefined,orient?(detailed?.polar??ISOMETRIC_POLAR):undefined);
  }
  private focusAircraft(flight:AircraftSelection) {
    this.clearPlaceSelection();
    this.releaseTrain();
    this.awaitingAircraft=false;
    this.beforeAircraft??=this.getView();
    this.trackedFlight=flight.id;
    this.controls.enablePan=false;
    this.controls.zoomToCursor=false;
    this.selected='aircraft';
    const {x,y,z}=flight.position;
    this.flyTo(x,z,flight.ground?37:28,false,undefined,y);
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
  flyTo(x:number,z:number,span:number,instant=false,angle?:number,targetY=this.terrain.sample(x,z),polar?:number,duration=1300,arrival?:CameraArrival) {
    this.needsRender=true;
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
      this.animation={from:this.controls.target.clone(),to:target,fromZoom:this.camera.zoom,toZoom:zoom,
        start:performance.now(),duration,fromAngle,angleDelta,fromPolar,toPolar,arrival};
    }
  }
  private overviewFrame() {
    const [a,b,c,d]=this.data.meta.bounds;
    const span=Math.max(4200,5480*this.container.clientHeight/Math.max(1,this.container.clientWidth));
    return {x:(a+c)/2,z:(b+d)/2,span};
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
    const {x,z,span}=this.overviewFrame();
    this.selected='overview';this.labelsDirty=true;
    this.flyTo(x,z,span,false,0,undefined,ISOMETRIC_POLAR);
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
    this.animation=undefined;const s=this.getSpan()*.08,d=new T.Vector3(dx*s,0,dz*s);this.camera.position.add(d);this.controls.target.add(d);this.constrain();this.onView();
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
    if(layer==='labels')this.labelRoot.hidden=!enabled;
    if(layer==='stations')this.labelsDirty=true;
    if(layer==='traffic'||layer==='boats'||layer==='trains')this.motion.setLayer(layer,enabled);
    if(layer==='trains'&&!enabled)this.releaseTrain();
    if(layer==='flights'&&this.transportFocus==='city')this.liveFlights.setEnabled(enabled);
    this.onView();
  }
  setTransportFocus(mode:TransportFocus,restoreView=true) {
    const previous=this.transportFocus;
    if(previous!=='aircraft'&&mode==='aircraft')this.beforeAircraftMode=this.getView();
    if(previous!==mode||mode==='city'){this.releaseAircraft(restoreView&&previous==='city');this.releaseTrain();}
    this.transportFocus=mode;
    if(mode!=='aircraft')this.awaitingAircraft=false;
    this.motion.setFocus(mode);
    this.liveFlights.setFocus(mode==='aircraft');
    this.liveFlights.setEnabled(mode==='aircraft'||(mode==='city'&&this.layerState.flights));
    if(restoreView&&mode==='city'&&previous==='aircraft'&&this.beforeAircraftMode)this.restore(this.beforeAircraftMode);
    if(mode!=='aircraft')this.beforeAircraftMode=undefined;
    this.needsRender=true;
    this.labelsDirty=true;
    this.updateTransitStatus();
    this.onView();
  }
  frameMetro() {this.frameNetwork('metro');}
  frameRail() {this.frameNetwork('rail');}

  private frameNetwork(kind:TransitKind) {
    const {bounds}=this.transitHighlights[kind];
    if(bounds.isEmpty())return;
    this.clearPlaceSelection();
    this.releaseAircraft();
    this.releaseTrain();
    const center=bounds.getCenter(new T.Vector2()),size=bounds.getSize(new T.Vector2());
    const aspect=Math.max(.2,this.container.clientWidth/Math.max(1,this.container.clientHeight));
    const span=Math.max((size.x+260)/aspect,(size.y+220)*.74,1150);
    this.selected=`${kind}-network`;
    this.labelsDirty=true;
    this.flyTo(center.x,center.y,span,false,0,undefined,ISOMETRIC_POLAR);
  }
  private updateTransitStatus() {
    const label=this.metroStatus??=document.querySelector<HTMLElement>('#metro-status')??undefined;
    if(!label)return;
    label.hidden=this.transportFocus!=='metro'&&this.transportFocus!=='rail';
    if(label.hidden)return;
    let text='Railway · simulated MMTS trains';
    if(this.transportFocus==='metro'){
      const {available,active,nextDepartureAt}=this.motion.getMetroStatus();
      if(active)text=`Metro · ${active} timetable estimates`;
      else if(nextDepartureAt)text=`Metro · next ${metroClock.format(nextDepartureAt)} IST · demo trains`;
      else text=available?'Metro · demo trains':'Metro · timetable unavailable · demo trains';
    }
    if(label.textContent!==text){label.textContent=text;label.title=text;}
  }
  setMetroTimetable(timetable?:MetroTimetable) {
    this.motion.setMetroTimetable(timetable);
    this.updateTransitStatus();
    this.needsRender=true;
  }
  setTime(mode:TimeMode) {
    this.needsRender=true;
    if(mode!==this.mode){
      if(mode==='night')this.scene.add(...this.landmarkLamps);
      else if(this.mode==='night')this.scene.remove(...this.landmarkLamps);
    }
    this.mode=mode;
    this.liveFlights.setLighting(mode);
    this.nightDetail.value=mode==='night'?1:0;
    this.railStationArtwork?.setRailStationNight(mode==='night');
    const dark=mode==='night';
    setAirportNight(this.begumpetTerminal,dark);
    if(this.airportGround)setAirportNight(this.airportGround,dark);
    if(this.airportLandside)setModelNight(this.airportLandside,dark);
    this.airportService?.setNight(dark);
    this.begumpetService?.setNight(dark);
    setSiteNight(this.metroModels,mode==='night');
    for(const tile of this.tiles.root.children){
      const streetscape=tile.getObjectByName('metro-streetscape');
      if(streetscape)setModelNight(streetscape,mode==='night');
    }
    this.siteArtwork?.setSiteNight(this.siteModels,mode==='night');
    const values={day:{bg:'#efece2',sun:'#fff1d5',sky:'#fff9eb',ground:'#aaa390',power:2.13,ambient:1.44,water:'#759eaa',cloud:'#fffaf0',exposure:1.01},sunset:{bg:'#e5c3a7',sun:'#ffad65',sky:'#ffdfad',ground:'#a8866b',power:2.15,ambient:1.31,water:'#819d9b',cloud:'#ffe0b2',exposure:.98},night:{bg:'#1d2e44',sun:'#afc9ef',sky:'#8fa9cc',ground:'#63778e',power:.58,ambient:1.1,water:'#254559',cloud:'#60738d',exposure:.82}}[mode];
    this.scene.background=new T.Color(values.bg);
    this.sun.color.set(values.sun);this.sun.intensity=values.power;this.sky.color.set(values.sky);this.sky.groundColor.set(values.ground);this.sky.intensity=values.ambient;
    this.water.material.color.set(values.water);this.renderer.toneMappingExposure=values.exposure;
    this.clouds.color.value.set(values.cloud);
    this.clouds.sky.value.set(values.bg);
    this.sun.position.set(-660,mode==='sunset'?240:465,470);document.documentElement.dataset.time=mode;this.onView();
  }
  getView() {
    const [lon,lat]=unproject(this.controls.target.x,this.controls.target.z);
    const focus=this.transportFocus==='city'?undefined:this.transportFocus;
    const stable=this.beforeAircraft??{lon,lat,span:this.getSpan(),...this.getOrientation(),place:this.selected};
    return{...stable,focus,time:this.mode,layers:{...this.layerState}};
  }
  restore(view:{lon:number;lat:number;span:number;angle?:number;polar?:number;place?:string}) {
    this.releaseAircraft();
    this.releaseTrain();
    this.clearPlaceSelection();
    this.selected=view.place??this.selected;
    this.labelsDirty=true;
    const[x,z]=project(view.lon,view.lat);
    const label=this.labels.find(entry=>entry.id===view.place);
    const place=label?.id&&(this.stationPlaces.get(label.id)??places.find(entry=>entry.id===label.id));
    if(label&&place){
      this.activePlace={id:place.id,anchor:label.position,initialSpan:Math.max(place.span,view.span),labelSpan:label.max};
    }
    this.flyTo(x,z,view.span,true,view.angle,undefined,view.polar??ISOMETRIC_POLAR);
  }
  dispose() {
    this.disposed=true;this.siteBuildAbort.abort();this.renderer.setAnimationLoop(null);this.tiles.dispose();this.liveFlights.dispose();this.controls.dispose();window.removeEventListener('resize',this.resize);document.removeEventListener('visibilitychange',this.visibility);this.motionQuery.removeEventListener('change',this.motionChange);
    const materials=new Set<T.Material>();
    this.scene.traverse(o=>{if(o instanceof T.Mesh||o instanceof T.Points||o instanceof T.LineSegments){o.geometry.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
    for(const material of materials){if(material instanceof T.MeshStandardMaterial||material instanceof T.MeshBasicMaterial)material.map?.dispose();material.dispose();}
    this.clouds.dispose();this.renderer.dispose();this.labelRoot.remove();this.flightLabels.remove();this.renderer.domElement.remove();
  }
}
