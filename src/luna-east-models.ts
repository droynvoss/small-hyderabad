import { facadeMark, type Wall } from './hitec-facade';
import { buildFrontage } from './landmark-boundaries';
import type { LunaEastKey } from './luna-east-places';
import type { Ring, SiteArt } from './site-model-kit';
import { block, glazedLevel, nightEntry, raisedPlanter, roof, type Exterior } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const charcoal='#343337',amber='#ffad57',cream='#eee5cf',teal='#274c4a';

function at(w:Wall,t:number,d:number):MapPoint{
  const [x,,z]=w.point(t,0,d);
  return [x,z];
}

function sign(face:Wall,text:string,y:number,paint:string,ink:string,depth:number,height=.19){
  face.ledge(.045,.955,y-height*.5,y+height*.5,depth,paint);
  const logo=text.startsWith("VAC'S")?"VAC'S":text==='LOTUS GRAND JUBILEE'||text==='SPOIL'?text:null;
  const h=height*(logo ? .86 : .71);
  facadeMark(face,text,.5,y,Math.min(face.length*.84,text.length*height*.8),h,depth+.006,ink,true,logo);
}

// Measure both ends of each forecourt. On Road 13 the kerb is diagonal
// to the hotel, with more parking depth at the east end.
function* court(art:SiteArt,front:Wall,left:number,right:number,paint:string,small=false){
  const curb=(t:number)=>left+t*(right-left);
  const pt=(t:number,setback=0)=>at(front,t,curb(t)-setback);
  art.grade([at(front,.01,.01),at(front,.99,.01),pt(.99),pt(.01)],.061,'#c6bba9');
  art.path([at(front,.5,.03),pt(.5,-.043)],.42,.082,'#978d83');
  const angle=Math.atan2(front.nx,front.nz);
  const depth=small?.29:.34;
  const door=nightEntry(art,front,paint,depth,.41,'#4b6164');
  for(const t of [.105,.895]){
    raisedPlanter(art,...at(front,t,small?.234:.47),angle,.273,!small);
  }
  yield* buildFrontage(art,[[pt(.016,.115),pt(.285,.115)],[pt(.715,.115),pt(.984,.115)]],
    {masonry:paint,cap:cream,iron:charcoal,base:.108,rail:.096,pitch:.7,picketSpacing:.066});
  return door;
}

function upper(house:Exterior,count:number,paint:string){
  const pitch=(house.part.h-.62)/count;
  for(let k=0;k<count;k++){
    const y=house.grade+.57+pitch*k;
    for(const face of house.faces){
      glazedLevel(face,k,y,y+pitch,{pitch:.37,frame:paint,band:paint===charcoal?'curtain':'punched',
        colors:['#476273','#667f84','#4b6877','#68808a']});
      face.ledge(0,1,y+pitch-.032,y+pitch,.042,paint);
    }
  }
}

// A dining terrace with a timber pergola over one end. Negative offsets
// from the facade keep the furniture inside the roof parapet.
function terrace(art:SiteArt,house:Exterior,front:Wall,depth:number,neon:boolean){
  const {top}=house;
  const angle=Math.atan2(front.nx,front.nz);
  const box=(t:number,d:number,w:number,l:number,h:number,y:number,color:string,lit=false)=>
    art.box(...at(front,t,-d),w,l,h,top+y,color,angle,lit?'lamp':'solid');
  const frame=neon?charcoal:'#825437';
  const start=depth*.53;
  for(const t of [.09,.91])for(const d of [start,depth-.12])
    box(t,d,.034,.034,.37,.015,frame);
  for(const d of [start,depth-.12]){
    box(.5,d,.87*front.length,.053,.05,.36,frame);
    box(.5,d-.029,.81*front.length,.014,.021,.37,neon?'#ff7536':'#efbf89',true);
  }
  for(let i=0;i<10;i++)box(.07+i*.096,(start+depth-.12)/2,.054,depth-start,.036,.41,frame);
  for(const d of [depth*.26,depth*.72])for(const t of [.26,.72]){
    art.cylinder(...at(front,t,-d),.022,.113,top,frame,7);
    art.cylinder(...at(front,t,-d),.12,.023,top+.112,neon?'#a37851':'#d3aa76',10);
    for(const s of [-1,1]){
      box(t,d+s*.17,.111,.092,.08,.01,frame);
      box(t,d+s*.212,.111,.018,.117,.06,frame);
    }
  }
  for(const t of [.08,.5,.92])art.rock(...at(front,t,-.137),.09,.103,top+.046,'#62814f',11+t);
  art.glow(...at(front,.5,-start),top+.31,1.4,2.3);
}

function* spoil(art:SiteArt){
  const p:Ring=[[-496.62,-263.85],[-499.25,-265.51],[-500.11,-264.15],[-497.47,-262.49]];
  const house=block(art,{p,h:2.05},'#cdc6b7','#716359',[-1,-1]);
  const {faces,top}=house,front=faces[1];
  const door=yield* court(art,front,.581,.847,charcoal,true);
  sign(front,'ANSHU COLOURS',door+.45,charcoal,cream,.353,.154);
  upper(house,4,charcoal);
  for(const face of faces){
    face.panel(.02,.98,top-.093,top-.067,'#ff7c36','lamp',.053);
    for(let n=0;n<=5;n++){
      const t=.024+.19*n;
      face.ledge(t-.009,t+.009,top-.39,top-.1,.066,charcoal);
    }
  }
  sign(front,'SPOIL',top-.231,charcoal,amber,.102,.258);
  sign(faces[2],'SIAA',top-.231,charcoal,cream,.102,.228);
  sign(faces[3],'SPOIL',top-.231,charcoal,amber,.102,.254);
  yield;
  roof(art,house,charcoal,false);
  terrace(art,house,front,3.107,true);
}

