import type { Mesh } from 'three';

// A streaming batch can cover several kilometres, with gaps and parallel
// lines. Index the centre lines of the meshes that were actually built.
// Keep mesh references so frustum culling, shader linking, mode switches and
// the near/far highlight swap all take effect without rebuilding the index.
type Segment={mesh:Mesh;a:number[];b:number[]};
const cellSize=24,margin=1.8;
const cell=(value:number)=>Math.floor(value/cellSize);
const key=(x:number,z:number)=>x*65536+z;

export class RailDisplay {
  private readonly cells=new Map<number,Segment[]>();

  add(mesh:Mesh,points:number[][]){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      if(a[0]===b[0]&&a[1]===b[1])continue;
      const entry={mesh,a,b};
      const maxX=cell(Math.max(a[0],b[0])+margin),maxZ=cell(Math.max(a[1],b[1])+margin);
      for(let x=cell(Math.min(a[0],b[0])-margin);x<=maxX;x++){
        for(let z=cell(Math.min(a[1],b[1])-margin);z<=maxZ;z++){
          const k=key(x,z);
          let list=this.cells.get(k);
          if(!list)this.cells.set(k,list=[]);
          list.push(entry);
        }
      }
    }
  }

  visibleAt=(x:number,z:number)=>{
    const list=this.cells.get(key(cell(x),cell(z)));
    if(!list)return false;
    for(let i=0;i<list.length;i++){
      const {mesh,a,b}=list[i];
      // Mesh -> regional batch -> ground railway or active highlight.
      if(!mesh.visible||!mesh.parent?.visible||!mesh.parent.parent?.visible)continue;
      const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1];
      const t=Math.max(0,Math.min(1,(dx*u+dz*v)/(dx*dx+dz*dz)));
      if((u-t*dx)**2+(v-t*dz)**2<=margin*margin)return true;
    }
    return false;
  };

  clear(){this.cells.clear();}
}
