import {pointInPolygon} from './geo.mjs';
import {doorOn, gable, yard} from './heritage-district-kit';
import {edgeFacing, roofEdge, walls, word, type Wall} from './hitec-facade';
import {frame, type Ring, type SiteArt} from './site-model-kit';
import type {MapPoint} from './transit-data';
import plan from './monda-market-plan.json';

type MarketHall={p:Ring;height:number;roof:string;front:MapPoint};
const halls=plan.halls as MarketHall[];
const clockOutline=plan.clock as Ring;
const canopyColors=['#d4b95a','#bca75f','#5a92ae','#d7bd6f','#b2aaa0','#6b9eae','#c5a95f'];
const sheetColors=['#a9ada2','#878c86','#657985','#ac9b82','#aeb2ac','#5d9db6','#b8af9e'];
const produceColors=['#8a994d','#a25848','#bfa659','#6f874e','#82485a','#a9a458','#b98659'];
const textiles=['#747b91','#9b625d','#b39a55','#4d777a','#c5b4a1'];

function sign(face:Wall,caption:string,t:number,y:number,width:number,fill:string) {
  const half=Math.min(width/2,face.length*.44)/face.length;
  face.ledge(t-half,t+half,y-.054,y+.054,.08,fill);
  word(face,caption,t,y,Math.min(.018,half*face.length*1.70/(caption.length*4)),'#e9ddc3',false,.088);
}

function storefront(art:SiteArt,face:Wall,base:number,seed:number,shade=true) {
  const count=Math.max(1,Math.floor(face.length/.41));
  for(let i=0;i<count;i++){
    const left=(i+.085)/count,right=(i+.94)/count,mid=(left+right)/2;
    const shutter=(i+seed)%5===3, color=textiles[(seed+i)%textiles.length];
    face.ledge(left-.016/count,right+.016/count,base-.032,base+.011,.09,'#a09680');
    face.panel(left,right,base+.012,base+.262,shutter?'#8f9086':'#514d47',shutter?'metal':'solid',.025);
    face.ledge(left,right,base+.264,base+.307,.093,color);
    if(shade){
      art.surface([face.point(left,base+.270,.08),face.point(left,base+.213,.22),
        face.point(right,base+.213,.22),face.point(right,base+.270,.08)],color);
      face.panel(left,right,base+.19,base+.216,color,'solid',.221);
    }
    if(shutter){
      for(let stripe=1;stripe<=7;stripe++){
        const h=base+.027+stripe*.026;
        face.panel(left,right,h,h+.004,'#666d67','metal',.030);
      }
      continue;
    }
    face.ledge(left+.05/count,right-.05/count,base+.047,base+.070,.059,'#a88d68');
    face.panel(left+.09/count,right-.09/count,base+.176,base+.238,'#d6b77d','lamp',.032);
    for(let stack=1;stack<=5;stack++){
      const a=left+(right-left)*stack/7;
      const h=base+.077+(stack+seed)%3*.022;
      face.panel(a,a+.09/count,h,h+.047,textiles[(stack+i)%textiles.length],'solid',.070);
    }
    if((i+seed)%3===0){
      const [x,,z]=face.point(mid,base,.15);
      art.glow(x,z,base+.24,1.15,1.50);
    }
  }
}

