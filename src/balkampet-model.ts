import { doorOn,flutedColumn,gable,wideSteps,yard,type Yard } from './heritage-district-kit';
import { edgeFacing,walls,word,type Wall } from './hitec-facade';
import type { SiteArt } from './site-model-kit';

const pi=Math.PI;
const shell='#e3c8a2',basePaint='#a66650',stone='#c7b7a3',gold='#dfa660';
const pink='#b7556f',teal='#549991',steel='#78817a',red='#ac5a48';

function faceWindow(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number){
  doorOn(art,face,t,y,w,h,'#ede5ce','#59574b','round',true);
}

const templeTone = {
  ochre:'#d9a769', cream:'#e1bf88', teals:['#699d93','#83a69b','#6a9e88'],
  moss:'#748c6b', rose:'#bf9689', blue:'#658894', coral:'#af735e',
};

function mouldedTempleFigure(art:SiteArt,q:Yard,u:number,v:number,y:number,scale:number,index:number){
  const tones=[templeTone.ochre,templeTone.rose,templeTone.blue,templeTone.teals[0]];
  const tone=tones[index%tones.length];
  const [x,z]=q.at(u,v);
  art.ellipsoid(x,z,y+scale*.31,scale*.22,scale*.29,scale*.103,tone,q.angle);
  art.ellipsoid(x,z,y+scale*.69,scale*.144,scale*.151,scale*.111,templeTone.cream,q.angle);
  art.profile(x,z,y+scale*.79,[[scale*.084,0],[scale*.095,scale*.043],[scale*.026,scale*.119]],templeTone.ochre,7);
  for(const side of [-1,1]){
    art.beam(q.point(u+side*scale*.079,v,y+scale*.44),q.point(u+side*scale*.29,v+.014,y+scale*.20),scale*.068,tone);
  }
}

function paintedTower(art:SiteArt,q:Yard,y:number){
  const t=templeTone;
  const w=1.14,d=.76;
  const body=q.rectangle(0,0,w,d);
  q.box(0,0,w+.08,d+.07,.06,y,'#b6a78d');
  art.prism(body,y+.06,.76,'#cfb98e',t.cream);
  for(let j=0;j<4;j++){
    const face=walls(art,body)[j];
    const wide=face.length>.9;
    if(wide){
      doorOn(art,face,.5,y+.075,.37,.52,t.ochre,'#5c594b','round');
      faceWindow(art,face,.20,y+.24,.14,.30);
      faceWindow(art,face,.80,y+.24,.14,.30);
    }else{
      faceWindow(art,face,.5,y+.27,.29,.34);
    }
    face.ledge(0,1,y+.61,y+.68,.041,t.teals[0]);
    face.ledge(0,1,y+.73,y+.78,.060,t.coral);
  }
  const tiers=[1,.87,.73,.59,.43];
  for(const [i,unit] of tiers.entries()){
    const base=y+.806+i*.206,tierW=w*unit,tierD=d*unit;
    q.box(0,0,tierW*1.055,tierD*1.075,.028,base,t.ochre);
    q.box(0,0,tierW*.985,tierD*.97,.143,base+.031,t.teals[i%3]);
    q.box(0,0,tierW*1.043,tierD*1.055,.031,base+.168,t.coral);
    for(let j=0;j<4;j++){
      const side=yard(art,...q.at(0,0),q.turn+j*pi/2),width=j%2===0?tierW:tierD;
      const v=(j%2===0?tierD:tierW)*.503;
      const n=width>.83?5:width>.47?3:1;
      for(let k=0;k<n;k++){
        const u=(k+.5)*width*.85/n-width*.425;
        const size=i>2?.086:.116;
        const [x,z]=side.at(u,v);
        art.arch(x,z,base+.040,size*1.13,size*1.16,side.angle,t.cream,false);
        mouldedTempleFigure(art,side,u,v+.020,base+.043,size,k+i+j);
      }
    }
  }
  const crest=y+1.814;
  art.ellipsoid(...q.at(0,0),crest+.087,.27,.146,.14,t.teals[1],q.angle);
  for(const u of [-.17,0,.17]){
    art.profile(...q.at(u,0),crest+.13,[[.024,0],[.041,.036],[.027,.087],[.009,.12]],'#d5ae60',10);
  }
  const [x,z]=q.at(0,0);
  art.cylinder(x,z,.013,.42,crest+.245,'#8e7658',7);
  art.surface([q.point(0,0,crest+.655),q.point(.27,.024,crest+.606),q.point(.18,.012,crest+.478),q.point(0,0,crest+.532)],'#cc8854');
}


