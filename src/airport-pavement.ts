import * as T from 'three';
import { pointInPolygon } from './geo.mjs';
import { conformSurfaceBatches, flatMesh, polygon, strip, visitStrip } from './map-geometry';
import { taxiCentreline, taxiJunctions } from './taxi-centreline';
import { airfieldGuidance } from './airfield-guidance';
import { rgiaApronLinks, rgiaContactPads, rgiaParkingPads, rgiaPadPoint } from './rgia-layout';
import { rgiaServiceCrossings, rgiaTaxiwaySigns } from './rgia-airfield';
import type { TerrainField } from './terrain';
import type { Airport, MapPoint } from './transit-data';

type Runway = {
  ends: [MapPoint,MapPoint];
  thresholds: [MapPoint,MapPoint];
  width: number;
  names: [string,string];
  centreLights?: boolean;
  papi?: MapPoint[][];
};
type Field = {
  name: string;
  runways: Runway[];
  aprons: MapPoint[][];
  taxiways: [width:number,path:MapPoint[]][];
  stands?: MapPoint[][];
  serviceCrossings?: MapPoint[][];
  parkingPads?: MapPoint[][];
  taxiCentreLights: boolean;
  signs: typeof rgiaTaxiwaySigns;
};
type AddLight = (point:MapPoint,color:string,strength:number) => void;
const runwayLevel=.134, whiteLevel=.148, taxiLevel=.038, taxiPaint=.056;
// Long painted strokes in runway coordinates. The suffix sits between
// the threshold bars and the digits, with clear pavement before the dashes.
const zero=[[.2,0],[.8,0],[1,.09],[1,.91],[.8,1],[.2,1],[0,.91],[0,.09],[.2,0]];
const runwayStrokes:Record<string,number[][][]>={
  '0':[zero],
  '9':[[[0,.1],[.18,0],[.81,0],[1,.09],[1,.91],[.8,1],[.2,1],[0,.91],[0,.58],[.2,.50],[1,.50]]],
  '2':[[[0,.86],[.18,1],[.82,1],[1,.91],[1,.69],[0,.13],[0,0],[1,0]]],
  '7':[[[0,1],[1,1],[.32,0]]],
  L:[[[0,1],[0,0],[1,0]]],
  R:[[[0,0],[0,1],[.8,1],[1,.91],[1,.62],[.8,.51],[0,.51]],[[.42,.51],[1,0]]],
};

function axis([west,east]:[MapPoint,MapPoint]) {
  const length=Math.hypot(east[0]-west[0],east[1]-west[1]);
  const dx=(east[0]-west[0])/length,dz=(east[1]-west[1])/length;
  return {
    length,
    at:(distance:number,offset=0):MapPoint=>[west[0]+dx*distance-dz*offset,west[1]+dz*distance+dx*offset],
    along:([x,z]:MapPoint)=>(x-west[0])*dx+(z-west[1])*dz,
    across:([x,z]:MapPoint)=>(z-west[1])*dx-(x-west[0])*dz,
  };
}

function runwayName(out:number[],line:ReturnType<typeof axis>,at:number,dir:number,label:string,width:number) {
  const size=Math.min(1,width/4.5);
  const rows=label.length===3?[label.slice(2),label.slice(0,2)]:[label];
  for(const [row,word] of rows.entries())for(const [i,glyph] of Array.from(word).entries()){
    const offset=(i-(word.length-1)/2)*1.16;
    for(const stroke of runwayStrokes[glyph]){
      const points=stroke.map(([u,v])=>line.at(at+dir*(row*2.75+v*2.03)*size,dir*(offset+(u-.5)*.72)*size));
      strip(out,points,.155*size,whiteLevel);
    }
  }
}

