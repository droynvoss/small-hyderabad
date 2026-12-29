import { cherlapally } from './small-works-cherlapally';
import { pointInPolygon } from './geo.mjs';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import type { SmallWorksKey } from './small-works-places';
import layouts from './small-works-layouts.json';

// Wall, cladding, roof. The names belong to map labels, not speculative billboards.
const finishes={
  steel:['#c7b3a1','#854d40','#94a4ad'],
  auto:['#e5e5db','#2b5078','#bbc5c8'],
  depot:['#d6cdb8','#3a697b','#94b1bd'],
  works:['#edddbf','#a65838','#c3bda9'],
  process:['#dbe2de','#337773','#bac7cb'],
  office:['#e5dcc6','#284955','#dad2c4'],
  tool:['#d5d5c6','#416c8b','#a4b5bf'],
};
type Plan={ring:Ring;kind:keyof typeof finishes;height:number;face:number;t:number;
  halfWidth:number;depth:number;drive:number;route?:Ring;lane?:number};

// Match logos by business rather than by workshop type. Independent shops
// without an identified mark use their mapped trading name on a plain fascia.
const names:Record<string,string>={
  'somani-ispat':'SOMANI ISPAT','mytvs-moosapet':'myTVS',
  'delhivery-hub-balanagar-phase-2':'DELHIVERY','orovell-by-vm-modular-solutions':'OROVELL',
  'autobahn-cars':'AUTOBAHN CARS','hanuman-screens':'HANUMAN SCREENS',
  'megha-engineering-infrastructures':'MEIL','saptavandana-uni-metal-alloys':'SAPTAVANDANA',
  'nexa-service-varun-motors-balanagar':'NEXA','nexa-service-varun-motors-uppal':'NEXA',
  'maruti-suzuki-service-varun-motors-balanagar':'MARUTI SUZUKI','mp-chemicals':'MP CHEMICALS',
  'sri-govind-terracottas':'SRI GOVIND TERRACOTTAS','dadus-centralised-factory':'DADU’S',
  'harsh-bakers':'HARSH BAKERS','shalimar-chemical-works':'SHALIMAR','gm-foods':'GM FOODS',
  'sr-automations':'SR AUTOMATIONS','eqic-dies-moulds-engineers':'EQIC','jvs-switchgears':'JVS SWITCHGEARS',
  'stanpumps-s2-u3':'STANPUMPS','blue-dart-express-jeedimetla':'BLUE DART','gls-pharma':'GLS PHARMA',
  'meil-unit-4':'MEIL','nvi-engineering':'NVI ENGINEERING','metrochem-api-unit-2':'METROCHEM API',
  'pavani-polymers':'PAVANI POLYMERS','vrl-logistics-jeedimetla':'VRL LOGISTICS',
  'granules-india-jeedimetla-unit':'GRANULES INDIA','mylan-laboratories':'MYLAN',
  'pharmasia-industries':'PHARMASIA','sarada-wires':'SARADA WIRES','krishna-castings':'KRISHNA CASTINGS',
  'thermosystems':'THERMOSYSTEMS','kreative-organics':'KREATIVE ORGANICS',
  'vaishnavi-engineering-industries':'VEI LASER','thyssenkrupp-cherlapally':'TKIL INDUSTRIES',
  'medha-servo-drives-r-d':'MEDHA','areca-embedded-systems':'ARECA EMBEDDED SYSTEMS',
  'hitech-india':'HITECH INDIA','macromedia-digital-imaging':'MACROMEDIA','aurum-pharma-lab':'AURUM PHARMA',
};

function fascia(front:Wall,plan:Plan,y:number,name:string,trim:string){
  const {length:l,panel,ledge}=front;
  const nexa=name==='NEXA',service=nexa||name==='MARUTI SUZUKI';
  const dark=nexa||name==='OROVELL'||name==='TKIL INDUSTRIES';
  const back=nexa?'#181b20':name==='OROVELL'?'#29231f':dark?'#087e98':'#fffefa';
  const accent=name==='BLUE DART'?'#ffce13':name==='myTVS'?'#f07832':trim;
  const height=Math.min(.38,.19+plan.height*.082,l*.34);
  const span=Math.min(l-.05,Math.max(1.8,Math.min(3.25,l*.62)));
  const t=Math.max((span+.04)/(2*l),Math.min(1-(span+.04)/(2*l),plan.t));
  const a=t-span/(2*l),b=t+span/(2*l);
  const top=y+plan.height+.065,base=top-height;
  ledge(a,b,base,top,.068,back);
  panel(a,b,base,base+.022,accent,'metal',.073);
  const row=base+height*.54;
  if(service){
    const dir=front.textDirection;
    facadeMark(front,name,t-dir*.17*span/l,row,span*.59,height*.72,.078,nexa?'#ffffff':'#173658');
    facadeMark(front,'SERVICE',t+dir*.315*span/l,row,span*.29,height*.45,.078,nexa?'#ffffff':'#194976');
    const c=t+dir*.145*span/l;
    panel(c-.005/l,c+.005/l,row-height*.25,row+height*.25,'#b2bec6','metal',.076);
  }else{
    facadeMark(front,name,t,row,span*.91,height*.76,.078,dark?'#ffffff':'#183647');
  }
  for(const u of [a+.08/l,b-.08/l]){
    ledge(u-.022/l,u+.022/l,top-.012,top+.012,.102,trim);
    panel(u-.018/l,u+.018/l,top-.012,top,'#ffedbf','lamp',.104);
  }
}

