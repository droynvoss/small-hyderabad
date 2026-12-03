import { pointInPolygon, project } from './geo.mjs';
import { edgeFacing, equipment, poleLight, roofEdge, walls, word } from './hitec-facade';
import { frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import type { MapPoint } from './transit-data';
import survey from './gitam-survey.json';

const academic=survey.academic as Ring[];
const residences=survey.residences as Ring[];
const gardens=survey.gardens as Ring[];
const ivory='#d8d7cb',parapet='#e5e3d7',glass=['#78939e','#6e8994','#8ba2a9','#69838d'];
const projected=(lon:number,lat:number)=>project(lon,lat) as MapPoint;
const rect=(f:ReturnType<typeof frame>,u:number,v:number,w:number,d:number):Ring=>
  [f.at(u-w/2,v-d/2),f.at(u+w/2,v-d/2),f.at(u+w/2,v+d/2),f.at(u-w/2,v+d/2)];

function *block(art:SiteArt,ring:Ring,levels:number,sign?:string,direction:MapPoint=[-1,0],color=ivory) {
  const f=frame(ring),floor=art.floor(f.x,f.z),low=Math.min(...ring.map(p=>art.floor(...p)))-.20;
  const y=floor+.12,step=.335,top=y+levels*step+.14;
  art.prism(ring,low,top-low,color,'#bebeb2');
  roofEdge(art,ring,top+.027,parapet,.075);
  const faces=walls(art,ring);
  for(const [i,face] of faces.entries()){
    if(face.length<.23)continue;
    const cols=Math.max(1,Math.round(face.length/.46));
    for(let row=0;row<levels;row++){
      const sill=y+step*row+.083;
      for(let col=0;col<cols;col++){
        const left=(col+.17)/cols,right=(col+.83)/cols;
        face.panel(left,right,sill,sill+.205,glass[(i+row+col)%4],'glass');
        face.panel(left,right,sill-.025,sill+.003,parapet);
        if((i+col*7+row*3)%11===0)face.panel(left+.018/face.length,right-.018/face.length,
          sill+.026,sill+.174,'#efcb8d','window-light',.014);
      }
    }
    face.ledge(.018,.982,top-.12,top-.062,.077,parapet);
    yield;
  }
  const facade=edgeFacing(faces,...direction);
  const half=Math.min(.28,1.05/facade.length);
  facade.panel(.5-half,.5+half,y-.025,y+.53,'#637e8b','glass',.022);
  facade.ledge(.46-half,.54+half,y+.52,y+.64,.30,parapet);
  const [x,h,z]=facade.point(.5,y+.53,.24);
  art.lamp(x,z,h);
  if(sign)word(facade,sign,.5,top-.19,Math.min(.052,facade.length/(sign.length*4.6)),sign==='GITAM'?'#aa463e':'#667376');
  if(f.w>2&&f.d>1.6&&pointInPolygon(f.x,f.z,ring)){
    equipment(art,f,0,0,Math.min(f.w*.24,.9),.46,top,.13);
  }
}

function *academicCourt(art:SiteArt) {
  for(const [i,ring] of academic.entries()){
    if(i===7)continue;
    yield* block(art,ring,i===2?7:6,i===0?'GITAM':undefined);
  }
  for(const ring of gardens){
    const f=frame(ring);
    art.grade(ring,.018,'#9eae81');
    for(const u of [-.33,-.17,0,.17,.33]){
      const p=f.at(f.w*u,-f.d*.23);
      if(pointInPolygon(...p,ring))art.tree(...p,.65,'#758a61');
    }
  }
  const court=projected(78.16578805,17.55054927);
  art.grade(oval(...court,3.00,2.76,24,-.19),.044,'#adb78c');
  art.path([court,projected(78.16601872,17.55053904),projected(78.16663563,17.55047255),
    projected(78.16703796,17.55039583)],.45,.066,'#c4bda7');
  const grove:Ring=[[78.1638515,17.5514904],[78.1647044,17.5513574],
    [78.1645167,17.550268],[78.1638139,17.5504061]].map(([lon,lat])=>projected(lon,lat));
  art.grade(grove,.023,'#99a681');
  const trees=frame(grove);
  for(let u=-3.6;u<=3.6;u+=1.25)for(let v=-4.4;v<=4.4;v+=1.27){
    const p=trees.at(u,v);
    if(pointInPolygon(...p,grove))art.tree(...p,.61+(Math.sin(u*23+v*17)+1)*.14,'#708255');
  }
  const statue=projected(78.1647846,17.5507467),y=art.floor(...statue);
  art.box(...statue,.42,.38,.13,y,'#b3ad99');
  art.cylinder(...statue,.07,.25,y+.13,'#82766a',8,.054);
  art.cylinder(...statue,.045,.085,y+.38,'#82766a',8,.04);
  for(const [x,z] of [[78.16482,17.55093],[78.16502,17.55068],[78.16473,17.55050],[78.1669,17.54982]]){
    poleLight(art,...projected(x,z),.69);
  }
}

function *hostels(art:SiteArt,indices:number[]) {
  for(const index of indices)yield* block(art,residences[index],index===0?4:5,
    index===0?'GIRLS HOSTEL':undefined,[1,0],'#d4cbbc');
}

function *sports(art:SiteArt) {
  yield* block(art,survey.sportsHall[0] as Ring,2,'SPORTS',[1,0],'#c9c8b7');
  const field=survey.ground[0] as Ring,f=frame(field);
  art.grade(field,.053,'#9fae7d');
  art.grade(rect(f,0,0,.32,2.03),.074,'#b5a480');
  for(const [i,ring] of (survey.courts as Ring[]).entries()){
    const court=frame(ring),w=court.w*.80,d=court.d*.76;
    art.grade(ring,.036,['#779879','#996b60','#929785','#88a275','#6e858c'][i]);
    const outline=rect(court,0,0,w,d);
    art.path([...outline,outline[0]],.034,.073,'#ece9d2');
    art.path([court.at(-w/2,0),court.at(w/2,0)],.034,.074,'#ece9d2');
    for(const u of [-.43,.43])poleLight(art,...court.at(court.w*u,court.d*.43),.83);
  }
}

function *busBay(art:SiteArt) {
  const ring=survey.busBay[0] as Ring,f=frame(ring);
  art.grade(ring,.030,'#aaa491');
  for(let i=0;i<9;i++){
    const u=f.w*(i-4)*.077,v=f.d*.07,p=f.at(u,v),y=art.floor(...p);
    if(!pointInPolygon(...p,ring))continue;
    art.path([f.at(u-.22,v-.66),f.at(u-.22,v+.66)],.026,.056,'#e4ddbc');
    if(i%4===3)continue;
    art.box(...p,.27,1.08,.30,y+.06,i%2?'#e5dfce':'#b89a5f',f.angle);
    art.box(...p,.279,.97,.13,y+.202,'#4e666b',f.angle,'glass');
    art.box(...p,.284,.99,.052,y+.325,'#e7e2d1',f.angle);
    for(const d of [-.33,.33])art.box(...f.at(u,v+d),.30,.14,.084,y+.015,'#57544e',f.angle);
  }
  for(const u of [-.33,0,.33])poleLight(art,...f.at(f.w*u,-f.d*.21),.73);
}

function *divineWord(art:SiteArt) {
  const ring=survey.divineWord[0] as Ring;
  const f=frame(ring),y=art.floor(f.x,f.z),low=Math.min(...ring.map(p=>art.floor(...p)))-.18;
  const mint='#abc3aa',cream='#e5e1d0',tile='#95685b';
  art.prism(ring,low,y+1.40-low,mint,'#c8bdab');
  roofEdge(art,ring,y+1.42,cream);
  const faces=walls(art,ring);
  for(const face of faces){
    if(face.length<.5)continue;
    const columns=Math.ceil(face.length/.66);
    for(let col=0;col<columns;col++){
      const a=(col+.18)/columns,b=(col+.69)/columns;
      face.panel(a,b,y+.33,y+.66,'#7d8b82','glass');
      face.panel(a,b,y+.84,y+1.15,'#879b90','glass');
      if(col%4===1)face.panel(a,b,y+.88,y+1.10,'#e7c58b','window-light',.014);
    }
    yield;
  }
  const front=edgeFacing(faces,1,0);
  for(const [i,t] of [.24,.50,.76].entries()){
    const [x,,z]=front.point(t,y,-.20),center=i===1;
    const radius=center?.49:.31,cap=y+(center?2.62:2.30);
    art.cylinder(x,z,radius,cap-y-.15,y+.11,mint,center?12:8);
    art.cylinder(x,z,radius+.04,.13,cap-.12,cream,12);
    if(center)art.dome(x,z,radius+.025,.42,cap,tile,false);
    else art.cylinder(x,z,radius+.02,.71,cap,tile,8,.027);
    const peak=cap+(center?.40:.71);
    art.beam([x,peak,z],[x,peak+.26,z],.04,cream);
    art.beam([x-.098,peak+.17,z],[x+.098,peak+.17,z],.032,cream);
    const [u,,v]=front.point(t,y,.39);
    art.uplight(u,v,3.8,6);
  }
  front.panel(.40,.60,y+.06,y+.66,'#736055');
  front.ledge(.34,.66,y+.66,y+.77,.48,cream);
  for(const offset of [.13,.27,.41]){
    const [x,,z]=front.point(.5,y,offset);
    art.box(x,z,1.15,.145,.09+(.41-offset)*.39,y-.055,'#c4bcab',Math.atan2(front.nx,front.nz));
  }
  const [x,,z]=front.point(.5,y,.56);
  art.glow(x,z,y+.57,3.5,5);
  for(const t of [.13,.84]){
    const [u,,v]=front.point(t,y,.75);
    art.tree(u,v,.74,'#718a66',true);
  }
}

type ArtworkBuild=(art:SiteArt)=>Generator<void>;
function model(id:string,ring:Ring,build:ArtworkBuild,masks:Ring[],radius:number,near=31,far=115) {
  return {id,center:middle(ring),near,far,radius,build,masks};
}

export const nh65Models=[
  model('gitam-hyderabad',academic[0],academicCourt,academic.slice(0,7),24,126,285),
  model('gitam-library',academic[7],art=>block(art,academic[7],5,'LIBRARY',[1,0]),[academic[7]],9,112,235),
  model('gitam-sports-complex',survey.sportsHall[0] as Ring,sports,survey.sportsHall as Ring[],18,90,205),
  model('gitam-north-hostel',residences[0],art=>hostels(art,[0]),[residences[0]],12,94,190),
  model('gitam-south-hostels',residences[2],art=>hostels(art,[1,2,3,4,5,6]),residences.slice(1),20,94,190),
  model('gitam-bus-bay',survey.busBay[0] as Ring,busBay,[],18,61,138),
  model('divine-word-centre',survey.divineWord[0] as Ring,divineWord,survey.divineWord as Ring[],16,46,155),
];
