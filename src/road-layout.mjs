const roadWidth={motorway:1.42,trunk:1.12,primary:1.08,secondary:.87,tertiary:.72,unclassified:.54,residential:.54,service:.41,footway:.18,cycleway:.24,path:.17,track:.25};
const kind=road=>road.k?.endsWith('_link')?road.k.slice(0,-5):road.k??'residential';
export const pavementWidth=road=>road.pavement??(roadWidth[kind(road)]??.54)*(road.k?.endsWith('_link')?.86:1);
export const isMainRoad=road=>/^(motorway|trunk|primary|secondary|tertiary)$/.test(kind(road));

/** A clipped map source can contain the same edge on two roads or in two tiles. */
export function uniqueRoadEdges(roads) {
  const levels=new Map(),result=[];
  for(const road of roads){
    const {p,k,y=0}=road;
    // The same strip can arrive both as a neighbourhood street and as
    // its access road. Distinct levels must remain independent.
    const surface=k==='service'?'residential':k;
    const layer=surface+':'+y;
    let seen=levels.get(layer);
    if(!seen)levels.set(layer,seen=new Set());
    let start=0,previous=p.length>1?key(p[0]):'';
    for(let i=1;i<p.length;i++){
      const a=previous,b=key(p[i]);
      previous=b;
      const id=a<b?a+'>'+b:b+'>'+a;
      if(a===b||seen.has(id)){
        if(i-start>1)result.push({...road,p:p.slice(start,i)});
        start=i;
      }else seen.add(id);
    }
    if(!start&&p.length>1)result.push(road);
    else if(p.length-start>1)result.push({...road,p:p.slice(start)});
  }
  return result;
}

/** Shared vertices keep painted dashes clear of at-grade turns and crossings. */
export function roadJunctions(roads) {
  const nodes=new Map(),junctions=new Map(),cellSize=2;
  const cell=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
  for(const road of roads){
    if(road.k==='path'||road.k==='cycleway'||road.k==='footway')continue;
    const level=grade(road),width=pavementWidth(road);
    let previous,current=road.p[0]&&key(road.p[0]);
    for(let i=0;i<road.p.length;i++){
      const point=road.p[i],id=level+':'+current;
      const next=i+1<road.p.length?key(road.p[i+1]):undefined;
      let node=nodes.get(id);
      if(!node)nodes.set(id,node={point,level,branches:new Set(),width:0});
      node.width=Math.max(node.width,width);
      if(previous!==undefined)node.branches.add(previous);
      if(next!==undefined)node.branches.add(next);
      previous=current;
      current=next;
    }
  }
  for(const node of nodes.values()){
    if(node.branches.size<3)continue;
    const id=cell(...node.point),list=junctions.get(id);
    if(list)list.push(node);else junctions.set(id,[node]);
  }
  return (x,z,road)=>{
    const gx=Math.floor(x/cellSize),gz=Math.floor(z/cellSize),level=grade(road);
    for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
      const candidates=junctions.get((gx+dx)+','+(gz+dz));
      if(!candidates)continue;
      for(const node of candidates){
        if(node.level===level&&Math.hypot(x-node.point[0],z-node.point[1])<node.width*.65+.11)
          return true;
      }
    }
    return false;
  };
}

// A slip and its parent carriageway share asphalt at the nose. Treating
// their converging centrelines as a median pinches both complete ways.
// Keep independent roads, opposing traffic and separate decks in the fit.
function sharedTaper(a,b){
  if(a.y||b.y||a.k===b.k)return false;
  if(a.k!==b.k+'_link'&&b.k!==a.k+'_link')return false;
  const p=a.p,q=b.p;
  return (p[0][0]===q[0][0]&&p[0][1]===q[0][1])||
    (p.at(-1)[0]===q.at(-1)[0]&&p.at(-1)[1]===q.at(-1)[1]);
}

