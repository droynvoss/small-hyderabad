import {spawn} from 'node:child_process';
import {access,mkdtemp,readFile,realpath,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,dirname,join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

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

async function launchBrowser(flags=[]) {
  const binary=await browserPath();
  const root=await realpath(tmpdir());
  const profile=await mkdtemp(join(root,'smallhyd-map-'));
  const browser=spawn(binary,[
    '--headless',...flags,'--enable-unsafe-swiftshader','--no-first-run','--disable-background-networking',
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

export {desktop,touch,launchBrowser,openPage,until,freezeScene,viewport};
