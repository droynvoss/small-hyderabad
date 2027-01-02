import { linkWaterBodies } from './water-joins';
import { compoundContext, compoundTreeClearance } from './compound-context';
import * as T from 'three';
import { brickBaseColor, facadeFor, facadeMaterial, wallStrokeProfile } from './building-art';
import { createDistrictWater, createSiteWater } from './district-water';
import { regionalPigment } from './district-art-palette';
import { applyIllustratedMaterial } from './illustrated-material';
import { lakeColors, paintWaterColor, type WaterProfile } from './district-water-palettes';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { unpackGzip } from './map-data.mjs';
import { buffer, conformSurface, drawRoads, createWater, drawWaterDetails, flatMesh, polygon, regionalRoadBatches,
  roadSurfaceLift, type RoadDetail } from './map-geometry';
import type { Expansion, ExpansionId, MapBounds } from './map-expansions';
import { iitCampusBounds, loadExpansionPlaces } from './map-expansions';
import { CityMotion } from './motion';
import { LandmarkPreviews } from './landmark-preview';
import { fortGrandOverview, inletVerge } from './fort-grand-overview';
import { fortGrandLanes, fortGrandRoads, isInletApproach, joinFortGrandInlet } from './fort-grand-roads';
import type { Place } from './places';
import { disposeTile, RegionTiles, type Building, type MapPolygon, type Road, type Tile } from './region';
import { createRoadGrades, fitParallelRoads, isMainRoad, pavementWidth } from './road-layout.mjs';
import { RoadClearance } from './road-clearance';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { setModelNight, SiteArt, type SiteLightAnchor } from './site-model-kit';
import { createStreetLights } from './street-lights';
import { loadTerrainField, type TerrainField } from './terrain';
import type { TimeMode } from './city';
import type { TransportFocus } from './transit-data';

type Manifest={
  tileSize:number;tiles:Record<string,MapBounds>;roads:Road[];parks:MapPolygon[];
  water:MapPolygon[];buildingCount:number;source:string;overviewBuildings?:Building[];
};
type Landcover=[number[][],string][];
type RoadCorrections=Record<string,Road['p'][]>;
export type Artwork={
  id:string;center:[number,number];near:number;far:number;build:(art:SiteArt)=>Generator<void>|Promise<Generator<void>>;
  masks?:number[][][];radius?:number;isTrain?:boolean;
  animate?:(model:T.Group,seconds:number,elevation:(x:number,z:number)=>number,span:number,coverage:SiteCoverage)=>number|void;
};
type ArtState={
  art:Artwork;bounds:T.Box3;coverage:SiteCoverage;model?:T.Group;loadedAt?:number;blocked?:boolean;
};
type Surface={
  feature:MapPolygon;mesh:T.Mesh<T.BufferGeometry,T.Material>;plain:T.MeshBasicMaterial;
  profile:WaterProfile;paint?:ReturnType<typeof createDistrictWater>;loadedAt?:number;
};
type Hooks={
  landmarkPlans?:import('./landmark-preview').LandmarkPlans;
  siteCoverage:(id:string)=>SiteCoverage|undefined;
  prepare:(group:T.Group)=>Promise<void>|undefined;
  waitForMotion:()=>Promise<void>|undefined;
  changed:()=>void;
  addPlace:(place:Place,terrain:TerrainField)=>void;
  addModel:(group:T.Group,id:string,coverage:SiteCoverage)=>()=>void;};

const fixedRoadDetail:RoadDetail={streets:{value:1},paths:{value:1},markings:{value:1}};

const models={
  reservoirs:()=>import('./lakes-models').then(module=>module.lakeExpansionModels),
  ramoji:()=>Promise.all([import('./ramoji-models'),import('./factory-west')])
    .then(([film,industry])=>[...film.ramojiModels,...industry.easternWorks]),
  'iit-hyderabad':()=>Promise.all([import('./iit-hyderabad-model'),import('./nh65-models'),import('./nagalapalle-model'),import('./factory-west')])
    .then(([campus,corridor,rail,industry])=>[...industry.westernWorks,...campus.iitHyderabadModels,...corridor.nh65Models,rail.nagalapalleArtwork,rail.nagalapalleTrainArtwork]),
};
const turn=()=>new Promise<void>(resolve=>setTimeout(resolve,0));
const canopyTints=['#6e895b','#7b9160','#87986d','#648355'];
const reserveTints=['#506e49','#648155','#698653','#5c7850'];
const terrainInk:Record<string,string>={
  scrub:'#a6b38d',wood:'#629059',forest:'#598650',garden:'#669457',park:'#66965e',nature_reserve:'#578852',pitch:'#7ba47b',
  playground:'#b7aa8b',grass:'#78a572',meadow:'#b1be94',farmland:'#b8bd96',orchard:'#99aa7d',
  bare_rock:'#b3ae9b',residential:'#c1b9a8',commercial:'#b8b7af',industrial:'#b4b3a5',parking:'#a6a9a4',
  recreation_ground:'#7da475',construction:'#b8ab8c',wetland:'#929e77',
};
const referenceDate='2026-12-03';
const wooded=/^(forest|wood|park|garden|orchard)$/;
const naturalGround=/^(scrub|wood|forest|orchard|farmland|meadow|grass|bare_rock|wetland)$/;

function patchBounds(points:number[][]) {
  const bounds=new T.Box3(),point=new T.Vector3();
  for(const [x,z] of points)bounds.expandByPoint(point.set(x,0,z));
  bounds.min.y=-55;bounds.max.y=90;
  return bounds;
}

