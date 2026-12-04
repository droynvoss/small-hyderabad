import * as T from 'three';
import type {City, TimeMode} from './city';
import {alignHyderabadFlyovers, roadKey} from './hyderabad-flyovers.mjs';
import {trafficPath} from './motion';
import type {Road} from './region';
import { expansionAt, iitCampusBounds, type ExpansionId } from './map-expansions';
import {intersectingPaths, roadBetween, roadIndex} from '../tests/map-regression-geometry.mjs';

type Point=[number,number];
type View=Parameters<City['restore']>[0]&{time:TimeMode;layers:Record<string,boolean>};
type RoadRoute={name:string;way:Point[]};
type Crossing={raised:[Point,Point];lower:[Point,Point]};

export function installMapRegressionProbe(city:City,selectPlace:(id:string)=>void) {
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,300);
  const vehicle=new T.Object3D();
  const reference=new T.Vector3();
  const previousVehicle=new T.Object3D();
  let roads:Promise<Map<string,Road[]>>|undefined;

  function drawables(root:T.Object3D) {
    const meshes:T.Mesh[]=[];
    root.traverseVisible(item=>{if(item instanceof T.Mesh)meshes.push(item);});
    return meshes;
  }

  function surfaceAt(meshes:T.Mesh[],[x,z]:Point) {
    ray.ray.origin.set(x,150,z);
    return ray.intersectObjects(meshes,false).map(hit=>hit.point.y);
  }

  function roadSurface() {
    return [...drawables(city['regionRoads']),...drawables(city['bridge'].group)];
  }

  async function roadMetrics(routes:RoadRoute[],crossing?:Crossing) {
    roads??=fetch(new URL('/data/road-centerlines.json',location.origin))
      .then(response=>{
        if(!response.ok)throw Error('Road centerlines returned '+response.status);
        return response.json();
      }).then(data=>roadIndex(alignHyderabadFlyovers(data)));
    const index=await roads,visibleRoads=roadSurface();
    const motion=city['motion'],height=city['roadHeightAt'],clearance=city['roadClearanceAt'];
    const runs=[];
    for(const {way,name} of routes){
      const first:Road|undefined=roadBetween(index,way[0],way[1]);
      const path=first?trafficPath(first,index,new Map()):undefined;
      if(!path)throw Error(name+' has no traffic path');
      for(const point of way.slice(1,-1)){
        const seam=path.points.findIndex(p=>roadKey(p)===roadKey(point));
        if(seam<=0||seam===path.points.length-1)throw Error(name+' has a broken join at '+point.join(', '));
        const distance=path.lengths[seam];
        let jump=0,climb=0,turn=0,wall=Infinity,deckError=0;
        const sampleStep=.14;
        for(let i=-8;i<=8;i++){
          motion['positionRoadVehicle'](path,distance+i*sampleStep,1,vehicle);
          const {x,y,z}=vehicle.position;
          if(i>-8){
            jump=Math.max(jump,Math.hypot(x-previousVehicle.position.x,z-previousVehicle.position.z));
            climb=Math.max(climb,Math.abs(y-previousVehicle.position.y));
            turn=Math.max(turn,vehicle.quaternion.angleTo(previousVehicle.quaternion));
          }
          previousVehicle.position.copy(vehicle.position);
          previousVehicle.quaternion.copy(vehicle.quaternion);
          wall=Math.min(wall,clearance(x,z,y,.7));
          if(i===0||Math.abs(i)===8){
            const surfaces=surfaceAt(visibleRoads,[x,z]);
            deckError=Math.max(deckError,Math.min(100,...surfaces.map(deck=>Math.abs(deck-y))));
          }
        }
        runs.push({name,point,jump,climb,turn,wall,deckError});
      }
    }
    let levelGap:number|undefined;
    if(crossing){
      const raised=roadBetween(index,...crossing.raised),lower=roadBetween(index,...crossing.lower);
      const point=raised&&lower&&intersectingPaths(raised.p,lower.p);
      if(!point)throw Error('The surveyed flyover and underpass no longer cross');
      levelGap=height(point[0],point[1],raised)-height(point[0],point[1],lower);
    }
    return {runs,levelGap};
  }

  function waterMetrics(wet:Point[],dry:Point[]) {
    const meshes=drawables(city['detailedWater']);
    return {
      wet:wet.map(point=>({
        point,clearance:(surfaceAt(meshes,point)[0]??-150)-city['elevationAt'](...point),
      })),
      dry:dry.map(point=>({point,water:surfaceAt(meshes,point).length>0})),
    };
  }

  function waterDetailAt(wet:Point[]) {
    const region=city['regionalWater'];
    const exterior=[...city['expansionScenes'].values()].filter(scene=>scene.root.visible)
      .flatMap(scene=>[
        ...drawables(scene.root.getObjectByName('Extension water')!),
        ...drawables(scene.root).filter(mesh=>mesh.name==='site-water'),
      ]);
    const meshes=[...drawables(city['detailedWater']),...drawables(city['siteModels']),
      ...(region?drawables(region.group):[]),...exterior];
    return wet.map(point=>{
      ray.ray.origin.set(point[0],150,point[1]);
      const hit=ray.intersectObjects(meshes,false).find(({object})=>{
        const material=(object as T.Mesh).material;
        return !Array.isArray(material)&&material.opacity>.04;
      });
      const mesh=hit?.object as T.Mesh|undefined;
      const material=mesh?.material;
      const effect=!Array.isArray(material)?material?.userData.waterDetail:undefined;
      const blend=effect&&!Array.isArray(material)?(material?.userData.waterPaint?.value??1)*(material?.opacity??1):0;
      return {point,name:mesh?.name??null,strength:effect?.value??0,blend,painted:Boolean(effect)};
    });
  }

  function terrainMetrics(model:string,points:Point[]) {
    const ground=city.root.getObjectByName(model)?.getObjectByName('ground');
    if(!ground)throw Error(model+' has no terrain-following mesh');
    const meshes=drawables(ground);
    return points.map(point=>({
      point,clearance:(surfaceAt(meshes,point)[0]??-150)-city['elevationAt'](...point),
    }));
  }

  function corridorRoadClearance(model:string,points:Point[],elevated:Point[]=[],ceiling?:number) {
    const scenery=city.root.getObjectByName(model);
    if(!scenery)throw Error(model+' is missing');
    const art=drawables(scenery),roads=roadSurface();
    const tracks=drawables(city['tracks']);
    const clearance=(point:Point,meshes:T.Mesh[],min:number)=>{
      const terrain=city['elevationAt'](...point),deck=surfaceAt(meshes,point)[0];
      const detail=surfaceAt(art,point).find(y=>ceiling===undefined||deck===undefined||y-deck<ceiling);
      return {point,deck:deck===undefined?null:deck-terrain,min,
        above:deck===undefined||detail===undefined?null:detail-deck};
    };
    return [...points.map(point=>clearance(point,roads,.07)),...elevated.map(point=>clearance(point,tracks,1.20))];
  }

  function stationRailClearance(model:string,points:Point[],overpass=false) {
    const station=city['railStations'].getObjectByName(model);
    const tracks=station?.getObjectByName('station-track-details');
    if(!station||!tracks)throw Error(model+' has no detailed tracks');
    const rails=drawables(tracks);
    const decks=overpass?roadSurface():[];
    return points.map(point=>{
      const track=surfaceAt(rails,point)[0];
      const deck=overpass?surfaceAt(decks,point)[0]:undefined;
      return {point,rail:track===undefined?null:track-city['elevationAt'](...point),
        gap:track===undefined||deck===undefined?null:deck-track};
    });
  }

  function railwayClearance(points:Point[],layer:'mapped'|'route'|'highlight') {
    const highlight=city['transitHighlights'].rail;
    const root=layer==='highlight'?(highlight.near.visible?highlight.near:highlight.far):city['groundRail'];
    const names={mapped:'mapped-railway-track',route:'railway-route-track',highlight:'railway-highlight'};
    const mesh=drawables(root).filter(part=>part.name===names[layer]);
    return points.map(point=>{
      const track=surfaceAt(mesh,point)[0];
      return track===undefined?null:track-city['elevationAt'](...point);
    });
  }

  function railwayOverpassGap(point:Point) {
    const [rail]=railwayClearance([point],'mapped');
    const [deck]=surfaceAt(roadSurface(),point);
    return rail===null||deck===undefined?null:deck-city['elevationAt'](...point)-rail;
  }

  function metroStructureHeights(id:string,points:Point[]) {
    const model=city['metroModels'].getObjectByName(id);
    if(!model?.visible)return [];
    const meshes=drawables(model).filter(mesh=>['solid','metal','ground'].includes(mesh.name));
    return points.map(point=>Math.max(-150,...surfaceAt(meshes,point))-city['elevationAt'](...point));
  }

  function stationAccess() {
    const overlay=city['stationAccessOverlay'];
    return overlay?.visible?{station:overlay.userData.station,count:overlay.children.length}:null;
  }

  function aviaryMetrics(points:Point[]) {
    const groups=new Set<T.Object3D>();
    for(const [x,z] of points){
      const group=city['tiles'].at(x,z)?.object;
      if(group)groups.add(group);
    }
    const roofs=[...groups].flatMap(drawables).filter(mesh=>mesh.geometry.hasAttribute('facade'));
    if(!roofs.length)throw Error('The surrounding building geometry is missing');
    return points.map(point=>({point,roof:surfaceAt(roofs,point)[0]??null}));
  }

  function prepareView(view:View) {
    document.querySelector<HTMLDialogElement>('#map-detail')?.close();
    city.setTime(view.time);
    for(const [layer,enabled] of Object.entries(view.layers))city.setLayer(layer,enabled);
    city.restore(view);
    city['simTime']=37.2;
    city['needsRender']=true;
  }

  function ready([x,z]:Point,model?:string,expansion?:ExpansionId) {
    const area=expansionAt(x,z),exterior=area&&city['expansionScenes'].get(area.id);
    if(exterior?.root.visible){
      if(!model)return true;
      if(exterior.root.getObjectByName(model)?.visible)return true;
    }
    if(expansion)return false;
    const tile=city['tiles'].at(x,z);
    const detail=model&&city['siteDetails'].find(entry=>entry.site.id===model);
    const station=model&&city['railStations'].getObjectByName(model);
    return Boolean(tile?.object?.visible&&tile.detail&&
      (!model||(detail&&detail.model?.visible&&detail.coverage.value>.08)||(station&&station.visible)));
  }

  function expansionMetrics(id:ExpansionId,model:string|undefined,roadProbes:Point[]|null) {
    const exterior=city['expansionScenes'].get(id);
    if(!exterior?.root.visible)return null;
    const object=model&&exterior.root.getObjectByName(model);
    const art=object&&object.visible?drawables(object):[];
    const localRoads:T.Mesh[]=[];
    exterior.root.traverseVisible(group=>{if(group.name==='local-roads')localRoads.push(...drawables(group));});
    const roads=[...roadSurface(),...drawables(exterior.root.getObjectByName('Extension main roads')!),...localRoads];
    const mode=(name:string)=>art.filter(mesh=>mesh.name===name&&mesh.visible).length;
    return {
      roofMeshes:mode('solid')+mode('metal')+mode('glass'),
      lights:art.filter(mesh=>mesh.material instanceof T.MeshStandardMaterial&&mesh.material.emissiveIntensity>.3).length+
        mode('window-light'),
      lampSources:[...exterior.visibleLampAnchors(city.controls.target.x,city.controls.target.z,city.getSpan()*.67)].length,
      roads:(roadProbes??[]).map(point=>{
        const deck=surfaceAt(roads,point)[0];
        return {point,clearance:deck===undefined?null:deck-exterior.terrain.sampleSurface(...point),
          artAboveDeck:deck===undefined?null:(surfaceAt(art,point)[0]??-150)-deck};
      }),
      elevationRange:exterior.terrain.elevationRange,
      onCampus:city.controls.target.x>=iitCampusBounds[0]&&city.controls.target.x<=iitCampusBounds[2]&&
        city.controls.target.z>=iitCampusBounds[1]&&city.controls.target.z<=iitCampusBounds[3],
      painted:exterior.hasGroundPaint,
      overviewBuildings:drawables(exterior.root.getObjectByName('Regional landmark massings')!).length,
    };
  }
  function reservoirFraming(name:string) {
    if(city['animation']||Math.abs(city['detailOffset']-city['detailOffsetTarget'])>.6)return undefined;
    const group=city['expansionScenes'].get('reservoirs')?.root.getObjectByName('Extension water');
    const mesh=group?.getObjectByName(name);
    if(!(mesh instanceof T.Mesh))return undefined;
    const vertices=mesh.geometry.getAttribute('position');
    let maxX=0,maxY=0;
    for(let i=0;i<vertices.count;i++){
      reference.fromBufferAttribute(vertices,i).project(city.camera);
      maxX=Math.max(maxX,Math.abs(reference.x));maxY=Math.max(maxY,Math.abs(reference.y));
    }
    return {maxX,maxY};
  }

  function card() {
    const dialog=document.querySelector<HTMLDialogElement>('#map-detail');
    const canvas=city.renderer.domElement;
    reference.copy(city.controls.target).project(city.camera);
    return {
      open:Boolean(dialog?.open),
      landmarkY:canvas.getBoundingClientRect().top+(1-reference.y)*canvas.clientHeight/2,
      panelY:dialog?.getBoundingClientRect().top,
      shifted:Boolean(city.camera.view?.enabled),
      lightPositions:city['landmarkLamps'].filter(light=>light.intensity>.04).map(light=>light.position.toArray()),
    };
  }

  function lightHandoff() {
    const destination=city.root.getObjectByName('secretariat');
    if(!destination)throw Error('Secretariat light destination is missing');
    const lamps=city['landmarkLamps'],anchors=city['lampAnchors'];
    const saved=lamps.map((light,i)=>({
      intensity:light.intensity,position:light.position.clone(),distance:light.distance,anchor:anchors[i],
    }));
    const target=city.controls.target.clone(),paused=city['paused'];
    let moves=0,brightestMove=0;
    try{
      city['paused']=false;
      city.controls.target.copy(destination.position);
      for(let step=0;step<105;step++){
        const before=lamps.map(light=>({intensity:light.intensity,position:light.position.clone()}));
        city['updateLandmarkLamps'](48,1/30);
        for(const [i,light] of lamps.entries()){
          if(light.position.equals(before[i].position))continue;
          moves++;
          brightestMove=Math.max(brightestMove,before[i].intensity);
        }
      }
    }finally{
      city.controls.target.copy(target);
      city['paused']=paused;
      for(const [i,state] of saved.entries()){
        lamps[i].position.copy(state.position);
        lamps[i].intensity=state.intensity;
        lamps[i].distance=state.distance;
        anchors[i]=state.anchor;
      }
    }
    return {moves,brightestMove};
  }

  function siteMetrics(id:string) {
    const model=city['siteDetails'].find(detail=>detail.site.id===id)?.model??city['railStations'].getObjectByName(id)
      ??[...city['expansionScenes'].values()].find(scene=>scene.root.visible&&scene.root.getObjectByName(id))?.root.getObjectByName(id);
    if(!model?.visible)return null;
    const meshes=drawables(model);
    return {geometry:meshes.length,
      lights:meshes.filter(mesh=>mesh.material instanceof T.MeshStandardMaterial&&mesh.material.emissiveIntensity>.3).length};
  }

  function cityOverview(){
    const target=city.controls.target,frame=city['overviewFrame'](),span=city.getSpan();
    return {span,x:target.x,z:target.z,mode:city['transportFocus'],
      settled:!city['animation']&&Math.abs(span-frame.span)<1&&Math.hypot(target.x-frame.x,target.z-frame.z)<1,
      tracking:city['trackedFlight']!==undefined||city['trackedTrain']!==undefined,
      selected:city.selected,angle:city.getOrientation().angle};
  }

  Object.assign(window,{mapRegression:{prepareView,ready,roadMetrics,waterMetrics,waterDetailAt,terrainMetrics,
    corridorRoadClearance,stationRailClearance,railwayClearance,railwayOverpassGap,
    setTransportFocus:(focus:Parameters<City['setTransportFocus']>[0])=>city.setTransportFocus(focus),
    metroStructureHeights,stationAccess,aviaryMetrics,selectPlace,card,lightHandoff,expansionMetrics,reservoirFraming,siteMetrics,cityOverview}});
}
