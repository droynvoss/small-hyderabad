import { architecturalEdges } from './illustrated-material';
import { FaceInk, inkBuffer, inkBox, illustrateLandmark } from './landmark-ink';
import * as T from 'three';
import { neredmetRailLayouts } from './neredmet-rail-models';
import moulaBoundaries from './moula-rail-station-boundaries.json';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { kachegudaMuseumPoint, kazipetBridge, railStationPoint, type RailStationSite } from './rail-station-sites';
import type { SiteLightAnchor } from './site-model-kit';
import type { MapPoint } from './transit-data';
import { buildSecunderabadRedevelopment } from './secunderabad-junction-model';
import { excavatorCab } from './tower-crane';
import { buildSuburbanHalt } from './suburban-halts';
import { junctionTraffic, forecourtPassengers } from './junction-traffic';
import { createJunctionCraneMotion } from './junction-cranes';

type ElevationAt = (x: number, z: number) => number;
type Point3 = [number, number, number];

const masonryMaterial = new T.MeshStandardMaterial({ vertexColors:true, roughness:.86, side:T.DoubleSide });
const glazingMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.18,side:T.DoubleSide});
const lensMaterials={
  platform:new T.MeshStandardMaterial({color:'#fff0bd',emissive:'#d47e31',emissiveIntensity:.1}),
  gold:new T.MeshStandardMaterial({color:'#d8bf94',emissive:'#ffb452',emissiveIntensity:.08}),
  green:new T.MeshStandardMaterial({color:'#bdc5a0',emissive:'#b1d571',emissiveIntensity:.06}),
};
type LightTone=keyof typeof lensMaterials;
const up = new T.Vector3(0,1,0);
const stationPalette = {
  platform:'#a7a298', tile:'#bfafa0', edge:'#e0d6b1', white:'#e4e2d7', stone:'#ccc5b2',
  concrete:'#b0ae9f', iron:'#586368', steel:'#83908f', blue:'#849ea7',
  darkGlass:'#34535b', sleeper:'#a49a86',
};

// Reuse the template vertices and original triangle order across the whole station.
const unitBox=new T.BoxGeometry();
const unitVertices=unitBox.getAttribute('position').array;
const unitNormals=unitBox.getAttribute('normal').array;
const boxIndices=unitBox.index!.array;
const unitCrown=mergeVertices(new T.IcosahedronGeometry(1,1).deleteAttribute('uv').scale(1,.83,.89),1e-6);
const crownIndices=unitCrown.index!.array;
const crownVertices=unitCrown.getAttribute('position').array;
const crownNormals=unitCrown.getAttribute('normal').array;
const tints=new Map<string,T.Color>();

illustrateLandmark(masonryMaterial,.9);
illustrateLandmark(glazingMaterial,.62);

class SurfaceBatch {
  private ink=new FaceInk();
  private boxes:number[]=[];
  private indices:number[]=[];
  private positions:number[]=[];
  private normals:number[]=[];
  private colors:number[]=[];

  get hasGeometry() { return this.positions.length!==0; }

  private tint(color:string) {
    let tint=tints.get(color);
    if(!tint)tints.set(color,tint=new T.Color(color));
    return tint;
  }

  // Flat-shaded triangle fans, matching the original non-indexed face order.
  // Thousands of short platform-edge panels share the station buffers.
  polygon(points:Point3[],color:string) {
    if(architecturalEdges&&points.length===4)this.ink.panels(this.positions.length/3);
    const {r,g,b}=this.tint(color);
    for(let i=2;i<points.length;i++){
      const a=points[0],p=points[i-1],q=points[i];
      const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2];
      const u=q[0]-a[0],v=q[1]-a[1],w=q[2]-a[2];
      const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u;
      const scale=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
      const start=this.positions.length/3;
      this.indices.push(start,start+1,start+2);
      this.positions.push(a[0],a[1],a[2],p[0],p[1],p[2],q[0],q[1],q[2]);
      for(let j=0;j<3;j++){
        this.normals.push(nx*scale,ny*scale,nz*scale);
        this.colors.push(r,g,b);
      }
    }
  }

  add(geometry:T.BufferGeometry,color:string) {
    const positions=geometry.getAttribute('position');
    const normals=geometry.getAttribute('normal');
    const {index}=geometry;
    const start=this.positions.length/3;
    for(let i=0;i<(index?.count??positions.count);i++)this.indices.push(start+(index?index.getX(i):i));
    const {r,g,b}=this.tint(color);
    for(let vertex=0;vertex<positions.count;vertex++){
      this.positions.push(positions.getX(vertex),positions.getY(vertex),positions.getZ(vertex));
      this.normals.push(normals.getX(vertex),normals.getY(vertex),normals.getZ(vertex));
      this.colors.push(r,g,b);
    }
    geometry.dispose();
  }

  box(x:number,y:number,z:number,width:number,height:number,length:number,color:string,rotation?:T.Matrix3) {
    const {r,g,b}=this.tint(color);
    const matrix=rotation?.elements;
    const start=this.positions.length/3;
    if(architecturalEdges)this.boxes.push(start);
    for(const index of boxIndices)this.indices.push(start+index);
    for(let i=0;i<unitVertices.length;i+=3){
      const px=unitVertices[i]*width,py=unitVertices[i+1]*height,pz=unitVertices[i+2]*length;
      const nx=unitNormals[i],ny=unitNormals[i+1],nz=unitNormals[i+2];
      if(matrix){
        this.positions.push(x+matrix[0]*px+matrix[3]*py+matrix[6]*pz,
          y+matrix[1]*px+matrix[4]*py+matrix[7]*pz,z+matrix[2]*px+matrix[5]*py+matrix[8]*pz);
        this.normals.push(matrix[0]*nx+matrix[3]*ny+matrix[6]*nz,
          matrix[1]*nx+matrix[4]*ny+matrix[7]*nz,matrix[2]*nx+matrix[5]*ny+matrix[8]*nz);
      }else{
        this.positions.push(x+px,y+py,z+pz);
        this.normals.push(nx,ny,nz);
      }
      this.colors.push(r,g,b);
    }
  }

  crown(x:number,y:number,z:number,radius:number,color:string) {
    const {r,g,b}=this.tint(color),c=Math.cos(x+z),s=Math.sin(x+z);
    const start=this.positions.length/3;
    for(const index of crownIndices)this.indices.push(start+index);
    for(let i=0;i<crownVertices.length;i+=3){
      const u=crownVertices[i],v=crownVertices[i+2],nx=crownNormals[i],nz=crownNormals[i+2];
      this.positions.push(x+radius*(c*u+s*v),y+radius*crownVertices[i+1],z+radius*(c*v-s*u));
      this.normals.push(c*nx+s*nz,crownNormals[i+1],c*nz-s*nx);
      this.colors.push(r,g,b);
    }
  }

  mesh(material=masonryMaterial) {
    const geometry=new T.BufferGeometry();
    geometry.setIndex(this.indices);
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    if(architecturalEdges&&(material===masonryMaterial||material===glazingMaterial)){
      const data=inkBuffer(geometry);
      this.ink.write(data);
      for(const start of this.boxes)inkBox(data,start,true);
    }
    return new T.Mesh(geometry,material);
  }
}

export class StationBuilder {
  private parts = new SurfaceBatch();
  private glazing = new SurfaceBatch();
  private lamps = new Map<LightTone,SurfaceBatch>();
  private nightLights:SiteLightAnchor[] = [];
  private railParts = new SurfaceBatch();
  private boards:{x:number;y:number;z:number;width:number;height:number;angle:number;yellow:boolean;caption?:string}[] = [];
  private elevation:number;
  get groundElevation(){return this.elevation;}

