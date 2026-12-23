import type { Ring, SiteArt } from './site-model-kit';
import { seededRandom } from './geo.mjs';
import { yard } from './heritage-district-kit';
import { poleLight } from './hitec-facade';
import { gardenTree } from './alwal-scenery';
import shores from './fringe-shores.json';

// Ground detail follows the region's existing water meshes. Bank segments were
// cut against road shoulders and building footprints before sampling the trees.
function* shoreline(art:SiteArt,key:keyof typeof shores){
  const {edge,walk,links,trees,reeds}=shores[key];
  const marsh=key==='umda',village=key==='kurma',rng=seededRandom(676+trees.length);
  const palette=marsh?['#4e7149','#657c49','#779145']:village?['#5d874d','#839753','#779254']:['#568151','#628246','#758648'];
  for(const path of edge){
    const rim=path as Ring;
    art.path(rim,.223,.058,marsh?'#879260':village?'#b7a57a':'#958a76');
    art.path(rim,.067,.078,marsh?'#abb77e':'#ceb891');
    // A masonry coping along the suburban bund. Open village banks stay rocky.
    if(!marsh)for(let i=1;i<rim.length;i++){
      const [x,z]=rim[i-1],[a,b]=rim[i],n=Math.ceil(Math.hypot(a-x,b-z)/(village?1.72:.96));
      for(let j=0;j<n;j++){
        const u=x+(a-x)*j/n,v=z+(b-z)*j/n,h=art.floor(u,v);
        if(village){
          art.rock(u,v,.097+rng()*.04,.079+rng()*.071,h+.054,'#94866c',j);
        }else{
          const e=x+(a-x)*(j+1)/n,f=z+(b-z)*(j+1)/n;
          art.box(u,v,.057,.057,.203,h+.056,'#dbceb2');
          for(const y of [.137,.234])art.beam([u,h+y,v],[e,art.floor(e,f)+y,f],.024,'#53625e');
        }
      }
    }
    yield;
  }
  for(const line of walk){
    const path=line as Ring;
    art.path(path,.321,.065,'#d5c398');
    art.path(path,.246,.078,village?'#b09671':marsh?'#ac9771':'#b67e61');
    art.lakeWalk(path,.078);
  }
  for(const path of links)art.path(path as Ring,.325,.078,'#b9a589');
  yield;
  const shade=['#527342','#697d44','#758752'];
  for(const [i,[x,z]] of trees.entries()){
    const h=.728+rng()*.636;
    if(i%13===0)gardenTree(art,x,z,h,i,i%2?'shade':'flower');
    else art.tree(x,z,h,palette[i%3],i%27===4);
    if(i%36===0)yield;
  }
  // Sparse riparian clumps leave breaks around the water's inlets.
  for(const [i,[x,z]] of reeds.entries()){
    const y=art.floor(x,z);
    for(let j=0;j<4;j++){
      const a=x+rng()*.238-.119,b=z+rng()*.238-.119;
      art.cylinder(a,b,.051,.181+rng()*.197,y-.057,shade[(i+j)%3],4,.004);
    }
    if(i%31===0)yield;
  }
  for(const [x,z,turn] of shores[key].seats){
    const q=yard(art,x,z,turn),low=art.floor(x,z)+.06;
    art.grade(q.rectangle(0,0,.755,.373),.064,'#ccb999');
    for(const s of [-1,1])q.box(s*.178,0,.036,.108,.091,low,'#615348');
    for(let i=0;i<3;i++)q.box(0,i*.047-.047,.472,.036,.023,low+.089,'#976342');
    q.box(0,.069,.475,.026,.112,low+.104,'#81563e');
    if(!marsh)poleLight(art,...q.at(.315,.029),.621);
  }
}

export const lakeBuilders={
  'local:trim':(art:SiteArt)=>shoreline(art,'trim'),
  'fringe:umda':(art:SiteArt)=>shoreline(art,'umda'),
  'fringe:banda':(art:SiteArt)=>shoreline(art,'banda'),
  'fringe:kurma':(art:SiteArt)=>shoreline(art,'kurma'),
};
