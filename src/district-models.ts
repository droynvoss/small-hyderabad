import { hospitalBadge } from './hospital-signs';
import { hospitalGrounds } from './hospital-grounds';
import { yard } from './heritage-district-kit';
import { osmaniaHospital } from './afzal-gunj-details';
import { edgeFacing, facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { hospitalSign, photoHospital, rainbowSign } from './district-hospital-exteriors';
import { buildShilparamam } from './shilparamam-model';
import { exterior, frame, type SiteArt, type Ring } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import { skylineTowers } from './skyline-site-places';
import { districtProfiles, type DistrictProfile } from './district-places';
import type { MapPoint } from './transit-data';
import survey from './district-survey.json';

type Survey = {parts:{p:Ring;at:MapPoint;h?:number}[];boundary?:Ring;ponds?:Ring[];paths?:Ring[]};
type ModelProfile = DistrictProfile & {data:Survey};
const districtSurvey=survey as unknown as Record<string,Survey>;

const roof='#a9aca0';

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
      if(sign.startsWith('KIMS'))hospitalSign(front,sign,top-.45,top);
      else if(sign==='RAINBOW')rainbowSign(front,top-.42,.5,.57);
      else if(isEye){
        const size=Math.min(.54,h*.42,front.length*.40);
        hospitalBadge(front,sign,.5,y+.51+size*.5,size*2.04,size,.14,'#354349');
      }
      else lettering(front,sign,Math.min(top-.13,y+(largeCivil?h*.80:Math.min(h*.68,.69))),isPost?'#9d493a':accent);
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
  const premium=profile.site.id==='niloufer-banjara-hills';
  const bakery=profile.site.id==='niloufer-red-hills';
  // The storefront normal belongs to the address, independent of the
  // oblique camera in facade-views. Both adjoining bays face the same street.
  const {angle}=profile.site;
  for(const [index,part] of profile.data.parts.entries()){
    const p=exterior(part.p).map(([x,z]):[number,number]=>[x,z]),y=art.floor(...part.at)+.01;
    // The original survey reaches the asphalt. Recess the two counter
    // bays together, retaining the back wall and the shared corner.
    if(classic)for(const point of p)if(point[0]>-23.7)point[0]-=.185;
    const h=part.h??1.24,top=y+h;
    art.prism(p,y-.04,h+.04,premium?'#5c6964':wall,premium?'#918c81':roof);
    roofEdge(art,p,top,trim,.050);
    const faces=walls(art,p);
    const front=edgeFacing(faces,Math.sin(angle),Math.cos(angle));
    for(const face of faces){
      if(face.length<.24)continue;
      const bays=Math.max(2,Math.min(20,Math.round(face.length/.29)));
      for(let i=0;i<bays;i++){
        const a=(i+.08)/bays,b=(i+.91)/bays;
        face.panel(a,b,y+.035,y+(classic?.358:.435),classic?'#5f6255':glass,'glass',.026);
        if(i%3!==1)face.panel(a,b,y+.086,y+(classic?.22:.30),'#d2a570','lamp',.038);
        for(let s=y+.74;s<top-.13;s+=.30)face.panel(a,b,s,Math.min(top-.05,s+.20),glass,'glass',.034);
        if(face===front&&!classic&&i>0)
          face.ledge(i/bays-.013/face.length,i/bays+.013/face.length,y+.48,top-.046,.067,premium?'#a78a59':'#935834');
      }
    }
    const canopy=classic?.36:.43;
    const depth=classic?.075:premium?.28:.20;
    front.ledge(.01,.99,y+canopy,y+canopy+.037,depth,classic?'#794839':premium?'#b58746':accent);
    if(premium){
      for(const t of [.30,.70]){
        const [px,,pz]=front.point(t,y,.24);
        art.box(px,pz,.036,.036,.41,y+.02,'#ab824b',angle);
        art.uplight(px,pz,1.6,3.2);
      }
    }
    if(classic){
      // At Bazaar Ghat the counter opens directly onto a very narrow kerb.
      // The old freestanding portico projected into passing vehicles.
      const stripes=Math.round(front.length/.07);
      for(let i=0;i<stripes;i+=2)
        front.ledge(i/stripes,(i+1)/stripes,y+.351,y+.398,depth+.005,'#f0d8a4');
    }
    const low=y+canopy+.05,high=Math.min(top-.019,y+(premium?.936:.79));
    front.ledge(.015,.985,low,high,classic?.057:.112,classic?'#673b2c':'#302e2b');
    if(index===0)
      facadeMark(front,'CAFE NILOUFER',.5,(low+high)/2,Math.min(2.52,front.length*.92),high-low-.01,classic?.067:.122,'#ffc247');
    else if(bakery)
      word(front,'& BAKERS',.5,(low+high)/2,.027,'#f5c472',false,.125,'lamp');
    // Recessed paired doors, glazed transom and brass pull handles.
    const half=Math.min(.18,.19/front.length);
    front.panel(.5-half,.5+half,y+.017,y+canopy-.012,'#233635','glass',.065);
    for(const sign of [-1,1]){
      const t=.5+sign*half*.53;
      front.panel(t-half*.43,t+half*.43,y+.044,y+canopy-.05,'#517171','glass',.072);
      const grip=.5+sign*half*.17;
      front.ledge(grip-.005/front.length,grip+.005/front.length,y+.125,y+.235,.082,'#dfbb73');
    }
    if(!classic){
      const [x,,z]=front.point(.5,y,.30);
      art.box(x,z,front.length*.95,.57,.045,y-.026,'#c7ba9f',Math.atan2(front.nx,front.nz));
      for(const t of [.12,.88]){
        const [px,,pz]=front.point(t,y,.27);
        art.cylinder(px,pz,.112,.065,y+.018,'#8c7152',10);
        art.rock(px,pz,.083,.107,y+.108,'#567945',t);
        art.uplight(px,pz,1.7,3.1);
      }
    }
    yield;
  }
}
function* orbitCafe(art:SiteArt) {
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
  front.panel(.08,.92,top-cell*12.5,top-.053,'#323e40','solid',.14);
  facadeMark(front,'CAFE NILOUFER',.5,top-cell*5.7,front.length*.78,cell*9.15,.159,'#efbd57');
  word(front,'SINCE 1978',.5,top-cell*11.18,cell*.33,'#f0ddad',false,.157,'lamp');
  for(const side of walls(art,storefront).filter(face=>face.nx>.51)){
    for(let row=0;row<7;row++){
      const bottom=y+.075+row*.291;
      side.panel(.065,.94,bottom,bottom+.253,glass[(row+2)%glass.length],'glass',.021);
    }
    side.ledge(.09,.15,y+.035,top-.04,.043,gold);
  }
  front.ledge(.325,.664,y+.39,y+.464,.28,'#516158');
  for(const t of [.438,.501]){
    front.panel(t,t+.061,y+.038,y+.386,'#202d32','glass',.155);
    front.panel(t+.005,t+.056,y+.054,y+.36,'#668482','glass',.163);
    front.ledge(t+.028,t+.031,y+.117,y+.24,.178,gold);
  }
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

// Rail Nilayam Road, February 2026. Kia occupies the left half of the
// lower showroom. Jasper Tata continues across the entire floor above.
const pearlPlan:Ring=[[463.93,-393.53],[458.59,-396.32],[457.06,-393.16],[460.58,-391.41],[461.14,-392.52],[462.88,-391.47]];
function pearlDisplay(art:SiteArt) {
  const p=pearlPlan,front=walls(art,p)[2];
  const q=yard(art,...p[2],Math.atan2(-front.nx,front.nz));
  const y=Math.max(...p.map(pt=>art.floor(...pt)),art.floor(...districtSurvey['ncl-pearl'].parts[0].at))+.025;
  return {q,front,y};
}

const pearlParking=(art:SiteArt)=>yard(art,459.21,-390.23,.53);

export function pearlCars(art:SiteArt) {
  const {q,y}=pearlDisplay(art);
  const car=(u:number,v:number,angle:number,paint:string,level:number)=>{
    const [x,z]=q.at(u,v);
    return {x,z,turn:angle-q.turn,y:y+level,paint};
  };
  const lot=pearlParking(art);
  const parked=(bay:number,paint:string)=>{
    const [x,z]=lot.at((bay-2.5)*2.06/6,0);
    return {x,z,turn:lot.angle,y:art.floor(x,z)+.07,paint};
  };
  return {
    kia:[parked(0,'#b43235'),parked(1,'#d0d6dc'),car(.36,-.245,-.98,'#bb423b',0),car(.907,-.238,.99,'#f6f2e5',0)],
    tata:[
      parked(3,'#39879e'),parked(4,'#e8e5d6'),parked(5,'#576275'),
      car(1.817,-.225,-1,'#387da5',0),car(2.648,-.234,1.09,'#fff9f1',0),
      car(.375,-.234,-1.04,'#f5ece4',.485),car(1.053,-.228,-.97,'#728890',.485),
      car(1.814,-.234,1.02,'#fbf7ed',.485),car(2.545,-.23,.96,'#c73737',.485),
    ],
  };
}

// Office entrance under the sign tower. The driveway is a through bay
// beneath the curved return, linking the two surveyed service roads.
function pearlEntrance(art:SiteArt,y:number){
  const {q}=pearlDisplay(art);
  const frame='#39383c',metal='#919b9d',ivory='#f6f5ec',blue='#163248';
  const canopy=(u:number,v:number,w:number,d:number,h:number,bays:number)=>{
    q.box(u,v,w,d,.021,y+h,'#ecf9f4');
    q.box(u,v+d/2+.01,w+.027,.017,.029,y+h,ivory);
    for(const side of [-1,1])q.box(u+side*w/2,v,.015,d,.034,y+h-.006,frame,'metal');
    for(const s of [-1,1])q.box(u,v+s*d/2,w+.023,.018,.034,y+h-.006,metal,'metal');
    for(let i=0;i<=bays;i++){
      const x=u+w*(i/bays-.5);
      q.box(x,v,.012,d,.03,y+h,metal,'metal');
      if(i%2===0)art.beam(q.point(x,v+d*.48,y+h+.01),q.point(x,v-d*.5,y+h+.151),.009,metal);
    }
  };
  // A separate flush pedestrian door to the left of the vehicle bay.
  canopy(3.46,.102,.694,.215,.364,3);
  const lobby=5.101;
  q.box(5.26,-1.985,1.39,2.27,.97,y,frame);
  q.box(5.26,-.842,1.351,.024,.938,y+.013,'#61828d','glass');
  for(const u of [4.62,5.582,5.915])q.box(u,-.811,.046,.072,.978,y,frame,'metal');
  for(let i=0;i<4;i++){
    q.box(4.75+i*.232,-.821,.217,.021,.321,y+.547,'#c7d9d6','glass');
  }
  q.box(lobby,-.808,.687,.056,.346,y+.05,'#162935','glass');
  for(const side of [-1,1]){
    q.box(lobby+side*.154,-.77,.293,.026,.315,y+.061,blue,'glass');
    q.box(lobby+side*.032,-.75,.011,.022,.124,y+.142,ivory,'metal');
  }
  q.box(lobby,-.75,.865,.085,.094,y+.401,frame);
  canopy(lobby,-.577,1.024,.427,.501,5);
  canopy(5.779,-.673,.302,.271,.343,2);
  const face=walls(art,q.rectangle(lobby,-.75,.865,.085))[2];
  facadeMark(face,'NCL Pearl',.5,y+.45,.54,.077,.006,ivory,true,null);
  // The freestanding tenant directory remains visible below the canopy.
  const board=q.rectangle(4.659,-.385,.163,.042);
  art.prism(board,y,.328,frame,frame);
  const directory=walls(art,board)[2];
  for(let i=0;i<5;i++)directory.panel(.06,.94,y+.022+i*.036,y+.052+i*.036,ivory,'solid',.003);
  facadeMark(directory,'NCL',.5,y+.283,.115,.042,.006,ivory,true,null);
  facadeMark(directory,'Pearl',.5,y+.231,.128,.039,.006,ivory,true,null);
  const apron=q.rectangle(5.26,-.602,1.39,.541);
  art.grade(apron,.026,'#d3c9b9');
  for(let j=0;j<3;j++)q.box(lobby,-.557-j*.063,.739,.071,.026*(j+1),y-.009,'#d5d3c9');
  for(const u of [4.663,5.544,5.91]){
    q.box(u,-.517,.111,.214,.078,y,'#aba9a0');
    art.ellipsoid(...q.at(u,-.518),y+.114,.059,.095,.061,'#4e7547');
  }
  for(const u of [4.756,5.418]){
    q.box(u,-.451,.018,.039,.374,y+.058,metal,'metal');
    art.lamp(...q.at(u,-.462),y+.433);
  }
  art.glow(...q.at(lobby,-.554),y+.33,2.65,5.2);
  // Leave the opening and the front service lane free of parked bikes.
  const lot=pearlParking(art);
  art.grade(lot.rectangle(-1.50,0,.91,.55),.068,'#958f84');
  for(let i=0;i<6;i++){
    const u=-1.855+i*.142;
    art.parkVehicle('scooter',...lot.at(u,0),lot.angle-.29,.187,.074,[blue,'#6b3333','#dadada'][i%3]);
  }

  const drive=[q.at(4.59,-.11),q.at(4.29,-.41),q.at(4.246,-.71),q.at(4.246,-3.54),q.at(4.25,-3.92)];
  art.path(drive,.46,.056,'#555865');
  // Close the two tapered verges between the curving road and the
  // straight showroom wall. Paving runs underneath the lane edges.
  art.grade([q.at(3.93,-.79),q.at(4.15,-.79),q.at(4.34,.495),q.at(4.07,.77),q.at(3.93,.77)],
    .031,'#cabda9');
  art.grade([q.at(4.14,-.52),q.at(4.57,-.52),q.at(4.57,-.17),q.at(4.22,.596),q.at(4.14,.596)],
    .039,'#555865');
  art.grade(q.rectangle(5.245,-3.564,1.443,.408),.036,'#b4aea3');
  for(const side of [-1,1]){
    const u=4.246+side*.246;
    art.path([q.at(u,-.78),q.at(u,-3.56)],.037,.061,'#d3cfc4');
    for(const v of [-1.16,-2.59]){
      q.box(u,v,.055,.095,.565,y,frame);
      for(let i=0;i<3;i++)q.box(u,v,.062,.103,.032,y+.064+i*.062,'#f0bf46');
      art.lamp(...q.at(4.246,v),y+.522);
    }
  }
  // The basement portal turns under the main slab from the rear drive.
  const rear=walls(art,q.rectangle(3.47,-3.428,.82,.06))[0];
  rear.panel(.025,.975,y+.017,y+.364,'#17212a','solid',.009);
  rear.ledge(.016,.984,y+.359,y+.438,.036,blue);
  facadeMark(rear,'P  B1',.5,y+.397,.164,.058,.049,ivory,true,null);
  // Slope from the service lane to the threshold, bridging any change
  // in grade between the level building plinth and the draped driveway.
  const ramp=(u:number,t:number)=>q.point(u,-3.45-.34*t,
    (y+.023)*(1-t)+(q.grade(u,-3.79)+.079)*t);
  for(const u of [3.112,3.828]){
    const bottom=Math.min(q.grade(u,-3.71),y)-.02;
    q.box(u,-3.572,.043,.262,y+.124-bottom,bottom,'#c1bba9');
  }
  const bands=['#202c35','#2f3942','#404851','#4f5256','#57585c'];
  bands.forEach((color,i)=>{
    const a=i/bands.length,b=(i+1)/bands.length;
    art.surface([ramp(3.13,a),ramp(3.81,a),ramp(3.81,b),ramp(3.13,b)],color);
  });
}

function pearlShowrooms(art:SiteArt) {
  const {front,q,y}=pearlDisplay(art),p=pearlPlan,w=front.length;
  const ink='#28252a',tata='#214aab',silver='#989f9d';
  const base=Math.min(...p.map(pt=>art.floor(...pt)))-.085;
  const left=[q.at(3.943,-3.438),p[1],p[2],p[3]];
  art.prism(left,base,y-base,'#b4ada1','#dbdbd4');
  // Recess both floors, including the right-hand entrance. Only the
  // street-facing sheet is transparent. The cars sit inside the envelope.
  art.prism([left[0],p[1],q.at(.008,-.86),q.at(w,-.86)],y,1.104,'#b9bab6','#868a88');
  art.prism([p[0],left[0],q.at(w,-.86),p[4],p[5]],y+.565,.54,'#6d8793','#868a88');
  q.box(5.26,-3.162,1.389,.41,.59,y,'#c4c2ab');
  for(const u of [.049,3.015,w-.048]){
    q.box(u,-.41,.095,.915,1.098,y,'#484143','metal');
  }
  q.box(1.506,-.44,.035,.831,.445,y,'#aaa8a4');
  q.box(w*.5,-.425,w,.896,.04,y+.445,'#cdcfcf');
  q.box(w*.5,-.425,w,.896,.039,y+.916,'#dddeda');
  for(const [level,bottom,top] of [[0,0,.359],[1,.485,.833]]){
    for(const u of [.35,.97,1.86,2.65,3.49]){
      q.box(u,-.39,.26,.021,.016,y+bottom+.008,'#b8b7ac');
      q.box(u,-.206,.021,.362,.012,y+top+.012,'#fff4da','lamp');
    }
    q.box(1.503,-.84,2.838,.016,.256,y+bottom+.058,'#dbe0d9');
    for(const u of [.79,2.177])q.box(u,-.696,.129,.29,.445,y+bottom,'#efeadc');
    for(const [start,end] of [[.096,1.506],[1.506,2.97],[3.06,w-.095]]){
      if(level)front.panel(start/w,end/w,y+.948,y+1.09,'#b4d5d2','glass',.024);
      art.surface([q.point(start,.003,y+bottom),q.point(end,.003,y+bottom),
        q.point(end,.003,y+top),q.point(start,.003,y+top)],'#9bc2cc','roof-glazing');
      const count=start<3?5:3;
      for(let i=1;i<=count;i++){
        q.box(start+(end-start)*i/count,.006,.009,.012,top-bottom,y+bottom,silver,'metal');
      }
    }
    if(!level)for(const u of [1.262,2.232,3.464]){
      q.box(u,.022,.316,.022,.015,y+.301,u===2.232?'#e4c083':silver);
      for(const s of [-1,1]){
        q.box(u+s*.15,.022,.012,.022,.3,y,u===2.232?'#e4c083':silver);
        q.box(u+s*.024,.03,.009,.012,.094,y+.088,'#f7f7f2','metal');
      }
      q.box(u,.067,.334,.132,.025,y-.016,'#b9b3ab');
    }
  }
  front.ledge(.024,1.506/w,y+.35,y+.478,.038,ink);
  front.ledge(1.506/w,2.97/w,y+.35,y+.478,.038,tata);
  front.ledge(.024,2.97/w,y+.825,y+.951,.039,tata);
  const badge=(s:string,u:number,v:number,width:number,h:number)=>
    facadeMark(front,s,u/w,y+v,width,h,.05,'#ffffff',true);
  badge('KIA',.78,.413,.42,.096);
  for(const u of [.48,2.574]){
    badge('TATA MOTORS',u,.905,.637,.064);
    badge('Jasper',u+.195,.854,.155,.029);
  }
  badge('TATA MOTORS',1.936,.419,.627,.063);
  for(const [u,v] of [[1.506,.889],[2.81,.415]]){
    badge('TATA',u,v+.016,.109,.068);
    facadeMark(front,'TATA',u/w,y+v-.036,.104,.027,.05,'#ffffff',true,null);
  }
  front.panel(3.064/w,.974,y+.355,y+.493,'#323b42','metal',.024);
  pearlEntrance(art,y);
  for(const u of [1.259,2.233,3.46])art.glow(...q.at(u,.139),y+.27,2.7,5.1);
  const lot=pearlParking(art);
  art.grade(lot.rectangle(0,0,2.06,.55),.068,'#938f80');
  for(let i=-3;i<=3;i++){
    const u=i*2.06/6;
    art.path([lot.at(u,-.25),lot.at(u,.25)],.014,.078,'#eee7d7');
  }
  for(const u of [.118,1.492,2.986]){
    const [px,pz]=q.at(u,.125),floor=art.floor(px,pz);
    art.cylinder(px,pz,.069,.126,floor,'#938d7d',10,.087);
    art.ellipsoid(px,pz,floor+.186,.103,.098,.1,'#54744a');
  }
  art.glow(...q.at(1.51,.42),y+.45,2.75,7.2);
}

function* pearl(art:SiteArt,profile:ModelProfile) {
  const {h=2.86}=profile.data.parts[0];
  const p=pearlPlan,{y}=pearlDisplay(art),roofY=y+h;
  const blue=['#4785a3','#669aa9','#4389aa','#5c8b9d','#8bb6ba','#4386a5'];
  pearlShowrooms(art);
  yield;
  const upper=roundedPearlFront(p);
  art.prism(upper,y+1.09,h-1.09,'#3b596a','#8a9490');
  const roof=yard(art,458.59,-396.32,.478);
  for(const v of [1.09,1.97,2.84]){
    const n=v>2.6?10:12;
    for(let i=0;i<n;i++){
      const u=.43+i*.314;
      roof.box(u,v,.307,.736,.043,roofY+.055,'#304855','glass');
      roof.box(u,v,.31,.017,.012,roofY+.099,'#879299');
    }
    for(const s of [-1,1])roof.box(.27+.157*n,v+s*.29,n*.314,.037,.057,roofY,'#8b918b','metal');
  }
  for(let i=0;i<4;i++){
    const u=.54+i*.97;
    roof.box(u,.37,.81,.38,.156,roofY,'#ddd7bf');
    for(const x of [-.188,.188])art.cylinder(...roof.at(u+x,.37),.121,.022,roofY+.155,'#596260',10);
  }
  yield;
  roofEdge(art,upper,roofY+.014,'#354958',.055);
  for(const [i,wall] of walls(art,upper).entries()){
    const bays=Math.max(1,Math.round(wall.length/.23));
    for(let floor=0;floor<6;floor++){
      const level=y+1.10+floor*(h-1.13)/6,height=(h-1.13)/6;
      for(let j=0;j<bays;j++){
        const a=(j+.025)/bays,b=(j+.974)/bays;
        wall.panel(a,b,level+.012,level+height-.012,blue[(i*3+j*5+floor*2)%blue.length],'glass',.026);
        if((floor*3+j*5+i)%23===2)wall.panel(a+.10/bays,b-.10/bays,level+.065,level+height-.072,'#a29c86','lamp',.030);
      }
    }
    yield;
  }
  const tower=[[462.53,-394.05],[463.83,-393.4],[462.81,-391.25],[461.51,-391.9]] as Ring;
  art.prism(tower,y+.968,h-.768,'#c4c2ab','#a6a597');
  const towerFace=edgeFacing(walls(art,tower),-.45,.89);
  towerFace.ledge(.064,.97,y+.968,roofY+.19,.072,'#2f546a');
  towerFace.panel(.09,.95,roofY-.313,roofY+.09,'#edeae0','solid',.085);
  word(towerFace,'NCL',.52,roofY-.11,.073,'#f0ece2',false,.094,'lamp');
  word(towerFace,'PEARL',.52,roofY-.49,.052,'#f0ece2',false,.094,'lamp');
  const [sx,,sz]=towerFace.point(.50,roofY,.051);
  art.box(sx,sz,1.42,.08,.35,roofY+.19,'#e2d8c3',Math.atan2(towerFace.nx,towerFace.nz));
  word(towerFace,'NAGARJUNA',.5,roofY+.409,.027,'#a25147',false,.112);
  word(towerFace,'CEMENT',.5,roofY+.279,.017,'#54564c',false,.112);
  for(const face of walls(art,tower).filter(face=>face.nx>.72)){
    for(let floor=2;floor<7;floor++){
      const level=y+.245+floor*.37;
      face.panel(.27,.68,level,level+.22,'#789199','glass',.026);
      face.ledge(.22,.74,level-.035,level+.009,.084,'#e1dcd0');
    }
  }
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
  front.panel(.50-billWidth*.91,.50+billWidth*.91,y+1.13,top-.17,'#a92c24','solid',.251);
  facadeMark(front,'CITY CENTER',.5,y+2.02,front.length*billWidth*1.60,1.49,.270,'#fff6dc');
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
  const [main,eastWing]=profile.data.parts;
  yield* osmaniaHospital(art,main.p,eastWing?.p);
}

export const districtBuilders=Object.fromEntries(districtProfiles.map(profile=>{
  const build=profile.finish==='village'?((art:SiteArt,entry:ModelProfile)=>buildShilparamam(art,entry.data)):profile.finish==='heritage'?heritageHospital
    :profile.finish==='shopfront'?orbitCafe:profile.finish==='mall'?cityMall:profile.site.id==='ncl-pearl'?pearl
    :profile.finish==='cafe'?cafes:clinic;
  return [profile.site.key,function*(art:SiteArt){
    yield* build(art,{...profile,data:districtSurvey[profile.site.id]});
    yield* hospitalGrounds(art,profile.site.id);
  }];
}));
