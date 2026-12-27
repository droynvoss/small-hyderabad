import * as T from 'three';
import { seededRandom } from './geo.mjs';
import type { RoadClearance } from './road-clearance';

// One small, mipmapped sheet for the whole map. The top strip repeats
// along building walls. The two lower stamps are rotated at planted trunks.
function drawSheet(){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=512;
  const c=canvas.getContext('2d')!,random=seededRandom(53747);
  const ink='#263147',cream='#fff2c9';
  const stroke=(x:number,y:number,u:number,v:number,width:number,color:string,opacity:number)=>{
    c.lineWidth=width;c.strokeStyle=color;c.globalAlpha=opacity;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo((x+u)*.5+random()*3-1.5,(y+v)*.5+random()*3-1.5,u,v);
    c.stroke();
  };
  c.lineCap='round';
  const shade=c.createLinearGradient(0,8,0,124);
  // A short diffused contact wash. Continuous pen lines here doubled the
  // building outlines and looked like dark stripes across low shopfronts.
  shade.addColorStop(0,'#625e5444');shade.addColorStop(.28,'#736c6025');
  shade.addColorStop(1,'#8e836700');
  c.fillStyle=shade;c.fillRect(0,8,512,116);
  c.lineCap='round';

  // A warm threshold between the last paving course and a shop door.
  c.globalAlpha=.81;c.fillStyle='#e6cda7';c.fillRect(0,131,512,56);
  for(let i=0;i<9;i++)stroke(i*64+1,132,i*64+1,186,2,ink,.52);
  for(const y of [133,158,184]){
    stroke(0,y,512,y,1.6,ink,.57);stroke(0,y+2,512,y+2,1.1,cream,.8);
  }

  // Dappled shade and loose clusters of leaf litter. The street variant
  // has an inset stone tree well inside the same contact patch.
  for(const well of [false,true]){
    c.save();c.translate(well?384:128,321);
    c.globalAlpha=1;
    const wash=c.createRadialGradient(0,0,4,0,0,113);
    wash.addColorStop(0,'#536d5275');wash.addColorStop(.54,'#75835833');wash.addColorStop(1,'#92a26200');
    c.fillStyle=wash;c.fillRect(-120,-120,240,240);
    for(let i=0;i<52;i++){
      const a=random()*Math.PI*2,r=Math.sqrt(random())*94;
      const x=Math.cos(a)*r,y=Math.sin(a)*r;
      c.globalAlpha=.035+random()*.088;c.fillStyle=i%7?'#71885b':'#ffe5af';
      c.beginPath();c.ellipse(x,y,6+random()*15,4+random()*11,a,0,Math.PI*2);c.fill();
      stroke(x,y,x-4-random()*9,y+6+random()*8,2,ink,.3);
    }
    if(well){
      for(const [r,color] of [[42,ink],[39,'#d9bc8f'],[32,'#544437'],[27,'#856b45']] as const){
        c.fillStyle=color;c.globalAlpha=.88;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();
      }
      for(let i=0;i<12;i++){
        const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
        stroke(x*33,y*33,x*41,y*41,1.5,ink,.42);
      }
    }
    for(let i=0;i<22;i++){
      const a=random()*Math.PI*2,r=13+random()*80,x=Math.cos(a)*r,y=Math.sin(a)*r;
      stroke(x,y,x+random()*9-4,y-3-random()*6,2+random()*2,i%5?i%3?'#829649':'#bed45d':'#f7cd6a',.68);
    }
    c.restore();
  }
  const sheet=new T.CanvasTexture(canvas);
  sheet.colorSpace=T.SRGBColorSpace;
  sheet.wrapS=T.RepeatWrapping;
  sheet.anisotropy=4;
  return sheet;
}

type Ground=(x:number,z:number)=>number;
const capacity=4096;
export class StreetDrawing {
  readonly group=new T.Group();
  private mesh?:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>;
  private lastX=Infinity;
  private lastZ=Infinity;
  private lastReach=0;
  private lastTiles=0;