function* vipannchi(art:SiteArt){
  const p:Ring=[[-498.28,-283.07],[-498.41,-282.08],[-496.24,-281.8],[-496.11,-282.79]];
  const house=block(art,{p,h:2.68},'#edeadf','#cabfae',[0,1]);
  const {faces,top}=house,front=faces[1];
  const door=yield* court(art,front,2.06,3.48,cream);
  sign(front,'LOTUS GRAND JUBILEE',door+.454,'#f9f7f0','#885924',.363,.159);
  upper(house,6,'#f2ede4');
  for(const t of [.043,.26,.74,.957])
    front.ledge(t-.017,t+.017,door+.54,top,.097,'#e4e2d9');
  for(const face of [front,faces[0]]){
    face.ledge(0,1,top-.765,top-.702,.126,'#9a7352');
    face.panel(.02,.98,top-.701,top-.579,'#76949a','glass',.113);
    face.panel(.02,.98,top-.578,top-.56,amber,'lamp',.116);
    sign(face,'VIPANNCHI',top-.144,teal,cream,.138,.23);
  }
  yield;
  const turn=Math.atan2(-front.nx,front.nz);
  for(const t of [.159,.841]){
    for(const d of [.83,1.48])raisedPlanter(art,...at(front,t,d),-turn,.285,true);
    for(let k=0;k<3;k++){
      const u=t+(k-1)*.075;
      art.parkVehicle('scooter',...at(front,u,1.148),turn,.19,.068,k===1?'#893e37':'#363c45');
    }
  }
  roof(art,house,cream);
}

function* aromas(art:SiteArt){
  const p:Ring=[[-497.32,-277.2],[-498.58,-278.46],[-499.72,-277.32],[-498.46,-276.06]];
  const house=block(art,{p,h:3.11},'#d4be9f','#b09173',[1,-1]);
  const {faces,grade,top}=house,front=faces[0],paint='#734831';
  const door=yield* court(art,front,.696,.539,paint,true);
  sign(front,'AROMAS',door+.444,paint,cream,.31,.179);
  upper(house,7,'#e7d5b8');
  for(const face of [front,faces[1]]){
    for(const t of [.07,.93])for(let i=-1;i<=1;i++){
      const u=t+i*.023;
      face.ledge(u-.007,u+.007,grade+.57,top,.074,paint);
    }
    face.ledge(.008,.992,top-.486,top-.446,.109,paint);
    face.panel(.01,.99,top-.445,top-.427,amber,'lamp',.118);
    sign(face,'AROMAS',top-.261,teal,cream,.103,.228);
    sign(face,'TERRACE KITCHEN',top-.088,teal,cream,.103,.121);
  }
  yield;
  roof(art,house,paint,false);
  terrace(art,house,front,1.603,false);
}

function* vacs(art:SiteArt){
  const p:Ring=[[-491.38,-305.07],[-493.19,-305.93],[-493.53,-305.23],[-491.71,-304.36]];
  const side:Ring=[[-490.8,-304.42],[-491.26,-304.62],[-492.25,-302.4],[-491.79,-302.2]];
  const berry='#78283b';
  const house=block(art,{p,h:.79},cream,'#baa38e',[0,1]);
  const annex=block(art,{p:side,h:.56},'#e7cfa8','#bfb3a4',[0,1]);
  const {faces,top,grade}=house,front=faces[2];
  const door=yield* court(art,front,2.535,2.54,berry);
  sign(front,"VAC'S PASTRIES",door+.53,'#ffffff',berry,.363,.285);
  sign(annex.faces[2],"VAC'S",annex.top-.15,'#ffffff',berry,.058,.232);
  for(const face of [front,annex.faces[1]]){
    const y=face===front?grade:annex.grade;
    for(let j=0;j<10;j++){
      if(face===front&&j>=3&&j<7)continue;
      face.panel(j*.1+.005,j*.1+.096,y+.091,y+.39,'#58403a','glass',.03);
      for(let k=0;k<3;k++){
        const low=y+.111+k*.086;
        face.panel(j*.1+.006,j*.1+.095,low,low+.012,amber,'lamp',.04);
        face.panel(j*.1+.023,j*.1+.079,low+.013,low+.052,(k+j)%2?cream:'#a86245','solid',.039);
      }
      face.ledge(j*.1,(j+1)*.1,y+.4,y+.443,.189,j%2?berry:cream);
    }
  }
  yield;
  for(const t of [.157,.842]){
    const mid=at(front,t,1.29),y=art.floor(...mid)+.065;
    art.cylinder(...mid,.023,.475,y,berry,7);
    art.cylinder(...mid,.152,.024,y+.112,'#bc9065',10);
    art.cylinder(...mid,.251,.109,y+.431,berry,10,.045);
    for(const d of [1.062,1.519])
      art.cylinder(...at(front,t,d),.069,.105,y,'#b09068',8);
  }
  roof(art,house,cream);
  roof(art,annex,berry,false);
}

export const lunaEastBuilders:Record<LunaEastKey,(art:SiteArt)=>Generator<void>>={
  'luna-east:spoil':spoil,'luna-east:vipannchi':vipannchi,'luna-east:aromas':aromas,'luna-east:vacs':vacs,
};
