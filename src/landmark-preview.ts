import {applyIllustratedMaterial,architecturalEdges,gradeLawnTint,isLawn} from './illustrated-material';
import {applyFaceInk,FaceInk,inkBuffer} from './landmark-ink';
import * as T from 'three';
import { facadeMaterial, wallStrokeProfile } from './building-art';
import { conformSurface, polygon, strip } from './map-geometry';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { TerrainField } from './terrain';
import type { MapPoint } from './transit-data';
import type { SiteNightField } from './site-night-field';
import type { SiteLightAnchor } from './site-model-kit';
import data from './landmark-previews.json';

type Plan={
  blocks:[number[][],number,number,string,string,number][];
  land:[number[][],number,string][];
  roads:[number[],number,number,string][];
  faces:[number[],string][];
  windows?:[string,number[]];
  lights?:number[];
  trees:[number,number,number,string][];
};
export type LandmarkPlans=Record<string,Plan>;
// Local Vite and geometry tests use the source survey. Production reads
// the same plans from the region payload and tree-shakes this import.
const localPlans:LandmarkPlans=import.meta.env.DEV?data as unknown as LandmarkPlans:{};
type Site={id:string;key?:string;center:readonly [number,number];radius?:number};
type Entry={site:Site;coverage:SiteCoverage;bounds:T.Box3;model?:T.Group;distant?:T.Group;switchAt:number;compact:boolean;priority:number};

// Match the coordinate packing in scripts/landmark-previews.mjs. One mesh
// per visible landmark plus a separately switchable canopy, no texture loads.
function buildLandmarkPreview(site:Site,terrain:TerrainField,coverage:SiteCoverage,night:SiteCoverage,plan:Plan,distant?:T.Material){
  const [cx,cz]=site.center;
  const group=new T.Group();
  group.name=(distant?'Silhouette ':'Preview ')+site.id;
  group.position.set(cx,0,cz);
  const xyz:number[]=[],rgb:number[]=[],facades:number[]=[],tint=new T.Color();
  const ink=!distant&&architecturalEdges?new FaceInk():undefined;
  const grids=terrain.surfaceGrids;
  const floor=(x:number,z:number)=>terrain.sampleSurface(x,z);
  const decode=(ring:number[])=>{
    const p:MapPoint[]=[];
    for(let i=0;i<ring.length;i+=2)p.push([cx+ring[i]/100,cz+ring[i+1]/100]);
    return p;
  };
  function paint(color:string,isGround=false){
    while(!distant&&facades.length<xyz.length/3*4)facades.push(0,0,0,0);
    tint.set(color);
    if(isGround)gradeLawnTint(tint);
    for(let i=rgb.length;i<xyz.length;i+=3){
      xyz[i]-=cx;xyz[i+2]-=cz;
      rgb.push(tint.r,tint.g,tint.b);
    }
  }
  function ground(points:number[],color:string){
    for(const grid of grids){
      const vertices=conformSurface(points,floor,grid);
      for(const value of vertices)xyz.push(value);
    }
    paint(color,true);
  }
  // A district-scale hospital needs its actual ward blocks and open
  // courts. Skip terrain tessellation, driveways, window stacks and trim.
  // Keep the ground for parks and water features without buildings.
  const shellOnly=distant&&plan.blocks.length>0;
  if(!shellOnly)for(const [rings,y,color] of plan.land){
    const [p,...holes]=rings.map(decode),base:number[]=[];
    polygon(base,p,y/1000,holes);
    ground(base,color);
  }
  if(!shellOnly)for(const [line,w,y,color] of plan.roads){
    const base:number[]=[];
    strip(base,decode(line),w/1000,y/1000,{maxSegment:3});
    ground(base,color);
  }
  for(const [rings,b,t,wall,roof,levels] of plan.blocks){
    const [p,...holes]=rings.map(decode),top=t/1000,base=b/1000;
    const start=xyz.length;
    polygon(xyz,p,top,holes);
    ink?.roof(xyz.slice(start),[p,...holes],start/3);
    paint(roof);
    for(const edge of [p,...holes])for(let i=0;i<edge.length;i++){
      const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length];
      if(!levels)ink?.panels(xyz.length/3);
      xyz.push(x,base,z,u,base,v,u,top,v,x,base,z,u,top,v,x,top,z);
      if(distant)continue;
      if(levels){
        const floors=Math.abs(levels),bays=Math.max(1,Math.round(Math.hypot(x-u,z-v)/(levels<0?.8:.45)));
        const profile=wallStrokeProfile(levels<0?4:2,bays),finish=floors*8+(levels<0?4:1)+Math.abs(x+z)%1;
        facades.push(0,0,profile,finish,bays,0,profile,finish,bays,floors,profile,finish,
          0,0,profile,finish,bays,floors,profile,finish,0,floors,profile,finish);
      }else for(let j=0;j<6;j++)facades.push(0,0,0,0);
    }
    paint(wall);
  }
  for(const [face,color] of plan.faces){
    for(let i=6;i<face.length;i+=3)for(const k of [0,i-3,i])
      xyz.push(cx+face[k]/100,face[k+2]/1000,cz+face[k+1]/100);
    paint(color);
  }
  if(distant){
    // The roof faces complete the cricket bowl. Both the oval and its
    // hollow centre use the same surveyed rings as the closer model.
    if(xyz.length){
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
      geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      geometry.computeVertexNormals();
      group.add(new T.Mesh(geometry,distant));
    }
    return group;
  }
  if(plan.windows){
    // Reconstruct one quad per stack, with the unlit spandrels evaluated
    // between floors in the shader. No additional mesh or draw call.
    const [,windows]=plan.windows;
    for(let i=0;i<windows.length;){
      const x=cx+windows[i++]/100,z=cz+windows[i++]/100;
      const u=x+windows[i++]/100,v=z+windows[i++]/100;
      let y=windows[i++]/1000;
      const h=windows[i++]/1000,pitch=windows[i++]/1000;
      for(let remaining=windows[i++];remaining>0;remaining-=11){
        const count=Math.min(remaining,11),top=y+(count-1)*pitch+h;
        const mask=-1-windows[i++],fill=h/pitch,end=count-1+fill;
        xyz.push(x,y,z,u,y,v,u,top,v,x,y,z,u,top,v,x,top,z);
        facades.push(0,fill,0,mask, 0,fill,0,mask, end,fill,0,mask,
          0,fill,0,mask, end,fill,0,mask, end,fill,0,mask);
        y+=count*pitch;
      }
    }
    paint('#385564');
  }
  function batch(name:string){
    if(!xyz.length)return;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geometry.computeVertexNormals();
    const canopy=name==='canopy';
    if(!canopy)geometry.setAttribute('facade',new T.Float32BufferAttribute(facades,4));
    const material=canopy?new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}):facadeMaterial({value:1},night,plan.windows?.[0]);
    if(canopy)applyIllustratedMaterial(material,.92,'foliage');
    else if(ink){
      ink.write(inkBuffer(geometry));
      applyFaceInk(material);
    }
    applySiteCoverage(material,coverage,false);
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;
    group.add(mesh);
    xyz.length=rgb.length=facades.length=0;
  }
  batch('landmark-outline');
  for(const [a,b,size,color] of plan.trees){
    const x=cx+a/100,z=cz+b/100,h=size/1000,y=floor(x,z),r=h*.396,m=y+h*.49;
    const start=rgb.length;
    const ring=[[x-r,z],[x,z+r],[x+r,z],[x,z-r]];
    for(let j=0;j<4;j++){
      const [s,t]=ring[j],[u,v]=ring[(j+1)%4];
      xyz.push(s,m,t,u,m,v,x,y+h*.89,z,u,m,v,s,m,t,x,y+h*.23,z);
    }
    paint(color);
    for(let i=start;i<rgb.length;i+=3){
      rgb[i]=.026+.39*rgb[i];rgb[i+1]=.076+.42*rgb[i+1];rgb[i+2]=.037+.37*rgb[i+2];
    }
  }
  batch('canopy');
  return group;
}