  // Survey in station coordinates once per model. Include long chords even
  // when both endpoints lie beyond the station approaches.
  private readonly tracksNearDeck:[number,number,number,number][]=[];
  constructor(private site:RailStationSite, private sample:ElevationAt, rail:{p:number[][]}[]=[]) {
    this.elevation=sample(...site.origin);
    const [ox,oz]=site.origin,c=Math.cos(site.heading),s=Math.sin(site.heading);
    for(const {p} of rail)for(let i=1;i<p.length;i++){
      const [x,z]=p[i-1],[u,v]=p[i];
      if(Math.max(x,u)<ox-60||Math.min(x,u)>ox+60||Math.max(z,v)<oz-60||Math.min(z,v)>oz+60)continue;
      this.tracksNearDeck.push([(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c,(u-ox)*c-(v-oz)*s,(u-ox)*s+(v-oz)*c]);
    }
  }

  ground = (x:number,z:number) => this.sample(...railStationPoint(this.site,[x,z]))-this.elevation;

  box(x:number,z:number,w:number,d:number,h:number,y:number,color:string) {
    this.parts.box(x,y+h/2,z,w,h,d,color);
  }

  beam(a:Point3,b:Point3,w:number,color:string,depth=w) {
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const length=axis.length();
    if(length<.001)return;
    const face=new T.Quaternion().setFromUnitVectors(up,axis.divideScalar(length));
    const rotation=new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(face));
    this.parts.box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,length,depth,color,rotation);
  }

  crown(x:number,z:number,y:number,r:number,color:string) {
    this.parts.crown(x,y,z,r,color);
  }

  dome(x:number,z:number,y:number,r:number,h:number,color:string) {
    const profile=[[.99,0],[1,.13],[.99,.36],[.89,.56],[.68,.75],[.33,.9],[.11,1],[0,1]];
    const curve=profile.map(([a,b])=>new T.Vector2(r*a,y+h*b));
    this.parts.add(new T.LatheGeometry(curve,12).translate(x,0,z),color);
  }

  polygon(points:Point3[],color:string) {
    this.parts.polygon(points,color);
  }

  lamp(x:number,z:number,y:number,w=.27,d=.052,tone:LightTone='platform') {
    let pieces=this.lamps.get(tone);
    if(!pieces)this.lamps.set(tone,pieces=new SurfaceBatch());
    pieces.box(x,y,z,w,.035,d,'#ffffff');
    if(tone==='platform')this.lightCourt(x,z,y-.08,2.75,4.4);
  }

  glass(x:number,z:number,w:number,d:number,h:number,y:number,color:string) {
    this.glazing.box(x,y+h/2,z,w,h,d,color);
  }

  paving(x1:number,z1:number,x2:number,z2:number,color:string,lift:number) {
    const steps=Math.ceil((z2-z1)/1.24);
    for(let i=0;i<steps;i++){
      const a=z1+(z2-z1)*i/steps,b=z1+(z2-z1)*(i+1)/steps;
      const at=(x:number,z:number):Point3=>[x,this.ground(x,z)+lift,z];
      this.polygon([at(x1,a),at(x1,b),at(x2,b),at(x2,a)],color);
    }
  }

  lightCourt(x:number,z:number,y:number,range:number,power:number) {
    const [px,pz]=railStationPoint(this.site,[x,z]);
    this.nightLights.push({position:[px,y+this.elevation,pz],range,power});
  }

  board(x:number,z:number,y:number,w:number,h:number,angle:number,yellow=false,caption?:string) {
    this.boards.push({x,y,z,width:w,height:h,angle,yellow,caption});
  }

  nameboard(x:number,z:number,base:number,w:number,angle:number) {
    const along=Math.sin(angle);
    const across=Math.cos(angle);
    for(const end of [-1,1]){
      this.box(x+end*w*.36*across,z-end*w*.36*along,.075,.075,.66,base,stationPalette.white);
    }
    this.box(x,z,Math.abs(across)*w+.035,Math.abs(along)*w+.035,.31,base+.42,'#b49442');
    this.board(x+Math.sin(angle)*.026,z+Math.cos(angle)*.026,base+.575,w,.31,angle,true);
    this.board(x-Math.sin(angle)*.026,z-Math.cos(angle)*.026,base+.575,w,.31,angle+Math.PI,true);
  }

  arch(x:number,z:number,y:number,w:number,h:number,color:string) {
    const r=w/2, shoulder=Math.max(h*.52,h-r);
    const shape=new T.Shape();
    shape.moveTo(-r,0);shape.lineTo(r,0);shape.lineTo(r,shoulder);
    shape.quadraticCurveTo(r*.93,h*.83,0,h);
    shape.quadraticCurveTo(-r*.93,h*.83,-r,shoulder);shape.closePath();
    this.parts.add(new T.ShapeGeometry(shape,5).rotateY(Math.PI/2).translate(x,y,z),color);
  }

  roof(x:number,z:number,w:number,d:number,y:number,rise:number,color:string,ribs=0,barrel=false) {
    const curve=barrel?[[0,0],[.15,.59],[.31,.91],[.5,1],[.69,.91],[.85,.59],[1,0]]:[[0,0],[.5,1],[1,0]];
    const fascia = '#758184';
    const at=(u:number,v:number,delta=0):Point3=>[x+w*(u-.5),y+rise*v+delta,z];
    for(let i=1;i<curve.length;i++){
      const a=at(...curve[i-1] as [number,number]), b=at(...curve[i] as [number,number]);
      this.polygon([[a[0],a[1],z-d/2],[a[0],a[1],z+d/2],[b[0],b[1],z+d/2],[b[0],b[1],z-d/2]],color);
      for(const side of [-1,1])this.beam([a[0],a[1]-.025,z+side*d/2],[b[0],b[1]-.025,z+side*d/2],.064,fascia);
      for(let r=1;r<=ribs;r++){
        const k=z-d/2+d*r/(ribs+1);
        this.beam([a[0],a[1]+.012,k],[b[0],b[1]+.012,k],.035,fascia);
      }
    }
    for(const side of [-1,1])this.box(x+side*w/2,z,.075,d,.084,y-.052,fascia);
    if(!barrel)this.box(x,z,.064,d,.035,y+rise-.015,'#bec7c5');
  }

  ovalRoof(x:number,z:number,w:number,d:number,y:number,rise:number,color:string) {
    const sections=24;
    const bottom:Point3[]=[], top:Point3[]=[];
    for(let i=0;i<sections;i++){
      const a=i/sections*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
      bottom.push([x+c*w/2,y,z+s*d/2]);
      top.push([x+c*w*.36,y+rise*.77,z+s*d*.41]);
    }
    for(let i=0;i<sections;i++){
      const j=(i+1)%sections;
      this.polygon([bottom[i],bottom[j],top[j],top[i]],color);
      this.polygon([top[i],top[j],[x,y+rise,z]],color);
      this.beam(bottom[i],bottom[j],.09,'#596871');
    }
  }

  readonly platformEdges:import('./passenger-activity').PlatformEdge[]=[];
  readonly passengerWalks:import('./passenger-activity').PassengerWalk[]=[];
  platform(profile:PlatformProfile) {
    const {offset,length,width,center=0,roof=length*.58,roofCenter=center,style='gable',tint=stationPalette.blue,painted=false} = profile;
    const middle=(z:number)=>offset+(profile.curve?.(z)??0);
    const base=-.25, height=.26;
    const top=(x:number,z:number)=>this.ground(x,z)+height;
    // Clip the masonry, tactile strip and boarding edge together. Reserve
    // room for a .36-wide coach, including at switches and rail endpoints.
    const clearance=.19, segments=Math.ceil(length/(painted?.85:1.65));
    const rows=Array.from({length:segments+1},(_,i)=>{
      const z=center-length/2+length*i/segments,x=middle(z);
      return {z,left:x-width/2,right:x+width/2};
    });
    for(let i=0;i<segments;i++){
      const a=rows[i],b=rows[i+1];
      for(const [x,z,u,v] of this.tracksNearDeck){
        if(Math.min(z,v)>b.z+clearance||Math.max(z,v)<a.z-clearance)continue;
        const at=(t:number)=>x+(u-x)*T.MathUtils.clamp((t-z)/(v-z),0,1);
        const p=v===z?x:at(a.z-clearance),q=v===z?u:at(b.z+clearance);
        const min=Math.min(p,q)-clearance,max=Math.max(p,q)+clearance;
        if((min+max)/2<middle((a.z+b.z)/2)){
          a.left=Math.max(a.left,max);
          b.left=Math.max(b.left,max);
        }else{
          a.right=Math.min(a.right,min);
          b.right=Math.min(b.right,min);
        }
      }
    }
    // At a crossover, terminate the deck before it pinches out. Keep the
    // longest continuous run so an isolated sliver cannot host passengers.
    let first=0,last=0,start=0;
    for(let i=0;i<=segments;i++){
      if(rows[i].right-rows[i].left<.23)start=i+1;
      else if(i-start>last-first){first=start;last=i;}
    }
    if(last<=first)return;
    const lo=rows[first].z,hi=rows[last].z;
    const lane=(z:number,fraction:number)=>{
      const index=T.MathUtils.clamp((z-center+length/2)*segments/length,first,last);
      const i=Math.min(last-1,Math.floor(index)),a=rows[i],b=rows[i+1];
      return T.MathUtils.lerp(T.MathUtils.lerp(a.left,a.right,fraction),T.MathUtils.lerp(b.left,b.right,fraction),index-i);
    };
    if(width>=.48&&!profile.customWalks){
      const sections=Math.ceil((hi-lo)/11);
      for(let i=0;i<sections;i++){
        const a=lo+(hi-lo)*i/sections+.37,b=lo+(hi-lo)*(i+1)/sections-.37;
        const points:Point3[]=[],distances=[0];
        const count=Math.ceil((b-a)*segments/length);
        for(let j=0;j<=count;j++){
          const z=a+(b-a)*j/count,x=lane(z,.28),[u,v]=railStationPoint(this.site,[x,z]);
          if(j)distances.push(distances[j-1]+Math.hypot(u-points[j-1][0],v-points[j-1][2]));
          points.push([u,this.elevation+top(x,z)+.004,v]);
        }
        this.passengerWalks.push({from:points[0],to:points[count],path:{points,distances},count:3,kind:'rail'});
      }
    }
    // Adjacent faces share their world-space endpoints for boarding checks.
    const project=([x,y,v]:Point3):Point3=>{
      const [u,w]=railStationPoint(this.site,[x,v]);
      return [u,y+this.elevation,w];
    };
    let left:Point3|undefined,right:Point3|undefined;
    const foot=([x,y,z]:Point3):Point3=>[x,y-height+base,z];
    for(let n=first;n<last;n++){
      const {z:a,left:x,right:u}=rows[n],{z:b,left:y,right:v}=rows[n+1];
      const l:Point3=[x,top(x,a),a],r:Point3=[u,top(u,a),a];
      const ll:Point3=[y,top(y,b),b],rr:Point3=[v,top(v,b),b];
      if(n===first)this.polygon([l,r,foot(r),foot(l)],'#978c80');
      if(n===last-1)this.polygon([rr,ll,foot(ll),foot(rr)],'#978c80');
      const nextLeft=project(ll),nextRight=project(rr);
      this.platformEdges.push({a:left??project(l),b:nextLeft},{a:right??project(r),b:nextRight});
      left=nextLeft;right=nextRight;
      this.polygon([l,ll,rr,r],n%4===0?'#b8b1a3':stationPalette.platform);
      for(const [p,q,side] of [[l,ll,-1],[r,rr,1]] as const){
        this.polygon([p,q,foot(q),foot(p)],
          painted?(n%2===0?'#a55d53':'#d9d6c7'):'#978c80');
        this.polygon([[p[0],p[1]+.009,p[2]],[q[0],q[1]+.009,q[2]],
          [q[0]-side*.076,q[1]+.01,q[2]],[p[0]-side*.076,p[1]+.01,p[2]]],stationPalette.edge);
      }
    }
    // Keep the entire platform lit, including gaps between sheds and bridge spans.
    const pools=Math.ceil((hi-lo)/2.25);
    for(let i=0;i<pools;i++){
      const z=lo+(hi-lo)*(i+.5)/pools,x=lane(z,.5);
      this.lightCourt(x,z,top(x,z)+.39,2.65,1.95);
    }
    const roofStart=roofCenter-roof*.5,roofEnd=roofCenter+roof*.5;
    for(let z=lo+1.9;z<hi-.1;z+=3.8){
      if(profile.shelters?z>-26&&z<14:roof>0&&z>roofStart-.65&&z<roofEnd+.65)continue;
      const x=lane(z,.76),base=top(x,z);
      this.box(x,z,.036,.040,.68,base,stationPalette.steel);
      this.lamp(x,z,base+.68,.13,.07);
    }
    for(const [from,to] of profile.shelters??[[roofStart,roofEnd]]){
      const a=Math.max(lo,from),b=Math.min(hi,to);
      const setback=profile.customWalks?width*.13:0;
      if(b-a>.4)this.shelter(lane((a+b)/2,.5+Math.sign(offset)*setback/width),(a+b)/2,b-a,width-2*setback,style,tint,lane);
    }
    return lane;
  }

  private shelter(x:number,roofCenter:number,roof:number,width:number,style:string,tint:string,lane:(z:number,f:number)=>number){
    const top=(u:number,v:number)=>this.ground(u,v)+.26;
    const y=top(x,roofCenter)+.56;
    const w=width*.94;
    if(style==='parapet'){
      this.box(x,roofCenter,w,roof,.115,y,'#dedcd1');
      this.box(x,roofCenter+.01,w*.72,roof-.22,.09,y+.11,'#bbb9a9');
      for(const side of [-1,1]){
        this.box(x+side*w*.41,roofCenter,.06,roof,.12,y+.12,'#d3d2c8');
        for(let step=-roof/2+.35;step<roof/2;step+=.43){
          this.box(x+side*w*.41,roofCenter+step,.061,.043,.1,y+.21,'#e1dfd5');
        }
        this.box(x+side*w*.41,roofCenter,.055,roof,.028,y+.3,'#ece7da');
      }
    }else{
      this.roof(x,roofCenter,w,roof,y,style==='barrel'?.22:.135,tint,Math.floor(roof/3.1),style==='barrel');
    }
    const bays=Math.max(2,Math.round(roof/2.6));
    for(let i=0;i<=bays;i++){
      const z=roofCenter-roof*.5+.17+(roof-.34)*i/bays;
      const heightAt=top(x,z);
      const legs=width>1.8?[-w*.32,w*.32]:[0];
      for(const offset of legs){
        const col=T.MathUtils.clamp(x+offset,lane(z,.18),lane(z,.82));
        this.box(col,z,.067,.065,y-heightAt,heightAt,style==='parapet'?stationPalette.white:stationPalette.steel);
        if(style==='parapet'||i%2===0){
          for(const side of [-1,1])this.beam([col,y-.19,z],[col+side*w*.27,y,z],.043,stationPalette.white);
        }
      }
      if(i%2===1&&lane(z-.47,.9)-lane(z-.47,.1)>.26){
        const seat=T.MathUtils.clamp(x,lane(z-.47,.12)+.12,lane(z-.47,.88)-.12);
        this.box(seat,z-.47,.24,.59,.053,heightAt+.12,'#736965');
        this.box(seat+.032,z-.47,.053,.58,.14,heightAt,stationPalette.iron);
      }
      if(i>0){
        const at=z-(roof-.34)/(2*bays);
        this.lamp(x,at,y-.046,Math.min(.44,w*.68),.077);
      }
    }
  }

  footbridge(x1:number,x2:number,z:number,width:number,h:number,tint:string,open=false,stairs:'out'|'in'|'internal'='out') {
    const mid=(x1+x2)*.5, length=x2-x1;
    const base=Math.max(this.ground(x1,z),this.ground(x2,z));
    const floor=base+h;
    const bridgePoint=(x:number,v:number,y:number):Point3=>{
      const [a,b]=railStationPoint(this.site,[x,v]);
      return [a,this.elevation+y,b];
    };
    const margin=width*.45+.1;
    if(length>margin*2)this.passengerWalks.unshift({
      from:bridgePoint(x1+margin,z,floor+.131),to:bridgePoint(x2-margin,z,floor+.131),
      count:Math.min(11,Math.ceil(length)),kind:'rail',
    });
    this.box(mid,z,length,width,.13,floor,stationPalette.concrete);
    for(const side of [-1,1]){
      const railZ=z+side*width*.45;
      this.box(mid,railZ,length,.04,.045,floor+.43,stationPalette.iron);
      for(let x=x1+.18;x<x2;x+=.65){
        this.box(x,railZ,.041,.045,.55,floor+.12,stationPalette.steel);
        this.beam([x,floor+.17,railZ],[Math.min(x+.57,x2),floor+.67,railZ],.029,stationPalette.steel);
      }
      if(!open)this.box(mid,railZ,length,.045,.19,floor+.51,'#b4bfbd');
    }
    if(!open){
      // End the public bridge roof at the north hall fascia. The landing
      // continues inside, where the hall already supplies the roof.
      const roofEnd=stairs==='internal'?10.875:x2+.09;
      this.box((x1-.09+roofEnd)/2,z,roofEnd-x1+.09,width+.15,.095,floor+.76,tint);
      for(let x=x1+.7;x<Math.min(x2,roofEnd-.03);x+=1.4)this.box(x,z,.04,width+.17,.031,floor+.85,stationPalette.steel);
    }
    for(let x=x1+.62;x<x2;x+=1.64){
      this.lamp(x,z+width*.45,floor+.467,.36,.051,'gold');
      this.lightCourt(x,z,floor+.36,2.15,1.32);
    }
    for(const [x,direction] of [[x1,1],[x2,-1]] as const){
      const side=stairs==='in'?-direction:direction;
      const ground=this.ground(x,z);
      this.box(x,z,width*.8,width*.78,floor+.69-ground,ground,'#abb3af');
      this.box(x,z-.27,width*.54,.038,.58,floor-.05,'#516c73');
      // Indoor landings already have a ceiling beneath the terminal roof.
      if(stairs==='internal')continue;
      this.box(x,z,width*.87,width*.85,.095,floor+.72,stationPalette.steel);
      const steps=12, run=3.0;
      this.passengerWalks.push({
        from:bridgePoint(x,z+side*(width/2+.125),floor+.105-(floor-ground-.22)/steps),
        to:bridgePoint(x,z+side*(width/2+run-.125),ground+.325),count:3,kind:'stairs',
      });
      this.lightCourt(x,z+side*(width/2+run*.65),ground+.76,2.38,2.56);
      for(let n=0;n<steps;n++){
        const landing=z+side*(width/2+run*(n+.5)/steps);
        const step=floor-(floor-ground-.22)*(n+1)/steps;
        this.box(x,landing,width*.69,run/steps+.004,.105,step,stationPalette.concrete);
      }
      for(const across of [-1,1]){
        const col=x+across*width*.35;
        this.beam([col,floor+.38,z+side*width/2],[col,ground+.5,z+side*(width/2+run)],.045,stationPalette.iron);
      }
    }
  }

  tracks(paths:{p:number[][]}[], left:number,right:number,along:number) {
    const sin=Math.sin(this.site.heading), cos=Math.cos(this.site.heading);
    const [ox,oz]=this.site.origin;
    const rails:number[]=[], sleepers:number[]=[];
    const quad=(buffer:number[],a:Point3,b:Point3,c:Point3,d:Point3)=>{
      buffer.push(...a,...b,...c,...a,...c,...d);
    };
    for(const path of paths){
      if(!path.p.some(([x,z])=>Math.abs(x-ox)<along*2&&Math.abs(z-oz)<along*2))continue;
      let walked=0;
      for(let i=1;i<path.p.length;i++){
        const [ax,az]=path.p[i-1], [bx,bz]=path.p[i];
        const x=(ax-ox)*cos-(az-oz)*sin, z=(ax-ox)*sin+(az-oz)*cos;
        const tx=(bx-ox)*cos-(bz-oz)*sin, tz=(bx-ox)*sin+(bz-oz)*cos;
        const dx=tx-x,dz=tz-z;
        const len=Math.hypot(dx,dz);
        if(len===0)continue;
        const u=dz/len,v=-dx/len;
        if(Math.max(z,tz)<-along||Math.min(z,tz)>along||Math.max(x,tx)<left||Math.min(x,tx)>right){
          walked+=len;
          continue;
        }
        const n=Math.max(1,Math.ceil(len/1.6));
        for(let k=0;k<n;k++){
          const t=k/n, next=(k+1)/n;
          const a=x+dx*t,b=z+dz*t,c=x+dx*next,d=z+dz*next;
          const mx=(a+c)/2,mz=(b+d)/2;
          if(mx<left||mx>right||Math.abs(mz)>along)continue;
          const ay=this.ground(a,b)+.176, cy=this.ground(c,d)+.176;
          for(const side of [-1,1]) {
            const inset=side*.081-.017, outset=side*.081+.017;
            quad(rails,[a+inset*u,ay,b+inset*v],[c+inset*u,cy,d+inset*v],
              [c+outset*u,cy,d+outset*v],[a+outset*u,ay,b+outset*v]);
          }
        }
        const pitch=.79;
        const first=pitch-walked%pitch;
        for(let step=first;step<len;step+=pitch){
          const cx=x+dx*step/len, cz=z+dz*step/len;
          if(cx<left||cx>right||Math.abs(cz)>along)continue;
          const y=this.ground(cx,cz)+.167;
          const cell=(across:number,along:number):Point3=>[cx+u*across-v*along,y,cz+v*across+u*along];
          quad(sleepers,cell(-.125,-.033),cell(-.125,.033),cell(.125,.033),cell(.125,-.033));
        }
        walked+=len;
      }
    }
    for(const [positions,color] of [[rails,'#4e5555'],[sleepers,stationPalette.sleeper]] as const){
      if(!positions.length)continue;
      const mesh=new T.BufferGeometry();
      mesh.setAttribute('position',new T.Float32BufferAttribute(positions,3));
      mesh.computeVertexNormals();
      this.railParts.add(mesh,color);
    }
  }

  finish(name:string) {
    const root=new T.Group();
    root.name=this.site.id;
    root.position.set(this.site.origin[0],this.elevation,this.site.origin[1]);
    root.rotation.y=this.site.heading;
    const court=this.site.forecourt;
    if(court){
      const [x,z,width,length]=court, count=Math.ceil(length/2.65);
      for(let i=0;i<count;i++){
        const at=z+length*((i+.5)/count-.5);
        this.lightCourt(x,at,this.ground(x,at)+.69,2.6+width*.25,3.1);
      }
    }
    root.userData.nightLights=this.nightLights;
    root.add(this.parts.mesh());
    if(this.railParts.hasGeometry){
      const track=this.railParts.mesh();
      track.name='station-track-details';
      root.add(track);
    }
    if(this.glazing.hasGeometry)root.add(this.glazing.mesh(glazingMaterial));
    for(const [tone,pieces] of this.lamps){
      const mesh=pieces.mesh(lensMaterials[tone]);
      mesh.name=tone==='platform'?'station-lamps':`station-${tone}-lamps`;
      root.add(mesh);
    }
    this.addSigns(root,name);
    // Only the traffic and machinery added later have moving transforms.
    for(const mesh of root.children){
      mesh.updateMatrix();
      mesh.matrixAutoUpdate=false;
    }
    root.updateMatrix();
    root.matrixAutoUpdate=false;
    return root;
  }

  private addSigns(root:T.Group,name:string) {
    if(typeof document==='undefined')return;
    const groups=new Map<string,typeof this.boards>();
    for(const board of this.boards){
      const key=`${Number(board.yellow)}:${board.caption??name}`;
      const group=groups.get(key);
      if(group)group.push(board);
      else groups.set(key,[board]);
    }
    for(const boards of groups.values()){
      const {yellow,caption=name}=boards[0];
      const canvas=document.createElement('canvas');
      const facadeBoard=!yellow&&(this.site.id==='rail-secunderabad-junction'||this.site.id==='rail-kacheguda');
      const scale=facadeBoard?2:1;
      canvas.width=512*scale;canvas.height=88*scale;
      const ctx=canvas.getContext('2d');
      if(!ctx)continue;
      ctx.scale(scale,scale);
      ctx.fillStyle=yellow?'#debb50':'#343b40';ctx.fillRect(0,0,512,88);
      ctx.strokeStyle=yellow?'#85672c':'#d1c9a5';ctx.lineWidth=3;ctx.strokeRect(4,4,504,80);
      ctx.fillStyle=yellow?'#372d23':'#f6eed5';ctx.font='700 50px system-ui,sans-serif';
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(caption.toUpperCase(),256,46,478);
      const texture=new T.CanvasTexture(canvas);
      texture.colorSpace=T.SRGBColorSpace;
      if(facadeBoard)texture.anisotropy=4;
      const signs=boards.map(board=>new T.PlaneGeometry(board.width,board.height)
        .rotateY(board.angle).translate(board.x,board.y,board.z));
      const mesh=new T.Mesh(mergeGeometries(signs)!,new T.MeshBasicMaterial({map:texture,polygonOffset:true,polygonOffsetFactor:-2}));
      root.add(mesh);
      signs.forEach(piece=>piece.dispose());
    }
  }
}

