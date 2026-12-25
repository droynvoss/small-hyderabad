import { exterior, frame, type Point3, type Ring, type SiteArt } from './site-model-kit';

export type Wall = ReturnType<typeof walls>[number];

export function walls(art:SiteArt,outline:Ring,inward=false) {
  const ring=exterior(outline);
  const sign=(inward?-1:1)*Math.sign(ring.reduce((area,[x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return area+(x-ring[0][0])*(v-ring[0][1])-(z-ring[0][1])*(u-ring[0][0]);
  },0));
  return ring.map(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    const length=Math.hypot(u-x,v-z);
    const nx=(v-z)/length*sign,nz=(x-u)/length*sign;
    const point=(t:number,y:number,offset=0):Point3=>[x+(u-x)*t+nx*offset,y,z+(v-z)*t+nz*offset];
    // Keep track of shallow trim on this wall only. A neighbouring wing or a
    // deep canopy must never pull lettering off its mounting surface.
    let relief:number[]|undefined;
    let finishes:string[]|undefined;
    let captions:Point3[][]|undefined;
    // Keep stacked captions inside their fascia. Work on the same vertices
    // as mount() so subsequent trim still moves both rows out with the wall.
    const reserve=(row:Point3[])=>{
      const [a,b,c]=row;
      const along=(p:Point3)=>((p[0]-a[0])*(u-x)+(p[2]-a[2])*(v-z))/length*(-sign);
      for(const other of captions??[]){
        const [l,r,h]=other;
        if(a[1]>=h[1]||l[1]>=c[1]||along(r)<=0||along(l)>=along(b))continue;
        const dx=(along(l)+along(r)-along(b))*.5,dy=(l[1]+h[1]-a[1]-c[1])*.5;
        if(Math.abs(dy)*along(b)>=Math.abs(dx)*(c[1]-a[1])&&Math.abs(dy)>.005){
          const [bottom,top]=dy>0?[row,other]:[other,row];
          const seam=(bottom[2][1]+top[0][1])*.5;
          if(seam-bottom[0][1]<.018||top[2][1]-seam<.018)continue;
          bottom[2][1]=seam-.004;
          top[0][1]=top[1][1]=seam+.004;
        }else if(Math.abs(dx)>.005){
          const [left,right]=dx>0?[row,other]:[other,row];
          const trim=(along(left[1])-along(right[0]))*.5+.006;
          if(trim>=Math.min(along(left[1])-along(left[0]),along(right[1])-along(right[0]))*.8)continue;
          for(const p of [left[1],right[0],right[2]]){
            const delta=(p===left[1]?sign:-sign)*trim/length;
            p[0]+=(u-x)*delta;
            p[2]+=(v-z)*delta;
          }
        }
      }
      (captions??=[]).push(row);
    };
    type Mount=(a:number,b:number,low:number,high:number,depth:number,color:string)=>void;
    let mounts:Mount[]|undefined;
    const project=(a:number,b:number,low:number,high:number,depth:number,color:string)=>{
      if(depth<.018||depth>.26)return;
      (relief??=[]).push(a,b,low,high,depth);
      (finishes??=[]).push(color);
      if(mounts)for(const update of mounts)update(a,b,low,high,depth,color);
    };
    const mount=(update:Mount)=>{
      if(relief)for(let j=0;j<relief.length;j+=5)
        update(relief[j],relief[j+1],relief[j+2],relief[j+3],relief[j+4],finishes![j/5]);
      (mounts??=[]).push(update);
    };
    const panel=(start:number,end:number,low:number,high:number,color:string,
      finish:'solid'|'glass'|'metal'|'lamp'|'floodlit'|'window-light'='solid',depth=.012)=>{
      if(end<=start||high<=low)return;
      project(start,end,low,high,depth,color);
      const face=[point(start,low,depth),point(start,high,depth),point(end,high,depth),point(end,low,depth)];
      art.surface(sign>0?face:face.reverse(),color,finish);
    };
    const ledge=(start:number,end:number,low:number,high:number,depth:number,color:string)=>{
      if(end<=start||high<=low)return;
      project(start,end,low,high,depth,color);
      const a=point(start,low),b=point(start,high),c=point(end,high),d=point(end,low);
      const outerA=point(start,low,depth),outerB=point(start,high,depth);
      const outerC=point(end,high,depth),outerD=point(end,low,depth);
      const front=[outerA,outerB,outerC,outerD];
      art.surfaces([
        sign>0?front:front.reverse(),[b,outerB,outerC,c],[a,d,outerD,outerA],
        [a,outerA,outerB,b],[d,c,outerC,outerD],
      ],color);
    };
    return {art,length,nx,nz,textDirection:-sign,point,panel,ledge,mount,reserve};
  }).filter(face=>face.length>.035);
}