function paintRunway(out:number[],runway:Runway,line:ReturnType<typeof axis>) {
  const {at,length}=line,{width}=runway;
  const [first,last]=runway.thresholds.map(line.along);
  for(const edge of [-1,1])strip(out,[at(.28,edge*(width*.5-.14)),at(length-.28,edge*(width*.5-.14))],.095,whiteLevel,{maxSegment:2.6});
  const count=Math.max(1,Math.round((last-first-19)/6));
  for(let i=0;i<count;i++){
    const n=first+9.5+(last-first-22)*i/Math.max(1,count-1);
    strip(out,[at(n),at(n+3)],.093,whiteLevel);
  }
  for(const [i,direction] of [1,-1].entries()){
    const threshold=i===0?first:last;
    const name=runway.names[i];
    runwayName(out,line,threshold+direction*3.76,direction,name,width);
    for(const side of [-1,1]){
      const stripes=width>=5.8?8:6;
      for(let n=0;n<stripes;n++){
        const offset=side*(width*.054+n*width*.397/(stripes-1));
        strip(out,[at(threshold+.37*direction,offset),at(threshold+3.1*direction,offset)],width*.025,whiteLevel);
      }
      const aim=1.22*side;
      strip(out,[at(threshold+40*direction,aim),at(threshold+45*direction,aim)],.54,whiteLevel);
      for(const d of [15,30,60,75,90])for(let n=0;n<(d<=30?3:d===60?2:1);n++){
        if(d+3>=(last-first)/2)continue;
        const offset=side*(1.04+n*.237);
        strip(out,[at(threshold+d*direction,offset),at(threshold+(d+2.32)*direction,offset)],.115,whiteLevel);
      }
    }
    const displacement=i===0?first:length-last;
    if(displacement>6){
      strip(out,[at(threshold,-width*.453),at(threshold,width*.453)],.21,whiteLevel);
      for(let arrow=4.5;arrow<displacement-3;arrow+=8.1){
        const tip=threshold-direction*arrow;
        strip(out,[at(tip-direction*1.18,-.49),at(tip),at(tip-direction*1.18,.49)],.115,whiteLevel);
        strip(out,[at(tip-direction*2.78),at(tip-direction*.08)],.10,whiteLevel);
      }
    }
  }
}

function lightRunway(light:AddLight,runway:Runway,line:ReturnType<typeof axis>,papis:MapPoint[][]) {
  const {at,length}=line,{width}=runway;
  for(let n=2.9;n<length;n+=6)for(const side of [-1,1]){
    light(at(n,side*(width*.5-.11)),'#ffedc1',.88);
  }
  for(const [i,direction] of [1,-1].entries()){
    const threshold=line.along(runway.thresholds[i]),end=i===0?0:length;
    for(let n=-4;n<=4;n++){
      light(at(threshold,n*width*.106),'#78ffae',1.09);
      light(at(end-direction*.26,n*width*.104),'#ff6746',.87);
      light(at(threshold+direction*.34,n*width*.108),'#73ffd0',.58);
    }
    // A level approach reads two red lights on the runway side and
    // two white lights on the outside. Reuse these points for the cases.
    const row=runway.papi?.[i]??Array.from({length:4},(_,n)=>
      at(threshold+direction*30.4,-direction*(width*.5+1.5+n*.9)));
    papis.push(row);
    for(const [n,p] of row.entries())light(p,n<2?'#ff1d0d':'#fffafa',1.44);
  }
  if(runway.centreLights)for(let n=1.5;n<length;n+=1.5)light(at(n),'#ffeed1',.65);
}

function taxiwayLights(light:AddLight,path:MapPoint[],width:number,center:boolean,inside:(point:MapPoint)=>boolean,crossing:(point:MapPoint)=>boolean) {
  let offset=1.6, travelled=0;
  for(let i=1;i<path.length;i++){
    const [ax,az]=path[i-1], [bx,bz]=path[i];
    const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);
    if(length<.001)continue;
    while(offset<travelled+length){
      const progress=(offset-travelled)/length;
      const x=ax+dx*progress,z=az+dz*progress;
      for(const side of [-1,1]){
        const edge=(width*.5+.2)*side;
        const point:MapPoint=[x-dz/length*edge,z+dx/length*edge];
        if(!inside(point)&&!crossing(point))light(point,'#72adff',.64);
      }
      if(center&&!inside([x,z]))light([x,z],'#63e9aa',.45);
      offset+=5.7;
    }
    travelled+=length;
  }
}

