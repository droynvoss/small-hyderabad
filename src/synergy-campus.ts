import { yard } from './heritage-district-kit';
import { facadeMark, poleLight, roofEdge, walls } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import plan from './synergy-plan.json';

// District footprints and road setbacks, adjusted to the north-up aerial view.
// The older CMC offices use radial wings rather than solid infill. Planting,
// story heights without survey data and rooftop equipment are illustrative.
// Glazing, screens and podium reference: Edifice, Synergy Park Phase 3.
// https://www.edifice.co.in/Images/Project/PDF/Edifice_Synergy_Park_Phase_3.pdf
type Lot={p:Ring;holes:Ring[]};
type Block=Lot & {kind:string;h:number;entry?:number;setback?:number;terrace?:Ring;plant?:Ring;rows?:[number,number,number][]};
type Campus={
  buildings:Block[];aprons:Lot[];pads:Lot[];walls:Ring[];walks:Ring[];trees:[number,number,number][];
  gates:[number,number,number][];parking:[number,number,number,number,number][];
};
const stone='#e9ddc7',silver='#ccd4d2',ink='#33495a';
const leaves=['#35704d','#568047','#407b5e','#638e47','#336945','#86a64b'];

function* building(art:SiteArt,{p,holes,kind,h,entry,setback=0,plant,rows,terrace}:Block){
  const grades=p.map(([x,z])=>art.floor(x,z)),low=Math.min(...grades),base=Math.max(...grades)+.042;
  if(rows){
    art.grade(p,.04,'#677676');
    for(const [x,z,w] of rows){
      const n=Math.ceil(w/1.65);
      for(let i=0;i<n;i++){
        const a=x+w*(i+.5)/n;
        art.box(a,z,w/n-.022,.31,.044,art.floor(a,z)+.115,'#344f69',0,'roof-glazing');
      }
    }
    return;
  }
  const odc=kind==='four'||kind==='five'||kind==='six';
  const cmc=kind==='east'||kind==='west'||kind==='court';
  const hall=kind==='hall'||kind==='works'||kind==='iil';
  const arrival=kind==='arrival';
  const top=base+h-(terrace ? .35 : 0),trim=odc?silver:cmc?'#c9ad91':stone;
  art.prism(p,low-.055,top-low+.055,cmc?'#dac6ab':arrival?'#f8f4e9':odc?'#afbbc3':'#e1d9c8',
    hall?'#f5eddb':cmc?'#c1b19b':'#d0cec2',holes);
  if(kind==='annex')return;
  const floors=Math.max(1,Math.round(h/(hall?.52:.38))),step=(top-base)/floors;
  const outer=walls(art,p);
  const branded=odc||arrival||kind==='iil';
  const score=(f:typeof outer[number])=>Math.min(f.length,5)*(f.nz+(kind==='five'?.74:-.49)*f.nx);
  const sign=branded?outer.filter(f=>f.length>1.85).sort((a,b)=>score(b)-score(a))[0]:undefined;
  for(const ring of [p,...holes]){
    roofEdge(art,ring,top+.02,trim,.047);
    const faces=ring===p?outer:walls(art,ring,true);
    for(const [j,face] of faces.entries()){
      const len=face.length;
      if(len<.35)continue;
      const inset=Math.min(.16,.076/len),door=ring===p&&j===entry;
      for(let level=0;level<floors;level++){
        const sill=base+level*step;
        const podium=odc&&level===0;
        const hi=sill+step*.82;
        face.panel(inset,1-inset,sill+step*(hall?.48:.18),hi,podium?'#285167':odc?'#386582':cmc?'#436365':'#66828b','glass');
        if(odc||cmc||arrival)face.ledge(0,1,hi,hi+.035,arrival?.114:podium?.115:.052,arrival?'#f7f6ed':podium?'#d5b993':trim);
        if(len>1.1){
          const n=Math.ceil(len/(hall?.5:cmc?.33:.54)),half=.018/len;
          for(let k=1;k<n;k++)face.panel(k/n-half,k/n+half,sill+.04,hi,trim,'metal',.02);
        }
      }
      if((hall||cmc)&&len>1.2){
        const n=Math.ceil(len/(hall?.9:.68));
        for(let i=1;i<n;i++)face.ledge((i-.046)/n,(i+.046)/n,base,top,.058,cmc?'#ecddc7':'#b4bfbc');
        face.ledge(0,1,top-.054,top,.075,hall?'#93a7b0':'#987f66');
      }
      if(odc&&len>2.5){
        // Vertical brise-soleil at the ends of the glazed bands.
        for(const t of [.04,.067,.094,.906,.933,.96])face.ledge(t-.016/len,t+.016/len,base+step,top,.089,ink);
      }
      if(door){
        const d=Math.min(.41,.43/len);
        const [x,,z]=face.point(.5,0);
        const sill=art.floor(x,z)+.051;
        const canopy=Math.min(.38,Math.max(.09,setback-.28));
        const lobby=yard(art,x,z,Math.atan2(-face.nx,face.nz));
        const width=d*len*2;
        // The towers sit on sloping ground. Carry the lobby glazing down
        // to the pavement rather than leaving a blank exposed foundation.
        const lintel=Math.max(sill+.32,base+.31);
        face.panel(.5-d,.5+d,sill,lintel,'#233d4c','glass',.042);
        for(const s of [-1,0,1]){
          const u=.5+s*d*.94;
          face.ledge(u-.011/len,u+.011/len,sill,lintel,.054,silver);
        }
        face.ledge(.5-d,.5+d,lintel,lintel+.048,canopy,stone);
        if(canopy>.25){
          for(const s of [-1,1]){
            const u=s*(width*.5-.04),v=canopy-.04,foot=lobby.grade(u,v);
            lobby.box(u,v,.039,.039,lintel-foot,foot,ink);
          }
          lobby.box(0,canopy-.035,width-.16,.028,.022,lintel-.023,'#ffda95','lamp');
        }
        if(odc||arrival||cmc){
          const apron=lobby.rectangle(0,canopy*.5,width+.19,canopy);
          art.grade(apron,.065,'#d3c1a0');
          for(const s of [-1,1]){
            const u=s*(width/2+.022);
            lobby.box(u,canopy*.5,.091,canopy,.115,sill,trim);
            lobby.box(u,canopy*.5,.083,canopy,.08,sill+.115,'#507743','canopy');
          }
        }
      }
      if(face===sign&&len>1.5){
        const half=Math.min(.45,(arrival||kind==='iil'?1.3:1.02)/len);
        face.ledge(.5-half,.5+half,top-.52,top+.04,.135,'#fbfaf5');
        if(kind==='iil'){
          facadeMark(face,'IIL',.5-half*.71,top-.24,half*len*.43,.42,.15,ink,false,'IIL');
          facadeMark(face,'INDIAN IMMUNOLOGICALS',.5+half*.24,top-.24,half*len*1.38,.19,.15,ink,false,null);
        }else{
          facadeMark(face,'TCS',.5,top-.24,half*len*1.89,.48,.15,ink,true,'TCS');
        }
      }
      if(j%10===9)yield;
    }
  }
  if(terrace){
    // A recessed glazed crown leaves the rounded podium corners exposed.
    art.prism(terrace,top,.35,'#8999a0','#bcc6c5');
    for(const f of walls(art,terrace)){
      f.panel(.03,.97,top+.055,top+.29,'#305674','glass');
      f.ledge(0,1,top+.29,top+.35,.086,stone);
    }
    roofEdge(art,terrace,top+.38,silver,.047);
    const roof=yard(art,-1178,-505.8,.505);
    for(const v of [-1.22,0,1.22]){
      roof.box(0,v,6.3,.98,.096,top+.36,'#e5e4d9');
      for(let i=-4;i<=4;i++){
        roof.box(i*.66,v,.58,.74,.077,top+.456,'#667889','metal');
        roof.box(i*.66,v,.024,.74,.02,top+.536,'#b4bfbc');
      }
    }
    return;
  }
  for(const [i,[x,z]] of (plant??[]).entries()){
    const turn=kind==='four'?.51:hall?.46:0;
    const q=yard(art,x,z,turn);
    q.box(0,0,.55,.42,.132,top,trim);
    q.box(0,0,.49,.36,.023,top+.132,'#798891');
    for(const u of [-.118,.118])art.cylinder(...q.at(u,0),.091,.025,top+.155,ink,8);
    if(odc&&i%2===1)q.box(0,0,.6,.45,.045,top+.19,silver);
  }
}