type PlatformProfile = {
  offset:number;
  length:number;
  width:number;
  center?:number;
  roof?:number;
  roofCenter?:number;
  shelters?:[number,number][];
  tint?:string;
  style?:'gable'|'barrel'|'parapet';
  painted?:boolean;
  customWalks?:boolean;
  curve?:(z:number)=>number;
};

export function setRailStationNight(night:boolean) {
  glazingMaterial.emissive.setHex(night?0x886442:0);
  lensMaterials.platform.emissiveIntensity=night?1.7:.1;
  lensMaterials.gold.emissiveIntensity=night?2.05:.08;
  lensMaterials.green.emissiveIntensity=night?1.38:.06;
}


const p=stationPalette;

function glazedHall(builder:StationBuilder, x:number,z:number,depth:number,length:number,height:number,
  front:-1|1,wall:string,trim:string,glass=p.darkGlass) {
  const y=builder.ground(x,z);
  const face=x+front*depth*.502;
  builder.box(x,z,depth,length,height,y,wall);
  builder.box(x,z,depth+.12,length+.16,.105,y,trim);
  builder.glass(face,z,.042,length*.84,height*.48,y+height*.23,glass);
  const bays=Math.ceil(length/2);
  for(let i=0;i<bays;i++){
    const at=z+length*((i+.5)/bays-.5);
    builder.lamp(face+front*.055,at,y+height*.78,.065,.32,'gold');
    builder.lightCourt(face+front*.76,at,y+.67,3,3.05);
  }
  const windows=Math.ceil(length/.53);
  for(let i=1;i<windows;i++) {
    builder.box(face+front*.026,z+length*.84*(i/windows-.5),.048,.034,height*.5,y+height*.22,trim);
  }
  builder.box(face+front*.032,z,.042,length*.86,.041,y+height*.47,trim);
  for(const side of [-1,1]){
    builder.box(x,z+side*(length/2+.014),depth*.64,.039,height*.43,y+height*.29,glass);
  }
  return {y,face};
}

