import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {access,mkdir,mkdtemp,readFile,realpath,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,dirname,join,resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';
import {parseArgs} from 'node:util';
import {caseView,mapRegressionCases,replayView} from '../tests/map-regression-cases.mjs';

const {values:args}=parseArgs({options:{case:{type:'string'},route:{type:'string'},list:{type:'boolean'},mobile:{type:'boolean'}}});
if(args.list){
  for(const fixture of mapRegressionCases)console.log(fixture.id,fixture.name);
  process.exit(0);
}

const cases=mapRegressionCases.filter(scene=>(!args.case||scene.id===args.case)&&(!args.route||scene.route===args.route));
assert.ok(cases.length,'Unknown regression case. Run npm run test:map -- --list');
const app=new URL(process.env.MAP_TEST_URL||'http://127.0.0.1:5173/');
assert.ok(app.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(app.hostname),
  'MAP_TEST_URL must point to a local Vite development server');
const artifacts=resolve('.cache/map-regressions');
const desktop={width:1080,height:740,mobile:false};
const touch={width:390,height:780,mobile:true};

async function browserPath() {
  if(process.env.MAP_TEST_CHROME)return process.env.MAP_TEST_CHROME;
  const windows=[process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA]
    .filter(Boolean).flatMap(root=>[join(root,'Google','Chrome','Application','chrome.exe'),
      join(root,'Microsoft','Edge','Application','msedge.exe')]);
  const macos=['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'];
  const linux=['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser','/usr/bin/microsoft-edge'];
  for(const path of process.platform==='win32'?windows:process.platform==='darwin'?macos:linux){
    try{await access(path);return path;}catch{}
  }
  throw Error('Install Chrome, Chromium or Edge, or set MAP_TEST_CHROME to its executable.');
}

async function until(check,label,timeout=35_000) {
  const deadline=Date.now()+timeout;
  while(Date.now()<deadline){
    const answer=await check();
    if(answer)return answer;
    await delay(170);
  }
  throw Error('Timed out waiting for '+label);
}

async function launchBrowser() {
  const binary=await browserPath();
  const root=await realpath(tmpdir());
  const profile=await mkdtemp(join(root,'smallhyd-map-'));
  const browser=spawn(binary,[
    '--headless','--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking',
    '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank',
  ],{stdio:'ignore',windowsHide:true});
  let startError;
  browser.once('error',error=>{startError=error;});
  async function close(){
    if(browser.exitCode===null&&browser.signalCode===null){
      await new Promise(resolve=>{
        browser.once('close',resolve);
        browser.kill();
        const timer=setTimeout(resolve,2000);
        timer.unref();
      });
    }
    const verified=await realpath(profile);
    if(dirname(verified)===root&&basename(verified).startsWith('smallhyd-map-')){
      await rm(verified,{force:true,recursive:true,maxRetries:6,retryDelay:200}).catch(()=>{});
    }
  }
  try{
    const port=await until(async()=>{
      if(startError)throw startError;
      if(browser.exitCode!==null)throw Error('Browser exited during startup');
      const text=await readFile(join(profile,'DevToolsActivePort'),'utf8').catch(()=>undefined);
      return text?.split(/\r?\n/)[0];
    },'the isolated browser',12_000);
    return {origin:'http://127.0.0.1:'+port,close};
  }catch(error){await close();throw error;}
}

async function openPage(origin) {
  const response=await fetch(origin+'/json/new?about:blank',{method:'PUT'});
  const tab=await response.json();
  const socket=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{
    socket.addEventListener('open',resolve,{once:true});
    socket.addEventListener('error',reject,{once:true});
  });
  let sequence=0;
  const pending=new Map(),exceptions=[];
  socket.onmessage=event=>{
    const message=JSON.parse(event.data);
    if(message.method==='Runtime.exceptionThrown')exceptions.push(message.params.exceptionDetails.exception?.description??message.params.exceptionDetails.text);
    // City.safeTick catches frame errors to keep input responsive. They
    // still fail the scene even if Runtime.exceptionThrown never fires.
    if(message.method==='Runtime.consoleAPICalled'&&message.params.type==='error'&&
       message.params.args[0]?.value==='Map frame failed'){
      exceptions.push(message.params.args.map(arg=>arg.description??arg.value).join(' '));
    }
    pending.get(message.id)?.(message);
  };
  function send(method,params={}){
    return new Promise((resolve,reject)=>{
      const id=++sequence;
      const timer=setTimeout(()=>{pending.delete(id);reject(Error(method+' timed out'));},45_000);
      pending.set(id,message=>{
        clearTimeout(timer);pending.delete(id);
        if(message.error)reject(Error(message.error.message));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({id,method,params}));
    });
  }
  async function evaluate(expression){
    const result=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if(result.exceptionDetails)throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);
    return result.result.value;
  }
  async function call(method,...params) {
    return evaluate('window.mapRegression.'+method+'(...'+JSON.stringify(params)+')');
  }
  function close(){socket.close();}
  return {send,evaluate,call,close,exceptions};
}

function freezeScene() {
  const NativeDate=Date;
  const time=NativeDate.UTC(2026,6,6,13,30);
  function SceneDate(...parts){
    if(!new.target)return new NativeDate(time).toString();
    return Reflect.construct(NativeDate,parts.length?parts:[time],new.target);
  }
  Object.setPrototypeOf(SceneDate,NativeDate);
  SceneDate.prototype=NativeDate.prototype;
  SceneDate.now=()=>time;
  window.Date=SceneDate;
  let random=938417;
  Math.random=()=>{
    random=(Math.imul(random,1664525)+1013904223)>>>0;
    return random/4294967296;
  };
  const original=window.fetch;
  window.fetch=(resource,options)=>{
    const url=new URL(resource instanceof Request?resource.url:String(resource),location.href);
    if(url.pathname.endsWith('/api/live-flights')){
      return Promise.resolve(Response.json({source:'adsb.lol',state:'quiet',observedAt:time,serverTime:time,flights:[]}));
    }
    if(url.pathname.endsWith('/api/flight-route'))return Promise.resolve(Response.json({route:null}));
    return original(resource,options);
  };
}

