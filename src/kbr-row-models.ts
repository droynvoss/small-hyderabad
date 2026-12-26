import { compoundWall, gardenTree } from './alwal-scenery';
import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { parkingSpaces } from './landmark-parking';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import survey from './kbr-row-survey.json';
import { rowVenues, type RowVenue } from './kbr-row-places';

// Survey edge facing the public road, floors, left/right pavement setbacks,
// door position, cladding and trim. Keep the existing service lanes open.
const fronts={
  spicy:    [0,2,1.38,.64,.42,'#ead5ac','#953c2b'],
  karur:    [0,3,.72,.82,.64,'#ddd5c0','#196453'],
  sv:       [0,5,1.08,.89,.57,'#eeeae1','#454854'],
  logic:    [0,3,.82,.59,.4,'#ddd9ce','#405055'],
  jx:       [3,2,.66,.66,.65,'#ead2ae','#324e52'],
  kushal:   [0,5,.35,.34,.55,'#f8e8c9','#342e2b'],
  vijay:    [3,3,1.21,1.14,.54,'#a96a50','#353842'],
  ridge:    [1,5,.69,.68,.58,'#edece6','#596273'],
  skechers: [0,1,1.3,1.24,.41,'#d5d4d0','#191d29'],
  cvr:      [3,3,.53,1.02,.54,'#ece6d8','#37516a'],
} satisfies Record<RowVenue,[number,number,number,number,number,string,string]>;

const cream='#fff7e8',metal='#c3c9cb',dark='#253440';
function glazing(w:Wall,low:number,high:number,levels:number,shell:string,continuous:boolean){
  if(high-low<.21||!levels)return;
  const step=(high-low)/levels,bays=Math.max(2,Math.round(w.length/(continuous?.364:.47)));
  for(let row=0;row<levels;row++){
    const base=low+step*row;
    for(let j=0;j<bays;j++){
      const inset=continuous?.03:.163;
      w.panel((j+inset)/bays,(j+1-inset)/bays,base+step*(continuous?.09:.26),base+step*.92,
        continuous?(j%3?'#244356':'#30556c'):'#42606c','glass',.019);
    }
    w.ledge(.006,.994,base,base+.027,.035,shell);
  }
}

function entrance(art:SiteArt,w:Wall,key:RowVenue,y:number){
  const [,,left,right,mid,paint,accent]=fronts[key];
  const distance=(t:number)=>left+(right-left)*t;
  const p=(t:number,d:number):Ring[number]=>{const [x,,z]=w.point(t,0,d);return [x,z]};
  const width=w.length,gate=.27/width,door=.199/width;
  const a=.022,b=.978;
  const shade=Math.min(distance(mid)*.48,.326);
  art.grade([p(a,.005),p(b,.005),p(b,distance(b)),p(a,distance(a))],.072,key==='spicy'?'#b09670':'#bdb6a9');
  const edge=key==='kushal'?'#373737':'#dbd1bc';
  art.path([p(mid,.005),p(mid,distance(mid))],gate*1.98*width,.089,edge);
  const steps=key==='kushal'?4:3;
  for(let j=0;j<steps;j++){
    const d=(j+1)*Math.min(.085,distance(mid)/6);
    art.path([p(mid-gate,d),p(mid+gate,d)],.057,.108-.005*j,edge);
    art.path([p(mid-gate,d+.024),p(mid+gate,d+.024)],.008,.111-.005*j,metal);
  }
  w.panel(mid-door,mid+door,y+.01,y+.335,'#193441','glass',.057);
  for(const t of [mid-door,mid,mid+door])w.ledge(t-.009/width,t+.009/width,y+.008,y+.341,.071,metal);
  for(const t of [mid-.021/width,mid+.021/width])w.ledge(t-.005/width,t+.005/width,y+.105,y+.203,.074,cream);
  w.ledge(mid-gate,mid+gate,y+.338,y+.373,shade,accent);
  w.panel(mid-gate*.93,mid+gate*.93,y+.34,y+.351,'#ffe2a1','lamp',shade+.004);
  art.glow(...p(mid,.14),y+.28,.84,1.63);
  for(const t of [a+.015,b-.015]){
    const side=t<.5?1:-1,dist=distance(t),planter=t+side*.091/width;
    if(dist>.44)compoundWall(art,[p(t,.035),p(t,dist-.062)],.136,paint);
    if(key==='kushal'){
      const u=mid-side*gate;
      w.ledge(u-.005,u+.005,y+.103,y+.117,.24,metal);
      for(const d of [.057,.222])art.cylinder(...p(u,d),.009,.112,y,metal,6);
    }
    const [x,z]=p(planter,dist*.51),floor=art.floor(x,z)+.078;
    art.cylinder(x,z,.083,.095,floor,'#956449',8);
    art.rock(x,z,.085,.088,floor+.1,'#587d40',25,'canopy');
    if(dist>.65||key==='kushal')gardenTree(art,...p(planter,dist*.70),key==='spicy'?.79:.52,17+side,key==='spicy'?'shade':'palm');
  }
  if(key==='sv'||key==='vijay'||key==='skechers'){
    const zone=key==='skechers'?[.625,.83]:[.159,.33];
    parkingSpaces(art,p(zone[0],.18),p(zone[1],.18),1,1,.11);
    art.parkVehicle('car',...p((zone[0]+zone[1])/2,.395),Math.atan2(w.nx,w.nz),.353,.074,key==='sv'?'#42627c':'#c7c5bd');
  }
}