function footprintCenter(points:number[][]):[number,number] {
  let x=0,z=0,signedArea=0;
  for(let i=0;i<points.length;i++){
    const [a,b]=points[i],[c,d]=points[(i+1)%points.length],weight=a*d-c*b;
    x+=(a+c)*weight;z+=(b+d)*weight;signedArea+=weight;
  }
  return Math.abs(signedArea)<.001?[points[0][0],points[0][1]]:[x/(3*signedArea),z/(3*signedArea)];
}

function shapeArea(points:number[][]) {
  let sum=0;
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[a,b]=points[(i+1)%points.length];
    sum+=x*b-z*a;
  }
  return Math.abs(sum*.5);
}

function plainGround() {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=32;
  const ctx=canvas.getContext('2d')!,random=seededRandom(187);
  for(let z=0;z<32;z++)for(let x=0;x<32;x++){
    const shade=(random()-.5)*12+Math.sin(z*1.4)*2;
    ctx.fillStyle=`rgb(${193+shade} ${205+shade} ${178+shade})`;ctx.fillRect(x,z,1,1);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function joinedGround(paint:HTMLImageElement,terrain:TerrainField,cityTerrain:TerrainField,cityPaint?:T.CanvasTexture,annual?:HTMLImageElement,landcover?:Landcover) {
  const canvas=document.createElement('canvas');
  canvas.width=paint.width;canvas.height=paint.height;
  const ctx=canvas.getContext('2d')!;
  ctx.drawImage(paint,0,0);
  if(annual)ctx.drawImage(annual,0,0,canvas.width,canvas.height);
  if(cityPaint?.image instanceof HTMLCanvasElement){
    const source=cityPaint.image;
    const [,north,,south]=terrain.bounds;
    const [,cityNorth,,citySouth]=cityTerrain.bounds;
    const scale=source.height/(citySouth-cityNorth);
    const strip=document.createElement('canvas');
    strip.width=Math.ceil(canvas.width*.065);strip.height=canvas.height;
    const edge=strip.getContext('2d')!;
    edge.drawImage(source,0,(north-cityNorth)*scale,1,(south-north)*scale,0,0,strip.width,strip.height);
    edge.globalCompositeOperation='destination-in';
    const fade=edge.createLinearGradient(0,0,strip.width-1,0);
    fade.addColorStop(0,'transparent');fade.addColorStop(1,'#fff');
    edge.fillStyle=fade;edge.fillRect(0,0,strip.width,strip.height);
    ctx.drawImage(strip,canvas.width-strip.width,0);
  }
  if(landcover?.length){
    const [west,north,east,south]=terrain.bounds;
    const px=canvas.width/(east-west),pz=canvas.height/(south-north);
    ctx.save();
    ctx.globalAlpha=.61;
    ctx.filter=`blur(${Math.max(1.3,1.55*(px+pz)/2)}px)`;
    for(const [outline,tint] of landcover){
      ctx.beginPath();
      for(const [i,[x,z]] of outline.entries()){
        if(i===0)ctx.moveTo((x-west)*px,(z-north)*pz);
        else ctx.lineTo((x-west)*px,(z-north)*pz);
      }
      ctx.closePath();ctx.fillStyle=tint;ctx.fill();
    }
    ctx.restore();
  }
  return new T.CanvasTexture(canvas);
}

function releaseQuery(id:ExpansionId) {
  const revision=id==='reservoirs'?import.meta.env.RESERVOIRS_REVISION:
    id==='iit-hyderabad'?import.meta.env.WEST_MAP_REVISION:undefined;
  return revision?`?v=${revision}`:'';
}

async function loadManifest(id:ExpansionId,signal:AbortSignal):Promise<Manifest> {
  const r=await fetch(`${import.meta.env.BASE_URL}data/extensions/${id}/manifest.json.gz${releaseQuery(id)}`,{signal,priority:'low'});
  if(!r.ok)throw new Error(`Map expansion ${id}: ${r.status}`);
  return (await unpackGzip(r)).json();
}

async function loadGroundPaint(id:ExpansionId,signal:AbortSignal,file='terrain-paint.webp') {
  const image=new Image();
  image.decoding='async';image.fetchPriority='low';
  image.src=`${import.meta.env.BASE_URL}data/extensions/${id}/${file}${releaseQuery(id)}`;
  try {await image.decode();return signal.aborted?undefined:image;}
  catch {return undefined;}
}

const reservoirAccess:RoadCorrections={
  // Leave room for the MGIT A-block arcades and the sports-ground gallery.
  'service:-1525.98,152.90:-1514.97,150.60':[[[-1526.04,153.06],[-1516.12,159.96],[-1512.75,154.29],[-1514.97,150.6]]],
  'service:-1507.69,154.73:-1510.98,158.19':[[[-1507.69,154.73],[-1507.88,155.25],[-1508.62,156.53],[-1509.01,157.27],[-1510.98,158.19]]],
  'service:-1517.67,158.50:-1526.00,171.43':[[[-1517.78,158.78],[-1525.94,171.48]]],
  'service:-1520.22,156.79:-1517.85,158.38':[[[-1520.22,156.79],[-1518.04,153.79],[-1516.32,153.78],[-1516.15,154.75],[-1518.12,158.58]]],
  'service:-1520.66,156.50:-1519.38,151.39':[[[-1520.66,156.5],[-1518.8,153.57],[-1519.61,151.65]]],
  'service:-1519.39,161.15:-1525.29,157.45':[[[-1519.56,161.04],[-1525.29,157.45]]],
  'service:-1524.08,168.62:-1529.94,164.92':[[[-1524.21,168.54],[-1529.94,164.92]]],

  // The cinema now owns the forecourt and soundstage yard. Route the
  // southern service lane through the parking opening, clear of the lobby.
  'service:-1294.51,170.44:-1290.42,168.68':[],
  'service:-1283.49,168.29:-1282.06,168.21':[],
  'service:-1282.06,168.21:-1281.36,168.19':[[[-1282.11,168.44],[-1281.36,168.19]]],
  'service:-1280.38,187.43:-1283.32,169.14':[[[-1280.38,187.43],[-1280.58,185.38],
    [-1279.55,184.64],[-1279.02,183.71],[-1282.22,174.65],[-1281.66,172.62],[-1282.17,171.96]]],
};

function applyRoadCorrections(roads:Road[],corrections?:RoadCorrections):Road[] {
  if(!corrections)return roads;
  return roads.flatMap(road=>{
    const coordinate=(point:number[])=>point.map(value=>value.toFixed(2)).join(',');
    const edit=corrections[road.k+':'+coordinate(road.p[0])+':'+coordinate(road.p.at(-1)!)];
    return edit?edit.map(p=>({...road,p})):road;
  });
}

export async function buildExpansion(area:Expansion,cityTerrain:TerrainField,hooks:Hooks,signal:AbortSignal,cityPaint?:T.CanvasTexture,cityPaintReady?:Promise<void>) {
  const [manifest,artwork,places,terrain,paint,annual,roadCorrections,iitLandcover]=await Promise.all([
    loadManifest(area.id,signal),models[area.id](),loadExpansionPlaces(area.id),
    area.extendsTerrain?loadTerrainField(`extensions/${area.id}/terrain.json`,signal,8,48,cityTerrain,releaseQuery(area.id)):cityTerrain,
    loadGroundPaint(area.id,signal),
    area.extendsTerrain?loadGroundPaint(area.id,signal,'terrain-annual.webp'):undefined,
    area.id==='iit-hyderabad'?import('./iit-hyderabad-road-corrections.json').then(module=>module.default):
      area.id==='reservoirs'?reservoirAccess:undefined,
    area.id==='iit-hyderabad'?import('./iit-hyderabad-landcover.json').then(module=>module.default as Landcover):undefined,
  ]);
  if(area.extendsTerrain)await cityPaintReady;
  if(signal.aborted)return;
  manifest.roads=applyRoadCorrections(manifest.roads,roadCorrections);
  if(area.id==='reservoirs'){
    manifest.roads.push(...fortGrandRoads);
  }
  const scene=new ExpansionScene(area,manifest,terrain,artwork,hooks,signal,paint,
    paint&&area.extendsTerrain?joinedGround(paint,terrain,cityTerrain,cityPaint,annual,iitLandcover):undefined,roadCorrections);
  await turn();
  if(!signal.aborted)await scene.buildSurfaces();
  if(!signal.aborted)await hooks.prepare(scene.root);
  if(signal.aborted){scene.dispose();return;}
  for(const place of places)hooks.addPlace(place,terrain);
  return scene;
}

export class ExpansionScene {
  readonly root=new T.Group();
  private readonly terrainInkRoot=new T.Group();
  private readonly roads=new T.Group();
  private readonly water=new T.Group();
  private readonly models=new T.Group();
  private readonly previews=new Map<T.Mesh,SiteCoverage>();
  private readonly landmarkPreviews:LandmarkPreviews;
  private readonly overviewBuildings=new T.Group();
  private readonly tiles:RegionTiles;
  private readonly art:ArtState[];
  private readonly compoundInfill=new Map<string,ArtState>();
  private readonly maskedArt:ArtState[];
  private readonly broadCanopies:{land:MapPolygon;bounds:T.Box3}[];
  private readonly canopyPaint?:ImageData;
  private readonly roadDetail:RoadDetail={streets:{value:0},paths:{value:0},markings:{value:0}};
  private readonly facadeDetail={value:0};
  private readonly surfaces:Surface[]=[];
  private readonly cleanup:(()=>void)[]=[];
  private readonly siteWaters:ReturnType<typeof createSiteWater>[]=[];
  private readonly clock={value:0};
  private readonly wash=createWater(this.clock);
  private readonly plainWater=this.wash.material;
  private readonly night={value:0};
  private readonly roadWidth:ReturnType<typeof fitParallelRoads>;
  private readonly gradeAt:ReturnType<typeof createRoadGrades>;
  private readonly surfaceGrid;
  private readonly motion:CityMotion;
  private mode:TimeMode='day';
  private solar?:T.Vector4;
  private building=false;
  private groundMap?:T.Texture;
  private landBatchData:{roads:Road[];bounds:T.Box3}[];

  constructor(readonly area:Expansion,private manifest:Manifest,readonly terrain:TerrainField,artwork:Artwork[],
      private hooks:Hooks,private signal:AbortSignal,private paint?:HTMLImageElement,ground?:T.Texture,private roadCorrections?:RoadCorrections) {
    this.root.name=`Map extension: ${area.id}`;
    this.roads.name='Extension main roads';
    this.water.name='Extension water';
    this.overviewBuildings.name='Regional landmark massings';
    this.surfaceGrid={bounds:terrain.bounds,segments:terrain.surfaceSegments,waterMaterial:this.plainWater};
    this.art=artwork.map(art=>{
      const [x,z]=art.center,radius=art.radius??Math.max(10,art.near*.35);
      return {art,bounds:patchBounds([[x-radius,z-radius],[x+radius,z+radius]]),coverage:{value:0}};
    });
    this.landmarkPreviews=new LandmarkPreviews(this.root,terrain,this.night,hooks.landmarkPlans);
    for(const {art,coverage} of this.art)this.landmarkPreviews.register(art,coverage);
    this.maskedArt=this.art.filter(entry=>entry.art.masks?.length);
    for(const entry of this.art){
      const plot=compoundContext(entry.art.id);
      if(plot)for(const id of plot.ids)this.compoundInfill.set(id,entry);
    }
    this.broadCanopies=manifest.parks.filter(land=>wooded.test(land.k??'')).map(land=>({land,bounds:patchBounds(land.p)}));
    if(paint){
      const map=document.createElement('canvas');
      map.width=192;map.height=Math.round(192*paint.height/paint.width);
      const context=map.getContext('2d',{willReadFrequently:true})!;
      context.drawImage(paint,0,0,map.width,map.height);
      this.canopyPaint=context.getImageData(0,0,map.width,map.height);
    }
    this.roadWidth=fitParallelRoads(manifest.roads);
    this.gradeAt=createRoadGrades(manifest.roads);
    this.landBatchData=regionalRoadBatches(manifest.roads,terrain.elevationRange);
    this.motion=new CityMotion({roads:manifest.roads,elevationRange:terrain.elevationRange});
    // Extensions contribute road traffic only. The city owns the trains
    // and Hussain Sagar boats, including their wake meshes and shaders.
    this.motion.setLayer('boats',false);
    this.motion.setLayer('trains',false);
    this.motion.setElevationSampler(this.elevation);
    this.motion.setRoadSamplers(this.roadY,(x,z,y,range)=>{
      const tile=this.tiles.at(x,z)?.object;
      const clearance=tile?.userData.roadClearance as RoadClearance|undefined;
      return clearance?.nearbyDistance(x,z,y,range)??range;
    },this.roadWidth);
    const meta={source:manifest.source,license:'ODbL-1.0',fetched:referenceDate,tileSize:manifest.tileSize,
      tiles:Object.keys(manifest.tiles),tileFormat:'gzip' as const,bounds:area.bounds,
      buildingCount:manifest.buildingCount,streetSegments:manifest.roads.length};
    this.tiles=new RegionTiles({meta},(tile,key,group)=>this.buildTile(tile,key,group),hooks.changed,undefined,{
      prepare:hooks.prepare,allowBuild:()=>!hooks.waitForMotion(),
      folder:`extensions/${area.id}`,query:releaseQuery(area.id),viewDistance:970,detailDistance:0,cacheSize:9,tileBounds:manifest.tiles,
    });
    this.root.add(this.terrainInkRoot,this.roads,this.water,this.models,this.tiles.root,this.motion.root,this.overviewBuildings);
    if(area.extendsTerrain){
      this.groundMap=ground??plainGround();
      this.groundMap.colorSpace=T.SRGBColorSpace;
      this.groundMap.needsUpdate=true;
    }
  }

  private readonly elevation=(x:number,z:number)=>this.terrain.sampleSurface(x,z);
  private readonly roadY=(x:number,z:number,road:{k?:string;y?:number;p:readonly (readonly number[])[]})=>
    this.elevation(x,z)+roadSurfaceLift(road)+this.gradeAt(x,z,road);

  get miniFeatures() {return this.manifest;}
  get hasGroundPaint() {return Boolean(this.paint);}

  *visibleLightGroups() {
    if(!this.root.visible)return;
    for(const {model,coverage} of this.art){
      if(!model?.visible||coverage.value<.04)continue;
      const anchors=model.userData.nightLights as SiteLightAnchor[];
      if(anchors?.length)yield {anchors,opacity:coverage.value};
    }
  }

  async buildSurfaces() {
    // Wide overviews can assemble multiple districts alongside the main
    // road batches. Leave time for input and rendering between batches.
    const budget=matchMedia('(pointer: coarse)').matches?2:3;
    let deadline=performance.now()+budget;
    for(const _ of this.surfaceSteps()){
      if(this.signal.aborted)return;
      if(performance.now()<deadline)continue;
      await turn();
      if(this.signal.aborted)return;
      deadline=performance.now()+budget;
    }
  }

  private *surfaceSteps():Generator<void> {
    // A wide network view can reveal the western terrain mid-gesture.
    // Charge its elevation and normal calculations to the surface budget.
    if(this.groundMap){
      const ground=new T.Group();
      this.root.add(ground);
      yield* this.terrain.groundPatches(ground,this.groundMap);
    }
    if(this.manifest.overviewBuildings)
      yield* this.buildMassings(this.overviewBuildings,this.manifest.overviewBuildings);
    for(const {roads} of this.landBatchData){
      const batch=new T.Group();
      this.roads.add(batch);
      yield* drawRoads(roads,batch,undefined,this.elevation,undefined,this.roadY,this.roadWidth);
    }
    this.landBatchData.length=0;
    if(this.area.id==='reservoirs'){
      // These lanes have no tile equivalents. Keep their pavement at every span.
      const edges=joinFortGrandInlet(this.manifest.water);
      if(edges.length)this.terrainInkRoot.add(inletVerge(edges,this.elevation));
      yield* drawRoads(fortGrandLanes,this.roads,fixedRoadDetail,this.elevation,undefined,this.roadY);
      for(const mesh of fortGrandOverview(this.elevation)){
        const coverage=this.hooks.siteCoverage(mesh.name)??{value:0};
        applySiteCoverage(mesh.material,coverage,false);
        this.previews.set(mesh,coverage);
        this.root.add(mesh);
        yield;
      }
    }
    for(const ground of this.manifest.parks){
      const mesh=this.landMesh(ground);
      if(mesh)this.terrainInkRoot.add(mesh);
      yield;
    }
    linkWaterBodies(this.manifest.water);
    const channels=this.manifest.water.filter(feature=>feature.line);
    if(channels.length)drawWaterDetails(channels,this.water,this.elevation,this.surfaceGrid);
    yield;
    for(const feature of this.manifest.water){
      if(feature.line||feature.p.length<3)continue;
      const flat:number[]=[];
      polygon(flat,feature.p,.045,feature.holes);
      const geometry=buffer(conformSurface(flat,this.elevation,this.surfaceGrid));
      geometry.computeBoundingBox();
      const label=feature.n??'Pond',area=shapeArea(feature.p);
      const plain=this.plainWater;
      const mesh=new T.Mesh(geometry,plain);
      mesh.name=label;this.water.add(mesh);
      const range:[number,number]=area>12000?[108,355]:area>500?[55,215]:[28,105];
      const profile:WaterProfile={name:label,at:footprintCenter(feature.p),detailRange:range,
        bankRange:area>12000?14:area>500?6:3,resolution:area>12000?256:64,colors:lakeColors};
      this.surfaces.push({feature,mesh,plain,profile});
      yield;
    }
  }

  private landMesh(ground:MapPolygon) {
    const tint=terrainInk[ground.k??''];
    if(!tint||ground.p.length<3||this.paint&&naturalGround.test(ground.k??''))return;
    // In Kokapet these are planning plots, often spanning several streets.
    // Let the terrain and individual compound landscaping supply their colour.
    if(this.area.id==='reservoirs'&&/^(residential|commercial|construction)$/.test(ground.k??'')){
      const [x,z]=ground.p[0];
      if(x>=-1650&&x<=-1270&&z>=-30&&z<=202)return;
    }
    const points:number[]=[];
    polygon(points,ground.p,-.019,ground.holes);
    if(!points.length)return;
    const mesh=flatMesh(conformSurface(points,this.elevation,this.surfaceGrid),tint);
    if(mesh.material instanceof T.MeshStandardMaterial)applyIllustratedMaterial(mesh.material,.91);
    mesh.name='Extension land cover';
    return mesh;
  }

  private *buildTile(tile:Tile,key:string,group:T.Group):Generator<void> {
    const [col,row]=key.split('_').map(Number),size=this.manifest.tileSize;
    const extents:MapBounds=[col*size,row*size,(col+1)*size,(row+1)*size];
    const roads=new T.Group(),buildings=new T.Group(),land=new T.Group(),trees=new T.Group();
    roads.name='local-roads';land.name='local-ground';buildings.name='local-buildings';trees.name='local-trees';
    group.name=`Extension tile ${key}`;
    group.userData.roadClearance=new RoadClearance(tile.buildings,this.elevation);
    group.add(roads,buildings,land,trees);
    const tileRoads=applyRoadCorrections(tile.roads,this.roadCorrections);
    const local=tileRoads.filter(road=>!isMainRoad(road));
    const localWidth=fitParallelRoads(local);
    const adjusted=(road:Road)=>isMainRoad(road)?this.roadWidth(road):localWidth(road);
    const approach=this.area.id==='reservoirs'&&key==='-7_8'?tileRoads.filter(isInletApproach):[];
    if(approach.length)yield* drawRoads(approach,group,fixedRoadDetail,this.elevation,undefined,this.roadY,adjusted);
    const streets=approach.length?tileRoads.filter(road=>!isInletApproach(road)):tileRoads;
    yield* drawRoads(streets,roads,this.roadDetail,this.elevation,undefined,this.roadY,adjusted);
    yield* this.buildMassings(buildings,tile.buildings);
    for(const park of tile.parks){
      if(shapeArea(park.p)<150){
        const mesh=this.landMesh(park);
        if(mesh)land.add(mesh);
      }
      yield;
    }
    const campus=iitCampusBounds;
    const containsOnlyCampus=this.area.extendsTerrain&&extents[0]>=campus[0]&&extents[1]>=campus[1]&&
      extents[2]<=campus[2]&&extents[3]<=campus[3];
    if(!containsOnlyCampus){
      const canopy=this.buildCanopies(tile,extents);
      if(canopy)trees.add(canopy);
      yield;
    }
    const lit=tileRoads.filter(road=>isMainRoad(road)||/^(residential|living_street)$/.test(road.k));
    const lights=createStreetLights(lit,extents,this.elevation);
    lights.visible=this.mode==='night'&&this.roadDetail.markings.value>0;
    group.add(lights);
  }

  private *buildMassings(group:T.Group,buildings:Building[]) {
    const batches=new Map<SiteCoverage|undefined,{points:number[];colors:number[];facades:number[]}>();
    const color=new T.Color(),roof=new T.Color(),wallFloors:number[]=[];
    for(const [index,building] of buildings.entries()){
      const [x,z]=footprintCenter(building.p);
      const match=this.maskedArt.find(({art,bounds})=>x>=bounds.min.x&&x<=bounds.max.x&&
        z>=bounds.min.z&&z<=bounds.max.z&&art.masks!.some(mask=>pointInPolygon(x,z,mask)));
      const coverage=match?.coverage??(building.id?this.compoundInfill.get(building.id)?.coverage:undefined);
      if(coverage&&this.landmarkPreviews.replaces(coverage))continue;
      let batch=batches.get(coverage);
      if(!batch)batches.set(coverage,batch={points:[],colors:[],facades:[]});
      const height=Math.max(.2,building.h||building.estimatedHeight||(building.levels??2)*.32);
      const y=this.terrain.buildingRoof(building.p,this.elevation(x,z),height,wallFloors,0,.17),first=batch.points.length;
      const seed=Math.abs(Math.round(x*31+z*17));
      const {floors,bayWidth,profile,finish,materialKey}=facadeFor(building,height,seed%103/103);
      if(building.facadeColor)color.set(building.facadeColor);
      else{
        regionalPigment(color,'walls',seed,x,z);
        if(finish===2)color.lerp(brickBaseColor,.58);
      }
      if(building.roofColor)roof.set(building.roofColor);
      else regionalPigment(roof,'roofs',seed,x,z);
      polygon(batch.points,building.p,y,building.holes);
      for(let i=first;i<batch.points.length;i+=3){
        batch.colors.push(roof.r,roof.g,roof.b);batch.facades.push(0,0,0,0);
      }
      for(const shape of [building.p,...building.holes??[]])for(let i=0;i<shape.length;i++){
        const [a,b]=shape[i],[c,d]=shape[(i+1)%shape.length];
        if(a===c&&b===d)continue;
        const lowA=shape===building.p?wallFloors[i]:Math.min(y-.1,this.elevation(a,b)-.17);
        const lowB=shape===building.p?wallFloors[(i+1)%shape.length]:Math.min(y-.1,this.elevation(c,d)-.17);
        batch.points.push(a,lowA,b,a,y,b,c,y,d,a,lowA,b,c,y,d,c,lowB,d);
        const bays=Math.max(1,Math.round(Math.hypot(a-c,b-d)/bayWidth));
        const strokeProfile=wallStrokeProfile(profile,bays);
        batch.facades.push(0,0,strokeProfile,materialKey,0,floors,strokeProfile,materialKey,bays,floors,strokeProfile,materialKey,
          0,0,strokeProfile,materialKey,bays,floors,strokeProfile,materialKey,bays,0,strokeProfile,materialKey);
        const shade=.82+Math.abs((a-c)/Math.hypot(a-c,b-d))*.18;
        for(let j=0;j<6;j++)batch.colors.push(color.r*shade,color.g*shade,color.b*shade);
      }
      if(index%120===119)yield;
    }
    for(const [coverage,{points,colors,facades}] of batches){
      const material=facadeMaterial(this.facadeDetail,this.night);
      if(coverage)applySiteCoverage(material,coverage,false);
      const geometry=buffer(points,colors);
      geometry.setAttribute('facade',new T.Float32BufferAttribute(facades,4));
      const mesh=new T.Mesh(geometry,material);
      mesh.name='Extension footprints';
      mesh.userData.coverage=coverage;
      group.add(mesh);
    }
  }

  private buildCanopies(tile:Tile,bounds:MapBounds) {
    const [west,north,east,south]=bounds;
    const onCompound=compoundTreeClearance(west,north,east,south);
    const random=seededRandom(Math.floor(west*23+north*41));
    const clearance=new RoadClearance(tile.buildings,this.elevation);
    const roadEdges=tile.roads.flatMap(road=>road.p.slice(1).map(([x,z],i)=>{
      const [a,b]=road.p[i],width=pavementWidth(road)*.5+.55;
      return {x,z,a,b,width};
    }));
    const terrain=this.terrain;
    const art=new SiteArt({id:'Extension canopies',center:[west,north]},terrain);
    let count=0,reserveCount=0;
    const [left,top,right,bottom]=iitCampusBounds;
    const fits=(x:number,z:number)=>{
      if(this.area.extendsTerrain&&x>=left&&x<=right&&z>=top&&z<=bottom)return false;
      if(onCompound?.(x,z)||clearance.nearbyDistance(x,z,this.elevation(x,z),1)<.75)return false;
      if(roadEdges.some(({x:u,z:v,a,b,width})=>{
        const dx=u-a,dz=v-b;
        if(x<Math.min(a,u)-width||x>Math.max(a,u)+width||z<Math.min(b,v)-width||z>Math.max(b,v)+width)return false;
        const t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);
        return (x-a-t*dx)**2+(z-b-t*dz)**2<width**2;
      }))return false;
      if(this.maskedArt.some(({art,bounds})=>bounds.min.x<=x&&bounds.max.x>=x&&bounds.min.z<=z&&bounds.max.z>=z&&
        art.masks!.some(ring=>pointInPolygon(x,z,ring))))return false;
      return !this.surfaces.some(({feature,mesh})=>{
        const bounds=mesh.geometry.boundingBox;
        return bounds&&x>=bounds.min.x&&x<=bounds.max.x&&z>=bounds.min.z&&z<=bounds.max.z&&
          pointInPolygon(x,z,feature.p)&&!feature.holes?.some(hole=>pointInPolygon(x,z,hole));
      });
    };
    const plant=(x:number,z:number,spread:number,reserve=false)=>{
      const palette=reserve?reserveTints:canopyTints;
      const tint=palette[Math.floor(random()*palette.length)];
      art.tree(x,z,(reserve ? .73 : .51)+random()*spread,tint);
      if(reserve)reserveCount++;else count++;
    };
    // Tree belt between the Golden Mile plots and the ORR service road.
    // Use the normal tile batch and its road, tower and plot clearances.
    if(this.area.id==='reservoirs'&&west<=-1405&&east>=-1373&&north<=4&&south>=22){
      const grove:MapPolygon['p']=[[-1405,4],[-1391,4],[-1373,13],[-1376,21],[-1384,19],[-1391,15],[-1404,13]];
      for(let z=4;z<21;z+=1.48)for(let x=-1405;x<-1373;x+=1.56){
        const u=x+random()*.94,v=z+random()*.94;
        if(pointInPolygon(u,v,grove)&&fits(u,v))plant(u,v,1.13,true);
      }
    }
    const candidates=new Map<string,MapPolygon>();
    const add=(land:MapPolygon)=>candidates.set(`${land.k}:${land.p[0]?.join(',')}`,land);
    for(const {land,bounds:{min,max}} of this.broadCanopies)
      if(min.x<east&&max.x>west&&min.z<south&&max.z>north)add(land);
    for(const land of tile.parks)if(wooded.test(land.k??''))add(land);
    for(const land of candidates.values()){
      const box=patchBounds(land.p);
      const left=Math.max(west,box.min.x),right=Math.min(east,box.max.x);
      const top=Math.max(north,box.min.z),bottom=Math.min(south,box.max.z);
      if(left>=right||top>=bottom)continue;
      const woody=land.k==='forest'||land.k==='wood';
      const reserve=land.n==='Mrugavani National Park';
      const attempts=Math.min(reserve?1200:woody?120:55,Math.ceil((right-left)*(bottom-top)/(reserve?2.7:woody?19:26)));
      for(let i=0;i<attempts&&(reserve?reserveCount<560:count<150);i++){
        const x=T.MathUtils.lerp(left,right,random()),z=T.MathUtils.lerp(top,bottom,random());
        if(reserve&&Math.sin(x*.42+z*.16)*Math.sin(z*.37-x*.19)<-.46)continue;
        if(!pointInPolygon(x,z,land.p)||land.holes?.some(hole=>pointInPolygon(x,z,hole)))continue;
        if(fits(x,z))plant(x,z,reserve?1.42:woody?1.38:.89,reserve);
      }
    }
    if(this.canopyPaint){
      const {width,height,data}=this.canopyPaint;
      const [a,b,c,d]=this.area.extendsTerrain?this.terrain.bounds:this.area.bounds;
      const patches=[...candidates.values()];
      for(let z=north+4;z<south-3&&count<150;z+=6.5)for(let x=west+4;x<east-3&&count<150;x+=6.5){
        const u=x+(random()-.5)*4,v=z+(random()-.5)*4;
        const col=Math.floor((u-a)/(c-a)*width),row=Math.floor((v-b)/(d-b)*height);
        if(col<0||row<0||col>=width||row>=height)continue;
        const i=(row*width+col)*4;
        const green=data[i+1]-data[i],cover=T.MathUtils.smoothstep(green,14,26);
        if(data[i+3]<90||data[i]>163||random()>cover*.69)continue;
        if(patches.some(land=>pointInPolygon(u,v,land.p))||!fits(u,v))continue;
        plant(u,v,cover*1.08+.32);
      }
    }
    return count||reserveCount?art.finish({value:1}):undefined;
  }

  private async buildArtwork(entry:ArtState) {
    this.building=true;
    const {art,coverage}=entry,site=new SiteArt(art,this.terrain);
    try {
      // Do not assemble landmarks inside the render callback. Yield between
      // sections and pause in-flight work as soon as camera input resumes.
      const sections=await art.build(site);
      let done=false;
      while(!done){
        await turn();
        const wait=this.hooks.waitForMotion();
        if(wait)await wait;
        if(this.signal.aborted){sections.return(undefined);return;}
        const deadline=performance.now()+4;
        do{done=!!sections.next().done;}while(!done&&performance.now()<deadline);
      }
      if(this.signal.aborted)return;
      const model=site.finish(coverage,({feature,geometry})=>{
        const water=createSiteWater(feature,this.clock);
        water.setTime(this.mode);
        if(this.solar)water.setSolar(this.solar);
        applySiteCoverage(water.material,coverage,true);
        this.siteWaters.push(water);
        const mesh=new T.Mesh(geometry,water.material);
        mesh.name='site-water';
        return mesh;
      });
      if(site.parkedBuses){
        const {installParkedFleet}=await import('./parked-fleet');
        if(this.signal.aborted){disposeTile(model);return;}
        installParkedFleet(model,site.parkedBuses,coverage,this.signal);
      }
      if(site.parkedVehicles){
        const {installParking}=await import('./street-parking');
        if(this.signal.aborted){disposeTile(model);return;}
        installParking(model,site.parkedVehicles,coverage,this.signal);
      }
      if(site.pedestrianRoutes){
        const {createPedestrians}=await import('./site-pedestrians');
        if(this.signal.aborted){disposeTile(model);return;}
        const walkers=createPedestrians(site,art.center,coverage,site.pedestrianRoutes);
        model.add(walkers.group);
        model.userData.updateWalkers=walkers.update;
      }
      await this.hooks.prepare(model);
      if(this.signal.aborted){disposeTile(model);return;}
      model.visible=false;entry.model=model;entry.loadedAt=performance.now();
      this.models.add(model);setModelNight(model,this.mode==='night');
      this.cleanup.push(this.hooks.addModel(model,art.id,coverage));
    }catch(error){
      entry.blocked=true;
      console.warn('Extension landmark unavailable',art.id,error);
    }finally{
      site.dispose();this.building=false;this.hooks.changed();
    }
  }

  setTime(mode:TimeMode) {
    if(this.mode===mode)return;
    this.mode=mode;
    this.night.value=mode==='night'?1:0;
    for(const group of this.models.children)setModelNight(group,this.night.value>0);
    for(const surface of this.surfaces){
      if(!this.solar)surface.plain.color.set(surface.profile.colors[mode].deep);
      surface.paint?.setTime(mode);
    }
    for(const water of this.siteWaters)water.setTime(mode);
  }

  setSolar(solar:T.Vector4) {
    if(this.solar!==solar){
      this.solar=solar;
      for(const surface of this.surfaces)surface.paint?.setSolar(solar);
      for(const water of this.siteWaters)water.setSolar(solar);
    }
    this.wash.solar.value=solar;
    paintWaterColor(this.plainWater.color,solar);
  }

  resumeGeometry(){this.tiles.resumeGeometry();}

  hide() {
    this.root.visible=false;this.tiles.suspend();
  }

  update(camera:T.OrthographicCamera,target:T.Vector3,view:T.Frustum,span:number,time:number,seconds:number,
      trees:boolean,traffic:boolean,trains:boolean,animate:boolean,mode:TransportFocus,selected?:string) {
    this.root.visible=true;this.clock.value=seconds;
    this.tiles.update(camera,target,span);
    for(const [mesh,coverage] of this.previews)mesh.visible=coverage.value<1;
    this.overviewBuildings.visible=!this.tiles.root.visible||!this.tiles.root.children.some(tile=>tile.visible);
    let pending=false,candidate:ArtState|undefined,score=Infinity;
    const close=1-T.MathUtils.smoothstep(span,205,530);
    this.facadeDetail.value=1-T.MathUtils.smoothstep(span,105,365);
    this.roadDetail.streets.value=1-T.MathUtils.smoothstep(span,390,810);
    this.roadDetail.paths.value=close;
    this.roadDetail.markings.value=close;
    for(const entry of this.art){
      const {art,model,coverage,bounds}=entry;
      const visible=view.intersectsBox(bounds)&&(trees||!art.id.startsWith('iith-grove-'))&&
        (!art.isTrain||mode==='rail'||mode==='city'&&trains);
      if(model){
        const arrive=animate?T.MathUtils.smoothstep(time-entry.loadedAt!,0,260):1;
        coverage.value=visible?arrive*(1-T.MathUtils.smoothstep(span,art.near,art.far)):0;
        if(coverage.value>0)coverage.value*=art.animate?.(model,this.clock.value,this.elevation,span,coverage)??1;
        model.visible=coverage.value>0;
        if(model.visible){
          model.userData.updateMachines?.(this.clock.value,this.mode==='night');
          model.userData.updateWalkers?.(this.clock.value);
        }
        pending ||= model.visible&&arrive<1;
      }else if(!entry.blocked&&!this.building&&visible&&span<art.far*1.16){
        const distance=art.id===selected?-1:Math.hypot(target.x-art.center[0],target.z-art.center[1]);
        if(distance<score){candidate=entry;score=distance;}
      }
    }
    if(this.landmarkPreviews.update(view,trees&&span<750,span,1.4,target))pending=true;
    if(candidate&&!this.hooks.waitForMotion()){void this.buildArtwork(candidate);pending=true;}
    for(const tile of this.tiles.root.children){
      if(!tile.visible)continue;
      for(const group of tile.children){
        if(group.name==='local-roads')group.visible=this.roadDetail.streets.value>0;
        if(group.name==='local-trees')group.visible=trees&&span<520;
        if(group.name==='street-lights')group.visible=this.night.value>0&&span<330;
        if(group.name==='local-buildings')for(const mesh of group.children)
          mesh.visible=(mesh.userData.coverage?.value??0)<1;
      }
    }
    for(const surface of this.surfaces){
      const {feature,profile,mesh,plain}=surface,[near,far]=profile.detailRange;
      const box=mesh.geometry.boundingBox;
      const amount=span<far&&box&&view.intersectsBox(box)?1-T.MathUtils.smoothstep(span,near,far):0;
      if(amount&&!surface.paint){
        surface.paint=createDistrictWater(feature,profile,this.clock);
        surface.paint.setTime(this.mode);
        if(this.solar)surface.paint.setSolar(this.solar);
        surface.loadedAt=time;
      }
      const paint=surface.paint;
      if(paint&&amount){
        const arrive=T.MathUtils.smoothstep(time-surface.loadedAt!,0,350);
        paint.detail.value=amount;
        paint.paint.value=amount*arrive;
        paint.material.color.copy(plain.color);
        mesh.material=paint.paint.value>0?paint.material:plain;
        pending ||= arrive<1;
      }else mesh.material=plain;
    }
    if(traffic&&mode==='city'){
      this.motion.root.visible=true;
      this.motion.update(this.clock.value,span,camera,this.mode);
      if(this.motion.roadTrafficPending&&!this.hooks.waitForMotion())pending=this.motion.prepareRoadTraffic(span,3,this.hooks.prepare,this.hooks.changed)||pending;
    }else this.motion.root.visible=false;
    return pending;
  }

  dispose() {
    this.tiles.dispose();
    this.tiles.root.removeFromParent();
    disposeTile(this.root);
    this.plainWater.dispose();
    for(const {paint,mesh} of this.surfaces){
      if(paint){
        if(paint.material!==mesh.material)paint.material.dispose();
        paint.dispose();
      }
    }
    for(const water of this.siteWaters)water.dispose();
    for(const cleanup of this.cleanup)cleanup();
    this.groundMap?.dispose();
    this.root.clear();this.root.removeFromParent();
  }
}
