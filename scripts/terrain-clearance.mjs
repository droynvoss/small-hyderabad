// Offline geometry checks. Use the same terrain and fitting code as tile streaming.
// A low sample is a review candidate, since a sunken court may have its own cutout.
export function terrainAudit(){
  const counts={},suspects=[];
  function record(kind,id,x,z,clearance){
    if(!Number.isFinite(clearance))throw Error('Invalid '+kind+' elevation at '+id);
    counts[kind]=(counts[kind]??0)+1;
    if(clearance<-.001)suspects.push({id,kind,x:+x.toFixed(2),z:+z.toFixed(2),clearance:+clearance.toFixed(3)});
  }
  function site(art,id){
    // Stack coincident slabs. The foundation between two floors is not a roof.
    const roofs=new Map();
    function shell(p,y,h){
      if(p.length<3||h<=0)return;
      const key=JSON.stringify(p),top=y+h;
      // A thin roof can cap a deep foundation, especially on open sheds.
      if(h<.24&&!roofs.has(key))return;
      if(!roofs.has(key)||roofs.get(key).top<top)roofs.set(key,{p,top});
    }
    function finish(){
      for(const {p,top} of roofs.values()){
        let peak=-Infinity,x,z;
        for(let i=0;i<p.length;i++){
          const [a,b]=p[i],[c,d]=p[(i+1)%p.length];
          const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/2));
          for(let j=0;j<n;j++){
            const u=a+(c-a)*j/n,v=b+(d-b)*j/n,g=art.floor(u,v);
            if(g>peak){peak=g;x=u;z=v;}
          }
        }
        record('block',id,x,z,top-peak);
      }
      for(const {a,b,c} of art.signs??[]){
        const d=b.map((v,i)=>v+c[i]-a[i]);
        const clearance=Math.min(...[a,b,c,d].map(([x,y,z])=>y-art.floor(x,z)));
        record('sign',id,a[0],a[2],clearance);
      }
      for(const {x,z,y} of art.parkedVehicles??[])record('parking',id,x,z,y-art.floor(x,z));
    }
    return {shell,finish,offset:(kind,p,offset)=>{
      if(p.length)record(kind,id,...p[0],offset+.36);
    }};
  }
  function report(){
    suspects.sort((a,b)=>a.clearance-b.clearance);
    console.log(JSON.stringify({samples:counts,review:suspects.length,sites:new Set(suspects.map(s=>s.id)).size}));
    for(const item of suspects)console.log(JSON.stringify(item));
  }
  return {site,report};
}

export function districtTerrain(field){
  const floors=[];
  const stats={footprints:0,oldBelowMesh:0,oldBelowGrade:0,belowMesh:0,belowGrade:0};
  function check(building){
    const p=building.p;
    if(p.length<4)return;
    const last=p.at(-1);
    const ring=p[0][0]===last[0]&&p[0][1]===last[1]?p.slice(0,-1):p;
    let x=0,z=0;
    for(const point of ring){x+=point[0];z+=point[1];}
    x/=ring.length;z/=ring.length;
    const height=Math.min(80,building.h||building.estimatedHeight||building.levels*.32||.34);
    const old=field.sample(x,z)+height+.21;
    const surface=field.sampleSurface(x,z);
    const roof=field.buildingRoof(ring,surface,height,floors);
    let peak=surface;
    for(const edge of [ring,...building.holes??[]])for(let i=0;i<edge.length;i++){
      const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length];
      const n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)));
      for(let j=0;j<n;j++)peak=Math.max(peak,field.sampleSurface(a+(c-a)*j/n,b+(d-b)*j/n));
    }
    if(!Number.isFinite(roof+peak))throw Error('Invalid elevation at '+x+','+z);
    stats.footprints++;
    if(peak-.36>=old)stats.oldBelowMesh++;
    if(peak>=old)stats.oldBelowGrade++;
    if(peak-.36>=roof)stats.belowMesh++;
    if(peak>=roof)stats.belowGrade++;
  }
  return {check,stats};
}