async function viewport(tab,size){
  await tab.send('Emulation.setDeviceMetricsOverride',{...size,deviceScaleFactor:1});
  await tab.send('Emulation.setTouchEmulationEnabled',{enabled:size.mobile,maxTouchPoints:2});
}

async function roadCheck(tab,fixture) {
  const {runs,levelGap}=await tab.call('roadMetrics',fixture.routes,fixture.crossing);
  for(const run of runs){
    const at=run.name+' at '+run.point.join(', ');
    assert.ok(run.jump<.44,at+' jumps '+run.jump.toFixed(3)+' map units');
    assert.ok(run.climb<.20,at+' has a height step of '+run.climb.toFixed(3));
    assert.ok(run.turn<.48,at+' snaps its heading by '+run.turn.toFixed(3)+' radians');
    assert.ok(run.wall>.10,at+' enters a mapped building');
    assert.ok(run.deckError<.17,at+' has no matching pavement at the vehicle’s level (error '+run.deckError.toFixed(3)+')');
  }
  if(fixture.crossing)assert.ok(levelGap>.65,'Flyover and underpass are too close vertically ('+levelGap.toFixed(3)+')');
}

async function waterCheck(tab,fixture) {
  const {wet,dry}=await tab.call('waterMetrics',fixture.wet,fixture.dry??[]);
  for(const sample of wet)assert.ok(sample.clearance>.02,sample.point.join(', ')+' lost water above the terrain');
  for(const sample of dry)assert.equal(sample.water,false,sample.point.join(', ')+' covers the island with water');
}

async function checkDetailOverlay(tab) {
  const state=await tab.evaluate(`(()=>{
    const card=document.getElementById('map-detail'),body=document.getElementById('detail-body');
    const about=document.getElementById('about-dialog');
    const links=[...document.querySelectorAll('#map-detail-nearby button')];
    const compact=body.clientHeight>0&&links.every(link=>link.offsetTop===links[0].offsetTop)
      &&card.clientHeight<=innerHeight*.4;
    document.getElementById('about-button').click();
    document.getElementById('changelog-tab').click();
    const rect=about.getBoundingClientRect();
    const onTop=about.matches(':modal')&&about.contains(document.elementFromPoint(rect.x+12,rect.bottom-12))
      &&getComputedStyle(card).opacity==='0'&&getComputedStyle(document.querySelector('.bottom-dock')).opacity==='0';
    about.close();
    document.getElementById('about-button').click();
    document.getElementById('credits-tab').click();
    const credits=about.matches(':modal')&&document.getElementById('credits-tab').getAttribute('aria-selected')==='true';
    about.close();
    return {onTop,retained:card.open&&body.clientHeight>0,compact,credits};
  })()`);
  assert.ok(state.onTop&&state.retained,'Modal must cover map controls and preserve the selection');
  assert.ok(state.compact,'Selection should open directly with a single row of nearby places');
  assert.ok(state.credits,'Credits must remain accessible from About');
}

async function cardCheck(tab,fixture) {
  // Hold the gear while the card moves the control strip. A click synthesized
  // at the old coordinates would now land on Rotate.
  const gear=await tab.evaluate(`(()=>{
    const r=document.getElementById('layers-button').getBoundingClientRect();
    return {x:r.left+r.width/2,y:r.top+r.height/2};
  })()`);
  await tab.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[gear]});
  await tab.call('selectPlace',fixture.place);
  await tab.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await until(()=>tab.evaluate("!document.getElementById('layers-panel').hidden"),'Settings stays on the original touch target',2000);
  await tab.evaluate("document.getElementById('layers-button').click()");
  // Compare the same world samples before and after moving the pointer.
  // Nearby sites can still be fading their lights in after the camera stops.
  // Establish a steady baseline before injecting any pointer input.
  let baseline;
  const card=await until(async()=>{
    if((await tab.call('cityOverview')).animating)return false;
    const state=await tab.call('card');
    const stable=baseline&&state.lightLevels.every((level,i)=>level===baseline[i]);
    baseline=state.lightLevels;
    return stable&&state.open&&state.shifted&&baseline.some(level=>level>.005)&&state;
  },'mobile landmark card and night lighting');
  assert.ok(card.landmarkY<card.panelY-60,'The selected landmark sits too close to the card');
  await tab.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:78,y:171});
  await delay(150);
  assert.deepEqual((await tab.call('card')).lightLevels,card.lightLevels,'Night lighting changed on pointer hover');
  const {before,shifted}=await tab.call('lightStability');
  assert.ok(before.some(level=>level>.005),'The selected landmark has no illuminated surfaces');
  assert.deepEqual(shifted,before,'Fixed world positions changed lighting when the camera crossed the texture grid');
  await checkDetailOverlay(tab);
  const touchLayout=await tab.evaluate(`(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const tools=['#layers-button','#rotate','#compass','#shuffle'].map(rect);
    const dock=rect('.bottom-dock'),status=rect('#transport-status');
    document.getElementById('layers-button').click();
    const settings=document.querySelectorAll('#layers-panel [data-mode]').length===4&&
      document.querySelectorAll('#layers-panel [data-layer]').length===7&&
      !document.querySelector('#layers-panel :is(p,a,button:not([data-mode]))')&&
      ![...document.querySelectorAll('#camera-controls,#minimap')].some(el=>el.offsetWidth);
    document.getElementById('layers-button').click();
    return settings&&Math.abs(status.left+status.width/2-innerWidth/2)<1&&
      tools.every((r,i)=>r.width>0&&r.left===tools[0].left&&r.bottom<(tools[i+1]??dock).top);
  })()`);
  assert.ok(touchLayout,'Mobile tools must clear the dock and settings must only show layers and lighting');
  const {x,y}=await tab.evaluate(`(()=>{
    const r=document.querySelector('#map-detail .panel-heading').getBoundingClientRect();
    return {x:r.left+60,y:r.top+20};
  })()`);
  for(const [type,offset] of [['touchStart',0],['touchMove',28],['touchMove',56],['touchEnd',0]]){
    await tab.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:y+offset}]});
  }
  await until(()=>tab.evaluate("!document.getElementById('map-detail').open"),'Swipe to dismiss detail card',2500);
  await until(async()=>!(await tab.call('card')).shifted,'the full view after closing the card');

  // A moving pin can be recycled before its touch ends. The next pan must
  // still be treated as one finger, even when no pointerup reached the map.
  await tab.evaluate(`(()=>{
    const pin=document.createElement('button');
    document.getElementById('map').append(pin);
    pin.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'touch',isPrimary:true,pointerId:81,clientX:70,clientY:270}));
    pin.remove();
  })()`);
  const view=await tab.call('cityOverview');
  for(const [type,x] of [['touchStart',160],['touchMove',200],['touchMove',238],['touchEnd',0]]){
    await tab.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:280}]:[]});
  }
  const moved=await until(async()=>{
    const next=await tab.call('cityOverview');
    return Math.hypot(next.x-view.x,next.z-view.z)>.5&&next;
  },'single-finger drag after losing a pin');
  assert.ok(Math.abs(moved.span/view.span-1)<.01,'Stale touch turned a pan into a pinch');
  const point=await tab.evaluate(`(()=>{
    const r=document.getElementById('about-button').getBoundingClientRect();
    return {x:r.x+r.width/2,y:r.y+r.height/2};
  })()`);
  await tab.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
  await tab.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await until(()=>tab.evaluate("document.getElementById('about-dialog').open"),'first native tap after a swipe',3000);
  await tab.evaluate("document.getElementById('about-dialog').close()");
}