function facade(wall:Wall,main:boolean,plan:Plan,y:number,trim:string){
  const {length:l,panel,ledge}=wall;
  if(l<.23)return;
  const {height:h,t,kind}=plan;
  const top=y+h;
  panel(0,1,y,y+.07,'#817c74');
  panel(0,1,top-.068,top,trim,'metal');
  const glass=kind==='office'||kind==='auto';
  const door=Math.min(.45,plan.halfWidth*1.32)/l;
  const high=Math.min(.39,h*.61);
  const bays=Math.min(20,Math.max(1,Math.floor(l/(glass? .41:.73))));
  for(let j=0;j<bays;j++){
    const a=(j+.1)/bays,b=(j+.9)/bays;
    const adjacent=main&&b>t-door*.6&&a<t+door*.6;
    const low=glass&&!adjacent? .105:adjacent?high+.084:h*.58;
    if(h-low<.14)continue;
    const rows=glass?Math.max(1,Math.floor((h-low)/.32)):1;
    const step=(h-low-.075)/rows;
    for(let r=0;r<rows;r++){
      const topPane=top-.083-step*r,base=topPane-Math.min(glass? .25:.134,step-.024);
      panel(a,b,base,topPane,'#32576a','glass',.015);
      const pitch=Math.max(1,Math.ceil((b-a)*l/.26));
      for(let k=1;k<pitch;k++){
        const center=a+(b-a)*k/pitch;
        panel(center-.006/l,center+.006/l,base,topPane,'#c0cbc8','metal',.019);
      }
    }
    if(!glass&&j&&l>1.4&&!adjacent)ledge(a-.02/l,a+.004/l,y+.07,top-.068,.022,'#a29d90');
  }
  if(!main)return;
  const left=t-door*.5,right=t+door*.5;
  panel(left,right,y,y+high,'#273d48','solid',.018);
  if(kind==='office'){
    panel(left+.022/l,right-.022/l,y+.011,y+high-.025,'#517e8a','glass',.022);
    panel(t-.008/l,t+.008/l,y,y+high,'#c0cece','metal',.026);
  }else{
    // Part-open roller shutter, dock bumpers and high-visibility corner guards.
    panel(left,right,y+high*.48,y+high,'#a8b4b9','metal',.022);
    for(let j=1;j<6;j++)panel(left,right,y+high*(.48+j*.08),y+high*(.48+j*.08)+.009,'#657986','metal',.025);
    for(const c of [left,right]){
      ledge(c-.017/l,c+.017/l,y,y+.147,.04,'#3d443e');
      for(const v of [.043,.109])panel(c-.017/l,c+.017/l,y+v,y+v+.027,'#f4b946','solid',.042);
    }
  }
  const awning=Math.min(.19,plan.depth*.37);
  ledge(left-.05/l,right+.05/l,y+high+.006,y+high+.043,awning,trim);
  panel(t-.047/l,t+.047/l,y+high+.014,y+high+.03,'#ffe2ab','lamp',awning+.003);
}

