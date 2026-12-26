import { edgeFacing, equipment, roofEdge, facadeMark, walls, word, type Wall } from './hitec-facade';
import { ascendasGardens } from './business-park-grounds';
import { earthworks, workHoarding } from './hitec-campus-models';
import { ascendasAnnexHeight, ascendasAnnexOutline, type InorbitKey } from './inorbit-places';
import footprints from './inorbit-footprint-index.json';
import survey from './inorbit-survey.json';
import { buildIlabsOval } from './ilabs-oval-model';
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

// The plaza straddles a steep hillside. Join each vehicle ramp to the
// surveyed service lane at ground level, then grade it continuously by distance.
function ramp(art:SiteArt,points:Ring,deck:number,width:number) {
  const edges:Point3[][]=[[],[]];
  const lengths=[0];
  for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
  const ground=art.floor(...points[0])+.103;
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
    const dx=b[0]-a[0],dz=b[1]-a[1],scale=width*.5/Math.hypot(dx,dz);
    const level=ground+(deck-ground)*lengths[i]/lengths.at(-1)!;
    for(const side of [0,1]){
      const u=x+(side?1:-1)*dz*scale,v=z-(side?1:-1)*dx*scale;
      edges[side].push([u,i?Math.max(level,art.floor(u,v)+.076):art.floor(u,v)+.104,v]);
    }
  }
  for(let i=1;i<points.length;i++){
    art.surface([edges[0][i-1],edges[0][i],edges[1][i],edges[1][i-1]],'#81877e','ground');
    for(const edge of edges){
      const [x,y,z]=edge[i-1],[u,h,v]=edge[i];
      art.surface([edge[i-1],edge[i],[u,h-.10,v],[x,y-.10,z]],'#aaa99a');
      art.beam([x,y+.021,z],[u,h+.021,v],.043,'#d1cbbb');
      if(i>1&&Math.max(y-art.floor(x,z),h-art.floor(u,v))>.23){
        art.beam([x,y+.12,z],[u,h+.12,v],.016,'#65736e');
        art.cylinder(x,z,.012,.12,y,'#65736e',6);
      }
    }
    const [x,z]=points[i],base=art.floor(x,z),lift=edges[0][i][1]-base;
    if(i<points.length-1&&lift>.32)art.box(x,z,.15,.18,lift-.045,base,'#a9a698');
  }
}

function parking(art:SiteArt,lot:Ring) {
  art.grade(lot,.055,'#82847a');
  // Separate the two-wheeler shelters from the car bays and keep an
  // open aisle through to the west gate.
  art.path([[-839.44,-315.46],[-838.83,-315.59],[-838.22,-315.81]],.36,.081,'#90938a');
  for(let i=0;i<=8;i++){
    const x=-836.63+i*.267;
    art.path([[x,-316.60],[x,-316.16]],.013,.071,'#e2ddc9');
    if(i<8&&i!==3&&i!==6)parkedCar(art,x+.133,-316.38,Math.PI*.5,carColors[i%carColors.length]);
  }
  for(const x of [-836.63,-834.49])lightPole(art,x,-316.13,art.floor(x,-316.13)+.06,.61);
}

