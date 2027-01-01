import * as T from 'three';
import { fetchMap } from './map-assets.ts';
import { unpackGzip, unpackDistrict } from './map-data.mjs';

export type MapPolygon = {p:number[][]; holes?:number[][][]; n?:string; k?:string; line?:boolean; y?:number};
export type Road = MapPolygon & {k:string;oneway?:number;pavement?:number;profile?:string;mergeAt?:[number,number];centerline?:Road};
export type Building = MapPolygon & {h:number; estimatedHeight?:number; levels?:number; id?:string; s?:number; facadeColor?:string; roofColor?:string; facadeMaterial?:string; roofMaterial?:string; roofShape?:string};
export type Tile = {traffic?:[number[],number[]][]; roads:Road[]; parks:MapPolygon[]; buildings:Building[]; metroEdges?:Record<string,number[][]|null>};
export type Region = Tile & {
  landmarkPlans?:import('./landmark-preview').LandmarkPlans;
  meta: {source:string; license:string; fetched:string; tileSize:number; tiles:string[]; tileFormat?:'gzip'; packedTiles?:Record<string,string>; bounds:[number,number,number,number]; buildingCount:number; detailBuildingCount?:number; streetSegments:number};
  water:MapPolygon[]; rail:MapPolygon[]; boundary:number[][]; orr:number[][][]; urban:[number,number,number][];
  places:{n:string;p:number[];k:string}[];
};

const TILE_DISTANCE=1040;
const CLOSE_DISTANCE=635;
const GEOMETRY_TIME_MS=6;
const CACHE_SIZE=24;
export type BuildingManifest={release:string; tileSize:number; tiles:string[]; footprints:number; withHeight:number; withLevels?:number; withEstimatedHeight?:number; sources:string[]; sourceCounts:Record<string,number>};
type TileEntry={key:string; x:number; z:number; object?:T.Group; detail?:T.Group; data?:Tile;
  attempts?:number; retryAt?:number; used:number};
// A generator can publish a finished close-up cell while the rest is still
// being built. Keep its parent tile's data until the final batch completes.
type TileWork={entry:TileEntry; group:T.Group; steps:Generator<void|T.Group>; detail:boolean; cell?:T.Group};
type TileOptions={folder?:string;query?:string;viewDistance?:number;detailDistance?:number;cacheSize?:number;
  geometryBudget?:()=>number;
  allowBuild?:()=>boolean;
  allowFetch?:()=>boolean;
  prepare?: (group:T.Group)=>Promise<unknown>|undefined;
  onMountBase?:(tile:Tile)=>void;
  tileBounds?:Record<string,[number,number,number,number]>};

export class RegionTiles {
  readonly root=new T.Group();
  private cache:TileEntry[];
  // Mounting a close-up cell should not scan every empty district in the city.
  private readonly resident=new Set<TileEntry>();
  private readonly rows=new Map<number,Map<number,TileEntry>>();
  private wanted=new Set<TileEntry>();
  private readonly pending=new Map<TileEntry,TileWork>();
  private preparing=false;
  private readonly active=new Map<TileEntry,AbortController>();
  private stamp=0;
  private shape='';
  private passingThrough=false;
  get deferredForFlight() {return this.passingThrough&&this.root.visible;}
  private closed=false;
  private mountTimer:number|undefined;
  private queue:TileEntry[]=[];
  private focus?:TileEntry;
  private destination?:TileEntry;