async function stationAccessCheck(tab,fixture) {
  await tab.call('selectPlace',fixture.place);
  await until(()=>tab.evaluate("document.querySelector('#map-detail')?.open&&!document.querySelector('#station-access')?.hidden"),
    fixture.name+' station access panel');
  await tab.evaluate(`(()=>{
    document.querySelector('#station-access summary').click();
  })()`);
  const button='[data-access-id="'+fixture.access+'"]';
  const lookup='document.querySelector('+JSON.stringify(button)+')';
  await until(()=>tab.evaluate('Boolean('+lookup+')'),fixture.name+' mapped access button');
  await tab.evaluate(lookup+'.click()');
  const overlay=await until(()=>tab.call('stationAccess'),fixture.name+' access highlight');
  assert.equal(overlay.station,fixture.place);
  assert.ok(overlay.count>0,fixture.name+' highlight is empty');
  if(fixture.accessParts){
    assert.equal(overlay.count,fixture.accessParts,fixture.name+' must preserve gaps at crossings');
    if(args.mobile)await until(async()=>(await tab.call('stationAccess'))?.framed,fixture.name+' fits above the mobile card',6500);
  }
  assert.equal(await tab.evaluate(lookup+".getAttribute('aria-pressed')"),'true');
}

async function overviewCheck(tab,fixture){
  const citySummary=/^[\d,]+ landmarks · [\d,]+ localities$/;
  const featured=await until(()=>tab.evaluate(`(() => {
    const pins=[...document.querySelectorAll('.overview-landmark')].filter(pin=>pin.style.visibility==='visible');
    return pins.length>=10&&pins.map(pin=>pin.dataset.place);
  })()`),'featured landmarks at city approach');
  for(const id of ['charminar','golconda','hussain-sagar','nehru-zoological-park','kbr-national-park'])
    assert.ok(featured.includes(id),id+' is missing from the approach');
  assert.equal(await tab.evaluate("document.querySelector('[data-place=airport]').style.visibility"),'hidden');

  await tab.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]});
  try{
    for(const mode of ['city','metro','rail','aircraft','bus']){
      if(mode!=='city')await tab.evaluate(`document.querySelector('#focus-${mode}').click()`);
      if(mode==='metro'){
        const {stations}=JSON.parse(await readFile('public/data/transit.json','utf8'));
        const expected=stations.filter(s=>s.kind==='metro'&&!s.offMap).length;
        await until(async()=>!(await tab.call('cityOverview')).animating,'Metro network fitted');
        assert.ok(await tab.evaluate("!document.querySelector('.gesture-hint').getClientRects().length"),'Loading hints must clear the Metro map');
        const stops=await tab.evaluate(`[...document.querySelectorAll('.station-symbol.metro')].map(symbol=>{
          const pin=symbol.parentElement,rect=pin.getBoundingClientRect();
          const target=document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2);
          return {name:pin.dataset.tip,visible:getComputedStyle(pin).visibility==='visible',
            hit:pin.contains(target),named:!pin.classList.contains('station-compact')};
        })`);
        assert.equal(stops.length,expected,'Every station should remain registered for zoom and search');
        const targets=stops.filter(s=>s.visible);
        assert.ok(targets.length>0&&targets.length<expected,'Declutter repeated icons in network view');
        assert.deepEqual(targets.filter(s=>!s.hit).map(s=>s.name),[],'Visible Metro markers must be unobstructed');
        assert.ok(targets.some(s=>s.named&&s.name==='Ameerpet'),'Retain the interchange name');
        const metroSummary=()=>tab.evaluate("document.querySelector('#transport-status').textContent");
        await until(async()=>/^3 lines · 57 stations · \d+ trains · 2026 timetable$/.test(await metroSummary()),'Metro schedule');
        const summary=await metroSummary();
        const active=Number(summary.match(/(\d+) trains/)[1]);
        assert.ok(active>0,'The fixed test clock should be in service hours');
        await until(()=>tab.evaluate(`[...document.querySelectorAll('.rail-pin[data-line]:not([hidden])')]
          .reduce((sum,p)=>sum+1+Number(p.dataset.extra||0),0)===${active}`),'All Metro trains represented on the fitted map');
        await tab.evaluate("document.querySelector('.rail-pin[data-line][data-extra]:not([hidden])').click()");
        assert.ok(await tab.evaluate("document.querySelectorAll('.service-chooser:modal button').length>=3"));
        await tab.evaluate("document.querySelector('.service-chooser button:last-child').click()");
        await tab.evaluate("document.querySelector('.station-pin[data-tip=Ameerpet]').click()");
        await until(()=>tab.evaluate("document.querySelectorAll('#metro-departures div').length===4"),'Ameerpet departures');
        assert.match(await tab.evaluate("document.querySelector('#map-detail-text').textContent"),/5 minutes/);
        await tab.evaluate("document.querySelector('#metro-departures button').click()");
        await until(async()=>{
          const state=await tab.call('cityOverview');
          return state.tracking&&!state.animating&&state.selected==='metro-train';
        },'Track a scheduled Metro departure');
        assert.equal(await metroSummary(),summary);
        assert.match(await tab.evaluate("document.querySelector('#map-detail-type').textContent"),/ · Train [0-9]+$/);
        assert.ok(await tab.evaluate("document.querySelector('#rail-route-stops li.next-stop, #rail-route-stops li[aria-current]')!==null"));
        await until(()=>tab.evaluate("!!document.querySelector('.rail-pin[data-line][aria-pressed=true]:not([hidden])')"),'Metro train pin');
        assert.match(await tab.evaluate("document.querySelector('.rail-pin[data-line][aria-pressed=true]:not([hidden])').textContent.trim()"),/^\d{2}$/);
        await tab.evaluate("document.querySelector('#map-detail').close()");
        await until(async()=>!(await tab.call('cityOverview')).tracking,'Stop following Metro');
        // The standard still-image fixture disables City trains.
        await tab.evaluate(`(()=>{
          const layer=document.getElementById('layer-trains');
          layer.checked=true;
          layer.dispatchEvent(new Event('change'));
        })()`);
        for(const focus of ['city','metro']){
          await tab.call('setTransportFocus',focus);
          await until(()=>tab.evaluate(`[...document.querySelectorAll('.rail-pin[data-line]:not([hidden])')].some(pin=>{
            const r=pin.getBoundingClientRect();
            if(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)!==pin)return false;
            pin.click();
            return true;
          })`),'Clickable Metro train in '+focus);
          const state=await tab.call('cityOverview');
          assert.ok(state.tracking&&state.mode===focus&&state.selected==='metro-train');
          assert.match(await tab.evaluate("document.querySelector('#map-detail-title').textContent"),/Line → /);
          await tab.evaluate("document.querySelector('#map-detail').close()");
          await until(async()=>!(await tab.call('cityOverview')).tracking,'Release Metro train in '+focus);
        }
      }
      if(mode==='bus'){
        await until(()=>tab.evaluate("document.querySelector('.bus-pin.pushpak')!==null"),'Airport liner in Bus overview',15000);
        const busSummary=()=>tab.evaluate("document.querySelector('.city-status').innerText");
        await until(async()=>/^\d+ routes · \d+ buses · 2026 timetable$/.test(await busSummary()),'Bus timetable summary');
        const totals=await busSummary();
        await tab.evaluate("document.querySelector('.bus-pin.pushpak').click()");
        await until(async()=>{
          const state=await tab.call('cityOverview');
          return state.tracking&&state.span<=41;
        },'Bus selection follows an airport liner');
        assert.ok(await tab.evaluate(`(()=>{
          const card=document.querySelector('#map-detail');
          return card.open&&card.scrollWidth<=card.clientWidth+1&&
            document.querySelector('#map-detail-title').textContent.startsWith('Bus ')&&
            document.querySelector('#map-detail-type').textContent==='TGSRTC · Pushpak Airport service'&&
            document.querySelectorAll('#rail-route-stops li').length>2;
        })()`),'Pushpak route and stops fit the detail card');
        assert.equal(await busSummary(),totals);
        await tab.evaluate("document.querySelector('.bus-pin[aria-pressed=true]')?.click()");
        assert.equal(await busSummary(),totals);
        // The clock is frozen. Competing trips at Secunderabad must not
        // exchange button ownership while their positions are unchanged.
        await tab.call('prepareView',caseView({...fixture,at:[388,-325],angle:0,polar:.65},145));
        await until(()=>tab.evaluate("document.querySelectorAll('.bus-pin').length>=3"),'Station bus numbers');
        await delay(1000);
        assert.ok(await tab.evaluate(`new Promise(resolve=>{
          const pins=[...document.querySelectorAll('.bus-pin')];
          let frames=0;
          function sample(){
            if(pins.length<3||pins.some(pin=>!pin.isConnected))return resolve(false);
            if(++frames===18)return resolve(true);
            requestAnimationFrame(sample);
          }
          sample();
        })`),'Stable bus numbers in a crowded station view');
      }
      await tab.call('prepareView',{...caseView(fixture,155),angle:1.38,place:mode==='metro'?'metro-ameerpet':'overview'});
      assert.equal((await tab.call('cityOverview')).mode,mode);
      await tab.evaluate("document.querySelector('#focus-city').click()");
      await until(async()=>{
        const state=await tab.call('cityOverview');
        return state.settled&&state.mode==='city'&&state.selected==='overview'&&!state.tracking&&Math.abs(state.angle)<.01;
      },'City frames the whole map from '+mode,8500);
      const summary=await tab.evaluate("document.querySelector('#transport-status').getBoundingClientRect().width>0 && document.querySelector('.city-status').innerText");
      assert.match(summary,citySummary,'City summary visible after leaving '+mode);
      if(mode==='bus'||mode==='rail'){
        assert.ok(await tab.evaluate("document.querySelector('#loading').hidden && !document.querySelector('#map').inert"));
        const before=(await tab.call('cityOverview')).span;
        await tab.evaluate("document.querySelector('#zoom-in').click()");
        await until(async()=>(await tab.call('cityOverview')).span<before*.8,'Zoom after '+mode);
        if(!args.mobile){
          await tab.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:490,y:360,deltaX:0,deltaY:-250});
          await until(async()=>(await tab.call('cityOverview')).span<before*.70,'Wheel after '+mode);
        }
      }
      if(mode==='bus'&&!args.mobile){
        // City keeps the flight feed enabled while a street-level bus is followed.
        const view=caseView({...fixture,at:[388,-325],polar:.65},56);
        await tab.call('prepareView',{...view,layers:{...view.layers,flights:true,traffic:true}});
        const status=()=>tab.evaluate("document.querySelector('.city-status').innerText");
        await until(()=>tab.evaluate("!!document.querySelector('.bus-pin')"),'Street-level bus in City');
        await tab.evaluate("document.querySelector('.bus-pin').click()");
        assert.match(await status(),/stops · 2026 timetable$/);
        await tab.evaluate("document.querySelector('#map-detail').close()");
        await until(async()=>citySummary.test(await status()),'City status after releasing a bus');
      }
    }
  }finally{
    await tab.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  }
}

