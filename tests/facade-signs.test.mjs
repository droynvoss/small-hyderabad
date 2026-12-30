import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCanvas,loadImage} from '@napi-rs/canvas';
import {fileURLToPath} from 'node:url';
import {Vector3} from 'three';
import {loadSource as load} from './load-source.mjs';

test('channel letters and crests leave the underlying wall visible',async()=>{
  for(const asset of ['rainbow-hospitals.webp','mehfil.webp','care-hospitals.webp','medicover.svg','yashoda.webp','kims-sunshine.webp','arete.webp','amazon.svg','deloitte.svg','icici.webp','ltm.svg','mu.png','mu-wall.webp','tata-mark.svg','tcs.webp',
    'bmw.webp','vw.webp','benz.webp','toyota.webp','ktm.webp','cinepolis.webp','novotel.webp','westin.webp','lifestyle.webp','leela.webp','lemon.webp','nexa.webp','styleunion.webp','bigwing.webp','maxfashion.webp','marriott.webp','courtyard.webp','theobroma.webp',
    'van-heusen.webp','allen-solly.webp','bata.svg','jk-bank.webp','barbeque-nation.svg','essensuals.webp','clovia.webp','kohler.svg',
    'prestige.webp','sutherland.webp','inox.webp','divyasree.webp','kapil.webp',
    'c-gusta.svg','coffee-cup.svg','blue-tokai.webp','third-wave.webp','cream-stone.webp','fabindia.webp','leons.webp','yummy-bee.webp',
    'microsoft.svg','nvidia.svg','deshaw.webp','radisson-blu.webp','hyatt-place.webp','ibis.webp','star-hospitals.webp','sindhu.webp','omega-hospitals.webp','aparna.webp']){
    const url=new URL('../src/logos/'+asset,import.meta.url);
    const image=await loadImage(fileURLToPath(url));
    const {width,height}=image;
    const ctx=createCanvas(width,height).getContext('2d');
    ctx.drawImage(image,0,0);
    const pixels=ctx.getImageData(0,0,width,height).data;
    let ink=0,transparent=0;
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i]>200)ink++;
      if(pixels[i]<10)transparent++;
    }
    assert.ok(ink>width*height*.03,asset+' is missing its artwork');
    // The ibis cushion has a solid red field. Check the four concave edges.
    if(asset==='ibis.webp'){
      for(const [x,y] of [[0,.5],[.5,0],[.5,.99],[.99,.5]])
        assert.ok(pixels[(Math.floor(y*height)*width+Math.floor(x*width))*4+3]<10);
      assert.ok(ink>width*height*.7);
      continue;
    }
    assert.ok(transparent>width*height*.2,asset+' has an opaque background');
  }
});

test('facade signs face outward and fit the original wall for either winding',async t=>{
  const {walls,word,facadeMark}=await load('hitec-facade');
  const {facadeLogos}=await load('facade-logos');
  for(const key of ['MEHFIL','RAINBOW','MEDICOVER','CARE','KIMS','KIMS SUNSHINE','ARETE','YASHODA','IKEA','NCL','TCS','MU WALL','MAHINDRA UNIVERSITY','TATA','DELOITTE','ICICI BANK','LTM','AMAZON'])assert.match(facadeLogos.get(key),/\.(svg|png|webp)(\?|$)/);
  for(const key of ['TRUE BLACK','F3','BLUE TOKAI','THIRD WAVE','YUMMY BEE','CULT FIT','FABINDIA','USHODAYA EMBLEM',
    'THEOBROMA','CREAM STONE','CROSSWORD','LA PINOS PIZZA','G PULLA REDDY','APTRONIX','MI','LEONS',
    'BHARAT PETROLEUM EMBLEM','SHELL','HP','INDIAN OIL','PARADISE','CAFE NILOUFER','THE COFFEE CUP','C! GUSTA'])assert.ok(facadeLogos.has(key),key);
  const {citySites}=await load('city-site-places');
  const {SiteArt}=await load('site-model-kit');
  const {buildTWorks}=await load('hitec-fill-civic');
  const art=new SiteArt(citySites.find(s=>s.id==='t-works'),{sampleSurface:()=>0,surfaceGrids:[]});
  for(const _ of buildTWorks(art)){}
  const signs=art.signs.filter(s=>s.caption==='T-WORKS');
  assert.equal(signs.length,2);
  const roof=signs.find(s=>s.a[1]===s.b[1]&&s.a[1]===s.c[1]);
  assert.equal(roof.logo,null);
  assert.equal(roof.lit,false);
  assert.ok(new Vector3(...roof.a).distanceTo(new Vector3(...roof.b))>6);
  assert.equal(facadeLogos.get('AMAZON CARGO'),facadeLogos.get('AMAZON')+'#cargo');
  const outline=[[1,2],[3,1],[4,3],[2,4]];
  for(const ring of [outline,outline.toReversed()])for(const vertical of [false,true]){
    const art={};
    for(const wall of walls(art,ring)){
      word(wall,'IKEA',.1,.8,.15,'#ffdb00',vertical,.04,'lamp');
      const {a,b,c}=art.signs.at(-1);
      const right=new Vector3().subVectors(new Vector3(...b),new Vector3(...a));
      const up=new Vector3().subVectors(new Vector3(...c),new Vector3(...a));
      const bounds=vertical?up:right;
      assert.ok(bounds.length()<=wall.length*.2+1e-8);
      const normal=right.cross(up).normalize();
      assert.ok(normal.dot(new Vector3(wall.nx,0,wall.nz))>.999);
    }
    assert.equal(art.signs.length,4);
    const face=walls(art,ring)[0];
    facadeMark(face,'MAHINDRA UNIVERSITY',.5,1,.32,.245,.008,'#363237',false);
    const {a,b,c,lit}=art.signs.at(-1);
    assert.equal(lit,false);
    assert.ok(Math.abs(new Vector3(...a).distanceTo(new Vector3(...b))-.32)<1e-8);
    assert.ok(Math.abs(c[1]-a[1]-.245)<1e-8);
  }
});