function westernCurve(z:number) {
  return z<0 ? .0103*z*z : -.004*z;
}

function builtSecunderabad(b:StationBuilder) {
  // Six passenger islands and side platforms carry ten numbered faces.
  // Position slabs by their mapped edges, clear of the surveyed train paths.
  // Split the sheds at concourse piers and bridge landings. A continuous
  // slab underneath keeps the platform edges aligned with the track.
  for(const [offset,length,width,center,start,end,tint] of [
    [-.88,47,1.12,-8,-26,5.52,'#8ba8b3'],
    [1.22,49,.90,-9,-26,5.52,'#abb9b9'],
    [3.78,55,1.09,-8,-27.2,5.52,'#abb9b9'],
    [5.88,48,.61,-12,-25.2,6.87,'#8ba8b3'],
    [7.70,47,.82,-12,-26,5.52,'#abb9b9'],
    [9.82,52,1.32,-9,-26,5.52,'#abb9b9'],
  ] as const){
    b.platform({offset,length,width,center,tint,painted:true,shelters:[
      [start,-23.82],[offset===-.88?-16.45:-19.36,-8.78],[1.14,end],
    ]});
  }
  const {min,max,along,height}=kazipetBridge;
  b.footbridge(min,max,along,1.35,height,'#d1d3c9',false,'internal');
  const deck=Math.max(b.ground(min,along),b.ground(max,along))+height;
  b.footbridge(-.88,9.82,13.23,.79,1.10,'#829499',false,'in');
  b.footbridge(-.88,9.82,-20.12,.82,1.12,'#829499');
  for(const x of [-.88,1.22,3.78,7.70]){
    const y=b.ground(x,along);
    // Finish each lift shaft under the bridge roof, including on uneven grade.
    b.box(x,along,.61,.61,deck+.76-(y+.08),y+.08,'#adb6b1');
    b.glass(x+.312,along,.032,.47,.54,y+1.27,'#5f7b83');
    b.glass(x,along-.318,.48,.032,.47,y+1.29,'#53717b');
    for(let i=0;i<10;i++){
      b.box(x,along-.63-i*.207,.47,.215,.098,y+1.27-i*.099,'#b1b5aa');
    }
    b.beam([x+.26,y+1.65,along-.53],[x+.26,y+.60,along-2.67],.053,'#7d8a89');
    b.lamp(x,along,y+1.86,.31,.12);
  }
  buildSecunderabadRedevelopment(b);
  // The electrification layer supplies the separate overhead lines in the southern yard.
}

function builtKacheguda(b:StationBuilder) {
  const x=-2.57,z=16.4, y=b.ground(x,z);
  const cream='#ded8c7', trim='#e8e0cc', russet='#9b8c7f', detail='#b8ab93';
  b.box(x,z,2.04,8.18,.82,y,cream);
  b.box(x,z,2.12,8.28,.095,y+.75,trim);
  b.box(x+.05,z,1.96,8.12,.081,y+.919,russet);
  for(const side of [-1,1]){
    const bend=z+side*2.65;
    b.box(x+.15,bend,1.83,1.9,.17,y+.8,cream);
    for(let i=0;i<3;i++){
      const step=bend+(i-1)*.54;
      b.arch(x-1.022,step,y+.13,.42,.58,trim);
      b.arch(x-1.028,step,y+.146,.31,.489,'#4a5552');
      b.box(x-1.041,step,.027,.028,.38,y+.153,detail);
      b.box(x-1.11,step-.24,.09,.08,.71,y+.06,cream);
      b.box(x-1.101,step,.036,.035,.375,y+.171,'#9d9887');
      b.box(x-1.10,step,.055,.295,.020,y+.44,'#c2b8a0');
      if(i===1)b.lamp(x-1.151,step,y+.724,.055,.15,'gold');
    }
    const t=z+side*3.65;
    b.box(x-.32,t,1.74,1.02,1.12,y,cream);
    b.arch(x-1.197,t,y+.22,.37,.56,trim);
    b.arch(x-1.203,t,y+.235,.25,.455,'#615c50');
    b.box(x-.32,t,1.34,.93,.12,y+1.11,trim);
    b.dome(x-.34,t,y+1.216,.48,.46,'#cdc2a8');
    for(const v of [-.27,0,.27]){
      b.arch(x-1.203,t+v,y+.77,.118,.26,'#f0e4cd');
      b.arch(x-1.213,t+v,y+.79,.083,.199,'#8b8371');
    }
    b.beam([x-.34,y+1.648,t],[x-.34,y+1.84,t],.031,'#9a8664');
    for(const tiny of [-1,1]){
      b.box(x-.94,t+tiny*.41,.13,.13,.24,y+1.12,trim);
      b.dome(x-.94,t+tiny*.41,y+1.34,.12,.13,cream);
    }
  }
  b.box(x-.2,z,2.15,2.16,1.11,y,cream);
  b.box(x-.18,z,1.38,1.36,.53,y+1.07,cream);
  b.box(x-.21,z,1.59,1.57,.105,y+1.58,trim);
  b.dome(x-.2,z,y+1.678,.67,.74,'#d2c8af');
  b.beam([x-.2,y+2.369,z],[x-.2,y+2.64,z],.045,'#a99467');
  b.arch(x-1.28,z,y+.035,1.32,.90,trim);
  b.arch(x-1.288,z,y+.05,1.06,.765,'#514d46');
  for(const side of [-1,1]){
    b.box(x-1.32,z+side*.7,.12,.14,.93,y,detail);
    b.box(x-.9,z+side*.88,.17,.17,.43,y+1.1,trim);
    b.dome(x-.9,z+side*.88,y+1.5,.105,.16,'#d3c4a8');
  }
  for(let step=-3.2;step<=3.2;step+=.26){
    if(Math.abs(step)<1.13||Math.abs(step)>3.14)continue;
    b.box(x-.82,z+step,.17,.16,.10,y+.999,trim);
  }
  b.beam([x-.92,y+1.34,z],[x-.83,y+1.34,z],.35,detail,.35);
  const clock='#eee5ce';
  b.arch(x-.935,z,y+1.208,.247,.27,clock);
  b.beam([x-.941,y+1.329,z],[x-.942,y+1.414,z-.018],.018,'#685a49');
  b.beam([x-.942,y+1.329,z],[x-.942,y+1.31,z+.061],.016,'#685a49');
  b.board(x-1.294,z,y+.979,1.04,.15,-Math.PI/2);
  // The frontage tapers sharply beside the northern turret where the two lanes merge.
  const kerb:MapPoint[]=[[-3.86,12.14],[-3.91,13.09],[-4.07,14.20],[-4.36,16.30],[-4.70,17.95],[-5.13,18.96],[-5.24,20.56]];
  const pavement=(u:number,v:number):Point3=>[u,b.ground(u,v)+.071,v];
  for(let i=1;i<kerb.length;i++){
    const [a,p]=kerb[i-1],[c,q]=kerb[i];
    b.polygon([pavement(a,p),pavement(c,q),pavement(x,q),pavement(x,p)],'#bcb5a7');
    b.beam(pavement(a,p),pavement(c,q),.041,trim);
  }
  for(let step=0;step<4;step++)b.box(x-1.35-step*.065,z,.12,1.71,.042,y+.085-step*.014,'#c3b79f');
  for(const side of [-1,1]){
    b.lightCourt(x-1.82,z+side*2.73,y+.23,4.4,8.1);
    b.lamp(x-1.29,z+side*.72,y+.82,.14,.076,'gold');
    for(let v=.92;v<3.18;v+=.22)b.box(x-1.042,z+side*v,.038,.065,.096,y+.848,trim);
  }
  for(const v of [-1.03,-.53,0,.53,1.03]){
    const column=x-1.42;
    b.box(column,z+v,.174,.132,.076,y+.053,detail);
    b.box(column,z+v,.106,.088,.634,y+.126,cream);
    b.box(column,z+v,.146,.123,.064,y+.750,trim);
    for(let row=0;row<2;row++)for(let i=-1;i<=1;i++){
      b.box(x-1.314,z+v+.047*i,.027,.021,.034,y+.853+row*.044,'#9e9787');
    }
  }
  b.box(x-1.40,z,.31,2.31,.055,y+.815,trim);
  for(const v of [-.79,-.26,.26,.79])b.lamp(x-1.40,z+v,y+.783,.09,.23,'gold');
  b.lightCourt(x-1.71,z,y+.65,3.1,4.3);
  for(const side of [-1,1]){
    for(const v of [1.77,2.18,2.59,3.02]){
      b.box(x-1.093,z+side*v,.05,.079,.083,y+.877,trim);
      b.box(x-1.133,z+side*v,.048,.041,.036,y+.905,'#aaa18f');
    }
  }
  buildKachegudaForecourt(b);
  buildKachegudaMuseum(b);
  b.platform({offset:-1.18,length:47,width:1.61,center:4,roof:17.6,roofCenter:2.9,tint:'#8ea5b7',painted:true});
  b.platform({offset:1.22,length:43,width:1.04,center:2,roof:17,roofCenter:0,tint:'#8ba4b1'});
  b.platform({offset:3.12,length:40,width:.88,center:2,roof:17,roofCenter:5,tint:'#8ba4b1'});
  b.platform({offset:6.54,length:44,width:1.18,center:1,roof:14,roofCenter:2,tint:'#8a9ca4'});
  b.footbridge(-1.56,6.79,-12.7,.85,1.07,'#8a9da5');
  b.nameboard(-1.33,11.78,b.ground(-1.33,11.78)+.26,1.51,Math.PI/2);
}

function buildKachegudaForecourt(b:StationBuilder) {
  // The planted refuge sits between the two branches of Station Road.
  const island:MapPoint[]=[[-5.43,14.56],[-5.79,15.08],[-6.50,16.96],[-6.59,17.58],
    [-6.40,17.72],[-6.14,17.28],[-5.76,16.28],[-5.52,15.13],[-5.43,14.56]];
  const lip=(x:number,z:number):Point3=>[x,b.ground(x,z)+.132,z];
  b.polygon(island.slice(0,-1).map(([x,z])=>lip(x,z)),'#6a7d5a');
  for(let i=1;i<island.length;i++)b.beam(lip(...island[i-1]),lip(...island[i]),.059,'#c1b8a6',.047);
  for(const [x,z,r] of [[-5.65,15.41,.115],[-5.90,16.17,.143],[-6.17,16.82,.164],[-6.35,17.23,.122]])
    b.dome(x,z,b.ground(x,z)+.13,r,.165,'#698150');

  for(const [x,z] of [[-5.79,15.85],[-6.24,17.04],[-9.4,10.05],[-6.40,29.73]]){
    const base=b.ground(x,z)+.14;
    b.box(x,z,.037,.037,.61,base,'#666e6b');
    b.lamp(x,z,base+.61,.19,.08);
  }
  // Both rows are set back in the paved pockets, away from the through lanes.
  for(const [x,z] of [[-9.58,10.60],[-9.91,10.60],[-10.24,10.60],
    [-6.57,29.34],[-6.94,29.34],[-7.31,29.34]]){
    b.paving(x-.151,z-.262,x+.151,z+.262,'#a2a39a',.089);
    for(const side of [-1,1])b.paving(x+side*.15-.011,z-.26,x+side*.15+.011,z+.238,'#d8d2bf',.097);
    if(x===-9.91||x===-6.94)continue;
    const y=b.ground(x,z)+.096;
    b.box(x,z,.148,.385,.075,y,x>-8?'#b8c3c9':'#dbd9cb');
    b.box(x,z-.022,.132,.209,.059,y+.074,'#5e747c');
    for(const side of [-1,1])for(const end of [-1,1])
      b.dome(x+side*.071,z+end*.119,y-.023,.045,.070,'#454949');
  }
  for(const [a,c] of [[[-10.69,10.02],[-9.29,10.02]],[[-7.58,29.72],[-6.35,29.72]]] as const){
    b.beam([a[0],b.ground(a[0],a[1])+.107,a[1]],[c[0],b.ground(c[0],c[1])+.107,c[1]],.073,'#928d79',.199);
    b.beam([a[0],b.ground(a[0],a[1])+.213,a[1]],[c[0],b.ground(c[0],c[1])+.213,c[1]],.091,'#bab09b',.032);
  }
  for(const [x,z] of [[-7.76,13.20],[-10.64,10.97],[-7.54,29.99]]){
    const ground=b.ground(x,z);
    b.beam([x,ground,z],[x+.029,ground+.48,z],.033,'#6d624e');
    for(let k=0;k<5;k++){
      const a=k*2.399;
      b.dome(x+Math.cos(a)*.15,z+Math.sin(a)*.15,ground+.34+(k%3)*.055,.177,.240,'#64784f');
    }
  }
}