type Completed<G> = G extends Generator<void,infer T> ? T : never;

function advance<T>(steps:Generator<void,T>,deadline:number){
  do{
    const step=steps.next();
    if(step.done)return step.value;
  }while(performance.now()<deadline);
}

// Runway and taxiway surfaces show at city scale. Paint, signs and lighting
// all need a much closer view and can reuse the same smoothed centerlines.
function* buildSurface(field:Field,terrain:TerrainField,group:T.Group){
  group.name=field.name+' pavement';
  const pavement:number[]=[],runwayPavement:number[]=[];
  const paths:MapPoint[][]=[];
  const crossings=field.serviceCrossings?.map(lane=>taxiCentreline(lane,1.25))??[];
  // The infield islands sit in asphalt between the terminal and the
  // remote apron. Avoid exposed terrain strips between their kerbs.
  if(field.parkingPads)for(const ring of rgiaApronLinks)polygon(pavement,ring,taxiLevel);
  for(const lane of crossings)strip(pavement,lane,.73,taxiLevel,{maxSegment:1.5});
  for(const ring of field.aprons){polygon(pavement,ring,taxiLevel);yield;}
  for(const [width,points] of field.taxiways){
    const path=taxiCentreline(points);
    paths.push(path);
    // The paved shoulder extends beyond the traffic lane and edge lights.
    const shoulder=field.parkingPads&&points.every(([,z])=>z>1918) ? .74 : 0;
    strip(pavement,path,width+shoulder,taxiLevel,{maxSegment:2});
    yield;
  }
  for(const runway of field.runways)strip(runwayPavement,runway.ends,runway.width,runwayLevel,{maxSegment:2.6});
  if(field.parkingPads){
    // The primary runway has concrete ends and swept turn-ins. Keep
    // their joints below the white paint, even on sloping terrain.
    for(const runway of field.runways){
      const line=axis(runway.ends);
      if(!runway.centreLights)continue;
      for(const sign of [1,-1]){
        const at=(u:number,v:number)=>line.at(sign>0?u:line.length-u,v);
        const w=runway.width/2;
        polygon(pavement,[at(0,-w),at(15,-w),at(15,w),at(0,w)],.139);
        const far=sign>0?10.1:4.9;
        polygon(pavement,[at(0,-w+.02),at(-4.9,-9.7),at(-4.9,-15.6),
          at(far,-15.6),at(far,-7.4),at(far+1,-4.5),at(far+3,-w+.02)],.043);
      }
    }
  }
  const grid={bounds:terrain.bounds,segments:terrain.surfaceSegments};
  const elevationAt=terrain.sampleSurface.bind(terrain);
  const mesh=function*(entries:number[],color:string){
    return flatMesh(yield* conformSurfaceBatches(entries,elevationAt,grid),color);
  };
  for(const [entries,color] of [[pavement,field.parkingPads?'#969187':'#9ca19a'],[runwayPavement,'#5c6467']] as const){
    group.add(yield* mesh(entries,color));
    yield;
  }
  if(field.parkingPads){
    const concrete:number[]=[];
    for(const ring of field.parkingPads)polygon(concrete,ring,.043);
    group.add(yield* mesh(concrete,'#aea597'));
  }
  return {paths,crossings,mesh,elevationAt};
}

export function* buildAirportPavement(field:Field,terrain:TerrainField,group:T.Group) {
  const surface=yield* buildSurface(field,terrain,group);
  return yield* buildGuidance(field,group,surface);
}

