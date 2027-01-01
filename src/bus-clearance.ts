// World units are 10 m. Index only the current viewport's moving vehicles.
// A two-unit cell covers the combined half diagonals of any two bus bodies.
// The two active street grids are rebuilt every tick. Reuse their buckets
// and keep the full cell key on each slot so hash collisions remain harmless.
const bucket=(key:number)=>((key>>>16)*173+key)&4095;
type Slot={key:number;active:boolean;x:number;y:number;z:number;dx:number;dz:number;l:number;w:number;velocity:number;next?:Slot};

export class BusSpace {
  private cells=new Array<Slot|undefined>(4096);
  private extent=0;
  private west=Infinity;
  private east=-Infinity;
  private north=Infinity;
  private south=-Infinity;
  private pool:Slot[]=[];
  private count=0;

  clear(){
    for(let i=0;i<this.count;i++)this.cells[bucket(this.pool[i].key)]=undefined;
    this.extent=0;
    this.west=this.north=Infinity;
    this.east=this.south=-Infinity;
    this.count=0;
  }

  add(x:number,y:number,z:number,dx:number,dz:number,l:number,w:number,velocity=0){
    const key=Math.floor(x/2)*65536+Math.floor(z/2);
    const index=bucket(key);
    const slot=this.pool[this.count]??={key,active:true,x,y,z,dx,dz,l,w,velocity};
    slot.key=key;
    this.extent=Math.max(this.extent,l+w);
    this.west=Math.min(this.west,x);this.east=Math.max(this.east,x);
    this.north=Math.min(this.north,z);this.south=Math.max(this.south,z);
    slot.active=true;
    this.count++;
    slot.x=x;slot.y=y;slot.z=z;slot.dx=dx;slot.dz=dz;slot.l=l;slot.w=w;slot.velocity=velocity;
    slot.next=this.cells[index];
    this.cells[index]=slot;
    return slot;
  }

  blocked(x:number,y:number,z:number,dx:number,dz:number,l:number,w:number){
    return !!this.first(x,y,z,dx,dz,l,w);
  }

  first(x:number,y:number,z:number,dx:number,dz:number,l:number,w:number,trim=0,nearest=false){
    if(!this.count)return;
    let result:Slot|undefined,front=Infinity;
    // The sum of half-length and half-width bounds a rotated body on
    // either axis. Preserve the original two-unit cutoff and visit order.
    const reach=Math.min(2,l+w+this.extent+Math.max(0,-trim));
    if(x+reach<this.west||x-reach>this.east||z+reach<this.north||z-reach>this.south)return;
    const end=Math.floor((x+reach)/2)*65536,lo=Math.floor((z-reach)/2),hi=Math.floor((z+reach)/2);
    for(let i=Math.floor((x-reach)/2)*65536;i<=end;i+=65536)for(let j=i+lo;j<=i+hi;j++){
      for(let b=this.cells[bucket(j)];b;b=b.next){
        if(b.key!==j||!b.active)continue;
        const u=x-b.x,v=z-b.z;
        if(Math.abs(y-b.y)>.39||u*u+v*v>4)continue;
        // Separating axes of both rectangles. Parallel lanes may pass
        // side by side, while crossing turns must clear the entire body.
        const length=b.l-trim,c=Math.abs(dx*b.dx+dz*b.dz),s=Math.abs(dx*b.dz-dz*b.dx);
        if(Math.abs(u*dx+v*dz)<l+c*length+s*b.w&&Math.abs(u*dz-v*dx)<w+s*length+c*b.w&&
           Math.abs(u*b.dx+v*b.dz)<length+c*l+s*w&&Math.abs(u*b.dz-v*b.dx)<b.w+s*l+c*w){
          if(!nearest)return b;
          // Compare bumpers, not centres, so a long truck counts before
          // the scooter beside its cab, independent of fleet submission order.
          const gap=-u*dx-v*dz-c*length-s*b.w;
          if(gap<front){front=gap;result=b;}
        }
      }
    }
    return result;
  }
}

export const parkedBuses=new BusSpace();
const bays=new Set<string>();
export function reserveBay(x:number,y:number,z:number,turn:number){
  // Detail groups can be evicted and rebuilt. A bay is only registered once.
  const key=x+','+z;
  if(bays.has(key))return;
  bays.add(key);
  parkedBuses.add(x,y,z,Math.cos(turn),Math.sin(turn),.59,.16);
}

export const movingBuses=new BusSpace();
export const terminalBuses=new BusSpace();

export type BusPose={pull?:number;x:number;y:number;z:number;dx:number;dz:number;pitch:number};
export type Driver=BusPose&{time:number;rate:number;lane:number;half:number;slot?:Slot};
export type Clearance=(x:number,z:number,y:number,r:number)=>number;

export function reserveDriver(driver:Driver){
  const {x,y,z,dx,dz,half}=driver;
  driver.slot=movingBuses.add(x,y,z,dx,dz,half+.09,.14);
}