function buildKachegudaMuseum(b:StationBuilder) {
  const [x,z]=kachegudaMuseumPoint,y=b.ground(x,z),ivory='#e5dfcf',trim='#b7aa95',green='#6d7971';
  b.box(x+.18,z,1.06,2.77,.71,y-.06,'#c9bfac');
  for(const side of [-1,1]){
    b.box(x-.65,z+side*.87,.38,1.04,.72,y-.06,ivory);
    b.arch(x-.854,z+side*.80,y+.09,.35,.43,trim);
    b.arch(x-.859,z+side*.80,y+.107,.259,.356,'#777c6f');
  }
  b.box(x-.095,z,1.51,2.86,.11,y+.64,'#b9b2a2');
  b.box(x-.095,z,1.46,2.79,.063,y+.741,'#dfd8c8');
  b.arch(x-.361,z,y+.055,.57,.515,'#6d675b');
  b.box(x-.57,z,.47,.68,.057,y+.043,'#b8aa94');
  b.board(x-.884,z+.38,y+.605,1.16,.166,-Math.PI/2,false,'RAIL MUSEUM');
  b.paving(x-.986,z-1.20,x-.84,z+1.20,'#bcb19c',.064);
  for(const offset of [-1.17,1.17]){
    b.glass(x-.857,z+offset,.032,.153,.218,y+.156,'#7c8580');
    b.lamp(x-.881,z+offset,y+.408,.041,.061);
  }
  b.lamp(x-.506,z,y+.61,.12,.17);
  b.lightCourt(x-.90,z-.01,y+.45,2.8,6);
  const sx=x-.93,sz=z-.64;
  b.box(sx,sz,.065,.066,.66,y+.043,green);
  b.box(sx,sz+.127,.04,.27,.065,y+.572,'#a65648');
  b.box(sx-.023,sz+.156,.018,.053,.061,y+.575,'#eee3cc');
  b.box(sx,sz,.14,.155,.087,y+.022,'#a99c83');
  const coachX=x-.51,coachY=y+.15;
  b.box(x-.68,z,.63,.77,.03,y+.017,'#b6ad98');
  b.box(x-.64,z,.52,.063,.053,y+.65,'#a89b86');
  b.box(coachX,z,.29,.21,.84,y+.097,'#727d76');
  b.box(coachX,z,.23,.76,.14,coachY+.16,'#607f9b');
  b.box(coachX,z,.245,.79,.036,coachY+.293,'#c1bbb0');
  for(let i=-2;i<=2;i++)b.glass(coachX-.117,z+i*.121,.016,.074,.043,coachY+.234,'#728f96');
}

const nampallyPad:MapPoint=[4.08,12.34];

function nampallyWorks(b:StationBuilder){
  const fence='#8b9898',steel='#7b7771',earth='#ac8d67';
  b.paving(1.55,6.0,6.32,16.1,earth,.055);
  b.paving(2.76,16.16,6.32,22.62,'#bcb4a4',.062);
  b.paving(2.94,20.3,6.26,21.29,'#b0a99c',.074);
  for(let z=6.2;z<16.0;z+=.36){
    const x=6.33,y=b.ground(x,z);
    b.box(x,z,.042,.362,.417,y+.018,fence);
    for(const offset of [-.09,0,.09])b.box(x+.027,z+offset,.011,.012,.401,y+.032,'#a2abab');
    b.box(x,z,.074,.03,.447,y,steel);
  }
  for(let x=1.63;x<6.31;x+=.24){
    const z=16.02,y=b.ground(x,z);
    b.box(x,z,.242,.04,.413,y+.028,fence);
    b.box(x,z+.026,.012,.016,.391,y+.042,'#a5afad');
  }
  b.board(6.365,12.4,b.ground(6.33,12.4)+.32,1.46,.148,Math.PI/2,false,'Railway works');
  for(const [x,z] of [[3.8,8.45],[5.17,11.1],[3.25,13.58]]){
    const y=b.ground(x,z)+.07;
    b.dome(x,z,y,.63,.24,'#ac8e63');
    b.dome(x+.39,z+.28,y,.46,.18,'#b39b76');
  }
  for(const [x,z] of [[2.72,7.96],[3.54,7.96],[4.37,7.96],[2.72,9.04],[3.54,9.04],[4.37,9.04]]){
    const y=b.ground(x,z);
    b.box(x,z,.41,.45,.075,y+.052,'#b8aea0');
    for(const dx of [-.079,.079])for(const dz of [-.08,.08]){
      b.box(x+dx,z+dz,.021,.021,.37,y+.116,'#925f43');
    }
    for(const h of [.28,.462]){
      b.box(x,z,.197,.027,.018,y+h,'#925f43');
      b.box(x,z,.027,.197,.018,y+h,'#925f43');
    }
  }
  const [cx,cz]=nampallyPad,y=b.ground(cx,cz)+.075;
  for(const side of [-1,1])b.box(cx,cz+side*.148,.622,.116,.135,y,'#514f49');
  b.box(cx,cz,.42,.31,.072,y+.115,'#69685e');
  b.lightCourt(cx,cz,y+.74,3.83,5.25);
  for(const z of [7.06,14.4,16.72]){
    const x=z<16?5.87:6.21,y=b.ground(x,z);
    b.box(x,z,.039,.039,.84,y,'#757d7a');
    b.box(x,z,.163,.083,.042,y+.81,'#858b80');
    b.lamp(x,z,y+.818,.15,.06,'gold');
    b.lightCourt(x,z,y+.65,3.1,6.8);
  }
}

function nampallyForecourt(b:StationBuilder){
  const roof='#7394a3',paving='#c7ba9f',x=3.48;
  const z=18.19,y=b.ground(x,z);
  b.paving(2.45,16.66,4.29,19.86,paving,.086);
  b.roof(x,z,1.42,2.87,y+.67,.10,roof,10);
  for(const a of [-.61,.61])for(const d of [-1.26,-.49,.49,1.26]){
    const base=b.ground(x+a,z+d);
    b.box(x+a,z+d,.054,.060,y+.675-base,base,'#a2a6a0');
    b.box(x+a,z+d,.104,.109,.047,base+.026,'#a1937f');
    if(a>0)b.lamp(x+a,z+d,y+.64,.091,.05);
  }
  b.board(x+.72,z,y+.605,1.47,.133,Math.PI/2,false,'Hyderabad Deccan');
  b.lightCourt(x+.62,z,y+.45,3.2,7.1);
  const curb=b.ground(5.33,20.94);
  b.box(5.39,20.97,.90,.045,.021,curb+.084,'#e1d9bf');
  for(const n of [-1,0,1]){
    const x=5.39+n*.27,z=21.12,y=b.ground(x,z)+.075;
    b.box(x,z,.17,.271,.053,y,'#50544f');
    b.box(x,z,.164,.242,.066,y+.050,'#567b65');
    b.box(x,z+.022,.163,.141,.080,y+.10,'#e3b75d');
    b.glass(x,z-.061,.133,.022,.062,y+.105,'#637778');
    b.box(x,z+.023,.174,.158,.025,y+.167,'#c39b51');
  }
  for(const p of [16.93,18.6,19.1,20.05]){
    const x=5.99,y=b.ground(x,p);
    b.box(x,p,.064,.064,.24,y,'#a08e72');
    b.box(x,p,.071,.071,.034,y+.205,'#d3bd89');
  }
}

function builtNampally(b:StationBuilder) {
  const x=1.39,z=19.9,y=b.ground(x,z);
  const cream='#ddd3b9',band='#995c51';
  b.box(x,z,2.68,4.31,.717,y-.085,cream);
  b.box(x,z,2.76,4.35,.069,y+.605,'#c7b48e');
  b.box(x,z,2.79,4.41,.10,y+.671,band);
  b.box(x,z,2.83,4.44,.034,y+.769,'#d9c69d');
  for(let step=-1.8;step<=1.8;step+=.40){
    b.arch(x+1.359,z+step,y+.17,.22,.31,'#baaa90');
    b.arch(x+1.368,z+step,y+.192,.145,.238,'#6e6d62');
    b.box(x+1.385,z+step,.019,.192,.034,y+.146,'#c4ba9e');
    b.box(x+1.392,z+step,.017,.135,.13,y+.260,'#949281');
    b.box(x+1.31,z+step,.154,.11,.134,y+.792,'#cab68c');
  }
  const tx=x+.08,tz=z-2.05,top=y+1.51;
  b.box(tx,tz,2.60,1.19,1.44,y-.05,cream);
  b.box(tx,tz,2.78,1.25,.101,top-.143,'#969279');
  b.box(tx+.08,tz+.045,2.41,1.01,.163,top-.035,'#dbcfb3');
  b.box(tx+1.314,tz, .035,.86,.20,y+1.027,band);
  for(const a of [-.36,.35])b.arch(tx+1.33,tz+a,y+.16,.27,.47,'#a28b6e');
  for(const [side,height] of [[.44,.67],[-.33,.35]]){
    const qx=tx+1.01,qz=tz+side;
    b.box(qx,qz,.21,.22,height,top+.115,cream);
    for(const t of [.12,.28,.48]){
      if(t>height)continue;
      b.box(qx,qz,.256,.264,.026,top+.121+t,'#b39d77');
      b.box(qx+.106,qz,.032,.116,.069,top+.15+t,'#c4b69c');
    }
    b.dome(qx,qz,top+.138+height,.136,.16,'#d4c6a9');
    b.beam([qx,top+.29+height,qz],[qx,top+.41+height,qz],.018,'#8c7f68');
  }
  for(const [i,h] of [.79,.64,.56,.36,.24].entries()){
    b.box(tx+.04,tz-.65-i*.125,2.26-i*.21,.129,h,y+.015,i%2?'#b59e85':'#9e8972');
  }
  nampallyWorks(b);
  nampallyForecourt(b);
  b.platform({offset:.68,length:22,width:.72,center:-10.1,roof:13,roofCenter:-5.5,tint:'#7fa5b5'});
  b.platform({offset:-.96,length:31,width:.50,center:-4.0,roof:19,roofCenter:1,tint:'#8fa9b5',painted:true});
  b.platform({offset:-2.65,length:40,width:.91,center:1,roof:25,roofCenter:5,tint:'#91a6ad',painted:true});
  b.platform({offset:-6.60,length:36,width:1.06,center:0,roof:19,roofCenter:6,tint:'#879eaa'});
  b.footbridge(-6.62,.68,-9.8,.81,1.24,'#90a6ad');
  b.nameboard(1.72,-1.6,b.ground(1.72,-1.6)+.22,1.62,Math.PI/2);
  for(const [i,lane] of [-6.6,-2.65,-.94,.68].entries()){
    const z=i===3?-12.7:-5.1,y=b.ground(lane,z)+.82;
    b.board(lane,z,y,.30,.095,Math.PI,false,'PF '+(i+1));
  }
}

