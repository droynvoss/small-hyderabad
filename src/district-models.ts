import { edgeFacing, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { doorOn } from './heritage-district-kit';
import { photoHospital } from './district-hospital-exteriors';
import { exterior, frame, oval, type SiteArt, type Ring } from './site-model-kit';
import { pointInPolygon, seededRandom } from './geo.mjs';
import { skylineTowers } from './skyline-site-places';
import { districtProfiles, type DistrictProfile } from './district-places';
import type { MapPoint } from './transit-data';
import survey from './district-survey.json';

type Survey = {parts:{p:Ring;at:MapPoint;h?:number}[];boundary?:Ring;ponds?:Ring[];paths?:Ring[]};
type ModelProfile = DistrictProfile & {data:Survey};
const districtSurvey=survey as unknown as Record<string,Survey>;

const roof='#a9aca0';
const bright='#e5dfce';
const brick='#a87259';

function lettering(face:Wall,text:string,y:number,background:string,width=.65) {
  const size=Math.min(.064,face.length*width/(text.length*4+2));
  if(size<.009)return;
  const half=(text.length*4+1)*size*.51/face.length;
  face.panel(.5-half,.5+half,y-size*3.18,y+size*3.18,background,'solid',.116);
  word(face,text,.5,y,size,'#f4ead5',false,.124);
}

function passage(art:SiteArt,face:Wall,y:number,dark:string,trim:string,large:boolean) {
  const width=Math.min(large?2.8:1.4,face.length*.72),half=width/face.length/2;
  const angle=Math.atan2(face.nx,face.nz);
  const [x,,z]=face.point(.5,y,.28);
  art.box(x,z,width,.60,.068,y+.405,trim,angle);
  art.box(x,z,width*.96,.56,.038,y+.404,dark,angle,'metal');
  face.panel(.5-half*.75,.5+half*.75,y+.045,y+.39,'#506d75','glass',.036);
  const [p,q]=[face.point(.5-half*.86,y,.56),face.point(.5+half*.86,y,.56)];
  for(const [a,,b] of [p,q]){
    art.box(a,b,.096,.092,.42,y,trim,angle);
    art.uplight(a,b,2.6,5.6);
  }
  art.path([[p[0],p[2]],[q[0],q[2]]],.58,.035,'#bbb4a6');
}

function* clinic(art:SiteArt,profile:ModelProfile) {
  const referenced=photoHospital(art,profile);
  if(referenced){yield* referenced;return;}
  const {site,finish,sign,colors,data}=profile;
  const [wall,trim,glass,accent]=colors;
  const isEye=site.id.startsWith('lvpei');
  const isPost=site.id==='sainikpuri-post-office';
  const firstCompass=[Math.sin(site.angle),Math.cos(site.angle)] as const;
  const largeCivil=site.id==='aig-gachibowli'||site.id==='yashoda-hitec-city';
  for(const [index,part] of data.parts.entries()){
    const p=exterior(part.p),f=frame(p),y=art.floor(...part.at)-.04;
    const h=part.h??profile.floors*.36,top=y+h;
    const floors=index===0?Math.max(1,Math.min(profile.floors,Math.round(h/.27))):Math.max(1,Math.round(h/.39));
    art.prism(p,y,h,wall,roof);
    roofEdge(art,p,top+.015,trim,h>3?.078:.051);
    const faces=walls(art,p),front=edgeFacing(faces,...firstCompass);
    for(const [edge,face] of faces.entries()){
      if(face.length<.20)continue;
      const bays=Math.max(1,Math.min(30,Math.round(face.length/(finish==='frames'?.41:.50))));
      const level=(h-.14)/floors;
      for(let floor=0;floor<floors;floor++){
        const sill=y+.065+floor*level;
        const paneBase=sill+(floor===0?.047:.038),paneTop=sill+level*.78;
        if(paneBase>=paneTop)continue;
        const curtain=finish==='glass'&&(face===front||edge%3!==0);
        const sillBand=finish==='bands'||curtain||face===front&&largeCivil;
        if(curtain)face.panel(.017,.983,paneBase-.025,paneTop+.036,glass,'glass',.024);
        if(sillBand)face.ledge(.01,.99,paneTop+.022,paneTop+.061,
          curtain&&largeCivil?.091:.038,floor%4===0?trim:wall);
        for(let i=0;i<bays;i++){
          const a=(i+.19)/bays,b=(i+.81)/bays;
          const illuminated=(i*5+floor*3+edge*2+index)%11<3;
          if(!curtain)face.panel(a,b,paneBase,paneTop,glass,'glass',.025);
          if(illuminated)face.panel(a+.025/bays,b-.025/bays,paneBase+.016,paneTop-.013,'#ddba84','lamp',.048);
          if(curtain||finish==='frames'){
            const x=(i+.085)/bays,thin=Math.min(.047/face.length,.095/bays);
            face.panel(x,x+thin,paneBase-.035,sill+level*.94,curtain?'#b4bfbd':trim,'metal',.053);
          }
          if(finish==='stone'&&bays>2){
            face.ledge(a,b,paneBase-.037,paneBase-.004,.055,trim);
            if((isEye||isPost)&&i%2===0)face.panel(a,b,paneTop+.003,paneTop+.027,'#bda17c');
          }
        }
      }
      if(largeCivil&&face.length>3.7){
        for(const u of [.23,.68])face.ledge(u,u+.034,y+.59,top+.045,.18,trim);
      }
      yield;
    }
    if(index===0){
      passage(art,front,y,accent,trim,largeCivil||h>3);
      lettering(front,sign,Math.min(top-.13,y+(largeCivil?h*.80:Math.min(h*.68,.69))),isPost?'#9d493a':accent);
      if(profile.site.id.startsWith('rainbow')&&front.length>1.55){
        const colors=['#9b626c','#bb805f','#c3a65a','#76926d','#7199a9','#7a769a'];
        for(const [i,color] of colors.entries())front.panel(.36+i*.048,.407+i*.048,y+.74,y+.79,color,'solid',.126);
      }
      if(largeCivil||site.id.startsWith('yashoda')){
        const secondary=edgeFacing(faces,-firstCompass[1],firstCompass[0]);
        if(front!==secondary&&secondary.length>1.45){
          passage(art,secondary,y,'#9e5b56',trim,false);
          lettering(secondary,'EMERGENCY',y+.59,'#a25755',.62);
        }
      }
      if(!isPost&&f.w>.75&&f.d>.62){
        const [x,z]=f.at(0,0);
        if(pointInPolygon(x,z,p))equipment(art,f,0,0,Math.min(f.w*.37,2.0),Math.min(f.d*.38,1.25),top,.18);
      }
      if(largeCivil&&f.w>3&&f.d>3){
        for(const side of [-1,1]){
          const [x,z]=f.at(f.w*.18*side,-f.d*.19);
          if(pointInPolygon(x,z,p))art.box(x,z,f.w*.17,f.d*.23,.43,top,wall,f.angle);
        }
      }
    }
  }
}

function* cafes(art:SiteArt,profile:ModelProfile) {
  const [wall,trim,glass,accent]=profile.colors;
  const classic=profile.site.id==='niloufer-lakdikapul';
  const premium=profile.site.id.includes('banjara');
  for(const part of profile.data.parts){
    const p=exterior(part.p),f=frame(p),y=art.floor(...part.at)+.01;
    const h=part.h??1.24,top=y+h;
    art.prism(p,y-.04,h+.04,premium?'#5c6964':wall,premium?'#918c81':roof);
    roofEdge(art,p,top,trim,.050);
    const faces=walls(art,p);
    const front=edgeFacing(faces,Math.sin(profile.site.angle),Math.cos(profile.site.angle));
    for(const face of faces){
      if(face.length<.24)continue;
      const bays=Math.max(1,Math.min(20,Math.round(face.length/.29)));
      for(let i=0;i<bays;i++){
        const a=(i+.08)/bays,b=(i+.91)/bays;
        face.panel(a,b,y+.052,y+Math.min(.48,h*.70),classic?'#6b826e':glass,'glass',.026);
        if(i%3!==1)face.panel(a+.047/bays,b-.04/bays,y+.072,y+Math.min(.40,h*.59),'#d2a570','lamp',.038);
        if(premium)face.ledge(a-.042/bays,a,y+.075,top-.09,.067,'#9b865d');
        for(let s=y+.74;s<top-.13;s+=.30)face.panel(a,b,s,s+.175,glass,'glass',.034);
      }
      if(face===front||premium)face.ledge(.045,.955,y+Math.min(.47,h*.71),y+Math.min(.50,h*.77),classic?.136:.24,classic?'#a66a5d':accent);
    }
    const signY=y+Math.min(.62,h*.86);
    lettering(front,profile.sign,signY,accent,classic?.96:.79);
    passage(art,front,y,accent,trim,premium);
    if(front.length>1.1)for(const t of [.19,.81]){
      const [x,,z]=front.point(t,y,.53);
      art.cylinder(x,z,.17,.08,art.floor(x,z)+.02,classic?'#b99873':'#8c9481',12);
      art.tree(x,z,.38,'#738d68');
    }
    yield;
  }
}

function* orbitCafe(art:SiteArt,profile:ModelProfile) {
  const {outline,height}=skylineTowers.find(tower=>tower.key==='orbit')!.parts[2];
  const f=frame(outline),y=art.floor(f.x,f.z),top=y+height;
  const podiumFace=edgeFacing(walls(art,outline),.61,.79);
  // The café frontage projects beyond the high-rise curtain wall.
  const storefront:Ring=[[0,-.44],[1,-.44],[1,.56],[0,.56]].map(([t,offset])=>{
    const [x,,z]=podiumFace.point(t,y,offset);
    return [x,z];
  });
  art.prism(storefront,y-.047,height+.047,'#405662','#8c9084');
  const front=edgeFacing(walls(art,storefront),podiumFace.nx,podiumFace.nz);
  const glass=['#38545e','#43646f','#4e727a','#52727c'];
  const gold='#b69b64';
  const bays=Math.max(10,Math.round(front.length/.255));
  for(let i=0;i<bays;i++){
    const a=(i+.04)/bays,b=(i+.96)/bays;
    for(let row=0;row<7;row++){
      const bottom=y+.075+row*.291;
      front.panel(a,b,bottom,bottom+.278,glass[(row*3+i*5+(i>3?1:0))%glass.length],'glass',.108);
      if((i*5+row*3)%13<2&&row<5)front.panel(a+.025/bays,b-.025/bays,bottom+.045,bottom+.234,'#be995f','lamp',.112);
    }
    if(i%3===0)front.ledge(a,a+.082/bays,y+.026,top-.055,.137,gold);
  }
  for(const t of [.012,.975])front.ledge(t,t+.014,y+.035,top+.004,.166,gold);
  front.ledge(.005,.995,top-.051,top+.015,.14,gold);
  const cell=Math.min(.116,front.length*.53/31);
  front.panel(.08,.92,top-cell*9.87,top-.020,'#414741','glass',.118);
  word(front,'CAFE',.5,top-cell*1.13,cell*.40,'#efbd57',false,.159,'lamp');
  word(front,'NILOUFER',.5,top-cell*4.9,cell,'#efb746',false,.158,'lamp');
  word(front,'SINCE 1978',.5,top-cell*8.75,cell*.35,'#f0ddad',false,.157,'lamp');
  for(const side of walls(art,storefront).filter(face=>face.nx>.51)){
    for(let row=0;row<7;row++){
      const bottom=y+.075+row*.291;
      side.panel(.065,.94,bottom,bottom+.253,glass[(row+2)%glass.length],'glass',.021);
    }
    side.ledge(.09,.15,y+.035,top-.04,.043,gold);
  }
  front.ledge(.325,.664,y+.39,y+.464,.28,'#516158');
  const [start,,near]=front.point(.032,y,.61),[end,,far]=front.point(.962,y,.61);
  art.path([[start,near],[end,far]],.82,.038,'#c9bfa5');
  for(const [i,t] of [.04,.17,.25,.73,.81,.94].entries()){
    const [x,,z]=front.point(t,y,.90),base=art.floor(x,z);
    art.box(x,z,.34,.34,.085,base,'#a9936d',f.angle);
    art.tree(x,z,i%3===0?.66:.27,'#748356',i%3===0);
    art.uplight(x,z,2.7,5.4);
  }
  yield;
}

function roundedPearlFront(points:Ring):Ring {
  // The survey shows an inset at the southeast end of the main facade.
  const ring=exterior(points);
  const previous=ring[3],corner=ring[4],next=ring[5];
  const start=previous.map((value,i)=>value+(corner[i]-value)*.40) as MapPoint;
  const end=corner.map((value,i)=>value+(next[i]-value)*.69) as MapPoint;
  const curve=Array.from({length:9},(_,i):MapPoint=>{
    const t=i/8,u=1-t;
    return [u*u*start[0]+2*u*t*corner[0]+t*t*end[0],u*u*start[1]+2*u*t*corner[1]+t*t*end[1]];
  });
  return [...ring.slice(0,4),...curve,...ring.slice(5)];
}

function* pearl(art:SiteArt,profile:ModelProfile) {
  const {p,at,h=2.86}=profile.data.parts[0];
  const y=art.floor(...at)-.04,roofY=y+h,blue=['#38687d','#42758a','#3b7185','#416c80','#568393','#48788d'];
  art.prism(p,y,.60,'#a7a193','#4d595c');
  const upper=roundedPearlFront(p);
  art.prism(upper,y+.60,h-.60,'#3b596a','#8a9490');
  roofEdge(art,upper,roofY+.014,'#354958',.055);
  for(const [i,wall] of walls(art,upper).entries()){
    const bays=Math.max(1,Math.round(wall.length/.23));
    for(let floor=0;floor<6;floor++){
      const level=y+.61+floor*(h-.64)/6,height=(h-.64)/6;
      for(let j=0;j<bays;j++){
        const a=(j+.025)/bays,b=(j+.974)/bays;
        wall.panel(a,b,level+.012,level+height-.012,blue[(i*3+j*5+floor*2)%blue.length],'glass',.026);
        if((floor*3+j*5+i)%23===2)wall.panel(a+.10/bays,b-.10/bays,level+.065,level+height-.072,'#a29c86','lamp',.030);
      }
    }
    yield;
  }
  const front=edgeFacing(walls(art,p),-.33,.94);
  front.ledge(.06,.79,y+.48,y+.54,.44,'#798e86');
  front.panel(.065,.79,y+.11,y+.50,'#5c767a','glass',.067);
  word(front,'NCL PEARL',.44,y+.55,.051,'#efded0',false,.448,'lamp');
  for(let i=0;i<10;i++){
    const t=.092+i*.073;
    const [u,,v]=front.point(t,y,.405);
    art.box(u,v,.12,.087,.025,y+.464,'#e0ceab',0,'lamp');
  }
  for(const t of [.11,.35,.61,.78]){
    const [x,,z]=front.point(t,y,.38);
    art.box(x,z,.055,.054,.47,art.floor(x,z),'#8a9b94');
    if(t===.11||t===.78)art.uplight(x,z,3.2,7.2);
  }
  const tower=[[462.12,-393.44],[463.38,-393.77],[464.00,-391.27],[462.70,-390.91]] as Ring;
  art.prism(tower,y,h+.20,'#c4c2ab','#a6a597');
  const towerFace=edgeFacing(walls(art,tower),.16,.99);
  towerFace.ledge(.064,.97,y+.05,roofY+.19,.072,'#2f546a');
  word(towerFace,'NCL',.52,roofY-.11,.073,'#f0ece2',false,.094,'lamp');
  word(towerFace,'PEARL',.52,roofY-.49,.052,'#f0ece2',false,.094,'lamp');
  const [sx,,sz]=towerFace.point(.50,roofY,.051);
  art.box(sx,sz,1.22,.08,.35,roofY+.19,'#e2d8c3',Math.atan2(towerFace.nx,towerFace.nz));
  word(towerFace,'NAGARJUNA',.5,roofY+.409,.027,'#a25147',false,.112);
  word(towerFace,'CEMENT',.5,roofY+.279,.017,'#54564c',false,.112);
  for(const face of walls(art,tower).filter(face=>face.nx>.10)){
    for(let floor=0;floor<7;floor++){
      const level=y+.19+floor*.37;
      face.panel(.27,.68,level,level+.22,'#789199','glass',.026);
      face.ledge(.22,.74,level-.035,level+.009,.084,'#e1dcd0');
    }
  }
  const [u,,v]=front.point(.45,y,.55);
  art.glow(u,v,y+.32,2.75,7.2);
  yield;
}

function* cityMall(art:SiteArt,profile:ModelProfile) {
  const {p,at,h=3.07}=profile.data.parts[0],y=art.floor(...at)-.075,top=y+h;
  art.prism(p,y,h,'#aea89a','#a6a297');
  roofEdge(art,p,top+.012,'#899491',.065);
  const faces=walls(art,p),front=edgeFacing(faces,.24,.96);
  const windows=['#4c6d73','#577e7c','#6d8a85','#6a8483'];
  const ads=['#a96b53','#b09a68','#7f8b6e','#746d87'];
  for(const [index,face] of faces.entries()){
    if(face.length<.32)continue;
    const roadSide=face.nx>.42||face.nz>.55;
    const bays=Math.min(26,Math.max(1,Math.round(face.length/.36)));
    for(let i=0;i<bays;i++){
      const a=(i+.08)/bays,b=(i+.92)/bays;
      face.panel(a,b,y+.10,y+.46,windows[(i+index)%4],'glass',.043);
      if(roadSide){
        face.panel(a,b,y+.51,y+.66,ads[(i+index)%4],'solid',.061);
        for(let row=0;row<5;row++){
          const h=y+.77+row*.43;
          face.panel(a,b,h,h+.36,windows[(row*3+i+index)%4],'glass',.052);
          if((row+i*2)%9===2)face.panel(a+.03/bays,b-.03/bays,h+.039,h+.322,'#d6ae73','lamp',.058);
        }
        if(i%4===0)face.ledge(a,a+.20/bays,y+.69,top+.08,.108,'#c1c0ad');
      }else for(const offset of [1.00,1.68,2.42])face.panel(a,b,y+offset,y+offset+.26,'#758481','glass',.023);
    }
    if(roadSide){
      face.ledge(.015,.985,y+.61,y+.73,.26,'#a28162');
      face.ledge(.015,.985,top-.16,top-.09,.23,'#80938c');
    }
    yield;
  }
  const billWidth=Math.min(.29,2.05/front.length);
  front.ledge(.50-billWidth,.50+billWidth,y+1.05,top-.08,.24,'#605855');
  front.panel(.50-billWidth*.86,.50+billWidth*.86,y+1.13,top-.17,'#bfb1a0','solid',.251);
  word(front,'CITY',.5,y+2.32,Math.min(.092,front.length*.10/4),'#895e54',false,.270);
  word(front,'CENTER',.5,y+2.02,Math.min(.068,front.length*.19/6),'#895e54',false,.270);
  passage(art,front,y,'#5c7472','#a78367',true);
  for(const t of [.15,.35,.67,.88]){
    const [x,,z]=front.point(t,y,.33);
    art.uplight(x,z,3.4,7.2);
  }
  const f=frame(p);
  for(const u of [-.31,.29]){
    const [x,z]=f.at(f.w*u,0);
    if(pointInPolygon(x,z,p))equipment(art,f,f.w*u,0,.94,.56,top,.25);
  }
  yield;
}

function* heritageHospital(art:SiteArt,profile:ModelProfile) {
  const [main]=profile.data.parts;
  const p=exterior(main.p),f=frame(p),y=art.floor(...main.at)-.08,h=main.h??1.45,top=y+h;
  art.prism(p,y,h,'#bb9e82','#9c9985');
  roofEdge(art,p,top-.035,'#d9c3a2',.11);
  const faces=walls(art,p);
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.49));
    for(let i=0;i<bays;i++)for(const floor of [0,1,2]){
      const base=y+.112+floor*.41,t=(i+.5)/bays;
      doorOn(art,face,t,base,Math.min(.26,face.length*.68/bays),.245,'#dec8a5','#667b75','round',(i+floor*3)%9===1);
    }
    face.ledge(.01,.99,y+.45,y+.491,.068,'#c7ac8a');
    face.ledge(.01,.99,y+.88,y+.921,.068,'#c7ac8a');
    yield;
  }
  for(const [i,[u,v]] of [[0,0],[-.37,-.34],[.37,-.34],[-.36,.31],[.36,.31]].entries()){
    const [x,z]=f.at(u*f.w,v*f.d);
    const r=i===0?.74:.34;
    const by=pointInPolygon(x,z,p)?top:top-.11;
    art.cylinder(x,z,r*1.1,i===0?.43:.23,by,'#cdb291',12);
    const level=by+(i===0?.43:.23);
    art.dome(x,z,r,i===0?.65:.35,level,'#bfa17e',i===0);
    art.cylinder(x,z,.041,.13,level+(i===0?.65:.35),'#b5946c',8,.018);
  }
  const front=edgeFacing(faces,0,1);
  for(const t of [.24,.50,.77]){
    const [x,,z]=front.point(t,y,.67);
    art.uplight(x,z,4.2,10);
  }
  yield;
}