export function edgeFacing(faces:Wall[],dx:number,dz:number) {
  return faces.reduce((best,face)=>{
    const score=(edge:Wall)=>Math.max(0,edge.nx*dx+edge.nz*dz)*edge.length;
    return score(face)>score(best)?face:best;
  });
}

export function word(face:Wall,caption:string,t:number,y:number,cell:number,color:string,vertical=false,depth=.024,finish:'solid'|'lamp'='solid') {
  placeSign(face,caption,t,y,(caption.length*4-1)*cell,5*cell,color,vertical,depth,finish);
}

// A building sign is sized to the available cladding or pediment, independently
// of the number of letters in its fallback caption.
export function facadeMark(face:Wall,caption:string,t:number,y:number,width:number,height:number,
  depth:number,color:string,lit=true,logo?:string|null){
  placeSign(face,caption,t,y,width,height,color,false,depth,lit?'lamp':'solid',logo);
}

// Keep a property or branch name beside its emblem. Use one wall interval
// for both so the order stays readable even on reversed footprints.
export function namedMark(face:Wall,mark:string,name:string,t:number,y:number,width:number,height:number,
  depth:number,ink:string,aspect=1){
  const span=Math.min(width,2*Math.min(t,1-t)*face.length);
  if(span<=0)return;
  const w=Math.min(height*aspect,span*.35),gap=Math.min(height*.20,span*.055);
  const dir=face.textDirection/face.length;
  facadeMark(face,mark,t-(span-w)*dir/2,y,w,height,depth,ink);
  facadeMark(face,name,t+(w+gap)*dir/2,y,span-w-gap,Math.min(height*.72,(span-w-gap)*1.42/name.length),depth,ink,true,null);
}

function placeSign(face:Wall,caption:string,t:number,y:number,width:number,height:number,color:string,
  vertical:boolean,depth:number,finish:'solid'|'lamp',logo?:string|null){
  if(!caption.trim()||width<=0||height<=0)return;
  const room=face.length*Math.min(t,1-t);
  if(room<=0)return;
  const halfWidth=Math.min(width*.5,vertical?Infinity:room);
  const halfHeight=Math.min(height*.5,vertical?room:Infinity);
  const at=(u:number,v:number)=>face.point(t+(vertical?-v:u)*face.textDirection/face.length,y+(vertical?u:v),depth);
  const corners=[at(-halfWidth,-halfHeight),at(halfWidth,-halfHeight),at(-halfWidth,halfHeight)];
  const across=(vertical?halfHeight:halfWidth)/face.length,rise=vertical?halfWidth:halfHeight;
  const sign={caption,logo,color,lit:finish==='lamp',backing:undefined as string|undefined,
    a:corners[0],b:corners[1],c:corners[2]};
  let offset=depth,back=0;
  face.mount((a,b,low,high,projection,paint)=>{
    // Use the broad fascia under the letters, never an individual mullion.
    if(projection>=back&&projection<=depth+.15&&a<=t-across*.55&&b>=t+across*.55&&
        low<=y-rise*.55&&high>=y+rise*.55){
      sign.backing=paint;
      back=projection;
    }
    if(projection<offset-.002||projection>depth+.15||a>=t+across||b<=t-across||low>=y+rise||high<=y-rise)return;
    const next=projection+.008;
    for(const p of corners){
      p[0]+=face.nx*(next-offset);
      p[2]+=face.nz*(next-offset);
    }
    offset=next;
  });
  if(!vertical)face.reserve(corners);
  (face.art.signs??=[]).push(sign);
}

export function roofEdge(art:SiteArt,outline:Ring,top:number,color:string,width=.075) {
  const ring=exterior(outline);
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    art.beam([x,top,z],[u,top,v],width,color);
  }
}

export function equipment(art:SiteArt, f:ReturnType<typeof frame>,u:number,v:number,w:number,d:number,y:number,h=.19) {
  art.box(...f.at(u,v),w,d,h,y,'#9c9e95',f.angle);
  art.box(...f.at(u,v),w*.9,d*.83,.026,y+h,'#626e70',f.angle,'metal');
  const count=Math.max(4,Math.round(w/.19));
  for(let i=0;i<count;i++){
    art.box(...f.at(u+w*(i+.5-count/2)/count,v),.038,d*.82,.029,y+h+.026,'#afb0a4',f.angle,'metal');
  }
}

export function poleLight(art:SiteArt,x:number,z:number,h=.55) {
  const low=art.floor(x,z);
  art.cylinder(x,z,.027,h,low,'#727971',7,.019);
  art.lamp(x,z,low+h);
}
