import { knowledgeMark, knowledgeParking } from './knowledge-capital';
import { nightEntry } from './streetscape-model-kit';
import { dslGrounds } from './mall-grounds';
import { aquila } from './aquila';
import { roadTwo, roadTwoGrounds } from './road-two';
import { doorOn } from './heritage-district-kit';
import { edgeFacing, facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, type Ring, type SiteArt } from './site-model-kit';
import { westernProfiles, type WesternAndStationKey } from './western-and-station-sites';
import type { MapPoint } from './transit-data';
import survey from './western-and-station-survey.json';

const westernSurvey=survey as Record<WesternAndStationKey,{id:string;p:Ring;at:MapPoint;h?:number;levels?:number}[]>;

type Profile=typeof westernProfiles[number];
const cream='#d1ccbb',silver='#b1b8b2';

function signage(face:Wall,text:string,height:number,width:number,ink:string,back:string) {
  const half=Math.min(.46,width/(face.length*2));
  const pixel=Math.min(.057,(2*half*face.length-.14)/(text.length*4));
  if(pixel<.010)return;
  face.panel(.5-half,.5+half,height-pixel*3.3,height+pixel*3.3,back,'solid',.085);
  word(face,text,.50,height,pixel,ink,false,.092);
}

function minorVariation(base:string,change:number) {
  const color=Number.parseInt(base.slice(1),16);
  const tint=(n:number)=>Math.max(0,Math.min(255,n+change)).toString(16).padStart(2,'0');
  return '#'+tint(color>>16)+tint((color>>8)&255)+tint(color&255);
}

function softenedOutline(points:Ring,trim:number):Ring {
  return exterior(points).flatMap((point,i,ring)=>{
    const previous=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length];
    const a=Math.min(.24,trim/Math.max(.01,Math.hypot(previous[0]-point[0],previous[1]-point[1])));
    const b=Math.min(.24,trim/Math.max(.01,Math.hypot(next[0]-point[0],next[1]-point[1])));
    return [0,.33,.66,1].map((t):[number,number]=>[
      point[0]+(previous[0]-point[0])*a*(1-t)**2+(next[0]-point[0])*b*t*t,
      point[1]+(previous[1]-point[1])*a*(1-t)**2+(next[1]-point[1])*b*t*t,
    ]);
  });
}

function* office(art:SiteArt,profile:Profile) {
  if(profile.key==='aquilaA'||profile.key==='aquilaB'){
    yield* roadTwoGrounds(art,profile.key);
    return yield* aquila(art,profile.key==='aquilaA',profile.heights[0],profile.floors[0]);
  }
  const colors=[0,8,-5,13,-9].map(change=>minorVariation(profile.glass,change));
  for(const [part,record] of westernSurvey[profile.key].entries()){
    const outline=profile.key==='h10'&&part<2?softenedOutline(record.p,.31):exterior(record.p);
    const [x,z]=record.at,f=frame(outline),base=art.floor(x,z)-.10;
    const top=base+profile.heights[part]+.10,floors=profile.floors[part];
    const level=(top-base-.16)/floors;
    const stilts=profile.lobby==='stilts'?2:0,crown=top-.18;
    const start=base+stilts*level;
    art.prism(outline,start,top-start,'#697b80',profile.roof);
    const faces=walls(art,outline);
    const third=profile.key==='knowledge';
    // This wall faces the shared central drive, clear of the planted island.
    const entry=third?faces[5]:edgeFacing(faces,Math.sin(profile.angle),Math.cos(profile.angle));
    if(third){
      const [u,,v]=entry.point(.5,0);
      art.path([[u,v],[-1274.91,-126.13]],.395,.059,'#c9b99d');
      nightEntry(art,entry,cream,.39,.53,'#436772');
      knowledgeMark(entry,'SAR 3',top);
    }
    if(stilts){
      const lobby=outline.map(([u,v]):[number,number]=>[x+(u-x)*.80,z+(v-z)*.66]);
      art.prism(lobby,base,start-base,'#6b8b91','#a5aaa0');
      for(const face of faces.filter(face=>face.length>2.2)){
        for(let n=0;n<Math.ceil(face.length/1.45);n++){
          const t=(n+.5)/Math.ceil(face.length/1.45),[u,,v]=face.point(t,base,-.30);
          art.box(u,v,.25,.25,start-base+.06,base,cream,f.angle);
        }
      }
    }
    for(const [side,face] of faces.entries()){
      if(face.length<.14)continue;
      const bays=Math.max(1,Math.min(35,Math.round(face.length/(profile.trimStyle==='ribbon'?.47:.32))));
      if(third)knowledgeParking(face,base,base+5*level,true,face===entry);
      for(let floor=third?5:stilts;floor<floors;floor++){
        const y=base+floor*level;
        const podium=profile.lobby==='podium'&&floor<Math.min(3,floors/3);
        if(podium){
          face.panel(0,1,y+.02,y+level-.025,'#738185','metal');
          face.ledge(.015,.985,y+level*.70,y+level*.85,.069,profile.trim);
        }
        const strong=floor%profile.bands===0;
        for(let j=0;j<bays;j++){
          const lit=(floor*7+j*9+part*3+side*5)%39<3;
          const lo=(j+.038)/bays,hi=(j+.961)/bays;
          const tone=colors[(Math.floor(j/3)+Math.floor(floor/4)+side+part)%colors.length];
          face.panel(lo,hi,y+level*(podium?.17:.12),y+level*(strong?.78:.91),lit?'#8f9391':tone,lit?'lamp':'glass',.027);
          if(profile.trimStyle==='grid'&&j%4===0&&!podium)
            face.panel(j/bays,(j+.085)/bays,y+.009,y+level-.014,profile.trim,'solid',.04);
        }
        if(strong)face.ledge(.01,.99,y+level*.80,y+level*.93,profile.trimStyle==='wrap'?.10:.048,profile.trim);
        if(floor%4===2)yield;
      }
      if(profile.trimStyle==='fins'&&face.length>1.4){
        for(let j=2;j<bays;j+=4)face.ledge(j/bays,(j+.21)/bays,third?base+5*level:start+.41,crown,.086,profile.trim);
      }
      face.ledge(0,1,crown-.08,top+.045,.05,profile.trim);
      if(!third&&(face===entry||face.length>4)){
        const lip=base+(stilts?.48:profile.lobby==='podium'?.59:.47);
        face.ledge(.18,.82,lip,lip+.07,face===entry?.38:.20,silver);
        for(const t of [.23,.50,.77]){
          const [u,,v]=face.point(t,base,.24),y=art.floor(u,v);
          art.box(u,v,.064,.09,Math.max(.11,lip-y),y,'#a7ac9f');
          art.glow(u,v,lip-.035,2.55,5.8);
        }
        const [u,,v]=face.point(.48,base,.52);
        art.uplight(u,v,3.35,11.6);
      }
      yield;
    }
    roofEdge(art,outline,top+.006,profile.trim,.046);
    if(f.w>1.3&&f.d>.7){
      for(const u of f.w>8?[-f.w*.19,f.w*.19]:[0]){
        equipment(art,f,u,0,Math.min(1.37,f.w*.27),Math.min(.71,f.d*.28),top+.035,part===0?.27:.15);
      }
    }
    yield;
  }
}