export type CrossingHold=(x:number,z:number,dx:number,dz:number,half:number,newcomer:boolean,y?:number)=>boolean;

export function busFits(p:BusPose,half:number,clearance:Clearance){
  const {x,y,z,dx,dz}=p;
  return !terminalBuses.blocked(x,y,z,dx,dz,half+.09,.14)&&!parkedBuses.blocked(x,y,z,dx,dz,half+.04,.145)&&
    clearance(x,z,y,.15)>=.15&&clearance(x+dx*.45,z+dz*.45,y,.15)>=.15&&clearance(x-dx*.45,z-dz*.45,y,.15)>=.15;
}

// Every vehicle starts the frame occupying its old position. Replace that
// reservation only after a safe step, independent of pin or selection order.
// Time follows the timetable more slowly in a queue, so even a delayed trip
// must finish its stop sequence before it leaves the scene.
export function advanceBus(d:Driver,dt:number,elapsed:number,read:(time:number)=>BusPose|undefined,clearance:Clearance,street?:BusSpace,hold?:CrossingHold){
  if(d.slot)d.slot.active=false;
  const {x,y,z,dx,dz,half}=d;
  const ahead=movingBuses.first(x+.35*dx,y,z+.35*dz,dx,dz,half+.36,.14)
    ??street?.first(x+.35*dx,y,z+.35*dz,dx,dz,half+.36,.14);
  const alignment=ahead?dx*ahead.dx+dz*ahead.dz:0;
  let rate=elapsed>d.time+dt+.1?1.12:1;
  if(ahead&&alignment>.65){
    const gap=(ahead.x-x)*dx+(ahead.z-z)*dz-half-ahead.l;
    rate=Math.min(rate,Math.max(.08,(gap-.09)*1.6));
  }
  d.rate=Math.max(d.rate-dt*2,Math.min(rate,d.rate+dt*.85));
  const next=Math.min(elapsed,d.time+dt*d.rate);
  const p=read(next);
  if(!p)return false;
  if(hold?.(p.x,p.z,p.dx,p.dz,half,false,p.y)){
    d.rate=0;
    reserveDriver(d);
    return true;
  }
  // Give opposing vehicles room on the side away from the conflict.
  const opposing=ahead&&alignment<.55;
  const side=ahead?(ahead.x-x)*dz-(ahead.z-z)*dx:0;
  const bias=opposing?(side>.08?-.38:.38):(p.pull??0);
  const lane=d.lane+Math.min(.22*dt,Math.max(-.16*dt,bias-d.lane));
  const u=p.x,v=p.z;
  const fits=(shift:number)=>{
    p.x=u+shift*p.dz;p.z=v-shift*p.dx;
    // Let a leader use some of the extra headway behind it to
    // clear a corner. Never relax the dimensions of either model.
    const other=movingBuses.first(p.x,p.y,p.z,p.dx,p.dz,half+.09,.14);
    if(other&&((other.x-x)*dx+(other.z-z)*dz>=0||
      movingBuses.first(p.x,p.y,p.z,p.dx,p.dz,half+.01,.14,.08)))return false;
    // Street traffic submits after the bus layer. Protect its last pose
    // until the driver ahead has actually cleared this lane.
    if(street?.blocked(p.x,p.y,p.z,p.dx,p.dz,half+.09,.14))return false;
    return busFits(p,half,clearance);
  };
  if(fits(lane)||lane!==d.lane&&fits(d.lane)){
    d.lane=(p.x-u)*p.dz-(p.z-v)*p.dx;
    d.x=p.x;d.z=p.z;d.y=p.y;d.dx=p.dx;d.dz=p.dz;d.pitch=p.pitch;
    d.time=next;
  }else{
    d.rate=0;
    // Two vehicles already nose-to-nose must be able to edge left
    // without moving forward into one another.
    const other=movingBuses.first(p.x,p.y,p.z,p.dx,p.dz,half+.09,.14)
      ??street?.first(p.x,p.y,p.z,p.dx,p.dz,half+.09,.14);
    // A bus leaving a kerb stop can run out of road before a forward
    // step can also undo its lateral offset. Ease back into the cleared
    // path in place, checking the full body and adjacent traffic as usual.
    const returning=!other&&Math.abs(d.lane)>.0001;
    if(returning||other&&other.dx*dx+other.dz*dz<.55){
      const sign=other&&((other.x-x)*dz-(other.z-z)*dx>.05)?-1:1;
      const slide=returning?-Math.sign(d.lane)*Math.min(.2*dt,Math.abs(d.lane)):
        sign*Math.min(.2*dt,.38-sign*d.lane);
      const ax=x+slide*dz,az=z-slide*dx;
      if(!movingBuses.blocked(ax,y,az,dx,dz,half+.09,.14)&&!street?.blocked(ax,y,az,dx,dz,half+.09,.14)&&busFits({...d,x:ax,z:az},half,clearance)){
        d.x=ax;d.z=az;d.lane+=slide;
      }
    }
  }
  reserveDriver(d);
  return true;
}
