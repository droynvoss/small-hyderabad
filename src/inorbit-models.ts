import { edgeFacing, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { earthworks, workHoarding } from './hitec-campus-models';
import { ascendasAnnexHeight, ascendasAnnexOutline, type InorbitKey } from './inorbit-places';
import footprints from './inorbit-footprint-index.json';
import survey from './inorbit-survey.json';
import { frame, middle, oval, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { parkedCar } from './saidabad-art';
import { pointInPolygon } from './geo.mjs';

type Part = {p:number[][];floors:number;style:string};
const roof='#b9b6a7',sandstone='#d4cbb9',edgeStone='#d9ceba',glass='#57767f';
const carColors=['#c6c6bd','#8b9292','#899a9d','#a68f79','#916e63'];

function litWindow(face:Wall,a:number,b:number,y:number,h:number,tint:string,lit:boolean,depth=.035) {
  face.panel(a,b,y,y+h,tint,'glass',depth);
  if(lit)face.panel(a,b,y,y+h,'#d2b28b','window-light',depth+.008);
}

function glazedRows(face:Wall,start:number,end:number,base:number,step:number,floors:number,tint:string,seed:number) {
  const count=Math.max(1,Math.round(face.length*(end-start)/.35)),width=(end-start)/count;
  for(let floor=0;floor<floors;floor++){
    const y=base+step*floor;
    for(let i=0;i<count;i++){
      const a=start+i*width;
      litWindow(face,a+width*.065,a+width*.93,y,step*.71,tint,(floor*11+i*7+seed)%12<3);
    }
    face.panel(start,end,y+step*.73,y+step*.83,'#bcb9a8','metal',.055);
  }
}

function lightPole(art:SiteArt,x:number,z:number,y:number,height=.63) {
  art.cylinder(x,z,.017,height,y,'#767972',7);
  art.box(x+.047,z,.145,.051,.028,y+height,'#5f6764');
  art.box(x+.059,z,.105,.036,.013,y+height+.005,'#e6d2aa',0,'lamp');
  art.glow(x+.048,z,y+height,2.35,4.1);
}

function ramp(art:SiteArt,points:Ring,levels:number[],width:number) {
  const edges:Point3[][]=[[],[]];
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
    edges[0].push([x-dz/length*width*.5,levels[i],z+dx/length*width*.5]);
    edges[1].push([x+dz/length*width*.5,levels[i],z-dx/length*width*.5]);
  }
  for(let i=1;i<points.length;i++){
    art.surface([edges[0][i-1],edges[0][i],edges[1][i],edges[1][i-1]],'#737872');
    for(const edge of edges){
      const a=edge[i-1],b=edge[i];
      art.beam([a[0],a[1]+.067,a[2]],[b[0],b[1]+.067,b[2]],.09,'#a4a293',.12);
      art.beam([a[0],a[1]+.127,a[2]],[b[0],b[1]+.127,b[2]],.023,'#7b8780');
    }
    const [x,z]=points[i],ground=art.floor(x,z);
    if(levels[i]-ground>.28)art.box(x,z,.16,.20,levels[i]-ground,ground,'#a9a698');
  }
}

function parking(art:SiteArt,lot:Ring) {
  art.grade(lot,.055,'#82847a');
  const f=frame(lot);
  const bays=Math.max(4,Math.floor((f.w-.56)/.255));
  const step=(f.w-.50)/bays;
  const near=-f.d*.5+.29,far=f.d*.5-.22;
  for(let i=0;i<=bays;i++){
    const u=-f.w*.5+.25+i*step;
    const start=f.at(u,near),end=f.at(u,Math.min(near+.42,far)),space=f.at(u+step*.50,near+.22);
    if(pointInPolygon(...start,lot)&&pointInPolygon(...end,lot))art.path([start,end],.014,.065,'#e2ddc9');
    if(i>=bays||i%4===2)continue;
    if(pointInPolygon(...space,lot))parkedCar(art,...space,f.angle+Math.PI*.5,carColors[i%carColors.length]);
  }
  for(const ratio of [.19,.50,.81]){
    const [x,z]=f.at(f.w*(ratio-.5),far);
    lightPole(art,x,z,art.floor(x,z)+.06,.68);
  }
}

function scooterParking(art:SiteArt) {
  for(let row=0;row<2;row++){
    for(let bay=0;bay<11;bay++){
      if((bay+row*3)%7===3)continue;
      const x=-838.14+bay*.117,z=-315.86-row*.39+bay*.021;
      const y=art.floor(x,z)+.067;
      const color=carColors[(bay+row*2)%carColors.length];
      art.box(x,z,.057,.159,.068,y+.032,color,-.24);
      art.box(x,z-.016,.053,.123,.037,y+.091,'#484b44',-.24);
      art.box(x,z-.083,.078,.025,.068,y+.097,color,-.24);
      for(const dz of [-.074,.066])art.box(x,z+dz,.026,.038,.045,y,'#393f3c',-.24);
    }
  }
  for(let i=0;i<13;i++){
    const a=-838.30+i*.154,b=a+.154,z=-315.49+i*.029;
    const y=art.floor(a,z),end=art.floor(b,z+.029);
    art.beam([a,y+.104,z],[b,end+.104,z+.029],.105,'#b4ad99',.20);
    art.beam([a,y+.31,z],[b,end+.31,z+.029],.015,'#788777');
    art.beam([a,y+.37,z],[b,end+.37,z+.029],.015,'#788777');
    art.box(a,z,.018,.023,.23,y+.19,'#778878');
  }
}

function* mall(art:SiteArt) {
  const outline=survey.mall.p as Ring;
  const height=footprints.mall.height;
  const base=art.floor(-832,-329)-.34,top=base+height;
  art.prism(outline,base,height,sandstone,roof);
  const faces=walls(art,outline);
  const front=faces.filter(face=>face.nz>.60&&face.point(.5,0)[2]>-319.43);
  const marquee=edgeFacing(front.filter(face=>face.point(.5,0)[0]>-835.11),-.08,1);
  for(const [index,face] of faces.entries()){
    if(face.length<.25)continue;
    const [x,,z]=face.point(.5,base);
    const publicFace=z>-321&&face.nz>.25;
    const lakeside=face.nx>.55;
    const billboardWing=publicFace&&x<-835.27;
    face.panel(0,1,base+.07,base+.48,'#777b71','solid',.025);
    if(billboardWing){
      face.panel(0,1,base+.47,top-.16,'#d4cbb9','solid',.035);
      const shops=x<-837.25?['SHOPPERS','STOP']:['PVR','LIFESTYLE'];
      if(face.length>.56){
        face.panel(.10,.90,base+1.22,top-.82,x<-836?'#8d8a74':'#8a978d','solid',.058);
        face.panel(.10,.90,top-.82,top-.38,'#535a53','metal',.061);
        const cell=Math.min(.050,face.length*.023);
        word(face,shops[index%shops.length],.5,top-.59,cell,'#eadbbc',false,.071,'lamp');
        for(let panel=0;panel<3;panel++){
          const u=.11+panel*.263;
          face.panel(u,u+.245,base+1.27,top-.89,['#a77b6d','#8c9c95','#a9a28a'][(panel+index)%3],'solid',.067);
        }
      }
    }else if((publicFace||lakeside)&&face!==marquee){
      glazedRows(face,.035,.965,base+.76,.55,publicFace?4:3,lakeside?'#789090':glass,index);
    }
    else{
      for(const level of [.75,1.4,2.01]){
        face.panel(.03,.97,base+level,base+level+.30,'#8c8c80','metal',.031);
        face.panel(.03,.97,base+level+.22,base+level+.245,'#aca89a','metal',.051);
      }
    }
    face.ledge(.005,.995,top-.16,top-.035,.13,edgeStone);
    if(publicFace&&face.length>.63){
      face.ledge(.04,.96,base+.65,base+.81,.43,'#b8ac95');
      face.panel(.06,.94,base+.10,base+.62,'#52686d','glass',.041);
      face.panel(.045,.955,base+.694,base+.72,'#e3c994','lamp',.44);
    }
    yield;
  }
  marquee.panel(.055,.945,base+.83,top-.70,'#4f6871','glass',.081);
  marquee.panel(.075,.925,base+.85,base+1.50,'#aa916c','window-light',.090);
  for(const divider of [.065,.27,.47,.68,.935]){
    marquee.ledge(divider-.012,divider+.012,base+.75,top-.60,.105,edgeStone);
  }
  for(const level of [1.07,1.62,2.24]){
    marquee.panel(.06,.94,base+level,base+level+.045,edgeStone,'metal',.123);
  }
  marquee.ledge(.005,.995,top-.76,top-.63,.23,'#a9a492');
  marquee.panel(.11,.89,top-.69,top-.40,'#384f67','solid',.245);
  word(marquee,'INORBIT',.50,top-.536,Math.min(.080,marquee.length*.027),'#eed899',false,.256,'lamp');
  marquee.ledge(.026,.974,base+1.05,base+1.16,.54,'#c0b7a1');
  marquee.panel(.045,.955,base+1.065,base+1.095,'#e4cf9c','lamp',.55);
  const eastBadge=edgeFacing(front.filter(face=>face.point(.5,0)[0]>-832.75),.25,1);
  eastBadge.panel(.12,.88,top-1.13,top-.82,'#535b56','solid',.071);
  word(eastBadge,'CENTRO',.50,top-.969,Math.min(.046,eastBadge.length*.018),'#e1d6bb',false,.088,'lamp');
  roofEdge(art,outline,top+.076,'#aca795',.075);
  art.prism(survey.roofRibbon as Ring,top,.21,'#b1a994','#d1c3a7');
  const [drum,cupola,island]=survey.roofRotunda as Ring;
  art.cylinder(...drum,.74,.32,top,'#c9bda2',24);
  art.cylinder(...drum,.70,.052,top+.32,'#ded0b1',24);
  art.cylinder(...cupola,.31,top+.39-base,base,'#d1c9b5',18);
  art.cylinder(...cupola,.33,.038,top+.36,'#e0d9c7',18);
  art.prism(survey.roofCourt as Ring,top,.067,'#a8a890','#8a9870');
  const solarAngle=-.50;
  for(const [i,[x,z]] of survey.solar.entries()){
    const width=i===0||i===4?1.3:1.7;
    art.box(x,z,width,.94,.058,top+.10,'#475d63',solarAngle,'metal');
    for(let row=-3;row<=3;row++){
      const d=row*.15;
      art.box(x-Math.sin(solarAngle)*d,z+Math.cos(solarAngle)*d,width,.014,.011,top+.158,'#7f9493',solarAngle);
    }
  }
  const service=frame(outline);
  for(const [u,v] of [[-.9,-4.8],[.3,-3.35],[-2.1,-.7],[.6,4.8]])equipment(art,service,u,v,.73,.45,top,.18);
  yield;

  // The forecourt is the upper visitor level; the road and the small
  // two-wheeler area run below its outside edge.
  const court=survey.forecourt as Ring, deck=base+.87;
  art.prism(court,deck-.12,.12,'#c2b99f','#bdb4a1');
  const drop=oval(...island,.42,.27,24,-.39);
  art.prism(drop,deck,.048,'#b3ad98','#768c66');
  for(const [x,z] of [[-838.35,-317.65],[-836.97,-317.45],[-835.10,-317.77],[-833.34,-317.58],[-831.45,-317.14]]){
    const y=art.floor(x,z);
    if(deck-y>.1)art.box(x,z,.18,.18,deck-y,y,'#aea690');
    lightPole(art,x,z,deck,.55);
    art.glow(x,z,deck-.08,1.8,3.4);
  }
  for(const [i,[x,z]] of (survey.canopies as Ring).entries()){
    const y=art.floor(x,z);
    const hood=i===2?'#8b9690':'#687d70';
    art.box(x,z,.82,.45,.048,y+.36,hood,-.21);
    for(const dx of [-.34,.34])art.cylinder(x+dx,z,.027,.35,y,'#898b7e',6);
  }
  const west=survey.westRamp as Ring;
  ramp(art,west,west.map(([x,z],i)=>i===0?deck:i===west.length-1?art.floor(x,z)+.07:deck+(art.floor(x,z)+.07-deck)*i/(west.length-1)),.48);
  const east=survey.eastRamp as Ring;
  ramp(art,east,east.map(([x,z],i)=>i===east.length-1?deck:art.floor(x,z)+.06+(deck-art.floor(x,z)-.06)*i/(east.length-1)),.46);
  parking(art,survey.southParking as Ring);
  scooterParking(art);
  const entry=marquee.point(.5,deck,.54);
  art.glow(entry[0],entry[2],deck+.40,3.6,5.9);
  for(const [x,z] of [[-839.8,-317.35],[-838.92,-316.08],[-835.16,-315.75],[-830.25,-315.88]])art.uplight(x,z,3.3,7.4);
  for(let i=0;i<9;i++){
    const x=-838.84+i*.31,z=-316.14+i*.016;
    art.box(x,z,.09,.09,.24,art.floor(x,z),'#a7a18f');
  }
}

function office(art:SiteArt,part:Part,height:number) {
  const outline=part.p as Ring,[x,z]=middle(outline),y=art.floor(x,z)-.20;
  const f=frame(outline),top=y+height;
  const stone=part.style==='atria'?'#c1b4a0':part.style==='capella'?'#a88f7e':part.style==='vega'?'#d1c7b5':
    part.style==='residential'?'#bdb7a7':'#b6b4a8';
  const tint=part.style==='vega'?'#497481':part.style==='labs'?'#7f9ba6':part.style==='ncc'?'#466b78':part.style==='residential'?'#667979':'#62858b';
  const stilt=part.style==='vega'?6:part.style==='atria'?2:0;
  art.prism(outline,y,height,stone,roof);
  const edges=walls(art,outline);
  for(const [i,side] of edges.entries()){
    if(side.length<.25)continue;
    const step=(height-.24)/part.floors;
    if(stilt){
      for(let floor=0;floor<stilt;floor++){
        side.panel(.075,.925,y+.19+floor*step,y+.19+floor*step+step*.61,'#777b73','solid',.033);
        side.panel(.025,.975,y+.19+floor*step+step*.66,y+.19+floor*step+step*.77,stone,'metal',.065);
      }
    }
    if(part.style!=='utility')glazedRows(side,.06,.94,y+.20+stilt*step,step,part.floors-stilt,tint,i);
    side.panel(.01,.99,top-.115,top-.04,stone,'solid',.058);
    if(part.style==='wedge'&&side.length>2&&side.nz>.26){
      art.surface([side.point(.08,y+.39,.071),side.point(.08,top-.17,.071),
        side.point(.68,top-.17,.071),side.point(.21,y+.39,.071)],'#c5bbab');
    }
    if(side.length>2&&part.style==='residential'){
      for(let floor=1;floor<part.floors;floor++){
        side.ledge(.18,.82,y+floor*step+.085,y+floor*step+.13,.105,stone);
      }
    }
  }
  if(height>2.1)roofEdge(art,outline,top+.038,'#a8a394',.047);
  if(f.w>2.2&&f.d>1.35)equipment(art,f,0,0,.52,.38,top,.17);
  const entry=edgeFacing(edges,.1,1);
  if(entry.length>1.4){
    entry.ledge(.23,.72,y+.43,y+.54,height>3?.36:.18,stone);
    entry.panel(.28,.67,y+.045,y+.41,glass,'glass',.045);
    const [u,,v]=entry.point(.48,y,.34);
    if(height>3)art.glow(u,v,y+.63,2.0,3.5);
  }
}

// Each survey group follows the order of its footprint index.
function* west(art:SiteArt) {
  const names=['CAPELLA','ATRIA','VEGA'];
  for(const [index,building] of survey.campus.entries()){
    office(art,building,footprints.campus[index].height);
    const label=names[index];
    if(label){
      const ring=building.p as Ring,faces=walls(art,ring),front=edgeFacing(faces,1,1);
      const [x,,z]=front.point(.52,0),y=art.floor(x,z);
      front.panel(.33,.69,y+.49,y+.65,'#5f6b66','metal',.091);
      word(front,label,.51,y+.526,.021,'#e6deca',false,.097,'lamp');
    }
    yield;
  }
  const walk:Ring=[[-846.4,-343.95],[-843.4,-341.27],[-840.5,-340.21],[-837.75,-338.75]];
  art.path(walk,.48,.044,'#bdb6a3');
  for(const [x,z] of [[-846.5,-343.49],[-843.45,-340.99],[-837.8,-338.45]]){
    lightPole(art,x,z,art.floor(x,z));
  }
  // Keep the fence, fill and equipment in the parcel on the campus side of Inorbit Mall Road.
  const parcel=survey.clearing as Ring;
  const [cx,cz]=middle(parcel);
  const works:Ring=parcel.map(([x,z])=>[cx+(x-cx)*.86,cz+(z-cz)*.86]);
  art.grade(parcel,.033,'#a39a88');
  workHoarding(art,parcel,1);
  earthworks(art,works,145);
  yield;
  ascendasAnnex(art);
}

function ascendasAnnex(art:SiteArt) {
  const ring=ascendasAnnexOutline,axis=frame(ring);
  const y=art.floor(axis.x,axis.z)-.12,top=y+ascendasAnnexHeight;
  const faces=walls(art,ring),front=edgeFacing(faces,-.46,.89);
  art.prism(ring,y,ascendasAnnexHeight,'#9aa9a2','#adb5ab');
  art.prism(ring,y,.28,'#b5b5a5');
  for(const [edge,face] of faces.entries()){
    const bays=Math.max(2,Math.round(face.length/.49)),pitch=.58;
    const teal=face===front||face.length>4.2;
    for(let col=0;col<bays;col++){
      const lo=col/bays,hi=(col+1)/bays;
      for(let row=0;row<6;row++){
        const base=y+.29+row*pitch;
        const color=teal?['#85a8a6','#8dadab','#799e9e','#9ab6ad'][(col*3+row+edge)%4]:
          ['#a9aca2','#909d99','#a0a8a1'][(col+row+edge)%3];
        face.panel(lo+.012/bays,hi-.017/bays,base,base+pitch-.015,color,'metal',.019);
        if(teal&&(row+col*2)%5<3){
          const slit=lo+(.21+(row%3)*.17)/bays;
          face.panel(slit,slit+.058/bays,base+.18,base+.47,'#526a68','metal',.023);
        }
      }
    }
    face.panel(.015,.985,top-.39,top-.055,'#b3b7aa','metal',.04);
    for(let i=1;i<bays*2;i++){
      const t=i/(bays*2),w=.009/face.length;
      face.panel(t-w,t+w,top-.37,top-.064,'#8f9d96','metal',.042);
    }
  }
  roofEdge(art,ring,top+.025,'#aeb7ae',.064);
  [0,-.9,.9].forEach(u=>equipment(art,axis,u,.37,.62,.94,top,.27));
  const [x,,z]=front.point(.63,0,.40);
  const ground=art.floor(x,z);
  const angle=Math.atan2(front.nx,front.nz);
  front.panel(.53,.74,ground+.045,ground+.45,'#42666a','glass',.051);
  front.panel(.56,.71,ground+.084,ground+.33,'#c4b390','window-light',.054);
  art.box(x,z,1.55,.70,.060,ground+.495,'#7f9f9f',angle,'metal');
  for(const end of [.54,.73]){
    const [u,,v]=front.point(end,0,.55);
    art.box(u,v,.07,.07,.49,art.floor(u,v),'#a7ada1',angle,'metal');
  }
  word(front,'CAPITALAND',.72,top-.21,.033,'#355573',false,.047);
}

function* east(art:SiteArt) {
  for(const [index,building] of survey.east.entries()){
    office(art,building,footprints.east[index].height);
    yield;
  }
}

function* ilabs(art:SiteArt) {
  for(const [index,building] of survey.labs.entries()){
    office(art,building,footprints.labs[index].height);
    yield;
  }
}

export const inorbitBuilders={
  'inorbit:mall':mall,'inorbit:west':west,'inorbit:east':east,'inorbit:ilabs':ilabs,
} satisfies Record<InorbitKey,(art:SiteArt)=>Generator>;
