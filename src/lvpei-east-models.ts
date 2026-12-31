import { eastShops,setback,type EastShop } from './lvpei-east-places';
import type { SiteArt,Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';

const stone='#efe7d8',steel='#84959c',glass='#29556b',brass='#b48852',wood='#76462f';

const walks:Record<string,number>={
  'hyderabad-house':1.27,'sbi-mount-pleasant':.41,'maharishi-house':.48,'au-bank':.22,
  centro:.53,'icici-uma':.45,'astral-heights':.23,'pragna-hospital':1.16,
  'row-6':.29,'row-7':.21,'row-8':.81,'row-10':.88,'row-12':.11,
  'row-16':.37,'row-17':1.01,'row-20':.85,'row-21':1.07,'row-22':.25,'row-23':.18,'row-24':.18,
};

function* build(art:SiteArt,shop:EastShop){
  const [id,,kind,caption,paint,,x,z,t,w,d,h]=shop;
  const c=Math.cos(t),s=Math.sin(t),apron=setback(w,d),depth=d-apron;
  const at=(u:number,v:number):MapPoint=>[x+u*c+(d/2-apron+v)*s,z-u*s+(d/2-apron+v)*c];
  // Doors, wheel stops, parked vehicles and pavement share this landing.
  const extension=walks[id]??0,run=Math.min(extension,.17);
  const floor=.41,recess=Math.min(depth*.38,id==='centro'?.62:.179);
  const band=(u:number,width:number,from:number,to:number)=>[
    at(u-width/2,from),at(u+width/2,from),at(u+width/2,to),at(u-width/2,to),
  ];
  const landing=art.gradeRange(band(0,w,-recess,apron+run));
  const rear=art.gradeRange(band(0,w,-depth,-recess));
  const y=Math.max(art.floor(...at(0,0))+.053,landing.high+.053,rear.high-h+.26);
  const p=(u:number,v:number,r:number):Point3=>{const [a,b]=at(u,v);return [a,y+r,b]};
  const box=(u:number,v:number,r:number,W:number,D:number,H:number,color:string,
    finish:Parameters<SiteArt['box']>[8]='solid')=>art.box(...at(u,v),W,D,H,y+r,color,t,finish);
  const sign=(word:string,mid:number,level:number,width:number,height:number,backing:string,color:string)=>{
    box(mid,.027,level,width,.053,height,backing);
    (art.signs??=[]).push({caption:word,backing,color,lit:true,
      a:p(mid-width*.46,.057,level+.009),b:p(mid+width*.46,.057,level+.009),c:p(mid-width*.46,.057,level+height-.009)});
  };
  const food=kind==='Restaurant'||kind==='Sweet shop'||kind==='Food counter';
  const twin=id==='astral-heights',drive=id==='centro',office=id==='maharishi-house';
  const frame=food?wood:kind==='Watches'?brass:steel,shell=food||drive?stone:office?'#ccbdab':'#d4d6ce';
  const base=Math.min(landing.low,rear.low)-y-.08;
  box(0,-recess/2,base,w,recess,-base,shell);
  box(0,apron/2,base,w,apron,-base-.03,'#c8bcaa','ground');
  box(0,-(depth+recess)/2,base,w,depth-recess,h-base,shell,'architectural');
  box(0,-recess/2,floor,w,recess,h-floor,shell,'architectural');
  box(0,-recess+.006,0,w-.042,.01,floor,glass,'glass');
  for(const k of [-1,1]){
    const u=(w/2-.018)*k;
    box(u,-recess/2,0,.036,recess,floor,frame);
    box(u,apron/2,-.03,.022,apron,.07,steel);
    box(u,-depth/2,h,.025,depth,.054,shell);
    const planter=at(k*(w/2-.103),apron*.53);
    art.cylinder(...planter,.051,.095,y-.03,'#ae6747',8,.069);
    art.cylinder(...planter,.085,.127,y+.065,k>0?'#50823d':'#385f3c',8,.041);
  }
  const bays=twin||drive?2:1,span=w/bays;
  for(let j=0;j<bays;j++){
    const mid=span*(j-(bays-1)/2),door=drive?.29:.257;
    const center=drive?mid*1.16:mid;
    for(const k of [-1,1]){
      const u=center+k*door/2;
      box(u,-.018,0,.017,.04,.322,frame);
      box(center+k*door*.24,-.023,0,door*.46,.018,.311,glass,'glass');
      box(center+k*.017,-.005,.089,.006,.013,.087,brass);
      const edge=mid+k*(span/2-.043)-(drive&&j===0&&k===1?.31:drive&&j===1&&k===-1?-.31:0);
      const m=(u+edge)/2,width=Math.abs(edge-u)-.018;
      box(m,-.055,0,width,.107,.035,frame);
      box(m,-.063,.309,width,.113,.018,'#ffdf9a','window-light');
      const count=Math.max(1,Math.round(width/.324));
      for(let i=0;i<count;i++){
        const q=m+width*((i+.5)/count-.5);
        box(q-width/count*.48,-.028,.035,.012,.034,.274,frame);
        if(food&&!(id==='friends-shawarma'&&k>0)){
          box(q,-.107,.034,.022,.022,.074,wood);
          box(q,-.107,.108,width/count*.66,.092,.011,brass);
          if(kind==='Sweet shop')for(let f=-1;f<=1;f++)box(q+f*.051,-.109,.119,.042,.06,.029,f?'#efb951':'#f2ddad');
        }else if(kind==='Electronics'||drive||kind==='Watches'){
          for(let r=0;r<2;r++){
            box(q,-.09,.06+r*.108,width/count*.82,.078,.017,stone);
            box(q,-.096,.077+r*.108,width/count*.51,.052,drive?.032:.067,r?'#253443':brass);
          }
        }
      }
    }
    for(let k=0;k<3;k++)box(center,.018+.032*k,-.03,door+.079,.032,.03-.009*k,stone);
    if(id==='chutneys'){
        // The Road No. 3 branch has a timber portal and backlit script over its doors.
        box(mid,.024,.343,1.002,.046,.181,wood);
        sign(caption,mid,.352,.816,.163,'#fffef0','#1c231b');
      }else if(caption){
      const light=drive||id==='au-bank'||id==='kamal-watch'||id==='almond-house'||twin&&j;
      const ink=light?'#182632':id==='hyderabad-house'?'#ffda76':stone;
      const badge=id==='almond-house'||id==='au-bank';
      sign(twin&&j?'IndusInd Bank':caption,mid,.352,
        Math.min(span*.81,badge?.47:id==='sbi-mount-pleasant'?.6:1.45),badge?.239:.168,
        light?(id==='almond-house'?'#fff7ed':'#ffffff'):paint,ink);
    }
  }
  if(drive){
    box(0,-recess+.024,0,.558,.024,.348,'#182638');
    box(0,-recess*.46,-.003,.548,recess*1.08,.01,'#676969');
    for(const k of [-1,1])box(k*.299,-recess*.5,0,.053,recess,.41,stone);
  }
  if(id==='chutneys'){
    for(const k of [-1,1]){
      art.beam(p(k*.563,.044,.521),p(0,.044,.675),.049,wood,.156);
      box(k*.525,.119,0,.036,.037,.52,wood);
      art.beam(p(k*.191,.022,.142),p(k*.191,.237,.099),.013,steel);
    }
  }else if(food||kind==='Watches'){
    box(0,.061,.326,w-.092,.145,.022,id==='hyderabad-house'?paint:frame,'metal');
    for(let i=0;i<6;i++)box((i-2.5)*w*.146,.114,.316,.026,.025,.011,'#ffddaa','lamp');
  }
  yield;
  const rows=Math.max(1,Math.round((h-.56)/.403)),gap=(h-.568)/rows;
  const cols=Math.max(3,Math.round(w/(office?.49:.357)));
  for(let r=0;r<rows;r++){
    const low=.535+gap*r;
    for(let i=0;i<cols;i++){
      const u=((i+.5)/cols-.5)*w;
      box(u,.005,low,w/cols*(office?.76:.93),.009,gap*.77,drive?'#3e7890':glass,'glass');
      if((r*7+i*3)%17===4)box(u,.012,low,w/cols*.76,.004,gap*.77,'#f3d39a','window-light');
    }
    box(0,.015,low+gap*.79,w,.042,.023,drive?stone:frame);
    if(office||depth>1.38)for(const k of [-1,1]){
      const n=Math.round(depth/.49);
      for(let i=0;i<n;i++)box(k*w*.5,-depth*(i+.5)/n,low,.014,depth/n*.69,gap*.63,glass,'glass');
    }
    if(office)yield;
  }
  for(const v of [-depth+.016,-.016])box(0,v,h,w-.061,.031,.055,shell);
  if(office){
    // Stagger the concrete sunshades on the admissions office tower.
    for(const k of [-1,1])for(let j=0;j<3;j++){
      box(k*(w*.5-.07-j*.151),.036,.461,.047,.095,h-.445,'#b3a58d');
    }
    box(0,.131,.318,1.16,.291,.05,steel,'metal');
    for(const k of [-1,1])box(k*.524,.243,-.029,.037,.037,.347,steel);
  }
  if(kind==='Hospital'){
    box(0,.114,.332,w*.62,.236,.051,paint);
    for(const k of [-1,1]){
      box(k*w*.286,.194,-.029,.031,.031,.361,steel);
      box(k*w*.454,.023,.384,.088,.063,h-.393,paint);
    }
  }
  if(id==='almond-house'){
    for(const k of [-1,1]){
      for(let j=0;j<5;j++)box(k*(w*.48-j*.034),.029,.535,.021,.054,h-.54,wood);
      art.beam(p(k*.205,.024,.128),p(k*.205,.263,.107),.011,brass);
      box(k*.205,.259,-.03,.015,.014,.137,brass);
    }
  }
  if(id==='pai-international'){
    for(const k of [-1,1])box(k*(w*.5-.058),.021,.354,.113,.055,h-.35,paint);
    box(0,.026,h-.059,w-.028,.057,.087,paint);
  }
  if(id==='friends-shawarma'){
    box(w*.297,-.022,0,w*.328,.097,.106,frame);
    for(let i=0;i<2;i++){
      const u=w*.283+i*.165;
      art.cylinder(...at(u,-.036),.008,.18,y+.106,steel,6);
      art.cylinder(...at(u,-.036),.037,.123,y+.133,'#a9653a',8,.059);
    }
  }
  if(!shop[1]){
    // Vary the adjoining shops by their street elevation, keeping the tenant
    // strip unlettered where a current business couldn't be confirmed.
    box(0,.032,.351,w-.048,.062,.127,paint);
    if(kind==='Galleria'){
      const n=Math.max(3,Math.floor(w/.132));
      for(let j=0;j<n;j++)box(((j+.5)/n-.5)*w,.031,.492,.024,.066,h-.492,paint);
      box(0,.078,.32,w-.039,.157,.027,steel);
    }else if(kind==='Arcade'){
      for(let r=0;r<rows;r++){
        const low=.535+gap*r;
        box(0,.068,low,w-.036,.139,.022,stone);
        box(0,.127,low+.104,w-.04,.012,.012,steel);
        for(let i=-2;i<=2;i++)box(i*w*.234,.127,low+.02,.009,.009,.085,steel);
      }
    }else{
      for(let j=0;j<9;j++)box(((j+.5)/9-.5)*(w-.046),.046,.313,(w-.046)/9,.156,.028,j%2?stone:paint);
    }
  }
  // Aprons are individually limited by the road and the neighbouring lots.
  if(extension){
    const width=w*.70,end=apron+run;
    const foot=art.gradeRange([at(-width/2,end),at(width/2,end)]);
    const drop=Math.max(0,y-.03-foot.high-.016);
    for(let j=0;j<3;j++){
      const v=apron+(j+.5)*run/3;
      const ground=art.gradeRange(band(0,width,v-run/6,v+run/6));
      const top=Math.max(ground.high+.014,y-.03-drop*(j+1)/4);
      box(0,v,ground.low-.05-y,width,run/3,top-ground.low+.05,stone);
    }
    if(extension>run){
      const length=extension-run,v=end+length/2;
      art.grade(band(0,width,end,end+length),.016,'#d8cdbd');
      for(const k of [-1,1]){
        const u=k*(width/2-.086);
        if(length>.36){
          const bed=art.gradeRange(band(u,.15,end+.027,end+length-.027));
          const top=bed.high+.084;
          box(u,v,bed.low-y,.15,length-.054,top-bed.low,'#a58262');
          for(let j=-1;j<=1;j++)art.cylinder(...at(u,v+j*length*.241),.082,.119,top,
            j?'#477c40':'#376835',7,.056);
          if(k>0&&length>.58&&width>1.26)art.tree(...at(u,v),.77,'#407137');
        }else art.grade(band(u,.028,end,end+length),.024,steel);
      }
      const walk=(v:number)=>p(0,v,art.floor(...at(0,v))+.016-y);
      if(length>.43)art.passengerWalk(walk(v-length*.38),walk(v+length*.38),1,'stand');
    }
  }
  if(w>1.54&&apron>.32&&!drive&&!twin&&!office&&kind!=='Hospital'){
    // A clear passage separates the display windows from the parked row.
    art.passengerWalk(p(.113,apron*.622,-.028),p(w/2-.261,apron*.622,-.028),1,'stand');
  }
  if(depth>.6){
    box(-w*.232,-depth*.65,h,.305,.277,.168,shell);
    box(-w*.232,-depth*.65,h+.168,.321,.291,.018,stone);
    art.cylinder(...at(w*.251,-depth*.68),.086,.128,y+h,steel,10);
  }
  if(apron>.323){
    const cars=apron>.5&&w>2.64;
    const count=cars?2:Math.max(1,Math.floor((w/2-.426)/.154));
    for(let i=0;i<count;i++){
      const u=-w/2+.239+(i+.5)*(cars?.285:.154),v=apron*.538;
      if(Math.abs(u)<(id==='almond-house'||kind==='Hospital'?.329:.22)||((drive||twin)&&Math.abs(u+w/4)<.303))continue;
      box(u-(cars?.137:.073),v,-.029,.009,cars?.43:.217,.003,stone);
      art.parkVehicle(cars?'car':'scooter',...at(u,v),Math.PI/2-t,cars?.389:.187,y-art.floor(...at(u,v))-.028,i%2?stone:'#495566');
    }
  }
}

function* greenValleyVerge(art:SiteArt){
  const shades=['#3b6f45','#436d36','#53803f','#376841'];
  // The south verge belongs to College Park. The north verge borders the
  // wooded lot before the service lanes, with a clearing along its east edge.
  for(let i=0;i<19;i++){
    if(i===12)continue;
    const x=-267+.73*i,z=-248.42-(x+268)*.24;
    art.tree(x,z,.69+.063*((i*7)%5),shades[i%4]);
    if(i%4===1)art.tree(x+.27,z-.31,.359,shades[i%4]);
  }
  yield;
  for(let j=0;j<10;j++){
    for(let i=0;i<13;i++){
      const seed=(i*733+j*3571+i*j*17)%113;
      const x=-267.62+i*.966+(j%2)*.28+(seed%6)*.049;
      const z=-258.6+j*.942+((seed>>2)%5)*.06;
      if(z>-249.57-(x+268)*.239||x>-256.7&&j<4||seed%13===1)continue;
      art.tree(x,z,1.03+(seed%11)*.059,shades[seed%4]);
    }
    if(j%2===1)yield;
  }
}

export const eastRetailBuilders=Object.fromEntries(eastShops.map(shop=>
  ['lvpei-east:'+shop[0],(art:SiteArt)=>build(art,shop)]));
eastRetailBuilders['lvpei-east:verge']=greenValleyVerge;