/** Leave a visible median where the source has two long, closely spaced carriageways. */
export function fitParallelRoads(roads) {
  // Each segment extends at most two units from its midpoint. Bucket only
  // its centre, then query the surrounding cells rather than copying every
  // edge to all the cells touched by its padded bounds.
  const index=new Map(),segments=new Map(),cellSize=4;
  for(const road of roads){
    if(!isMainRoad(road)||road.pavement)continue;
    const list=[];
    segments.set(road,list);
    for(let i=1;i<road.p.length;i++){
      const [x,z]=road.p[i-1],[u,v]=road.p[i];
      const length=Math.hypot(u-x,v-z);
      if(length<.06)continue;
      const count=Math.ceil(length/4),dx=(u-x)/length,dz=(v-z)/length,step=length/count;
      for(let j=0;j<count;j++){
        const ax=x+j*step*dx,az=z+j*step*dz;
        const edge={road,x:ax,z:az,dx,dz,length:step};
        list.push(edge);
        const a=Math.floor((ax+dx*step*.5)/cellSize),b=Math.floor((az+dz*step*.5)/cellSize);
        let column=index.get(a);
        if(!column)index.set(a,column=new Map());
        const bucket=column.get(b);
        if(bucket)bucket.push(edge);else column.set(b,[edge]);
      }
    }
  }
  const widths=new WeakMap();
  for(const [road,list] of segments){
    const width=pavementWidth(road),level=grade(road);
    const reach=Math.hypot(2,(width+roadWidth.motorway)/2);
    let matched=0,total=0,spacing=0,previous=width,tightest=width;
    for(const edge of list){
      total+=edge.length;
      const x=edge.x+edge.dx*edge.length*.5,z=edge.z+edge.dz*edge.length*.5;
      let closest=width;
      const east=Math.floor((x+reach)/cellSize),south=Math.floor((z+reach)/cellSize);
      for(let a=Math.floor((x-reach)/cellSize);a<=east;a++){
        const column=index.get(a);
        if(!column)continue;
        for(let b=Math.floor((z-reach)/cellSize);b<=south;b++){
          const bucket=column.get(b);
          if(!bucket)continue;
          for(const other of bucket){
            if(other.road===road||grade(other.road)!==level)continue;
            const alignment=edge.dx*other.dx+edge.dz*other.dz;
            if(Math.abs(alignment)<.992)continue;
            const ox=x-other.x,oz=z-other.z,along=ox*other.dx+oz*other.dz;
            if(along<0||along>other.length)continue;
            const distance=Math.abs(ox*other.dz-oz*other.dx);
            if(distance<=.24)continue;
            const combined=width+pavementWidth(other.road);
            if(distance*2>=combined||(alignment>0&&sharedTaper(road,other.road)))continue;
            closest=Math.min(closest,distance*2*width/combined);
          }
        }
      }
      if(closest<width){
        matched+=edge.length;
        spacing+=closest*edge.length;
        // Require two adjacent samples before a pinch can narrow the pair.
        tightest=Math.min(tightest,Math.max(previous,closest));
      }
      previous=closest;
    }
    // Allow long paired stretches even when the road continues past the divider.
    if(matched>=3&&(matched>=total*.65||(matched>=30&&matched>=total*.42))){
      const target=Math.min(spacing/matched-.075,tightest-.035);
      // A short pinch at a slip road must not squeeze the entire boulevard.
      widths.set(road,Math.max(.36,width*.42,spacing/matched*.78,target));
    }
  }
  const fitted=road=>widths.get(road)??pavementWidth(road);
  // Use the existing spatial buckets before releasing them. A slip can
  // meet the middle of a long through segment, even across batch borders.
  const linkMouths=new WeakMap();
  for(const [road,list] of segments){
    if(!road.k.endsWith('_link')||road.y||road.profile||road.mergeAt||!list.length)continue;
    for(const [x,z] of [road.p[0],road.p.at(-1)]){
      const i=Math.floor(x/cellSize),j=Math.floor(z/cellSize);
      let best=.115,host;
      for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
        const bucket=index.get(a)?.get(b);
        if(!bucket)continue;
        for(const e of bucket){
          const r=e.road;
          if(r.y||r.profile||r.k.endsWith('_link'))continue;
          const u=x-e.x,v=z-e.z,along=u*e.dx+v*e.dz;
          if(along<-.01||along>e.length+.01)continue;
          const distance=Math.abs(u*e.dz-v*e.dx);
          if(distance>=best)continue;
          best=distance;host=r;
        }
      }
      if(!host)continue;
      // Fit both the asphalt cap and its shoulder inside the through lane.
      // The nominal width stays intact for routing and vehicle positioning.
      const scale=Math.min(1,Math.max(.28,(fitted(host)-2*best-.09)/(fitted(road)+.123)));
      const mouths=linkMouths.get(road)??[];
      mouths.push({x,z,scale,kind:host.k});
      linkMouths.set(road,mouths);
    }
  }
  return Object.assign(fitted,{linkMouths,corners:streetCorners(segments,fitted)});
}