function* craftVillage(art:SiteArt,profile:ModelProfile) {
  const {data}=profile;
  const random=seededRandom(452819),earth='#c0b08e';
  const fields=['#a87559','#b47c56','#ae8b62','#c29665','#a48164'];
  for(const path of data.paths??[])art.path(path,.29,.038,earth);
  for(const [i,part] of data.parts.entries()){
    const p=exterior(part.p),f=frame(p),y=art.floor(...part.at),h=part.h??.39;
    const color=fields[i%fields.length],small=f.w*f.d<2.15;
    art.prism(p,y-.047,h+.047,small?'#c5a486':'#bc9c7c',color);
    if(small){
      const halfWidth=f.w*.565,halfDepth=f.d*.565;
      const rafters=[f.at(-halfWidth,-halfDepth),f.at(halfWidth,-halfDepth),f.at(halfWidth,halfDepth),f.at(-halfWidth,halfDepth)];
      const [a,b,c,d]=rafters;
      const peakA=f.at(-f.w*.48,0),peakB=f.at(f.w*.48,0);
      const hi=y+h+.18;
      const point=([x,z]:[number,number],level:number):[number,number,number]=>[x,level,z];
      art.surface([point(a,y+h),point(peakA,hi),point(peakB,hi),point(b,y+h)],color);
      art.surface([point(d,y+h),point(c,y+h),point(peakB,hi),point(peakA,hi)],'#a87652');
      art.surface([point(d,y+h),point(peakA,hi),point(a,y+h)],'#c5a486');
      art.surface([point(b,y+h),point(peakB,hi),point(c,y+h)],'#bc9c7c');
    }else{
      const front=edgeFacing(walls(art,p),0,1);
      front.ledge(.07,.95,y+h-.095,y+h,.21,'#9a6b55');
      const bays=Math.max(1,Math.round(front.length/.46));
      for(let g=0;g<bays;g++){
        const t=(g+.5)/bays;
        front.panel((g+.21)/bays,(g+.79)/bays,y+.03,y+.27,'#766e55','solid',.023);
        const [x,,z]=front.point(t,y,.14);
        art.box(x,z,.13,.15,.07,y+.09,['#ac6355','#64908b','#cfa760','#987d95'][g%4],f.angle);
      }
    }
    if(i%5===0){
      const [x,z]=f.at(0,f.d*.66);
      poleLight(art,x,z,.39);
    }
    yield;
  }
  for(const pond of data.ponds??[]){
    const water=exterior(pond);
    const center=frame(water);
    const edge=water.concat([water[0]]);
    art.path(edge,.134,.042,'#978a6c');
    const [x,z]=center.at(0,0);
    if(!pointInPolygon(x,z,water))continue;
    const waterLevel=art.floor(x,z)+.065;
    for(const [i,u] of [-.34,.34].entries()){
      const [a,b]=center.at(u,.06);
      if(!pointInPolygon(a,b,water))continue;
      art.prism(oval(a,b,.116,.232,8,center.angle),waterLevel,.046,i?'#b97151':'#77918b','#d2c0a0');
      art.box(a,b,.17,.041,.037,waterLevel+.034,'#706f5a',center.angle);
    }
  }
  if(data.boundary){
    const bounds=frame(data.boundary);
    let planted=0;
    for(let i=0;i<350&&planted<54;i++){
      const p=bounds.at((random()-.5)*bounds.w,(random()-.5)*bounds.d);
      if(!pointInPolygon(...p,data.boundary)||data.parts.some(part=>Math.hypot(p[0]-part.at[0],p[1]-part.at[1])<1.05)||
        data.ponds?.some(pond=>pointInPolygon(...p,pond)))continue;
      art.tree(...p,.66+random()*.68,['#6a805c','#778968','#829271'][i%3],i%6===0);
      planted++;
    }
  }
  const granite:[number,number,number][]=[[-937.5,-525.4,.62],[-939.4,-525.9,.92],[-938.3,-527.2,.52],[-935.8,-524.1,.40],[-941.0,-522.85,.48]];
  for(const [x,z,r] of granite)art.rock(x,z,r,r*.73,art.floor(x,z),'#938773',x*.15);
  for(const [x,z] of [[-921.6,-523.8],[-932.1,-526.5],[-926.25,-522.7],[-917.8,-525.0]])poleLight(art,x,z,.55);
  yield;
}

export const districtBuilders=Object.fromEntries(districtProfiles.map(profile=>{
  const build=profile.finish==='village'?craftVillage:profile.finish==='heritage'?heritageHospital
    :profile.finish==='shopfront'?orbitCafe:profile.finish==='mall'?cityMall:profile.site.id==='ncl-pearl'?pearl
    :profile.finish==='cafe'?cafes:clinic;
  return [profile.site.key,(art:SiteArt)=>build(art,{...profile,data:districtSurvey[profile.site.id]})];
}));
