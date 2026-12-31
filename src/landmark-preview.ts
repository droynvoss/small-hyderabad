import {applyIllustratedMaterial,architecturalEdges,gradeLawnTint} from './illustrated-material';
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
type Site={id:string;center:readonly [number,number];radius?:number};
type Entry={site:Site;coverage:SiteCoverage;bounds:T.Box3;model?:T.Group};

// Match the coordinate packing in scripts/landmark-previews.mjs. One mesh
// per visible landmark plus a separately switchable canopy, no texture loads.
function buildLandmarkPreview(site:Site,terrain:TerrainField,coverage:SiteCoverage,night:SiteCoverage,plan:Plan){
  const [cx,cz]=site.center;
  const group=new T.Group();
  group.name='Preview '+site.id;
  group.position.set(cx,0,cz);
  const xyz:number[]=[],rgb:number[]=[],facades:number[]=[],tint=new T.Color();
  const ink=architecturalEdges?new FaceInk():undefined;
  const grids=terrain.surfaceGrids;
  const floor=(x:number,z:number)=>terrain.sampleSurface(x,z);
  const decode=(ring:number[])=>{
    const p:MapPoint[]=[];
    for(let i=0;i<ring.length;i+=2)p.push([cx+ring[i]/100,cz+ring[i+1]/100]);
    return p;
  };
  function paint(color:string,isGround=false){
    while(facades.length<xyz.length/3*4)facades.push(0,0,0,0);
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
  for(const [rings,y,color] of plan.land){
    const [p,...holes]=rings.map(decode),base:number[]=[];
    polygon(base,p,y/1000,holes);
    ground(base,color);
  }
  for(const [line,w,y,color] of plan.roads){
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
  private replaced=new Set<SiteCoverage>();
  readonly lamps=new Map<SiteCoverage,{id:string;model:T.Group;anchors:SiteLightAnchor[]}>();
  constructor(private root:T.Group,private terrain:TerrainField,private night:SiteCoverage,private plans=localPlans,
    private field?:SiteNightField){}
  register(site:Site,coverage:SiteCoverage){
    if(!Object.hasOwn(this.plans,site.id))return;
    const [x,z]=site.center,r=site.radius??20;
    const bounds=new T.Box3(new T.Vector3(x-r,-60,z-r),new T.Vector3(x+r,70,z+r));
    this.entries.push({site,coverage,bounds});
    this.replaced.add(coverage);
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
    this.root.add(model);
    return model;
  }
  // Link one real outline and canopy even when no wooded site is in the
  // opening view. Zooming out can expose both shaders in a single frame.
  prime(x:number,z:number){
    let nearest:Entry|undefined,limit=Infinity;
    for(const entry of this.entries){
      if(!this.plans[entry.site.id].trees.length)continue;
      const [cx,cz]=entry.site.center,d=Math.hypot(cx-x,cz-z);
      if(d<limit){limit=d;nearest=entry;}
    }
    if(nearest)return this.mount(nearest);
  }
  update(view:T.Frustum,trees:boolean){
    for(const entry of this.entries){
      const visible=entry.coverage.value<1&&view.intersectsBox(entry.bounds);
      if(visible&&!entry.model)this.mount(entry);
      if(entry.model){
        entry.model.visible=visible;
        const canopy=entry.model.children[1];
        if(canopy)canopy.visible=trees;
      }
    }
  }
}