function charlapalliSouth(b:StationBuilder){
  const x=-17.0,z=8.5,y=b.ground(x,z);
  const cream='#c7b392',fascia='#bac5c2',roof='#c8d0cc',glass='#597e8c';
  for(const side of [-1,1]){
    const wing=z+side*5.32;
    for(let i=0;i<12;i++){
      const along=(i-5.5)*.54;
      const shell=3.04*Math.sqrt(1-(along/3.45)**2);
      b.box(x+.12,wing+along,shell,.549,1.55,y,cream);
      const front=x+.12-shell/2;
      b.glass(front-.018,wing+along,.056,.53,.29,y+.38,glass);
      b.glass(front-.018,wing+along,.056,.53,.28,y+.94,glass);
      b.box(front-.027,wing+along+.258,.071,.03,1.28,y+.13,'#adb7b0');
    }
    b.ovalRoof(x+.12,wing,3.92,7.27,y+1.62,.185,roof);
    b.box(x-2.22,wing,.24,3.17,.12,y+.040,'#afb49d');
    b.box(x-2.22,wing,.215,3.09,.023,y+.15,'#718563');
  }
  const hall=glazedHall(b,x,z,3.90,4.13,2.01,-1,'#9aa6a1','#d3d7cd',glass);
  b.glass(hall.face-.06,z,.081,4.04,1.75,y+.16,glass);
  for(let i=-6;i<=6;i++)b.box(hall.face-.102,z+i*.32,.074,.042,1.79,y+.11,'#adb7b5');
  for(const door of [-.71,.71]){
    b.box(hall.face-.115,z+door,.064,.67,.71,y+.063,'#3d5761');
    b.box(hall.face-.151,z+door,.038,.021,.66,y+.088,'#beccc4');
  }
  b.roof(x-.25,z,4.53,4.91,y+2.05,.36,roof,8,true);
  b.box(x-2.48,z,.41,4.55,.128,y+1.79,fascia);
  b.box(x-2.69,z,.073,3.19,.234,y+1.551,'#536d74');
  b.board(x-2.736,z,y+1.674,3.10,.197,-Math.PI/2,false,'Charlapalli');
  for(const side of [-1,1]){
    b.box(x-2.48,z+side*1.97,.083,.076,1.83,y,'#a3afaf');
    b.lamp(x-2.56,z+side*1.49,y+1.76,.23,.079);
    b.lightCourt(x-2.55,z+side*1.49,y+1.74,4.3,7.1);
  }
  b.paving(-22.15,-12.0,-19.56,31.8,'#828984',.061);
  b.paving(-19.54,-10.0,-18.55,31.8,'#bab5a6',.069);
  b.paving(-18.49,-1.60,-16.60,18.06,'#b8b7a8',.070);
  b.paving(-19.42,16.9,-15.14,32.6,'#a9a99b',.063);
  b.paving(-19.30,-12.3,-16.72,-3.1,'#a9a99b',.063);
  for(const [i,zz] of [18.33,20.64,22.95,25.27,27.58,29.89].entries()){
    const yy=b.ground(-17.23,zz);
    b.box(-17.23,zz,1.47,.22,.057,yy+.066,'#b9b5a6');
    b.box(-17.23,zz,1.41,.158,.022,yy+.117,'#718764');
    for(const side of [-1,1]){
      const px=-17.23+side*1.28;
      b.box(px,zz,.54,.022,.010,b.ground(px,zz)+.072,'#dedbca');
    }
    if(i>2)continue;
    for(const [j,px] of [-18.50,-15.96].entries()){
      if((i+j)%3===2)continue;
      const v=zz+.44,ground=b.ground(px,v)+.071,body=i%2?'#a48666':'#9faeae';
      b.box(px,v,.427,.176,.091,ground+.026,body);
      b.glass(px-.023,v,.221,.159,.069,ground+.104,'#587078');
      b.box(px-.023,v,.142,.143,.026,ground+.159,body);
      for(const axle of [-.13,.13])b.box(px+axle,v,.064,.185,.052,ground,'#434b49');
    }
  }
  for(const zz of [-10.9,-6.8,19.1,24.7,27.4,30.8]){
    const p=b.ground(-18.18,zz);
    b.box(-18.18,zz,1.25,.45,.12,p+.045,'#9c9c8d');
    b.box(-18.18,zz,1.13,.34,.022,p+.163,'#65805e');
  }
  for(const dz of [-.60,-.4,-.2,0,.2,.4,.6]){
    const p=b.ground(-20.63,z+dz);
    b.box(-20.63,z+dz,1.40,.088,.013,p+.077,'#e0ddd1');
  }
  for(const [from,to] of [[-12.9,-4.3],[18.8,30.8]]){
    for(let zz=from;zz<=to;zz+=.39){
      const yy=b.ground(-21.53,zz);
      b.box(-21.53,zz,.64,.028,.012,yy+.079,'#dbd8c8');
    }
  }
  for(const zz of [-11.9,-5.4,2.3,13.3,21.5,29.9]){
    const p=b.ground(-19.51,zz);
    b.box(-19.51,zz,.047,.047,.84,p,'#697a7d');
    b.box(-19.51,zz,.198,.087,.047,p+.82,'#8f9da0');
    b.lamp(-19.56,zz,p+.82,.11,.071);
    b.lightCourt(-19.51,zz,p+.73,3.9,5.6);
  }
}

function charlapalliNorth(b:StationBuilder){
  const y=b.ground(2.26,7.36);
  b.paving(1.88,-19.1,3.41,12.8,'#b8ab97',.05);
  b.box(2.48,5.44,1.23,2.37,.67,y,'#d1c5ac');
  b.roof(2.42,5.44,1.37,2.56,y+.68,.115,'#a9bbb7',5);
  b.glass(3.106,5.48,.042,1.70,.395,y+.132,'#5d7c85');
  for(const zz of [4.72,5.14,5.52,5.91,6.13])b.box(3.14,zz,.056,.030,.44,y+.086,'#b1b5ae');
  b.board(3.21,5.44,y+.59,1.56,.117,Math.PI/2,false,'Charlapalli');
  b.box(3.34,5.43,.36,2.55,.084,y+.566,'#a5aead');
  b.nameboard(1.65,-12.3,b.ground(1.65,-12.3)+.22,1.37,0);
}

function charlapalliAccess(b:StationBuilder,x:number,z:number,clearance:number,which:number){
  const ground=b.ground(x,z)+.26;
  const upper=b.ground(x,z)+clearance+.10;
  const sign=which===0?1:-1;
  const width=.39,run=1.95,steps=15;
  for(let n=0;n<steps;n++){
    const progress=n/steps;
    const level=ground+(upper-ground)*progress;
    b.box(x,z+sign*(run*(1-progress)+.47),width,run/steps+.026,.043,level,'#b8b2a5');
  }
  for(const side of [-1,1]){
    b.beam([x+side*.212,ground+.13,z+sign*2.34],[x+side*.212,upper+.13,z+sign*.48],.022,'#687b81');
  }
  b.box(x,z+sign*.44,.47,.35,.082,upper-.02,'#a6afaf');
  if(which%2===0){
    b.glass(x,z-sign*.59,.43,.55,clearance+.82,ground,'#5b7f89');
    b.box(x,z-sign*.59,.49,.58,.065,upper+.98,'#b7c6c0');
    for(const sx of [-1,1])for(const sz of [-1,1]){
      const u=x+sx*.209,v=z-sign*.59+sz*.258;
      b.box(u,v,.047,.047,upper+.97-ground,ground,'#a7b3b4');
    }
  }
}

function builtCharlapalli(b:StationBuilder) {
  charlapalliSouth(b);
  charlapalliNorth(b);
  const platforms=[
    {offset:1.44,length:68,width:1.22,center:-.5,roof:11.2,roofCenter:-12.0,tint:'#a3b2ac'},
    {offset:-.72,length:65,width:.87,center:-1.5,roof:17,roofCenter:-12,tint:'#bfc6bc'},
    {offset:-4.53,length:64,width:1.42,center:0,roof:52,roofCenter:.10,style:'barrel',tint:'#c4c9be'},
    {offset:-7.32,length:65,width:1.41,center:-3,roof:32,roofCenter:-6.2,style:'barrel',tint:'#a8b9b9'},
    {offset:-9.57,length:66,width:1.13,center:-4,roof:28.5,roofCenter:-8.6,style:'barrel',tint:'#b8c3bf'},
  ] as const;
  for(const platform of platforms)b.platform(platform);
  // The long silver rolling-stock shelter is behind the passenger platform edge.
  const shedX=-13.31,shedZ=-10.19,shedY=b.ground(shedX,shedZ)+.96;
  b.roof(shedX,shedZ,3.51,52.7,shedY,.23,'#bfc5bf',33,true);
  for(let z=-35.8;z<16.1;z+=2.62)for(const side of [-1,1]){
    const railX=shedX+side*1.62,y=b.ground(railX,z);
    b.box(railX,z,.059,.069,Math.max(.52,shedY-y),y,'#889a9b');
  }
  b.footbridge(-17.4,2.36,7.68,1.20,1.54,'#c8cfcb');
  b.footbridge(-16.79,2.32,-15.62,.60,1.42,'#bcc8c5');
  for(const [i,x] of [1.40,-.72,-4.53,-7.32,-9.57].entries()){
    charlapalliAccess(b,x,7.68,1.54,i);
    if(i!==2)charlapalliAccess(b,x,-15.62,1.42,i+1);
  }
  b.board(-9.47,2.1,b.ground(-9.47,2.1)+.82,.65,.147,0,false,'PF 9');
  b.board(1.43,-8.48,b.ground(1.43,-8.48)+.82,.65,.147,0,false,'PF 1');
  for(let z=-26;z<=24;z+=7.6)masts(b,-10.19,1.0,z);
}

function builtBegumpet(b:StationBuilder) {
  const x=2.07,z=15.98, y=b.ground(x,z);
  const copper='#a37360', slats='#ba946f';
  const hall=glazedHall(b,x,z,1.56,5.42,.89,1,'#9a7364','#c6b19b');
  b.box(x+.85,z,1.55,5.89,.118,y+.94,copper);
  b.box(x+1.62,z,.108,5.91,.29,y+.849,'#986e61');
  b.box(x+.9,z,1.85,5.91,.09,y,'#b9b3a6');
  b.board(x+1.677,z,y+.996,3.04,.216,Math.PI/2);
  for(const side of [-1,1]){
    for(let slat=0;slat<5;slat++){
      b.box(x+1.5,z+side*(1.13+slat*.155),.081,.075,1.01,y,slats);
    }
    b.box(x+1.52,z+side*2.72,.19,.17,1.02,y,copper);
    b.lamp(x+1.35,z+side*.79,y+.92,.32,.09);
    b.box(x+1.81,z+side*2.61,.255,.8,.13,y+.015,'#9a8b7a');
    b.box(x+1.81,z+side*2.61,.224,.75,.11,y+.049,'#76866c');
    b.box(hall.face,z+side*2.36,.05,.72,.79,y+.062,'#c3b6a0');
  }
  b.platform({offset:-.86,length:29,width:1.25,center:6,roof:12,roofCenter:8.1,curve:westernCurve,tint:'#92a6b1'});
  b.platform({offset:1.29,length:28,width:1.26,center:6.5,roof:11,roofCenter:6,curve:westernCurve,tint:'#90a6b1'});
  b.footbridge(-.83,2.25,13.6,1.2,1.03,'#abbabf');
  b.nameboard(1.32,5.9,b.ground(1.32,5.9)+.26,1.39,Math.PI/2);
}