// Dimensions are measured normal to the selected frontage. The approach stops
// at the pavement edge. Routes bend through the gaps between adjacent sheds.
function apron(art:SiteArt,front:Wall,plan:Plan){
  const {t,halfWidth:w,depth:d,drive,kind}=plan;
  const at=(across:number,out:number):MapPoint=>{
    const [x,,z]=front.point(t+across/front.length,0,out);
    return [x,z];
  };
  const gate=Math.min(w-.061,.33),angle=Math.atan2(front.nx,front.nz);
  art.grade([at(-w,0),at(w,0),at(w,d),at(-w,d)],.057,'#bbb7a9');
  art.path([at(0,d-.05),at(0,drive),...plan.route??[]],plan.lane??gate*2,.056,'#a9a79f');
  if(d<.2)return;
  for(const side of [-1,1]){
    const u=side*(gate-.05);
    art.path([at(u,.035),at(u,d-.065)],.012,.064,'#fff3ce');
    if(drive>d+.5)art.path([at(u,d),at(u,drive-.07)],.014,.063,'#f8ecce');
  }
  if(d>.61)for(const side of [-1,1])
    art.path([at(0,.22),at(side*.116,.36)],.026,.067,'#faf5dc');
  function rail(a:MapPoint,b:MapPoint){
    const y=art.floor(...a),z=art.floor(...b);
    art.beam([a[0],y+.097,a[1]],[b[0],z+.097,b[1]],.079,'#d5c8ae');
    for(const h of [.157,.204])art.beam([a[0],y+h,a[1]],[b[0],z+h,b[1]],.015,'#43535b');
  }
  for(const sign of [-1,1]){
    const flank=sign*(w-.04);
    rail(at(flank,.01),at(flank,d-.035));
    if(w>gate+.12)rail(at(flank,d-.035),at(sign*gate,d-.035));
    for(const p of [at(sign*gate,d-.035),...(w>gate+.15?[at(flank,d-.035)]:[])]){
      const ground=art.floor(...p);
      art.box(...p,.063,.063,.2,ground+.044,'#e3d9c1',angle);
      art.box(...p,.074,.075,.023,ground+.244,'#657076',angle);
    }
    if(w>gate+.44&&d>.52){
      const p=at(sign*(w-.236),d-.257);
      art.grade(rectangularPad(...p,.29,.31,angle),.064,'#789760');
      art.tree(...p,.49,sign<0?'#487743':'#316645');
    }
  }
  if(w>.78&&d>.89){
    const cargo=kind==='depot'&&d>1.36;
    const length=cargo? .76:.41;
    const slots=Math.min(5,Math.floor((w-.49)/.32));
    for(let j=0;j<slots;j++){
      const u=.494+j*.32,v=.127+length/2;
      art.path([at(u-.15,.09),at(u-.15,.16+length)],.015,.067,'#f7ecd5');
      art.parkVehicle(cargo?'truck':'car',...at(u,v),Math.PI/2-angle,length,.068,
        ['#d8e0d8','#7c909c','#bb5640'][j%3]);
    }
  }
  if(w>.73&&d>.81){
    for(let j=0;j<Math.min(4,Math.floor((w-.41)/.141));j++)
      art.parkVehicle('scooter',...at(-.45-.14*j,.235),Math.PI/2-angle,.185,.067);
  }
}

function roof(art:SiteArt,plan:Plan,y:number,trim:string){
  const {ring,kind}=plan;
  const f=frame(ring);
  const fits=(p:MapPoint,w:number,d:number)=>
    rectangularPad(...p,w,d,f.angle).every(([x,z])=>pointInPolygon(x,z,ring));
  roofEdge(art,ring,y+.016,trim,.034);
  const spacing=Math.max(.75,f.w/8);
  for(let u=-f.w*.5+spacing*.5;u<f.w*.5;u+=spacing){
    const p=f.at(u,0);
    if(!fits(p,.37,.4))continue;
    if(kind==='process'||kind==='office'){
      art.box(...p,.316,.26,.13,y,'#e7e7de',f.angle);
      art.cylinder(...p,.092,.012,y+.13,'#596e76',10);
      art.cylinder(...p,.034,.017,y+.13,'#9aacab',8);
    }else{
      art.cylinder(...p,.086,.085,y,'#59727f',8);
      art.cylinder(...p,.108,.068,y+.085,'#e1e8e3',10,.072,'metal');
    }
    if(kind==='office')continue;
    for(const sign of [-1,1]){
      const depth=f.d*.5-.34,mid=f.at(u,sign*(.21+depth*.5));
      if(depth<.2||!fits(mid,.155,depth))continue;
      art.box(...mid,.147,depth,.02,y,'#dce6e1',f.angle,'roof-glazing');
    }
  }
}

function* workshop(art:SiteArt,plan:Plan,slug:string){
  const {ring,height,kind}=plan;
  const name=names[slug];
  const [wall,color,cladding]=finishes[kind];
  const trim=name==='NEXA'?'#1d2227':name==='BLUE DART'?'#214782':name==='myTVS'?'#313f86':color;
  const floors=ring.map(p=>art.floor(...p));
  const base=Math.min(...floors)-.059,y=Math.max(...floors)+.058;
  art.prism(ring,base,y-base,'#9c9481');
  art.prism(ring,y,height,wall,cladding);
  const sides=walls(art,ring);
  apron(art,sides[plan.face],plan);
  yield;
  for(let i=0;i<sides.length;i++){
    facade(sides[i],i===plan.face,plan,y,trim);
    if(i%4===3)yield;
  }
  fascia(sides[plan.face],plan,y,name,trim);
  if(slug==='thyssenkrupp-cherlapally')yield* cherlapally(art,ring,sides[plan.face],y,height);
  else roof(art,plan,y+height,trim);
}

export const smallWorksBuilders=Object.fromEntries(
  Object.entries(layouts).map(([slug,plan])=>[`small-works:${slug}`,(art:SiteArt)=>workshop(art,plan as Plan,slug)])
) as Record<SmallWorksKey,(art:SiteArt)=>Generator<void>>;