test('Deloitte and Deccan Park open on the signed elevation and the skylight stays on the roof',async t=>{
  const {hitecFillBuilders}=await load('hitec-fill-models');
  const {hitecBuildingSites:sites}=await load('hitec-fill-places');
  const {facadeViews}=await load('facade-views');
  const {SiteArt}=await load('site-model-kit');
  const {pointInPolygon}=await load('geo.mjs');
  for(const [key,caption] of [['deloitte','DELOITTE'],['deccan','TATA']]){
    const site=sites[key],{outline,height}=site.parts[0];
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    t.after(()=>art.dispose());
    const prism=art.prism.bind(art);
    let checked=false;
    art.prism=(p,y,h,...args)=>{
      if(key==='deccan'&&y>height-.04){
        for(const [x,z] of p)assert.ok(pointInPolygon(x,z,outline),'skylight crosses roof');
        checked=true;
      }
      prism(p,y,h,...args);
    };
    for(const _ of hitecFillBuilders[key](art)){}
    const {a,b}=art.signs.find(sign=>sign.caption===caption);
    const normal=Math.atan2(a[2]-b[2],b[0]-a[0]);
    assert.ok(Math.cos(facadeViews[site.id].angle-normal)>.82,site.id);
    if(key==='deccan')assert.ok(checked);
  }
});

test('all KIMS and Yashoda entrances use artwork on the selected elevation',async t=>{
  const {districtProfiles}=await load('district-places');
  const {districtBuilders}=await load('district-models');
  const {SiteArt}=await load('site-model-kit');
  const {facadeViews}=await load('facade-views');
  const {facadeLogos}=await load('facade-logos');
  const branches=districtProfiles.filter(({site})=>/^(kims|yashoda)-/.test(site.id));
  assert.ok(branches.length>=10);
  for(const {site} of branches){
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    t.after(()=>art.dispose());
    for(const _ of districtBuilders[site.key](art)){}
    const expected=site.id.startsWith('yashoda-')?['YASHODA']:site.id==='kims-sunshine-begumpet'?
      ['KIMS SUNSHINE']:site.id==='kims-arete-hitec'?['KIMS','ARETE']:['KIMS'];
    for(const key of expected){
      const marks=art.signs.filter(({caption,logo=caption})=>logo===key);
      assert.equal(marks.length,1,site.id+' '+key);
      assert.ok(facadeLogos.has(key));
      const [{a,b,c}]=marks;
      assert.ok(c[1]-a[1]>.28,site.id);
      const normal=Math.atan2(a[2]-b[2],b[0]-a[0]);
      assert.ok(Math.cos(facadeViews[site.id].angle-normal)>.90,site.id);
      if(site.id==='yashoda-secunderabad')assert.ok(Math.cos(normal)<-.95);
    }
  }
});