function* buildGuidance(field:Field,group:T.Group,{paths,crossings,mesh,elevationAt}:Completed<ReturnType<typeof buildSurface>>) {
  const details=new T.Group();
  details.name='runway and apron markings';
  const white:number[]=[],yellow:number[]=[];
  const {addLight,finish}=airportLights(elevationAt,.164);
  const papis:MapPoint[][]=[];
  const axes=field.runways.map(runway=>axis(runway.ends));
  // Keep yellow exit curves clear of the white designation and threshold
  // bars, including where B1 crosses the displaced 27R threshold.
  const paintExclusions=axes.map((line,i)=>{
    const [first,last]=field.runways[i].thresholds.map(line.along);
    return (x:number,z:number)=>{
      const along=line.along([x,z]),d=Math.min(along-first,last-along);
      return d>=-.16&&(d<3.26||d<8.85&&Math.abs(line.across([x,z]))<1.16);
    };
  });
  const insideRunway=(point:MapPoint)=>field.runways.some(({width},index)=>{
    const line=axes[index],along=line.along(point);
    return along>=-1&&along<=line.length+1&&Math.abs(line.across(point))<width*.56+.12;
  });
  const junction=taxiJunctions(paths,field.taxiways.map(([width])=>width));
  const hiddenEdge=(p:MapPoint)=>insideRunway(p)||field.aprons.some(r=>pointInPolygon(...p,r));
  for(const [i,path] of paths.entries()){
    const [width]=field.taxiways[i];
    const line=path.slice();
    for(const end of [0,path.length-1]){
      const p=path[end];
      if(insideRunway(p))continue;
      const join=junction(p,i);
      if(join)line[end]=join;
      else if(field.parkingPads){
        // Stop line across the end of a blind spur, inside the pavement.
        const leg=axis([p,path[end?end-1:1]]);
        strip(yellow,[leg.at(.06,-.56),leg.at(.06,.56)],.085,taxiPaint);
      }
    }
    strip(yellow,line,.048,taxiPaint,{maxSegment:2});
    // A raised runway used to hide the last few metres of every exit.
    // Carry the lead across its edge stripe, stopping short of the centre.
    if(field.parkingPads)for(const [i,axis] of axes.entries()){
      const half=field.runways[i].width/2;
      for(let j=1;j<line.length;j++){
        const a=line[j-1],b=line[j],u=axis.across(a),v=axis.across(b);
        if(Math.abs(u-v)<.001)continue;
        for(const side of [-1,1]){
          const near=(side*.25-u)/(v-u),far=(side*(half-.015)-u)/(v-u);
          const start=Math.max(0,Math.min(near,far)),end=Math.min(1,Math.max(near,far));
          if(end<=start)continue;
          const at=(t:number):MapPoint=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
          if([start,end].every(t=>axis.along(at(t))>=0&&axis.along(at(t))<=axis.length))
            strip(yellow,[at(start),at(end)],.047,.144,{maxSegment:.55,omitAt:paintExclusions[i]});
        }
      }
    }
    if(width>=.95)taxiwayLights(addLight,line,width,field.taxiCentreLights,hiddenEdge,p=>!!junction(p,i,true));
    yield;
  }
  // Follow the service road across the concrete with two broken white
  // edges. Keep the yellow aircraft guidance above the crossing.
  for(const lane of crossings){
    visitStrip(lane,.54,0,{marks:{length:.34,spacing:.57}},(a,b,c,d)=>{
      for(const [p,q] of [[a,c],[b,d]])strip(white,[[p[0],p[2]],[q[0],q[2]]],.041,.047);
    });
  }
  for(const stand of field.stands??[])strip(yellow,taxiCentreline(stand),.041,taxiPaint,{maxSegment:1.2});
  for(const [index,runway] of field.runways.entries()){
    const line=axes[index];
    paintRunway(white,runway,line);
    lightRunway(addLight,runway,line,papis);
    yield;
  }
  group.add(details);
  const signs=airfieldGuidance(field.signs,papis,elevationAt,yellow);
  group.add(signs);
  yield;
  for(const [entries,color] of [[white,'#e9e9df'],[yellow,'#e9bd49']] as const){
    const paint=yield* mesh(entries,color);
    // A slight reflective floor keeps the narrow line legible at night.
    if(paint.material instanceof T.MeshStandardMaterial){
      paint.material.emissive.set(color);
      paint.material.emissiveIntensity=entries===yellow?.14:.04;
    }
    details.add(paint);
    yield;
  }
  const edges=finish();
  group.add(edges);
  return {group,details,edges,signs};
}