function* maitri(art:SiteArt) {
  const {p,at}=westernSurvey.maitri[0],f=frame(p),y=art.floor(...at);
  const front=edgeFacing(walls(art,p),.84,.34);
  const creamWall='#d8c7ae',sand='#b69379',glass='#7b9088';
  art.prism(p,y-.16,2.78,creamWall,'#bbad97');
  for(const face of walls(art,p)){
    const bays=Math.ceil(face.length/.40);
    if(bays<1)continue;
    face.ledge(0,1,y+.45,y+.56,.085,sand);
    for(let floor=0;floor<6;floor++){
      const level=y+.59+floor*.308;
      face.ledge(0,1,level+.218,level+.26,.045,floor%2===0?creamWall:sand);
      for(let i=0;i<bays;i++){
        const lit=(i*3+floor)%11===4;
        face.panel((i+.10)/bays,(i+.9)/bays,level+.017,level+.203,lit?'#ad9c85':glass,lit?'lamp':'glass',.025);
        if(i%3===0)face.ledge(i/bays,(i+.095)/bays,level,level+.24,.055,'#c6ab90');
      }
    }
    face.ledge(0,1,y+2.52,y+2.67,.071,'#d6bd9d');
    yield;
  }
  const entrance=Math.max(4,Math.round(front.length/.61));
  const awning=['#777f76','#9a6756','#8e947f','#ab855a'];
  for(let n=0;n<entrance;n++){
    const a=(n+.07)/entrance,b=(n+.92)/entrance;
    front.panel(a,b,y+.035,y+.39,'#666d63','glass',.044);
    front.ledge(a,b,y+.37,y+.42,.18,awning[n%4]);
    front.panel(a,b,y+.42,y+.51,awning[n%4],'lamp',.051);
    const [x,,z]=front.point((a+b)*.5,y,.30);
    if(n%2===0)art.uplight(x,z,2.65,8.5);
  }
  signage(front,'MAITRIVANAM',y+2.44,2.8,'#ded6bd','#776c59');
  equipment(art,f,0,0,.91,.59,y+2.64,.19);
  roofEdge(art,p,y+2.68,'#d4bb9b',.063);
  yield;
}