function clockBlock(art:SiteArt) {
  const shape=clockOutline,f=frame(shape),y=art.floor(f.x,f.z)-.045,roof=y+.652;
  const faces=walls(art,shape),front=edgeFacing(faces,0,-1);
  art.prism(shape,y,.652,'#c9c3b4','#b0afa3');
  for(const face of faces){
    face.ledge(0,1,roof-.037,roof+.016,.07,'#e0d7c3');
    if(face.length>.27&&face!==front)storefront(art,face,y+.065,1,false);
  }

  // The clock rises from Jagadish Stores, above the shared balcony and canopy.
  front.panel(.035,.964,y+.04,y+.29,'#66594a','solid',.027);
  for(const t of [.19,.40,.63,.83]){
    front.panel(t-.079,t+.079,y+.046,y+.247,'#53635f','glass',.035);
    front.panel(t-.055,t+.055,y+.112,y+.211,'#c6a67e','window-light',.042);
    front.ledge(t-.087,t-.074,y+.049,y+.255,.056,'#c3b398');
  }
  front.ledge(.011,.99,y+.273,y+.315,.24,'#cfc5b0');
  for(const [a,b] of [[.086,.33],[.398,.64],[.705,.92]]){
    front.panel(a,b,y+.383,y+.566,'#50646a','glass',.028);
    front.ledge(a-.012,b+.012,y+.368,y+.389,.041,'#d9ccb1');
    front.panel((a+b)/2-.006,(a+b)/2+.006,y+.388,y+.564,'#9e9986','metal',.039);
    for(let bar=0;bar<=6;bar++){
      const t=a+(b-a)*bar/6;
      front.panel(t-.0025,t+.0025,y+.317,y+.417,'#f0e8d1','metal',.161);
    }
    front.panel(a,b,y+.405,y+.418,'#e1d9c2','metal',.170);
  }
  sign(front,'JAGADISH STORES',.493,y+.245,1.10,'#3f6777');
  front.ledge(.10,.157,y+.29,y+.61,.089,'#365d72');
  word(front,'JAGADISH',.129,y+.45,.010,'#e0c57b',true,.095);

  const [x,,z]=front.point(.51,y,-.385);
  const towerY=roof+.81;
  const s=yard(art,x,z,Math.atan2(-front.nx,-front.nz));
  const tower=s.rectangle(0,0,.61,.595);
  art.prism(tower,roof,.81,'#dddaca','#d0cfc4');
  for(const face of walls(art,tower)){
    for(const edge of [.075,.925])face.ledge(edge-.028,edge+.028,roof+.028,towerY,.029,'#e1dfd2');
    face.ledge(.018,.982,roof+.304,roof+.331,.028,'#d0cdbf');
    face.panel(.472,.528,roof+.141,roof+.259,'#8e9086','metal',.033);
    const y=towerY-.224,half=.181/face.length;
    face.panel(.5-half,.5+half,y-.181,y+.181,'#f2ede0','solid',.033);
    const dial=(u:number,v:number)=>face.point(.5+u/face.length,y+v,.046);
    for(let i=0;i<12;i++){
      const theta=i*Math.PI/6,dx=Math.cos(theta),dy=Math.sin(theta);
      const inner=i%3===0?.107:.120;
      art.beam(dial(dx*inner,dy*inner),dial(dx*.149,dy*.149),i%3===0?.013:.008,'#455058');
    }
    art.beam(dial(0,0),dial(-.080,.044),.019,'#353c40');
    art.beam(dial(0,0),dial(.032,.113),.014,'#353c40');
  }
  s.box(0,0,.84,.82,.055,towerY-.009,'#c7c5b8');
  s.box(0,0,.92,.90,.033,towerY+.046,'#dedbd0');
  art.glow(x,z,roof+.52,1.4,2.55);
}

function roofPanels(art:SiteArt,hall:MarketHall,top:number,seed:number) {
  const f=frame(hall.p),s=yard(art,f.x,f.z,-f.angle);
  if(hall.roof==='sheet'||hall.roof==='sawtooth'){
    const count=Math.max(1,Math.round(f.w/.84));
    for(let i=0;i<count;i++){
      const u=(i+.5-count/2)*f.w/count,w=f.w/count-.018,d=f.d-.084;
      const test=s.rectangle(u,0,w,d);
      if(!test.every(p=>pointInPolygon(...p,hall.p)))continue;
      const color=sheetColors[(i+seed)%sheetColors.length];
      const crest=hall.roof==='sheet'?.105:.075;
      gable(art,s,u,0,w,d,top+.022,crest,color,'#8f8c80',.05);
      for(const v of [-.24,.24])s.box(u,v*d,w*.93,.020,.013,top+crest*.57,color,'metal');
    }
    return;
  }
  const count=Math.round(f.w/.60);
  for(let i=0;i<count;i++){
    const u=(i+.5-count/2)*f.w/count;
    const v=((i+seed)%3-1)*f.d*.21,w=.38,d=Math.min(.56,f.d*.30);
    const patch=s.rectangle(u,v,w,d);
    if(patch.every(p=>pointInPolygon(...p,hall.p))){
      art.prism(patch,top,.012,sheetColors[(i+seed)%sheetColors.length]);
      if(i%4===1)s.box(u,v,.16,.11,.06,top+.015,'#aca692');
    }
  }
  if(hall.roof==='terrace')roofEdge(art,hall.p,top+.058,'#8a8b80',.046);
}

