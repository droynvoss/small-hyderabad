import type { Road } from './region';

function starts(road:Road,x:number,z:number){
  return road.p[0][0]===x&&road.p[0][1]===z;
}

function ends(road:Road,x:number,z:number){
  const last=road.p.at(-1)!;
  return last[0]===x&&last[1]===z;
}

function bakeryLine(road:Road){
  if(road.k!=='secondary'||road.y||road.oneway)return false;
  return road.p.every(([x,z])=>x>=775.22&&x<=889.55&&Math.abs(z+936.45-(x-800)*.6)<.8);
}

export function retailVerge(road:Road){
  return bakeryLine(road)||(road.k==='residential'&&starts(road,820.61,-949.15));
}

// Construct trips only when the district loads. The local Fifth Avenue is
// absent from the citywide traffic graph. Return via the next parallel road
// instead of reversing at the storefronts or jumping across a block.
export function sainikpuriTrips(local:Road[],edges:Road[],west:Road[],cut:(road:Road)=>unknown){
  const roads:Road[]=[],routes:number[][]=[],feeds:number[][]=[];
  const lane=local.find(r=>r.k==='residential'&&starts(r,820.61,-949.15)&&ends(r,820.47,-924.21));
  const back=edges.find(r=>r.k==='tertiary'&&starts(r,813.27,-947.91)&&ends(r,813.87,-928.3));
  const north=edges.find(r=>r.k==='tertiary'&&ends(r,813.27,-947.91)&&r.p.some(([x,z])=>x===822.87&&z===-949.56));
  const south=edges.find(r=>bakeryLine(r)&&ends(r,813.87,-928.3));
  if(lane&&back&&north&&south&&![lane,back,north,south].some(cut)){
    // Both ends are mid-block junctions on straight sections of the
    // connecting roads. Start mid-link so the seam is away from a bend.
    const p=[[816.94,-948.55],...lane.p,...back.p.slice().reverse(),[816.94,-948.55]];
    roads.push({k:'residential',p});
    for(const id of [1,-1])routes.push([813,-950,824,-924,8,0,id]);
  }
  // Existing circuits turn off onto side roads. Carry traffic through the
  // shop strip in both directions using the actual fitted street sections.
  const strip=[...new Set([...edges,...west])].filter(bakeryLine)
    .sort((a,b)=>b.p[0][0]-a.p[0][0]);
  if(strip.length&&starts(strip[0],889.55,-882.96)&&ends(strip.at(-1)!,775.22,-951.39)&&
    strip.every((r,i)=>!cut(r)&&(!i||ends(strip[i-1],r.p[0][0],r.p[0][1])))){
    const ids=strip.map(r=>roads.push(r));
    feeds.push([775,-952,890,-882,19,0,...ids],[775,-952,890,-882,19,0,...ids.reverse().map(id=>-id)]);
  }
  return {roads,routes,feeds};
}
