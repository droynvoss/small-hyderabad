import { batchBounds, batchNormals, compactSurface } from './batch-geometry';
import { ContactShades } from './contact-shades';
import type { BoatHours } from './sagar-boats';
import { pointInPolygon } from './geo.mjs';
import { siteTree } from './tree-crown';
import * as T from 'three';
import { retiredAnchor } from './landmark-clearance';
import { installSigns, type FacadeSign } from './site-signs';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { conformSurface, polygon, strip } from './map-geometry';
import type { TerrainField } from './terrain';
import type { MapPolygon } from './region';
import type { MapPoint } from './transit-data';
import type { CitySite } from './city-site-places';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import { FaceInk, illustrateGlazing, illustrateLandmark, inkBox, inkCylinder, inkBuffer } from './landmark-ink';
import { applyHeritageSurface, applyIllustratedMaterial, gradeLawnTint, architecturalEdges, illustrateProps } from './illustrated-material';
import { oldCityPaintAtlas } from './old-city-painted-surfaces';
import { applyFlagWind, expandFlagBounds, flagClothGeometry, type FlagPattern } from './flag-cloth';

export type Ring = MapPoint[];
export type Point3 = [number,number,number];
export type SiteLightAnchor = { position:Point3; range:number; power:number };
type MachineBuilder=(model:T.Group,coverage:SiteCoverage)=>(seconds:number,night:boolean)=>void;
type SiteWater={feature:MapPolygon;geometry:T.BufferGeometry;color:string};
type Finish = 'solid'|'architectural'|'granite'|'lime-plaster'|'glass'|'roof-glazing'|'ground'|'canopy'|'metal'|'gold'|'lamp'|'accent-lamp'|'window-light'|'floodlight'|'floodlit'|'old-city-paint'|'flag-cloth';

const surfaceMaterials:Record<Finish,T.MeshStandardMaterial> = {
  solid:new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide}),
  architectural:new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}),
  granite:new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}),
  'lime-plaster':new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide}),
  glass:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.12,side:T.DoubleSide,emissive:'#e6c09a',emissiveIntensity:0}),
  'roof-glazing':new T.MeshStandardMaterial({vertexColors:true,color:'#d8e3e7',roughness:.22,metalness:.03,
    transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}),
  metal:new T.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.23,side:T.DoubleSide}),
  ground:new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),
  'old-city-paint':new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide}),
  'flag-cloth':new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}),
  canopy:new T.MeshStandardMaterial({vertexColors:true,roughness:1}),
  gold:new T.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.23,emissive:'#ce8433',emissiveIntensity:.015}),
  floodlight:new T.MeshStandardMaterial({vertexColors:true,roughness:.52,emissive:'#f3f1df',emissiveIntensity:0}),
  floodlit:new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,emissive:'#eee8d7',emissiveIntensity:0}),
  lamp:new T.MeshStandardMaterial({vertexColors:true,roughness:.65,emissive:'#e49c55',emissiveIntensity:.12}),
  'window-light':new T.MeshStandardMaterial({vertexColors:true,roughness:.56,emissive:'#fff7ec',emissiveIntensity:.76}),
  'accent-lamp':new T.MeshStandardMaterial({vertexColors:true,roughness:.51,side:T.DoubleSide,emissive:'#7678c4',emissiveIntensity:.018}),
};
const up=new T.Vector3(0,1,0);
const indexedBox=new T.BoxGeometry();
const beamTemplate=indexedBox.toNonIndexed();
let rockTemplate:T.BufferGeometry|undefined;
const rockTransform=new T.Matrix4(),rockScale=new T.Vector3();
const beamRotation=new T.Matrix4(),beamNormalMatrix=new T.Matrix3(),beamNormal=new T.Vector3();

type Mooring={mesh:T.Mesh;hours:keyof BoatHours};

export function setMooredBoats(model:T.Object3D,schedule:BoatHours,enabled:boolean){
  const moorings:Mooring[]|undefined=model.userData.moorings;
  if(moorings)for(const {mesh,hours} of moorings)mesh.visible=enabled&&schedule[hours];
}

export function setSiteNight(models:T.Group,night:boolean) {
  for(const group of models.children)setModelNight(group,night);
}

export function setModelNight(model:T.Object3D,night:boolean) {
  if(model.userData.venueClosed)night=false;
  if(model.userData.officeNight)model.userData.officeNight.value=Number(night);
  for(const mesh of model.children){
    if(!(mesh instanceof T.Mesh))continue;
    if(mesh.name==='facade-signs')mesh.material.emissiveIntensity=night?.91:.16;
    if(mesh.name==='lamp')mesh.material.emissiveIntensity=night?1.32:.12;
    if(mesh.name==='accent-lamp')mesh.material.emissiveIntensity=night?1.15:.018;
    if(mesh.name==='window-light')mesh.visible=night;
    if(mesh.name==='glass')mesh.material.emissiveIntensity=night?.42:0;
    if(mesh.name==='gold')mesh.material.emissiveIntensity=night?.88:.015;
    if(mesh.name==='floodlight')mesh.material.emissiveIntensity=night?2.55:0;
    if(mesh.name==='floodlit')mesh.material.emissiveIntensity=night?.36:0;
  }
}

export function exterior(points:Ring) {
  const end=points.at(-1);
  return end&&end[0]===points[0][0]&&end[1]===points[0][1]?points.slice(0,-1):points;
}

export function middle(points:Ring):MapPoint {
  const ring=exterior(points);
  return ring.reduce(([x,z],[a,b])=>[x+a/ring.length,z+b/ring.length],[0,0] as MapPoint);
}