function builtHitec(b:StationBuilder) {
  const x=-2.4,z=-.4;
  const hall=glazedHall(b,x,z,1.52,4.15,.94,-1,'#9f9f95','#8d9897','#52738a');
  const y=hall.y;
  b.box(x-1.37,z,1.72,5.0,.098,y+.944,'#929d9e');
  b.box(x-2.22,z,.085,5.03,.19,y+.853,'#778589');
  b.board(x-2.27,z,y+.946,3.65,.21,-Math.PI/2);
  b.box(x-1.39,z,1.82,5.1,.074,y,'#bcb4a6');
  for(const step of [-2.21,-.83,.83,2.21]){
    b.box(x-2.08,z+step,.105,.102,.92,y,'#798c92');
    b.beam([x-2.08,y+.82,z+step],[x-.74,y+.82,z+step],.052,'#737f7e');
    b.beam([x-2.08,y+.82,z+step],[x-.74,y+.94,z+step],.035,'#737f7e');
    b.lamp(x-1.43,z+step,y+.83);
  }
  b.box(hall.face-.027,z,.073,.48,.574,y+.014,'#9d7665');
  b.box(hall.face-.074,z,.036,.335,.456,y+.014,'#425a65');
  const drift=(z:number)=>.012*z;
  b.platform({offset:-1.55,length:29,width:.97,center:0,roof:10,roofCenter:-8.2,curve:drift,tint:'#8ea2a9'});
  b.platform({offset:.99,length:30,width:1.21,center:1,roof:13,roofCenter:2.9,curve:drift,tint:'#a0b0af'});
  b.footbridge(-2.14,1.22,4.65,1.2,1.06,'#a3b0ae');
  b.nameboard(1.05,10.9,b.ground(1.05,10.9)+.26,1.34,Math.PI/2);
}

function builtLingampalli(b:StationBuilder) {
  const x=-2.67,z=11.7;
  const hall=glazedHall(b,x,z,2.3,9.34,.72,-1,'#cfc5ae','#a47460','#668386');
  const y=hall.y;
  b.box(x-.22,z,2.6,9.54,.13,y+.72,'#a98b79');
  b.roof(x-.2,z,2.21,7.2,y+.84,.23,'#a87d70',3);
  b.box(x-1.48,z,1.14,4.52,.14,y+.63,'#9a7366');
  b.board(x-2.075,z,y+.708,2.71,.19,-Math.PI/2);
  for(const side of [-1,1]){
    b.box(x-1.99,z+side*2.04,.115,.12,.64,y,'#b39982');
  }
  b.platform({offset:-1.04,length:41,width:1.26,center:-3,roof:13,roofCenter:-10.6,tint:'#8faaaf',painted:true});
  b.platform({offset:1.425,length:39,width:.63,center:-1,roof:17,roofCenter:-4,tint:'#88a3ae'});
  b.platform({offset:3.37,length:40,width:1.06,center:-2,roof:16,roofCenter:2.3,tint:'#98a9ac'});
  b.platform({offset:4.90,length:38,width:.84,center:-2,roof:12,roofCenter:1.8,tint:'#8fa6ae'});
  b.footbridge(-2.13,4.83,5.3,.94,1.12,'#9aa8aa');
  b.nameboard(-.95,14.5,b.ground(-.95,14.5)+.26,1.63,Math.PI/2);
}

function builtFalaknuma(b:StationBuilder) {
  const x=-3.36,z=7.3, y=b.ground(x,z);
  b.box(x,z,1.13,6.8,.62,y,'#b7a596');
  b.roof(x,z,1.42,7.05,y+.616,.2,'#a18b76',3);
  for(const offset of [-2.4,-1.35,.3,1.51,2.35]){
    b.arch(x-.567,z+offset,y+.075,.45,.43,'#6c7165');
  }
  b.box(x-.69,z,.218,2.4,.065,y+.566,'#bfb49e');
  b.board(x-.815,z,y+.614,1.97,.15,-Math.PI/2);
  b.platform({offset:-1.22,length:40,width:.92,center:0,roof:14,roofCenter:5,tint:'#9ca8a8',painted:true});
  b.platform({offset:.65,length:35,width:.85,center:-1,roof:15,roofCenter:5.4,tint:'#8b9fa8'});
  b.platform({offset:2.49,length:33,width:.77,center:-1.5,roof:14,roofCenter:5.7,tint:'#7c9ba7'});
  b.platform({offset:4.47,length:29,width:.83,center:0,roof:13,roofCenter:.9,tint:'#859ba2'});
  b.footbridge(-1.84,4.57,-2,.82,1.03,'#909e9e');
  b.nameboard(-1.18,11.8,b.ground(-1.18,11.8)+.26,1.39,Math.PI/2);
}

function builtLakdikapul(b:StationBuilder) {
  const curve=(z:number)=>z< -5.4?(-z-5.4)*.143:.075-(z+5.4)*.007;
  b.platform({offset:-1.04,center:-.95,length:26.1,width:.98,roof:6.2,roofCenter:-1.3,curve,painted:true});
  b.platform({offset:1.03,center:-1.10,length:25.1,width:1.06,roof:8.7,roofCenter:-.5,curve,painted:true,tint:'#6f8c9c'});
  const bridge=10.25,left=-1.32,right=1.58,width=.84,lift=1.11;
  b.footbridge(left,right,bridge,width,lift,'#77949d',true);
  const deck=Math.max(b.ground(left,bridge),b.ground(right,bridge))+lift;
  const top=deck+.65,span=right-left+.25,mid=(left+right)*.5;
  for(let segment=0;segment<8;segment++){
    const a=Math.PI*segment/8,c=Math.PI*(segment+1)/8;
    const y=top+.24*(Math.sin(a)+Math.sin(c))*.5,z=bridge+width*.54*(Math.cos(a)+Math.cos(c))*.5;
    b.beam([mid-span*.5,y,z],[mid+span*.5,y,z],.038,segment%2?'#89a0a3':'#829da2',
      Math.hypot(.24*(Math.sin(a)-Math.sin(c)),width*.54*(Math.cos(a)-Math.cos(c)))+.014);
    for(let rib=0;rib<5;rib++){
      const x=mid+span*(rib/4-.5);
      b.beam([x,top+.24*Math.sin(a),bridge+width*.54*Math.cos(a)],
        [x,top+.24*Math.sin(c),bridge+width*.54*Math.cos(c)],.025,'#b4c1bc');
    }
  }
  for(const x of [-.91,.05,1.07])b.lamp(x,bridge,top-.027,.16,.05);
  for(const side of [-1,1]){
    const z=-9.3+side*.45,x=side*1.30+curve(z);
    b.nameboard(x,z,b.ground(x,z)+.26,.62,side*Math.PI/2);
    for(const z of [-8.6,-4.6,.46,4.7]){
      const p=side*1.35+curve(z),base=b.ground(p,z);
      b.box(p,z,.045,.045,.68,base+.245,'#6f7d7f');
      b.lamp(p-side*.075,z,base+.916,.15,.05);
    }
  }
  for(const z of [-7.6,.12])masts(b,curve(z)-1.63,curve(z)+1.66,z);
  for(const z of [-10,-8,-6,-4,-2,0,2,4]){
    const x=curve(z)-1.65,y=b.ground(x,z);
    b.box(x,z,.105,2.02,.46,y-.075,'#a59f91');
    b.box(x+.035,z,.071,2.02,.03,y+.384,'#c5c0ab');
  }
  const x=1.75,z=5.2,y=b.ground(x,z);
  b.box(x,z,.61,1.42,.39,y+.025,'#c1b8a5');
  b.glass(x-.319,z,.035,.59,.19,y+.154,'#6b8183');
  b.roof(x,z,.72,1.55,y+.404,.105,'#73939d',3);
  b.lightCourt(x,z,y+.39,1.95,2.6);
}

function builtJamesStreet(b:StationBuilder) {
  b.platform({offset:1.27,length:25,width:1.20,center:4,roof:7.65,roofCenter:3.9,style:'parapet',painted:true});
  b.platform({offset:-.85,length:25,width:1.25,center:4,roof:5.4,roofCenter:4.2,style:'parapet',painted:true});
  const x=1.59,z=4.04, y=b.ground(x,z)+.25;
  b.box(x,z,.19,5.82,.48,y,'#a47367');
  for(let h=0;h<3;h++)b.box(x-.108,z,.031,5.82,.026,y+.116+h*.122,'#b28c7d');
  b.box(x,z,.21,5.85,.079,y+.44,'#c7bcab');
  b.nameboard(1.07,9.4,b.ground(1.07,9.4)+.26,1.43,Math.PI/2);
  b.nameboard(-.94,-4.9,b.ground(-.94,-4.9)+.26,1.43,-Math.PI/2);
  for(let z=-4;z<=14;z+=6) masts(b,-1.88,2.02,z);
}

function builtBharatNagar(b:StationBuilder) {
  const bend=(z:number)=>z<0?-.005*z*z:-.032*z;
  b.platform({offset:-1.42,length:22.5,width:1.05,center:-1,roof:10.25,roofCenter:-2.9,
    tint:'#7093ac',curve:bend,painted:true});
  b.platform({offset:1.36,length:23,width:1.18,center:0,roof:8.1,roofCenter:2.9,
    tint:'#849fae',curve:bend,painted:true});
  b.footbridge(-1.52,1.45,4.65,.69,.91,'#7091ac');
  b.nameboard(-1.52,-7.2,b.ground(-1.52,-7.2)+.26,1.37,Math.PI/2);
  b.nameboard(1.19,8.72,b.ground(1.19,8.72)+.26,1.37,-Math.PI/2);
}

function builtAlwal(b:StationBuilder) {
  const west=-1.05,east=1.05;
  const bend=(z:number)=>z<0?-z*.154:z*.021;
  b.platform({offset:west,length:22.2,width:.71,center:1.45,roof:3.9,roofCenter:-1.95,
    tint:'#899ba1',painted:true,curve:bend});
  b.platform({offset:east,length:23.6,width:.93,center:.2,roof:6.25,roofCenter:4.25,
    tint:'#728fa0',painted:true,curve:bend});
  b.footbridge(-1.58,1.51,-.20,.33,1.02,'#7b9093');
  const x=1.67,z=4.06,y=b.ground(x,z);
  b.box(x,z,.70,2.20,.53,y-.012,'#d2c3a8');
  b.roof(x,z,.79,2.32,y+.52,.13,'#7c929a',3);
  for(const d of [-.78,-.38,.27,.76]){
    b.glass(x+.36,z+d,.025,.22,.221,y+.137,'#526b70');
    b.box(x+.38,z+d,.07,.25,.031,y+.123,'#b6ac99');
  }
  const wx=-1.33,wz=5.1,wy=b.ground(wx,wz);
  b.box(wx,wz,.50,1.62,.421,wy+.19,'#c8bca6');
  b.roof(wx,wz,.58,1.72,wy+.62,.105,'#829aa4',2);
  for(const v of [-.5,.02,.55]){
    b.glass(wx+.255,wz+v,.025,.29,.17,wy+.318,'#65787b');
  }
  b.lamp(wx+.28,wz,wy+.638,.17,.041);
  b.paving(1.17,1.45,2.81,7.48,'#b4ab96',.050);
  b.nameboard(west,9.35,b.ground(west,9.35)+.27,1.10,Math.PI/2);
  b.nameboard(east,-8,b.ground(east,-8)+.27,1.10,-Math.PI/2);
  for(const n of [-7,-2,4.5,9.5]){
    masts(b,west-.64,east+.7,n);
    const base=b.ground(east+.36,n);
    b.box(east+.36,n,.032,.037,.62,base+.22,'#747f7e');
    b.lamp(east+.36,n,base+.84,.13,.043);
  }
  b.lightCourt(2.19,4.2,y+.63,2.8,5.3);
}

