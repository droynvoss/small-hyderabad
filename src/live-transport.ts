import type { RailPinBounds } from './rail-pins';
import { blocked } from './rail-pin-layout.mjs';
import { displayAirframe, isHelicopter } from './aircraft-kind';
import { spinRotors } from './helicopter-model';
import * as THREE from 'three';
import { airlineLivery, executivePaint } from './aircraft-livery';
import { spinTransportProps } from './c295-model';
import { spinSkyhawkPropeller } from './light-aircraft';
import { project } from './geo.mjs';
import { pavedLink, nearAirfield, runwayFinal, runwayPose } from './flight-motion';
import { loadAirframeMeshes, aircraftExtent, aircraftTypeName, createPaintedAircraft, type ObservedAircraft } from './observed-aircraft';
import { setAircraftLighting, type AircraftLightMode } from './aircraft-lights';
import { flightOpacity, flightPose, flightPoseBetween, flightTrackArea, observeFlight,
  WORLD_SPEED_PER_KNOT, FLIGHT_FRESH_MS, FLIGHT_LAST_KNOWN_MS, PLAYBACK_DELAY_MS, flightPlaybackTime, flightBufferStart,
  type Flight, type FlightAirfield, type FlightPhase, type FlightSource, type FlightTrack } from './flight-motion';
import localCorridors from './flight-corridors.json';
import { FlightTrail, TRAIL_AGE_MS, TRAIL_VERTICES } from './flight-trail';
import { correctionDuration, remainingCorrection } from './flight-profile';
import { adaptivePollSchedule, trafficCadence, flightRefreshDelay, readNearbyFlights } from './flight-reader';
import { rgiaApronIslands, rgiaApronLinks } from './rgia-layout';
import { airfield as bpm, begumpetTaxiwaySigns } from './begumpet-layout';
import { rgiaTaxiwaySigns } from './rgia-airfield';
import { begumpetArrival, begumpetTaxi, begumpetPose, type BegumpetArrival } from './begumpet-motion';
import { AirportFlightDemo } from './airport-flight-demo';
import type { AirportPosition, RgiaApronActivity } from './airport-activity';
import type { Airport } from './transit-data';
import type { FlightRoute } from './flight-route';

type FlightSnapshot = {
  source:FlightSource;
  observedAt:number; serverTime:number; state:'live'|'quiet'|'waiting';
  flights:Flight[]; refreshSeconds?:number;
};
export type AircraftSelection = {
  id: string; callsign?: string; aircraftType?: string; airline?: string;
  speedKnots?: number; altitudeMeters?: number; ground: boolean;
  observedAt:number; displayTime:number; ageSeconds:number; estimated:boolean; interpolated:boolean; held:boolean; lastKnown:boolean;
  position:THREE.Vector3; phase:FlightPhase; route?:FlightRoute;
  focusSpan?:number;
  simulated?:boolean;
  simulationRole?:'arrival'|'departure'|'overflight';
};
type FlightOptions = {
  elevationAt: (x:number, z:number) => number;
  elevationMetres: (x:number,z:number) => number;
  airfields:[Airport,...FlightAirfield[]];
  onStatus?: (text: string) => void;
  onChange?: () => void;
  onSelect?: (aircraft: AircraftSelection) => void;
  labelRoot: HTMLElement;
};
type FlightMarker = {
  aircraft:Flight; track:FlightTrack; model:ObservedAircraft; label:HTMLButtonElement;
  positioned:boolean; estimated:boolean; held:boolean; lastKnown:boolean; wake:number; trail:THREE.Vector3;
  flashOffset:number; opacity:number; fixes:FlightTrack[];
  started:number; firstFix:number; reconcile?:boolean; reacquired?:number; correction?:{offset:THREE.Vector3;start:number;duration:number};
  pose?:ReturnType<typeof flightPose>;
  airportPose?:AirportPosition;
  begumpet?:BegumpetArrival;
  final?:ReturnType<typeof runwayFinal>;
};

const REQUEST_INTERVAL_MS = 12_000;
const MAX_TRAIL_POINTS = 32;
function isSnapshot(data: unknown): data is FlightSnapshot {
  if (!data || typeof data !== 'object' || !('source' in data) || typeof data.source !== 'string' ||
    !['adsb.lol','adsb.fi','flyitalyadsb','airlabs'].includes(data.source)) return false;
  if (!('observedAt' in data) || typeof data.observedAt !== 'number' || !Number.isFinite(data.observedAt)) return false;
  if (!('serverTime' in data) || typeof data.serverTime !== 'number' || !Number.isFinite(data.serverTime)) return false;
  if (!('state' in data) || (data.state !== 'live' && data.state !== 'quiet' && data.state !== 'waiting')) return false;
  if (!('flights' in data) || !Array.isArray(data.flights)) return false;
  return data.flights.every(flight => flight && typeof flight.id === 'string' &&
    Number.isFinite(flight.lat) && Number.isFinite(flight.lon) && Number.isFinite(flight.observedAt));
}

function formatAge(seconds: number) {
  if (seconds < 60) return `${seconds}s ago`;
  return `${Math.floor(seconds / 60)}m ago`;
}

function gearDown(track:FlightTrack) {
  return track.report.ground||(isHelicopter(track.report)&&track.height<120)||track.phase==='Final approach'||track.phase==='Taking off';
}