export function frame(points:Ring) {
  const ring=exterior(points);
  let angle=0,longest=0;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i], [u,v]=ring[(i+1)%ring.length];
    const size=Math.hypot(u-x,v-z);
    if(size>longest){longest=size;angle=-Math.atan2(v-z,u-x);}
  }
  if(Math.cos(angle)<0)angle+=Math.PI;
  const cos=Math.cos(angle),sin=Math.sin(angle);
  const rotated=ring.map(([x,z])=>[x*cos-z*sin,x*sin+z*cos]);
  const left=Math.min(...rotated.map(p=>p[0])),right=Math.max(...rotated.map(p=>p[0]));
  const back=Math.min(...rotated.map(p=>p[1])),front=Math.max(...rotated.map(p=>p[1]));
  const mx=(left+right)/2,mz=(back+front)/2;
  const x=mx*cos+mz*sin,z=-mx*sin+mz*cos;
  return {
    x,z,w:right-left,d:front-back,angle,
    at:(u:number,v:number):MapPoint=>[x+u*cos+v*sin,z-u*sin+v*cos],
  };
}

export function rectangularPad(x:number,z:number,w:number,d:number,angle=0):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+(a*c+b*s)/2,z+(-a*s+b*c)/2]);
}

export function pointAlong(a:MapPoint,b:MapPoint,t:number):MapPoint{
  return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
}

export function oval(x:number,z:number,rx:number,rz:number,count=36,angle=0):Ring {
  const c=Math.cos(angle),s=Math.sin(angle);
  return Array.from({length:count},(_,i)=>{
    const a=i/count*Math.PI*2,u=Math.cos(a)*rx,v=Math.sin(a)*rz;
    return [x+u*c+v*s,z-u*s+v*c];
  });
}

function appendSurface(positions:number[],vertices:readonly Point3[]) {
  for(let n=2;n<vertices.length;n++)positions.push(...vertices[0],...vertices[n-1],...vertices[n]);
}

function outlined(finish:Finish){
  return finish==='solid'||finish==='architectural'||finish==='glass'||finish==='metal'||finish==='lime-plaster'||finish==='granite';
}

type SiteBatch={hours?:keyof BoatHours|'venue';finish:Finish;pieces:T.BufferGeometry[];boxes?:number[];faces?:{positions:number[];colors:number[];rooms?:number[];ink?:FaceInk}};

// One value per pane, shared by both triangles. Adjacent bays borrow
// their occupancy from a wider room, with a separate dimmer per window.
// The result is stable across batch boundaries and terrain/detail reloads.
// Colour temperature and occupied rooms are independent of draw distance.
// Pigments on illuminated signs keep their original colour.
function lightingFor(category:string){
  if(/hospital|medical centre|clinic/i.test(category))
    return {glass:'#dfedff',wash:[.72,.87,1],dark:116,entrance:true};
  if(/stadium|cricket|arena|sports complex/i.test(category))
    return {glass:'#dae9fc',wash:[.89,.95,1],dark:152,entrance:false};
  if(/monument|heritage|palace|museum|fortress|tomb/i.test(category))
    return {glass:'#ffc98b',wash:[1.19,.74,.36],dark:188,entrance:false};
  if(/office|technology park|tech park|business park|corporate|IT campus/i.test(category))
    return {glass:'#c2d9f0',wash:[.86,.86,.92],dark:185,entrance:true};
  if(/restaurant|café|coffee|shop|store|mall|retail|bakery|cinema|function hall|event venue/i.test(category))
    return {glass:'#ffcd98',wash:[1,.71,.47],dark:107,entrance:true};
}

// Measure the same pair of opposite corners in the live builder and the
// offline preview. Four states fit eleven storeys in one exact float mantissa.
export function surveyedRooms(key?:string){
  return !!key&&/^(western-court|yamjal-belt|sathamrai|shamshabad-belt):/.test(key);
}

export function roomCode(x:number,y:number,z:number,u:number,v:number,w:number,dark:number){
  if(Math.abs(y-v)<.055||Math.abs(y-v)>1.65)return 0;
  // Neighbouring panes can share a room, but successive floors must not.
  const seed=Math.imul(Math.round((x+u)*.98),73856093)^Math.imul(Math.round((z+w)*.98),19349663)
    ^Math.imul(Math.round((y+v)*1.83),83492791);
  const hash=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>0;
  return (hash>>>24)<dark?0:1+hash%3;
}

export const roomStrength=[5,137,194,251];

function roomLevel(points:number[],dark:number){
  if(points.length!==18)return 18;
  const x=(points[0]+points[6])*.5,z=(points[2]+points[8])*.5;
  const height=Math.abs(points[1]-points[7]);
  if(height<.06||height>.78||Math.hypot(points[0]-points[6],points[2]-points[8])>1.6)return 18;
  const seed=Math.imul(Math.floor(x*.91),73856093)^Math.imul(Math.floor(z*.91),19349663)
    ^Math.imul(Math.floor((points[1]+points[7])*1.25),83492791);
  const room=Math.imul(seed^(seed>>>16),0x45d9f3b)>>>24;
  return room<dark?10+room%19:78+(room%82)+Math.abs(Math.floor((x+z)*19)%31);
}

export class SiteArt {
  private readonly lighting;
  readonly roomDark?:number;
  readonly roomTint:string;
  private readonly batches=new Map<string,SiteBatch>();
  private readonly waterAreas:SiteWater[]=[];
  // Populated only by the offline geometry replay.
  declare audit?:{boundaries:Ring[];drives:Ring[];roadEdges?:Ring[]};
  private readonly nightLights:SiteLightAnchor[]=[];
  private machines?:MachineBuilder[];
  private paintedMeshes?:T.Mesh[];