  private create(){
    const geometry=new T.BufferGeometry();
    const indices=new Uint16Array(capacity*6);
    for(let i=0;i<capacity;i++){
      const j=i*4;
      indices.set([j,j+1,j+2,j+2,j+1,j+3],i*6);
    }
    geometry.setIndex(new T.BufferAttribute(indices,1));
    for(const [name,size] of [['position',3],['uv',2]] as const)
      geometry.setAttribute(name,new T.BufferAttribute(new Float32Array(capacity*4*size),size).setUsage(T.DynamicDrawUsage));
    const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,map:drawSheet()});
    material.forceSinglePass=true;
    const mesh=new T.Mesh(geometry,material);
    mesh.name='Wall shade and tree wells';
    mesh.frustumCulled=false;
    this.group.add(mesh);
    return mesh;
  }

  update(tiles:T.Object3D[],target:T.Vector3,span:number,aspect:number,ground:Ground,daylight:number){
    this.group.visible=span<34;
    if(!this.group.visible)return;
    const {geometry,material}=this.mesh??=this.create();
    material.opacity=1-T.MathUtils.smoothstep(span,19,34);
    material.color.setRGB(.11+.89*daylight,.16+.84*daylight,.24+.76*daylight);
    // Refill only when the camera crosses the overscan margin or a tile arrives.
    const required=span*Math.hypot(aspect,2)*.5;
    const reach=Math.ceil(required/6)*6+6;
    let key=0;
    for(const tile of tiles)if(tile.visible&&tile.userData.style)
      key=(Math.imul(key,31)+tile.id*4+(tile.userData.roadClearance?.revision??0)*17+Number(tile.userData.style.trees.visible)+2*Number(tile.userData.style.mass.visible))|0;
    if(this.lastTiles===key){
      const offset=Math.max(Math.abs(this.lastX-target.x),Math.abs(this.lastZ-target.z));
      if(reach===this.lastReach&&offset<3)return;
      if(geometry.drawRange.count<capacity*6&&required+offset<=this.lastReach-1)return;
    }
    this.lastX=target.x;this.lastZ=target.z;this.lastReach=reach;this.lastTiles=key;
    const west=target.x-reach,east=target.x+reach,north=target.z-reach,south=target.z+reach;
    const {position,uv}=geometry.attributes;
    let count=0;
    const vertex=(x:number,z:number,u:number,v:number,lift:number)=>{
      position.setXYZ(count,x,ground(x,z)+lift,z);
      uv.setXY(count++,u,1-v/512);
    };
    for(const tile of tiles){
      const {roadClearance,style,streetBounds,sidewalks}=tile.userData;
      if(!tile.visible||!style||!streetBounds||!roadClearance)continue;
      if(streetBounds[0]>east||streetBounds[2]<west||streetBounds[1]>south||streetBounds[3]<north)continue;
      if(style.mass.visible)(roadClearance as RoadClearance).forEachOutline(west,north,east,south,(ring,front)=>{
        let area=0;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++)area+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1];
        const side=area>0?1:-1;
        for(let i=0,j=ring.length-1;i<ring.length;j=i++){
          const [x,z]=ring[j],[a,b]=ring[i];
          const length=Math.hypot(a-x,b-z);
          if(length<.12||length>18||count>=capacity*4)continue;
          // Keep a clear path to the kerb. The strip sits under the paving,
          // so neither the carriageway nor surveyed paving is overpainted.
          if(front===ring[j]&&sidewalks&&count<=capacity*4-8){
            const nx=(b-z)*side/length,nz=(x-a)*side/length;
            const cx=(x+a)*.5,cz=(z+b)*.5;
            const d=sidewalks.distanceToRoad(cx,cz,1.45);
            const half=Math.min(length*.39,.49);
            const ok=d>.1&&d<1.45&&sidewalks.distanceToRoad(cx+nx*d,cz+nz*d,.27)<.22;
            if(ok&&[.33,.67,1].every(t=>roadClearance.nearbyDistance(cx+nx*d*t,cz+nz*d*t,-Infinity,half)>=Math.min(d*t-.01,half))){
              for(const s of [0,d+.11])for(const t of [-half,half])
                vertex(cx+s*nx-t*nz,cz+s*nz+t*nx,Math.round(half*9)*(t+half)/(16*half),s?185:132,.009);
            }
          }
          const depth=side*Math.min(.24,length*.25);
          const dx=(b-z)*depth/length,dz=(x-a)*depth/length;
          const repeat=length*.56;
          vertex(x,z,0,8,.014);vertex(a,b,repeat,8,.014);
          vertex(x+dx,z+dz,0,124,.014);vertex(a+dx,b+dz,repeat,124,.014);
        }
      });
      if(!style.trees.visible)continue;
      for(const {x,z,s,kind} of style.trees.userData.trunks??[]){
        if(x<west||x>east||z<north||z>south||s<.23||kind==='verge'||count>=capacity*4)continue;
        const u=sidewalks&&sidewalks.distanceToRoad(x,z,.39)<.38?.5:0;
        const r=Math.min(s*1.10,.9),angle=x*43+z*37;
        const dx=r*Math.cos(angle),dz=r*Math.sin(angle);
        vertex(x-dx+dz,z-dz-dx,u+.005,196,.024);
        vertex(x+dx+dz,z+dz-dx,u+.495,196,.024);
        vertex(x-dx-dz,z-dz+dx,u+.005,446,.024);
        vertex(x+dx-dz,z+dz+dx,u+.495,446,.024);
      }
    }
    geometry.setDrawRange(0,count/4*6);
    if(count)for(const attr of [position,uv] as T.BufferAttribute[]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true;
    }
  }
}
