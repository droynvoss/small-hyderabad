import { equipment, facadeMark, poleLight, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import type { MadhapurBlock, MadhapurKey } from './madhapur-campus-places';
import survey from './madhapur-campus-survey.json';

// The front index follows the exterior ring in the survey. Door position and
// porch depth are measured separately to keep the service lanes open.
type Front=[caption:string,glass:string,stone:string,trim:string,door:number,depth:number];
const fronts:Record<MadhapurBlock,Front>={
  '2b':['MAXIMUS 2B','#547f91','#b6bdba','#385b6b',.21,.61],
  '3a':['SMARTWORKS','#568181','#dbcbb3','#955843',.53,.33],
  '3b':['SMARTWORKS','#52777d','#dacbb6','#995843',.35,.62],
  '9':['BUILDING 9','#507589','#acb6b4','#364d5b',.5,.43],
  '10':['TITUS 10','#437081','#b9b8ac','#444f5c',.52,.74],
  '21':['BUILDING 21','#647d89','#d0ba9d','#805d49',.73,.12],
  capital:['CAPITAL PARK','#436f83','#c3c6be','#784c3a',.4,.83],
  ktc:['KTC ILLUMINATION','#577a88','#d6d0bf','#456068',.48,.44],
  plot12:['PLOT 12','#477383','#c6b7a4','#62575b',.42,.45],
  rent:['RENT A DESK','#588189','#d2c3a8','#9c583e',.42,.27],
  phoenix:['PHOENIX TOWER','#497384','#c6c5b9','#485564',.32,.36],
  mwebware:['MWEBWARE','#5b7f96','#bfb6aa','#455572',.49,.48],
  trendz:['TRENDZ AVENUE','#59787c','#ceb999','#7d523e',.5,.27],
  inovies:['INOVIES','#567586','#d8cebb','#466276',.5,.27],
};

function porch(face:Wall,key:MadhapurBlock,low:number,h:number){
  const {art,length}=face;
  const [,glass,stone,trim,t,d]=fronts[key];
  const half=Math.min(.22,.86/length,t*.72,(1-t)*.72);
  const a=t-half,b=t+half;
  // The entrance canopy follows the drop-off even when it is a storey
  // uphill from the centre of the tower.
  const corners:Ring=[];
  for(const [u,v] of [[a,0],[b,0],[b,d+.015],[a,d+.015]]){
    const [x,,z]=face.point(u,0,v);
    corners.push([x,z]);
  }
  low=Math.max(low,art.gradeRange(corners).high+.054);
  face.panel(a,b,low+.02,low+h,glass,'glass',.074);
  const halfDoor=Math.min(.15/length,half*.58),rail=.009/length;
  face.panel(t-halfDoor,t+halfDoor,low+.02,low+h*.81,'#304f59','glass',.081);
  for(const u of [a,t-halfDoor,t,t+halfDoor,b])
    face.panel(u-rail,u+rail,low,low+h,stone,'metal',.088);
  face.panel(a,b,low+h*.8,low+h*.85,stone,'metal',.092);
  face.ledge(a,b,low+h,low+h+.05,d,stone);
  face.panel(a,b,low+h+.011,low+h+.031,trim,'metal',d+.004);
  // The Smartworks wings share a tenant sign. Put the individual block
  // number on the entrance fascia, visible below the tower signs.
  if(/^[0-9]/.test(key)){
    const r=.14/length;
    face.panel(t-r,t+r,low+h-.089,low+h+.05,'#263e48','metal',d+.009);
    facadeMark(face,key.toUpperCase(),t,low+h-.019,.208,.095,d+.018,'#f8ebb8',true,null);
  }
  art.grade(corners,.055,'#c5bba7');
  for(const u of [a+.018,b-.018]){
    const [x,,z]=face.point(u,0,Math.max(d-.053,.096));
    const ground=art.floor(x,z);
    if(d>.27)art.cylinder(x,z,.026,Math.max(.05,low+h-ground),ground,trim,8);
    art.lamp(x,z,low+h-.017);
  }
}

// Short rows within the surveyed setbacks, with an unoccupied space beside
// the entrance. Vehicles share the city's parked fleet and terrain offsets.
function court(face:Wall,t:number,d:number,count:number){
  const {art}=face;
  const at=(offset:number,depth:number):Ring[number]=>{
    const [x,,z]=face.point(t+offset/face.length,0,depth);
    return [x,z];
  };
  const strip=(x:number,w:number):Ring=>[at(x-w,d-.23),at(x+w,d-.23),at(x+w,d+.23),at(x-w,d+.23)];
  const turn=Math.atan2(face.nz,face.nx);
  art.grade(strip(0,count*.145+.02),.05,'#898b85');
  for(let i=0;i<=count;i++){
    const u=(i-count/2)*.29;
    art.grade(strip(u,.009),.065,'#ebe4cc');
    if(i!==1&&i<count)art.parkVehicle('car',...at(u+.145,d),turn,.364,.078,['#dde2df','#496371','#8b4d45','#526168'][i%4]);
  }
}

// Depths are in map units from the surveyed face. The service drives,
// footpaths and the low buildings in front of 2B and 3B stay in place.
function grounds(key:MadhapurBlock,faces:Wall[]){
  const front=faces[survey[key].front],{art,nx,nz,length}=front;
  const angle=Math.atan2(nx,nz);
  const at=(t:number,d:number):Ring[number]=>{
    const [x,,z]=front.point(t,0,d);
    return [x,z];
  };
  function bed(a:number,b:number,near:number,far:number){
    const cut=Math.min(.065,(far-near)*.24,(b-a)*length*.19);
    const border=(inset:number):Ring=>{
      const l=a+inset/length,r=b-inset/length,n=near+inset,f=far-inset,u=cut/length;
      return [at(l,n+cut),at(l+u,n),at(r-u,n),at(r,n+cut),
        at(r,f-cut),at(r-u,f),at(l+u,f),at(l,f-cut)];
    };
    art.grade(border(0),.069,'#d8cec0');
    art.grade(border(.032),.081,'#829958');
  }
  function plant(t:number,d:number,palm=false){
    art.tree(...at(t,d),palm?(key==='9'?.61:.83):.59,palm?'#587853':'#62834d',palm,'canopy',.058);
  }
  function walk(points:Ring){
    art.path(points,.256,.062,'#cfbfaa');
    art.lakeWalk(points,.062);
  }
  function seat(t:number,d:number){
    const [x,z]=at(t,d),y=art.floor(x,z)+.067;
    for(const i of [-1,1])art.box(...at(t+i*.106/length,d),.035,.086,.042,y,'#655f56',angle);
    art.box(x,z,.31,.096,.026,y+.042,'#ab7852',angle);
    art.box(...at(t,d-.045),.31,.016,.072,y+.058,'#946342',angle);
  }
  const [,,,,door,depth]=fronts[key];
  function approach(end:number,width=.34){
    art.path([at(door,depth),at(door,end)],width,.047,'#b4ac9c');
  }
  if(key==='capital'){
    court(faces[3],.48,.65,9);
    bed(.035,.255,.9,1.66);
    bed(.55,.735,.9,1.58);
    for(const t of [.095,.202,.602,.69])plant(t,1.21,true);
    for(const t of [.11,.85]){
      const [x,,z]=faces[3].point(t,0,.59);
      art.tree(x,z,.59,'#63834f',false,'canopy');
    }
    walk([at(.04,.536),at(.315,.536),at(.315,2.65)]);
    seat(.105,.78);
    // Twin gate piers, a guard cabin and an open approach to the porch.
    for(const t of [.26,.54]){
      const [x,z]=at(t,2.07),y=art.floor(x,z);
      art.box(x,z,.136,.136,.365,y,'#76594b',angle);
      art.box(x,z,.154,.154,.038,y+.365,'#eedfb8',angle,'lamp');
    }
    const [x,z]=at(.635,2.06),y=art.floor(x,z);
    art.box(x,z,.48,.44,.21,y,'#afa28e',angle);
    art.box(x,z,.47,.43,.17,y+.21,'#476573',angle,'glass');
    art.box(x,z,.62,.57,.054,y+.38,'#d9ccba',angle);
    approach(2.65,.98);
  }else if(key==='10'){
    court(faces[3],.53,.81,8);
    approach(1.82,.81);
    bed(.04,.31,.45,1.08);
    bed(.756,.962,.45,1.19);
    for(const t of [.15,.88])plant(t,.86,true);
    walk([at(.062,1.27),at(.34,1.31),at(.91,1.49)]);
    seat(.272,1.125);
    poleLight(art,...at(.73,1.19),.6);
  }else if(key==='9'){
    approach(.77,.78);
    for(const [a,b] of [[.068,.195],[.246,.394],[.603,.758],[.806,.935]]){
      bed(a,b,.105,.367);
      plant((a+b)/2,.298,true);
    }
    walk([at(.079,.517),at(.41,.556),at(.9,.58)]);
    for(const t of [.22,.78])seat(t,.262);
  }else if(key==='2b'){
    approach(1.194,.65);
    bed(.018,.081,.21,.741);
    bed(.303,.362,.671,1.1);
    plant(.05,.465,true);
    plant(.333,.885,true);
    seat(.322,1.18);
  }else if(key==='3b'){
    approach(1.46,.61);
    bed(.038,.205,.686,1.16);
    bed(.503,.559,.69,1.32);
    plant(.12,.92);
    seat(.122,1.25);
  }else if(key==='3a'){
    approach(.588);
    bed(.024,.243,.133,.493);
    bed(.81,.983,.133,.493);
  }else if(key==='21'){
    // Only 1–3 m of pavement between this wall and the service loop.
    approach(.226);
    bed(.883,.962,.066,.237);
  }else if(key==='ktc'){
    court(faces[5],.52,.69,5);
    approach(.84,.51);
    bed(.055,.276,.151,.685);
    bed(.72,.941,.151,.663);
    for(const t of [.15,.83])plant(t,.43,true);
  }else if(key==='plot12'){
    court(faces[0],.36,.65,5);
    approach(1.46,.58);
    bed(.682,.897,.276,1.214);
    plant(.798,.79);
    poleLight(art,...at(.135,.95),.48);
  }else if(key==='mwebware'){
    court(faces[2],.49,.77,3);
    walk([at(.49,.49),at(.49,.753),at(.025,.753)]);
  }else if(key==='phoenix'){
    approach(.947);
    bed(.556,.656,.18,.875);
    const [x,,z]=faces[2].point(.6,0,.49);
    art.tree(x,z,.59,'#63834f',false,'canopy');
  }else{
    approach(key==='trendz'?.531:.437);
    bed(.064,.183,.109,.363);
    bed(.771,.916,.109,.363);
  }
}

function rooftop(art:SiteArt,key:MadhapurBlock,outline:Ring,top:number){
  const f=frame(outline);
  const [, ,stone,trim]=fronts[key];
  roofEdge(art,outline,top+.047,stone,.059);
  // Equipment and panel banks follow the visible roof patterns in World
  // Imagery. Unit sizes, counts and mechanical details are approximate.
  function fanBank(u:number,v:number,count:number){
    const len=count*.435;
    art.box(...f.at(u,v),.99,len,.214,top,'#869384',f.angle);
    for(const side of [-1,1])for(let i=0;i<count;i++){
      const p=f.at(u+side*.238,v+(i-(count-1)*.5)*.435);
      art.cylinder(...p,.182,.032,top+.214,'#bed1b1',10);
      art.cylinder(...p,.132,.018,top+.246,'#465b56',10);
      art.cylinder(...p,.04,.016,top+.264,'#bcc6b8',6);
    }
  }
  function panelRow(u:number,v:number,count:number,w:number,d:number){
    for(let i=0;i<count;i++){
      const p=f.at(u+w*(i-(count-1)/2),v);
      art.box(...p,w-.015,d,.059,top+.023,'#405b6a',f.angle,'metal');
      art.box(...p,.009,d,.009,top+.082,'#a9b9bd',f.angle);
    }
  }
  if(key==='2b'){
    // The central block steps around the open western deck. The narrow
    // eastern bank runs parallel to the service lane between 2A and 2B.
    art.box(...f.at(-.34,-.72),2.85,2.66,.17,top,'#536263',f.angle);
    art.box(...f.at(.17,-1.03),1.39,1.33,.107,top+.17,'#939e93',f.angle);
    equipment(art,f,-1.29,-.36,.51,1.36,top+.17,.12);
    fanBank(1.77,-1.08,5);
    equipment(art,f,1.77,.654,.93,1.08,top);
    for(let i=0;i<3;i++)panelRow(2.86,.03+i*.824,2,.349,.732);
    return;
  }
  if(key==='mwebware'){
    art.box(...f.at(-1.072,0),.45,.816,.239,top,stone,f.angle);
    for(const v of [-.278,.188])panelRow(.257,v,6,.344,.326);
    return;
  }
  if(key==='3a'){
    fanBank(-2.87,-1.64,3);
    art.box(...f.at(-2.69,.184),1.08,2.01,.18,top,stone,f.angle);
    equipment(art,f,.42,-1.93,1.21,.58,top);
    art.box(...f.at(.288,.418),.66,.69,.134,top,'#ccc7b7',f.angle);
    for(const v of [-2.337,-1.972])panelRow(2.89,v,3,.404,.29);
    return;
  }
  if(key==='3b'){
    fanBank(1.79,-1.04,3);
    art.box(...f.at(.136,-.877),1.61,1.01,.196,top,'#abb8b4',f.angle);
    equipment(art,f,.813,1.21,.871,1.25,top);
    return;
  }
  if(key==='21'){
    for(const u of [1.006,1.54,2.074])panelRow(u,-.664,1,.381,1.18);
    fanBank(-.286,-.72,2);
    equipment(art,f,-1.734,.454,1.217,.86,top);
    art.box(...f.at(.295,.539),1.27,.64,.26,top,'#bbab93',f.angle);
    return;
  }
  if(key==='10'){
    art.box(...f.at(-1.183,-.63),5.13,2.898,.128,top,'#626361',f.angle);
    for(const u of [-2.971,-1.739,-.507])equipment(art,f,u,-.75,.962,1.34,top+.128,.151);
    art.box(...f.at(.65,.13),1.29,1.34,.23,top+.128,'#d4d2c7',f.angle);
    fanBank(2.34,-1.458,3);
    equipment(art,f,2.461,1.52,1.366,.82,top);
    return;
  }
  // The solar field covers the long southern roof of Building 9. Leave
  // clear aisles around each of the two plant enclosures.
  if(key==='9'){
    for(let i=-5;i<=5;i++)for(let j=-6;j<=6;j++){
      if(Math.abs(i)<3&&Math.abs(j)<3)continue;
      const p=f.at(i*.81,j*.49+.33);
      art.box(...p,.755,.416,.067,top+.014,'#3e5565',f.angle,'metal');
      art.box(...p,.012,.417,.01,top+.081,'#abb3af',f.angle);
    }
    for(const u of [-1.02,1.02])equipment(art,f,u,.16,1.5,1.68,top,.34);
    return;
  }
  if(key==='capital'){
    for(const u of [2.92,1.56]){
      art.box(...f.at(u,-1.37),1.21,1.2,.21,top,'#a1624d',f.angle);
    }
    for(const v of [-.33,.26,.85])equipment(art,f,2.69,v,.91,.48,top,.27);
    art.box(...f.at(-.37,.63),2.6,1.07,.33,top,stone,f.angle);
    for(const u of [-2.32,-3.06])equipment(art,f,u,-.42,.58,1.8,top);
    return;
  }
  const {span}=survey[key];
  // KTC has a deep west-facing notch. Keep the plant on its eastern spine.
  const v=key==='ktc'?.73:0;
  const [x,z]=f.at(0,v);
  const big=span>13;
  const w=big?1.28:.62,d=big?.86:.47;
  art.box(x,z,w,d,.235,top,stone,f.angle);
  art.box(x,z,w+.068,d+.068,.04,top+.235,trim,f.angle);
  equipment(art,f,0,v,w*.79,d*.74,top+.275,.1);
}

function* office(art:SiteArt,key:MadhapurBlock){
  const {outline:points,center,height,floors,front}=survey[key];
  const outline=points as Ring,faces=walls(art,outline);
  const [caption,glass,stone,trim]=fronts[key];
  const low=art.floor(center[0],center[1])+.042,top=low+height;
  const step=(height-.16)/floors;
  const large=height>3;
  const smart=key==='3a'||key==='3b';
  const mind=/^[0-9]/.test(key);
  art.prism(outline,low-.26,height+.26,stone,'#ada99e');
  for(const [side,wall] of faces.entries()){
    if(wall.length<.36||(key==='3a'&&side===21))continue;
    const bays=Math.max(1,Math.round(wall.length/(smart?.38:large?.45:.33)));
    const tight=key==='3b'&&side===0;
    for(let floor=0;floor<floors;floor++){
      const a=low+floor*step,b=a+step;
      if(key==='9'&&floor>0&&floor<5){
        wall.panel(0,1,a+.045,b-.035,'#35454a','metal');
        for(const h of [.08,.15,.22])wall.panel(0,1,a+h,a+h+.024,'#95a4a4','metal',.023);
        continue;
      }
      const inset=smart?.062:.033;
      wall.panel(0,1,a+inset,b-.025,glass,'glass');
      for(let i=0;i<bays;i++){
        const light=(i*7+floor*5+side*11)%37<3;
        if(light||(i+floor*2+side)%4===0)
          wall.panel((i+.044)/bays,(i+.956)/bays,a+inset+.01,b-.034,light?'#918f7e':'#607f89',light?'window-light':'glass',.017);
      }
      if(!tight&&(smart||key==='21'||key==='rent'||floor===0||floor%4===3))
        wall.ledge(0,1,a,a+.041,smart?.062:.034,smart&&floor%3===2?trim:stone);
      if(floor%5===4)yield;
    }
    for(let i=1;i<bays;i++){
      const t=i/bays;
      const strong=!tight&&(key==='capital'?i%4===0:key==='2b'?i%5===0:smart?i%3===0:false);
      const w=(strong?.046:.009)/wall.length;
      if(strong)wall.ledge(t-w,t+w,low,top-.17,.065,key==='capital'?trim:stone);
      else wall.panel(t-w,t+w,low,top-.16,trim,'metal',.025);
    }
    // Planted ledges break up Capital Park's long retail elevation. Keep
    // the first two floors and the central glazing clear.
    if(key==='capital'&&side===3){
      for(const floor of [3,6,9]){
        const y=low+floor*step;
        for(const [l,r] of [[.035,.315],[.715,.967]]){
          wall.ledge(l,r,y-.056,y+.013,.231,stone);
          wall.ledge(l+.008,r-.008,y+.013,y+.099,.196,'#718748');
          wall.panel(l+.013,r-.013,y-.045,y-.032,'#efd7a0','lamp',.24);
        }
      }
    }
    if(!tight)wall.ledge(0,1,top-.158,top+.055,.05,large?trim:stone);
    yield;
  }
  const face=faces[front];
  porch(face,key,low,step*.89);
  const width=Math.min(face.length*.81,large?3.25:2.15);
  const mark=(wall:Wall,text:string,w:number,y:number,logo=false,t=.5)=>{
    const h=Math.min(large?.34:.253,w/(logo?3.2:text.length*.65));
    const r=w*.55/wall.length;
    wall.ledge(t-r,t+r,y-h*.72,y+h*.72,.09,logo?'#e4e1d7':'#304552');
    facadeMark(wall,text,t,y,w,h,.102,'#f6f1e2',true,logo?'MINDSPACE':null);
  };
  if(mind&&key!=='3a'){
    mark(face,'MINDSPACE',Math.min(face.length*.31,2.18),top-.22,true,.22);
    mark(face,caption,Math.min(width,face.length*.46),top-.22,false,.684);
  }else{
    mark(face,caption,width,top-.19);
    if(key==='3a')mark(faces[12],'MINDSPACE',1.7,top-.22,true);
  }
  yield;
  rooftop(art,key,outline,top);
  grounds(key,faces);
}

export const madhapurBuilders=Object.fromEntries((Object.keys(fronts) as MadhapurBlock[])
  .map(key=>[`madhapur-campus:${key}`,(art:SiteArt)=>office(art,key)])) as Record<MadhapurKey,(art:SiteArt)=>Generator<void>>;