function builtBolarum(b:StationBuilder) {
  const east=.815,west=-1.45;
  b.platform({offset:east,length:53.3,width:.78,center:-3.45,roof:7.5,roofCenter:-8.8,tint:'#668ca8',painted:true});
  b.platform({offset:west,length:43.6,width:1.02,center:1.5,roof:8.8,roofCenter:-2.7,tint:'#779bb1',painted:true,
    curve:z=>z>13?Math.min(.30,(z-13)*.031):0});
  b.roof(east,5,.80,5.36,b.ground(east,5)+.79,.13,'#7097b3',2);
  for(const z of [2.57,5,7.43]){
    b.box(east,z,.065,.065,.55,b.ground(east,z)+.26,'#718189');
    b.lamp(east,z,b.ground(east,z)+.76,.25,.052);
  }
  b.footbridge(-3.51,2.54,-4.42,.49,1.06,'#7b9caf');
  const x=2.26,z=-.37,y=b.ground(x,z);
  b.box(x,z,.92,2.92,.54,y,'#d0c1a4');
  b.roof(x,z,1.08,3.12,y+.53,.148,'#6d91ab',2);
  for(const v of [-1.32,-.66,.66,1.18]){
    b.glass(x+.47,z+v,.019,.25,.25,y+.14,'#526668');
    b.box(x+.50,z+v,.062,.28,.025,y+.134,'#b0aa95');
  }
  b.box(x+.57,z,.27,.67,.052,y+.41,'#a4a19a');
  b.lamp(x+.55,z,y+.40,.16,.07,'gold');
  b.lightCourt(x+.77,z,y+.39,3.3,9);
  b.paving(1.28,-5.1,3.18,3.4,'#b8af9b',.039);
  b.nameboard(east+.22,14.3,b.ground(east,14.3)+.26,1.34,-Math.PI/2);
  b.nameboard(west,-14.45,b.ground(west,-14.45)+.26,1.34,Math.PI/2);
  for(const k of [-15.6,-8.4,3.9,11.8,19.7]){
    masts(b,-3.08,1.72,k);
    const base=b.ground(east+.24,k);
    b.lamp(east+.24,k,base+.79,.13,.07);
  }
}

function builtSanjeevaiah(b:StationBuilder) {
  b.platform({offset:-.91,length:26,width:1.32,center:4.2,roof:5.04,roofCenter:3.57,tint:'#7e9da9',curve:westernCurve,painted:true});
  b.platform({offset:1.26,length:27,width:1.29,center:4.2,roof:6.2,roofCenter:5.6,tint:'#839ca1',curve:westernCurve,painted:true});
  const x=-1.69,z=3.69, y=b.ground(x,z)+.15;
  b.box(x,z,1.29,2.8,.61,y,'#d0c6b1');
  b.roof(x,z,1.48,2.95,y+.60,.18,'#7996a3',1);
  for(const k of [-.85,-.33,.5,.91])b.box(x+.647,z+k,.038,.30,.29,y+.129,'#627e85');
  b.nameboard(-.97,13.64,b.ground(-.97,13.64)+.26,1.83,-Math.PI/2);
  b.nameboard(1.26,12.1,b.ground(1.26,12.1)+.26,1.83,Math.PI/2);
  for(let z=-3;z<=16;z+=6.3) masts(b,-1.9,2.05,z);
}

function builtSanatnagar(b:StationBuilder) {
  // The long platform at SNF runs along the north side of the MMTS stopping track.
  b.platform({offset:-.73,length:43,width:.58,center:1.2,painted:true});
  for(const z of [-17,18])b.nameboard(-.77,z,b.ground(-.77,z)+.26,1.72,Math.PI/2);
}

function masts(b:StationBuilder,left:number,right:number,z:number) {
  const y=Math.max(b.ground(left,z),b.ground(right,z))+1.09;
  for(const x of [left,right]){
    const base=b.ground(x,z);
    b.box(x,z,.065,.075,y-base,base,p.steel);
    b.box(x,z,.15,.16,.17,base,'#9b9b87');
  }
  b.beam([left,y,z],[right,y,z],.045,p.steel);
}

function moulaBoundary(b:StationBuilder,runs:number[][][]) {
  for(const run of runs)for(let i=1;i<run.length;i++){
    const [x,z]=run[i-1],[a,bz]=run[i];
    const count=Math.ceil(Math.hypot(a-x,bz-z)/.58);
    for(let j=0;j<count;j++){
      const u=x+(a-x)*j/count,v=z+(bz-z)*j/count;
      const nextX=x+(a-x)*(j+1)/count,nextZ=z+(bz-z)*(j+1)/count;
      const y=b.ground(u,v),nextY=b.ground(nextX,nextZ);
      b.beam([u,y+.105,v],[nextX,nextY+.105,nextZ],.218,'#b8ae99',.115);
      b.beam([u,y+.225,v],[nextX,nextY+.225,nextZ],.034,'#d5c9af',.136);
      b.box(u,v,.060,.060,.32,y,'#8d8b7b');
      if(i===run.length-1&&j===count-1)b.box(nextX,nextZ,.082,.082,.35,nextY,'#8d8b7b');
    }
  }
}

function builtMoulaAli(b:StationBuilder) {
  moulaBoundary(b,moulaBoundaries.station);
  const drift=(z:number)=>z*.017;
  b.platform({offset:.04,length:39,width:1.09,center:-3,roof:4.2,roofCenter:-10.6,
    tint:'#72919f',curve:drift,painted:true});
  b.platform({offset:-1.70,length:32,width:.48,center:-2,roof:3.8,roofCenter:-11.0,
    tint:'#7394a4',curve:drift,painted:true});
  b.platform({offset:-2.67,length:32,width:.66,center:-2,roof:4.4,roofCenter:-10.9,
    tint:'#7895a0',curve:drift,painted:true});
  b.footbridge(-4.38,1.39,-11.4,.41,1.05,'#7899a9');
  const x=.98,z=-4.2,y=b.ground(x,z);
  b.box(x,z,.86,3.92,.58,y,'#c3b59a');
  b.roof(x,z,.98,4.04,y+.575,.11,'#888c80',2);
  for(const at of [-1.36,-.63,.38,1.33]){
    b.glass(x-.44,z+at,.028,.30,.227,y+.16,'#58686a');
    b.lamp(x-.47,z+at,y+.51,.062,.13,'gold');
  }
  b.lightCourt(x-.41,z,y+.46,1.8,4);
  b.paving(1.82,-4.21,1.20,6.3,'#afa797',.032);
  b.nameboard(.16,9.5,b.ground(.16,9.5)+.27,1.48,Math.PI/2);
  b.nameboard(-2.55,-15.8,b.ground(-2.55,-15.8)+.26,1.42,-Math.PI/2);
}

function builtMoulaAliHb(b:StationBuilder) {
  moulaBoundary(b,moulaBoundaries.halt);
  const drift=(z:number)=>z*.005;
  b.platform({offset:-1.15,length:32.7,width:.87,center:-.4,roof:8.9,roofCenter:1.45,
    tint:'#7598ad',curve:drift,painted:true});
  b.platform({offset:.71,length:32.8,width:.80,center:-.2,roof:7.8,roofCenter:-1.41,
    tint:'#7598ad',curve:drift,painted:true});
  b.footbridge(-1.49,1.39,.65,.415,1.02,'#7295ad');
  for(const offset of [-1.34,.92]){
    const base=b.ground(offset,11.9);
    b.nameboard(offset,11.9,base+.29,1.9,Math.PI/2);
    for(const z of [-11,-5,6,12]){
      const y=b.ground(offset,z);
      b.box(offset,z,.043,.044,.64,y+.17,'#686f6b');
      b.lamp(offset,z,y+.79,.165,.044);
    }
  }
}

type StationPlan = {
  draw:(builder:StationBuilder)=>void;
  trackRange:[left:number,right:number,along:number];
  sign:string;
};

const layouts:Record<string,StationPlan> = {
  ...neredmetRailLayouts,
  'rail-moula-ali': {draw:builtMoulaAli,trackRange:[-4.4,0,22],sign:'Moula Ali'},
  'rail-moula-ali-hb-colony': {draw:builtMoulaAliHb,trackRange:[-.67,.40,17],sign:'Moula Ali HB Colony'},
  'rail-secunderabad-junction': {draw:builtSecunderabad,trackRange:[-15,9,29],sign:'Secunderabad'},
  'rail-kacheguda': {draw:builtKacheguda,trackRange:[-.42,6.4,26],sign:'Kacheguda'},
  'rail-hyderabad-deccan-nampally': {draw:builtNampally,trackRange:[-7.85,2.0,27],sign:'Hyderabad Deccan'},
  'rail-charlapalli': {draw:builtCharlapalli,trackRange:[-15.0,1.1,37],sign:'Charlapalli'},
  'rail-begumpet': {draw:builtBegumpet,trackRange:[-.6,2.2,22],sign:'Begumpet'},
  'rail-hitec-city': {draw:builtHitec,trackRange:[-1.2,.8,19],sign:'HITEC City'},
  'rail-lingampalli': {draw:builtLingampalli,trackRange:[-1,4.4,27],sign:'Lingampalli'},
  'rail-falaknuma': {draw:builtFalaknuma,trackRange:[-1.2,4.04,23],sign:'Falaknuma'},
  'rail-lakdi-ka-pul': {draw:builtLakdikapul,trackRange:[-.9,2.15,20],sign:'Lakdikapul'},
  'rail-james-street': {draw:builtJamesStreet,trackRange:[-.51,.87,20],sign:'James Street'},
  'rail-bharath-nagar': {draw:builtBharatNagar,trackRange:[-2.45,2.50,15],sign:'Bharat Nagar'},
  'rail-alwal': {draw:builtAlwal,trackRange:[-.95,.70,13],sign:'Alwal'},
  'rail-bolarum': {draw:builtBolarum,trackRange:[-2.8,.39,27],sign:'Bolarum'},
  'rail-sanjeevaiah-park': {draw:builtSanjeevaiah,trackRange:[-.5,1.6,19],sign:'Sanjivaiah Park'},
  'rail-sanat-nagar': {draw:builtSanatnagar,trackRange:[-3.2,4.6,25],sign:'Sanat Nagar'},
};

export function createRailStation(site:RailStationSite,elevationAt:ElevationAt,mappedRail:{p:number[][]}[]) {
  const plan=layouts[site.id];
  const model=new StationBuilder(site,elevationAt,mappedRail);
  if(site.stoppingLine)buildSuburbanHalt(model,site,site.stoppingLine);
  else {
    plan.draw(model);
    model.tracks(mappedRail,...plan.trackRange);
  }
  const cranes=site.id==='rail-secunderabad-junction'?createJunctionCraneMotion(model):undefined;
  const root=model.finish(plan?.sign??site.pin);
  root.userData.passengerWalks=model.passengerWalks;
  root.userData.platformEdges=model.platformEdges;
  if(site.id==='rail-hyderabad-deccan-nampally'){
    const [x,z]=nampallyPad;
    const {cab,update}=excavatorCab(x,model.ground(x,z)+.075,z,Math.PI);
    root.add(cab);
    root.userData.updateMachines=update;
  }
  if(site.id==='rail-kacheguda'||site.id==='rail-hyderabad-deccan-nampally'){
    const passengers=forecourtPassengers(model,site.id==='rail-kacheguda');
    root.userData.passengers=passengers;
    root.add(passengers.group);
  }
  if(cranes){
    root.userData.constructionCranes=cranes;
    const traffic=junctionTraffic(model);
    root.userData.junctionTraffic=traffic;
    root.add(cranes.group,traffic.group);
  }
  return root;
}