// Treat two equal-width ways that form a bend as one continuous strip.
// Store only the exceptional corners. Shared points can belong to either
// end of either way, so the renderer chooses the sign of the bisector.
function streetCorners(segments,width){
  const ends=new Map(),corners=new WeakMap();
  for(const [road,list] of segments){
    if(road.y||road.profile||!list.length)continue;
    for(const atStart of [true,false]){
      const point=road.p[atStart?0:road.p.length-1],id=roadVertexKey(point);
      if(ends.get(id)===null)continue;
      const edge=atStart?list[0]:list.at(-1),dir=atStart?1:-1;
      const arm={point,road,x:dir*edge.dx,z:dir*edge.dz,length:edge.length};
      const pair=ends.get(id);
      if(!pair)ends.set(id,[arm]);
      else if(pair.length===1)pair.push(arm);
      else ends.set(id,null);
    }
  }
  for(const pair of ends.values()){
    if(pair?.length!==2)continue;
    const [a,b]=pair;
    if(a.road.k!==b.road.k||a.road.k.endsWith('_link')||width(a.road)!==width(b.road))continue;
    const dot=a.x*b.x+a.z*b.z;
    // Avoid extending hairpins or folding a kerb back over a short stub.
    if(dot<-.97||dot>.25||Math.min(a.length,b.length)<width(a.road)*.5+.4)continue;
    const sin=Math.sqrt(1-dot*dot);
    const normal=[(a.x+b.x)/sin,(a.z+b.z)/sin];
    corners.set(a.point,normal);
    corners.set(b.point,normal);
  }
  return corners;
}

// Survey coordinates already have two decimals. Use compact integer keys
// without formatting every vertex. Preserve toFixed rounding (including
// negative values that round to -0.00) for hand-drawn connections.
const hundredths=value=>{
  const scaled=Math.round(value*100);
  if(scaled/100===value)return scaled;
  const rounded=Math.round(Number(value.toFixed(2))*100);
  return rounded===0&&value<0?'-0':rounded;
};
const key=([x,z])=>hundredths(x)+','+hundredths(z);

// Split points use the same precision. Pack local coordinates into one exact
// integer Map key, with a string fallback outside the map and for signed zero.
export function roadVertexKey([x,z]){
  const a=hundredths(x),b=hundredths(z);
  return typeof a==='number'&&typeof b==='number'&&Math.abs(a)<1e6&&Math.abs(b)<1e6
    ?a*2e6+b:a+','+b;
}
const grade=road=>road.y??0;
const smooth=(value,max)=>{
  const t=Math.max(0,Math.min(1,value/max));
  return t*t*(3-2*t);
};

/** Add bounded quadratic fillets while retaining the surveyed endpoints and their tangents. */
export function smoothRoad(points,width) {
  const clean=[];
  for(const p of points)if(!clean.length||Math.hypot(p[0]-clean.at(-1)[0],p[1]-clean.at(-1)[1])>.002)clean.push(p);
  if(clean.length<3)return clean;
  const result=[clean[0]];
  for(let i=1;i<clean.length-1;i++){
    const [ax,az]=clean[i-1],[x,z]=clean[i],[bx,bz]=clean[i+1];
    const al=Math.hypot(x-ax,z-az),bl=Math.hypot(bx-x,bz-z);
    const ux=(x-ax)/al,uz=(z-az)/al,vx=(bx-x)/bl,vz=(bz-z)/bl;
    const dot=ux*vx+uz*vz;
    const trim=Math.min(al*.31,bl*.31,width*(.50+.70*(1-dot)));
    if(dot>.9991||dot<-.75||trim<.048){result.push(clean[i]);continue;}
    const sx=x-ux*trim,sz=z-uz*trim,ex=x+vx*trim,ez=z+vz*trim;
    const steps=dot<.50?6:dot<.87?4:3;
    for(let j=0;j<=steps;j++){
      const t=j/steps,r=1-t;
      result.push([r*r*sx+2*r*t*x+t*t*ex,r*r*sz+2*r*t*z+t*t*ez]);
    }
  }
  result.push(clean.at(-1));
  return result;
}