function courts(art:SiteArt){
  for(const x of [-1205.25,-1203.77]){
    const q=yard(art,x,-492.55,Math.PI/30);
    art.grade(q.rectangle(0,0,1.28,2.54),.055,'#527866');
    art.grade(q.rectangle(0,0,1.05,2.23),.066,'#486f8a');
    for(const side of [-1,1]){
      for(const u of [.41,.52])art.path([q.at(side*u,-1.11),q.at(side*u,1.11)],.015,.076,stone);
      for(const v of [.61,1.11])art.path([q.at(-.52,side*v),q.at(.52,side*v)],.015,.076,stone);
    }
    art.path([q.at(0,-.61),q.at(0,.61)],.015,.076,stone);
    q.box(0,0,1.18,.019,.104,q.grade(0,0)+.07,ink);
    q.box(0,0,1.18,.022,.01,q.grade(0,0)+.174,stone);
  }
}

function* grounds(art:SiteArt,site:Campus,tcs:boolean){
  // Lawns stop at the road shoulders. Leave the original connected carriageways intact.
  for(const {p,holes} of site.pads)art.grade(p,.026,tcs?'#87a75f':'#99ac71',holes);
  for(const {p,holes} of site.aprons)art.grade(p,.04,'#c8bca6',holes);
  for(const path of site.walks)art.path(path,.29,.057,'#d9c6a4');
  if(tcs) courts(art);
  yield;
  for(const [x,z,w,d,a] of site.parking){
    const q=yard(art,x,z,a*Math.PI/180);
    art.grade(q.rectangle(0,0,w,d),.044,'#95948b');
    for(let u=-w/2+.06;u<w/2-.31;u+=.33){
      art.path([q.at(u,-d/2),q.at(u,.54-d/2)],.015,.052,stone);
      if(Math.sin(8*u)>.12)art.parkVehicle('car',...q.at(u+.165,.3-d/2),q.angle+Math.PI/2,.423);
    }
  }
  for(const line of site.walls){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[a,b]=line[i],count=Math.ceil(Math.hypot(a-x,b-z)/1.42);
      for(let n=0;n<count;n++){
        const u=x+(a-x)*n/count,v=z+(b-z)*n/count;
        const m=u+(a-x)/count,r=v+(b-z)/count;
        const y=art.floor(u,v),h=art.floor(m,r);
        art.beam([u,y+.105,v],[m,h+.105,r],.064,'#c7b896',.2);
        art.beam([u,y+.217,v],[m,h+.217,r],.081,stone,.026);
        art.box(u,v,.096,.096,.26,y,stone);
      }
    }
    yield;
  }
  for(const [x,z,angle] of site.gates){
    const q=yard(art,x,z,angle),y=q.grade(0,0);
    for(const side of [-1,1]){
      q.box(.54*side,0,.14,.23,.48,y,'#827b6c');
      poleLight(art,...q.at(.54*side,.19));
    }
    q.box(0,0,1.27,.38,.075,y+.48,tcs?ink:'#4f7774');
    if(!tcs||x<-1238){
      // The first side of a yard rectangle faces local -Z. Reverse the
      // IIL monument to meet drivers approaching from Old Mumbai Road.
      const board=yard(art,...q.at(2.05,0),angle+(tcs?0:Math.PI));
      const base=board.grade(0,0);
      board.box(0,0,2.86,.18,.57,base,'#d1c5af');
      board.box(0,0,2.92,.21,.045,base+.57,stone);
      const f=walls(art,board.rectangle(0,0,2.86,.18))[0];
      f.ledge(.014,.986,base+.14,base+.54,.026,'#fffdf7');
      const y=base+.34;
      if(tcs){
        facadeMark(f,'TCS',.27,y,1.3,.36,.044,ink,true,'TCS');
        facadeMark(f,'Synergy Park',.75,y,1.24,.2,.044,ink,true,null);
      }else{
        facadeMark(f,'IIL',.10,y,.34,.34,.044,ink,false,'IIL');
        facadeMark(f,'INDIAN IMMUNOLOGICALS LIMITED',.57,y,2.22,.18,.044,ink,false,null);
      }
    }
  }
  for(const block of site.buildings){
    yield* building(art,block);
    yield;
  }
  for(const [i,[x,z,h]] of site.trees.entries()){
    art.tree(x,z,h,leaves[i%leaves.length],false,'canopy',.028);
    if(i%22===21)yield;
  }
}

export const campusBuilders={
  'tcs-synergy':(art:SiteArt)=>grounds(art,plan.tcs as unknown as Campus,true),
  'iil-gachibowli':(art:SiteArt)=>grounds(art,plan.iil as unknown as Campus,false),
};