test('shallow cladding clears lettering regardless of construction order',async()=>{
  const {walls,facadeMark}=await load('hitec-facade');
  const art={surfaces(){}},face=walls(art,[[0,0],[4,0],[4,2],[0,2]])[0];
  face.ledge(.35,.4,1,2,.10,'#aaa');
  facadeMark(face,'KIMS',.5,1.5,2,.6,.06,'#555');
  const [mark]=art.signs;
  const depth=p=>p[0]*face.nx+p[2]*face.nz;
  assert.ok(depth(mark.a)>.10);
  face.ledge(.6,.61,1,2,.176,'#eee');
  face.ledge(.0,.1,1,2,.20,'#ccc');
  face.ledge(.2,.8,0,.45,.26,'#bbb');
  for(const p of [mark.a,mark.b,mark.c])assert.ok(depth(p)>.176&&depth(p)<.19);
});

test('the two halls open on their signed entrance elevations',async()=>{
  const {metroNearbyBuilders}=await load('metro-nearby-models');
  const {civicAndSchoolBuilders}=await load('civic-and-school-models');
  const {citySites}=await load('city-site-places');
  const {facadeViews}=await load('facade-views');
  const {SiteArt}=await load('site-model-kit');
  for(const [id,builders,caption,limit] of [
    ['hari-hara-kala-bhavan',metroNearbyBuilders,'HARI HARA KALA BHAVAN',-421.45],
    ['jubilee-hall-hyderabad',civicAndSchoolBuilders,'JUBILEE HALL',63.0],
  ]){
    const site=citySites.find(s=>s.id===id);
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    for(const _ of builders[site.key](art)){}
    const marks=art.signs.filter(s=>s.caption===caption);
    assert.equal(marks.length,1,id);
    const [{a,b}]=marks;
    assert.ok(a[2]<limit&&b[2]<limit,id);
    const heading=Math.atan2(a[2]-b[2],b[0]-a[0]);
    assert.ok(Math.cos(heading)<-.97,id);
    assert.ok(Math.cos((facadeViews[id]?.angle??site.angle)-heading)>.90,id);
    art.dispose();
  }
});

test('Public Gardens leaves the Jubilee Hall portico, service loop and rear walk open',async()=>{
  const {publicGardens}=await load('public-gardens-model');
  const {citySites}=await load('city-site-places');
  const {SiteArt}=await load('site-model-kit');
  const art=new SiteArt(citySites.find(s=>s.id==='public-gardens'),{sampleSurface:()=>0,surfaceGrids:[]});
  const wall=[];
  const beam=art.beam.bind(art);
  art.beam=(a,b,w,...rest)=>{
    if(Math.abs(a[0]-34.31)<.12&&Math.abs(b[0]-34.31)<.12)
      wall.push([Math.min(a[2],b[2]),Math.max(a[2],b[2])]);
    beam(a,b,w,...rest);
  };
  for(const _ of publicGardens(art)){}
  const intersects=(z,r)=>wall.some(([start,end])=>start<z+r&&end>z-r);
  for(const z of [61.5,65.4,69.8,72.7,74.15])assert.ok(intersects(z,.03),'missing fence at '+z);
  for(const z of [63.24,68.12,71.88,73.49])assert.ok(!intersects(z,.28),'blocked gate at '+z);
  art.dispose();
});

test('landmark builders put the correct branch identity on a vertical sign',async()=>{
  const {customSites}=await load('custom-sites');
  const {siteModules}=await load('city-site-models');
  const {SiteArt}=await load('site-model-kit');
  const {facadeLogos}=await load('facade-logos');
  const assets=new Set();
  for(const [id,mark] of [
    ['aig-gachibowli','AIG HOSPITALS'],['aig-banjara-hills','AIG BANJARA HILLS'],
    ['aig-somajiguda','ASIAN INSTITUTE SEAL'],['city-centre-mall','CITY CENTER'],
    ['dps-nacharam','DPS CREST'],['kv-uppal-1','KVS CREST'],['cognizant-mindspace','COGNIZANT'],
    ['phoenix-aquila-tower-a','MICRON'],['continental-hospitals','CONTINENTAL HOSPITALS'],
    ['rajapushpa-paradigm','TCS'],['cyient-manikonda','CYIENT'],['capgemini-financial-district','CAPGEMINI']
  ]){
    const site=customSites.find(s=>s.id===id);
    assert.ok(site,id);
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    const [models,,,,,campus,precinct]=await siteModules(site);
    for(const _ of models.builders[site.key](art,models.survey?.[site.key]??{},site,false)??[]){}
    if(campus)for(const _ of campus.campusDetails(art,site)){}
    if(precinct)for(const _ of precinct.surveyedPrecinct(art,id)){}
    const asset=facadeLogos.get(mark);
    assert.ok(asset&&!assets.has(asset),id+' has a missing or duplicate identity');
    assets.add(asset);
    assert.ok(art.signs.some(({caption,logo=caption,a,b,c})=>
      logo===mark&&Math.max(Math.abs(a[1]-b[1]),Math.abs(a[1]-c[1]))>.001),id);
    art.dispose();
  }
});