function outward(road,end){
  const endIndex=end?road.p.length-1:0,[x,z]=road.p[endIndex];
  const [u,v]=road.p[endIndex+(end?-1:1)];
  const length=Math.hypot(u-x,v-z)||1;
  return {x,z,dx:(u-x)/length,dz:(v-z)/length,road};
}

export function createRoadGrades(roads) {
  const endpoints=new Map(),lowerKinds=new Map(),ramps=new Map(),byRoad=new WeakMap();
  for(const road of roads){
    const level=grade(road);
    if(level<=0||road.p.length<2)continue;
    if(level<=1){
      const lower=level-1;
      let kinds=lowerKinds.get(lower);
      if(!kinds)lowerKinds.set(lower,kinds=new Set());
      kinds.add(kind(road));
    }
    for(const end of [false,true]){
      const item=outward(road,end),id=key([item.x,item.z]);
      const branches=endpoints.get(id);
      if(branches)branches.push(item);else endpoints.set(id,[item]);
    }
  }
  for(const road of roads){
    if(road.p.length<2||!lowerKinds.get(grade(road))?.has(kind(road)))continue;
    for(const end of [false,true]){
      const id=key(end?road.p.at(-1):road.p[0]);
      const branches=endpoints.get(id);
      if(branches)branches.push(outward(road,end));
    }
  }
  const cellSize=12;
  const cell=(x,z)=>Math.floor(x/cellSize)+','+Math.floor(z/cellSize);
  for(const branches of endpoints.values())for(const branch of branches){
    const level=grade(branch.road);
    if(level<=0)continue;
    const lower=branches.filter(other=>kind(other.road)===kind(branch.road)&&grade(other.road)===level-1&&
      branch.dx*other.dx+branch.dz*other.dz<-.76);
    if(lower.length!==1)continue;
    const id=cell(branch.x,branch.z),list=ramps.get(id);
    if(list)list.push(branch);else ramps.set(id,[branch]);
  }

  return (x,z,road)=>{
    const level=grade(road);
    if(level<=0)return 0;
    let linked=byRoad.get(road);
    if(!linked){
      linked=[];
      const visited=new Set();
      for(const [u,v] of road.p){
        const gx=Math.floor(u/cellSize),gz=Math.floor(v/cellSize);
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const id=(gx+i)+','+(gz+j);
          if(visited.has(id))continue;visited.add(id);
          for(const ref of ramps.get(id)??[]){
            if(kind(ref.road)!==kind(road)||grade(ref.road)!==level)continue;
            if(road.p.some(([a,b])=>{
              const dx=a-ref.x,dz=b-ref.z,along=dx*ref.dx+dz*ref.dz;
              return along>=-.1&&along<9.1&&Math.abs(dx*ref.dz-dz*ref.dx)<.32;
            }))linked.push(ref);
          }
        }
      }
      byRoad.set(road,linked);
    }
    let value=level;
    for(const ref of linked)value=Math.min(value,level-1+smooth(Math.hypot(x-ref.x,z-ref.z),8.4));
    // Blend into the higher central spans, including when a bus leg only
    // carries a short slice of the road. Decks, parapets and wheels share it.
    if(level===1&&road.k==='primary'&&x>60&&x<116&&z>-48&&z<-27){
      return value*(.54+.24*smooth(Math.min(x-60,116-x),13));
    }
    if(level===1&&road.k==='motorway'&&x>-498&&x<-452&&z>686&&z<704){
      return value*(.54+.32*smooth(Math.min(x+498,-452-x),12));
    }
    return value*.54;
  };
}