export class LiveFlights {
  readonly group = new THREE.Group();
  private markers = new Map<string, FlightMarker>();
  private enabled = false;
  private focused = false;
  private lighting:AircraftLightMode='day';
  private poll?: ReturnType<typeof setTimeout>;
  private request?: AbortController;
  private traceRequest?: AbortController;
  private snapshotTime = 0;
  private checkedAt = 0;
  private clock?: { now:number; at:number };
  private feedState:FlightSnapshot['state']='waiting';
  private lastLabel = '';
  private lastStatusTime = 0;
  private pollDue={tracking:0,network:0,visible:0,offscreen:0};
  private failures=0;
  private onscreen=false;
  private unavailable = false;
  private demo?:AirportFlightDemo;
  apron?:RgiaApronActivity;
  private fallbackRunning=false;
  get needsAirportModel() { return this.enabled&&(this.demoRequested||this.hasInbound()); }
  private demoAfter=0;
  private demoRequested=false;
  private position = new THREE.Vector3();
  private heading = new THREE.Vector3();
  private orientation = new THREE.Quaternion();
  private euler = new THREE.Euler(0,0,0,'YXZ');
  private readonly trackAreas:ReturnType<typeof flightTrackArea>[];
  private selectedAircraft?: string;
  private transferTo?:string;
  private readonly flightTrail=new FlightTrail();
  private readonly trailBuffer=new THREE.BufferAttribute(new Float32Array(TRAIL_VERTICES*3),3).setUsage(THREE.DynamicDrawUsage);
  private readonly trailColors=new THREE.BufferAttribute(new Float32Array(TRAIL_VERTICES*4),4).setUsage(THREE.DynamicDrawUsage);
  private readonly selectedTrail=new THREE.Line(new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color:'#3b6c87', vertexColors:true, transparent:true, opacity:.53, depthWrite:false }));
  moving = false;

  constructor(private readonly options: FlightOptions) {
    this.trackAreas=options.airfields.map((field,i)=>flightTrackArea(i===0?{
      ...field,signs:rgiaTaxiwaySigns,aprons:[...field.aprons,...rgiaApronLinks],
      islands:rgiaApronIslands.map(island=>island.kerb),
    }:{...field,signs:begumpetTaxiwaySigns,taxiWidths:bpm.taxiways.map(([width])=>width)}));
    if(import.meta.env.DEV)this.trackAreas[0].corridors=localCorridors;
    this.group.name = 'Observed ADS-B aircraft';
    this.group.visible = false;
    this.selectedTrail.geometry.setAttribute('position',this.trailBuffer);
    this.selectedTrail.geometry.setAttribute('color',this.trailColors);
    this.selectedTrail.frustumCulled=false;
    this.selectedTrail.visible=false;
    this.selectedTrail.renderOrder=13;
    this.group.add(this.selectedTrail);
    document.addEventListener('visibilitychange', this.visibilityChanged);
  }

  setEnabled(enabled: boolean) {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.group.visible = enabled;
    this.options.labelRoot.hidden = !enabled;
    if (!enabled) {
      this.stopPolling();
      this.demoRequested=false;
      this.demo?.update(false,0,1,false,true,this.lighting);
      this.setStatus('');
      return;
    }
    this.demoAfter=Date.now()+8500;
    this.updateStatus(this.now());
    this.options.onChange?.();
    this.maybePoll();
  }

  setFocus(focused: boolean) {
    if(this.focused===focused)return;
    this.focused=focused;
    this.reschedulePoll();
  }

  private now() {
    return this.clock ? this.clock.now+performance.now()-this.clock.at : Date.now();
  }

  private hasInbound(){
    for(const marker of this.markers.values())if(marker.final)return true;
    return false;
  }

  private recentAircraft(now:number) {
    return [...this.markers.values()].filter(marker=>now-marker.aircraft.observedAt<FLIGHT_FRESH_MS);
  }

  clearOccupiedStands(parked:THREE.Group) {
    for(const display of parked.children){
      const radius=display.visible?6:7;
      display.visible=true;
      if(!this.enabled)continue;
      for(const {model,pose} of this.markers.values()){
        if(!model.visible||!pose||pose.agl>14)continue;
        const clearance=radius*Math.max(1,model.scale.x);
        if(model.position.distanceToSquared(display.position)<clearance*clearance){
          display.visible=false;
          break;
        }
      }
    }
  }

  hasApproachNear(x:number,z:number) {
    if(!this.enabled)return false;
    for(const {track,fixes} of this.markers.values())if(Math.hypot(track.position[0]-x,track.position[1]-z)<620&&
      (track.phase==='Final approach'||track.phase==='Landing roll'||track.report.ground&&fixes.some(fix=>fix.phase==='Final approach')))return true;
    return false;
  }

  airspaceBounds() {
    const now=this.now();
    const eligible=[...this.markers.values()].filter(marker=>!marker.lastKnown||now-marker.aircraft.observedAt<FLIGHT_LAST_KNOWN_MS);
    const recent=eligible.filter(marker=>!marker.aircraft.ground&&now-marker.aircraft.observedAt<FLIGHT_FRESH_MS);
    if(!recent.length){
      const demo=this.demo?.bounds();
      if(demo)return demo;
    }
    const bounds=new THREE.Box3();
    for(const marker of recent.length ? recent : eligible) {
      const {track,model,positioned}=marker;
      if(positioned)bounds.expandByPoint(model.position);
      else{
        const [x,z]=track.position;
        bounds.expandByPoint(this.position.set(x,this.options.elevationAt(x,z)+track.height/10,z));
      }
    }
    return bounds.isEmpty()?undefined:bounds;
  }

  airfieldBoard(begumpet:boolean){
    const field=this.trackAreas[begumpet?1:0],now=this.now();
    if(!field||!this.enabled||!this.group.visible)return [];
    const rows=[];
    for(const [id,marker] of this.markers){
      const {aircraft,track,pose}=marker;
      if(!marker.positioned||!marker.model.visible||!pose||marker.lastKnown||
        (!marker.airportPose&&now-aircraft.observedAt>FLIGHT_FRESH_MS)||!nearAirfield(track,field))continue;
      const label=(aircraft.callsign||aircraft.aircraftType||'Aircraft')+' · '+pose.phase;
      rows.push({label,at:aircraft.observedAt,follow:()=>this.selectAircraft(id)});
    }
    return rows.sort((a,b)=>b.at-a.at).slice(0,4);
  }

  trackingPosition(id:string) {
    if(!this.enabled)return;
    const marker=this.markers.get(id);
    if(marker?.positioned&&marker.model.visible)return marker.model.position;
    return this.demo?.visiblePlanes().find(plane=>plane.id===id)?.model.position;
  }

  setLighting(mode:AircraftLightMode) {
    if(mode===this.lighting)return;
    this.lighting=mode;
    this.selectedTrail.material.color.set(mode==='night'?'#9ab9dc':'#3b6c87');
    const now=Date.now();
    for(const {model,track,flashOffset} of this.markers.values()){
      setAircraftLighting(model.lights,mode,track.phase,now,flashOffset);
    }
    this.options.onChange?.();
  }

  getAircraft(id: string): AircraftSelection | undefined {
    if(!this.enabled||!this.group.visible)return;
    const demo=this.demo?.visiblePlanes().find(plane=>plane.id===id);
    if(demo)return {id,simulated:true,simulationRole:demo.role,aircraftType:demo.type,airline:demo.airline,ground:demo.ground,position:demo.model.position.clone(),phase:demo.phase,
      observedAt:0,displayTime:0,ageSeconds:0,estimated:false,interpolated:false,held:false,lastKnown:false};
    const marker = this.markers.get(id);
    if (!marker?.positioned || !marker.model.visible) return;
    const {aircraft, model, estimated, held, lastKnown, pose,airportPose} = marker;
    const airline = airlineLivery(aircraft.callsign)?.airline;
    const speedKnots=pose?.speedKnots??aircraft.speedKnots;
    const altitudeMeters=airportPose?this.options.elevationMetres(airportPose.x,airportPose.z)+airportPose.agl:
      aircraft.altitudeMeters!=null&&pose&&!pose.ground?aircraft.altitudeMeters+pose.agl-marker.track.height:aircraft.altitudeMeters;
    return {
      focusSpan:model.geometry.userData.rotorcraft?14:model.geometry.userData.learjet||model.geometry.userData.airframe.half<.8?16:
        model.geometry.userData.airframe.half<1.5?21:undefined,
      id, ground:pose?.ground??aircraft.ground, observedAt:aircraft.observedAt, displayTime:pose?.time??aircraft.observedAt,
      ageSeconds:Math.max(0,Math.floor((this.now()-aircraft.observedAt)/1000)),
      estimated, interpolated:pose?.interpolated??false, held, lastKnown, position:model.position.clone(), phase:pose?.phase??marker.track.phase,
      ...(aircraft.route ? {route:aircraft.route} : {}),
      ...(aircraft.callsign ? {callsign:aircraft.callsign} : {}),
      ...(aircraft.aircraftType ? {aircraftType:aircraftTypeName(aircraft.aircraftType)}
        : isHelicopter(aircraft)?{aircraftType:'Helicopter'}:aircraft.category==='A1'?{aircraftType:'Light aircraft'}
        : aircraft.category==='A2'?{aircraftType:'Small aircraft'}:{}),
      ...(airline ? {airline} : {}),
      ...(speedKnots != null ? {speedKnots} : {}),
      ...(altitudeMeters != null ? {altitudeMeters} : {}),
    };
  }

  shuffleAircraft() {
    const candidates=[...this.markers.keys()].filter(id=>{
      const flight=this.getAircraft(id);
      return flight&&!flight.held&&!flight.ground&&flight.id!==this.selectedAircraft;
    });
    if(!candidates.length)for(const plane of this.demo?.visiblePlanes()??[]){
      if(!plane.ground&&plane.id!==this.selectedAircraft)candidates.push(plane.id);
    }
    const id=candidates[Math.floor(Math.random()*candidates.length)];
    return id!==undefined&&this.selectAircraft(id);
  }

  applySelectedRoute(id:string,route:FlightRoute){
    const marker=this.markers.get(id);
    if(id!==this.selectedAircraft||!marker)return;
    this.updateMarker(marker,{...marker.aircraft,route});
    marker.final=runwayFinal(marker.track,this.trackAreas[0]);
    this.planBegumpet(this.now());
    if(!marker.final&&!marker.aircraft.ground)this.apron?.cancel(id);
  }

  selectAircraft(id: string) {
    const aircraft = this.getAircraft(id);
    if (!aircraft) return false;
    this.setSelectedAircraft(id);
    this.options.onSelect?.(aircraft);
    return true;
  }

  setSelectedAircraft(id?: string) {
    if(id===this.selectedAircraft)return;
    this.traceRequest?.abort();
    if (this.selectedAircraft) this.markers.get(this.selectedAircraft)?.label.setAttribute('aria-pressed','false');
    this.selectedAircraft = id;
    this.flightTrail.reset();
    this.selectedTrail.visible=false;
    if(id&&this.markers.has(id)){
      this.markers.get(id)?.label.setAttribute('aria-pressed','true');
      void this.loadSelectedTrace(id);
    }
    this.reschedulePoll();
  }

  private async loadSelectedTrace(id:string) {
    if(this.markers.get(id)?.aircraft.source!=='flyitalyadsb'||!/^[a-f\d]{6}$/.test(id)||document.hidden)return;
    const request=new AbortController();
    this.traceRequest=request;
    try {
      const url=new URL('api/live-flights',new URL(import.meta.env.BASE_URL,location.origin));
      url.searchParams.set('track',id);
      const response=await fetch(url,{signal:AbortSignal.any([request.signal,AbortSignal.timeout(5000)])});
      if(!response.ok)return;
      const {history}=await response.json() as Pick<Flight,'history'>;
      const marker=this.markers.get(id);
      if(request.signal.aborted||id!==this.selectedAircraft||!marker||!Array.isArray(history)||!history.length)return;
      const known=new Map(marker.fixes.map(fix=>[fix.report.observedAt,fix]));
      for(const fix of this.initialFixes({...marker.aircraft,history})){
        if(!known.has(fix.report.observedAt))known.set(fix.report.observedAt,fix);
      }
      marker.fixes=[...known.values()].sort((a,b)=>a.report.observedAt-b.report.observedAt).slice(-MAX_TRAIL_POINTS+1);
      this.options.onChange?.();
    }catch{}finally{
      if(this.traceRequest===request)this.traceRequest=undefined;
    }
  }

  pick(camera:THREE.Camera,x:number,y:number,width:number,height:number,radius:number) {
    if(!this.group.visible)return;
    let closest:string|undefined,best=radius*radius;
    const inspect=(id:string,model:ObservedAircraft)=>{
      this.position.copy(model.position).project(camera);
      if(Math.abs(this.position.z)>1)return;
      const dx=(this.position.x*.5+.5)*width-x,dy=(.5-this.position.y*.5)*height-y;
      const distance=dx*dx+dy*dy;
      if(distance<=best){best=distance;closest=id;}
    }
    for(const [id,{model,positioned}] of this.markers)if(positioned&&model.visible)inspect(id,model);
    for(const {id,model} of this.demo?.visiblePlanes()??[])inspect(id,model);
    return closest;
  }

  update(dtSeconds:number,visibleSpan:number,camera:THREE.Camera,reduced=false) {
    this.moving=false;
    if (!this.enabled) return;
    const now=this.now();
    this.apron?.expire(now-PLAYBACK_DELAY_MS);
    if (now - this.lastStatusTime > 950) {
      this.lastStatusTime = now;
      this.updateStatus(now);
    }
    if(this.demoRequested&&!this.demo&&this.apron&&this.options.airfields[0]?.runways.length){
      this.demo=new AirportFlightDemo(this.options.airfields[0],this.options.elevationAt,
        this.options.labelRoot,id=>this.selectAircraft(id));
      this.group.add(this.demo.group);
    }
    if(this.demo){
      const before=this.demo.inView(camera);
      const underway=Boolean(this.apron?.inProgress)||this.hasInbound()||[...this.markers.values()].some(m=>m.begumpet);
      const active=this.demoRequested&&!underway;
      if(active&&!this.fallbackRunning)this.demo.selectArrivalStands(this.apron?.availableDemoGates??[]);
      if(!active&&this.fallbackRunning)this.apron?.clearDemo();
      this.fallbackRunning=active;
      const motion=this.demo.update(active,dtSeconds,visibleSpan,this.focused,reduced||underway,this.lighting,this.apron);
      const visible=this.demo.inView(camera);
      this.moving=motion&&visible;
      if(before!==visible||reduced&&this.moving)this.options.onChange?.();
    }
    if (!this.snapshotTime) return;
    const scale = THREE.MathUtils.clamp(visibleSpan/(this.focused?112:138),.90,86);
    const seconds = THREE.MathUtils.clamp(dtSeconds,0,.1);
    const decay = reduced?1:1-Math.exp(-11.5*seconds);
    let onscreen=false;
    for (const [id,marker] of this.markers) {
      const {aircraft,model,track} = marker;
      const selected=this.selectedAircraft===id;
      if(this.apron?.replaces(aircraft)){
        this.remove(marker);this.markers.delete(id);this.options.onChange?.();continue;
      }
      const playback=flightPlaybackTime(now,marker.started,marker.firstFix);
      const hasApproach=aircraft.ground&&marker.fixes.some(fix=>fix.phase==='Final approach'&&now-fix.report.observedAt<180_000);
      const local=!reduced&&playback>=aircraft.observedAt&&marker.begumpet?.track===track
        ?begumpetPose(marker.begumpet,playback):undefined;
      const originalPose=local??(reduced?flightPose(track,aircraft.observedAt):this.poseAt(marker,playback));
      const apronPose=local?undefined:this.apron?.estimate(track,originalPose,playback,reduced,hasApproach,marker.final,model);
      const arrivalPose=local??(!apronPose&&!reduced&&marker.final&&playback>=aircraft.observedAt
        ?runwayPose(marker.final,playback):undefined);
      marker.airportPose=apronPose??arrivalPose;
      // A stopped runway fallback can still pick up a route when the apron
      // loads or the next stand clears. Never fade during that handoff.
      const waitForStand=local?.phase==='Parked'?90_000:arrivalPose&&!local?420_000:0;
      const reportedOpacity=apronPose?1:arrivalPose?1-THREE.MathUtils.smoothstep(playback-arrivalPose.time-waitForStand,0,4200):
        flightOpacity(track,now,selected);
      if(reportedOpacity<=.012){
        this.remove(marker);
        this.markers.delete(id);
        this.options.onChange?.();
        continue;
      }
      const opacity=reportedOpacity*(selected?1:1-(this.demo?.opacity??0));
      model.visible=opacity>.015;
      const pose=marker.airportPose??originalPose;
      if(model.geometry.userData.gearStart!==undefined){
        const down=pose.ground||pose.agl<(pose.phase==='Taking off'?90:350)&&pose.phase!=='Climbing';
        model.geometry.setDrawRange(0,down?Infinity:model.geometry.userData.gearStart);
      }
      marker.pose=pose;
      const previousOpacity=marker.opacity;
      marker.opacity=opacity;
      model.material.opacity=opacity;
      const lastKnown=!marker.airportPose&&(pose.held||
        now-aircraft.observedAt>=Math.max(60_000,track.horizon*1000+PLAYBACK_DELAY_MS));
      if(lastKnown!==marker.lastKnown){
        marker.lastKnown=lastKnown;
        marker.label.classList.toggle('flight-stale',lastKnown);
        this.nameLabel(marker.label,aircraft,lastKnown);
      }
      const ground=this.options.elevationAt(pose.x,pose.z);
      const reference=pose.interpolated?ground:this.options.elevationAt(track.position[0],track.position[1]);
      const airborneMix=THREE.MathUtils.smoothstep(pose.agl,8,190);
      // Hold the wheel contact scale through handoffs between reports and rollout estimates.
      const localAircraft=model.geometry.userData.rotorcraft||model.geometry.userData.airframe.half<1.5;
      const modelScale=THREE.MathUtils.lerp(localAircraft||marker.airportPose?1:Math.min(scale,2.6),
        marker.airportPose?Math.min(scale,1.25):scale,airborneMix);
      const runway=pose.phase==='Landing roll'||pose.phase==='Runway movement'||
        pose.phase==='Taking off'||pose.phase==='Final approach';
      const pavement=runway ? .15 : pose.phase==='Taxiing' ? .10 : .043;
      const gearClearance=-(model.geometry.boundingBox?.min.y??-.29)*modelScale+pavement;
      const near=ground+gearClearance+pose.agl/10;
      const aloft=Math.max(ground+.31,reference+.31+pose.agl/10);
      const altitude=THREE.MathUtils.lerp(near,aloft,airborneMix);
      this.position.set(pose.x,altitude,pose.z);
      // Compare with the displayed path, including any unfinished correction
      // or inferred approach. Decay in playback time, independent of frame rate.
      if(marker.reconcile&&marker.positioned&&!reduced&&seconds&&!pose.ground){
        const offset=model.position.clone().sub(this.position);
        const step=track.speed*WORLD_SPEED_PER_KNOT*(seconds+1/11.5);
        offset.x+=pose.dx*step;offset.z+=pose.dz*step;
        const distance=offset.length(),duration=correctionDuration(distance,track.speed);
        if(duration&&distance>.12){
          marker.correction={offset,start:playback,duration};
          if(selected)this.flightTrail.correct(marker.fixes.at(-2)?.report.observedAt??playback,playback,offset,duration);
        }
        else{
          marker.correction=undefined;
          // Reacquire an incompatible report without sweeping across the city.
          if(!duration&&distance>120){
            marker.reacquired=playback;
            if(selected)this.flightTrail.reset(playback);
          }
        }
      }
      marker.reconcile=false;
      if(reduced||pose.ground||pose.held)marker.correction=undefined;
      if(marker.correction){
        const {offset,start,duration}=marker.correction;
        const remaining=remainingCorrection((playback-start)/(duration*1000));
        if(!remaining)marker.correction=undefined;
        else this.position.addScaledVector(offset,remaining*THREE.MathUtils.smoothstep(pose.agl,0,25));
      }
      if(marker.reacquired!==undefined){
        if(reduced||playback-marker.reacquired>900)marker.reacquired=undefined;
        else model.material.opacity=marker.opacity=opacity*THREE.MathUtils.smoothstep(playback-marker.reacquired,0,900);
      }
      const age=(playback-aircraft.observedAt)/1000;
      let bank=reduced||pose.held||pose.ground||pose.agl<120?0:track.bank*(1-THREE.MathUtils.smoothstep(age,1,6));
      if(!reduced&&track.turnRate&&!pose.ground&&pose.agl>120&&!pose.held){
        const remaining=Math.min(track.turnSeconds,.60/Math.abs(track.turnRate))-(playback-aircraft.observedAt)/1000;
        bank=Math.atan(track.speed*.514444*track.turnRate/9.81)*THREE.MathUtils.smoothstep(remaining,0,2);
      }
      this.euler.set(-pose.pitch,Math.atan2(pose.dx,pose.dz),bank,'YXZ');
      this.orientation.setFromEuler(this.euler);
      const positioned=marker.positioned;
      const gap=model.position.distanceToSquared(this.position);
      // Reacquire a disconnected ground report at the new position instead
      // of animating the model and its trail through an infield.
      const blocked=marker.positioned&&pose.ground&&gap>1&&track.surface&&
        !pavedLink(track.surface,model.position.x,model.position.z,pose.x,pose.z);
      if(blocked){
        marker.reacquired=playback;
        if(selected)this.flightTrail.reset(pose.time);
      }
      if (marker.positioned && seconds && !reduced && gap < 16_000&&!blocked) {
        model.position.lerp(this.position, decay);
        model.quaternion.slerp(this.orientation,decay);
      } else {
        model.position.copy(this.position);
        model.quaternion.copy(this.orientation);
        marker.positioned = true;
      }
      marker.estimated = pose.estimated || (!reduced&&model.position.distanceToSquared(this.position) > .012);
      marker.held=pose.held||lastKnown;
      const wake=pose.ground||model.geometry.userData.rotorcraft?0:pose.moving?1:0;
      if(!positioned||!seconds||gap>=16_000)marker.trail.copy(model.position);
      else marker.trail.lerp(model.position,1-Math.exp(-seconds*1.64));
      marker.wake+= (wake-marker.wake)*(seconds?1-Math.exp(-seconds*2.8):1);
      model.scale.setScalar(modelScale);
      // Continue interpolating outside the camera, but avoid forcing the
      // whole city to redraw at flight speed for an invisible plane.
      const projected=this.position.copy(model.position).project(camera);
      if(!selected&&(!model.visible||Math.abs(projected.x)>1.15||Math.abs(projected.y)>1.15||Math.abs(projected.z)>1))continue;
      onscreen=true;
      this.moving ||= Boolean(seconds)&&(Boolean(apronPose)||pose.moving||gap>.002||Math.abs(previousOpacity-opacity)>.001);
      if(model.geometry.userData.rotorcraft&&!lastKnown&&!reduced&&!pose.ground){
        spinRotors(model,now/1000);
        this.moving=true;
      }
      if(model.geometry.userData.source==='C295'&&!lastKnown&&!reduced&&pose.phase!=='Parked')spinTransportProps(model,now/1000);
      if(model.geometry.userData.skyhawk&&!lastKnown&&!reduced&&pose.phase!=='Parked')spinSkyhawkPropeller(model,now/1000);
      setAircraftLighting(model.lights,this.lighting,pose.phase,now,marker.flashOffset);
      model.lights.visible=!lastKnown;
      model.lights.material.uniforms.brightness.value*=opacity;
      model.lights.material.uniforms.haloStrength.value*=opacity;
      this.moving ||= Boolean(seconds)&&this.selectedAircraft===aircraft.id
        &&model.lights.material.uniforms.pulse.value>0;
    }
    // A provider handoff can leave an old fix behind another marker.
    // Cull only stale silhouettes, using screen space so altitude and
    // the enlarged aircraft at wide zoom are both accounted for.
    for(const old of this.markers.values()){
      if(!old.lastKnown||!old.model.visible)continue;
      const at=this.position.copy(old.model.position).project(camera);
      if(Math.abs(at.x)>1.2||Math.abs(at.y)>1.2)continue;
      const radius=aircraftExtent(old.model);
      for(const fresh of this.markers.values()){
        if(fresh===old||!fresh.model.visible||fresh.lastKnown&&fresh.aircraft.observedAt<=old.aircraft.observedAt)continue;
        const p=this.heading.copy(fresh.model.position).project(camera);
        if(Math.hypot((at.x-p.x)/camera.projectionMatrix.elements[0],(at.y-p.y)/camera.projectionMatrix.elements[5])
           < radius+aircraftExtent(fresh.model)){
          old.model.visible=false;
          old.label.hidden=true;
          break;
        }
      }
    }
    if(this.transferTo){
      this.selectAircraft(this.transferTo);
      this.transferTo=undefined;
    }
    if(onscreen!==this.onscreen){
      this.onscreen=onscreen;
      this.options.onChange?.();
      this.reschedulePoll();
    }
    this.updateTrail();
  }

  private poseAt({track,fixes}:FlightMarker,time:number) {
    let next:FlightTrack|undefined;
    for(let i=fixes.length-1;i>=0;i--){
      const fix=fixes[i];
      if(fix.report.observedAt<=time) {
        return next ? flightPoseBetween(fix,next,time)??flightPose(fix,time) : flightPose(fix,time);
      }
      next=fix;
    }
    const first=fixes[0]??track;
    return flightPose(first,first.report.observedAt);
  }

  private updateTrail() {
    const marker=this.selectedAircraft?this.markers.get(this.selectedAircraft):undefined;
    const {selectedTrail:line,trailBuffer:points}=this;
    if(!marker?.pose||!marker.model.visible||!this.group.visible){
      line.visible=false;
      return;
    }
    const index=this.flightTrail.draw(marker.pose.time,marker.model.position,marker.fixes,
      this.options.elevationAt,points,this.trailColors,marker.pose.ground);
    this.trailColors.needsUpdate=true;
    points.clearUpdateRanges();
    points.addUpdateRange(0,index*3);
    this.trailColors.clearUpdateRanges();
    this.trailColors.addUpdateRange(0,index*4);
    line.geometry.setDrawRange(0,index);
    line.visible=index>=2;
    line.material.opacity=marker.opacity*(this.lighting==='night'?.62:.53);
    points.needsUpdate=true;
  }

  positionLabels(camera: THREE.Camera, width: number, height: number,used:RailPinBounds[]=[]) {
    if (!this.enabled) return;
    const h=window.matchMedia('(pointer: coarse)').matches?44:24;
    const labels = [...this.markers.values()].map(({aircraft,model,label,positioned,opacity,lastKnown})=>
      ({id:aircraft.id,model,label,positioned,opacity,lastKnown}));
    for(const {id,model,label} of this.demo?.visiblePlanes()??[]){
      labels.push({id,model,label,positioned:true,opacity:model.material.opacity,lastKnown:false});
    }
    labels.sort((a,b)=>Number(b.id===this.selectedAircraft)-Number(a.id===this.selectedAircraft));
    this.demo?.hideInactiveLabels();
    for (const {id,model,label,positioned,opacity,lastKnown} of labels) {
      this.position.copy(model.position).project(camera);
      const x = (this.position.x * .5 + .5) * width;
      // Leave room above the rotor disc or swept wings at close zoom.
      const clearancePixels=model.geometry.userData.rotorcraft||model.geometry.userData.learjet
        ?model.geometry.userData.airframe.span*model.scale.x*camera.projectionMatrix.elements[5]*height*.5:0;
      const y=(.5-this.position.y*.5)*height-Math.max(0,clearancePixels-8);
      const w = Math.max(h,label.textContent!.length * 7.6 + 18);
      const dockWidth = Math.min(440,width-24);
      const overDock = y > height - 92 && Math.abs(x - width / 2) < (dockWidth + w) / 2;
      const overMinimap = width > 680 && y > height - 246 && x > width - 150 - w / 2;
      const fits = this.group.visible && positioned && model.visible && opacity>.16 && this.position.z > -1 && this.position.z < 1 &&
        x > -8 && x < width + 8 && y > -8 && y < height + 8;
      const selected=id===this.selectedAircraft;
      const box={x,y:y-12,w,h};
      let full=false,lift=0;
      if(fits&&(this.focused||selected||document.activeElement===label)&&x>w/2+5&&x<width-w/2-5&&
        y<height-28&&!overDock&&!overMinimap){
        for(const offset of [0,h+6,46]){
          box.y=y-12-offset;
          if(box.y<h+58||blocked(box,used))continue;
          full=true;lift=offset;break;
        }
      }
      label.hidden = !fits;
      if (!label.hidden) {
        label.setAttribute('aria-pressed',String(selected));
        label.classList.toggle('flight-compact',!full);
        const labelOpacity=lastKnown&&full?Math.max(.84,opacity):opacity;
        label.style.opacity=String(Math.round(labelOpacity*20)/20);
        label.style.transform = `translate(${Math.round(x)}px,${Math.round(y-lift)}px)`;
        label.style.setProperty('--flight-tail',(lift+8)+'px');
        if(full)used.push(box);
        else box.y=y+h/2;
        label.style.pointerEvents=!full&&blocked(box,used,0)?'none':'';
      }
    }
  }

  sampleVisibleAircraft(camera:THREE.Camera,visit:(position:THREE.Vector3,trail:THREE.Vector3,
    heading:THREE.Vector3,scale:number,wake:number)=>boolean|void) {
    if(!this.group.visible)return;
    const selected=this.selectedAircraft&&this.markers.get(this.selectedAircraft);
    const markers=selected?[selected,...[...this.markers.values()].filter(marker=>marker!==selected)]:this.markers.values();
    for(const {model,wake,trail,opacity,pose,lastKnown} of markers){
      if(pose?.ground||!model.visible||opacity<.09)continue;
      this.position.copy(model.position).project(camera);
      if(Math.abs(this.position.x)>1.10||Math.abs(this.position.y)>1.10||Math.abs(this.position.z)>1)continue;
      this.heading.set(0,0,1).applyQuaternion(model.quaternion);
      const halfSpan=aircraftExtent(model);
      if(visit(model.position,trail,this.heading,halfSpan,lastKnown?0:wake*opacity)===false)return;
    }
    this.demo?.sampleVisible(camera,visit);
  }

  dispose() {
    this.setEnabled(false);
    document.removeEventListener('visibilitychange', this.visibilityChanged);
    for (const marker of this.markers.values()) this.remove(marker);
    this.markers.clear();
    if(this.demo){this.group.remove(this.demo.group);this.demo.dispose();}
    this.group.remove(this.selectedTrail);
    this.selectedTrail.geometry.dispose();
    this.selectedTrail.material.dispose();
  }

  private visibilityChanged = () => {
    if (document.hidden) this.stopPolling();
    else this.maybePoll();
  };

  private stopPolling() {
    clearTimeout(this.poll);
    this.poll = undefined;
    this.request?.abort();
    this.traceRequest?.abort();
    this.request = undefined;
  }

  private maybePoll() {
    if (!this.enabled || document.hidden || this.request || this.poll) return;
    const due=this.selectedAircraft!==undefined ? this.pollDue.tracking : this.focused ? this.pollDue.network
      : this.onscreen ? this.pollDue.visible : this.pollDue.offscreen;
    const delay = Math.max(0, due - Date.now());
    if (!delay) void this.refresh();
    else this.poll = setTimeout(() => {
      this.poll = undefined;
      this.maybePoll();
    }, Math.min(delay, 2_147_480_000));
  }

  private reschedulePoll() {
    clearTimeout(this.poll);
    this.poll=undefined;
    this.maybePoll();
  }
  private async refresh() {
    const request = new AbortController();
    this.request = request;
    let retryDelay=REQUEST_INTERVAL_MS,retryAfter=0,freshFor=0;
    try {
      const {response,receivedAt}=await readNearbyFlights(AbortSignal.any([request.signal,AbortSignal.timeout(6500)]));
      if (request.signal.aborted) return;
      if (!response.ok) {
        const seconds=Number(response.headers.get('Retry-After'));
        if(Number.isFinite(seconds)&&seconds>0)retryAfter=seconds*1000;
        throw Error('ADS-B unavailable');
      }
      const data: unknown = await response.json();
      if (request.signal.aborted) return;
      if (!isSnapshot(data)) throw Error('ADS-B unavailable');
      if(data.flights.length)await loadAirframeMeshes();
      if(request.signal.aborted)return;
      this.unavailable = false;
      this.failures=0;
      const at=performance.now();
      const edgeAge=Math.max(0,Number(response.headers.get('Age'))||0)*1000+(at-receivedAt);
      this.clock={now:Math.max(this.clock ? this.now() : 0,data.serverTime+edgeAge),at};
      const wasLive=this.feedState==='live';
      this.setSnapshot(data);
      // A provider clock can be newer than every aircraft. Use actual markers and
      // leave two seconds for the next response before the live feed goes stale.
      if(wasLive&&data.state==='live'&&!this.focused&&!this.onscreen&&!this.selectedAircraft){
        const now=this.now();
        for(const {aircraft} of this.markers.values()){
          freshFor=Math.max(freshFor,FLIGHT_FRESH_MS-(now-aircraft.observedAt)-2_000);
        }
      }
      const interval=typeof data.refreshSeconds==='number'?data.refreshSeconds*1000:REQUEST_INTERVAL_MS;
      retryDelay=flightRefreshDelay(response.headers,interval,edgeAge);
    } catch {
      if (!request.signal.aborted){this.unavailable=true;this.failures++;}
    } finally {
      if (this.request === request) {
        this.request = undefined;
        this.pollDue=adaptivePollSchedule(Date.now(),retryDelay,this.failures,retryAfter,freshFor,
          trafficCadence(this.markers.values(),this.now()));
        this.updateStatus(this.now());
        this.maybePoll();
      }
    }
  }

  private setSnapshot(snapshot: FlightSnapshot) {
    if(snapshot.serverTime<this.checkedAt)return;
    this.checkedAt=snapshot.serverTime;
    this.snapshotTime=Math.max(snapshot.observedAt,this.snapshotTime);
    this.feedState=snapshot.state;
    const now=this.now();
    const current=new Map<string,Flight>();
    for(const report of snapshot.flights){
      const key=report.callsign?.trim().toUpperCase();
      if(key&&/^[A-Z]{2,3}[A-Z0-9]{2,6}$/.test(key)&&!/^(BLOCKED|UNKNOWN|PRIVATE|NONE|TEST|NOCALL)$/.test(key)
        &&(!current.has(key)||current.get(key)!.observedAt<report.observedAt))current.set(key,report);
    }
    const superseded=(report:Flight)=>{
      const next=current.get(report.callsign?.trim().toUpperCase()??'');
      return next&&next.id!==report.id&&next.observedAt>report.observedAt&&
        Math.hypot(next.lat-report.lat,next.lon-report.lon)<.26;
    };
    for(const [id,marker] of this.markers){
      if(!superseded(marker.aircraft))continue;
      this.remove(marker);this.markers.delete(id);
      this.apron?.cancel(id);
      if(this.selectedAircraft===id)this.transferTo=current.get(marker.aircraft.callsign!.trim().toUpperCase())!.id;
    }
    for (const aircraft of snapshot.flights) {
      if(superseded(aircraft))continue;
      // Do not recreate an expired, unselected marker from the retained feed.
      if(now-aircraft.observedAt>FLIGHT_LAST_KNOWN_MS||
         (!this.markers.has(aircraft.id)&&now-aircraft.observedAt>=(aircraft.ground?78_000:60_000)))continue;
      if(this.apron?.replaces(aircraft))continue;
      const marker = this.markers.get(aircraft.id);
      if (marker) this.updateMarker(marker,aircraft);
      else {
        const fixes=this.initialFixes(aircraft);
        const track=fixes.at(-1)!;
        const flashOffset=(Number.parseInt(aircraft.id.slice(-3),16)||0)%91/47;
        const model=this.createModel(aircraft,track,flashOffset);
        const label = document.createElement('button');
        label.type = 'button';
        label.className = 'flight-pin';
        label.hidden = true;
        label.setAttribute('aria-pressed',String(aircraft.id === this.selectedAircraft));
        this.nameLabel(label,aircraft);
        label.addEventListener('click',() => this.selectAircraft(aircraft.id));
        this.options.labelRoot.append(label);
        this.group.add(model);
        this.markers.set(aircraft.id, {aircraft,track,model,label,flashOffset,fixes,started:now,firstFix:flightBufferStart(fixes),
          positioned:false,estimated:false,held:false,lastKnown:false,wake:0,opacity:0,trail:new THREE.Vector3()});
      }
    }
    this.planBegumpet(now);
    this.options.onChange?.();
  }

  private planBegumpet(now:number){
    const occupied:number[][]=[];
    for(const marker of this.markers.values()){
      if(marker.begumpet?.track!==marker.track)marker.begumpet=undefined;
      if(marker.begumpet?.stand)occupied.push(marker.begumpet.stand);
      if(marker.track.phase==='Parked')occupied.push(marker.track.position);
    }
    const available=([x,z]:number[])=>occupied.every(([u,v])=>Math.hypot(x-u,z-v)>4.5);
    // Only one estimated arrival on the single runway. A new fix (including
    // a go-around) replaces the plan. Retain a stale marker's final pose
    // while it fades without blocking the next landing.
    let busy=false;
    let next:BegumpetArrival|undefined;
    for(const marker of this.markers.values()){
      const {track}=marker;
      if(marker.final?.track!==track)marker.final=runwayFinal(track,this.trackAreas[0]);
      if(marker.begumpet){
        if(now-track.report.observedAt<(marker.begumpet.approach+marker.begumpet.roll+8)*1000)busy=true;
        continue;
      }
      if(marker.final||now-track.report.observedAt>90_000)continue;
      if(track.phase==='Taxiing'){
        marker.begumpet=begumpetTaxi(track,available);
        if(marker.begumpet?.stand)occupied.push(marker.begumpet.stand);
      }
    }
    if(busy)return;
    for(const {track,final,begumpet,fixes} of this.markers.values()){
      if(final||begumpet||now-track.report.observedAt>90_000)continue;
      const prior=fixes.at(-2);
      const rolling=track.onStrip&&track.report.ground&&prior?.report.ground&&
        track.speed<=prior.speed+2&&track.report.observedAt-prior.report.observedAt<45_000&&
        fixes.some(f=>f.phase==='Landing roll'&&f.report.id===track.report.id&&
          f.report.callsign===track.report.callsign&&track.report.observedAt-f.report.observedAt<75_000);
      const arrival=begumpetArrival(track,available,rolling);
      if(arrival&&(!next||arrival.approach<next.approach))next=arrival;
    }
    if(next)this.markers.get(next.track.report.id)!.begumpet=next;
  }

  private nameLabel(label: HTMLButtonElement, aircraft: Flight, lastKnown=false) {
    const name = aircraft.callsign || aircraft.aircraftType || 'Aircraft';
    const airline = airlineLivery(aircraft.callsign)?.airline;
    const text=label.firstElementChild??label.appendChild(document.createElement('span'));
    text.textContent = lastKnown ? `${name} · last seen` : name;
    label.setAttribute('aria-label',`Focus ${name}${airline ? `, ${airline}` : ''}${lastKnown ? ', last reported position' : ''}`);
  }

  private createModel(aircraft:Flight,track:FlightTrack,flashOffset:number,display=displayAirframe(aircraft)??'A321') {
    const model = createPaintedAircraft(display,gearDown(track),aircraft.callsign);
    if(!model.geometry.boundingBox)model.geometry.computeBoundingBox();
    model.name = aircraft.callsign || 'Observed aircraft';
    model.material.alphaHash=true;
    model.renderOrder=13;
    model.visible = false;
    setAircraftLighting(model.lights,this.lighting,track.phase,Date.now(),flashOffset);
    return model;
  }

  private updateMarker(marker: FlightMarker, incoming: Flight) {
    const prior = marker.aircraft;
    if (prior.observedAt > incoming.observedAt) return;
    const aircraft={...incoming,aircraftType:incoming.aircraftType??prior.aircraftType,
      category:incoming.category??prior.category,
      callsign:incoming.callsign??(incoming.observedAt-prior.observedAt<45_000?prior.callsign:null),
      route:incoming.route??(!incoming.callsign||incoming.callsign===prior.callsign?prior.route:undefined)};
    const previousCode=marker.model.geometry.userData.airframe.code;
    const display=displayAirframe(aircraft,previousCode)??'A321';
    const changedType=aircraft.aircraftType!==prior.aircraftType||display!==previousCode;
    const changedPaint=!executivePaint(marker.model.geometry.userData.source)&&
      airlineLivery(prior.callsign)!==airlineLivery(aircraft.callsign);
    const changedRoute=aircraft.route?.destination.code!==prior.route?.destination.code;
    const track=aircraft.observedAt>prior.observedAt||changedType||changedRoute?
      this.trackAircraft(aircraft,aircraft.observedAt===prior.observedAt?marker.fixes.at(-2)?.report:prior):marker.track;
    if(track!==marker.track){
      const at=marker.pose?.time;
      marker.reconcile=at!==undefined&&at>prior.observedAt&&!prior.ground&&!aircraft.ground&&
        !marker.held&&aircraft.observedAt>prior.observedAt;
      if(aircraft.observedAt===prior.observedAt)marker.fixes.pop();
      marker.fixes.push(track);
      if(marker.fixes.length>=MAX_TRAIL_POINTS)marker.fixes.shift();
      if(aircraft.observedAt>prior.observedAt&&!flightPoseBetween(marker.track,track,prior.observedAt)){
        marker.started=this.now();
        marker.firstFix=aircraft.observedAt;
        marker.correction=undefined;
      }
    }
    if (changedType || changedPaint || gearDown(track)!==gearDown(marker.track)) {
      const model=this.createModel(aircraft,track,marker.flashOffset,display);
      model.position.copy(marker.model.position);
      model.quaternion.copy(marker.model.quaternion);
      model.scale.copy(marker.model.scale);
      model.visible = marker.model.visible;
      this.removeModel(marker.model);
      this.group.add(model);
      marker.model = model;
    }
    if (aircraft.callsign !== prior.callsign || changedType) {
      marker.model.name = aircraft.callsign || 'Observed aircraft';
      this.nameLabel(marker.label,aircraft,marker.lastKnown);
    }
    marker.track=track;
    marker.aircraft = aircraft;
  }

  private initialFixes(aircraft:Flight) {
    const fixes:FlightTrack[]=[];
    for(const fix of Array.isArray(aircraft.history)?aircraft.history:[]){
      if(!Array.isArray(fix)||fix.length!==5)continue;
      const [lon,lat,altitudeMeters,ground,observedAt]=fix;
      const last=fixes.at(-1)?.report;
      if(!Number.isFinite(lon)||!Number.isFinite(lat)||!Number.isFinite(observedAt)||typeof ground!=='boolean'||
        (altitudeMeters!==null&&!Number.isFinite(altitudeMeters))||observedAt>=aircraft.observedAt||
        observedAt<=Math.max(aircraft.observedAt-TRAIL_AGE_MS,last?.observedAt??0))continue;
      fixes.push(this.trackAircraft({
        ...aircraft,lon,lat,altitudeMeters,ground,observedAt,heading:null,speedKnots:null,verticalRateFpm:null,
        history:undefined,
      },last));
      if(fixes.length===MAX_TRAIL_POINTS-2)break;
    }
    fixes.push(this.trackAircraft(aircraft,fixes.at(-1)?.report));
    return fixes;
  }

  private trackAircraft(aircraft:Flight,prior?:Flight) {
    const [x,z]=project(aircraft.lon,aircraft.lat);
    return observeFlight(aircraft,prior,this.trackAreas,this.options.elevationMetres(x,z));
  }

  private updateStatus(now: number) {
    if (!this.enabled) return;
    const recent=this.recentAircraft(now);
    const quiet=this.feedState==='quiet'&&!this.unavailable&&now-this.checkedAt<24_000;
    const coasting=[...this.markers.values()].some(m=>m.pose?.moving&&!m.lastKnown);
    this.demoRequested=Date.now()>=this.demoAfter&&!recent.length&&!coasting&&!quiet&&!this.apron?.inProgress&&!this.hasInbound()
      &&![...this.markers.values()].some(m=>m.begumpet)
      &&Boolean(this.options.airfields[0]?.runways.length);
    if(this.demoRequested){
      this.setStatus('RGIA traffic · awaiting live reports');
      return;
    }
    if(recent.length){
      const at=Math.max(...recent.map(marker=>marker.aircraft.observedAt));
      const age=Math.max(0,Math.floor((now-at)/1000));
      const estimated=recent.every(marker=>marker.held)?' · last seen'
        :recent.some(marker=>marker.estimated&&now-marker.aircraft.observedAt>12_000)?' · estimated motion':'';
      this.setStatus(`ADS-B · ${recent.length} aircraft · ${formatAge(age)}${estimated}`);
      return;
    }
    const known=[...this.markers.values()].filter(marker=>now-marker.aircraft.observedAt<FLIGHT_LAST_KNOWN_MS);
    if(known.length){
      const age=Math.max(0,Math.floor((now-Math.max(...known.map(marker=>marker.aircraft.observedAt)))/1000));
      this.setStatus(`ADS-B · last reports ${formatAge(age)} · checking for updates`);
    }else if(this.unavailable||this.checkedAt){
      this.setStatus(quiet?'ADS-B · no aircraft reported nearby':'ADS-B · waiting for current observations');
    }else this.setStatus('Checking ADS-B…');
  }

  private setStatus(label: string) {
    if (label === this.lastLabel) return;
    this.lastLabel = label;
    this.options.onStatus?.(label);
  }

  private remove({model, label}: FlightMarker) {
    label.remove();
    this.removeModel(model);
  }

  private removeModel(model: ObservedAircraft) {
    this.group.remove(model);
    model.geometry.dispose();
    model.material.dispose();
    model.lights.geometry.dispose();
    model.lights.material.dispose();
  }
}
