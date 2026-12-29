import { facadeMark, walls } from './hitec-facade';
import { buildAmaraDeepam, buildFishBuilding } from './civic-sculpture-models';
import { frame, middle, type Point3, type Ring, type SiteArt } from './site-model-kit';
import { skylineTowers, type SkylineKey, type TowerKey } from './skyline-site-places';

type CurtainWall = {
  glass:readonly string[]; mullion:string; sill:string; fin:string; bay:number;
  sillDepth:number; podium:number; crown:number;
};

const nexity:CurtainWall={
  glass:['#456274','#587f92','#5c798b','#688997','#54798b'],mullion:'#526b77',
  sill:'#829096',fin:'#afb2a6',bay:.32,sillDepth:.045,podium:3,crown:.22,
};
const spire:CurtainWall={
  glass:['#526e7d','#60818d','#6c8891','#527b8e','#658493'],mullion:'#526875',
  sill:'#697575',fin:'#a99a7e',bay:.28,sillDepth:.035,podium:6,crown:.22,
};
const facades:Record<TowerKey,CurtainWall>={
  orbit:{glass:['#476573','#527a87','#5c828f','#648591','#436577'],mullion:'#4f6770',sill:'#62747b',
    fin:'#b5a078',bay:.31,sillDepth:.037,podium:2,crown:.22},
  nexity10:nexity,
  nexity20:{...nexity,glass:['#4e697a','#577586','#587788','#628492','#4e7384'],fin:'#a6acaa'},
  nexity30:{...nexity,glass:['#506c80','#608095','#5c8091','#72909d','#52748c'],fin:'#b5b5ac'},
  spire100:spire,
  spire110:{...spire,glass:['#57757d','#628491','#648491','#6c9195','#597c8a'],fin:'#b29d7f'},
  mind12c:{glass:['#547077','#5b8287','#688b8d','#5c7f81','#668689'],mullion:'#667d7d',sill:'#b6b7a9',
    fin:'#b9b4a4',bay:.4,sillDepth:.122,podium:1,crown:.14},
  mind12d:{glass:['#456b80','#547e92','#628b9d','#648794','#4d738d'],mullion:'#556e76',sill:'#9fa9a7',
    fin:'#b0afa3',bay:.35,sillDepth:.08,podium:2,crown:.22},
};