function airportLights(elevationAt:(x:number,z:number)=>number,lift:number){
  const positions:number[]=[],colors:number[]=[],sizes:number[]=[],seen=new Set<string>();
  const addLight:AddLight=([x,z],color,size)=>{
    const key=`${Math.round(x*2)}:${Math.round(z*2)}:${color}`;
    if(seen.has(key))return;
    seen.add(key);
    positions.push(x,elevationAt(x,z)+lift,z);
    colors.push(...new T.Color(color).toArray());
    sizes.push(size);
  };
  return {addLight,finish:()=>lightPoints(positions,colors,sizes)};
}

function lightPoints(positions:number[],colors:number[],sizes:number[]){
  // All lights on the airfield share one point geometry and one draw call.
  const geometry=new T.BufferGeometry()
    .setAttribute('position',new T.Float32BufferAttribute(positions,3))
    .setAttribute('color',new T.Float32BufferAttribute(colors,3))
    .setAttribute('extent',new T.Float32BufferAttribute(sizes,1));
  const material=new T.ShaderMaterial({
    vertexColors:true,toneMapped:false,transparent:true,depthWrite:false,
    uniforms:{brightness:{value:0},haloStrength:{value:0},lensSize:{value:1},pixelRatio:{value:1}},
    vertexShader:`
      attribute float extent;
      uniform float lensSize, pixelRatio;
      varying vec3 lens;
      void main(){
        lens=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
        gl_PointSize=pixelRatio*lensSize*extent*clamp(4.6+projectionMatrix[1][1]*64.0,4.8,11.0);
      }
    `,
    fragmentShader:`
      uniform float brightness, haloStrength;
      varying vec3 lens;
      void main(){
        float radius=length(gl_PointCoord-.5)*2.0;
        float core=1.0-smoothstep(.16,.53,radius);
        float halo=1.0-smoothstep(.15,1.0,radius);
        gl_FragColor=vec4(mix(lens,vec3(1.0),core*.22),brightness*mix(core,1.0,halo*haloStrength));
        #include <colorspace_fragment>
      }
    `,
  });
  const edges=new T.Points(geometry,material);
  // Point sizes are framebuffer pixels. Keep each lens the same CSS size
  // across adaptive resolution changes, including the first frame of a pan.
  edges.onBeforeRender=renderer=>{material.uniforms.pixelRatio.value=renderer.getPixelRatio();};
  edges.name='runway and taxiway lights';
  edges.visible=false;
  return edges;
}

// Secondary fields have runway edges and threshold lights, but no simulated
// precision indicators or instrument guidance.
export function secondaryRunwayLights(ends:[MapPoint,MapPoint],elevationAt:(x:number,z:number)=>number){
  const {addLight,finish}=airportLights(elevationAt,.225);
  const {at,length}=axis(ends);
  for(let n=3;n<length;n+=6)for(const side of [-1,1])addLight(at(n,side*2),'#ffedc1',.88);
  for(const sign of [-1,1])for(let i=-4;i<=4;i++){
    const end=sign===1?0:length;
    addLight(at(end+sign*.25,i*.46),'#ff6746',.9);
    addLight(at(end+sign*1.62,i*.46),'#78ffae',1.05);
  }
  return finish();
}

const lightRange=540;
export function setAirportPavementLighting(field:Completed<ReturnType<typeof buildGuidance>>,mode:string,span:number,nextFrame?:()=>void) {
  field.signs.visible=span<270;
  setRunwayLights(field.edges,mode,span,nextFrame);
}