  // Preserve the UVs and atlas of a finished mesh. Its position is local to the site.
  addPaintedMesh(mesh:T.Mesh){
    (this.paintedMeshes??=[]).push(mesh);
  }
  signs?:FacadeSign[];
  // Keep walkers on the same line and elevation as the pavement. Each site
  // shares one animated batch, retained only while its site is loaded.
  pedestrianRoutes?:import('./site-pedestrians').PedestrianRoute[];
  lakeWalk(path:Ring,offset:number) {
    let length=0;
    for(let i=1;i<path.length;i++)length+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
    if(length<1.3)return;
    const closed=Math.hypot(path[0][0]-path.at(-1)![0],path[0][1]-path.at(-1)![1])<.02;
    const count=Math.min(16,Math.ceil(length/3.1));
    const routes=this.pedestrianRoutes??=[];
    routes.push({path,offset:offset+.004,count,closed,fixedPace:true,speed:.124,passing:closed?0:.053});
    routes.sort((a,b)=>b.count-a.count);
    if(routes.length>4)routes.pop();
  }
  private passengerWalks?:import('./passenger-activity').PassengerWalk[];
  passengerWalk(from:Point3,to:Point3,count:number,kind:import('./passenger-activity').PassengerWalk['kind']){
    (this.passengerWalks??=[]).push({from,to,count,kind});
  }
  passengerLink(points:Point3[]){
    if(points.length<2)return;
    const distances=[0];
    for(let i=1;i<points.length;i++){
      const [x,,z]=points[i],prev=points[i-1];
      distances.push(distances[i-1]+Math.hypot(x-prev[0],z-prev[2]));
    }
    const count=Math.min(14,Math.ceil(distances.at(-1)!*.95));
    (this.passengerWalks??=[]).push({from:points[0],to:points.at(-1)!,path:{points,distances},count,kind:'metro'});
  }
  private furniture?:number[];
  seatShade(x:number,z:number,angle:number,y:number,width:number,depth:number){
    (this.furniture??=[]).push(x,y,z,angle,width,depth);
  }
  parkedVehicles?:import('./street-parking').ParkedVehicle[];
  parkVehicle(kind:import('./street-parking').ParkedVehicle['kind'],x:number,z:number,turn:number,length:number,lift=.074,paint?:string){
    if(retiredAnchor(this.site.id,'parking',x,z))return;
    (this.parkedVehicles??=[]).push({kind,x,z,turn,length,y:this.floor(x,z)+lift,paint});
  }
  parkedTrains?:import('./parked-rail').YardCar[];
  parkedBuses?:import('./parked-fleet').BusBay[];
  parkBus(x:number,y:number,z:number,turn:number,variant:import('./parked-fleet').BusBay['variant'],scale=1,livery=0){
    (this.parkedBuses??=[]).push({x,y,z,turn,variant,scale,livery});
  }
  private readonly origin:Point3;
  private readonly surfaceGrids:TerrainField['surfaceGrids'];
  private readonly batchOffset:number;
  private readonly tint=new T.Color();

  private labelRoof?:{ring:Ring;top:number};
  constructor(private site:Pick<CitySite,'id'|'center'>&Partial<Pick<CitySite,'key'|'category'|'footprintIds'|'span'|'pin'|'labelRoof'>>,private terrain:TerrainField,private batchSize=0,centerBatches=false) {
    const category=site.category??'';
    this.lighting=lightingFor(category);
    this.roomTint=this.lighting?.glass??'#e6c09a';
    if(surveyedRooms(site.key)){
      this.roomDark=this.lighting?.dark??(/apartments|township|villa/i.test(category)?126:
        /school|college|institute|bank/i.test(category)?201:167);
    }
    this.origin=[site.center[0],0,site.center[1]];
    this.surfaceGrids=terrain.surfaceGrids;
    this.batchOffset=centerBatches?.5:0;
  }

  addMachine(build:MachineBuilder) {
    (this.machines??=[]).push(build);
  }

  floor=(x:number,z:number)=>this.terrain.sampleSurface(x,z);