// Previews have their own lifetime so that an unloaded district tile or a
// slow detail import never leaves the site empty. Share the exact fade value.
export class LandmarkPreviews {
  private entries:Entry[]=[];
  private readonly waiting:Entry[]=[];
  private readonly mass={value:1};
  private readonly shell=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  private replaced=new Set<SiteCoverage>();
  readonly lamps=new Map<SiteCoverage,{id:string;model:T.Group;anchors:SiteLightAnchor[]}>();
  constructor(private root:T.Group,private terrain:TerrainField,private night:SiteCoverage,private plans=localPlans,
    private field?:SiteNightField){applySiteCoverage(this.shell,this.mass,true);}
  register(site:Site,coverage:SiteCoverage){
    if(!Object.hasOwn(this.plans,site.id))return;
    const [x,z]=site.center,r=site.radius??20;
    const bounds=new T.Box3(new T.Vector3(x-r,-60,z-r),new T.Vector3(x+r,70,z+r));
    // Keep the richer preview while a large campus fills the viewport.
    const district=site.key?.startsWith('financial-precinct:')||site.key?.startsWith('nanakramguda:');
    const switchAt=district?265:Math.min(520,Math.max(180,r*11));
    this.entries.push({site,coverage,bounds,switchAt,compact:false,priority:0});
    this.replaced.add(coverage);
  }
  // The atlas can use the packed planting outlines before any meshes load.
  // Keep paths, holes and paved forecourts out of the verge wash.
  lawnPath(bounds:readonly number[],size:number){
    const [west,north,east,south]=bounds,sx=size/(east-west),sz=size/(south-north);
    const path=new Path2D(),tint=new T.Color();
    for(const {site} of this.entries){
      const [x,z]=site.center;
      for(const [rings,,color] of this.plans[site.id].land){
        if(!isLawn(tint.set(color)))continue;
        for(const ring of rings){
          path.moveTo((x-west+ring[0]/100)*sx,(z-north+ring[1]/100)*sz);
          for(let i=2;i<ring.length;i+=2)path.lineTo((x-west+ring[i]/100)*sx,(z-north+ring[i+1]/100)*sz);
          path.closePath();
        }
      }
    }
    return path;
  }
  replaces(coverage:SiteCoverage){return this.replaced.has(coverage);}
  private mount(entry:Entry){
    const model=buildLandmarkPreview(entry.site,this.terrain,entry.coverage,this.night,this.plans[entry.site.id]);
    const lights=this.plans[entry.site.id].lights;
    if(lights){
      const [x,z]=entry.site.center,anchors:SiteLightAnchor[]=[];
      for(let i=0;i<lights.length;i+=5){
        anchors.push({position:[x+lights[i]/100,lights[i+2]/1000,z+lights[i+1]/100],range:lights[i+3],power:lights[i+4]});
      }
      this.lamps.set(entry.coverage,{id:entry.site.id,model,anchors});
      this.field?.attach(model);
    }
    entry.model=model;
    this.attach(model);
    return model;
  }
  private attach(group:T.Group){
    group.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});
    this.root.add(group);
  }
  // Link one real outline and canopy even when no wooded site is in the
  // opening view. Zooming out can expose both shaders in a single frame.
  prime(x:number,z:number,prepare:(group:T.Group)=>void){
    // Unlit and illuminated sites have distinct shader hooks. A distant
    // silhouette uses a third material even when the same block is shown.
    const nearest=new Map<boolean,{entry:Entry;distance:number}>();
    for(const entry of this.entries){
      const plan=this.plans[entry.site.id];
      if(!plan.trees.length||!plan.blocks.length)continue;
      const [cx,cz]=entry.site.center,distance=(cx-x)**2+(cz-z)**2;
      if(distance<(nearest.get(!!plan.lights)?.distance??Infinity))nearest.set(!!plan.lights,{entry,distance});
    }
    for(const {entry} of nearest.values())prepare(this.mount(entry));
    const entry=nearest.values().next().value?.entry;
    if(entry)prepare(this.silhouette(entry));
  }
  private silhouette(entry:Entry){
    const group=buildLandmarkPreview(entry.site,this.terrain,entry.coverage,this.night,this.plans[entry.site.id],this.shell);
    group.visible=false;
    this.attach(group);
    return entry.distant=group;
  }
  // The silhouette shares the neighbourhood fade, even when a district
  // tile is still streaming. Never mount all newly exposed plans in one draw.
  private display(entry:Entry,trees:boolean){
    const useShell=!!entry.distant&&(entry.compact||(!entry.model&&!entry.coverage.value));
    if(entry.distant)entry.distant.visible=useShell;
    if(entry.model){
      entry.model.visible=!useShell;
      const canopy=entry.model.children[1];
      if(canopy)canopy.visible=trees;
    }
  }
  update(view:T.Frustum,trees:boolean,span=0,budget=Infinity,target?:{x:number;z:number}){
    const end=performance.now()+budget;
    const waiting=this.waiting;
    waiting.length=0;
    this.mass.value=1-T.MathUtils.smoothstep(span,730,1010);
    for(const entry of this.entries){
      const {coverage,bounds,site}=entry;
      const visible=coverage.value<1&&this.mass.value>0&&view.intersectsBox(bounds);
      if(!visible){
        if(entry.model)entry.model.visible=false;
        if(entry.distant)entry.distant.visible=false;
        continue;
      }
      const plan=this.plans[site.id];
      // Keep illuminated rooms and grounds through the local night-light range.
      const limit=this.night.value>0&&(plan.windows||plan.lights)?Math.max(entry.switchAt,420):entry.switchAt;
      const compact=coverage.value===0&&plan.blocks.length>0&&span>limit*(entry.distant?.visible ? .94 : 1.04);
      entry.compact=compact;
      if(compact?entry.distant:entry.model){
        this.display(entry,trees);
        continue;
      }
      // A partially faded landmark needs its complementary preview now.
      if(coverage.value>0){
        this.mount(entry);
      }else{
        const [x,z]=site.center;
        const distance=target?Math.hypot(x-target.x,z-target.z):0;
        // Fill holes before spending the frame on a tier swap. Keep a
        // focused campus ahead of peripheral sites regardless of file order.
        entry.priority=distance;
        waiting.push(entry);
      }
      this.display(entry,trees);
    }
    if(!waiting.length)return false;
    if(budget<=0)return true;
    waiting.sort((a,b)=>Number(!!(a.model||a.distant))-Number(!!(b.model||b.distant))||a.priority-b.priority);
    let built=0;
    for(const entry of waiting){
      if(built&&performance.now()>=end)break;
      if(entry.compact)this.silhouette(entry);
      else this.mount(entry);
      this.display(entry,trees);
      built++;
    }
    return built<waiting.length;
  }
}
