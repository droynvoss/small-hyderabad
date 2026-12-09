import { edgeFacing, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import type { SiteSurvey } from './heritage-site-models';
import { buildHyattGrounds } from './road-two-grounds';
import { frame, middle, type Point3, type SiteArt } from './site-model-kit';

const stone='#c5bfb1', coping='#d6d0c1', joint='#abaaa0';
const glass=['#4b7480','#698f98','#719aa4','#547e8a','#638b93'];

type Front = ReturnType<typeof edgeFacing>;

function projectingGlazing(art:SiteArt,front:Front,a:number,b:number,low:number,high:number,depth:number,upper=false){
  const count=Math.ceil(front.length*(b-a)/.157),rows=upper?4:8;
  front.ledge(a,b,low-.037,high+.032,depth-.013,'#596568');
  for(let row=0;row<rows;row++){
    const h=low+(high-low)*row/rows,step=(high-low)/rows;
    for(let col=0;col<count;col++){
      const u=a+(b-a)*col/count,v=a+(b-a)*(col+1)/count;
      const joint=(v-u)*.042;
      front.panel(u+joint,v-joint,h+.007,h+step-.008,glass[(Math.floor(row/2)+col*3)%glass.length],'glass',depth);
      if(row%2===0&&(col*3+row*7)%19<4)
        front.panel(u+joint,v-joint,h+.014,h+step-.015,'#c6a67c','window-light',depth+.003);
    }
    if(row===2||row===5)
      front.ledge(a,b,h-.015,h+.003,depth+.034,'#9aa8a6');
  }
  if(upper)return;
  const curve=[[0,depth],[-.078,depth*.93],[-.151,depth*.74],[-.208,depth*.49],[-.266,.045]];
  for(let i=1;i<curve.length;i++){
    const [h,d]=curve[i-1],[k,e]=curve[i];
    art.surface([front.point(a,low+h,d),front.point(b,low+h,d),
      front.point(b,low+k,e),front.point(a,low+k,e)],['#647274','#6d7776','#626d6e','#515d5d'][i-1],'metal');
  }
  for(const t of [a,b]){
    const end=curve.map(([height,offset])=>front.point(t,low+height,offset));
    art.surface([front.point(t,low,.024),...end],'#687272','metal');
  }
}

function streetFacade(art:SiteArt,front:Front,y:number,roof:number){
  const top=y+2.65;
  // A continuous upper ribbon sits over three projecting window bays and a recessed lobby.
  projectingGlazing(art,front,.213,.898,top+.041,roof-.154,.10,true);
  for(const [a,b] of [[.215,.648],[.669,.767],[.790,.895]])
    projectingGlazing(art,front,a,b,y+1.04,top-.135,.394);
  front.ledge(.195,.913,top-.086,top+.027,.184,stone);
  front.ledge(.004,.997,roof-.105,roof+.115,.301,coping);
  for(const [a,b] of [[.114,.210],[.897,.969]]){
    front.ledge(a,b,y+.068,roof-.08,.256,stone);
    front.panel(a+.012,b-.01,y+.27,roof-.31,'#858984','solid',.259);
    for(let rung=0;rung<58;rung++){
      const h=y+.275+rung*.046;
      if(h>roof-.30||Math.abs(h-top)<.055)continue;
      front.panel(a+.014,b-.012,h,h+.027,'#a6a59b','solid',.262);
    }
  }
  for(const [a,b] of [[.649,.669],[.768,.790]]){
    front.ledge(a,b,y+.08,top+.022,.450,'#b9b8ae');
    for(let row=1;row<16;row++){
      const h=y+.07+row*.159;
      front.panel(a+.002,b-.002,h,h+.005,joint,'solid',.452);
    }
  }
  // The glass end boxes are visible from both directions along Road No. 2.
  for(const [a,b] of [[.030,.118],[.969,.999]]){
    const depths=[.045,.315];
    for(const t of [a,b]){
      for(let row=0;row<4;row++){
        const low=y+.37+row*.411,high=low+.39;
        art.surface([front.point(t,low,depths[0]),front.point(t,low,depths[1]),
          front.point(t,high,depths[1]),front.point(t,high,depths[0])],'#63868e','glass');
        art.beam(front.point(t,low,depths[0]),front.point(t,low,depths[1]),.022,'#c1c5bb');
      }
    }
    front.ledge(a,b,y+.310,y+.39,.327,'#b4b4a9');
    front.ledge(a,b,y+2.008,y+2.055,.327,'#c6c7bf');
    for(let row=0;row<4;row++){
      const low=y+.39+row*.411;
      front.panel(a+.003,b-.003,low,low+.383,glass[row],'glass',.315);
      for(const h of [.015,.055,.091,.366])front.ledge(a,b,low+h,low+h+.012,.332,'#c2c9c2');
    }
    for(const t of [a+.003,b-.003])art.beam(front.point(t,y+.365,.330),front.point(t,y+2.043,.330),.027,'#cbd0c8');
  }
}

function arrivalCanopy(art:SiteArt,front:Front,ground:number){
  const left=.662,right=.884;
  const section=[[.036,.409],[.19,.410],[.34,.422],[.50,.467],[.62,.535],[.72,.614]];
  for(let i=1;i<section.length;i++){
    const [rear,low]=section[i-1],[fore,high]=section[i];
    const corners=[
      front.point(left,ground+low,rear),front.point(right,ground+low,rear),
      front.point(right,ground+high,fore),front.point(left,ground+high,fore),
    ] as Point3[];
    art.surface(corners,'#bfc3ba','metal');
    const underside=corners.map(([x,y,z]):Point3=>[x,y-.035,z]);
    art.surface(underside,'#a3a599','metal');
    art.beam(corners[0],corners[3],.037,'#b8bcb2');
    art.beam(corners[1],corners[2],.037,'#b8bcb2');
    for(let rib=1;rib<6;rib++){
      const t=left+(right-left)*rib/6;
      art.beam(front.point(t,ground+low-.028,rear),front.point(t,ground+high-.028,fore),.009,'#878e87');
    }
  }
  for(const t of [left+.018,right-.018]){
    const [x,,z]=front.point(t,ground,.43),y=art.floor(x,z);
    art.cylinder(x,z,.043,Math.max(.08,ground+.426-y),y,'#a6a69b',10);
  }
  for(const t of [.708,.774,.843]){
    const [x,,z]=front.point(t,ground,.37);
    art.box(x,z,.054,.052,.014,ground+.379,'#fff0ca',0,'lamp');
    art.glow(x,z,ground+.28,1.18,4.3);
  }
}

export function* buildParkHyatt(art:SiteArt,geo:SiteSurvey) {
  const ring=geo.shapes![0], y=art.floor(...middle(ring))-.052;
  const roof=y+3.28, faces=walls(art,ring), front=edgeFacing(faces,.17,.98);
  art.prism(ring,y-.10,3.39,stone,'#a7a99d');
  streetFacade(art,front,y,roof);
  yield;
  for(const face of faces){
    if(face===front)continue;
    const sides=.079,end=1-sides;
    const count=Math.floor(face.length/.253);
    for(let level=0;level<8;level++){
      const bottom=y+.29+level*.354;
      // Tall limestone end piers frame the main glass field.
      face.panel(sides,end,bottom,bottom+.290,'#515f60','metal',.026);
      face.ledge(sides,end,bottom-.029,bottom+.025,.097,coping);
      for(let i=0;i<count;i++){
        const span=(end-sides)/count,a=sides+i*span,b=a+span;
        face.panel(a+.001,b-.002,bottom+.031,bottom+.269,glass[(i+level*2)%glass.length],'glass',.041);
        if((i*5+level*8)%21<6)
          face.panel(a+.003,b-.004,bottom+.057,bottom+.240,'#d1ae79','window-light',.044);
        face.ledge(a,a+.003,bottom+.010,bottom+.284,.055,'#838b87');
      }
      if(level%2===0)yield;
    }
    face.ledge(.016,.984,roof-.093,roof+.042,.098,coping);
    for(const [a,b] of [[.03,sides-.008],[end+.008,.97]]){
      face.panel(a,b,y+.19,roof-.085,stone,'solid',.037);
      const columns=Math.max(1,Math.floor((b-a)*face.length/.39));
      for(let level=1;level<=17;level++){
        const low=y+.175+level*.169;
        face.panel(a+.002,b-.002,low,low+.007,joint,'solid',.042);
        if(level%2===0)for(let c=1;c<=columns;c++){
          const u=a+(b-a)*(c-.5)/columns;
          face.panel(u,u+.0015,low-.167,low,joint,'solid',.043);
        }
      }
    }
  }
  const entry=front.point(.512,0,0);
  const ground=art.floor(entry[0],entry[2])+.103;
  front.panel(.210,.894,ground+.036,ground+.74,'#4f5858','solid',.031);
  front.ledge(.205,.892,ground+.297,ground+.356,.148,'#a8aaa0');
  for(let c=0;c<20;c++){
    const a=.222+c*.033,high=c<12?.283:.372;
    front.panel(a,a+.029,ground+.042,ground+high,glass[c%glass.length],'glass',.054);
    if(c%4!==0)front.panel(a+.003,a+.026,ground+.058,ground+high-.015,'#c5a47f','window-light',.058);
    front.panel(a,a+.028,ground+.366,ground+.565,glass[(c+2)%glass.length],'glass',.038);
  }
  front.ledge(.217,.400,ground+.027,ground+.339,.177,'#9aaca8');
  front.panel(.228,.386,ground+.073,ground+.297,'#688892','glass',.183);
  front.ledge(.384,.414,ground+.018,ground+.370,.189,'#956e58');
  arrivalCanopy(art,front,ground);
  word(front,'PARK HYATT',.777,ground+.251,.023,'#eee1c8',false,.064,'lamp');
  for(const t of [.522,.554,.586]){
    const [x,,z]=front.point(t,0,.62),grade=art.floor(x,z);
    art.cylinder(x,z,.014,.713,grade,'#c8cdc2',8);
    art.surface([front.point(t,grade+.697,.62),front.point(t+.022,grade+.669,.64),
      front.point(t+.022,grade+.580,.64),front.point(t,grade+.607,.62)],
      t===.554?'#a9aa6c':'#5c6d6f');
  }

  // The roof has three broad panels, a central glazed strip and planted service setbacks.
  const top=yard(art,-375.66,-220.35,-.174);
  const upper=frame(ring);
  const d=Math.max(6.8,upper.w*.90);
  for(const v of [-2.34,.12,2.40]){
    top.box(0,v,5.49,2.01,.064,roof-.001,'#b7b5a6');
    for(const u of [-2.70,2.70])top.box(u,v,.080,1.92,.058,roof+.061,'#cecab9');
    for(const u of [-2.35,-1.17,0,1.17,2.35])top.box(u,v,.012,1.94,.014,roof+.057,joint);
  }
  top.box(0,0,.87,d*.88,.037,roof+.072,'#79979b','glass');
  for(let i=0;i<18;i++)
    top.box(0,(i/17-.5)*d*.87,.91,.024,.019,roof+.104,'#adb5ad');
  for(const u of [-2.71,2.71])top.box(u,0,.089,d,.084,roof+.012,'#cbc8ba');
  for(const [u,v,w] of [[-1.98,-3.32,.58],[2.02,-.82,.66],[-2.24,3.32,.45],[1.79,1.02,.82]]){
    top.box(u,v,w,.32,.132,roof+.064,'#989c92');
    for(let i=1;i<6;i++)top.box(u-w/2+i*w/6,v,.015,.27,.009,roof+.192,'#606e68','metal');
  }
  yield* buildHyattGrounds(art);
}