  // Measure both sides of a sloping lot, including ridges along long edges.
  gradeRange(p:Ring){
    let low=Infinity,high=-Infinity;
    for(let i=0;i<p.length;i++){
      const [a,b]=p[i],[c,d]=p[(i+1)%p.length];
      const steps=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)));
      for(let j=0;j<steps;j++){
        const y=this.floor(a+(c-a)*j/steps,b+(d-b)*j/steps);
        low=Math.min(low,y);high=Math.max(high,y);
      }
    }
    return {low,high};
  }

  private drape(points:number[]){
    return this.surfaceGrids.length===1
      ?conformSurface(points,this.floor,this.surfaceGrids[0])
      :this.surfaceGrids.flatMap(grid=>conformSurface(points,this.floor,grid));
  }

  coloredGeometry(geometry:T.BufferGeometry,finish:Finish='solid') {
    this.add(geometry,null,finish);
  }

  private add(geometry:T.BufferGeometry,color:string|null,finish:Finish='solid',light=18) {
    const piece=!this.batchSize&&geometry.index?geometry.toNonIndexed():geometry;
    if(geometry!==piece)geometry.dispose();
    if(geometry instanceof T.BoxGeometry)piece.userData.inkBox=true;
    if(piece!==geometry&&architecturalEdges&&outlined(finish)&&geometry instanceof T.CylinderGeometry&&geometry.parameters.radialSegments>=8)
      piece.userData.inkCylinder=geometry;
    if(finish!=='old-city-paint')piece.deleteAttribute('uv');
    const pos=piece.getAttribute('position'),count=pos.count;
    if(color!==null){
      const tint=this.tint.set(color);
      const colors=new Float32Array(count*3);
      for(let i=0;i<colors.length;i+=3){colors[i]=tint.r;colors[i+1]=tint.g;colors[i+2]=tint.b;}
      piece.setAttribute('color',new T.BufferAttribute(colors,3));
    }
    // Shift vertices and find the horizontal batch cell in a single pass.
    // Normals and tangents are unchanged by translation.
    const [ox,,oz]=this.origin;
    let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity;
    for(let i=0;i<count;i++){
      const x=pos.getX(i)-ox,z=pos.getZ(i)-oz;
      pos.setX(i,x);pos.setZ(i,z);
      if(this.batchSize){
        left=Math.min(left,x);right=Math.max(right,x);
        back=Math.min(back,z);front=Math.max(front,z);
      }
    }
    if(this.batchSize&&!piece.index)this.indexFaces(piece,count);
    if(finish==='glass')piece.setAttribute('roomLight',new T.Uint8BufferAttribute(new Uint8Array(count).fill(light),1,true));
    this.batch(finish,left+right,back+front).pieces.push(piece);
  }

  private indexFaces(piece:T.BufferGeometry,count:number){
    const index=count>65535?new Uint32Array(count):new Uint16Array(count);
    for(let i=0;i<count;i++)index[i]=i;
    piece.setIndex(new T.BufferAttribute(index,1));
  }

  // Keep moored hulls in the site's spatial batches, separate from permanent pier geometry.
  private hours?:keyof BoatHours|'venue';
  duringOpening(draw:()=>void){
    const previous=this.hours;
    this.hours='venue';
    try{draw();}finally{this.hours=previous;}
  }
  moored(hours:keyof BoatHours,draw:()=>void){
    const previous=this.hours;
    this.hours=hours;
    try{draw();}finally{this.hours=previous;}
  }

  private batch(finish:Finish,sumX:number,sumZ:number):SiteBatch {
    let key:string=finish;
    // Shaheen's masonry dominates the school. Keep its sparse accent
    // materials together so each window finish costs just one draw.
    if(this.batchSize&&(finish==='solid'||this.site.id!=='hyderabad-public-school-begumpet')){
      const cell=(sum:number)=>Math.floor(sum*.5/this.batchSize+this.batchOffset);
      key=finish+':'+cell(sumX)+':'+cell(sumZ);
    }
    if(this.hours)key+=':'+this.hours;
    let batch=this.batches.get(key);
    if(!batch)this.batches.set(key,batch={finish,hours:this.hours,pieces:[]});
    return batch;
  }

  // Window bays, railings and facade panels use flat faces. Build one buffer
  // per batch instead of allocating a geometry, normals and index for every panel.
  private flushFaces(batch:SiteBatch){
    if(!batch.faces)return;
    const {positions,colors}=batch.faces;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    if(batch.faces.ink)geometry.userData.ink=batch.faces.ink;
    if(batch.faces.rooms)geometry.setAttribute('roomLight',new T.Uint8BufferAttribute(batch.faces.rooms,1,true));
    batchNormals(geometry);
    if(this.batchSize)this.indexFaces(geometry,positions.length/3);
    batch.pieces.push(geometry);
    batch.faces=undefined;
  }

  private triangles(points:number[],color:string,finish:Finish='solid',perimeter?:'quads'|Ring[]) {
    if(!points.length)return;
    const [ox,,oz]=this.origin;
    let left=Infinity,right=-Infinity,back=Infinity,front=-Infinity;
    if(this.batchSize)for(let i=0;i<points.length;i+=3){
      left=Math.min(left,points[i]);right=Math.max(right,points[i]);
      back=Math.min(back,points[i+2]);front=Math.max(front,points[i+2]);
    }
    const batch=this.batch(finish,left+right-2*ox,back+front-2*oz);
    const {positions,colors}=batch.faces??={positions:[],colors:[]};
    if(perimeter&&architecturalEdges&&outlined(finish)){
      const ink=batch.faces.ink??=new FaceInk();
      if(perimeter==='quads')ink.panels(positions.length/3,points.length/18);
      else ink.roof(points,perimeter,positions.length/3);
    }
    if(finish==='glass'){
      const rooms=batch.faces.rooms??=[];
      const level=this.roomDark!==undefined&&points.length===18
        ?roomStrength[roomCode(points[0],points[1],points[2],points[6],points[7],points[8],this.roomDark)]
        :roomLevel(points,this.lighting?.dark??178);
      for(let i=0;i<points.length;i+=3)rooms.push(level);
    }
    const tint=this.tint.set(color);
    if(finish==='ground')gradeLawnTint(tint);
    for(let i=0;i<points.length;i+=3){
      // Match the world-space Float32 grid of adjoining road and terrain
      // vertices before rebasing. Otherwise shared path ends can split.
      positions.push(Math.fround(points[i])-ox,points[i+1],Math.fround(points[i+2])-oz);
      colors.push(tint.r,tint.g,tint.b);
    }
    if(positions.length>=24576)this.flushFaces(batch);
  }

  surface(vertices:Point3[],color:string,finish:Finish='solid') {
    const positions:number[]=[];
    appendSurface(positions,vertices);
    this.triangles(positions,color,finish,vertices.length===4?'quads':undefined);
  }

  surfaces(faces:readonly Point3[][],color:string,finish:Finish='solid') {
    if(finish==='glass'&&this.roomDark!==undefined){
      for(const face of faces)this.surface(face,color,finish);
      return;
    }
    const positions:number[]=[];
    for(const face of faces)appendSurface(positions,face);
    this.triangles(positions,color,finish,faces.every(face=>face.length===4)?'quads':undefined);
  }

  box(x:number,z:number,w:number,d:number,height:number,y:number,color:string,angle=0,finish:Finish='solid'){
    if(finish==='old-city-paint'){
      this.add(new T.BoxGeometry(w,height,d).rotateY(angle).translate(x,y+height/2,z),color,finish);
      return;
    }
    // Keep the original cell and finish. Pack repeated windows, railings
    // and stalls directly instead of expanding a Three geometry per box.
    const batch=this.batch(finish,2*(x-this.origin[0]),2*(z-this.origin[2]));
    const tint=this.tint.set(color),boxes=batch.boxes??=[];
    boxes.push(x,y+height/2,z,w,height,d,angle,tint.r,tint.g,tint.b);
    if(boxes.length>=640)this.flushBoxes(batch);
  }

  private flushBoxes(batch:SiteBatch){
    const boxes=batch.boxes;
    if(!boxes)return;
    const template=this.batchSize?indexedBox:beamTemplate;
    const {position,normal}=template.attributes,n=position.count,count=n*boxes.length/10;
    const points=new Float32Array(count*3),normals=new Float32Array(count*3),colors=new Float32Array(count*3);
    const indices=this.batchSize?new Uint16Array(boxes.length/10*36):undefined;
    const [ox,,oz]=this.origin;
    for(let k=0,base=0;k<boxes.length;k+=10,base+=n){
      const cos=Math.cos(boxes[k+6]),sin=Math.sin(boxes[k+6]);
      if(indices)for(let j=0;j<36;j++)indices[36*(k/10)+j]=base+template.index!.getX(j);
      for(let i=0;i<n;i++){
        const u=Math.fround(position.getX(i)*boxes[k+3]),v=Math.fround(position.getY(i)*boxes[k+4]);
        const w=Math.fround(position.getZ(i)*boxes[k+5]),j=(base+i)*3;
        // Preserve Float32 rounding at rotation and world translation
        // before shifting the geometry into the local coordinate system.
        points[j]=Math.fround(Math.fround(cos*u+sin*w)+boxes[k])-ox;
        points[j+1]=v+boxes[k+1];
        points[j+2]=Math.fround(Math.fround(cos*w-sin*u)+boxes[k+2])-oz;
        normals[j]=cos*normal.getX(i)+sin*normal.getZ(i);
        normals[j+1]=normal.getY(i);
        normals[j+2]=cos*normal.getZ(i)-sin*normal.getX(i);
        colors[j]=boxes[k+7];colors[j+1]=boxes[k+8];colors[j+2]=boxes[k+9];
      }
    }
    const piece=new T.BufferGeometry();
    piece.setAttribute('position',new T.BufferAttribute(points,3));
    piece.setAttribute('normal',new T.BufferAttribute(normals,3));
    piece.setAttribute('color',new T.BufferAttribute(colors,3));
    if(indices)piece.setIndex(new T.BufferAttribute(indices,1));
    if(batch.finish==='glass')piece.setAttribute('roomLight',new T.BufferAttribute(new Uint8Array(count).fill(18),1,true));
    piece.userData.inkBox=true;
    batch.pieces.push(piece);
    batch.boxes=undefined;
  }

  beam(a:Point3,b:Point3,width:number,color:string,depth=width) {
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=axis.length();
    if(length<.001)return;
    const direction=new T.Quaternion().setFromUnitVectors(up,axis.divideScalar(length));
    const x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,z=(a[2]+b[2])/2;
    if(this.batchSize){
      this.add(new T.BoxGeometry(width,length,depth).applyQuaternion(direction).translate(x,y,z),color);
      return;
    }
    // Trench walls and railings contain thousands of short spans. Reuse the
    // box topology and emit only the attributes consumed by the site merge.
    const {position,normal}=beamTemplate.attributes;
    const points=new Float32Array(position.count*3),normals=new Float32Array(points.length),colors=new Float32Array(points.length);
    const [ox,,oz]=this.origin,tint=this.tint.set(color);
    const m=beamRotation.makeRotationFromQuaternion(direction).elements;
    beamNormalMatrix.getNormalMatrix(beamRotation);
    for(let i=0;i<position.count;i++){
      if(i%6===0)beamNormal.fromBufferAttribute(normal,i).applyNormalMatrix(beamNormalMatrix);
      const u=Math.fround(position.getX(i)*width),v=Math.fround(position.getY(i)*length),w=Math.fround(position.getZ(i)*depth);
      // Match BoxGeometry's Float32 rotation and world translation before rebasing.
      points[i*3]=Math.fround(Math.fround(m[0]*u+m[4]*v+m[8]*w)+x)-ox;
      points[i*3+1]=Math.fround(m[1]*u+m[5]*v+m[9]*w)+y;
      points[i*3+2]=Math.fround(Math.fround(m[2]*u+m[6]*v+m[10]*w)+z)-oz;
      const j=i*3;
      normals[j]=beamNormal.x;normals[j+1]=beamNormal.y;normals[j+2]=beamNormal.z;
      colors[j]=tint.r;colors[j+1]=tint.g;colors[j+2]=tint.b;
    }
    const piece=new T.BufferGeometry();
    piece.setAttribute('position',new T.BufferAttribute(points,3));
    piece.setAttribute('normal',new T.BufferAttribute(normals,3));
    piece.setAttribute('color',new T.BufferAttribute(colors,3));
    this.batch('solid',0,0).pieces.push(piece);
  }

  cylinder(x:number,z:number,r:number,height:number,y:number,color:string,sides=12,top=r,finish:Finish='solid') {
    this.add(new T.CylinderGeometry(top,r,height,sides).translate(x,y+height/2,z),color,finish);
  }

  taperedRod(a:Point3,b:Point3,radius:number,top:number,color:string,sides=10) {
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=axis.length();
    if(length<.001)return;
    const turn=new T.Quaternion().setFromUnitVectors(up,axis.divideScalar(length));
    this.add(new T.CylinderGeometry(top,radius,length,sides).applyQuaternion(turn)
      .translate((a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5),color);
  }

  ellipsoid(x:number,z:number,y:number,rx:number,ry:number,rz:number,color:string,angle=0) {
    this.add(new T.SphereGeometry(1,14,9).scale(rx,ry,rz).rotateY(angle).translate(x,y,z),color);
  }

  rock(x:number,z:number,r:number,height:number,y:number,color:string,angle=0,finish:Finish='solid') {
    // Reuse the unit mesh, including its faceted normals. Cloning an
    // IcosahedronGeometry directly would run the subdivision constructor.
    rockTemplate??=new T.BufferGeometry().copy(new T.IcosahedronGeometry(1,0));
    rockTransform.makeRotationY(angle).scale(rockScale.set(r,height,r*.81)).setPosition(x,y+height*.4,z);
    this.add(rockTemplate.clone().applyMatrix4(rockTransform),color,finish);
  }

  profile(x:number,z:number,y:number,outline:[number,number][],color:string,sides=20,finish:Finish='solid') {
    const points=outline.map(([r,h])=>new T.Vector2(r,h));
    this.add(new T.LatheGeometry(points,sides).translate(x,y,z),color,finish);
  }

  dome(x:number,z:number,r:number,height:number,y:number,color:string,bulb=true) {
    const curve:[number,number][]=bulb
      ? [[.82,0],[.93,.12],[1,.28],[.96,.43],[.82,.59],[.62,.74],[.37,.87],[.17,.96],[.03,1],[0,1]]
      : [[1,0],[.97,.22],[.87,.47],[.72,.66],[.49,.83],[.25,.95],[0,1]];
    this.profile(x,z,y,curve.map(([a,b])=>[a*r,b*height]),color);
  }

  arch(x:number,z:number,y:number,width:number,height:number,angle:number,color:string,pointed=true,finish:Finish='solid') {
    const r=width/2, spring=height*(pointed?.59:.55);
    const shape=new T.Shape();
    shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,spring);
    if(pointed){
      shape.quadraticCurveTo(r*.93,height*.83,0,height);
      shape.quadraticCurveTo(-r*.93,height*.83,-r,spring);
    }else shape.absellipse(0,spring,r,height-spring,0,Math.PI,false,0);
    shape.closePath();
    const light=finish==='glass'&&this.roomDark!==undefined
      ?roomStrength[roomCode(x,y,z,x,y+height,z,this.roomDark)]:18;
    this.add(new T.ShapeGeometry(shape,6).rotateY(angle).translate(x,y,z),color,finish,light);
  }

  prism(points:Ring,y:number,height:number,wall:string,roof=wall,holes:Ring[]=[],finish:Finish='solid') {
    const ring=exterior(points), top=y+height;
    const triangles:number[]=[];
    const openings=holes.map(exterior);
    // Capture just the solid shell under a compact building's pin, once at
    // construction. Ignore lawns, rooftop plant, open courts and long parcels.
    if(height>.31&&ring.length<=24&&!openings.length&&!this.site.labelRoof&&
      this.site.footprintIds?.length===1&&this.site.span&&this.site.span<=20){
      const [x,z]=this.site.pin??this.site.center;
      const limit=this.site.span*.46;
      if((!this.labelRoof||top>this.labelRoof.top)&&pointInPolygon(x,z,ring)&&
        ring.every(([u,v])=>(u-x)**2+(v-z)**2<=limit*limit))this.labelRoof={ring,top};
    }
    polygon(triangles,ring,top,openings);
    this.triangles(triangles,roof,finish,[ring,...openings]);
    const sides:number[]=[];
    for(const edge of [ring,...openings]){
      for(let i=0;i<edge.length;i++){
        const [x,z]=edge[i], [a,b]=edge[(i+1)%edge.length];
        sides.push(x,y,z,a,y,b,a,top,b,x,y,z,a,top,b,x,top,z);
      }
    }
    this.triangles(sides,wall,finish,'quads');
  }

  grade(points:Ring,offset:number,color:string,holes:Ring[]=[],finish:'ground'|'floodlit'='ground') {
    const base:number[]=[];
    polygon(base,exterior(points),offset,holes.map(exterior));
    this.triangles(this.drape(base),color,finish);
  }

  water(points:Ring,offset:number,color:string,holes:Ring[]=[],level?:number) {
    const p=exterior(points),openings=holes.map(exterior),base:number[]=[];
    polygon(base,p,level??offset,openings);
    const geometry=new T.BufferGeometry();
    const vertices=level===undefined?this.drape(base):base;
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    this.waterAreas.push({feature:{p,holes:openings},geometry,color});
  }

  path(points:Ring,width:number,offset:number,color:string,finish:'ground'|'floodlit'='ground') {
    const base:number[]=[];
    if(import.meta.env.SSR&&width>=.35)this.audit?.drives.push(points);
    strip(base,points,width,offset,{maxSegment:3});
    this.triangles(this.drape(base),color,finish);
  }

  tree(x:number,z:number,height:number,color='#688760',palm=false,finish:Finish='solid',lift=0) {
    if(!retiredAnchor(this.site.id,'tree',x,z))this.drawTree(x,z,height,color,palm,finish,lift);
  }

  private drawTree(x:number,z:number,height:number,color:string,palm:boolean,finish:Finish,lift:number) {
    const y=this.floor(x,z)+lift;
    if(palm){
      this.cylinder(x,z,height*.05,height*.86,y,'#8c785b',6,height*.031,finish);
      const bud:Point3=[x,y+height*.856,z];
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+x*.78+z*.31,r=height*(i%2?.37:.445);
        const dx=Math.cos(a)*r,dz=Math.sin(a)*r;
        const mid:Point3=[x+dx*.49,y+height*(i%2?1.02:.96),z+dz*.49];
        const tip:Point3=[x+dx,y+height*(.705+.119*Math.sin(i*2.2)),z+dz];
        for(const side of [-1,1]){
          const fold:Point3=[mid[0]+dz*.152*side,mid[1]-height*.062,mid[2]-dx*.152*side];
          const tint=side===1&&i%2?'#89a93b':color;
          this.surface(side===1?[bud,mid,fold]:[bud,fold,mid],tint,finish);
          this.surface(side===1?[mid,tip,fold]:[mid,fold,tip],tint,finish);
        }
      }
    }else{
      this.coloredGeometry(siteTree(x,y,z,height,this.tint.set(color)),finish);
    }
  }

  flag(origin:Point3,width:number,height:number,heading:number,pattern:FlagPattern,color='#ffffff'){
    this.add(flagClothGeometry(origin,width,height,heading,pattern),color,'flag-cloth');
  }

  lamp(x:number,z:number,y:number) {
    this.cylinder(x,z,.084,.055,y,'#fff1c8',8,.073);
    this.box(x,z,.09,.10,.037,y+.015,'#ead5a6',0,'lamp');
    this.glow(x,z,y+.025,2.8,5.6);
  }

  glowAt([x,y,z]:Point3,range:number,power:number) {
    this.glow(x,z,y,range,power);
  }

  glow(x:number,z:number,y:number,range:number,power:number) {
    this.nightLights.push({position:[x,y,z],range,power});
  }

  uplight(x:number,z:number,range=4.2,power=13) {
    const ground=this.floor(x,z);
    this.box(x,z,.125,.14,.044,ground+.017,'#72776e');
    this.box(x,z,.103,.11,.012,ground+.06,'#e3c79a',0,'lamp');
    this.glow(x,z,ground+.46,range,power*.70);
  }

  finish(coverage:SiteCoverage,paintWater?:(area:SiteWater)=>T.Mesh) {
    const group=new T.Group();
    for(const _ of this.finishBatches(group,coverage,paintWater)){}
    return group;
  }

  *finishBatches(group:T.Group,coverage:SiteCoverage,paintWater?:(area:SiteWater)=>T.Mesh) {
    group.name=this.site.id;
    if(this.labelRoof)group.userData.labelRoof=this.labelRoof;
    if(this.passengerWalks)group.userData.passengerWalks=this.passengerWalks;
    group.position.set(...this.origin);
    // Low fascia lights illuminate the pavement immediately outside the
    // entrance. Skip rooftop marks, unlit paint and nearby duplicate rows.
    if(this.lighting?.entrance&&this.signs){
      for(const {a,b,c,lit} of this.signs){
        const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
        if(!lit||w<.45||c[1]-a[1]<.06||Math.abs(a[1]-b[1])>.01)continue;
        const x=(a[0]+b[0])*.5-dz*.22/w,z=(a[2]+b[2])*.5+dx*.22/w;
        const ground=this.floor(x,z);
        if(a[1]-ground>1.35||a[1]-ground<.2)continue;
        if(this.nightLights.some(p=>Math.abs(p.position[0]-x)<.64&&Math.abs(p.position[2]-z)<.64))continue;
        const r=Math.min(1.85,.97+w*.36);
        this.glow(x,z,ground+.38,r,r*r*.21);
      }
    }
    group.userData.nightLights=this.nightLights;
    const materials=new Map<Finish,T.MeshStandardMaterial>();
    let complete=false;
    try{
      for(const [key,batch] of this.batches){
        this.flushBoxes(batch);
        this.flushFaces(batch);
        const {finish,pieces}=batch;
        const geometry=mergeGeometries(pieces);
        if(geometry){
          if(architecturalEdges&&outlined(finish)){
            const ink=inkBuffer(geometry);
            let offset=0;
            for(const piece of pieces){
              if(piece.userData.inkBox){
                const stride=piece.index?24:36;
                for(let v=0;v<piece.attributes.position.count;v+=stride)inkBox(ink,offset+v,!!piece.index);
              }
              if(piece instanceof T.CylinderGeometry)inkCylinder(ink,offset,piece,true);
              else if(piece.userData.inkCylinder)inkCylinder(ink,offset,piece.userData.inkCylinder,false);
              piece.userData.ink?.write(ink,offset);
              offset+=piece.attributes.position.count;
            }
          }
          if(finish==='solid'||finish==='glass')yield* compactSurface(geometry);
          batchBounds(geometry);
          if(finish==='flag-cloth')expandFlagBounds(geometry);
          let material=materials.get(finish);
          if(!material){
            material=surfaceMaterials[finish].clone();
            materials.set(finish,material);
            if(this.lighting){
              if(finish==='glass')material.emissive.set(this.lighting.glass);
              if(finish==='floodlight')material.emissive.set('#e9f5ff');
              if(finish!=='ground'&&finish!=='canopy')material.userData.siteWash=this.lighting.wash;
            }
            if(finish==='granite'||finish==='lime-plaster')applyHeritageSurface(material,finish);
            if(finish==='glass')illustrateGlazing(material,this.floor(...this.site.center));
            else if(outlined(finish))illustrateLandmark(material,finish==='metal'?.69:
              finish==='granite'||finish==='lime-plaster'?.72:1);
            else if(finish==='canopy')applyIllustratedMaterial(material,.98,'foliage');
            else if(finish==='ground')applyIllustratedMaterial(material);
            if(finish==='old-city-paint')material.map=oldCityPaintAtlas();
            if(finish==='flag-cloth'){
              applyFlagWind(material);
              applyIllustratedMaterial(material,.44,'model');
            }
            if(finish==='gold'||finish==='old-city-paint')applyIllustratedMaterial(material,.54);
            if(finish==='metal'&&this.site.id==='nfdb-fish-building'){
              // Cool grazing reflections across the curved aluminium scales.
              material.roughness=.41;
              material.metalness=.16;
              const compile=material.onBeforeCompile;
              const key=material.customProgramCacheKey();
              material.onBeforeCompile=function(shader,renderer){
                compile.call(this,shader,renderer);
                shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
                  'outgoingLight *= 1.0 + vec3(.23,.32,.39)*pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.0);\n#include <opaque_fragment>');
              };
              material.customProgramCacheKey=()=>key+'|nfdb-aluminium';
            }
            if(finish==='window-light'){
              // Use the authored shop, office or hotel colour for the interior.
              material.onBeforeCompile=shader=>{
                shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
                  'totalEmissiveRadiance *= vColor.rgb;\n#include <emissivemap_fragment>');
              };
              material.customProgramCacheKey=()=> 'tinted-window';
            }
            if(finish==='glass'){
              const compile=material.onBeforeCompile;
              const key=material.customProgramCacheKey();
              material.onBeforeCompile=function(shader,renderer){
                compile.call(this,shader,renderer);
                shader.vertexShader=shader.vertexShader
                  .replace('#include <common>','#include <common>\nattribute float roomLight; varying float vRoom;')
                  .replace('#include <begin_vertex>','#include <begin_vertex>\nvRoom = roomLight;');
                shader.fragmentShader=shader.fragmentShader
                  .replace('#include <common>','#include <common>\nvarying float vRoom;')
                  .replace('#include <emissivemap_fragment>',
                    'totalEmissiveRadiance *= vRoom;\n#include <emissivemap_fragment>');
              };
              material.customProgramCacheKey=()=>`${key}|building-interior`;
            }
            if(finish==='floodlit'){
              material.onBeforeCompile=shader=>{
                shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
                  '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
              };
              material.customProgramCacheKey=()=> 'floodlit-ground';
              applyIllustratedMaterial(material,.72);
            }
            applySiteCoverage(material,coverage,true);
          }
          const mesh=new T.Mesh(geometry,material);
          // Building vertices are already relative to the site's origin.
          mesh.matrixAutoUpdate=false;
          mesh.name=batch.hours==='lights'?'navigation-lights':finish;
          mesh.visible=finish!=='window-light'&&!batch.hours;
          if(batch.hours==='venue'){
            mesh.visible=true;
            (group.userData.operatingProps??=[]).push(mesh);
          }else if(batch.hours)(group.userData.moorings??=[]).push({mesh,hours:batch.hours});
          if(finish==='canopy')(group.userData.districtCanopies??=[]).push(mesh);
          group.add(mesh);
        }
        for(const piece of pieces)piece.dispose();
        this.batches.delete(key);
        yield;
      }
      if(paintWater){
        for(const area of this.waterAreas){
          const mesh=paintWater(area);
          mesh.position.set(-this.origin[0],0,-this.origin[2]);
          group.add(mesh);
        }
        this.waterAreas.length=0;
      }
      const hasProps=!!(this.machines||this.paintedMeshes);
      if(this.paintedMeshes){
        for(const mesh of this.paintedMeshes){
          for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material])applySiteCoverage(material,coverage,true);
          group.add(mesh);
        }
        this.paintedMeshes=undefined;
      }
      if(this.machines){
        const first=group.children.length;
        const updates=this.machines.map(build=>build(group,coverage));
        (group.userData.operatingProps??=[]).push(...group.children.slice(first));
        group.userData.updateMachines=(seconds:number,night:boolean)=>{
          if(!group.userData.venueClosed)for(const update of updates)update(seconds,night);
        };
        this.machines=undefined;
      }
      if(hasProps)illustrateProps(group);
      if(this.signs)installSigns(group,this.signs,coverage,this.origin);
      if(this.furniture){
        const f=this.furniture,shades=new ContactShades(group,f.length/6,false,coverage);
        shades.mesh.position.copy(group.position).negate();
        for(let i=0;i<f.length;i+=6)shades.add(f[i],f[i+1],f[i+2],f[i+3]+Math.PI/2,f[i+5],f[i+4],.75);
        shades.finish();
      }
      complete=true;
    }finally{
      if(!complete){
        for(const material of materials.values())material.dispose();
        for(const child of group.children){
          if(child instanceof T.Mesh){
            child.geometry.dispose();
            if(child.name==='site-water'||child.name==='facade-signs')child.material.dispose();
          }
        }
      }
      this.dispose();
    }
  }

  dispose() {
    for(const {pieces} of this.batches.values())pieces.forEach(piece=>piece.dispose());
    this.batches.clear();
    for(const area of this.waterAreas)area.geometry.dispose();
    this.waterAreas.length=0;
  }
}

