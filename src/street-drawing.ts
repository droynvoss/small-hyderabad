import * as T from 'three';
import {streetPropsReady} from './pavement-coverage.ts';
import { seededRandom } from './geo.mjs';
import type { Pitch } from './street-markets.ts';
import { illustratedQuarter } from './illustrated-quarter.ts';
import { neighbourhoodNameAt, residentialLane } from './neighbourhood-facades.ts';
import { PlotClearance } from './plot-clearance.ts';
import { GardenWalls, gateHalf } from './plot-art.ts';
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
  // Two inset courtyard designs in the unused foot of the same sheet.
  // The tiled walk stays open at both ends, with planted beds to the sides.
  for(const start of [0,256]){
    c.save();c.translate(start,452);c.globalAlpha=1;
    c.fillStyle='#bca889';c.fillRect(1,0,254,56);
    for(let row=0;row<4;row++)for(let col=0;col<16;col++){
      c.fillStyle=(col+row)%2?'#e4d3ba':start?'#dbc4a9':'#cfcabd';
      c.fillRect(col*16+1,row*14+1,15,13);
    }
    for(const east of [false,true]){
      // A single paved bay in place of the left bed when a scooter fits.
      if(start&&!east)continue;
      const x=east?165:7;
      c.fillStyle='#887460';c.fillRect(x,3,84,49);
      c.fillStyle='#ece1cc';c.fillRect(x,3,84,46);
      c.fillStyle=start?'#8ba065':'#728964';c.fillRect(x+3,6,78,40);
    }
    // Contrasting tile borders and a recessed drain at the gate.
    c.fillStyle='#b67953';
    for(const edge of [94,159])c.fillRect(edge,0,3,56);
    c.fillStyle='#706e61';c.fillRect(108,47,40,6);
    c.fillStyle='#413e38';
    for(let x=110;x<147;x+=4)c.fillRect(x,48,2,4);
    c.restore();
  }
  const sheet=new T.CanvasTexture(canvas);
  sheet.colorSpace=T.SRGBColorSpace;
  sheet.wrapS=T.RepeatWrapping;
  sheet.anisotropy=4;
  return sheet;
}

type Ground=(x:number,z:number)=>number;
type Margin=(x:number,z:number,limit:number)=>number;
export function gardenEntry(cx:number,cz:number,nx:number,nz:number,length:number,d:number,
  roads:Margin,buildings:RoadClearance) {
  const deep=illustratedQuarter(cx,cz);
  if(length<.89||length>(deep?4.3:3.7)||d<.23||d>=(deep?2.1:1.45))return 0;
  const district=neighbourhoodNameAt(cx,cz);
  if(!residentialLane(district))return 0;
  const half=Math.min(length*.47,1.20);
  // Keep both shoulders clear at corners, and fall back to the narrow
  // threshold if the kerb diverges or there is another footprint in the way.
  for(const sign of [-1,1]){
    const x=cx-sign*nz*half,z=cz+sign*nx*half;
    if(Math.abs(roads(x+nx*d,z+nz*d,.24))>.145)return 0;
    for(const t of [.25,.60,1]){
      const reach=d*t;
      if(buildings.nearbyDistance(x+nx*reach,z+nz*reach,-Infinity,.21)<Math.min(reach-.01,.21))return 0;
    }
  }
  return half;
}

// Outer edge of the slip road just after the fork, 13 m along its straight.
const ridersX=-1174.81,ridersZ=-68.12;
const capacity=4096;
// The displayed court reservations, parked bikes and geometry must change
// together. Refill the spare batch in short slices as the camera moves.
export class StreetDrawing {
  readonly group=new T.Group();
  private front?:StreetBatch;
  private spare?:StreetBatch;
  private work?:Generator<void>;
  private riders?:ReturnType<typeof import('./roadside-riders').placedRiders>;
  get gathering(){
    return this.group.visible&&this.riders?.mesh.visible?this.riders.gather:undefined;
  }
  private makeRiders?:typeof import('./roadside-riders').placedRiders;
  private requestedRiders=false;
  get pending(){return !!this.work;}
  get plots(){return this.front?.plots;}
  get parking(){return this.front?.parking??[];}

  private updateRiders(near:boolean,tiles:T.Object3D[],ground:Ground,moving:boolean){
    const ready=near&&tiles.some(tile=>{
      const bounds=tile.userData.streetBounds;
      return bounds&&ridersX>=bounds[0]&&ridersX<bounds[2]&&ridersZ>=bounds[1]&&ridersZ<bounds[3]&&streetPropsReady(tile);
    });
    if(this.riders){
      this.riders.mesh.visible=ready;
      return;
    }
    if(!ready||moving)return;
    if(!this.makeRiders){
      if(this.requestedRiders)return;
      this.requestedRiders=true;
      void import('./roadside-riders').then(({placedRiders})=>{
        this.makeRiders=placedRiders;
      }).catch(error=>console.warn('Roadside scene unavailable',error));
      return;
    }
    this.riders=this.makeRiders(ridersX,ridersZ,ground);
    this.group.add(this.riders.mesh);
  }