test('The League keeps its pitches, club and parking inside the fence and the service gate open',async t=>{
  const {league}=await load('league-grounds');
  const {copingWidth}=await load('landmark-boundaries');
  const {customSites}=await load('custom-sites');
  const {SiteArt}=await load('site-model-kit');
  const site=customSites.find(s=>s.id==='the-league-financial-district');
  const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
  t.after(()=>art.dispose());
  const pads=[],walls=[],trees=[];
  art.grade=ring=>pads.push(ring);
  art.prism=ring=>pads.push(ring);
  art.tree=(x,z)=>trees.push([x,z]);
  const {Line3}=await import('three');
  art.beam=(a,b,width)=>{
    if(width===copingWidth)walls.push(new Line3(new Vector3(...a).setY(0),new Vector3(...b).setY(0)));
  };
  for(const _ of league(art)){}
  const lot=pads.shift();
  assert.ok(walls.length>0&&pads.length>=8&&trees.length>0);
  const clearance=([x,z])=>{
    const p=new Vector3(x,0,z);
    return Math.min(...walls.map(w=>w.closestPointToPoint(p,true,new Vector3()).distanceTo(p)));
  };
  for(const [x,z] of [...pads.flat(),...trees]){
    let inside=false;
    for(let i=0,j=lot.length-1;i<lot.length;j=i++){
      const [a,b]=lot[i],[c,d]=lot[j];
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside;
    }
    assert.ok(inside&&clearance([x,z])>.1,'boundary conflict at '+[x,z]);
  }
  // Sample the mapped parking spur through the gap between the two end posts.
  for(let i=0;i<=60;i++)assert.ok(clearance([-1355.17-5.14*i/60,-111.37-1.93*i/60])>.32);
});

test('selected storefronts frame the signed wall in portrait and landscape',async t=>{
  const {customSites}=await load('custom-sites');
  const {siteModules}=await load('city-site-models');
  const {SiteArt}=await load('site-model-kit');
  const {facadeViews}=await load('facade-views');
  for(const [id,caption] of [
    ['dadus-jade-arcade','DADU’S'],
    ['coffee-cup-sainikpuri','THE COFFEE CUP'],['coffee-cup-kompally','THE COFFEE CUP'],
    ['coffee-cup-secunderabad','THE COFFEE CUP'],['c-gusta-sainikpuri','C! GUSTA'],
    ['chennai-shopping-mall-kphb','CHENNAI SHOPPING MALL'],['mehfil-nizampet','MEHFIL'],
    ['aditya-trade-centre','ADITYA TRADE CENTRE'],['mindspace-building-5a','MINDSPACE 5A'],
  ]){
    const site=customSites.find(s=>s.id===id);
    const art=new SiteArt(site,{sampleSurface:()=>0,surfaceGrids:[]});
    t.after(()=>art.dispose());
    const [models]=await siteModules(site);
    for(const _ of models.builders[site.key](art,models.survey?.[site.key]??{},site,false)){}
    const signs=art.signs.filter(s=>s.caption===caption);
    assert.equal(signs.length,1,id);
    const [{a,b,c}]=signs;
    const {angle,frontage:[x,z,span,width]}=facadeViews[id];
    const jade=id==='dadus-jade-arcade';
    assert.ok(Math.cos(angle-Math.atan2(a[2]-b[2],b[0]-a[0]))>(jade?.55:.7),id);
    if(jade){
      // At Minerva's near wall, both ends of Dadu's sign must project
      // west of the building. A head-on camera hides the whole entrance.
      for(const [u,,v] of [a,b])assert.ok(u+(-411.66-v)*Math.tan(angle)<241.15);
    }
    for(const aspect of [.48,1.55]){
      const frame=Math.max(span,width/aspect);
      for(const [u,y,v] of [a,b,c]){
        const right=(u-x)*Math.cos(angle)-(v-z)*Math.sin(angle);
        const depth=(u-x)*Math.sin(angle)+(v-z)*Math.cos(angle);
        const up=y*Math.sin(.955)-depth*Math.cos(.955);
        assert.ok(Math.abs(right)<frame*aspect*.46&&Math.abs(up)<frame*.36,id);
      }
    }
  }
});