function* dsl(art:SiteArt) {
  yield* dslGrounds(art,westernSurvey.dsl[0].p);
  for(const [part,{p,at}] of westernSurvey.dsl.entries()){
    const y=art.floor(...at),f=frame(p),floors=part===0?6:9,height=part===0?3.30:4.65;
    const frontage=walls(art,p),front=edgeFacing(frontage,.07,-1),west=edgeFacing(frontage,-1,0);
    art.prism(p,y-.22,height+.22,'#9da6a4','#b0b5aa');
    for(const face of frontage){
      const shop=part===0&&(face===front||face===west);
      for(let floor=0;floor<floors;floor++){
        const h=y+floor*height/floors;
        const tint=floor%2===0?'#a5adaa':'#8a9697';
        face.panel(.01,.99,h+.025,h+height/floors-.05,tint,'metal');
        face.ledge(.01,.99,h+height/floors-.095,h+height/floors-.039,.066,'#bbc1b8');
        const bays=Math.ceil(face.length/.43);
        for(let i=0;i<bays;i++){
          const a=(i+.09)/bays,b=(i+.90)/bays;
          if(shop&&floor>0&&i%5===2)continue;
          face.panel(a,b,h+.074,h+height/floors-.12,
            part===1?(i%3===0?'#6a8387':'#54747d'):floor===0?'#57757a':'#74898d','glass',.033);
        }
      }
      if(shop){
        for(const [i,t] of [.18,.36,.54,.78].entries()){
          face.panel(t-.052,t+.052,y+.035,y+1.72,i%2===0?'#bb784e':'#aa6b4d','metal',.062);
        }
        if(face===west)face.ledge(.31,.811,y+.61,y+.72,.36,cream);
        else face.ledge(.06,.94,y+.61,y+.72,.36,cream);
        for(const t of [.22,.49,.75]){
          const [x,,z]=face.point(t,y,.56);
          art.uplight(x,z,3.54,11.2);
          const [u,,v]=face.point(t,y,.25);
          art.glow(u,v,y+.56,3.0,6.85);
        }
        const signs=[['CINEPOLIS','#bbc0a5'],['LIFESTYLE','#caad82'],['MAX','#b6c5c3']] as const;
        for(const [i,[name,ink]] of signs.entries()){
          const h=y+1.00+i*.43;
          const half=Math.min(.45,.86/face.length);
          face.ledge(.5-half,.5+half,h-.19,h+.19,.103,name==='MAX'?'#fbf7e9':name==='CINEPOLIS'?'#1b284a':'#654939');
          facadeMark(face,name,.5,h,half*face.length*1.8,.31,.117,ink);
        }
        signage(face,'DSL VIRTUE MALL',y+height-.31,2.65,'#e0c59b','#77817c');
      }
      yield;
    }
    equipment(art,f,0,0,1.4,.65,y+height+.028,.26);
    roofEdge(art,p,y+height+.045,'#bec2b9',.073);
  }
}

function* haj(art:SiteArt) {
  for(const [i,{p,at}] of westernSurvey.haj.entries()){
    const y=art.floor(...at),h=[3.28,3.70,2.33][i],f=frame(p),facade=walls(art,p);
    const mint='#a8c0ad',mintLight='#c1cbb5';
    art.prism(p,y-.16,h+.16,mint,'#adbaa5');
    const front=edgeFacing(facade,-.67,-.70);
    for(const face of facade){
      const n=Math.max(1,Math.round(face.length/.38)),stories=Math.round(h/.36);
      for(let floor=0;floor<stories;floor++){
        const level=y+.078+floor*(h-.16)/stories;
        face.ledge(0,1,level+.242,level+.272,face===front?.092:.039,mintLight);
        for(let j=0;j<n;j++){
          if(floor%3===2)doorOn(art,face,(j+.5)/n,level+.034,.19,.205,mintLight,'#658279','round');
          else face.panel((j+.19)/n,(j+.81)/n,level+.040,level+.217,j%4===1?'#81948a':'#6a8276',
            (j+floor*2)%11===3?'lamp':'glass',.024);
        }
      }
      if(i===0)face.ledge(0,1,y+h-.09,y+h+.055,.05,mintLight);
      yield;
    }
    if(i===1){
      const [x,z]=f.at(f.w*.24,-f.d*.19);
      art.cylinder(x,z,.134,.52,y+h-.02,mintLight,10,.112);
      art.cylinder(x,z,.163,.054,y+h+.455,'#d3d5bf',12);
      art.dome(x,z,.126,.164,y+h+.509,'#bcc9b6');
      art.cylinder(x,z,.021,.135,y+h+.665,'#a6aa8c',8,.011);
    }
    if(i===0)signage(front,'HAJ HOUSE',y+h+.086,1.63,'#9d584c','#bac8b2');
    for(const t of [.25,.75]){
      const [x,,z]=front.point(t,y,.55);
      art.uplight(x,z,3.35,10.0);
    }
  }
}

export const westernAndStationBuilders={
  ...Object.fromEntries(westernProfiles.map(profile=>[profile.key,(art:SiteArt)=>office(art,profile)])),
  continental:(art:SiteArt)=>roadTwo(art,'continental'),
  paradigm:(art:SiteArt)=>roadTwo(art,'paradigm'),
  cyientIT:(art:SiteArt)=>roadTwo(art,'cyientIT'),
  maitri,dsl,haj,
} as Record<Exclude<WesternAndStationKey,'alfa'>,(art:SiteArt)=>Generator>;
