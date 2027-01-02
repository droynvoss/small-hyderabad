// Offline only. Replay the artwork without allocating its renderer or loading
// external meshes. A surveyed footprint alone misses recessed floors and drives.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createServer} from 'vite';
import {pointInPolygon} from '../src/geo.mjs';
import {pavementWidth} from '../src/road-layout.mjs';
import {checkIntersections} from './landmark-intersections.mjs';

import {terrainAudit} from './terrain-clearance.mjs';

const terrainReview=process.argv.includes('--terrain')?terrainAudit():undefined;
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true},
  server:{middlewareMode:true,hmr:false,ws:false,watch:null}});
const load=name=>server.ssrLoadModule('/src/'+name+'.ts');
const stats={models:0,structures:0,signs:0,logos:0,brandedSites:0,trees:0,vehicles:0};
// Public street points from the road tiles. Keep these independent of the
// camera so rotating both a storefront and its view cannot mask a reversal.
const publicApproaches=new Map([
  ['mekong-avasa',[-859.85,-470.81]],
  ['niloufer-banjara-hills',[-393.56,-94.85]],['niloufer-himayatnagar',[229.01,61.43]],
  ['niloufer-lakdikapul',[-23.16,58.78]],['niloufer-red-hills',[-24.62,47.65]],
  ['niloufer-hitec-city',[-932.91,-321.37]],['cafe-niloufer-attapur',[-374.05,192]],
  ['kotak-bank-banjara-hills-road-12',[-286.31,-50.05]],
  ['churrolto-banjara-hills',[-187.32,-168.08]],
  ['churrolto-sainikpuri',[897.4,-939.4]],
  // Plaza approaches between the Nexity towers, independent of map pins.
  ['chilis-rmz-nexity',[-870.9,-288.46]],['nandos-rmz-nexity',[-867.15,-292.78]],
  ['icici-bank-rmz-nexity',[-872.99,-285.91]],
  ['kamal-watch-banjara-east',[-177.7,-215.2]],
]);
const issues=[],tiles=new Map();
// Compare neighbouring models too. Tenants and the building shell can share a wall.
const surveys=[],frontageRows=[],approachViews=[];