  update(tiles:T.Object3D[],target:T.Vector3,span:number,aspect:number,ground:Ground,daylight:number,moving=false){
    this.group.visible=span<34;
    if(!this.group.visible){
      this.work=undefined;
      return;
    }
    const required=span*Math.hypot(aspect,2)*.5;
    const reach=Math.ceil(required/6)*6+6;
    let key=0;
    for(const tile of tiles)if(streetPropsReady(tile)&&tile.userData.style)
      key=(Math.imul(key,31)+tile.id*4+(tile.userData.roadClearance?.revision??0)*17+Number(tile.userData.style.trees.visible)+2*Number(tile.userData.style.mass.visible))|0;
    const atBikes=span<24&&Math.abs(target.x-ridersX)<required&&Math.abs(target.z-ridersZ)<required;
    if(atBikes||this.riders?.mesh.visible)this.updateRiders(atBikes,tiles,ground,moving);
    this.front?.light(span,daylight);
    if(this.front?.covers(key,target,reach,required)){
      this.work=undefined;
      return;
    }
    if(!this.spare){
      this.spare=new StreetBatch(this.front?.mesh.material.map??drawSheet());
      this.group.add(this.spare.group);
    }
    // A new tile, a camera cut or a large zoom invalidates the in-flight
    // footprint. Small pans can finish inside the original overscan.
    if(!this.work||!this.spare.covers(key,target,reach,required,true))
      this.work=this.spare.build(tiles.slice(),key,target.x,target.z,reach,ground);
    const end=performance.now()+(moving?1:4);
    do{
      if(this.work.next().done){
        this.work=undefined;
        const old=this.front;
        if(old)old.group.visible=false;
        this.front=this.spare;
        this.spare=old;
        this.front.light(span,daylight);
        this.front.group.visible=true;
        return;
      }
    }while(performance.now()<end);
  }
}

class StreetBatch {
  readonly group=new T.Group();
  readonly mesh:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>;
  private gardens?:GardenWalls;
  plots?:PlotClearance;
  readonly parking:Pitch[]=[];
  private readonly park=(x:number,z:number,y:number,yaw:number)=>{
    this.parking.push({x,z,y,dx:0,dz:0,yaw,kind:'scooters',evening:false});
  };
  private lastX=Infinity;
  private lastZ=Infinity;
  private lastReach=0;
  private lastTiles=0;