function* construct(art:SiteArt,k:RowVenue,h:number){
  const [edge,floors,,,,paint,accent]=fronts[k];
  const shape=survey[k] as Ring,f=frame(shape),faces=walls(art,shape),front=faces[edge];
  const y=art.floor(f.x,f.z)+.073,top=y+h,base=Math.min(y,...shape.map(([x,z])=>art.floor(x,z)))-.115;
  art.prism(shape,base,top-base,paint,'#c0bdb2');
  roofEdge(art,shape,top+.027,paint,.05);
  equipment(art,f,0,0,Math.min(f.w*.31,.543),.289,top+.012,.127);
  if(k==='sv'||k==='ridge')equipment(art,f,.67,0,.357,.227,top+.012,.11);
  yield;
  for(const w of faces)if(w!==front){
    if(k==='vijay'&&w===faces[4]){
      glazing(w,y+.08,top-.18,3,accent,true);
      for(let i=0;i<4;i++)w.ledge(.084+i*.201,.123+i*.201,y+.14,top-.1,.057,paint);
    }else glazing(w,y+.033,top-.068,floors,paint,k==='sv'||k==='logic');
  }
  const band=(a:number,b:number,bottom:number,high:number,c:string,d=.067)=>front.ledge(a,b,y+bottom,y+high,d,c);
  const sign=(label:string,t:number,z:number,w:number,size:number,ink:string)=>facadeMark(front,label,t,y+z,w,size,.102,ink);
  glazing(front,y+.04,y+.34,1,accent,true);
  if(k==='spicy'){
    for(let i=0;i<11;i++)band(.012+i*.087,.09+i*.087,.374,.62,i%2?'#a95536':'#b56140',.127);
    band(.013,.984,.613,.721,'#b9784e');
    band(.044,.89,.396,.602,cream,.149);
    facadeMark(front,'THE SPICY VENUE',.467,y+.496,2.285,.171,.166,'#92271c');
    for(const u of [.063,.83,.935])band(u,u+.034,.01,.375,accent);
  }else if(k==='vijay'){
    glazing(front,y+.366,top-.211,2,accent,true);
    for(let i=0;i<3;i++){
      const f=.046*i,d=.137-i*.032;
      band(f,f+.049,.017,h-f,'#995438',d);
      band(1-f-.049,1-f,.017,h-f,'#ab6243',d);
      band(f+.049,1-f-.049,h-f-.06,h-f,paint,d);
    }
    band(.14,.86,.873,1.336,accent,.083);
    sign('VIJAY SALES',.5,1.179,1.031,.219,cream);
    sign('విజయ్ సేల్స్',.5,.972,.69,.114,cream);
  }else if(k==='kushal'){
    glazing(front,y+.976,top-.07,3,paint,false);
    band(.006,.994,.04,.137,accent);
    band(.018,.982,.378,.963,'#ffefdb');
    sign('KUSHALS',.5,.715,1.452,.372,'#b11828');
    sign('FASHION JEWELLERY',.5,.477,1.016,.081,'#842021');
    for(const t of [.04,.932]){
      const [x,,z]=front.point(t,y,-.025);
      art.cylinder(x,z,.107,.927,y,paint,14);
    }
  }else if(k==='sv'){
    glazing(front,y+.671,top-.1,3,accent,true);
    band(0,1,.38,.665,'#13171a');
    sign('PUMA',.49,.518,.77,.26,cream);
    for(let j=0;j<3;j++){
      const t=j%2?.37:0;
      band(t,t+.63,.693+.421*j,.738+.421*j,cream,.079);
      band(t,t+.037,.736+.421*j,1.116+.421*j,cream,.079);
    }
    band(.145,.864,1.234,1.491,'#b5222b',.09);
    sign('FLY HIGH',.5,1.365,1.136,.178,cream);
  }else if(k==='skechers'){
    band(.006,.994,.371,.705,'#171a1f');
    band(.021,.979,.695,.722,metal,.105);
    sign('SKECHERS',.5,.531,1.286,.236,cream);
  }else if(k==='ridge'){
    glazing(front,y+.417,top-.152,4,paint,true);
    for(let j=0;j<5;j++)band(.02+j*.229,.066+j*.229,.451,h-.097,accent,.064);
    band(.16,.804,.994,1.534,cream,.085);
    sign('JUBILEE RIDGE',.484,1.262,1.588,.496,'#1a5d40');
  }else if(k==='jx'){
    band(.04,.949,.381,.81,paint);
    band(.119,.422,.163,.805,cream,.087);
    sign('JXTAPOSE',.27,.527,.428,.455,dark);
    for(let j=0;j<6;j++)band(.49+j*.078,.506+j*.078,.419,.823,accent,.121);
  }else if(k==='karur'){
    glazing(front,y+.762,top-.036,1,paint,false);
    band(.018,.982,.38,.749,accent);
    sign('KARUR VYSYA BANK',.51,.563,1.84,.355,cream);
    band(.119,.311,.046,.357,'#156240');
    sign('ATM',.215,.264,.308,.096,cream);
  }else if(k==='logic'){
    glazing(front,y+.38,top-.098,2,paint,true);
    band(.033,.974,.789,1.193,'#f8f7ee');
    sign('GLOBALLOGIC',.504,.994,1.461,.355,dark);
    for(const t of [.01,.935])band(t,t+.047,.013,h,accent,.109);
  }else{
    glazing(front,y+.379,top-.065,2,paint,true);
    band(.062,.482,.623,1.202,cream);
    sign('CVR NEWS',.271,.918,.93,.495,'#243671');
    const [x,z]=f.at(.575,0);
    art.cylinder(x,z,.019,.43,top,'#888991',6);
    art.cylinder(x,z,.103,.061,top+.301,'#dcdcd5',10);
    art.cylinder(x,z,.024,.042,top+.424,'#bf4335',6,.024,'lamp');
  }
  yield;
  entrance(art,front,k,y);
}
export const kbrBuilders=Object.fromEntries(rowVenues.map(site=>{
  const key=site.key.slice('jubilee-venue:'.length) as RowVenue;
  return [site.key,(art:SiteArt)=>construct(art,key,site.footprintHeights![0])];
}));