  // Start the destination request during camera travel. Reuse the same
  // entry/request when it enters the frustum, including rapid repeat clicks.
  prefetch(x:number,z:number){
    if(this.closed)return;
    const entry=this.destination=this.at(x,z);
    if(!entry)return;
    // A distant selection invalidates the current camera's download queue.
    // Keep the destination's neighbours, especially at a district seam.
    const size=this.region.meta.tileSize;
    for(const [tile,request] of this.active){
      if(Math.max(Math.abs(tile.x-entry.x),Math.abs(tile.z-entry.z))<=size)continue;
      request.abort();
      this.active.delete(tile);
      this.passingThrough=true;
    }
    if(entry.object||entry.data||this.active.has(entry)||this.active.size>=6)return;
    this.request(entry,true);
  }
  private cameraFrustum=new T.Frustum();
  private matrix=new T.Matrix4();
  private bounds=new T.Box3();
  private detailed=false;
  private readonly legacyTiles:Set<string>;
  private readonly surveyTiles:Set<string>;
  constructor(private region:Pick<Region,'meta'>,private build:(data:Tile,key:string,group:T.Group,detail:boolean)=>Generator<void|T.Group>,
    private changed:()=>void,manifest?:BuildingManifest,private options:TileOptions={}) {
    this.legacyTiles=new Set(region.meta.tiles);
    this.surveyTiles=new Set(manifest?.tileSize===region.meta.tileSize?manifest.tiles:[]);
    const keys=new Set([...this.legacyTiles,...this.surveyTiles]);
    this.cache=[...keys].map(key=>{
      const [x,z]=key.split('_').map(Number);
      const entry={key,x:x*region.meta.tileSize,z:z*region.meta.tileSize,used:0};
      let row=this.rows.get(z);
      if(!row)this.rows.set(z,row=new Map());
      row.set(x,entry);
      return entry;
    });
  }
  forEachCached(visit:(group:T.Group)=>void) {
    for(const entry of this.resident)if(entry.object)visit(entry.object);
  }
  at(x:number,z:number) {
    const size=this.region.meta.tileSize;
    return this.rows.get(Math.floor(z/size))?.get(Math.floor(x/size));
  }
  update(camera:T.OrthographicCamera,target:T.Vector3,span:number,flight?:{to:T.Vector3;toZoom:number}) {
    const limit=this.options.viewDistance??TILE_DISTANCE;
    this.root.visible=span<limit;
    this.detailed=span<(this.options.detailDistance??CLOSE_DISTANCE);
    if(!this.root.visible){this.suspend();return;}
    const size=this.region.meta.tileSize;
    const focus=this.detailed?this.at(target.x,target.z):undefined;
    const scale=[target.x,target.z,span,T.MathUtils.radToDeg(camera.rotation.y),T.MathUtils.radToDeg(camera.rotation.x),camera.right/camera.top];
    const q=(this.detailed?'close:':'wide:')+scale.map((v,i)=>Math.round(v/(i<2?18:i===2?20:i<5?5:.05))).join(':');
    // Keep cached blocks visible during a fly-to, but don't fill the network
    // queue with districts we cross on the way to a station or the overview.
    // The destination itself is prefetched separately by flyTo.
    const endSpan=flight?(camera.top-camera.bottom)/flight.toZoom:span;
    const passingThrough=!!flight&&(endSpan>=limit||span>Math.max(size,endSpan*1.5)
      ||Math.hypot(target.x-flight.to.x,target.z-flight.to.z)>size*.6);
    // Keep the departure tiles attached during a flyover. Three culls them
    // outside the frustum. Reconcile the cache once we reach the destination.
    if(passingThrough&&this.passingThrough)return;
    if(q===this.shape&&focus===this.focus&&passingThrough===this.passingThrough)return;
    this.passingThrough=passingThrough;
    this.focus=focus;
    this.shape=q;this.stamp++;
    this.cameraFrustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const pad=24;
    const inView=new Set<TileEntry>();
    const nearby=this.cache.filter(entry=>{
      const extent=this.options.tileBounds?.[entry.key];
      this.bounds.min.set((extent?.[0]??entry.x)-pad,-26,(extent?.[1]??entry.z)-pad);
      this.bounds.max.set((extent?.[2]??entry.x+size)+pad,60,(extent?.[3]??entry.z+size)+pad);
      if(!this.cameraFrustum.intersectsBox(this.bounds))return false;
      // Keep the prefetch margin, but service visible blocks before the halo.
      this.bounds.min.set((extent?.[0]??entry.x),-5,(extent?.[1]??entry.z));
      this.bounds.max.set((extent?.[2]??entry.x+size),14,(extent?.[3]??entry.z+size));
      if(this.cameraFrustum.intersectsBox(this.bounds))inView.add(entry);
      return true;
    }).sort((a,b)=>Number(inView.has(b))-Number(inView.has(a))||distance(a,target,size)-distance(b,target,size)).slice(0,44);
    this.wanted=new Set(nearby);
    if(!flight||(!passingThrough&&this.destination&&this.wanted.has(this.destination)))this.destination=undefined;
    this.cancelStaleWork();
    this.queue=nearby.filter(entry=>!entry.object&&!entry.data&&!this.active.has(entry)&&(!entry.retryAt||entry.retryAt<Date.now()));
    for(const entry of this.resident) {
      if(!entry.object)continue;
      if(this.wanted.has(entry)){
        if(!entry.object.parent)this.root.add(entry.object);
        entry.used=this.stamp;
      }else entry.object.removeFromParent();
    }
    this.startFetches();
    this.scheduleMount();
  }
  suspend() {
    this.root.visible=false;
    if(!this.shape)return;
    this.wanted.clear();this.queue=[];this.shape='';
    this.cancelStaleWork();
    this.root.clear();
  }
  resumeGeometry() {
    this.startFetches();
    this.scheduleMount();
  }
  private startFetches() {
    if(this.closed||this.passingThrough||!this.queue.length)return;
    if(this.options.allowFetch?.()===false&&(this.focus||this.root.children.length)){
      // During a direct pan, start only the district actually under the
      // target. Keep all neighbours and geometry on the existing idle gate.
      const focus=this.focus;
      if(focus&&this.active.size<5&&!focus.data&&!focus.object&&!this.active.has(focus)){
        const index=this.queue.indexOf(focus);
        if(index>=0){this.queue.splice(index,1);this.request(focus,true);}
      }
      return;
    }
    while(this.active.size<5&&this.queue.length) {
      const entry=this.queue.shift()!;
      if(this.active.has(entry)||entry.data||entry.object||!this.wanted.has(entry))continue;
      this.request(entry,entry===this.focus);
    }
  }
  private request(entry:TileEntry,priority:boolean){
    const request=new AbortController();
    this.active.set(entry,request);
    this.load(entry.key,priority,request.signal)
      .then(data=>{
        if(request.signal.aborted)return;
        entry.attempts=entry.retryAt=undefined;
        if(this.wanted.has(entry)||this.destination===entry){
          this.resident.add(entry);
          entry.data=data;entry.used=this.stamp;this.scheduleMount();
        }
      })
      .catch(()=>{
        if(request.signal.aborted)return;
        entry.attempts=(entry.attempts??0)+1;
        entry.retryAt=Date.now()+2500;
        if(entry.attempts<2)window.setTimeout(()=>{
          if(!this.closed&&this.wanted.has(entry)&&!this.active.has(entry)&&!entry.object){this.queue.unshift(entry);this.startFetches();}
        },2500);
      })
      .finally(()=>{
        // A return trip can start a new request before the old one rejects.
        if(this.active.get(entry)!==request)return;
        this.active.delete(entry);
        this.startFetches();
      });
  }
  private async load(key:string,priority:boolean,request:AbortSignal):Promise<Tile> {
    const signal=AbortSignal.any([request,AbortSignal.timeout(25_000)]);
    const packed=this.region.meta.packedTiles?.[key];
    if(packed){
      const response=await fetchMap(import.meta.env.BASE_URL+packed,{signal,priority:priority?'high':'low'});
      if(!response.ok)throw new Error(`Map tile ${key}: ${response.status}`);
      const tile=await (await unpackGzip(response)).json();
      signal.throwIfAborted();
      return unpackDistrict(tile);
    }
    const fetchTile=async <R>(name:string,gzip:boolean)=>{
      const response=await fetch(`${import.meta.env.BASE_URL}data/${name}/${key}.json${gzip?'.gz':''}${this.options.query??''}`,{signal,priority:priority?'high':'low'});
      if(!response.ok)throw new Error(`Map tile ${key}: ${response.status}`);
      return (gzip?await unpackGzip(response):response).json() as Promise<R>;
    };
    const [base,survey]=await Promise.all([
      this.legacyTiles.has(key)?fetchTile<Tile>(this.options.folder??'tiles',this.region.meta.tileFormat==='gzip'):Promise.resolve<Tile>({roads:[],parks:[],buildings:[]}),
      this.surveyTiles.has(key)?fetchTile<{buildings:Building[]}>('buildings',true).catch(()=>undefined):Promise.resolve(undefined),
    ]);
    if(survey)base.buildings=survey.buildings;
    return base;
  }
  private nextWork() {
    const entry=this.focus;
    if(this.destination?.data&&!this.destination.object&&this.wanted.has(this.destination))return {entry:this.destination,detail:false};
    if(entry?.data&&!entry.detail&&this.wanted.has(entry)){
      if(!entry.object)return {entry,detail:false};
      if(this.detailed)return {entry,detail:true};
    }
    for(const entry of this.wanted)if(entry.data&&!entry.object)return {entry,detail:false};
    if(this.detailed)
      for(const entry of this.wanted)if(entry.data&&!entry.detail)return {entry,detail:true};
    return undefined;
  }
  private cancelStaleWork() {
    for(const [entry,request] of this.active){
      if(this.wanted.has(entry)||entry===this.destination)continue;
      request.abort();
      this.active.delete(entry);
    }
    for(const [entry,work] of this.pending){
      // A short zoom reversal can resume a partially visible close-up cell.
      if(this.wanted.has(entry)&&(!work.detail||this.detailed||work.cell))continue;
      this.pending.delete(entry);
      work.steps.return(undefined);
      disposeTile(work.group);
      if(work.cell){
        work.cell.removeFromParent();
        disposeTile(work.cell);
      }
    }
  }
  private scheduleMount() {
    if(this.mountTimer!==undefined||this.closed||this.passingThrough||this.preparing||this.options.allowBuild?.()===false
      ||!this.nextWork())return;
    // Geometry can advance between draws on slow GPUs. Keep the tasks short
    // enough that input and animation still get regular main-thread time.
    this.mountTimer=window.setTimeout(()=>{
      this.mountTimer=undefined;
      if(this.closed||this.passingThrough||this.options.allowBuild?.()===false)return;
      const end=performance.now()+(this.options.geometryBudget?.()??GEOMETRY_TIME_MS);
      do {
        // Re-evaluate at each time slice. A late centre response preempts
        // the neighbour without losing its already generated geometry.
        const next=this.nextWork();
        if(!next)break;
        const {entry,detail}=next;
        let work=this.pending.get(entry);
        if(!work){
          const group=new T.Group();
          work={entry,detail,group,steps:this.build(entry.data!,entry.key,group,detail)};
          this.pending.set(entry,work);
        }
        let step=work.steps.next();
        while(!step.done&&!step.value&&performance.now()<end)step=work.steps.next();
        if(!step.done&&!step.value)break;
        const cell=step.value;
        if(step.done)this.pending.delete(entry);
        const prepared=this.options.prepare?.(cell||work.group);
        if(prepared){
          this.preparing=true;
          const finish=()=>{
            this.preparing=false;
            this.mount(work,cell);
            this.scheduleMount();
          };
          void prepared.then(finish,finish);
          break;
        }
        this.mount(work,cell);
      }while(performance.now()<end);
      this.scheduleMount();
    },this.options.geometryBudget&&this.options.geometryBudget()<=1?8:0);
  }
  private mount(work:TileWork,cell:void|T.Group){
    const {entry,detail}=work;
    const group=cell||work.group;
    if(this.closed||(cell&&this.pending.get(entry)!==work)||(detail?!entry.object:!this.wanted.has(entry))){
      disposeTile(group);
      return;
    }
    // Streamed district geometry only changes visibility after mounting.
    group.traverse(object=>{
      object.updateMatrix();
      object.matrixAutoUpdate=false;
    });
    entry.used=this.stamp;
    if(detail){
      group.visible=false;
      entry.object!.add(group);
      if(cell)work.cell=cell;
      else{
        entry.detail=group;
        entry.data=undefined;
      }
    }else{
      entry.object=group;
      if(entry.data)this.options.onMountBase?.(entry.data);
      if(this.options.detailDistance===0)entry.data=undefined;
      this.root.add(group);
    }
    // Fade in from the first visible frame, even when graphics preparation took longer.
    const now=performance.now();
    if(detail)group.userData.start=now;
    else if(group.userData.style)group.userData.style.start=now;
    this.changed();
    // The reservation for a label click can be outside the current frustum.
    // Keep it until flight completion, even while other uploads finish.
    const limit=this.options.cacheSize??CACHE_SIZE;
    if(this.resident.size<=limit)return;
    const stale=[];
    for(const item of this.resident)if(!this.wanted.has(item)&&item!==this.destination)stale.push(item);
    if(stale.length<=limit)return;
    stale.sort((a,b)=>b.used-a.used);
    for(const item of stale.slice(limit)){
      this.resident.delete(item);
      if(item.object){
        this.root.remove(item.object);
        disposeTile(item.object);
      }
      item.object=undefined;
      item.detail=undefined;
      item.data=undefined;
    }
  }
  dispose(){
    this.closed=true;window.clearTimeout(this.mountTimer);this.queue=[];
    for(const request of this.active.values())request.abort();
    this.active.clear();
    this.wanted.clear();
    this.cancelStaleWork();
    for(const entry of this.resident)if(entry.object)disposeTile(entry.object);
    this.resident.clear();
    this.root.clear();
  }
}

function distance(entry:TileEntry,target:T.Vector3,size:number) {
  return (entry.x+size*.5-target.x)**2+(entry.z+size*.5-target.z)**2;
}

export function disposeTile(root:T.Group) {
  const materials=new Set<T.Material>();
  root.traverse(object=>{
    if(object instanceof T.Mesh||object instanceof T.Points){
      object.geometry.dispose();
      for(const material of Array.isArray(object.material)?object.material:[object.material]) {
        materials.add(material);
      }
      if(object instanceof T.InstancedMesh)object.dispose();
    }
  });
  for(const material of materials)material.dispose();
}
