import * as T from 'three';
import { pointInPolygon } from './geo.mjs';
import { buffer } from './map-geometry';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

export type KbrFacade={
  ring:number[][];
  top:number;
  height:number;
  floor:(point:number[])=>number;
  color:T.Color;
  roof:T.Color;
  floors:number;
  bayWidth:number;
  profile:number;
  seed:number;
  flat:boolean;
};

type Trim={positions:number[];colors:number[]};
const cube=Array.from(new T.BoxGeometry(1,1,1).toNonIndexed().getAttribute('position').array);
const trimShade=new T.Color();

function edgeTrim(out:Trim,x:number,z:number,y:number,dx:number,dz:number,nx:number,nz:number,
                  width:number,height:number,depth:number,color:T.Color) {
  for(let i=0;i<cube.length;i+=3){
    const u=cube[i]*width,v=cube[i+2]*depth;
    out.positions.push(x+dx*u+nx*v,y+cube[i+1]*height,z+dz*u+nz*v);
    out.colors.push(color.r,color.g,color.b);
  }
}

export function* buildKbrFacades(root:T.Group,facades:KbrFacade[],coverage:SiteCoverage) {
  if(!facades.length)return;
  const cells=new Map<string,KbrFacade[]>();
  for(const facade of facades){
    const [x,z]=facade.ring[0];
    const key=Math.floor(x/24)+':'+Math.floor(z/24);
    const cell=cells.get(key);
    if(cell)cell.push(facade);
    else cells.set(key,[facade]);
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide});
  applySiteCoverage(material,coverage,true);
  for(const buildings of cells.values()){
    const batch:Trim={positions:[],colors:[]};
    for(const {ring,top,height,floor,color,roof,floors,bayWidth,profile,seed,flat} of buildings){
      const edges=ring.map(([x,z],i)=>{
        const [ex,ez]=ring[(i+1)%ring.length];
        return {x,z,ex,ez,length:Math.hypot(ex-x,ez-z)};
      }).filter(edge=>edge.length>=.35);
      edges.sort((a,b)=>b.length-a.length);
      for(const [side,{x,z,ex,ez,length}] of edges.entries()){
        const dx=(ex-x)/length,dz=(ez-z)/length,xmid=(x+ex)*.5,zmid=(z+ez)*.5;
        const inward=pointInPolygon(xmid-dz*.04,zmid+dx*.04,ring)?-1:1;
        const nx=-dz*inward,nz=dx*inward;
        if(flat){
          edgeTrim(batch,xmid-nx*.027,zmid-nz*.027,top+.036,dx,dz,nx,nz,length,.092,.052,roof);
        }
        if(side>=2||length<.68||profile===4)continue;
        const bays=Math.max(1,Math.round(length/bayWidth));
        const floorHeight=height/floors;
        const base=top-height-.16;
        const glazing=profile===2||profile===3;
        const interval=Math.max(1,Math.ceil(floors/8));
        for(let level=0;level<floors;level+=interval){
          const y=base+(level+.27)*floorHeight;
          const ledge=glazing||((seed+side)%5===0&&height>=1.05);
          if(ledge){
            const lit=trimShade.copy(color).multiplyScalar(1.12);
            edgeTrim(batch,xmid+nx*.026,zmid+nz*.026,y,dx,dz,nx,nz,length*.91,.039,.077,lit);
          }
          if(!glazing||level===0){
            const lit=trimShade.copy(color).multiplyScalar(1.25);
            for(let bay=0;bay<bays;bay+=Math.max(1,Math.ceil(bays/9))){
              const offset=(bay+.5)/bays*length;
              edgeTrim(batch,x+dx*offset+nx*.016,z+dz*offset+nz*.016,y,dx,dz,nx,nz,
                length/bays*(glazing?.78:.63),.036,glazing?.072:.052,lit);
            }
          }
        }
        const ground=(floor([x,z])+floor([ex,ez]))*.5;
        edgeTrim(batch,xmid+nx*.013,zmid+nz*.013,ground+.056,dx,dz,nx,nz,length*.90,.115,.045,
          trimShade.copy(color).multiplyScalar(.76));
      }
    }
    if(batch.positions.length)root.add(new T.Mesh(buffer(batch.positions,batch.colors),material));
    yield;
  }
  if(!root.children.length)material.dispose();
}