async function checkCityTrain(tab,trainNumber) {
  const number=JSON.stringify(trainNumber);
  const {x,y}=await until(()=>tab.evaluate(`(()=>{
    const pin=[...document.querySelectorAll('.rail-pin:not([hidden])')].find(p=>p.textContent===${number});
    if(!pin)return;
    const r=pin.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    return document.elementFromPoint(x,y)===pin&&{x,y};
  })()`),'clickable City train '+trainNumber);
  if(args.mobile){
    await tab.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    await tab.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }else{
    for(const type of ['mousePressed','mouseReleased']){
      await tab.send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});
    }
  }
  await until(()=>tab.evaluate(`document.querySelector('#map-detail').open&&
    !document.querySelector('#rail-route-panel').hidden&&
    document.querySelector('#map-detail-title').textContent.startsWith(${number})&&
    document.querySelector('.rail-pin[aria-pressed=true]:not([hidden])')?.textContent===${number}`),
    'tracking and route for '+trainNumber,6000);
  await tab.evaluate("document.querySelector('#map-detail').close()");
}

async function run() {
  try{
    const response=await fetch(app,{signal:AbortSignal.timeout(2500)});
    if(!response.ok)throw Error('HTTP '+response.status);
  }catch(cause){
    throw Error('Start the local Vite server with npm run dev before checking '+app.href,{cause});
  }

  const browser=await launchBrowser();
  let tab,failures=0;
  try{
    tab=await openPage(browser.origin);
    await tab.send('Page.enable');
    await tab.send('Runtime.enable');
    await viewport(tab,args.mobile?touch:desktop);
    await tab.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await tab.send('Page.addScriptToEvaluateOnNewDocument',{source:'('+freezeScene.toString()+')()'});
    const url=new URL(app);
    url.searchParams.set('map-regression','1');
    await tab.send('Page.navigate',{url:replayView(url,cases[0])});
    await until(()=>tab.evaluate('Boolean(window.mapRegression&&!document.querySelector("#shuffle")?.disabled)'),
      'the development-only regression probe',45_000);

    for(const fixture of cases){
      let current=fixture.spans[0];
      const errorCount=tab.exceptions.length;
      try{
        let firstBlend=0,lastBlend=0;
        await viewport(tab,fixture.viewport??(args.mobile?touch:desktop));
        for(const span of fixture.spans){
          current=span;
          await tab.call('prepareView',caseView(fixture,span));
          if(!['overview','regional-landmark','rail-corridor','airfield'].includes(fixture.kind))await until(()=>tab.call('ready',fixture.at,fixture.model,fixture.expansion),fixture.name+' tiles and model');
          if(fixture.kind==='junction'){
            const samples=await until(async()=>{
              const profile=await tab.call('crossingSurvey',fixture.approaches);
              return profile.every(arm=>arm.every(sample=>sample.length))&&profile;
            },fixture.name+' road surfaces');
            for(const [index,arm] of samples.entries()){
              const {paintLift,bank}=fixture.approaches[index];
              for(const [i,sample] of arm.entries()){
                // At multi-level junctions check against the ground lane,
                // excluding the overpass and tunnel surfaces.
                const h=Math.max(...sample.filter(mm=>mm>=65&&mm<=240));
                const gap=(paintLift+(i===0 ? .9*bank : 0))*1000-h;
                assert.ok(gap>=0&&gap<=65,fixture.name+' arm '+index+' paint gap '+gap+' thousandths of a map unit');
              }
            }
          }
          if(fixture.trainNumber)await checkCityTrain(tab,fixture.trainNumber);
          if(fixture.kind==='rail-corridor'){
            for(const [layer,points,min] of [['mapped',fixture.mappedRail,.13],['route',fixture.routeRail,.07]]){
              if(!points)continue;
              await until(async()=>{
                const levels=await tab.call('railwayClearance',points,layer);
                const expected=fixture.railwayUnderpass?[.71,.84]:[min,.18];
                return levels.every(level=>level!==null&&level>=expected[0]&&level<=expected[1]);
              },fixture.name+' '+layer+' track above the terrain');
            }
            for(const point of fixture.railwayUnderpass??fixture.roadUnderRail??[]){
              await until(async()=>{
                const gap=await tab.call('railwayOverpassGap',point);
                return gap!==null&&gap<-.50&&gap>-.78;
              },fixture.name+' rail clearance at '+point.join(', '));
            }
            if(fixture.railwayOverpass){
              await until(async()=>{
                const gap=await tab.call('railwayOverpassGap',fixture.railwayOverpass);
                return gap!==null&&gap>.60&&gap<1.15;
              },fixture.name+' road deck clearance');
            }
          }
          if(fixture.kind==='regional-landmark'){
            const pin='[data-place="'+fixture.place+'"]';
            await until(async()=>{
              const state=await tab.call('expansionMetrics',fixture.expansion);
              return state?.overviewBuildings>0&&await tab.evaluate(
                'document.querySelector('+JSON.stringify(pin)+')?.style.visibility==="visible"');
            },fixture.name+' overview massings and pin',12000);
          }
          if(fixture.kind==='site'){
            const state=await tab.call('siteMetrics',fixture.model,Boolean(fixture.modelExtent));
            assert.ok(state?.geometry,fixture.name+' has no visible artwork');
            if(fixture.modelExtent)assert.ok(state.bounds?.every((n,i)=>n<=fixture.modelExtent[i]),
              fixture.name+' has geometry outside its site '+JSON.stringify(state.bounds));
            if(fixture.nightLights)assert.ok(state.lights>0,fixture.name+' has no lit facades');
            for(const finish of fixture.finishes??[])
              assert.ok(state.finishes.includes(finish),fixture.name+' is missing '+finish);
            if(fixture.animatedFinish)await until(async()=>{
              const stats=await tab.call('siteMetrics',fixture.model);
              return stats?.finishes.includes(fixture.animatedFinish);
            },fixture.name+' moving models');
            if(fixture.walkersBelow)await until(async()=>{
              const stats=await tab.call('siteMetrics',fixture.model);
              return stats&&(span<fixture.walkersBelow?stats.walkers>=fixture.walkerCount:stats.walkers===0);
            },fixture.name+' visitor detail at span '+span);
          }
          if(fixture.kind==='water')await waterCheck(tab,fixture);
          if(fixture.kind==='canopy'){
            await until(async()=>{
              const state=await tab.call('kbrPilotMetrics');
              if(state.sourceTrees<200||state.time!==fixture.time)return false;
              if(span>102)return state.base>0&&!state.closeTrees&&!state.facades&&state.coverage===0;
              if(span<47)return state.closeTrees>0&&state.facades>0&&state.coverage===1;
              return state.base>0&&state.closeTrees>0&&state.facades>0&&state.coverage>.12&&state.coverage<.88;
            },fixture.name+' detail at zoom '+span);
          }
          if(fixture.kind==='water-detail'){
            let samples;
            await until(async()=>{
              samples=await tab.call('waterDetailAt',fixture.wet);
              const surface=fixture.waterName??(fixture.model?'site-water':undefined);
              const closeUp=fixture.wideSpan&&span===fixture.spans.at(-1);
              return samples.every(sample=>sample.strength>.005&&(!surface||sample.name===surface)&&
                // Compare both directions after the asynchronous arrival fade.
                // A half-loaded frame is not the zoom level's target blend.
                (!fixture.wideSpan||Math.abs(sample.blend-sample.strength)<.001)&&
                (!closeUp||sample.blend>.97));
            },fixture.name+' top water shader',7500).catch(error=>{
              throw Error(error.message+' '+JSON.stringify(samples));
            });
            if(fixture.dry){
              if(fixture.id==='ramakrishnapuram-water-detail'){
                const {dry}=await tab.call('waterMetrics',[],fixture.dry);
                assert.ok(dry.every(sample=>!sample.water),fixture.name+' covers the shore roads');
              }
              const island=await tab.call('waterDetailAt',fixture.dry);
              assert.ok(island.every(sample=>sample.name!==fixture.waterName),fixture.name+' covers dry ground');
            }
            if(fixture.wideSpan){
              const blend=Math.min(...samples.map(sample=>sample.blend));
              if(!firstBlend)firstBlend=blend;
              assert.ok(blend>=lastBlend-.015,fixture.name+' fades out as the view zooms in');
              lastBlend=blend;
            }
          }
          if(fixture.ground){
            const groundModels=fixture.groundModels?[fixture.model,...fixture.groundModels]:fixture.model;
            for(const id of fixture.groundModels??[])await until(()=>tab.call('ready',fixture.at,id),id+' ground');
            const samples=await tab.call('terrainMetrics',groundModels,fixture.ground);
            for(const [i,point] of samples.entries()){
              const [min,max]=fixture.groundClearances?.[i]??[.025,.24];
              assert.ok(point.clearance>min&&point.clearance<max,
                point.point.join(', ')+' has missing, floating, or buried ground at '+point.clearance);
            }
          }
          if(fixture.pavement){
            const samples=await tab.call('corridorRoadClearance',fixture.model,fixture.pavement,fixture.elevated??[],fixture.trafficCeiling);
            for(const sample of samples){
              assert.ok(sample.deck!==null&&sample.deck>sample.min,sample.point.join(', ')+' is missing its road or elevated track surface');
              assert.ok(sample.above===null||sample.above<.018,
                sample.point.join(', ')+' intersects the new scenery at '+sample.above);
            }
          }
          // Entrances and enclosures can straddle tiles. Wait for each sampled tile.
          for(const point of fixture.clearEntrance??fixture.buildingProbes??[])
            await until(()=>tab.call('ready',point),fixture.name+' adjacent buildings at '+point.join(', '));
          if(fixture.clearEntrance){
            await until(async()=>{
              const samples=await tab.call('aviaryMetrics',fixture.clearEntrance);
              return samples?.every(sample=>sample.roof===null);
            },fixture.name+' entrance free of old buildings');
          }
          if(fixture.sightlines&&span===fixture.spans.at(-1)){
            let checks;
            await until(async()=>{
              checks=await tab.call('siteSightlines',fixture.model,fixture.sightlines);
              return checks?.every(item=>item?.visible);
            },fixture.name+' visible from the street',7500).catch(error=>{
              throw Error(error.message+' '+JSON.stringify(checks));
            });
          }
          if(fixture.rails){
            const samples=await tab.call('stationRailClearance',fixture.model,fixture.rails,Boolean(fixture.railOverpass));
            for(const sample of samples){
              assert.ok(sample.rail!==null&&sample.rail>.12&&sample.rail<.22,
                sample.point.join(', ')+' is missing its railhead at '+sample.rail);
              if(fixture.railOverpass)assert.ok(sample.gap!==null&&sample.gap>.51,
                sample.point.join(', ')+' has only '+sample.gap+' clearance below the road deck');
            }
          }
          if(fixture.raised){
            let heights;
            await until(async()=>{
              heights=await tab.call('metroStructureHeights',fixture.place,fixture.raised);
              return heights.length===fixture.raised.length&&heights.every(height=>height>.22&&height<5);
            },fixture.name+' raised deck and shelters',7500).catch(error=>{
              throw Error(error.message+' '+JSON.stringify(heights));
            });
          }
          if(fixture.mgbs&&span===fixture.spans[0]){
            const audit=await until(async()=>{
              const state=await tab.call('mgbsTransferClearance');
              return state?.terminal?.matchingBays?state:null;
            },fixture.name+' rendered station and terminal',14000);
            assert.deepEqual(audit.trainConflicts,[],'MGBS structures enter the metro loading gauge');
            assert.ok(audit.lamps>0&&audit.terminal.lamps>0,'Missing station or terminal night lights');
            for(const arm of audit.arms)assert.ok(arm.stairs&&arm.lift,'An MGBS arm is missing its stairs or lift '+JSON.stringify(audit.arms));
            for(const route of audit.segments){
              assert.ok(route.checked>6,route.name+' skywalk is incomplete');
              assert.deepEqual(route.missing,[],route.name+' has gaps in the skywalk roof');
              assert.deepEqual(route.collisions,[],route.name+' skywalk clips a base building');
              if(route.roadClear!==null)assert.ok(route.roadClear>.34,route.name+' skywalk encroaches on a roadway at '+JSON.stringify(route.roadPoint)+' with '+route.roadClear);
            }
            assert.equal(audit.terminal.matchingBays,30,'MGBS bays must use the departing fleet body and paint atlas');
            assert.equal(audit.terminal.buses.length,3);
            assert.ok(audit.terminal.buses.some(bus=>bus.distance>1)&&audit.terminal.buses.every(bus=>bus.roadHeight>.07),
              'Buses fail to pull out of the bays onto the road');
          }
          if(fixture.ameerpet&&span===fixture.spans[0]){
            const audit=await until(()=>tab.call('ameerpetClearance'),fixture.name+' loaded night geometry');
            assert.ok(audit.lightMeshes>0,'Ameerpet has no night illumination');
            for(const track of audit.travels)assert.equal(track.conflicts.length,0,track.line+' platform artwork enters a train clearance envelope '+JSON.stringify(track.conflicts));
            for(const arm of audit.approaches)assert.ok(arm.stair&&arm.lift&&arm.paved,
              'Missing stair, lift or landing in Arm '+arm.label+' '+JSON.stringify(arm));
            for(const lane of audit.roadClearance){
              assert.ok(lane.lane!==null,'Ameerpet missing lane at '+lane.point.join(', '));
              assert.equal(lane.collision.length,0,'Ameerpet model enters a traffic lane at '+JSON.stringify(lane));
            }
          }
          if(fixture.deckClearance&&span===fixture.spans[0]){
            const deck=await until(()=>tab.call('raidurgDeckClearance'),fixture.name+' corridor tiles and deck');
            assert.ok(deck.probes>400&&deck.roadProbes>12,fixture.name+' audit is missing parts of the deck or roads');
            assert.ok(deck.lowest>.42,fixture.name+' minimum road clearance '+deck.lowest);
            assert.equal(deck.intersections.length,0,'Deck overlaps a rendered building at '+JSON.stringify(deck.intersections.slice(0,8)));
            assert.equal(deck.trafficSupports.length,0,'Supports in a traffic lane at '+JSON.stringify(deck.trafficSupports));
            assert.equal(deck.blockedLandings.length,0,'Stair footings overlap a building or road at '+JSON.stringify(deck.blockedLandings));
            if(fixture.time==='night')assert.ok(deck.nightLights,'The skywalk lights are missing after dark');
          }
          if(fixture.kind==='aviary'){
            const points=await until(()=>tab.call('aviaryMetrics',fixture.buildingProbes),fixture.name+' surrounding buildings');
            for(const point of points)assert.equal(point.roof,null,point.point.join(', ')+' intersects a base-layer roof');
          }
          if(fixture.kind==='expansion'){
            const state=await until(async()=>{
              const sample=await tab.call('expansionMetrics',fixture.expansion,fixture.model,fixture.roadProbes);
              return sample?.roads.every(road=>road.clearance!==null)?sample:null;
            },fixture.name+' rendered road tiles',9000);
            assert.ok(state.painted,fixture.name+' still uses the fallback ground color');
            if(fixture.model)assert.ok(state.roofMeshes>0,fixture.name+' is missing its close-up geometry');
            if(fixture.nightLights)assert.ok(state.lights>0,fixture.name+' has no lit meshes');
            if(fixture.lampPool)assert.ok(state.lampSources>0,fixture.name+' has no lanterns in the night light pool');
            if(fixture.expansion==='iit-hyderabad'){
              assert.ok(state.onCampus,fixture.name+' could not be reached by the regional camera');
              assert.ok(state.elevationRange[1]-state.elevationRange[0]>6,fixture.name+' has no measured relief');
            }
            for(const {point,clearance,artAboveDeck} of state.roads){
              assert.ok(clearance>.015&&clearance<1.4,point.join(', ')+' has a missing, floating, or buried road join ('+clearance.toFixed(3)+')');
              if(fixture.roadArtworkClear)assert.ok(artAboveDeck<.055,point.join(', ')+' has model geometry cutting through the driving lane');
            }
          }
        }
        if(fixture.wideSpan){
          assert.ok(firstBlend>.02&&firstBlend<.97,fixture.name+' has no intermediate fade');
          await tab.call('prepareView',caseView(fixture,fixture.spans[0]));
          await until(async()=>{
            const samples=await tab.call('waterDetailAt',fixture.wet);
            return samples.every(sample=>Math.abs(sample.blend-firstBlend)<.02);
          },fixture.name+' gradual zoom-out',5000);
          current=fixture.wideSpan;
          await tab.call('prepareView',caseView(fixture,current));
          await until(async()=>{
            const samples=await tab.call('waterDetailAt',fixture.wet);
            return samples.every(sample=>sample.name!==null&&!sample.painted);
          },fixture.name+' plain wide-zoom water surface',5000);
        }
        if(fixture.mgbs){
          const view=await tab.call('cityOverview');
          await tab.evaluate("document.querySelector('#rotate').click()");
          await until(async()=>{
            const rotated=await tab.call('cityOverview');
            const turn=rotated.angle-view.angle;
            return Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn))-Math.PI/4)<.05&&
              Math.abs(rotated.span-view.span)<1;
          },fixture.name+' close-up camera rotation');
        }
        if(fixture.kind==='airfield'||fixture.ameerpet||fixture.id==='nampally-rail-works'){
          // A loaded child can still disappear if its parent is hidden on a mode switch.
          try{
            for(const mode of ['bus','metro','rail','aircraft','city']){
              await tab.call('setTransportFocus',mode);
              if(mode==='bus'&&fixture.place==='airport'){
                await tab.call('prepareView',caseView({...fixture,at:[-88,22],angle:0,place:'bus-network'},4543));
                await until(()=>tab.evaluate("document.querySelector('[data-place=airport]')?.style.visibility==='visible'"),
                  'RGIA pin at bus network scale');
              }
              await tab.call('prepareView',caseView({...fixture,place:'overview'},fixture.spans.at(-1)));
              await tab.evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true))))');
              if(fixture.kind==='airfield'){
                await until(()=>tab.call('airfield',fixture.place),fixture.name+' and label in '+mode,20000);
                if(mode==='bus'&&fixture.place==='airport'){
                  await until(async()=>(await tab.call('apronDetail')).tugs>0,'RGIA ground fleet');
                  const apron=await tab.call('apronDetail');
                  assert.ok(apron.count>100&&apron.min>.04&&apron.max<.065,JSON.stringify(apron));
                  assert.equal(apron.fireTrucks,6);
                  const loop=await tab.call('pushpakLoop');
                  assert.ok(loop.samples>400&&loop.stops.length===2&&loop.stops.every(y=>y>.98),'Both Pushpak calls must be elevated');
                  assert.deepEqual(loop.problems,[],'Blocked Pushpak access');
                }
              }else{
                assert.deepEqual(await tab.call('groundTransit',fixture.place),{station:true,tracks:true},
                  fixture.name+' lost its ground geometry in '+mode);
              }
            }
          }finally{
            await tab.call('setTransportFocus','city');
          }
        }
        if(fixture.railHighlight){
          await tab.call('setTransportFocus','rail');
          try{
            for(const span of [360,920]){
              await tab.call('prepareView',caseView(fixture,span));
              await until(async()=>{
                const levels=await tab.call('railwayClearance',fixture.highlightRail??fixture.mappedRail??fixture.routeRail,'highlight');
                return levels.every(level=>level!==null&&level>(span<750?.06:.20)&&level<.32);
              },fixture.name+' railway highlight at span '+span);
            }
          }finally{
            await tab.call('setTransportFocus','city');
          }
        }
        if(fixture.kind==='overview'){
          await overviewCheck(tab,fixture);
          const {polar}=await tab.call('cityOverview');
          for(const id of ['rmz-nexity-garden','knowledge-city-garden-court']){
            await tab.call('selectPlace',id);
            const view=await until(async()=>{
              const state=await tab.call('cityOverview');
              return state.selected===id&&!state.animating&&state;
            },id+' selection');
            assert.ok(Math.abs(view.polar-polar)<.001,id+' changed the camera tilt');
          }
        }
        if(fixture.kind==='road')await roadCheck(tab,fixture);
        if(fixture.kind==='card')await cardCheck(tab,fixture);
        if(fixture.access)await stationAccessCheck(tab,fixture);
        if(fixture.fullReservoir){
          await viewport(tab,touch);
          await tab.call('selectPlace',fixture.place);
          const frame=await until(()=>tab.call('reservoirFraming',fixture.fullReservoir),fixture.name+' search framing');
          assert.ok(frame.maxX<1&&frame.maxY<1,fixture.name+' search clips a shoreline ('+JSON.stringify(frame)+')');
        }
        if(fixture.returnFromCampus){
          await tab.evaluate("document.querySelector('#focus-city').click()");
          await until(async()=>(await tab.call('cityOverview')).settled,'City returns from IIT Hyderabad');
          const extent={...caseView(fixture),lon:args.mobile?78.29:78.403,lat:17.493,
            span:args.mobile?8250:5250,angle:args.mobile ? .35 : 0,place:'overview'};
          await tab.call('prepareView',extent);
          await until(()=>tab.evaluate(`[...document.querySelectorAll('[data-place="iit-hyderabad"]')].some(pin=>pin.style.visibility==='visible')`),
            'IIT Hyderabad pin on the regional map');
          const state=await tab.call('expansionMetrics','iit-hyderabad',null,null);
          assert.ok(state&&!state.onCampus&&state.overviewBuildings,'IIT terrain and massings do not appear alongside Hyderabad');
          await tab.evaluate(`document.querySelector('[data-place="iit-hyderabad"]').click()`);
          await until(async()=>(await tab.call('expansionMetrics','iit-hyderabad',null,null))?.onCampus,
            'IIT Hyderabad opens from the regional map pin');
        }
        assert.deepEqual(tab.exceptions.slice(errorCount),[],'Unhandled browser errors');
        console.log('PASS',fixture.name);
      }catch(error){
        failures++;
        console.error('FAIL',fixture.name,'at span',current,'\n',error.message,'\n',replayView(app,fixture,current));
        try{
          const {data}=await tab.send('Page.captureScreenshot',{format:'png'});
          await mkdir(artifacts,{recursive:true});
          const file=join(artifacts,fixture.id+(args.mobile?'-touch':'')+'.png');
          await writeFile(file,Buffer.from(data,'base64'));
          console.error('Screenshot',file);
        }catch{}
      }
    }
  }finally{
    tab?.close();
    await browser.close();
  }
  if(failures)process.exitCode=1;
  else console.log(cases.length+' rendered scene checks passed.');
}

await run().catch(error=>{console.error(error.message);process.exitCode=1;});