function hall(art:SiteArt,survey:MarketHall,index:number) {
  const f=frame(survey.p),y=art.floor(f.x,f.z)-.055,top=y+survey.height;
  const faces=walls(art,survey.p),front=edgeFacing(faces,...survey.front);
  art.prism(survey.p,y,survey.height,'#b7aa92',survey.roof==='terrace'?'#92968c':'#a8a696');
  for(const face of faces){
    face.ledge(0,1,top-.042,top+.027,.043,'#c4baa6');
    if(face.length>.36&&face.nx*front.nx+face.nz*front.nz>.28){
      storefront(art,face,y+.08,index);
      const count=Math.floor(face.length/.48);
      if(survey.height>.60)for(let i=0;i<count;i++){
        const t=(i+.50)/count;
        face.panel(t-.25/count,t+.25/count,y+.411,y+.511,'#74796e','glass',.045);
      }
    }
  }
  if(index===1)sign(front,'MONDA MARKET',.49,y+.412,1.15,'#647e79');
  roofPanels(art,survey,top,index);
}

function produceStall(art:SiteArt,s:ReturnType<typeof yard>,v:number,seed:number) {
  const y=s.grade(0,v)+.09;
  const roster=produceColors.length, canvas=canopyColors[seed%canopyColors.length];
  const groundTable=seed%6===4, width=seed%5===3?.57:.67, depth=.40;
  const deck=y+(groundTable?.063:.15);
  s.box(0,v,width,depth,.035,deck,'#9e8161');
  if(!groundTable)for(const u of [-width*.43,width*.43]){
    s.box(u,v-depth*.40,.027,.027,.15,y,'#7b7565');
    s.box(u,v+depth*.40,.027,.027,.15,y,'#7b7565');
  }
  for(let row=0;row<2;row++)for(let i=0;i<4;i++){
    const u=(i-1.5)*width*.226,offset=v+(row-.5)*.17;
    s.box(u,offset,width*.194,.141,.035,deck+.04,seed%4===1?'#5c7355':'#a28c68');
    for(const m of [-1,1]){
      const [x,z]=s.at(u+m*.022,offset);
      art.rock(x,z,.035,.027,deck+.081,produceColors[(seed+i+row*2)%roster],seed);
    }
  }
  if(seed%5!==4){
    const h=deck+.24+(seed%4)*.025,near=v-.23,far=v+.23;
    const u=width*.55;
    const left=s.point(-u,near,h),right=s.point(u,near,h+.016);
    const ridgeA=s.point(-u,v,h+.065),ridgeB=s.point(u,v,h+.069);
    const rearA=s.point(-u,far,h+.032),rearB=s.point(u,far,h+.047);
    art.surface([left,right,ridgeB,ridgeA],canvas);
    art.surface([ridgeA,ridgeB,rearB,rearA],canvas);
    art.beam(left,right,.019,'#7f7c6b');
    art.beam(rearA,rearB,.018,'#7f7c6b');
    for(const a of [-u,u])for(const b of [near,far]){
      const [x,z]=s.at(a,b);
      art.cylinder(x,z,.013,h-art.floor(x,z),art.floor(x,z),'#756c5b',5);
    }
    if(seed%4===1){
      const [x,z]=s.at(.13,v);
      s.box(.13,v,.097,.052,.018,h-.024,'#f1cf8a','lamp');
      art.glow(x,z,h-.044,1.05,1.8);
    }
  }
}

function* lane(art:SiteArt,points:Ring,offset:number,twoSides:boolean,seed:number) {
  art.path(points,offset*1.30,.116,'#a69f8b');
  const sides=twoSides?[-offset-.17,offset+.17]:[-offset-.15];
  let item=0;
  for(let edge=0;edge<points.length-1;edge++){
    const [x,z]=points[edge],[u,v]=points[edge+1];
    const length=Math.hypot(u-x,v-z);
    const count=Math.max(1,Math.floor((length-.14)/.69));
    for(let i=0;i<count;i++){
      const t=(i+.50)/count,s=yard(art,x+(u-x)*t,z+(v-z)*t,Math.atan2(v-z,u-x));
      for(const side of sides){
        item++;
        if(item%11===0||[clockOutline,...halls.map(part=>part.p)].some(outline=>
          [s.at(-.29,side-.18),s.at(.29,side-.18),s.at(.29,side+.18),s.at(-.29,side+.18)]
            .some(point=>pointInPolygon(...point,outline))))continue;
        produceStall(art,s,side,item+seed);
      }
    }
    yield;
  }
}

export function* buildMondaMarket(art:SiteArt) {
  clockBlock(art);
  yield;
  for(const [i,part] of halls.entries()){
    hall(art,part,i);
    yield;
  }
  for(const [i,entry] of plan.lanes.entries()){
    yield* lane(art,entry.p as Ring,entry.offset,entry.twoSides,i*13);
  }
  for(const [i,point] of (plan.trees as Ring).entries()){
    const [x,z]=point;
    if(!halls.some(part=>pointInPolygon(x,z,part.p)))art.tree(x,z,.80+i*.16,i%2===0?'#566c44':'#647951');
  }
}
