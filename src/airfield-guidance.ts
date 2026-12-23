import * as T from 'three';
import type { MapPoint } from './transit-data';
import { signWidth, type TaxiSign } from './rgia-airfield';
import { strip } from './map-geometry';

// A single illuminated atlas for both faces of every board. The case,
// supports and PAPI housings share the same geometry and material.
export function airfieldGuidance(signs:readonly TaxiSign[],papis:MapPoint[][],floor:(x:number,z:number)=>number,yellow:number[]) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=signs.length<=12?512:1024;
  const ctx=canvas.getContext('2d')!;
  const positions:number[]=[],uv:number[]=[];
  const ink='#192428',amber='#ffce37',white='#fff8ea',red='#e12d22',grey='#81877e';
  const swatches=[ink,white,red,grey];
  swatches.forEach((color,i)=>{
    ctx.fillStyle=color;ctx.fillRect(960,48*i,48,48);
  });
  const index=[0,1,2,0,2,3];
  type Point=[number,number,number];
  const quad=(points:Point[],color:string,tx=0,ty=0,w=0)=>{
    const x=color?984:tx+2,y=color?48*swatches.indexOf(color)+24:ty+2;
    for(const n of index){
      positions.push(...points[n]);
      uv.push((x+(!color&&(n===1||n===2)?w-4:0))/1024,1-(y+(!color&&n<2?56:0))/canvas.height);
    }
  };
  const block=(at:(u:number,v:number,y:number)=>Point,w:number,d:number,bottom:number,top:number,color:string)=>{
    const rim=[[-w,-d],[w,-d],[w,d],[-w,d]];
    const face=(h:number)=>rim.map(([u,v])=>at(u/2,v/2,h));
    const a=face(bottom),b=face(top);
    quad(b,color);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad([a[i],a[j],b[j],b[i]],color);
    }
  };
  const labels=new Map<string,[number,number]>();
  for(const [ref,x,z,angle,offset,runway,width=1.9] of signs){
    const c=Math.cos(angle),s=Math.sin(angle),base=floor(x,z);
    const at=(u:number,v:number,y:number):Point=>[x+c*u+s*v,base+y,z-s*u+c*v];
    const road=(u:number,v:number):MapPoint=>[x+c*(u-offset)+s*v,z-s*(u-offset)+c*v];
    if(runway){
      // The solid pair faces an approaching aircraft. The broken pair
      // faces one vacating the runway.
      const half=width*.47;
      for(const v of [-.10,-.033])strip(yellow,[road(-half,v),road(half,v)],.031,.106);
      for(const v of [.033,.10])for(let i=0;i<12;i++){
        const u=half*(i/6-1);
        strip(yellow,[road(u,v),road(u+half/12,v)],.031,.106);
      }
    }
    const w=signWidth(ref,runway);
    block(at,w,.064,.072,.226,ink);
    for(const side of [-1,1]){
      block((u,v,y)=>at(u+side*w*.33,v,y),.034,.043,-.022,.075,grey);
      const key=ref+(side===-1?runway??'':'');
      let tile=labels.get(key);
      if(!tile){
        const col=(labels.size%3)*312,row=Math.floor(labels.size/3)*64;
        tile=[col,row];labels.set(key,tile);
        ctx.save();ctx.translate(col,row);
        ctx.fillStyle=amber;ctx.fillRect(0,0,312,60);
        const stop=side===-1&&runway;
        const left=stop?93:312;
        ctx.fillStyle=ink;ctx.fillRect(4,4,left-8,52);
        ctx.fillStyle=amber;ctx.font='bold 43px Arial';ctx.textAlign='center';
        ctx.fillText(ref,left/2,45,left-14);
        if(stop){
          ctx.fillStyle='#bd241e';ctx.fillRect(left,0,312-left,60);
          ctx.fillStyle=white;ctx.fillText(stop,202.5,45,205);
        }
        ctx.restore();
      }
      const u=side*w*.49,v=side*.033;
      // Face points towards the viewer on either side of the sign.
      quad([at(-u,v,.078),at(u,v,.078),at(u,v,.22),at(-u,v,.22)],'',...tile,312);
    }
  }
  for(const [end,row] of papis.entries())for(const [n,[x,z]] of row.entries()){
    const base=floor(x,z);
    const at=(u:number,v:number,y:number):Point=>[x+(end%2?1:-1)*v,base+y,z+u];
    block(at,.23,.17,-.01,.044,grey);
    block(at,.19,.13,.044,.132,white);
    block((u,v,h)=>at(u,v+.067,h),.159,.018,.068,.128,n<2?red:white);
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.addEventListener('dispose',()=>map.dispose());
  const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false}));
  mesh.name='Illuminated holding boards and PAPI housings';
  return mesh;
}
