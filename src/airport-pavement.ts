import * as T from 'three';
import { pointInPolygon } from './geo.mjs';
import { conformSurfaceBatches, flatMesh, polygon, strip } from './map-geometry';
import { taxiCentreline } from './taxi-centreline';
import { airfieldGuidance } from './airfield-guidance';
import { rgiaTaxiwaySigns } from './rgia-airfield';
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
  taxiCentreLights: boolean;
  signs: typeof rgiaTaxiwaySigns;
};
type AddLight = (point:MapPoint,color:string,strength:number) => void;
const runwayLevel=.134, whiteLevel=.148, taxiLevel=.029, taxiPaint=.056;
const glyphs:Record<string,string[]>={
  '0':['111','101','101','101','111'],'9':['111','101','111','001','111'],
  '2':['111','001','111','100','111'],'7':['111','001','010','010','010'],
  L:['100','100','100','100','111'],R:['110','101','110','101','101'],
  '1':['010','110','010','010','111'],'3':['111','001','011','001','111'],
  '4':['101','101','111','001','001'],'5':['111','100','111','001','111'],
  '6':['111','100','111','101','111'],'8':['111','101','111','101','111'],
  A:['010','101','111','101','101'],B:['110','101','110','101','110'],
  E:['111','100','110','100','111'],K:['101','101','110','101','101'],M:['10101','11011','10101','10001','10001'],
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
  const cell=width*.056, rows=label.length===3?[label.slice(0,2),label.slice(2)]:[label];
  for(const [row,word] of rows.entries())for(const [letter,glyph] of Array.from(word).entries()){
    for(const [r,pixels] of glyphs[glyph].entries())for(const [c,on] of Array.from(pixels).entries()){
      if(on==='0')continue;
      const offset=(letter*4+c-(word.length*4-2)/2)*cell*dir;
      const start=at+dir*((row*6+4-r)*cell*1.37);
      strip(out,[line.at(start,offset),line.at(start+dir*cell*1.37,offset)],cell,whiteLevel);
    }
  }
}