function scooterParking(art:SiteArt) {
  for(let row=0;row<2;row++){
    for(let bay=0;bay<11;bay++){
      if((bay+row*3)%7===3)continue;
      const x=-838.11+bay*.114,z=-315.73-row*.54+bay*.010;
      const y=art.floor(x,z)+.067;
      const color=carColors[(bay+row*2)%carColors.length];
      art.box(x,z,.057,.159,.068,y+.032,color,-.24);
      art.box(x,z-.016,.053,.123,.037,y+.091,'#484b44',-.24);
      art.box(x,z-.083,.078,.025,.068,y+.097,color,-.24);
      for(const dz of [-.074,.066])art.box(x,z+dz,.026,.038,.045,y,'#393f3c',-.24);
    }
  }
  for(let i=0;i<13;i++){
    const a=-838.30+i*.154,b=a+.154,z=-315.49+i*.018;
    const y=art.floor(a,z),end=art.floor(b,z+.018);
    art.beam([a,y+.104,z],[b,end+.104,z+.018],.105,'#b4ad99',.20);
    art.beam([a,y+.31,z],[b,end+.31,z+.018],.015,'#788777');
    art.beam([a,y+.37,z],[b,end+.37,z+.018],.015,'#788777');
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
      if(face.length>.56){
        // From the western bend towards the doors, each panel has its own
        // aspect and height. The last, longer bay contains both H&M and PVR.
        face.panel(.04,.96,base+1.22,top-.82,x<-836?'#8d8a74':'#8a978d','solid',.058);
        if(x<-837.95){
          face.panel(.08,.92,top-.82,top-.373,'#c32230','solid',.069);
          facadeMark(face,'SMART',.5,top-.524,.59,.133,.085,'#fff9ed');
          facadeMark(face,'BAZAAR',.5,top-.693,.48,.106,.085,'#fff9ed');
        }else if(x<-837.32){
          face.panel(.03,.97,top-.82,top-.375,'#252535','solid',.069);
          facadeMark(face,'SHOPPERS STOP',.5,top-.617,face.length*.9,.197,.085,'#fff9ed');
        }else if(x<-836.92){
          face.panel(.03,.97,top-.82,top-.375,'#f1efdf','solid',.069);
          facadeMark(face,'LIFESTYLE',.5,top-.49,face.length*.89,.168,.085,'#242638');
          facadeMark(face,'homecentre',.5,top-.699,face.length*.86,.089,.085,'#437222');
        }else{
          face.panel(.535,.944,top-.824,top-.228,'#20212b','solid',.068);
          facadeMark(face,'PVR',.74,top-.526,.508,.383,.085,'#ffd054');
          facadeMark(face,'H M',.253,top-.452,.492,.274,.08,'#be102f');
        }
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
  marquee.panel(.068,.932,top-.68,top-.243,'#133d7c','solid',.245);
  facadeMark(marquee,'INORBIT',.50,top-.462,marquee.length*.842,.389,.256,'#eed899');
  marquee.ledge(.026,.974,base+1.05,base+1.16,.54,'#c0b7a1');
  marquee.panel(.045,.955,base+1.065,base+1.095,'#e4cf9c','lamp',.55);
  const eastBadge=edgeFacing(front.filter(face=>face!==marquee&&face.point(.5,0)[0]>-832.75),.25,1);
  eastBadge.panel(.04,.96,top-1.73,top-1.386,'#303837','solid',.10);
  facadeMark(eastBadge,'CENTRO',.50,top-1.499,eastBadge.length*.794,.112,.115,'#fffceb');
  facadeMark(eastBadge,'GRANDE',.50,top-1.635,eastBadge.length*.608,.066,.115,'#fffceb');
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
  // The flared turnaround shares a single asphalt surface with an island
  // on top, avoiding coplanar strips where the two arcs join.
  const loop:Ring=[[-833.65,-317.15],[-833.11,-317.86],[-832.58,-318.10],[-832.04,-318.20],
    [-831.05,-318.10],[-830.46,-317.84],[-830.07,-317.56],[-830.49,-317.05],
    [-831.29,-316.48],[-831.99,-316.32],[-832.82,-316.46],[-833.63,-316.71]];
  art.prism(loop,deck,.021,'#b0ab98','#81877e');
  art.prism(oval(...island,.69,.41,24,-.065),deck+.021,.032,'#d1cbbb','#dad1ba');
  art.prism(oval(...island,.62,.35,24,-.065),deck+.053,.021,'#a59d81','#47794a');
  for(let i=0;i<7;i++)art.ellipsoid(island[0]+(i-3)*.135,island[1],deck+.10,.093,.088,.098,i%2?'#365f40':'#618441');
  for(const [x,z] of [[-832.62,-316.39],[-831.36,-316.39],[-830.30,-318.38]]){
    const y=art.floor(x,z);
    if(deck-y>.1)art.box(x,z,.16,.16,deck-y,y,'#aea690');
    lightPole(art,x,z,deck,.55);
    art.glow(x,z,deck-.08,1.8,3.4);
  }
  for(let i=0;i<6;i++){
    art.box(-832.6+i*.102,-318.25,.051,.42,.007,deck+.025,'#e6dfc8',-.07);
  }
  ramp(art,survey.westRamp as Ring,deck+.025,.46);
  ramp(art,survey.eastRamp as Ring,deck+.025,.46);
  for(const [x,z] of survey.canopies as Ring){
    const y=art.floor(x,z);
    art.box(x,z,.82,.45,.048,y+.36,'#687d70',-.21);
    for(const dx of [-.34,.34])art.cylinder(x+dx,z,.027,.35,y,'#898b7e',6);
  }
  parking(art,survey.southParking as Ring);
  scooterParking(art);
  const entry=marquee.point(.5,deck,.54);
  art.glow(entry[0],entry[2],deck+.40,3.6,5.9);
  for(const [x,z] of [[-839.8,-317.35],[-838.92,-316.08],[-835.16,-315.75],[-830.25,-315.88]])art.uplight(x,z,3.3,7.4);
  for(const x of [-838.53,-838.38,-838.23]){
    const z=-316.15;
    art.box(x,z,.063,.063,.21,art.floor(x,z)+.05,'#a7a18f');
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

function itphParkingDeck(art:SiteArt,outline:Ring,height:number,levels:number) {
  const [x,z]=middle(outline),base=art.floor(x,z)-.12;
  const top=base+height,pitch=height/levels;
  art.prism(outline,base,height,'#b3b4a6','#aaa99b');
  for(const face of walls(art,outline)){
    const bays=Math.max(1,Math.round(face.length/.69));
    for(let level=0;level<levels;level++){
      const y=base+level*pitch;
      face.panel(.018,.982,y+.09,y+pitch-.058,'#59605a','solid',.021);
      face.ledge(0,1,y+pitch-.066,y+pitch-.029,.044,'#c9c7b5');
      for(let bay=1;bay<bays;bay++){
        const t=bay/bays,w=.039/face.length;
        face.ledge(t-w,t+w,y+.071,y+pitch-.035,.047,'#c1bfb0');
      }
    }
  }
  roofEdge(art,outline,top+.018,'#c6c3b2',.068);
}

function* itphPerimeter(art:SiteArt) {
  // Follow the campus side of the verges. The surveyed driveway and service
  // road openings also break the wall beside the independent Orion hoarding.
  const runs:Ring[]=[
    [[-875.04,-340.95],[-867.78,-335.04]],
    [[-867.09,-334.49],[-864.19,-332.22]],
    [[-863.01,-331.18],[-858.29,-327.43],[-853.04,-323.19]],
    [[-846.29,-318.22],[-845.62,-317.72]],
    [[-844.91,-317.18],[-840.93,-314.21]],
    [[-840.58,-314.22],[-840.52,-316.07],[-837.70,-325.97],[-834.73,-336.60]],
    [[-834.62,-336.92],[-834.01,-339.16]],
    [[-833.26,-340.75],[-832.90,-341.32],[-832.16,-343.14],[-832.74,-343.46]],
    [[-838.25,-346.62],[-841.14,-348.39]],
    [[-845.61,-351.00],[-846.35,-351.18],[-846.70,-350.72]],
    [[-847.91,-349.12],[-848.85,-347.88],[-851.04,-344.31],[-854.27,-336.67],
      [-857.43,-337.70],[-859.89,-338.61],[-872.99,-348.64]],
    [[-874.15,-349.53],[-875.05,-350.22],[-879.48,-344.42]],
  ];
  for(const run of runs){
    for(let edge=1;edge<run.length;edge++){
      const [x,z]=run[edge-1],[a,b]=run[edge];
      const count=Math.ceil(Math.hypot(a-x,b-z)/.98);
      const point=(i:number,h:number):Point3=>{
        const px=x+(a-x)*i/count,pz=z+(b-z)*i/count;
        return [px,art.floor(px,pz)+h,pz];
      };
      for(let i=0;i<count;i++){
        art.beam(point(i,.092),point(i+1,.092),.14,'#c6c8bc',.155);
        for(const y of [.177,.302])art.beam(point(i,y),point(i+1,y),.016,'#7f8c87');
        art.beam(point(i,.15),point(i,.33),.046,'#a4aca2');
        for(let j=1;j<=5;j++)art.beam(point(i+j/6,.17),point(i+j/6,.31),.011,'#78857e');
      }
    }
    const [x,z]=run[run.length-1];
    const ground=art.floor(x,z);
    art.box(x,z,.083,.083,.32,ground,'#b1b9ac');
    yield;
  }
}

// Each survey group follows the order of its footprint index.
function* west(art:SiteArt) {
  const names=['CAPELLA','ATRIA','VEGA'];
  for(const [index,building] of survey.campus.entries()){
    const height=footprints.campus[index].height;
    if(index===4)itphParkingDeck(art,building.p as Ring,height,building.floors);
    else office(art,building,height);
    if(index<3){
      const f=frame(building.p as Ring),[x,z]=middle(building.p as Ring);
      for(const s of [-1,1])equipment(art,f,s*.91,.12,.54,.44,art.floor(x,z)-.20+height,.22);
    }
    const label=names[index];
    if(label){
      const ring=building.p as Ring,faces=walls(art,ring),front=edgeFacing(faces,1,1);
      const [x,,z]=front.point(.52,0),y=art.floor(x,z);
      front.panel(.33,.69,y+.49,y+.65,'#5f6b66','metal',.091);
      word(front,label,.51,y+.526,.021,'#e6deca',false,.097,'lamp');
    }
    yield;
  }
  yield* ascendasGardens(art);
  for(const [x,z] of [[-846.64,-343.02],[-843.52,-341.08],[-837.8,-338.45]]){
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
  ascendasOffices(art);
  yield* itphPerimeter(art);
}

function ascendasOffices(art:SiteArt) {
  const ring=ascendasAnnexOutline,axis=frame(ring);
  const y=art.floor(axis.x,axis.z)-.12,top=y+ascendasAnnexHeight;
  const faces=walls(art,ring),front=edgeFacing(faces,-.46,.89);
  const trim='#b6c0b8',spandrel='#607c87',tints=['#527987','#557381','#638592'];
  art.prism(ring,y,ascendasAnnexHeight,'#657b7e','#adb5ab');
  art.prism(ring,y,.18,'#b5b5a5');
  for(const [edge,face] of faces.entries()){
    const margin=Math.min(.21/face.length,.16);
    face.panel(margin,1-margin,y+.82,top-.21,spandrel,'metal',.014);
    glazedRows(face,margin,1-margin,y+.86,.385,8,tints[edge%tints.length],edge*5);
    for(const [a,b] of [[0,margin],[1-margin,1]]){
      face.panel(a,b,y+.18,top-.07,trim,'metal',.060);
    }
    face.ledge(0,1,y+.645,y+.745,.085,trim);
    face.ledge(0,1,top-.22,top-.107,.080,trim);
    if(face!==front)glazedRows(face,margin,1-margin,y+.18,.54,1,tints[(edge+1)%tints.length],edge);
  }
  roofEdge(art,ring,top+.025,'#aeb7ae',.064);
  [-.93,.88].forEach(u=>equipment(art,axis,u,.37,.62,.81,top,.20));
  const [x,,z]=front.point(.63,0,.40);
  const ground=art.floor(x,z);
  const angle=Math.atan2(front.nx,front.nz);
  for(const [a,b] of [[.06,.51],[.75,.94]]){
    glazedRows(front,a,b,ground+.10,.56,1,'#587881',4);
  }
  front.panel(.53,.74,ground+.05,ground+.55,'#476a74','glass',.055);
  for(const t of [.541,.59,.63,.67,.729]){
    front.panel(t-.008/front.length,t+.008/front.length,ground+.045,ground+.552,trim,'metal',.074);
  }
  art.box(x,z,1.55,.70,.060,ground+.562,'#99aaa7',angle,'metal');
  for(const end of [.54,.73]){
    const [u,,v]=front.point(end,0,.55);
    art.box(u,v,.07,.07,.56,art.floor(u,v),'#a7ada1',angle,'metal');
  }
  front.panel(.51,.75,ground+.585,ground+.682,'#546b70','metal',.091);
  word(front,'ASCENDAS IT PARK',.63,ground+.605,.037,'#e0e5df',false,.097,'lamp');
  for(const face of faces){
    if(face.length<2.2)continue;
    const count=Math.max(2,Math.ceil(face.length/2.3));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,[u,,v]=face.point(t,0,.44),grade=art.floor(u,v);
      face.panel(t-.042/face.length,t+.042/face.length,grade+.44,grade+.48,'#dfcba5','lamp',.066);
      art.uplight(u,v,1.72,2.8);
      if(face===front&&i===Math.floor(count/2))art.glow(u,v,grade+.40,2.5,4.5);
    }
  }
  for(const [a,b] of [[.545,.585],[.595,.625],[.635,.665],[.675,.725]]){
    front.panel(a,b,ground+.093,ground+.443,'#d1bea1','window-light',.063);
  }
  const [entryX,,entryZ]=front.point(.63,0,.78);
  art.path([[x,z],[entryX,entryZ]],.65,.042,'#bdbbb0');
}


const ilabsWhite='#d6d8d0',ilabsGlass='#7b9fa7';

function ilabsRibbonBlock(art:SiteArt,part:Part,height:number,longWing:boolean) {
  const outline=part.p as Ring;
  const f=frame(outline),base=art.floor(f.x,f.z)-.19,top=base+height;
  const faces=walls(art,outline);
  const facade=longWing?faces[14]:faces[1];
  art.prism(outline,base,height,ilabsWhite,'#d3cfc0');
  art.prism(outline,base,.27,'#c3beb0');
  for(const [side,face] of faces.entries()){
    const pitch=(height-.54)/part.floors;
    const bays=Math.max(1,Math.ceil(face.length/.37));
    for(let floor=0;floor<part.floors;floor++){
      const y=base+.35+floor*pitch;
      face.panel(.015,.985,y,y+pitch*.56,ilabsGlass,'glass',.031);
      for(let pane=0;pane<bays;pane++){
        const a=pane/bays,b=(pane+1)/bays;
        if((floor*9+pane*7+side)%13<3)face.panel(a+.018/bays,b-.017/bays,y+.012,y+pitch*.55,'#bb9d76','window-light',.036);
        if(pane)face.panel(a-.011/face.length,a+.011/face.length,y,y+pitch*.56,'#8fa7a8','metal',.039);
      }
      face.ledge(0,1,y+pitch*.58,y+pitch*.92,longWing?.084:.055,side%3===0?'#dddbce':ilabsWhite);
    }
  }
  roofEdge(art,outline,top+.035,'#bbbdb3',.055);
  for(const [u,v] of [[0,0],[-f.w*.19,0],[f.w*.18,0]]){
    const [x,z]=f.at(u,v);
    const corners=[[-.31,-.25],[.31,-.25],[.31,.25],[-.31,.25]];
    if(corners.every(([dx,dz])=>pointInPolygon(x+dx,z+dz,outline))){
      equipment(art,f,u,v,.46,.35,top,.19);
    }
  }

  const [x,,z]=facade.point(.42,0,.34);
  const y=art.floor(x,z)+.025;
  const turn=Math.atan2(facade.nx,facade.nz);
  const a=.27,b=longWing?.59:.54;
  facade.panel(a,b,y+.12,y+.53,'#3c5359','glass',.066);
  facade.panel(a+.018,b-.018,y+.143,y+.39,'#b89571','window-light',.070);
  facade.ledge(a-.014,b+.014,y+.547,y+.625,longWing?.41:.24,'#b9c2b9');
  for(let step=0;step<3;step++){
    const [sx,,sz]=facade.point((a+b)*.5,0,.22-step*.073);
    art.box(sx,sz,facade.length*(b-a+.025),.112,.058,art.floor(sx,sz)+step*.032,'#b38d7a',turn);
  }
  for(const t of [a-.007,b+.007]){
    const [px,,pz]=facade.point(t,0,longWing?.36:.215);
    art.cylinder(px,pz,.019,.59,art.floor(px,pz),'#daddd0',7);
  }
  const paving=(start:number,depth:number):Ring=>[facade.point(a-.02,0,start),facade.point(b+.02,0,start),
    facade.point(b+.02,0,depth),facade.point(a-.02,0,depth)].map(([x,,z])=>[x,z]);
  art.grade(paving(.045,longWing?.65:.39),.031,'#b6b1a3');
  art.grade(paving(.20,longWing?.64:.37),.034,'#aca79a');
  art.glow(x,z,y+.33,2.05,3.9);
  if(longWing){
    word(facade,'ILABS',.43,y+.695,.030,'#4c696a');
    for(const t of [.12,.22,.68,.79,.90]){
      const [x,,z]=facade.point(t,0,.42);
      art.box(x,z,.34,.20,.081,art.floor(x,z)+.02,'#a6a391',turn);
      art.tree(x,z,.38,'#687b51');
    }
  }
}

function ilabsAngularBlock(art:SiteArt,part:Part,height:number) {
  const outline=part.p as Ring;
  const [x,z]=middle(outline),base=art.floor(x,z)-.21,top=base+height;
  const faces=walls(art,outline),[face,side]=faces;
  art.prism(outline,base,height-.13,'#c5cac5','#b8b8ad');
  for(const [index,wall] of faces.entries()){
    const wide=wall===face||wall.length>3.6;
    if(wide)wall.panel(.20,.74,base+.60,top-.235,'#77969e','glass',.039);
    else wall.panel(.15,.66,base+.47,top-.25,'#718894','glass',.038);
    const count=wide?7:5;
    for(let i=0;i<count;i++){
      const u=.23+.49*i/count;
      wall.panel(u,u+.011,base+.48,top-.254,'#a6b6b9','metal',.047);
    }
    for(let floor=0;floor<part.floors;floor++){
      const y=base+.41+floor*(height-.68)/part.floors;
      wall.panel(.17,.75,y,y+.019,'#9eaeb0','metal',.053);
      if((floor+index*3)%5<2)wall.panel(.31,.50,y+.032,y+.138,'#bc9c76','window-light',.058);
    }
  }
  art.surface([face.point(.05,base+.45,.08),face.point(.05,top-.19,.08),face.point(.49,top-.19,.08),face.point(.23,base+.45,.08)],'#d0d1cb');
  art.surface([face.point(.59,top-.17,.052),face.point(.94,top+.20,.052),face.point(.94,top-.18,.052)],'#bdc8c8');
  for(const t of [.80,.86,.92])side.panel(.13,.68,base+height*t,base+height*t+.078,'#728b96','glass',.039);
  const access=faces[3];
  const [px,,pz]=access.point(.57,0,.31);
  const ground=art.floor(px,pz);
  access.panel(.30,.74,ground+.05,ground+.49,'#47616a','glass',.066);
  access.ledge(.24,.80,ground+.51,ground+.57,.38,'#afb9b6');
  const [qx,,qz]=access.point(.57,0,.74);
  art.path([[px,pz],[qx,qz]],.53,.041,'#b5b0a2');
  art.glow(px,pz,ground+.33,1.82,3.3);
}

function* east(art:SiteArt) {
  for(const [index,building] of survey.east.entries()){
    const height=footprints.east[index].height;
    if(building.style==='wedge')ilabsAngularBlock(art,building,height);
    else if(index===13)ilabsRibbonBlock(art,building,height,false);
    else office(art,building,height);
    yield;
  }
}


function ilabsParking(art:SiteArt) {
  const lot:Ring=[[-815.80,-306.63],[-814.19,-305.78],[-814.46,-305.27],[-816.00,-306.17]];
  art.grade(lot,.045,'#82847d');
  art.path([[-816.74,-307.74],[-816.35,-307.70],[-815.89,-307.15],[-815.48,-306.44]],.58,.048,'#9b9d8e');
  const [a,b,c,d]=lot;
  const point=(p:readonly [number,number],q:readonly [number,number],t:number):[number,number]=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  for(let i=0;i<=4;i++){
    const t=.08+i*.215,start=point(a,b,t),end=point(d,c,t);
    art.path([point(start,end,.05),point(start,end,.92)],.014,.058,'#ded9c5');
    if(i===1||i===3){
      const u=t-.103,x=point(a,b,u),z=point(d,c,u);
      parkedCar(art,...point(x,z,.49),-.49,carColors[i]);
    }
  }
  const edge:Ring=[[-815.92,-306.63],[-815.73,-306.83],[-814.12,-305.94],[-814.00,-305.74]];
  for(let i=1;i<edge.length;i++){
    const [a,b]=[edge[i-1],edge[i]];
    const partitions=Math.max(2,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.28));
    const rail=(t:number,y:number):Point3=>{
      const [x,z]=point(a,b,t);
      return [x,art.floor(x,z)+y,z];
    };
    for(const y of [.085,.188])art.beam(rail(0,y),rail(1,y),.021,'#727e76');
    art.beam(rail(0,.039),rail(1,.039),.103,'#a3a397',.071);
    for(let i=0;i<=partitions;i++){
      const t=i/partitions;
      art.beam(rail(t,.032),rail(t,.213),i%3===0?.045:.020,'#7b8179');
    }
  }
  const [x,z]=[-815.74,-307.19];
  lightPole(art,x,z,art.floor(x,z),.49);
}

function* ilabs(art:SiteArt) {
  yield* buildIlabsOval(art);
  ilabsParking(art);
}

export const inorbitBuilders={
  'inorbit:mall':mall,'inorbit:west':west,'inorbit:east':east,'inorbit:ilabs':ilabs,
  'inorbit:ilabs-offices':function*(art:SiteArt){
    ilabsRibbonBlock(art,survey.labs[0],footprints.labs[0].height,true);
    yield;
  },
} satisfies Record<InorbitKey,(art:SiteArt)=>Generator>;