  constructor(map:T.Texture){
    this.group.visible=false;
    const geometry=new T.BufferGeometry();
    const indices=new Uint16Array(capacity*6);
    for(let i=0;i<capacity;i++){
      const j=i*4;
      indices.set([j,j+1,j+2,j+2,j+1,j+3],i*6);
    }
    geometry.setIndex(new T.BufferAttribute(indices,1));
    for(const [name,size] of [['position',3],['uv',2]] as const)
      geometry.setAttribute(name,new T.BufferAttribute(new Float32Array(capacity*4*size),size).setUsage(T.DynamicDrawUsage));
    const material=new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,map});
    material.forceSinglePass=true;
    const mesh=new T.Mesh(geometry,material);
    mesh.name='Wall shade and tree wells';
    mesh.frustumCulled=false;
    this.group.add(mesh);
    this.mesh=mesh;
  }

  light(span:number,daylight:number){
    const {material}=this.mesh;
    material.opacity=1-T.MathUtils.smoothstep(span,19,34);
    material.color.setRGB(.11+.89*daylight,.16+.84*daylight,.24+.76*daylight);
    if(this.gardens){
      this.gardens.mesh.material.color.copy(material.color);
      this.gardens.mesh.material.opacity=material.opacity;
      this.gardens.light(daylight);
    }
  }

  covers(key:number,target:T.Vector3,reach:number,required:number,pending=false){
    if(this.lastTiles!==key)return false;
    const offset=Math.max(Math.abs(this.lastX-target.x),Math.abs(this.lastZ-target.z));
    return reach===this.lastReach&&offset<3||
      (pending||this.mesh.geometry.drawRange.count<capacity*6)&&required+offset<=this.lastReach-1;
  }

  *build(tiles:T.Object3D[],key:number,x0:number,z0:number,reach:number,ground:Ground){
    this.lastX=x0;this.lastZ=z0;this.lastReach=reach;this.lastTiles=key;
    const west=x0-reach,east=x0+reach,north=z0-reach,south=z0+reach;
    const {geometry}=this.mesh;
    const {position,uv}=geometry.attributes;
    this.gardens?.reset();
    this.plots=undefined;
    this.parking.length=0;
    let count=0;
    const vertex=(x:number,z:number,u:number,v:number,lift:number)=>{
      position.setXYZ(count,x,ground(x,z)+lift,z);
      uv.setXY(count++,u,1-v/512);
    };
    for(const tile of tiles){
      const {roadClearance,style,streetBounds,sidewalks}=tile.userData;
      if(!streetPropsReady(tile)||!style||!streetBounds||!roadClearance)continue;
      if(streetBounds[0]>east||streetBounds[2]<west||streetBounds[1]>south||streetBounds[3]<north)continue;
      if(style.mass.visible)for(const {ring,front,home} of (roadClearance as RoadClearance).outlines(west,north,east,south)){
        if(count>=capacity*4)break;
        yield;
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
            const deep=home&&!!illustratedQuarter(cx,cz),reach=deep?2.1:1.45;
            const d=sidewalks.distanceToRoad(cx,cz,reach);
            const half=Math.min(length*.39,.49);
            const ok=d>.1&&d<reach&&sidewalks.distanceToRoad(cx+nx*d,cz+nz*d,.27)<.22;
            if(ok&&[.33,.67,1].every(t=>roadClearance.nearbyDistance(cx+nx*d*t,cz+nz*d*t,-Infinity,half)>=Math.min(d*t-.01,half))){
              const area=home?neighbourhoodNameAt(cx,cz):undefined;
              const parked=this.parking.length;
              let court=home&&count<=capacity*4-12?gardenEntry(cx,cz,nx,nz,length,d,sidewalks.distanceToRoad,roadClearance):0;
              if(court){
                const plot={cx,cz,nx,nz,half:court,depth:d-.13};
                let lot;
                if(plot.depth<.21||this.gardens?.full||
                   Math.abs(ground(cx+nx*plot.depth,cz+nz*plot.depth)-ground(cx,cz))>.12*plot.depth||
                   Math.abs(ground(cx+nx*plot.depth-nz*court,cz+nz*plot.depth+nx*court)-
                            ground(cx+nx*plot.depth+nz*court,cz+nz*plot.depth-nx*court))>.24*court){
                  court=0;
                }else{
                  const plots=this.plots??=new PlotClearance(tiles);
                  lot=plots.enclose(plot,ring,ground,deep);
                  // A mature tree or a side wing can leave space for a
                  // narrower walled entrance. Keep its centre on the door.
                  if(!lot&&!plots.claim(plot)){
                    plot.half=Math.min(court*.7,.62);
                    if(plot.half<.42||!plots.claim(plot))court=0;
                    else court=plot.half;
                  }
                }
                if(court){
                  if(!this.gardens){
                    this.gardens=new GardenWalls();
                    this.group.add(this.gardens.mesh);
                  }
                  if(!this.gardens.add(plot,ground,area,lot,this.park))court=0;
                }
              }
              // Finish the beds at the wall. Only the gate-width apron
              // continues to the kerb, never the whole planted rectangle.
              if(court){
                const offset=this.parking.length>parked?.5:0;
                for(const s of [0,d-.13])for(const t of [-court,court])
                  vertex(cx+s*nx-t*nz,cz+s*nz+t*nx,offset+(t<0?.005:.495),s?506:453,.009);
              }
              const walk=court?gateHalf(court,area):half;
              const end=home?d:d+.11;
              if(!residentialLane(area)||court)for(const s of [court?d-.13:0,end])for(const t of [-walk,walk]){
                const u=Math.round(walk*9)*(t+walk)/(16*walk);
                vertex(cx+s*nx-t*nz,cz+s*nz+t*nx,u,s===end?185:132,.009);
              }
            }
          }
          const depth=side*Math.min(.24,length*.25);
          const dx=(b-z)*depth/length,dz=(x-a)*depth/length;
          const repeat=length*.56;
          vertex(x,z,0,8,.014);vertex(a,b,repeat,8,.014);
          vertex(x+dx,z+dz,0,124,.014);vertex(a+dx,b+dz,repeat,124,.014);
        }
      }
      if(!style.trees.visible)continue;
      let checked=0;
      for(const {x,z,s,kind} of style.trees.userData.trunks??[]){
        if(++checked%64===0)yield;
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
    this.gardens?.finish();
    geometry.setDrawRange(0,count/4*6);
    if(count)for(const attr of [position,uv] as T.BufferAttribute[]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,count*attr.itemSize);attr.needsUpdate=true;
    }
  }
}
