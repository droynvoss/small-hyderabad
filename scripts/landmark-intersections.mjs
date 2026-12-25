// All positions are in map space. Index ground solids only, never a site's
// bounding campus, so independent neighbours inside a large estate are legal.
export function checkIntersections(surveys,inside,issue,stats,inspectPaths=false){
  const grid=new Map(),owners=new Map();
  const cell=(x,z)=>Math.floor(x/10)*65536+Math.floor(z/10);
  const contains=(s,x,z,margin)=>s.l<x&&x<s.r&&s.a<z&&z<s.b&&inside(x,z,s.p,margin)&&
    !s.holes.some(h=>inside(x,z,h,0));
  Object.assign(stats,{footprints:0,adjacentSolids:0,drives:0,boundaries:0,interiorPaths:0});
  for(const site of surveys){
    for(const id of site.footprintIds??[]){
      const owner=owners.get(id);
      if(owner)issue(site,'duplicate footprint',...site.center,owner+' '+id);
      owners.set(id,site.id);
      stats.footprints++;
    }
    for(const block of site.blocks){
      const {l,r,a,b}=block;
      const nearby=new Set();
      for(let i=Math.floor(l/10);i<=Math.floor(r/10);i++)for(let j=Math.floor(a/10);j<=Math.floor(b/10);j++){
        const key=i*65536+j;
        const list=grid.get(key)??[];
        for(const other of list)if(other.owner!==site.id)nearby.add(other);
        list.push(block);
        grid.set(key,list);
      }
      block.owner=site.id;
      for(const other of nearby){
        const left=Math.max(l,other.l),right=Math.min(r,other.r);
        const back=Math.max(a,other.a),front=Math.min(b,other.b);
        if(right-left<.4||front-back<.4||Math.min(block.top,other.top)-Math.max(block.base,other.base)<.45)continue;
        stats.adjacentSolids++;
        // Probe the common area, including edge crossings with no contained
        // vertices. Reject incidental contact at party walls and roof trim.
        const nx=Math.ceil((right-left)/.22),nz=Math.ceil((front-back)/.22);
        overlap:for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
          const x=left+(right-left)*(i+.5)/nx,z=back+(front-back)*(j+.5)/nz;
          if(contains(block,x,z,.18)&&contains(other,x,z,.18)){
            // Café Niloufer is the projecting shopfront on Auro Orbit's
            // podium, drawn separately to give it a selectable façade.
            const shop=site.id==='niloufer-hitec-city'?block:other;
            const attached=shop.owner==='niloufer-hitec-city'&&
              (block===shop?other:block).owner==='auro-orbit'&&shop.top-shop.base<2.6&&
              x>-936&&x< -930&&z> -326&&z< -323;
            if(!attached)issue(site,'overlap',x,z,other.owner);
            break overlap;
          }
        }
      }
    }
  }
  for(const site of surveys){
    for(const [x,z,kind] of site.points){
      for(const solid of grid.get(cell(x,z))??[]){
        if(solid.owner===site.id||!contains(solid,x,z,.12))continue;
        issue(site,kind+' in neighbouring solid',x,z,solid.owner);
        break;
      }
    }
    for(const kind of ['drives','boundaries'])for(const points of site[kind]){
      stats[kind]++;
      const reported=new Set();
      for(let i=1;i<points.length;i++){
        const [a,b]=points[i-1],[c,d]=points[i],length=Math.hypot(c-a,d-b);
        if(!Number.isFinite(length))throw Error('Invalid '+kind+' at '+site.id);
        const n=Math.ceil(length/.12);
        for(let j=0;j<n;j++){
          const x=a+(c-a)*(j+.5)/n,z=b+(d-b)*(j+.5)/n;
          for(const solid of grid.get(cell(x,z))??[]){
            if(reported.has(solid)||!contains(solid,x,z,kind==='drives'?.35:.2))continue;
            if(kind==='drives'&&site.id===solid.owner){
              // Keep covered links in courtyard holes. A path penetrating
              // the site's own solid is just as obstructed as a neighbour's.
              stats.interiorPaths++;
              if(inspectPaths)console.log(JSON.stringify({id:site.id,kind,x,z,points,building:solid.p}));
            }
            issue(site,kind+' in solid',x,z,solid.owner);
            reported.add(solid);
          }
        }
      }
    }
  }
}