function fence(art:SiteArt,q:Yard,u0:number,u1:number,v:number,y:number,reliefs=false){
  const length=u1-u0,mid=(u0+u1)/2;
  q.box(mid,v,length,.115,.092,y,'#a98265');
  q.box(mid,v,length,.106,.032,y+.092,shell);
  const count=Math.ceil(length/.103);
  for(let i=0;i<=count;i++){
    const u=u0+i/count*length,color=i%2===0?red:gold;
    q.box(u,v,.021,.029,.320,y+.112,color);
    art.profile(...q.at(u,v),y+.426,[[.017,0],[.001,.042]],color,6);
  }
  for(const h of [.164,.391])q.box(mid,v,length,.026,.023,y+h,red);
  for(const u of [u0,u1]){
    q.box(u,v,.076,.098,.389,y+.111,shell);
    q.box(u,v,.097,.117,.039,y+.489,gold);
  }
  if(!reliefs)return;
  const countReliefs=Math.floor(length/.41);
  for(let i=0;i<countReliefs;i++){
    const u=u0+(i+.5)*length/countReliefs,y0=y+.123;
    art.arch(...q.at(u,v+.055),y0,.267,.269,q.angle,gold,false);
    art.arch(...q.at(u,v+.063),y0+.017,.224,.228,q.angle,i%2?teal:pink,false);
    mouldedTempleFigure(art,q,u,v+.075,y0+.038,.153,i);
    q.box(u,v+.065,.251,.055,.024,y0+.017,teal);
  }
}

function queueRail(art:SiteArt,q:Yard,start:[number,number],end:[number,number],y:number){
  const [a,b]=start,[c,d]=end,n=Math.ceil(Math.hypot(c-a,d-b)/.33);
  for(let i=0;i<=n;i++){
    const t=i/n;
    q.box(a+(c-a)*t,b+(d-b)*t,.020,.020,.254,y,steel);
  }
  for(const h of [.10,.23]){
    art.beam(q.point(a,b,y+h),q.point(c,d,y+h),.016,'#9caaa2');
  }
}

function shrineHall(art:SiteArt,q:Yard,y:number){
  const hall=q.rectangle(.12,-1.74,1.92,1.27);
  art.prism(hall,y,.543,shell,'#aaa79a');
  for(const face of walls(art,hall)){
    face.ledge(0,1,y+.035,y+.156,.030,basePaint);
    face.ledge(0,1,y+.45,y+.481,.042,gold);
    face.ledge(0,1,y+.489,y+.539,.048,teal);
    for(const t of [.21,.5,.79]){
      faceWindow(art,face,t,y+.18,.121,.204);
    }
  }
  const tower=yard(art,...q.at(.15,-.86),q.turn);
  paintedTower(art,tower,y);
  for(const u of [-.64,.77]){
    const pt=q.at(u,-.43);
    art.uplight(...pt,2.45,6.8);
  }
}

function hallAnnex(art:SiteArt,q:Yard,u:number,v:number,w:number,d:number,h:number,y:number){
  const outline=q.rectangle(u,v,w,d);
  art.prism(outline,y,h,shell,'#b5aea0');
  for(const face of walls(art,outline)){
    face.ledge(0,1,y+.019,y+.145,.031,basePaint);
    face.ledge(0,1,y+h-.072,y+h-.026,.047,'#e6d3b2');
    const n=Math.max(1,Math.round(face.length/.43));
    for(let i=0;i<n;i++){
      const t=(i+.5)/n;
      const [x,,z]=face.point(t,y,.018);
      const w=Math.min(.158,face.length*.52);
      face.panel(t-w/face.length/2,t+w/face.length/2,y+.207,y+.422,'#6b7771','glass',.023);
      const a=Math.atan2(face.nx,face.nz);
      art.box(x,z,.013,.016,.22,y+.207,'#b6aca0',a);
    }
  }
  if(h>.9){
    q.box(u+.56,v,.40,d*.50,.198,y+h,'#cebea3');
    gable(art,q,u+.56,v,.46,d*.56,y+h+.20,.071,'#a68c78','#99826f');
  }
}

function frontDoor(art:SiteArt,q:Yard,y:number){
  const v=.29,w=1.14;
  wideSteps(art,q,0,.69,.83,.078,.41,y-.017,'#c0aea0',4);
  for(const u of [-.47,.47]){
    q.box(u,v,.203,.274,.096,y+.035,basePaint);
    flutedColumn(art,...q.at(u,v),y+.119,.51,.074,pink,gold);
    q.box(u,v,.199,.267,.057,y+.617,teal);
    mouldedTempleFigure(art,q,u,v+.150,y+.232,.185,u<0?0:3);
  }
  q.box(0,v,w,.257,.067,y+.667,gold);
  q.box(0,v,w+.025,.264,.051,y+.723,'#ba675c');
  const face=edgeFacing(walls(art,q.rectangle(0,v,w,.264)),-Math.sin(q.turn),Math.cos(q.turn));
  word(face,'YELLAMMA TEMPLE',.5,y+.733,.015,'#fce3b5',false,.008,'lamp');
  for(const side of [-1,1]){
    const d=v+side*.142,edge=y+.774;
    art.surface([q.point(-.55,d,edge),q.point(.55,d,edge),q.point(0,d,edge+.292)],gold);
    art.surface([q.point(-.465,d+side*.008,edge+.018),q.point(.465,d+side*.008,edge+.018),
      q.point(0,d+side*.008,edge+.245)],'#4f8b9c');
    for(const u of [-.25,0,.25]){
      mouldedTempleFigure(art,q,u,d+side*.024,edge+.035,u===0?.164:.083,u===0?0:2);
    }
    for(const u of [-.55,.55]){
      art.beam(q.point(u,d,edge),q.point(0,d,edge+.301),.035,'#e5b373');
    }
  }
  for(const u of [-.37,.37]){
    q.box(u,v+.158,.031,.039,.035,y+.622,'#f2c98a','lamp');
  }
  art.glow(...q.at(0,v+.31),y+.57,3,6.2);
}