// Trace the camera ray from the sign through nearby models. Facing the
// viewer is insufficient when a shorter building hides a low entrance.
function obstructed({b,c},angle,oppositeOffice){
  const x=(b[0]+c[0])/2,y=(b[1]+c[1])/2,z=(b[2]+c[2])/2;
  const dx=Math.sin(angle),dz=Math.cos(angle);
  // The focus renderer cuts away the facing office at enclosed courtyards.
  for(const {id,blocks} of surveys)for(const block of blocks){
    if(id===oppositeOffice)continue;
    const reach=(block.top-y)*Math.SQRT2;
    if(reach<=0||x+reach<block.l||x-reach>block.r||z+reach<block.a||z-reach>block.b)continue;
    for(let i=0;i<block.p.length;i++){
      const [u,v]=block.p[i],[a,b]=block.p[(i+1)%block.p.length];
      const sx=a-u,sz=b-v,det=dx*sz-dz*sx;
      if(Math.abs(det)<1e-8)continue;
      const along=((u-x)*dz-(v-z)*dx)/det;
      const t=((u-x)*sz-(v-z)*sx)/det;
      if(along>=0&&along<=1&&t>.015&&t<reach&&block.base<y+t/Math.SQRT2)return true;
    }
  }
  return false;
}
function issue(site,kind,x,z,detail=''){
  issues.push([site.id,kind,+x.toFixed(3),+z.toFixed(3),detail]);
}
let align;
function lanes(x,z){
  const key=Math.floor(x/200)+'_'+Math.floor(z/200);
  if(!tiles.has(key)){
    const list=[];
    if(streets.has(key)){
      const {roads}=JSON.parse(gunzipSync(readFileSync('public/data/tiles/'+key+'.json.gz')));
      for(const raw of roads){
        const road=align(raw);
        if(!road)continue;
        if(road.y||road.bridge||road.tunnel||!['primary','secondary','tertiary','residential','trunk','motorway'].includes(road.k))continue;
        for(let i=1;i<road.p.length;i++){
          const [a,b]=road.p[i-1],[c,d]=road.p[i];
          list.push({a,b,c,d,r:pavementWidth(road)*.5,adjusted:road!==raw});
        }
      }
    }
    tiles.set(key,list);
  }
  return tiles.get(key);
}
const {meta:{tiles:streetKeys},roads:regionalRoads}=JSON.parse(readFileSync('public/data/region.json'));
const streets=new Set(streetKeys);
const spatial=process.argv.includes('--spatial');
function distance(x,z,a,b,c,d){
  const u=c-a,v=d-b;
  const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
  return Math.hypot(x-a-t*u,z-b-t*v);
}
function inside(x,z,p,margin){
  if(!pointInPolygon(x,z,p))return false;
  return !p.some(([a,b],i)=>distance(x,z,a,b,...p[(i+1)%p.length])<margin);
}
function consume(steps){
  if(steps)for(const _ of steps){}
}
function survey(art,site,rectangle){
  const blocks=[],points=[],panels=[],supplementary=[];
  const review=terrainReview?.site(art,site.id);
  const skip=()=>{};
  Object.assign(art,{
    audit:{drives:[],boundaries:[],roadEdges:[]},
    surface(p){
      // Retain upright cladding and the outer faces of ledges for the sign check.
      if(p.length===4&&Math.abs(p[0][1]-p[1][1])>.008&&
        Math.hypot(p[0][0]-p[1][0],p[0][2]-p[1][2])<.001)panels.push(p);
    },
    surfaces(ps){for(const p of ps)this.surface(p);},
    cylinder:skip,beam:skip,
    grade(p,offset){review?.offset('grade',p,offset);},
    path(points,width,offset){review?.offset('path',points,offset);if(width>=.35)this.audit.drives.push(points);},
    addMachine:skip,ellipsoid:skip,coloredGeometry:skip,rock:skip,glow:skip,water:skip,flag:skip,
    prism(p,y,h,wall,roof,holes=[]){
      review?.shell(p,y,h);
      // Industrial halls use panels and a thin roof slab. Include the
      // roof outline in coverage without turning open bays into solids.
      if(spatial&&site.key?.startsWith('industrial:')&&h===.045&&p.length>=3){
        const [x,z]=p[0];
        if(y-art.floor(x,z)>.25)supplementary.push({p,holes,source:'panel roof'});
      }
      if(h<.55||p.length<3)return;
      const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);
      const l=Math.min(...xs),r=Math.max(...xs),a=Math.min(...zs),b=Math.max(...zs);
      if(!Number.isFinite(l+r+a+b+y+h))throw Error('Invalid structure');
      if((r-l)*(b-a)<1.2||y>art.floor((l+r)/2,(a+b)/2)+.25)return;
      blocks.push({p,l,r,a,b,holes,base:y,top:y+h});
    },
    box(x,z,w,d,h,y,color,angle=0){
      // The clearance threshold excludes entire small villas. Keep
      // their ground-floor walls separate from platforms and roof trim.
      if(spatial&&site.key==='garden-district:saket'&&w*d<=1.2&&w>.22&&d>.22&&h>=.30&&Math.abs(art.floor(x,z)-y)<.12)
        supplementary.push({p:rectangle(x,z,w,d,angle),height:h,source:'villa'});
      if(w*d>1.2&&h>=.55)this.prism(rectangle(x,z,w,d,angle),y,h);
      else if(review&&w*d>=.16&&h>=.24)review.shell(rectangle(x,z,w,d,angle),y,h);
    },
    drawTree(x,z,h){
      stats.trees++;
      if(h>.35)points.push([x,z,'tree']);
    },
  });
  return ()=>{
    review?.finish();
    for(const {x,z} of art.parkedVehicles??[]){stats.vehicles++;points.push([x,z,'parking']);}
    // Opt-in kerb checks catch low enclosures even when the building
    // clears the street. Sample full segments, including the closing edge.
    for(const line of art.audit.roadEdges){
      for(let i=1;i<line.length;i++){
        const [a,b]=line[i-1],[c,d]=line[i];
        const steps=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/.04));
        for(let n=0;n<=steps;n++){
          const x=a+(c-a)*n/steps,z=b+(d-b)*n/steps;
          if(lanes(x,z).some(r=>distance(x,z,r.a,r.b,r.c,r.d)<r.r)){
            issue(site,'enclosure in carriageway',x,z);
            break;
          }
        }
      }
    }
    stats.structures+=blocks.length;
    surveys.push({id:site.id,center:site.center,footprintIds:site.footprintIds,blocks,points,supplementary,...art.audit});
    for(const [x,z,kind] of points){
      if(!Number.isFinite(x+z))throw Error('Invalid '+kind);
      for(const {p,l,r,a,b,holes,top} of blocks){
        if(x<=l||x>=r||z<=a||z>=b||top-art.floor(x,z)<.55)continue;
        if(inside(x,z,p,.12)&&!holes.some(h=>pointInPolygon(x,z,h))){
          issue(site,kind+' in solid',x,z);break;
        }
      }
    }
    for(const {p,l,r,a,b,holes} of blocks){
      const x=(l+r)/2,z=(a+b)/2;
      for(const road of lanes(x,z)){
        if(Math.max(road.a,road.c)<l||Math.min(road.a,road.c)>r||
          Math.max(road.b,road.d)<a||Math.min(road.b,road.d)>b)continue;
        const u=road.c-road.a,v=road.d-road.b;
        const t=Math.min(1,Math.max(0,((x-road.a)*u+(z-road.b)*v)/(u*u+v*v||1)));
        const X=road.a+u*t,Z=road.b+v*t;
        const hit=(a,b,margin)=>inside(a,b,p,margin)&&!holes.some(h=>pointInPolygon(a,b,h));
        // Raw survey roads sometimes just touch a corner. Require a deep
        // intersection there. Inspect corrected lane edges much more closely.
        if(hit(X,Z,road.r)){
          issue(site,'road through structure',X,Z);continue;
        }
        if(!road.adjusted)continue;
        const count=Math.ceil(Math.hypot(u,v)/.04)||1;
        for(let i=0;i<=count;i++){
          const a=road.a+u*i/count,b=road.b+v*i/count;
          if(hit(a,b,.005)){issue(site,'corrected lane in solid',a,b);break;}
        }
      }
    }
    const marks=new Set();
    for(const {caption,a,b,c} of art.signs??[]){
      stats.signs++;
      const coords=[...a,...b,...c];
      if(!coords.every(Number.isFinite)||Math.hypot(...a.map((v,i)=>v-b[i]))<.001||
        Math.hypot(...a.map((v,i)=>v-c[i]))<.001)throw Error('Invalid sign '+caption);
      const key=coords.map(n=>n.toFixed(4)).join('/');
      if(marks.has(key))issue(site,'duplicate sign',a[0],a[2],caption);
      marks.add(key);
      // Compare outward-facing horizontal captions only. Roof decals and
      // vertical text do not use the same local axes.
      if(Math.abs(a[1]-b[1])>.001||c[1]-a[1]<.005)continue;
      const width=Math.hypot(b[0]-a[0],b[2]-a[2]);
      const dx=(b[0]-a[0])/width,dz=(b[2]-a[2])/width;
      const along=p=>(p[0]-a[0])*dx+(p[2]-a[2])*dz;
      const depth=p=>(p[2]-a[2])*dx-(p[0]-a[0])*dz;
      // A parallel strip from a different wall can also obscure the sign.
      // Exclude distant buildings and trim which is behind the lettering.
      for(const [l,h,r] of panels){
        if(Math.max(l[1],h[1])<=a[1]+.005||Math.min(l[1],h[1])>=c[1]-.005)continue;
        const offset=depth(l);
        if(offset<-.0002||offset>.26||Math.abs(depth(r)-offset)>.005)continue;
        if(Math.max(along(l),along(r))<.005||Math.min(along(l),along(r))>width-.005)continue;
        issue(site,'facade panel over sign',a[0],a[2],caption);
        break;
      }
      for(const row of frontageRows){
        if(row.c[1]<=a[1]+.005||row.a[1]>=c[1]-.005)continue;
        if(Math.abs(depth(row.a))>.05||Math.abs(depth(row.b)-depth(row.a))>.003)continue;
        const left=along(row.a),right=along(row.b);
        if(right>left&&right>.005&&left<width-.005)
          issue(site,'overlapping captions',a[0],a[2],caption+' / '+row.caption);
      }
      frontageRows.push({a,b,c,caption});
    }
    stats.models++;
  };
}
try{
  const {landmarkLane}=await load('landmark-clearance');
  const {alignJubileeVenueRoad}=await load('jubilee-venue-places');
  align=road=>landmarkLane(alignJubileeVenueRoad(road));
  const {facadeLogos}=await load('facade-logos');
  const {facadeViews}=await load('facade-views');
  const {customSites}=await load('custom-sites');
  const {citySites}=await load('city-site-places');
  const tenants=new Map(citySites.filter(s=>s.artworkSiteId).map(s=>[s.id,s]));
  const {gardenDining}=await load('knowledge-garden-layout');
  for(const shop of gardenDining)tenants.set(shop.id,{...shop,artworkSiteId:'knowledge-city-garden-court'});
  const {siteModules}=await load('city-site-models');
  // The stored ATR uses the live fleet's lazy mesh library. Node's fetch
  // cannot read Vite's local file URL, so preload it before surveying sites.
  const {loadAirframeMeshes}=await load('observed-aircraft');
  const fetchAsset=globalThis.fetch;
  try{
    globalThis.fetch=async url=>{
      if(url!=='/data/airframe-meshes.json')throw Error('Unexpected mesh URL '+url);
      return new Response(readFileSync('public'+url));
    };
    await loadAirframeMeshes();
  }finally{globalThis.fetch=fetchAsset;}
  const {estateAdditions}=await load('estate-places');
  const {SiteArt,rectangularPad}=await load('site-model-kit');
  const {TerrainField}=await load('terrain');
  const {regionalWorks}=await load('factory-west');
  const {hitecOffices,officeSurfaces}=await load('hitec-offices');
  function terrain(prefix='',east){
    const meta=JSON.parse(readFileSync('public/data/'+prefix+'terrain.json'));
    const data=gunzipSync(readFileSync('public/data/'+meta.demUrl));
    return new TerrainField(meta,data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),8,east?48:64,east);
  }
  const city=terrain(),west=terrain('extensions/iit-hyderabad/',city);
  const ids=new Set(),used=new Set();
  // Report unmatched captions on demand. Generic shop descriptions, historic
  // inscriptions and direction signs are expected to stay as lettering.
  const inventory=process.argv.includes('--signs');
  for(const site of [...customSites,...regionalWorks,...hitecOffices]){
    const {id,key}=site;
    const regional=regionalWorks.includes(site);
    const art=new SiteArt(site,regional?west:city);
    try{
      if(ids.has(id))throw Error('Duplicate artwork id');
      ids.add(id);
      const check=survey(art,site,rectangularPad);
      if(regional)consume(site.build(art));
      else if(hitecOffices.includes(site)){
        // Streamed office walls and sign corners use local space.
        const cos=Math.cos(site.rotation),sin=Math.sin(site.rotation);
        const [cx,cz]=site.center;
        const base=art.floor(cx,cz)-.14;
        const world=([x,y,z])=>[cx+x*cos+z*sin,base+y,cz+z*cos-x*sin];
        art.prism(site.plan.map(([x,z])=>[cx+x*cos+z*sin,cz+z*cos-x*sin]),art.floor(cx,cz),site.height);
        art.signs=officeSurfaces(site).signs.map(s=>({...s,a:world(s.a),b:world(s.b),c:world(s.c)}));
      }
      else{
        const [models,estate,area,,financial,campus,precinct]=await siteModules(site);
        consume(models.builders[key](art,models.survey?.[key]??{},site,false));
        if(estate)consume(estate.buildEstate(art,estateAdditions[key]));
        if(area)consume(area.buildNeighbourhood(art,site));
        if(financial)consume(financial.precinct(art,'wave'));
        if(campus)consume(campus.campusDetails(art,site));
        if(precinct)consume(precinct.surveyedPrecinct(art,id));
      }
      check();
      // A branded building should show at least one real mark on selection.
      // Ignore roof paintings and captions intentionally rendered as text.
      const marks=(art.signs??[]).filter(({caption,logo=caption,a,b,c})=>
        facadeLogos.has(logo?.trim().toUpperCase())&&(Math.abs(a[1]-b[1])>.001||Math.abs(a[1]-c[1])>.001));
      // Elixir's shared elevation is signed by the separately streamed Quorum venue.
      if(hitecOffices.includes(site)&&id!=='knowledge-city-elixir'&&!marks.length)issue(site,'missing office logo',...site.center);
      stats.logos+=marks.length;
      if(marks.length)stats.brandedSites++;
      for(const {caption,logo=caption} of marks)used.add(facadeLogos.get(logo.trim().toUpperCase()));
      if(inventory){
        const captions=[...new Set((art.signs??[]).filter(s=>s.logo!==null&&!marks.includes(s)).map(s=>s.caption))];
        console.log(JSON.stringify({id,logos:marks.length,captions}));
      }
      const angle=facadeViews[id]?.angle??site.angle??site.rotation+.64;
      // A neighbouring tenant or gym sign cannot stand in for the store itself.
      const isVishal=id.startsWith('vishal-mega-mart-');
      const frontage=isVishal?marks.filter(({caption,logo=caption})=>logo==='VISHAL MEGA MART'):marks;
      if(isVishal&&!frontage.length)issue(site,'missing Vishal storefront logo',...site.center);
      function visibleFrom({a,b,c},view){
        const [ux,uy,uz]=b.map((v,i)=>v-a[i]),[vx,vy,vz]=c.map((v,i)=>v-a[i]);
        const normal=Math.atan2(uy*vz-uz*vy,ux*vy-uy*vx);
        return Math.cos(normal-view)>=.5;
      }
      // Shared shells may have tenants on different elevations. Validate each
      // tenant from its own pin, without counting it as the host's sign.
      for(const sign of frontage.filter(s=>s.tenantId)){
        const tenant=tenants.get(sign.tenantId);
        if(tenant?.artworkSiteId!==id||!visibleFrom(sign,facadeViews[tenant.id]?.angle??tenant.angle))
          issue(site,'tenant logo faces away from selection',...site.center,sign.caption);
      }
      // Mekong is inside Avasa. The hotel roof logo cannot stand in for the restaurant.
      const primary=id==='mekong-avasa'?(art.signs??[]).filter(s=>s.caption==='MEKONG'):frontage.filter(s=>!s.tenantId);
      const street=publicApproaches.get(id);
      if(street&&primary.length)approachViews.push({site,angle,signs:primary.filter(s=>visibleFrom(s,angle))});
      if(street&&!primary.some(sign=>visibleFrom(sign,Math.atan2(
        street[0]-(sign.b[0]+sign.c[0])/2,street[1]-(sign.b[2]+sign.c[2])/2))))
        issue(site,'storefront faces away from public approach',...site.center);
      if(primary.length&&!primary.some(sign=>visibleFrom(sign,angle)))
        issue(site,'logo faces away from selection',...site.center,primary[0].caption);
    }catch(error){
      console.error(id,error.message,error.stack?.split('\n')[1]);
      process.exitCode=1;
    }finally{art.dispose();}
  }
  if(inventory)console.log(JSON.stringify({unused:[...facadeLogos.keys()].filter(k=>!used.has(facadeLogos.get(k)))}));
  for(const {site,angle,signs} of approachViews){
    if(signs.length&&signs.every(sign=>obstructed(sign,angle,facadeViews[site.id]?.oppositeOffice)))
      issue(site,'entrance hidden from selection',...site.center,signs[0].caption);
  }
  checkIntersections(surveys,inside,issue,stats,process.argv.includes('--inspect-paths'));
  if(spatial&&!process.exitCode){
    const {exportSpatial}=await import('./spatial-export.mjs');
    const surveyTiles=new Set(JSON.parse(readFileSync('public/data/buildings/manifest.json')).tiles);
    exportSpatial(surveys,tenants,streets,surveyTiles,align,regionalRoads);
  }
  terrainReview?.report();
  console.log(JSON.stringify(stats));
  if(issues.length){console.error(JSON.stringify(issues));process.exitCode=1;}
}finally{await server.close();}