export function setRunwayLights(edges:ReturnType<typeof lightPoints>,mode:string,span:number,nextFrame?:()=>void){
  const night=mode==='night', sunset=mode==='sunset';
  const reach=lightRange;
  let fade=T.MathUtils.smoothstep(reach-span,0,90);
  edges.visible=fade>0;
  // Streamed guidance often arrives after the zoom has already finished.
  // Start once per batch, never on a camera move or a visibility change.
  if(edges.visible&&nextFrame&&edges.userData.revealed!==true){
    const now=performance.now();
    const age=now-(edges.userData.firstLight??=now);
    fade*=T.MathUtils.smoothstep(age,0,260);
    if(age<260)nextFrame();
    else edges.userData.revealed=true;
  }
  const {brightness,haloStrength,lensSize}=edges.material.uniforms;
  brightness.value=fade*(night?1:sunset?.92:.87);
  // Keep a crisp coloured core at field scale, without overexposing the
  // closely spaced threshold bars when zoomed in to individual aircraft.
  const overview=T.MathUtils.smoothstep(span,25,150);
  haloStrength.value=night?.57:sunset?.34:.09;
  lensSize.value=night?1.28+.48*overview:sunset?1.19+.35*overview:1.08+.21*overview;
}

export function createRgiaPavement(airport:Airport,terrain:TerrainField,nextFrame?:()=>void) {
  const runways=airport.runways.flatMap<Runway>(({name,p,width})=>{
    if(p.length<2)return [];
    const first=p[0],last=p.at(-1)!;
    const thresholds:[MapPoint,MapPoint]=first[0]<=last[0]?[first,last]:[last,first];
    const secondary=name.includes('09L');
    const line=axis(thresholds);
    // The secondary centreline data begins at the published landing threshold.
    const ends:[MapPoint,MapPoint]=secondary?[line.at(-31),line.at(line.length+34.3)]:thresholds;
    return [{ends,thresholds,width,names:secondary?['09L','27R']:['09R','27L'],centreLights:!secondary}];
  });
  // Continuous concrete rows inset from the through taxi lanes. The
  // southern pads leave two open north-south aircraft access corridors.
  const parkingPads=rgiaParkingPads.map(([a,b,n,s])=>[
    rgiaPadPoint(a,n),rgiaPadPoint(b,n),rgiaPadPoint(b,s),rgiaPadPoint(a,s),
  ]);
  parkingPads.push(...rgiaContactPads);
  const field:Field={name:airport.name,runways,aprons:airport.aprons,parkingPads,
    taxiways:airport.taxiways.map(path=>[1.9,path]),taxiCentreLights:true,serviceCrossings:rgiaServiceCrossings,signs:rgiaTaxiwaySigns};
  // Publish complete layers only. The interactive map resumes the same
  // generators on subsequent frames, even when the camera is stationary.
  const group=new T.Group(),base=new T.Group(),overlay=new T.Group();
  const surface=buildSurface(field,terrain,base);
  let pending:ReturnType<typeof buildGuidance>|undefined;
  let guidance:Completed<ReturnType<typeof buildGuidance>>|undefined;
  function prepareBase(deadline:number){
    const data=advance(surface,deadline);
    if(!data){nextFrame?.();return false;}
    group.name=base.name;
    group.add(...base.children);
    pending=buildGuidance(field,overlay,data);
    return true;
  }
  if(!nextFrame)prepareBase(Infinity);
  return {group,update(mode:string,span:number){
    if(!pending){
      if(!prepareBase(performance.now()+4))return false;
      if(span<lightRange)nextFrame?.();
      return true;
    }
    const added=!guidance;
    if(!guidance){
      if(span>=lightRange)return false;
      guidance=advance(pending,nextFrame?performance.now()+4:Infinity);
      if(!guidance){nextFrame?.();return false;}
      group.add(...overlay.children);
    }
    guidance.details.visible=span<465;
    setAirportPavementLighting(guidance,mode,span,nextFrame);
    return added;
  }};
}
