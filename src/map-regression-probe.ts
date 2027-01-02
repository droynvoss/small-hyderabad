import { mgbsCanopyHeight, mgbsEntrances, mgbsSkywalks, mgbsStationId } from './mgbs-layout';
import * as T from 'three';
import type {City, TimeMode} from './city';
import {alignHyderabadFlyovers, roadKey} from './hyderabad-flyovers.mjs';
import { trafficPath, METRO_TRAIN_HEIGHT } from './motion';
import type {Road} from './region';
import { expansionAt, iitCampusBounds, type ExpansionId } from './map-expansions';
import { ameerpetArms, ameerpetPoint } from './ameerpet-layout';
import { mindspaceDeckWidth, mindspaceLayout } from './raidurg-skywalk-layout';
import {intersectingPaths, roadBetween, roadIndex} from '../tests/map-regression-geometry.mjs';

type Point=[number,number];
type View=Parameters<City['restore']>[0]&{time:TimeMode;layers:Record<string,boolean>};
type RoadRoute={name:string;way:Point[];exit?:[Point,Point]};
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
    for(const {way,name,exit} of routes){
      const first:Road|undefined=roadBetween(index,way[0],way[1]);
      const branch=exit&&roadBetween(index,...exit);
      if(exit&&!branch)throw Error(name+' has no exit ramp');
      const path=first?trafficPath(first,index,new Map(),branch):undefined;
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
    // The overlay and its source share vertex positions. At equal ray
    // distance inspect the bank visible above the source via depth bias.
    const meshes=[...(region?drawables(region.group):[]),
      ...drawables(city['detailedWater']),...drawables(city['siteModels']),...exterior];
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

  function terrainMetrics(model:string|string[],points:Point[]) {
    const ids=Array.isArray(model)?model:[model];
    const meshes=ids.flatMap(id=>{
      const site=city.root.getObjectByName(id);
      return site?drawables(site).filter(mesh=>mesh.name==='ground'):[];
    });
    if(!meshes.length)throw Error(model+' has no terrain-following mesh');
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
    const pavement=points.map(point=>{
      const streets=city['tiles'].at(...point)?.object?.userData.style?.streets as T.Group|undefined;
      return clearance(point,streets?[...roads,...drawables(streets)]:roads,.07);
    });
    return [...pavement,...elevated.map(point=>clearance(point,tracks,1.20))];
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
    const meshes=drawables(model).filter(mesh=>['solid','metal','ground','roof-glazing'].includes(mesh.name));
    return points.map(point=>Math.max(-150,...surfaceAt(meshes,point))-city['elevationAt'](...point));
  }

  function ameerpetClearance() {
    const model=city['metroModels'].getObjectByName('metro-ameerpet');
    if(!model?.visible)return null;
    const art=drawables(model);
    const ground=art.filter(mesh=>mesh.name==='ground');
    const structures=art.filter(mesh=>['solid','glass','metal'].includes(mesh.name));
    const tile=city['tiles'].at(-215,-339)?.object;
    if(!tile?.visible)return null;
    const roads=[...roadSurface(),...drawables(tile.userData.style.streets)];
    const elevation=city['elevationAt'];
    const travels=[{line:'metro-red',u:0},{line:'metro-blue',u:-2.18}].map(({line,u})=>{
      const conflicts=[];
      for(const v of [-6,-5,-3,0,2,4,5])for(const side of [-.37,0,.37]){
        const track=u+(line==='metro-blue'?(v-.9)*.037:0),point=ameerpetPoint(track+side,v);
        const [x,z]=ameerpetPoint(track,v);
        const y=city['guidewayGrade'](line,x,z)+METRO_TRAIN_HEIGHT;
        const obstruction=surfaceAt(structures,point).find(h=>h>y+.024&&h<y+.54);
        if(obstruction!==undefined)conflicts.push({point,height:obstruction-y});
      }
      return {line,conflicts};
    });
    const streets=[-7,-4.82,-3.1,-.09,2.14,4.21,5.42].flatMap(v=>[-1.13,.88].map(u=>ameerpetPoint(u,v)));
    for(const [u,v] of [[2.69,-8.37],[2.66,-5.58],[2.76,.89],[2.75,2.82],[4.3,-2.48],[-5,-2.16]]){
      streets.push(ameerpetPoint(u,v));
    }
    const roadClearance=streets.map(point=>{
      const lane=surfaceAt(roads,point)[0];
      const collision=lane===undefined?[]:art.flatMap(mesh=>surfaceAt([mesh],point).filter(y=>y>lane+.022&&y<lane+.43).map(y=>[mesh.name,y-lane]));
      return {point,lane:lane===undefined?null:lane-elevation(...point),collision};
    });
    const approaches=ameerpetArms.map(arm=>({
      label:arm.label,
      stair:surfaceAt(structures,arm.stairs).some(y=>y>elevation(...arm.stairs)+.31),
      lift:surfaceAt(structures,arm.lift).some(y=>y>elevation(...arm.lift)+.98),
      paved:surfaceAt(ground,arm.stairs).some(y=>y>elevation(...arm.stairs)+.08),
    }));
    return {travels,roadClearance,approaches,
      lightMeshes:art.filter(mesh=>mesh.name==='lamp'&&!Array.isArray(mesh.material)&&
        (mesh.material as T.MeshStandardMaterial).emissiveIntensity>1).length};
  }

  function mgbsTransferClearance() {
    const model=city['metroModels'].getObjectByName(mgbsStationId),bus=city['siteModels'].getObjectByName('mahatma-gandhi-bus-station');
    if(!model?.visible)return null;
    const tile=city['tiles'].at(231,289)?.object;
    if(!tile?.visible)return null;
    const ground=city['elevationAt'],layout=mgbsSkywalks(ground);
    const meshes=drawables(model),steel=meshes.filter(mesh=>mesh.name==='metal'),solids=meshes.filter(mesh=>mesh.name==='solid');
    const roads=[...roadSurface(),...drawables(tile.userData.style.streets)].filter(mesh=>!/^Road (footway|cycleway|path)$/.test(mesh.name));
    const buildings=drawables(tile).filter(mesh=>mesh.geometry.hasAttribute('facade'));
    const segments=Object.entries(layout).map(([name,path])=>{
      const collisions=[],missing=[];
      let checked=0,roadClear=Infinity,roadPoint:Point|undefined;
      for(let i=1;i<path.length;i++){
        const [x,y,z]=path[i-1],[a,b,c]=path[i];
        const length=Math.hypot(a-x,c-z),steps=Math.ceil(length/.56);
        for(let j=0;j<steps;j++){
          const t=(j+.5)/steps,center:Point=[x+(a-x)*t,z+(c-z)*t],deck=y+(b-y)*t;
          const hits=surfaceAt(steel,center);
          if(!hits.some(h=>Math.abs(h-deck-mgbsCanopyHeight)<.055))missing.push(center);
          const obstruction=surfaceAt(buildings,center)[0];
          if(obstruction!==undefined&&obstruction>deck-.08)collisions.push(center);
          const pavement=surfaceAt(roads,center)[0];
          if(pavement!==undefined&&deck-pavement>.29&&deck-.12-pavement<roadClear){
            roadClear=deck-.12-pavement;roadPoint=center;
          }
          checked++;
        }
      }
      return {name,checked,missing,collisions,roadPoint,roadClear:Number.isFinite(roadClear)?roadClear:null};
    });
    const tracks=city['metroDetails'].get(mgbsStationId)?.station.platforms??[];
    const trainConflicts=[];
    for(const platform of tracks){
      const [x,z]=platform.p,c=Math.cos(platform.heading),s=Math.sin(platform.heading);
      for(let v=-5;v<=5;v+=1.25)for(const u of [-.33,0,.33]){
        const a=x+s*v,b=z+c*v,point:Point=[a+c*u,b-s*u];
        const level=city['guidewayGrade'](platform.line,a,b)+METRO_TRAIN_HEIGHT;
        for(const y of surfaceAt([...solids,...steel],point)){
          if(y-level>.024&&y-level<.54)trainConflicts.push({point,line:platform.line,offset:y-level});
        }
      }
    }
    const arms=mgbsEntrances.map(({stairs,lift})=>({
      stairs:surfaceAt(solids,stairs).some(y=>y>ground(...stairs)+.36),
      lift:surfaceAt(meshes.filter(mesh=>['solid','glass','metal'].includes(mesh.name)),lift).some(y=>y>ground(...lift)+.77),
    }));
    const fleet=bus?.userData.busActivity as import('./bus-activity').BusActivity|undefined;
    const terminal=fleet&&(()=> {
      fleet.update(12);
      const initial=fleet.group.children.map(vehicle=>vehicle.position.clone());
      fleet.update(26);
      const buses=fleet.group.children.map((vehicle,i)=>({
        distance:vehicle.position.distanceTo(initial[i]),
        roadHeight:vehicle.position.y-ground(vehicle.position.x,vehicle.position.z),
      }));
      // Compare with the departing fleet even if it is between trips.
      const parked=bus!.children.find(item=>item.name==='parked-city-buses');
      const departure=fleet.group.children[0]?.children[0];
      const matched=parked instanceof T.InstancedMesh&&departure instanceof T.Mesh&&
        parked.material.map?.source&&parked.material.map.source===departure.material.map?.source&&
        parked.geometry.attributes.position.count===departure.geometry.attributes.position.count;
      return {buses,matchingBays:matched?parked.count:0,lamps:drawables(bus!).filter(mesh=>mesh.name==='lamp').length};
    })();
    return {arms,segments,terminal,trainConflicts,
      lamps:meshes.filter(mesh=>mesh.name==='lamp'&&!Array.isArray(mesh.material)&&
      (mesh.material as T.MeshStandardMaterial).emissiveIntensity>1).length};
  }

  function raidurgDeckClearance() {
    const layout=mindspaceLayout(city['elevationAt']);
    const model=city['metroModels'].getObjectByName('metro-raidurg');
    if(!model?.visible||![-414,-390].every(z=>city['tiles'].at(-909,z)?.object?.visible))return null;
    const pavement=[...roadSurface(),...city['tiles'].root.children.filter(tile=>tile.visible)
      .flatMap(tile=>drawables(tile.userData.style.streets))];
    const roofs=[
      ...drawables(city['tiles'].root).filter(mesh=>mesh.geometry.hasAttribute('facade')),
      ...drawables(city['siteModels']).filter(mesh=>mesh.name==='solid'||mesh.name==='metal'||mesh.name==='glass'),
      ...drawables(city['officeModels']),
    ];
    const nearby=(meshes:T.Mesh[])=>meshes.filter(mesh=>{
      const sphere=mesh.geometry.boundingSphere?.clone().applyMatrix4(mesh.matrixWorld);
      return !sphere||sphere.center.x+sphere.radius>-934&&sphere.center.x-sphere.radius<-893&&
        sphere.center.z+sphere.radius>-415&&sphere.center.z-sphere.radius<-387;
    });
    const buildings=nearby(roofs),roads=nearby(pavement);
    let probes=0,roadProbes=0,lowest=Infinity;
    const intersections:Point[]=[],trafficSupports:Point[]=[],blockedLandings:Point[]=[];
    for(const {points} of layout.runs)for(let i=1;i<points.length;i++){
      const [x,y,z]=points[i-1],[u,h,v]=points[i],dx=u-x,dz=v-z;
      const length=Math.hypot(dx,dz),count=Math.max(1,Math.ceil(length/.35));
      for(let j=0;j<count;j++)for(const edge of [-mindspaceDeckWidth*.54,0,mindspaceDeckWidth*.54]){
        const t=(j+.5)/count,deck=y+(h-y)*t;
        const point:Point=[x+dx*t-dz/length*edge,z+dz*t+dx/length*edge];
        probes++;
        const roof=surfaceAt(buildings,point)[0],road=surfaceAt(roads,point)[0];
        if(roof!==undefined&&roof>deck-.111)intersections.push(point);
        if(road!==undefined){roadProbes++;lowest=Math.min(lowest,deck-.112-road);}
      }
    }
    const onLane=(point:Point)=>surfaceAt(roads,point).some(y=>y>city['elevationAt'](...point)+.045);
    for(const {foot:[x,z]} of layout.supports){
      const pad:Point[]=[[x,z],[x+.10,z],[x-.10,z],[x,z+.10],[x,z-.10]];
      if(pad.some(onLane))trafficSupports.push([x,z]);
    }
    for(const {deck:[x,,z],foot:[u,v],lift:[lx,lz]} of layout.landings){
      const dx=u-x,dz=v-z,distance=Math.hypot(dx,dz);
      for(const t of [.65,.80,1,1.07])for(const width of [-.14,0,.14]){
        const point:Point=[x+dx*t-dz/distance*width,z+dz*t+dx/distance*width];
        if(onLane(point)||surfaceAt(buildings,point).some(y=>y>city['elevationAt'](...point)+.20))
          blockedLandings.push(point);
      }
      const liftFooting:Point[]=[[lx,lz],[lx-.11,lz-.11],[lx+.11,lz+.11],[lx-.11,lz+.11],[lx+.11,lz-.11]];
      if(liftFooting.some(onLane))blockedLandings.push([lx,lz]);
    }
    return {probes,roadProbes,lowest,intersections,trafficSupports,blockedLandings,
      nightLights:model.children.filter(mesh=>mesh instanceof T.Mesh&&mesh.name==='lamp'&&mesh.material.emissiveIntensity>1).length};
  }

  function stationAccess() {
    const overlay=city['stationAccessOverlay'];
    if(!overlay?.visible)return null;
    const map=city['container'].getBoundingClientRect();
    const bottom=document.querySelector('#map-detail')?.getBoundingClientRect().top??map.bottom;
    const top=document.querySelector('#search')?.getBoundingClientRect().bottom??map.top;
    const endpoints=overlay.children.slice(-2).map(({position})=>{
      const {x,y}=reference.copy(position).project(city.camera);
      return [map.left+(x*.5+.5)*map.width,map.top+(.5-y*.5)*map.height];
    });
    return {station:overlay.userData.station,count:overlay.children.length,
      framed:endpoints.every(([x,y])=>x>map.left+5&&x<map.right-5&&y>top+3&&y<bottom-3)};
  }

  function aviaryMetrics(points:Point[]) {
    const groups=new Set<T.Object3D>();
    for(const [x,z] of points){
      const group=city['tiles'].at(x,z)?.object;
      if(group)groups.add(group);
    }
    const roofs=[...groups].flatMap(drawables).filter(mesh=>mesh.geometry.hasAttribute('facade'));
    // A resident tile can still be fading in or switching detail levels.
    if(!roofs.length||points.some(([x,z])=>!city['tiles'].at(x,z)?.object))return null;
    return points.map(point=>({point,roof:surfaceAt(roofs,point)[0]??null}));
  }

  function siteSightlines(id:string,views:{from:[number,number,number];toward:[number,number,number]}[]) {
    const model=city['siteDetails'].find(detail=>detail.site.id===id)?.model;
    if(!model?.visible)return null;
    const artwork=drawables(model);
    const atGround=([x,z,offset]:[number,number,number])=>new T.Vector3(x,city['elevationAt'](x,z)+offset,z);
    return views.map(({from,toward})=>{
      const tile=city['tiles'].at(from[0],from[1])?.object;
      if(!tile)return null;
      const roofs=drawables(tile).filter(mesh=>mesh.geometry.hasAttribute('facade'));
      const eye=atGround(from),target=atGround(toward),direction=target.clone().sub(eye);
      const sightline=new T.Raycaster(eye,direction.clone().normalize(),0,direction.length());
      const site=sightline.intersectObjects(artwork,false)[0];
      const base=sightline.intersectObjects(roofs,false)[0];
      return {visible:!!site&&(!base||site.distance<base.distance),height:site?.point.y??null,obstruction:base?.distance??null};
    });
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
    const detail=model&&city['siteDetails'].find(entry=>entry.site.id===model);
    const siteVisible=detail&&detail.model?.visible&&detail.coverage.value>.08;
    if(exterior?.root.visible){
      if(!model)return true;
      if(exterior.root.getObjectByName(model)?.visible)return true;
      // A city site can sit on expansion terrain with no core detail tile.
      if(!expansion&&siteVisible)return true;
    }
    if(expansion)return false;
    const tile=city['tiles'].at(x,z);
    const station=model&&city['railStations'].getObjectByName(model);
    return Boolean(tile?.object?.visible&&tile.detail&&
      (!model||siteVisible||(station&&station.visible)));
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
      lampSources:[...exterior.visibleLightGroups()].reduce((count,{anchors})=>count+anchors.length,0),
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
      lightLevels:nightLightingAt(lightingSamples()),
    };
  }

  function lightingSamples():[number,number][] {
    const {x,z}=city.controls.target;
    return [-9,-6,-3,0,3,6,9].flatMap(dx=>[-9,-6,-3,0,3,6,9].map(dz=>[x+dx,z+dz] as [number,number]));
  }

  function nightLightingAt(points:readonly (readonly [number,number])[]){
    return points.map(([x,z])=>city['siteNightField'].sample(x,z));
  }

  function lightStability() {
    const points=lightingSamples(),target=city.controls.target.clone(),span=city.getSpan();
    const before=nightLightingAt(points);
    city.controls.target.x+=106;
    city['updateLandmarkLighting'](span);
    const shifted=nightLightingAt(points);
    city.controls.target.copy(target);
    city['updateLandmarkLighting'](span);
    return {before,shifted};
  }

  function siteMetrics(id:string,measureBounds=false) {
    const detail=city['siteDetails'].find(entry=>entry.site.id===id);
    const model=detail?.model??city['railStations'].getObjectByName(id)
      ??city['landmarks'].getObjectByName(id)
      ??[...city['expansionScenes'].values()].find(scene=>scene.root.visible&&scene.root.getObjectByName(id))?.root.getObjectByName(id);
    if(!model?.visible)return null;
    const meshes=drawables(model);
    const heads=meshes.find(mesh=>mesh.name==='pedestrian-heads');
    const bounds=measureBounds?new T.Box3().setFromObject(model).getSize(new T.Vector3()).toArray():undefined;
    return {geometry:meshes.length,bounds,coverage:detail?.coverage.value??1,finishes:[...new Set(meshes.map(mesh=>mesh.name))],
      walkers:heads instanceof T.InstancedMesh?heads.count/2:0,
      lights:meshes.filter(mesh=>mesh.material instanceof T.MeshStandardMaterial&&mesh.material.emissiveIntensity>.3).length};
  }

  function racehorseMetrics() {
    const model=city['siteDetails'].find(detail=>detail.site.id==='hyderabad-race-club')?.model;
    const group=model?.getObjectByName('Malakpet racehorses');
    if(!model?.visible||!group?.visible)return [];
    return group.children.flatMap(root=>{
      const skin=drawables(root).find(mesh=>mesh instanceof T.SkinnedMesh);
      if(!(skin instanceof T.SkinnedMesh)||skin.skeleton.bones.length<10)return [];
      return [{position:root.getWorldPosition(new T.Vector3()).toArray(),heading:root.rotation.y,
        gait:skin.skeleton.bones.flatMap(bone=>bone.quaternion.toArray())}];
    });
  }

  function apronDetail(){
    const ground=city['airportGround']!;
    const paint=ground.getObjectByName('RGIA gate markings')!;
    paint.updateWorldMatrix(true,true);
    let min=Infinity,max=-Infinity,count=0;
    for(const mesh of drawables(paint)){
      const position=mesh.geometry.getAttribute('position');
      for(let i=0;i<position.count;i++){
        reference.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
        const gap=reference.y-city['elevationAt'](reference.x,reference.z);
        min=Math.min(min,gap);max=Math.max(max,gap);count++;
      }
    }
    const tractors=ground.getObjectByName('RGIA pushback tractors')!.children[0] as T.InstancedMesh;
    const rescue=city['rgiaScenery']!.getObjectByName('RGIA airport rescue vehicles') as T.InstancedMesh;
    return {count,min,max,tugs:tractors?.count,fireTrucks:rescue.count};
  }

  async function pushpakLoop(){
    const {loadBusNetwork}=await import('./bus-routes');
    const {busRoutes}=await loadBusNetwork(true);
    const canopy=city['airportGround']!.getObjectByName('RGIA landside entrance canopy')!;
    const art=[...drawables(city['airportLandside']!),...drawables(canopy)];
    const problems:Point[]=[];
    const checked=new Set();
    const stops:number[]=[];
    let samples=0;
    for(const route of busRoutes){
      if(!route.pushpak)continue;
      const index=route.parkAfterArrival?route.legs.length-1:0;
      const leg=route.legs[index];
      if(checked.has(leg))continue;
      checked.add(leg);
      const {path,roads}=leg;
      for(let i=0;i<roads.length;i++){
        const [a,b]=path[i],[c,d]=path[i+1],n=Math.ceil(Math.hypot(c-a,d-b)/.32);
        for(let j=0;j<n;j++){
          const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
          const y=city['roadHeightAt'](x,z,roads[i]);
          samples++;
          if(city['roadClearanceAt'](x,z,y,.15)<.15)problems.push([x,z]);
          if((z>1871&&z<1873||z>1858&&z<1859&&x>-369&&x<-360)&&
            surfaceAt(art,[x,z]).some(h=>h>y+.035&&h<y+.4))problems.push([x,z]);
        }
      }
      const [x,z]=path.at(route.parkAfterArrival?0:-1)!;
      stops.push(city['roadHeightAt'](x,z,roads.at(route.parkAfterArrival?0:-1)!)-city['elevationAt'](x,z));
    }
    return {samples,stops,problems:problems.slice(0,10)};
  }

  function airfield(id:string){
    const rgia=id==='airport';
    const field=rgia?city['rgiaField']:city['begumpetField'];
    const terminal=rgia?city['airportGround']:city['begumpetTerminal'];
    return Boolean(field?.group.visible&&terminal?.visible&&
      (!rgia||city['airportLandside']?.visible&&city['rgiaScenery']?.visible)&&
      [...city['visibleLabels']].some(label=>label.id===id));
  }

  function groundTransit(id:string){
    const metro=id.startsWith('metro-');
    const stations=metro?city['metroModels']:city['railStations'];
    const rails=metro?city['tracks']:city['railDetail'];
    return {station:stations.visible&&Boolean(stations.getObjectByName(id)?.visible),tracks:rails.visible};
  }

  function cityOverview(){
    const target=city.controls.target,frame=city['overviewFrame'](),span=city.getSpan();
    const train=city['motion'].followedTrain;
    const lead=train?.count?train.segments[0]:undefined;
    const cabDistance=lead?Math.hypot((lead.a.x+lead.b.x)/2-target.x,(lead.a.z+lead.b.z)/2-target.z):undefined;
    return {span,x:target.x,z:target.z,mode:city['transportFocus'],cabDistance,
      animating:!!city['animation'],settled:!city['animation']&&Math.abs(span-frame.span)<1&&Math.hypot(target.x-frame.x,target.z-frame.z)<1,
      tracking:city['trackedFlight']!==undefined||city['trackedTrain']!==undefined||!!city['buses']?.tracking,
      selected:city.selected,...city.getOrientation()};
  }

  function kbrPilotMetrics() {
    const drawCount=(root:T.Object3D|undefined,instances=false)=>{
      if(!root?.visible)return 0;
      let count=0;
      root.traverseVisible(node=>{
        if(node instanceof T.Mesh&&city['viewFrustum'].intersectsObject(node))
          count+=instances&&node instanceof T.InstancedMesh?node.count:1;
      });
      return count;
    };
    const tiles=city['tiles'].root.children.filter(tile=>tile.visible&&tile.userData.style?.kbr);
    const result={base:0,closeTrees:0,facades:0,coverage:0,sourceTrees:0};
    for(const tile of tiles){
      const {base,near,closeTrees,coverage,trees}=tile.userData.style.kbr;
      result.sourceTrees+=trees.length;
      result.coverage=Math.max(coverage.value,result.coverage);
      result.base+=base.parent?.visible?drawCount(base,true):0;
      if(near?.visible){
        result.closeTrees+=drawCount(closeTrees,true);
        result.facades+=drawCount(near.getObjectByName('KBR facade relief'));
      }
    }
    const gate=city['siteDetails'].find(detail=>detail.site.id==='kbr-park-main-gate')?.model;
    const walkers=gate?.getObjectByName('site-activity');
    const heads=walkers?.getObjectByName('pedestrian-heads');
    const active=gate?.visible&&walkers?.visible;
    const birds=active?walkers.children.filter(node=>node.name==='KBR peacock'):[];
    return {...result,time:city['mode'],span:city.getSpan(),
      people:active&&heads instanceof T.InstancedMesh?heads.count/2:0,
      walker:active&&heads instanceof T.InstancedMesh?Array.from(heads.instanceMatrix.array.slice(12,15)):[],
      peacocks:birds.map(bird=>bird.getWorldPosition(new T.Vector3()).toArray())};
  }

  function crossingSurvey(points:{x:number;z:number;dx:number;dz:number;halfWidth:number}[]){
    const roads=roadSurface().filter(m=>m.name==='Road pavement');
    return points.map(({x,z,dx,dz,halfWidth})=>[-.9,0,.9].map(t=>{
      const u=x+t*dz*halfWidth,v=z-t*dx*halfWidth;
      const base=city['elevationAt'](u,v);
      return surfaceAt(roads,[u,v]).map(y=>Math.round((y-base)*1000));
    }));
  }

  function streetActivity(){
    const stops:number[][]=[];
    const mesh=city['buses']?.group.getObjectByName('Kerbside bus shelters');
    if(mesh instanceof T.InstancedMesh&&mesh.visible){
      const matrix=new T.Matrix4(),v=new T.Vector3();
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix);
        v.set(0,.25,0).applyMatrix4(matrix).project(city.camera);
        if(Math.abs(v.x)<.82&&Math.abs(v.y)<.6)stops.push([(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]);
      }
    }
    const arms=city['levelCrossings'].arms;
    const vendors:{x:number;z:number;kind:string}[]=[];
    const street=city['passengers']?.street.group;
    if(street?.visible)for(const mesh of street.children){
      if(!(mesh instanceof T.InstancedMesh)||!mesh.visible||!mesh.name.startsWith('Street vendors'))continue;
      const m=mesh.instanceMatrix.array;
      for(let i=0;i<mesh.count*16;i+=16)vendors.push({x:m[i+12],z:m[i+14],kind:mesh.name.split(' · ')[1]});
    }
    return {vendors,stops,arms:arms.count,rise:arms.count?arms.instanceMatrix.array[10*16+13]-arms.instanceMatrix.array[13]:null};
  }

  Object.assign(window,{mapRegression:{crossingSurvey,streetActivity,prepareView,ready,groundTransit,roadMetrics,waterMetrics,waterDetailAt,terrainMetrics,kbrPilotMetrics,
    corridorRoadClearance,stationRailClearance,railwayClearance,railwayOverpassGap,
    airfield,apronDetail,pushpakLoop,setTransportFocus:(focus:Parameters<City['setTransportFocus']>[0])=>city.setTransportFocus(focus),
    metroStructureHeights,ameerpetClearance,mgbsTransferClearance,raidurgDeckClearance,stationAccess,aviaryMetrics,siteSightlines,selectPlace,card,lightStability,nightLightingAt,expansionMetrics,reservoirFraming,siteMetrics,racehorseMetrics,cityOverview}});
}
