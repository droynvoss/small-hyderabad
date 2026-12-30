import {walls,roofEdge,facadeMark,type Wall} from './hitec-facade';
import type {Ring,SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import {bowenpallyBlocks,type BowenpallyBlock,type BowenpallyKey} from './bowenpally-places';
import survey from './bowenpally-plans.json';
import {pallaviCourts} from './bowenpally-tennis';

export type Plot={site:Ring;shell:Ring;core:MapPoint;gate:number;front:number;gateAt?:number;road:MapPoint;trees:Ring};
const plots=survey as unknown as Record<BowenpallyBlock,Plot>;
const trim='#f4ecd9',rail='#425052';
const palette:Record<BowenpallyBlock,[body:string,accent:string,levels:number]>={
  north:['#e3d5be','#69574e',10],infinity:['#e2d1bb','#88553f',6],vinayaga:['#edd9c8','#995345',5],
  vignesh:['#e7cf9f','#805b3b',5],meadows:['#d6c692','#7e613e',5],iifl:['#f7efe1','#e06a2e',4],
  deeksha:['#d6cdb9','#436865',7],fascinate:['#b2b6b3','#245d44',1],vs:['#efdcc9','#90573b',4],
  castle:['#dbc5ab','#646b75',5],ssb:['#e6e5d9','#246c86',3],darshan:['#f1dcbf','#a25b42',3],
  saisri:['#f0d4a6','#965138',5],bhagya:['#e7ccaf','#765643',5],shyam:['#efc8a5','#995846',5],
  lakshmi:['#e7dec8','#81784f',5],sree:['#cfcbc2','#7d5654',4],ideal:['#e7d2bd','#924c3d',5],
  aasra:['#d2c6ae','#456976',5],parvathi:['#f3daad','#946846',4],union:['#e3d4bd','#265496',3],
  pharmacy:['#c6d8d3','#196452',3],nakshatra:['#bda184','#572f2a',3],
};

const shops:Partial<Record<BowenpallyBlock,string>>={ssb:'SSB HOSPITAL',fascinate:'FASCINATE SYSTEMS',
  iifl:'IIFL FINANCE',union:'UNION BANK',pharmacy:'BHAVANI MEDICAL',nakshatra:'NAKSHATRA'};
export function at(f:Wall,t:number,d=0):MapPoint{
  const [x,,z]=f.point(t,0,d);
  return [x,z];
}

export function grounds(art:SiteArt,p:Plot,front:Wall,accent:string,shop:boolean){
  const edges=walls(art,p.site),gate=edges[p.gate],t=p.gateAt??.5;
  const width=Math.min(gate.length*.77,front.length*.75,Math.max(.39,front.length*.3),1.06);
  const half=width/(2*gate.length);
  art.grade(p.site,.029,shop?'#d6c5aa':'#a3b581',[p.shell]);
  // Use an apron with a straight sill, even on a skewed plot.
  const l=at(gate,t-half),r=at(gate,t+half),u=width*.48/front.length;
  art.grade([at(front,.5-u),l,r,at(front,.5+u)],.042,'#d8c9b1');
  art.path([at(gate,t),p.road],width,.043,'#d8c9b1');
  function segment(f:Wall,a:number,b:number){
    const n=Math.ceil((b-a)*f.length/.99);
    for(let i=0;i<n;i++){
      const s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n;
      const y=art.floor(...at(f,(s+e)/2));
      f.ledge(s,e,y-.061,y+.083,.024,trim);
      f.ledge(s,e,y+.083,y+.098,.029,accent);
      if(!shop)f.ledge(s,e,y+.128,y+.137,.019,rail);
      const xz=at(f,s);
      art.box(...xz,.04,.04,shop?.15:.201,art.floor(...xz)-.052,trim,Math.atan2(f.nx,f.nz));
    }
  }
  for(const f of edges)if(f!==gate)segment(f,0,1);
  segment(gate,0,t-half);segment(gate,t+half,1);
  for(const pt of [l,r]){
    const y=art.floor(...pt);
    art.box(...pt,.062,.062,.185,y,accent);
    art.box(...pt,.056,.056,.034,y+.185,'#ffe1ac',0,'lamp');
  }
  for(const [j,pt] of p.trees.entries()){
    art.cylinder(...pt,.086,.045,art.floor(...pt),accent,8);
    art.tree(...pt,.355+j%5*.063,['#466c36','#6e8e44','#2f7043'][j%3],false,'canopy');
  }
}

function store(f:Wall,k:BowenpallyBlock,y:number,title:string,accent:string){
  const logo=k==='fascinate'||k==='union'||k==='iifl';
  const h=k==='fascinate'?.252:.159;
  f.ledge(.037,.963,y+.322,y+.322+h,.054,logo?'#fffefa':accent);
  facadeMark(f,title,.5,y+.322+h/2,Math.min(f.length*.84,k==='fascinate'?.61:.92),h*.86,.065,trim,true);
  if(k==='union'||k==='iifl')f.ledge(.039,.961,y+.323,y+.341,.058,accent);
  for(const t of [.035,.716]){
    f.panel(t,t+.249,y+.079,y+.276,'#1a3643','glass',.033);
    if(k==='pharmacy'||k==='fascinate'){
      for(let j=0;j<3;j++){
        const bottom=y+.092+j*.06;
        f.ledge(t,t+.249,bottom,bottom+.013,.048,trim);
        for(let i=0;i<4;i++){
          const a=t+i*.06+.01;
          f.ledge(a,a+.042,bottom+.014,bottom+.043,.043,k==='pharmacy'?
            ['#ecb578','#f0dfcb','#72bba6','#f5edda'][(i+j)%4]:['#c8a083','#906952','#ded1b6'][j]);
        }
      }
    }
    if(k==='ssb'){
      f.panel(t+.092,t+.157,y+.113,y+.23,'#dd5340','lamp',.043);
      f.panel(t+.065,t+.184,y+.14,y+.202,'#dd5340','lamp',.044);
    }
    if(k==='nakshatra')for(let i=0;i<7;i++)f.ledge(t+i*.036,t+i*.036+.016,y+.065,y+.311,.051,'#ad804e');
  }
}

function* building(art:SiteArt,k:BowenpallyBlock){
  yield* suburbanBlock(art,plots[k],bowenpallyBlocks[k].height,palette[k],k);
}

export function* suburbanBlock(art:SiteArt,p:Plot|Pick<Plot,'shell'|'core'|'front'>,height:number,paletteEntry:[string,string,number],k?:BowenpallyBlock){
  const faces=walls(art,p.shell),f=faces[p.front],shop=k?shops[k]:undefined;
  const [body,accent,levels]=paletteEntry;
  const y=art.floor(...at(f,.5)),rise=height/levels,top=y+height;
  if('site' in p)grounds(art,p,f,accent,!!shop);
  yield;
  const base=Math.min(y,...p.shell.map(pt=>art.floor(...pt)))-.06;
  art.prism(p.shell,base,top-base,body,'#cabfab');
  roofEdge(art,p.shell,top+.004,trim,.048);
  for(const [index,wall] of faces.entries()){
    if(wall.length<.17)continue;
    const count=Math.max(1,Math.round(wall.length/(shop?.455:.551)));
    const balcony=!shop&&wall.length>1.27;
    for(let i=0;i<levels;i++){
      const low=y+i*rise;
      if(!i&&!shop){
        // Recessed stilt parking under the residential bays.
        wall.panel(.012,.988,y+.051,y+rise-.031,'#4a5050');
        for(let j=0;j<=count;j++){
          const left=j/count*.967;
          wall.ledge(left,left+.032,y+.033,y+rise,.026,body);
        }
      }else for(let j=0;j<count;j++){
        const porch=balcony&&(j%3===0||j===count-1);
        const a=(j+.134)/count,b=(j+.866)/count;
        const sill=low+rise*(porch?.095:.211),lintel=low+rise*.824;
        const lit=(index*9+j*3+i)%13===1;
        wall.panel(a,b,sill,lintel,lit?'#ffc479':'#234351',lit?'window-light':'glass');
        wall.panel((j+.48)/count,(j+.52)/count,sill,lintel,trim,'solid',.017);
        if(porch){
          wall.ledge(a,b,low,low+.024,.068,trim);
          wall.panel(a,b,low+.022,low+.091,accent,'solid',.061);
          wall.ledge(a,b,low+.091,low+.101,.067,trim);
        }
      }
      wall.ledge(0,1,low+rise-.028,low+rise,.031,trim);
    }
    if(balcony&&wall.length>2.2){
      for(const t of [.023,.933])wall.ledge(t,t+.044,y+rise,top+.042,.044,accent);
    }
    if(levels*count>38)yield;
  }
  const half=Math.min(.199/f.length,.193);
  f.ledge(.5-half,.5+half,y+.033,y+.056,.13,trim);
  f.panel(.5-half,.5+half,y+.056,y+.288,'#213847','glass',.039);
  f.panel(.49,.51,y+.056,y+.288,trim,'solid',.042);
  f.ledge(.476-half,.524+half,y+.282,y+.319,.166,accent);
  f.panel(.5-half,.5+half,y+.284,y+.295,'#ffe9b4','lamp',.172);
  if(shop&&k)store(f,k,y,shop,accent);
  if(k==='north'||k==='infinity'||k==='saisri'||k==='vinayaga'||k==='meadows'){
    for(const t of [.163,.837]){
      const pt=at(f,t,.132);
      art.parkVehicle('scooter',...pt,Math.atan2(f.nx,f.nz)+Math.PI/2,.179,.048);
    }
  }
  const d=k==='fascinate'||k==='pharmacy'?.177:.32;
  art.box(...p.core,d,d,.133,top,body);
  art.box(...p.core,d+.022,d+.022,.021,top+.133,trim);
  if(!shop)art.cylinder(...p.core,.102,.112,top+.154,'#465357',10);
  if(k==='north'){
    // Separate lift overruns and tank plinths on the two wings. Keep the
    // infrastructure parallel to the long facade and clear of the roof notch.
    const turn=Math.atan2(f.nx,f.nz);
    for(const t of [.197,.806]){
      const plant=at(f,t,-3.61);
      art.box(...plant,1.17,.92,.249,top,'#c2b6a8',turn);
      art.box(...plant,1.22,.973,.038,top+.249,trim,turn);
      for(const shift of [-.036,.036])art.cylinder(...at(f,t+shift,-3.61),.192,.224,top+.287,'#57626a',12);
    }
    const rack=at(f,.5,-1.192);
    art.box(...rack,3.74,.97,.067,top,rail,turn);
    for(let j=-3;j<=3;j++)for(const h of [.962,1.427]){
      art.box(...at(f,.5+j*.066,-h),.501,.435,.015,top+.067,'#27506c',turn);
    }
  }else if(k==='infinity'||k==='saisri'||k==='vinayaga'||k==='vignesh'){
    for(let j=-1;j<=1;j++)for(const side of [-1,1]){
      const x=p.core[0]+j*.357,z=p.core[1]+side*.495;
      art.box(x,z,.345,.25,.037,top,rail);
      art.box(x,z,.33,.238,.018,top+.036,'#214662');
    }
  }
}

type Builder=(art:SiteArt)=>Generator;
export const bowenpallyBuilders={
  ...Object.fromEntries((Object.keys(bowenpallyBlocks) as BowenpallyBlock[]).map(k=>
    ['bowenpally:'+k,(art:SiteArt)=>building(art,k)])),
  'bowenpally:tennis':pallaviCourts,
} as Record<BowenpallyKey,Builder>;
