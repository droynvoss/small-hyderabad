import * as T from 'three';
import type { PlotRect } from './plot-clearance.ts';

// Stay within the 16-bit index range, including a complete perimeter.
const maxPlots=96, capacity=maxPlots*85;
type Enclosure={half:number;back:number;garden?:boolean};
type Parking=(x:number,z:number,y:number,angle:number)=>void;
const paint=(s:string)=>new T.Color(s);
const stone=['#f2dfbb','#e9e4d6','#d7b299','#fae8ce'].map(paint);
const plinth=paint('#86705e'),cap=paint('#fff3dc'),iron=paint('#294344'),brass=paint('#c28c55');
const leaves=['#669338','#59963c','#4c8134','#327145'].map(paint);
const blossom=[paint('#f19196'),paint('#ffda67')];
const awnings=['#638983','#a95b42','#486758','#b59969'].map(paint);
const recess=paint('#525555'),grate=paint('#757979'),lamp=paint('#f6ddb3');
const tiles=paint('#d9c6aa'),porch=paint('#ece0c7');
export function gateHalf(half:number,area?:string){
  return Math.min(half*.32,area==='himayatnagar'||area==='ranigunj'?.16:.205);
}
type Height=(x:number,z:number)=>number;

// A single reusable batch. Bake the miniature's broad light and shaded faces
// into its vertices and share the street drawing's daylight and distance fade.
export class GardenWalls {
  readonly mesh:T.Mesh<T.BufferGeometry,T.MeshBasicMaterial>;
  private position=new T.BufferAttribute(new Float32Array(capacity*24),3).setUsage(T.DynamicDrawUsage);
  private color=new T.BufferAttribute(new Float32Array(capacity*24),3).setUsage(T.DynamicDrawUsage);
  private count=0;
  private plots=0;
  private readonly lamps:number[]=[];
  private lastLight=-1;
  constructor(){
    const geometry=new T.BufferGeometry();
    const indices=new Uint16Array(capacity*30);
    for(let i=0;i<capacity;i++){
      let k=30*i;
      for(const j of [4,5,6,6,5,7, 0,1,4,4,1,5, 2,6,3,3,6,7, 0,4,2,2,4,6, 1,3,5,5,3,7]){
        indices[k++]=8*i+j;
      }
    }
    geometry.setIndex(new T.BufferAttribute(indices,1));
    geometry.setAttribute('position',this.position);
    geometry.setAttribute('color',this.color);
    const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true});
    m.forceSinglePass=true;
    this.mesh=new T.Mesh(geometry,m);
    this.mesh.name='Garden walls and gates';
    this.mesh.frustumCulled=false;
  }
  reset(){
    this.count=this.plots=this.lamps.length=0;
    this.lastLight=-1;
  }
  // Only gate glass needs a warm night value. Share the existing vertex
  // buffer and compensate for the daylight multiplier of the street batch.
  light(day:number){
    const level=Math.round(16*(1-T.MathUtils.smoothstep(day,.04,.58)));
    if(level===this.lastLight||!this.lamps.length)return;
    this.lastLight=level;
    const f=level/16;
    for(const start of this.lamps)for(let j=start;j<start+8;j++)
      this.color.setXYZ(j,1+f*8,.84+f*2.55,.55+f*.34);
    this.color.needsUpdate=true;
  }
  get full(){return this.plots>=maxPlots;}
  add({cx,cz,nx,nz,half,depth:d}:PlotRect,ground:Height,area?:string,lot?:Enclosure,park?:Parking){
    const w=lot?.half??half,back=lot?.back??0;
    const gardens=area==='sainikpuri'||area==='sanjeevaiah'||area==='kavadiguda';
    const hills=area==='jubilee'||area==='somajiguda',tight=area==='himayatnagar'||area==='ranigunj';
    if(this.full)return;
    const seed=Math.abs(Math.floor(cx*17+cz*31));
    const tint=stone[hills?1:seed%4],h=(hills?.153:tight?.09:.117)+.008*(seed%4);
    const gate=gateHalf(half,area);
    const x0=cx+nx*d,z0=cz+nz*d;
    const y=ground(cx,cz),slope=(ground(x0,z0)-y)/d;
    const bank=(ground(x0-nz*half,z0+nx*half)-ground(x0+nz*half,z0-nx*half))/(2*half);
    // Sample each rear corner just once. Connect both returns to the same
    // plane as the front paving, including the tops of the coping stones.
    const rear=(u:number)=>ground(cx-nx*back-nz*u,cz-nz*back+nx*u);
    const left=lot?rear(-w):0,right=lot?rear(w):0;
    // Steep cuttings require a surveyed retaining wall.
    if(Math.abs(slope)>.12||Math.abs(bank)>.12)return;
    this.plots++;
    const first=this.count;
    const block=(u:number,v:number,width:number,depth:number,lo:number,hi:number,col:T.Color,taper=1)=>{
      if(col===lamp)this.lamps.push(this.count);
      for(let i=0;i<8;i++){
        const scale=i<4?1:taper;
        const a=u+(i&1?.5:-.5)*width*scale,b=v+(i&2?.5:-.5)*depth*scale;
        const light=(i<4?.54:1.03)+(i&1?.06:-.06)+(i&2?-.08:.08);
        const x=cx-nz*a+nx*b,z=cz+nx*a+nz*b;
        const base=b<0&&back>0
          ?T.MathUtils.lerp(y+bank*a,T.MathUtils.lerp(left,right,.5+.5*a/w),-b/back)
          :y+slope*b+bank*a;
        this.position.setXYZ(this.count,x,base+(i<4?lo:hi),z);
        this.color.setXYZ(this.count++,col.r*light,col.g*light,col.b*light);
      }
    };
    // Fit a single continuous return on each side, all the way to the
    // rear wall on a clear lot, or flush to the host on a recessed court.
    const wall=h*(hills?1:.82),end=-back;
    if(lot){
      block(0,end+.023,2*w-.078,.042,-.016,wall,tint);
      block(0,end+.023,2*w-.078,.046,wall,wall+.013,cap);
    }
    const canopy=d>.45&&half>.48;
    const parking=!!park&&d>.67&&half>.575&&seed%3!==0;
    const cover=Math.min(.29,d*.34),span=Math.min(half-.094,gate+.122);
    if(canopy){
      // Veranda has a pale nosing, two short returns and an open entrance.
      // Keep the central path level for wheeled access.
      const top=.287+(seed%3)*.009,style=awnings[seed%4];
      block(0,cover*.5,span*2,cover,top,top+.023,hills?porch:style);
      block(0,cover-.009,span*2,.018,top-.025,top,cap);
      for(const side of [-1,1]){
        const u=side*(span-.042);
        block(u,cover-.052,.035,.037,.054,top,tint);
        block(u,cover-.052,.054,.054,.034,.054,recess);
        block(u,cover*.5,.09,cover-.03,.012,.034,tiles);
      }
      if(!hills)for(let i=-2;i<=2;i++)block(i*span*.34,cover*.5,.014,cover,top+.023,top+.03,porch);
      if(seed%4!==2)block(span-.041,cover-.028,.035,.018,top-.085,top-.046,lamp);
    }
    if(parking){
      const u=-gate-.117,v=(cover+d-.11)*.5;
      const x=cx-nz*u+nx*v,z=cz+nx*u+nz*v;
      park!(x,z,ground(x,z),Math.atan2(nx,nz)+.11);
    }
    for(const sign of [-1,1]){
      const mid=sign*(w+gate)/2,len=w-gate;
      const rail=!hills&&seed%3!==1;
      const low=rail?h*.51:h;
      block(mid,d-.031,len,.043,-.014,low,tint);
      block(mid,d-.031,len,.052,low,low+.012,cap);
      if(rail){
        block(mid,d-.031,len,.014,h,h+.012,iron);
        const bars=Math.min(8,Math.ceil(len/.071));
        for(let i=1;i<bars;i++)block(sign*(gate+len*i/bars),d-.031,.011,.014,low,h,iron);
      }
      for(const p of [gate+.035,w-.035]){
        block(sign*p,d-.034,.06,.061,-.01,h+.038,tint);
        block(sign*p,d-.034,.068,.068,h+.038,h+.055,cap);
      }
      const start=d-.045;
      block(sign*(w-.023),(start+end)*.5,.039,start-end,-.015,wall,tint);
      block(sign*(w-.023),(start+end)*.5,.046,start-end,wall,wall+.013,cap);
      if(sign===-1&&seed%3!==2)block(-gate-.035,d-.035,.043,.043,h+.055,h+.088,lamp);
      // Flush utility box and narrow fluted panel on masonry walls.
      if(!rail&&len>.41&&sign<0){
        block(sign*(gate+.151),d-.007,.098,.012,.042,.113,grate);
        block(sign*(gate+.151),d-.001,.079,.002,.083,.096,recess);
      }
      // Dark skirting, a small nameplate and an open, folded gate.
      block(mid,d-.018,len,.03,0,.036,plinth);
      if(sign===1)block(gate+.035,d-.003,.048,.006,.085,.112,brass);
      block(sign*(gate+.032),d-.07-Math.min(d*.26,.09),.018,Math.min(.18,d*.52),.019,h,iron);
      const inside=Math.max(gate+.068,canopy?span+.014:0,sign<0&&parking?gate+.20:0);
      const free=w-inside-.057;
      if(free<.07)continue;
      const bushes=Math.min(4,Math.max(1,Math.floor(free/.123)));
      for(let i=0;i<bushes;i++){
        const u=sign*(inside+free*(i+.5)/bushes);
        const v=d*((seed+i+(sign>0?1:0))%2?.38:.47);
        const top=.083+((seed+i*7)%4)*.026;
        const radius=Math.min(.23,free/bushes,d*.36);
        const green=leaves[(seed+i)%4];
        // A taller planted corner replaces a hedge segment. Its entire
        // crown stays inside the reserved bed, away from the gate and roof.
        if(i===0&&sign>0&&d>.59&&free>.37&&(gardens||seed%3===1)){
          const a=inside+free*.5,r=Math.min(.46,free*.96,d*.55);
          const trunk=gardens?.295:.236;
          block(a,d*.48,.038,.039,.012,trunk,plinth);
          block(a,d*.48,r,r,trunk-.052,trunk+.088,leaves[3],.82);
          block(a,d*.48,r*.82,r*.82,trunk+.088,trunk+.183,green,.52);
          if(gardens)block(a,d*.48,r*.4,r*.4,trunk+.183,trunk+.22,leaves[1],.36);
          break;
        }
        block(u,v,radius,radius,.012,top,green,.72);
        if(i===0&&d>.46&&len>.44)block(u,v,radius*.72,radius*.72,top,top+.06,green,.43);
        if(i>0&&(i+seed)%3===0)block(u,v,.044,.039,top-.003,top+.024,blossom[seed%2],.7);
      }
    }
    if(lot?.garden&&this.count-first<=76*8){
      // The back 0.39 scene units are reserved by PlotClearance.
      block(0,end+.199,w*2-.13,.285,-.016,.014,leaves[0]);
      block(w-.147,(end+.35)*.5,.154,back-.35,-.012,.018,tiles);
      block(.132-w,(end+.35)*.5,.141,back-.35,-.015,.093,leaves[3],.82);
      for(let i=0;i<4;i++){
        const u=(w-.21)*(i/1.5-1),top=.16+((i+seed)%3)*.048;
        block(u,end+.173,.208,.203,.014,top,leaves[(i+seed)%4],.74);
        if(i%2===0)block(u,end+.173,.089,.083,top,top+.031,blossom[(seed+i/2)%2],.82);
      }
    }
    if(this.count-first>85*8)throw new Error('Garden vertex budget exceeded');
    return true;
  }
  finish(){
    this.mesh.visible=!!this.count;
    this.mesh.geometry.setDrawRange(0,this.count/8*30);
    if(this.count)for(const attr of [this.position,this.color]){
      attr.clearUpdateRanges();attr.addUpdateRange(0,this.count*3);attr.needsUpdate=true;
    }
  }
}
