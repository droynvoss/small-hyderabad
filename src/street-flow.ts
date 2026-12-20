import {BusSpace, movingBuses, parkedBuses, terminalBuses, type Clearance} from './bus-clearance.ts';

type Slot=ReturnType<BusSpace['add']>;
export type StreetDriver={slot?:Slot; frame?:number; speed:number; shift:number; delay:number};

// Two alternating occupancy grids let an approaching vehicle see a leader
// even if the leader's mesh batch hasn't been updated yet. Only the visible
// patch participates. The rest of the city runs on the cheap road clock.
export class StreetFlow {
  hold?:import('./bus-clearance').CrossingHold;
  private prior=new BusSpace();
  private current=new BusSpace();
  private frame=0;

  get occupied(){return this.current;}

  begin(){
    const previous=this.current;
    this.current=this.prior;
    this.prior=previous;
    this.current.clear();
    this.frame++;
  }

  private obstacle(x:number,y:number,z:number,dx:number,dz:number,l:number,w:number){
    return movingBuses.first(x,y,z,dx,dz,l,w)??terminalBuses.first(x,y,z,dx,dz,l,w)
      ??parkedBuses.first(x,y,z,dx,dz,l,w)??this.current.first(x,y,z,dx,dz,l,w)
      ??this.prior.first(x,y,z,dx,dz,l,w);
  }

  // Withhold only the untravelled portion of this tick. A queue never
  // accrues a catch-up jump, even if the tab was running at a low FPS.
  advance(d:StreetDriver,step:number,dt:number){
    if(d.frame!==this.frame-1||!d.slot){
      d.slot=undefined;
      d.shift=0;
      d.speed=1;
      return step;
    }
    const {x,y,z,dx,dz,l,w}=d.slot;
    d.slot.active=false;
    const lead=this.obstacle(x+dx*.37,y,z+dz*.37,dx,dz,l+.36,w);
    const gap=lead&&(lead.x-x)*dx+(lead.z-z)*dz>0?(lead.x-x)*dx+(lead.z-z)*dz-l
      -lead.l*Math.abs(lead.dx*dx+lead.dz*dz)-lead.w*Math.abs(lead.dx*dz-lead.dz*dx):1;
    const target=Math.max(0,Math.min(1,(gap-.06)*1.7));
    d.speed=Math.min(target,d.speed+dt*1.35);
    const move=Math.min(.13,step*d.speed);
    d.delay+=step-move;
    return move;
  }

  place(d:StreetDriver,x:number,y:number,z:number,dx:number,dz:number,l:number,w:number,
        lane:number,width:number,dt:number,clearance?:Clearance){
    if(this.hold?.(x,z,dx,dz,l,!d.slot))return false;
    const margin=Math.max(0,width*.5-w-.012);
    const outside=Math.max(0,margin-lane);
    const inside=lane>0?Math.max(0,lane-w):margin;
    const look=this.obstacle(x+dx*.33,y,z+dz*.33,dx,dz,l+.32,w);
    const oncoming=look&&look.dx*dx+look.dz*dz<-.4;
    const target=oncoming?outside:0;
    const delta=.42*dt;
    let shift=Math.max(-inside,Math.min(outside,d.shift+Math.max(-delta,Math.min(delta,target-d.shift))));
    // Keep the entire body clear of façades, including the overhang on bends.
    // Prefer the original lane and only steer within the painted carriageway.
    const tip=Math.max(0,l-w*.5);
    for(let attempt=0;attempt<4;attempt++){
      if(attempt===1){
        if(shift===d.shift)continue;
        shift=d.shift;
      }
      if(attempt>=2){
        const limit=attempt===2?outside:-inside;
        shift=d.slot?d.shift+Math.max(-delta,Math.min(delta,limit-d.shift)):limit;
      }
      const u=x+shift*dz,v=z-shift*dx;
      if(this.obstacle(u,y,v,dx,dz,l,w))continue;
      if(clearance&&(clearance(u,v,y,w)<w||clearance(u+dx*tip,v+dz*tip,y,w)<w||
         clearance(u-dx*tip,v-dz*tip,y,w)<w))continue;
      d.shift=shift;
      d.frame=this.frame;
      d.slot=this.current.add(u,y,v,dx,dz,l,w);
      return true;
    }
    return false;
  }
}
