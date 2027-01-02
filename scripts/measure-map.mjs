// Local Chrome only. Cold means the first visit in a clean profile after
// booting at Begumpet. Warm revisits use the same tab, cache and GPU context.
// CPU timings for shader submission and reflections are not GPU timings.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {desktop,launchBrowser,openPage,until,freezeScene,viewport} from './map-browser.mjs';
import {unproject} from '../src/geo.mjs';
import {encodeView} from '../src/view-state.mjs';

const url=new URL(process.env.MAP_TEST_URL||'http://127.0.0.1:5173/');
assert.ok(url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname),
  'MAP_TEST_URL must point to a local Vite development server');
const [lon,lat]=unproject(-119,-350);
url.hash=encodeView({lon,lat,span:16,angle:1.24,polar:.91,time:'day',place:'greenpark-hyderabad'});
const route=[
  {name:'Durgam Cheruvu',x:-813,z:-283,span:32,angle:-.72,lake:true},
  {name:'Nampally',x:27.4,z:143.8,span:32,angle:1.09,rail:true},
  {name:'Hyatt Gachibowli',x:-1309,z:-150,span:32,angle:.15},
  {name:'Greenpark',x:-119,z:-350,span:16,angle:1.24},
  {name:'Hussain Sagar',x:106.3,z:-117.7,span:29,angle:.28,lake:true},
];