function* curtainWall(art:SiteArt,outline:Ring,height:number,floors:number,key:TowerKey,part:number) {
  const detail=facades[key], f=frame(outline), [x,z]=middle(outline);
  const ground=art.floor(x,z), base=ground-.09;
  const top=ground+height;
  const level=(top-base-detail.crown)/floors;
  const podium=part===0?detail.podium:1;
  const area=outline.reduce((n,[x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length];
    return n+x*v-z*u;
  },0);
  const sign=Math.sign(area);
  art.prism(outline,base,top-base,'#56636a','#a6a89e');

  for(let side=0;side<outline.length;side++){
    const [x,z]=outline[side], [u,v]=outline[(side+1)%outline.length];
    const width=Math.hypot(u-x,v-z);
    const nx=(v-z)/width*sign,nz=(x-u)/width*sign;
    const bays=Math.max(1,Math.round(width/detail.bay));
    const point=(t:number,y:number,depth=.012):Point3=>[x+(u-x)*t+nx*depth,y,z+(v-z)*t+nz*depth];
    const quad=(a:number,b:number,low:number,high:number,depth=.016)=>{
      const vertices=[point(a,low,depth),point(a,high,depth),point(b,high,depth),point(b,low,depth)];
      return sign>0?vertices:vertices.reverse();
    };
    const slat=(a:number,b:number,y:number,y1:number,depth:number,tint:string)=>{
      art.surface(quad(a,b,y,y1,depth),tint);
      art.surface([point(a,y1,depth),point(a,y1),point(b,y1),point(b,y1,depth)],tint);
      art.surface([point(a,y,depth),point(a,y),point(a,y1),point(a,y1,depth)],tint);
      art.surface([point(b,y,depth),point(b,y1,depth),point(b,y1),point(b,y)],tint);
    };
    const spire=key==='spire100'||key==='spire110';
    const nexityTower=key==='nexity10'||key==='nexity20'||key==='nexity30';
    const striped=key==='mind12c'||key==='mind12d';
    const podiumTop=base+level*podium;
    for(let floor=0;floor<floors;floor++){
      const y=base+floor*level;
      const isPodium=floor<podium;
      const undercroft=spire&&isPodium&&floor>0;
      const sill=level*(striped?key==='mind12c'?.21:.15:.11);
      art.surface(quad(0,1,y,y+level,.011),undercroft?'#4d5253':detail.mullion);
      if(striped||undercroft||floor%4===0)
        slat(0,1,y+sill*.15,y+sill,undercroft?.105:detail.sillDepth,undercroft?'#9e9b8e':detail.sill);
      for(let bay=0;bay<bays;bay++){
        const a=(bay+.045)/bays,b=(bay+.955)/bays;
        const color=detail.glass[(side*3+bay*3+Math.floor((bay+floor)/6))%detail.glass.length];
        const lit=(bay*13+floor*17+side*7+part*3)%59<4;
        if(undercroft){
          art.surface(quad(a,b,y+sill*2,y+level*.89),'#46545a');
          if(bay%3===0)slat(a,a+.085/bays,y+sill,y+level,.085,'#9f998a');
        }else{
          art.surface(quad(a,b,y+sill+.009,y+level-.028),lit?'#6e7a7c':color,lit?'lamp':'glass');
          if((bay+floor*2+side)%17===0)
            art.surface(quad(a+.007/bays,b-.007/bays,y+level*.69,y+level*.91,.019),'#849a9c','glass');
        }
      }
      if(floor%4===3)yield;
    }

    const upper=top-detail.crown;
    slat(0,1,upper,top,.034,detail.sill);
    if(width>1.3&&!striped){
      const interval=spire?4:nexityTower?3:2;
      const shallowOrbit=key==='orbit'&&part===0;
      const finStart=shallowOrbit?base+level*5:podiumTop-.04;
      const thickness=(nexityTower?.035:.055)/width;
      for(let bay=interval;bay<bays;bay+=interval){
        const a=bay/bays;
        if(shallowOrbit){
          // The Orbit bands jog diagonally inwards above the lobby.
          const bend=(bay<bays/2?1:-1)*.09;
          const low=finStart-level*2.2;
          art.surface([point(a+bend,low,.056),point(a,finStart,.056),
            point(a+thickness,finStart,.056),point(a+bend+thickness,low,.056)],detail.fin);
        }
        slat(a,a+thickness,finStart,upper,spire?.077:nexityTower?.057:.047,detail.fin);
      }
      if(nexityTower&&side%2===0){
        const a=.07,b=.93,cap=upper-level*.2;
        slat(a,b,cap-.097,cap,.085,'#aeb3ad');
        for(const edge of [a,b])slat(edge,edge+.058,podiumTop,cap,.116,'#aeb3ad');
      }
    }
    if(width>1.5){
      const y=base+level*(podium>2?1.65:1.2);
      // Restrict office portals to lobby bays. Full-width canopies and
      // pillars would intersect the ground-floor shops on these elevations.
      const lobby=key==='nexity10'?[ [.335,.55],[.27,.478],[.32,.68],[.32,.65] ][side]
        :key==='nexity20'?[ [.17,.83],null,[.32,.68],[.32,.68] ][side]
        :key==='nexity30'?[ [.465,.69],[.32,.68],[.12,.40],[.32,.68] ][side]
        :undefined;
      if(lobby===null){yield;continue;}
      const [start,end]=lobby??(side===0?[.17,.83]:[.32,.68]);
      slat(start,end,y,y+.043,side===0?.28:.12,'#bdc1b8');
      art.surface(quad(start+.017,end-.017,y-.035,y-.015,.039),'#d2ba98','lamp');
      for(const t of [start+.045,end-.052]){
        slat(t,t+.025,base,y,.18,'#a5a597');
      }
      if(part===0&&width>2.5){
        const [x,,z]=point((start+end)*.5,y,.54);
        art.uplight(x,z,3.65,9.8);
      }
    }
    yield;
  }

  // Titus Towers has one full-height directory beside the central glass slit.
  // The neighbouring 12C mark sits high on the return at the left corner.
  if(key==='mind12d'||key==='mind12c'){
    const [face]=walls(art,outline);
    if(key==='mind12d'){
      const start=base+level*2;
      face.ledge(.336,.664,start,top,.138,'#e3e7e3');
      face.panel(.51,.544,start,top,'#437388','glass',.147);
      for(const t of [.24,.664]){
        face.ledge(t,t+.096,start,top,.123,'#5e6869');
        for(let i=0;i<6;i++){
          const u=t+.016*i;
          face.panel(u,u+.004,start,top,'#9ca197','metal',.133);
        }
      }
      const t=.425;
      for(const [name,position,w,h] of [
        ['IBM',.762,1.12,.38],['Model N',.67,1.28,.268],['keyloop',.61,1.07,.201],
        ['Vitech',.488,1.05,.214],['Carrier',.36,1.01,.355],['Schneider Electric',.286,.92,.245],
        ['WIPRO',.19,1.36,.522],
      ] as const){
        const y=base+height*position;
        if(name==='Schneider Electric')face.panel(t-.06,t+.06,y-.16,y+.16,'#087442','solid',.15);
        facadeMark(face,name,t,y,w,h,.162,'#19375a');
      }
    }else{
      face.ledge(.006,.345,base+level*1.65,top,.147,'#dfd9ca');
      face.panel(.071,.28,base+level*1.65,top-.68,'#ecebe5','solid',.155);
      facadeMark(face,'Arcesium',.178,top-.343,1.27,.228,.164,'#19568a');
    }
  }

  const inner=outline.map(([u,v]):[number,number]=>[x+(u-x)*.945,z+(v-z)*.945]);
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
    art.beam([x,top+.026,z],[u,top+.026,v],.058,detail.sill);
  }
  art.prism(inner,top,.053,'#7d8581','#8d9186');
  const roof=part===0?detail.crown:.12;
  const count=f.w>6&&part===0?2:1;
  for(let index=0;index<count;index++){
    const [u,v]=f.at(f.w*.18*(index*2-count+1),-f.d*.08);
    art.box(u,v,f.w*.23,f.d*.33,roof,top+.033,'#969a91',f.angle);
    for(let i=0;i<6;i++){
      const [a,b]=f.at(f.w*(.18*(index*2-count+1)-.1+i*.04),-f.d*.08);
      art.box(a,b,.063,f.d*.295,.023,top+roof+.055,'#6e7a79',f.angle);
    }
  }
}

const towers=Object.fromEntries(skylineTowers.map(tower=>[tower.key,tower])) as Record<TowerKey,typeof skylineTowers[number]>;

function* glassTower(art:SiteArt,key:TowerKey) {
  const tower=towers[key];
  for(const [part,{outline,height,floors}] of tower.parts.entries()){
    yield* curtainWall(art,outline,height,floors,key,part);
  }
}

type Builder=(art:SiteArt)=>Generator;
export const skylineBuilders:Record<SkylineKey,Builder>={
  fish:buildFishBuilding,deepam:buildAmaraDeepam,
  orbit:art=>glassTower(art,'orbit'),
  nexity10:art=>glassTower(art,'nexity10'),
  nexity20:art=>glassTower(art,'nexity20'),
  nexity30:art=>glassTower(art,'nexity30'),
  spire100:art=>glassTower(art,'spire100'),
  spire110:art=>glassTower(art,'spire110'),
  mind12c:art=>glassTower(art,'mind12c'),
  mind12d:art=>glassTower(art,'mind12d'),
};