function paintRunway(out:number[],runway:Runway,line:ReturnType<typeof axis>) {
  const {at,length}=line,{width}=runway;
  const [first,last]=runway.thresholds.map(line.along);
  for(const edge of [-1,1])strip(out,[at(.28,edge*(width*.5-.14)),at(length-.28,edge*(width*.5-.14))],.095,whiteLevel,{maxSegment:2.6});
  for(let n=first+8;n<last-7;n+=6.2){
    strip(out,[at(n),at(Math.min(n+3,last-6))],.115,whiteLevel);
  }
  for(const [i,direction] of [1,-1].entries()){
    const threshold=i===0?first:last;
    const name=runway.names[i];
    runwayName(out,line,threshold+direction*3.62,direction,name,width);
    for(const side of [-1,1]){
      const stripes=width>=5.8?8:6;
      for(let n=0;n<stripes;n++){
        const offset=side*(width*.061+n*width*.052);
        strip(out,[at(threshold+.37*direction,offset),at(threshold+3.1*direction,offset)],width*.025,whiteLevel);
      }
      const aim=width*.237*side;
      strip(out,[at(threshold+29*direction,aim),at(threshold+33.7*direction,aim)],.39,whiteLevel);
      for(const d of [15,44,57])for(let n=0;n<(d===15?3:d===44?2:1);n++){
        const offset=side*(width*.244+n*width*.045);
        strip(out,[at(threshold+d*direction,offset),at(threshold+(d+2.1)*direction,offset)],.14,whiteLevel);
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

function taxiwayLights(light:AddLight,path:MapPoint[],width:number,center:boolean,inside:(point:MapPoint)=>boolean) {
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
        if(!inside(point))light(point,'#72adff',.64);
      }
      if(center&&!inside([x,z]))light([x,z],'#63e9aa',.45);
      offset+=5.7;
    }
    travelled+=length;
  }
}

type Completed<G> = G extends Generator<void,infer T> ? T : never;

function finish<T>(steps:Generator<void,T>) {
  let step=steps.next();
  while(!step.done)step=steps.next();
  return step.value;
}

// Runway and taxiway surfaces show at city scale. Paint, signs and lighting
// all need a much closer view and can reuse the same smoothed centerlines.
function* buildSurface(field:Field,terrain:TerrainField,group:T.Group){
  group.name=field.name+' pavement';
  const apron:number[]=[],taxi:number[]=[],runwayPavement:number[]=[];
  const paths:MapPoint[][]=[];
  for(const ring of field.aprons){polygon(apron,ring,.038);yield;}
  for(const [width,points] of field.taxiways){
    const path=taxiCentreline(points);
    paths.push(path);
    strip(taxi,path,width,taxiLevel,{maxSegment:2});
    yield;
  }
  for(const runway of field.runways)strip(runwayPavement,runway.ends,runway.width,runwayLevel,{maxSegment:2.6});
  const grid={bounds:terrain.bounds,segments:terrain.surfaceSegments};
  const elevationAt=terrain.sampleSurface.bind(terrain);
  const mesh=function*(entries:number[],color:string){
    return flatMesh(yield* conformSurfaceBatches(entries,elevationAt,grid),color);
  };
  for(const [entries,color] of [[apron,'#a2a5a0'],[taxi,'#767d7c'],[runwayPavement,'#5c6467']] as const){
    group.add(yield* mesh(entries,color));
    yield;
  }
  return {paths,mesh,elevationAt};
}

export function* buildAirportPavement(field:Field,terrain:TerrainField,group:T.Group) {
  const surface=yield* buildSurface(field,terrain,group);
  return yield* buildGuidance(field,group,surface);
}

function* buildGuidance(field:Field,group:T.Group,{paths,mesh,elevationAt}:Completed<ReturnType<typeof buildSurface>>) {
  const details=new T.Group();
  details.name='runway and apron markings';
  const white:number[]=[],yellow:number[]=[];
  const positions:number[]=[],colors:number[]=[],sizes:number[]=[],seen=new Set<string>();
  const addLight:AddLight=([x,z],color,size)=>{
    const key=`${Math.round(x*2)}:${Math.round(z*2)}:${color}`;
    if(seen.has(key))return;
    seen.add(key);
    positions.push(x,elevationAt(x,z)+.164,z);
    colors.push(...new T.Color(color).toArray());
    sizes.push(size);
  };
  const papis:MapPoint[][]=[];
  const axes=field.runways.map(runway=>axis(runway.ends));
  const insideRunway=(point:MapPoint)=>field.runways.some(({width},index)=>{
    const line=axes[index],along=line.along(point);
    return along>=-1&&along<=line.length+1&&Math.abs(line.across(point))<width*.56+.12;
  });
  // Concrete is continuous across each apron. Let it cover the asphalt
  // fingers, leaving only their yellow guidance lines visible on the ramp.
  const hiddenEdge=(p:MapPoint)=>insideRunway(p)||field.aprons.some(r=>pointInPolygon(...p,r));
  for(const [i,path] of paths.entries()){
    const [width]=field.taxiways[i];
    strip(yellow,path,.041,taxiPaint,{maxSegment:2});
    if(width>=.95)taxiwayLights(addLight,path,width,field.taxiCentreLights,hiddenEdge);
    yield;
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
  // All lights on the airfield share one point geometry and one draw call.
  const geometry=new T.BufferGeometry()
    .setAttribute('position',new T.Float32BufferAttribute(positions,3))
    .setAttribute('color',new T.Float32BufferAttribute(colors,3))
    .setAttribute('extent',new T.Float32BufferAttribute(sizes,1));
  const material=new T.ShaderMaterial({
    vertexColors:true,toneMapped:false,transparent:true,depthWrite:false,
    uniforms:{brightness:{value:0},haloStrength:{value:0},lensSize:{value:1}},
    vertexShader:`
      attribute float extent;
      uniform float lensSize;
      varying vec3 lens;
      void main(){
        lens=color;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
        gl_PointSize=lensSize*extent*clamp(3.8+projectionMatrix[1][1]*64.0,4.1,12.0);
      }
    `,
    fragmentShader:`
      uniform float brightness, haloStrength;
      varying vec3 lens;
      void main(){
        float radius=length(gl_PointCoord-.5)*2.0;
        float core=1.0-smoothstep(.18,.48,radius);
        float halo=1.0-smoothstep(.30,1.0,radius);
        gl_FragColor=vec4(mix(lens,vec3(1.0),core*.22),brightness*max(core,halo*haloStrength));
        #include <colorspace_fragment>
      }
    `,
  });
  const edges=new T.Points(geometry,material);
  edges.name='runway and taxiway lights';
  edges.visible=false;
  group.add(edges);
  return {group,details,edges,signs};
}

const lightRange=540;
export function setAirportPavementLighting(field:Completed<ReturnType<typeof buildGuidance>>,mode:string,span:number) {
  const night=mode==='night', sunset=mode==='sunset';
  const reach=lightRange;
  const fade=T.MathUtils.smoothstep(reach-span,0,90);
  field.edges.visible=fade>0;
  field.signs.visible=span<270;
  const {brightness,haloStrength,lensSize}=field.edges.material.uniforms;
  brightness.value=fade*(night?1:sunset?.92:.87);
  haloStrength.value=night?.29:sunset?.16:.025;
  lensSize.value=night?1:sunset?1.12:1.26;
}

export function createRgiaPavement(airport:Airport,terrain:TerrainField) {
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
  const field:Field={name:airport.name,runways,aprons:airport.aprons,
    taxiways:airport.taxiways.map(path=>[1.9,path]),taxiCentreLights:true,signs:rgiaTaxiwaySigns};
  const group=new T.Group();
  const pending=buildGuidance(field,group,finish(buildSurface(field,terrain,group)));
  let guidance:Completed<ReturnType<typeof buildGuidance>>|undefined;
  return {group,update(mode:string,span:number){
    if(!guidance&&span>=lightRange)return false;
    const added=!guidance;
    guidance??=finish(pending);
    guidance.details.visible=span<465;
    setAirportPavementLighting(guidance,mode,span);
    return added;
  }};
}