function shelter(art:SiteArt,q:Yard,u0:number,u1:number,v:number,d:number,y:number){
  const width=u1-u0,center=(u0+u1)/2;
  const paint='#909d95',roof='#aeb7ad';
  for(const u of [u0+.052,u1-.052]){
    for(const side of [-1,1]){
      const p=v+side*d*.44;
      q.box(u,p,.052,.052,y+.91-q.grade(u,p),q.grade(u,p),paint);
      q.box(u,p,.088,.088,.052,q.grade(u,p),'#a79b87');
    }
  }
  q.box(center,v,width,d,.025,y+.906,paint);
  gable(art,q,center,v,width+.034,d+.071,y+.93,.136,roof,'#a1aaa1');
  const bays=Math.ceil(width/.11);
  for(let i=1;i<bays;i++){
    const u=u0+i/bays*width;
    for(const side of [-1,1]){
      art.beam(q.point(u,v,y+1.069),q.point(u,v+side*(d+.071)/2,y+.935),.009,'#bec4b9');
    }
  }
  q.box(center,v,.27,.029,.020,y+.875,'#e4e7c7','lamp');
  art.glow(...q.at(center,v),y+.80,2,5.1);
}

export function* balkampetTemple(art:SiteArt){
  const q=yard(art,-168.43,-473.20,-1.27),y=q.grade(0,0)+.045;
  art.grade(q.rectangle(-.69,-1.41,3.86,3.83),.027,stone);
  art.path([q.at(0,.78),q.at(0,.3),q.at(.10,-.68)],.76,.035,'#d0bfa7');
  shrineHall(art,q,y);
  frontDoor(art,q,y);
  yield;

  hallAnnex(art,q,-.44,-3.53,2.93,1.23,1.20,y);
  hallAnnex(art,q,-2.22,-1.02,.68,2.62,.62,y);
  hallAnnex(art,q,-1.69,-.49,.48,1.51,.56,y);
  for(const [u0,u1] of [[-2.57,-.65],[.65,1.24]]){
    fence(art,q,u0,u1,.43,y,true);
  }
  const north=yard(art,...q.at(1.22,.43),q.turn-pi/2);
  fence(art,north,.02,1.85,0,y);
  const west=yard(art,...q.at(-.47,-4.18),q.turn+pi);
  fence(art,west,-1.50,1.51,0,y);
  const south=yard(art,...q.at(-2.57,.43),q.turn-pi/2);
  fence(art,south,2.84,3.20,0,y);
  for(const [u0,u1] of [[-2.29,-.52],[.55,1.90]]){
    shelter(art,q,u0,u1,1.123,.77,y);
  }
  yield;

  for(const [u0,u1,v] of [[-1.33,-.43,-.08],[-1.38,-.66,-.35],[.43,1.10,-.08],[.62,1.10,-.36]]){
    queueRail(art,q,[u0,v],[u1,v],y);
  }
  queueRail(art,q,[-1.33,-.08],[-1.33,-.35],y);
  queueRail(art,q,[1.10,-.08],[1.10,-.36],y);
  for(const [u0,u1] of [[-2.55,-.6],[.61,1.26]]){
    q.box((u0+u1)/2,.63,u1-u0,.034,.017,y-.008,'#756d60');
    const count=Math.ceil((u1-u0)/.08);
    for(let i=0;i<count;i++){
      q.box(u0+(i+.5)/count*(u1-u0),.63,.021,.038,.014,y+.005,'#9a9387');
    }
  }
  for(const u of [-1.87,-1.53]){
    q.box(u,-.21,.29,.17,.123,y,'#a97855');
    for(let i=0;i<3;i++){
      art.cylinder(...q.at(u+(i-1)*.078,-.21),.025,.036,y+.124,i%2?'#c18d58':'#dcac55',8,.034);
    }
  }
  for(const [u,v] of [[-.56,.52],[.56,.52],[-2.39,-1.63],[1.10,-1.15]]){
    art.uplight(...q.at(u,v),2.38,5);
  }
}