// Injected before boot so the startup program counts aren't lost. Preserve
// the driver's asynchronous behaviour. Never force gl.finish or poll a shader.
function monitor(){
  performance.setResourceTimingBufferSize(25000);
  const tasks=[],stats={compile:[],link:[],programQuery:[],prelinks:[],reflections:[]};
  const observer=new PerformanceObserver(list=>{
    for(const task of list.getEntries())tasks.push([task.startTime,task.duration]);
  });
  observer.observe({type:'longtask',buffered:true});
  const clock=()=>performance.now();
  function measure(target,key,bucket){
    const original=target[key];
    if(typeof original!=='function')throw Error('Missing measurement hook '+key);
    target[key]=function(...args){
      const t=clock();
      try{return original.apply(this,args);}
      finally{bucket.push([t,clock()-t]);}
    };
  }
  const gl=WebGL2RenderingContext.prototype;
  measure(gl,'compileShader',stats.compile);
  measure(gl,'linkProgram',stats.link);
  // Count CPU waits in the renderer's own program state queries separately.
  measure(gl,'getProgramParameter',stats.programQuery);

  const round=n=>Math.round(n*100)/100;
  const totals=values=>({count:values.length,cpuMs:round(values.reduce((sum,n)=>sum+n,0)),
    maxMs:round(Math.max(0,...values))});
  function summary(start,end){
    const out={};
    for(const [key,items] of Object.entries(stats)){
      const times=items.filter(([t])=>t>=start&&t<end);
      out[key]=totals(times.map(([,ms])=>ms));
      if(key==='reflections'&&times.length){
        out[key].firstAtMs=round(times[0][0]-start);
        out[key].firstCpuMs=round(times[0][1]);
      }
    }
    const durations=tasks.filter(([t])=>t>=start&&t<end).map(([,n])=>n);
    out.longTasks=totals(durations);
    return out;
  }

  window.attachMeters=async()=>{
    // Import the exact modules Vite loaded, including their HMR timestamps.
    const local=name=>{
      const entry=performance.getEntriesByType('resource').findLast(r=>new URL(r.name).pathname==='/src/'+name+'.ts');
      if(!entry)throw Error('Vite has not loaded '+name);
      return import(entry.name);
    };
    const {City}=await local('city'),{WaterReflection}=await local('water-reflection');
    measure(WaterReflection.prototype,'prelink',stats.prelinks);
    measure(WaterReflection.prototype,'capture',stats.reflections);
    const proto=City.prototype,update=proto.updateDetail;
    proto.updateDetail=function(...args){
      proto.updateDetail=update;
      window.measureLeg=leg=>journey(this,leg);
      window.rebuildReflection=async name=>{
        // The timed revisit above allows reuse. Measure one forced rebuild
        // separately, without changing the camera, cache or shader selection.
        const mirror=this.districtWater.find(d=>d.profile.name===name)?.water?.mirror;
        if(!mirror)return null;
        const before=stats.reflections.length,start=clock();
        mirror.invalidate();
        this.needsRender=true;
        while(stats.reflections.length===before&&clock()-start<2500)await new Promise(requestAnimationFrame);
        return stats.reflections.length>before?round(stats.reflections[before][1]):null;
      };
      return update.apply(this,args);
    };
    return summary(0,clock());
  };

  async function journey(city,{x,z,span,angle,rail,lake,name}){
    const r=city.renderer,render=r.render;
    const frames=[],start=clock();
    let peak=0,lastSample=-Infinity,arrived,streets,tracks,water,settled;
    function sample(){
      const at=clock(),elapsed=at-start;
      if(at-lastSample>100){
        peak=Math.max(peak,performance.memory.usedJSHeapSize);
        lastSample=at;
      }
      const t=city.controls.target;
      if(Math.hypot(t.x-x,t.z-z)>.25||Math.abs(city.getSpan()-span)>.4)return;
      arrived??=elapsed;
      if(city.roadCoverageAt(x,z)>.98&&city.motion.roadsReady)streets??=elapsed;
      if(rail&&city.railwayPreparation&&!city.railwayPreparation.waitingAt(x,z)&&
          city.groundRail.visible&&city.groundRail.children.some(mesh=>mesh.visible))tracks??=elapsed;
      // Reusing an existing projection at the same angle is expected.
      if(lake&&city.districtWater.find(d=>d.profile.name===name)?.water?.mirror?.strength.value>.99)water??=elapsed;
      if(streets!==undefined&&(!rail||tracks!==undefined)&&(!lake||water!==undefined))settled??=elapsed;
    }
    // Do not count the offscreen reflection or a shadow pass as a frame.
    r.render=function(...args){
      if(args[0]===city.scene&&args[1]===city.camera)frames.push(clock());
      return render.apply(this,args);
    };
    try{
      city.flyTo(x,z,span,false,angle);
      await new Promise(done=>{
        function frame(){
          sample();
          const ms=clock()-start;
          if(ms>=12000||(ms>=4000&&ms-settled>=900))done();
          else requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    }finally{r.render=render;}
    const end=clock();
    await new Promise(done=>setTimeout(done,70));
    const endHeap=performance.memory.usedJSHeapSize;
    peak=Math.max(peak,endHeap);
    const times=frames.slice(1).map((n,i)=>n-frames[i]).sort((a,b)=>a-b);
    const percentile=p=>times.length?round(times[Math.ceil(times.length*p)-1]):null;
    return {durationMs:round(end-start),arrivalMs:round(arrived),streetsMs:round(streets),
      ...(rail?{tracksMs:round(tracks)}:{}),...(lake?{reflectionReadyMs:round(water)}:{}),
      complete:settled!==undefined&&times.length>0,
      intervals:times.length,medianMs:percentile(.5),p95Ms:percentile(.95),worstMs:percentile(1),
      peakHeapMiB:round(peak/1048576),endHeapMiB:round(endHeap/1048576),
      ...r.info.memory,programs:r.info.programs.length,...summary(start,end)};
  }
}

const browser=await launchBrowser(['--enable-precise-memory-info']);
let tab;
try{
  tab=await openPage(browser.origin);
  for(const domain of ['Page','Runtime','Network'])await tab.send(domain+'.enable');
  await tab.send('Network.setBlockedURLs',{urls:['https://*','wss://*']});
  await viewport(tab,desktop);
  await tab.send('Page.addScriptToEvaluateOnNewDocument',{source:'('+freezeScene.toString()+')();('+monitor.toString()+')()'});
  await tab.send('Page.navigate',{url:url.href});
  await until(()=>tab.evaluate('!!document.querySelector("#loading")?.hidden&&!document.querySelector("#shuffle")?.disabled'),'local city',90000);
  const report={viewport:desktop,boot:await tab.evaluate('window.attachMeters()'),visits:[]};
  await until(()=>tab.evaluate('!!window.measureLeg'),'city renderer');
  for(const pass of ['cold','warm'])for(const leg of route){
    const result=await tab.evaluate('window.measureLeg('+JSON.stringify(leg)+')');
    if(pass==='warm'&&leg.lake){
      result.warmRebuildCpuMs=await tab.evaluate('window.rebuildReflection('+JSON.stringify(leg.name)+')');
    }
    report.visits.push({pass,name:leg.name,...result});
    console.log(pass,leg.name,result.complete?'ready':'incomplete',result.p95Ms+' ms p95',result.peakHeapMiB+' MiB peak');
  }
  await mkdir('.cache',{recursive:true});
  await writeFile('.cache/map-performance.json',JSON.stringify(report,null,2)+'\n');
  console.log('Saved .cache/map-performance.json');
  assert.deepEqual(tab.exceptions,[]);
  assert.ok(report.visits.every(v=>v.complete&&v.warmRebuildCpuMs!==null),'Missing readiness samples. Inspect the report.');
}finally{
  tab?.close();
  await browser.close();
}
