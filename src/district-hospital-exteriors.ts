import { hospitalBadge } from './hospital-signs';
import { rainbowBanjara } from './rainbow-banjara-model';
import { buildLvpeiGrounds } from './lvpei-campus-model';
import { edgeFacing, facadeMark, equipment, roofEdge, walls, word, type Wall } from './hitec-facade';
import { exterior, frame, type Ring, type SiteArt } from './site-model-kit';
import { pointInPolygon } from './geo.mjs';
import type { DistrictProfile } from './district-places';
import type { MapPoint } from './transit-data';

type ExteriorPart = {p:Ring;at:MapPoint;h?:number};
type Hospital = DistrictProfile & {data:{parts:ExteriorPart[];boundary?:Ring}};

type WindowWall = {
  wall:string;
  roof:string;
  piers:string;
  panes:readonly string[];
  crown:string;
  groups:readonly [from:number,to:number][];
  base:number;
  cap:number;
  levels?:number;
  signAt:number;
  signColor:string;
  front?:MapPoint;
  eaves?:number;
  band?:string;
  bay?:number;
  endWindows?:boolean;
};

const blue=['#436575','#527789','#587d8a','#426073','#4c7080'];
const teal=['#3c626b','#4a767c','#537e84','#2e5663','#507478'];
const dark=['#45565b','#506367','#566d71','#394d55'];
const purple='#544572';
const signBlue='#345b83';
const centre:[[number,number]]=[[.20,.80]];

const quietBlue:WindowWall={
  wall:'#c6c6bd',roof:'#a4a6a0',piers:'#a8b3ad',panes:blue,crown:'#dddfd4',
  groups:[[.07,.94]],base:.15,cap:.09,signAt:.86,signColor:signBlue,
};

// Main elevations use the proportions of the masonry piers and glazed fields in the exterior references.
const exteriors:Partial<Record<string,WindowWall>>={
  'aig-somajiguda':{
    ...quietBlue,wall:'#c6b8a1',roof:'#aeaa98',piers:'#d9cfb7',panes:['#688181','#718986','#526c73'],
    crown:'#d4c5ad',groups:[[.068,.93]],base:.25,cap:.16,levels:3,signAt:.44,signColor:'#406879',
    front:[.25,.96],eaves:.13,bay:.47,endWindows:true,
  },
  'medicover-begumpet':{
    ...quietBlue,wall:'#c9c8ba',roof:'#aaa79a',piers:'#d6d5c8',panes:['#60787d','#729194','#536a73'],
    groups:[[.07,.33],[.39,.65],[.71,.95]],base:.18,cap:.12,levels:5,signAt:.92,signColor:signBlue,
    front:[.81,.57],eaves:.21,bay:.38,endWindows:true,
  },
  'kims-secunderabad':{
    wall:'#d4d2c7',roof:'#c2c2b4',piers:'#b8bbb2',panes:['#4c6e7a','#63858a','#668890','#4d6d7c'],crown:'#e2ddd0',
    groups:[[.07,.26],[.32,.70],[.75,.94]],base:.18,cap:.11,levels:9,signAt:.925,signColor:'#3b7184',
    front:[-.68,.74],eaves:.16,bay:.42,endWindows:true,
  },
  'kims-gachibowli':{
    ...quietBlue,wall:'#dedbd0',piers:'#91a8a6',panes:['#4e7484','#638991','#46788d','#75999f'],crown:'#c7ccc0',
    groups:[[.075,.95]],base:.14,cap:.09,levels:7,signAt:.91,signColor:'#38657e',front:[-.62,.78],eaves:.12,bay:.31,endWindows:true,
  },
  'rainbow-karkhana':{
    ...quietBlue,wall:'#ced0c5',piers:'#91a8a6',panes:['#438396','#7ba5ac','#518c9c','#9c695b','#7095a0','#3c7c93'],
    crown:'#d9dbcd',groups:[[.54,.97]],base:.23,cap:.15,levels:5,signAt:.845,signColor:purple,
    front:[-.97,.24],eaves:.29,bay:.23,
  },
  'rainbow-financial-district':{
    ...quietBlue,wall:'#646961',roof:'#8b8e7f',piers:'#818b87',panes:['#365c6c','#527784','#436c7b','#66878b'],
    crown:'#a1a49a',groups:[[.055,.75],[.83,.96]],base:.24,cap:.09,levels:15,signAt:.31,signColor:purple,
    front:[.8,.60],eaves:.11,bay:.24,endWindows:true,
  },
  'aig-gachibowli':{
    wall:'#7f8278',roof:'#a0a194',piers:'#bab7a3',panes:['#42565c','#536a6e','#647c81','#50737d'],crown:'#d0cabb',
    groups:[[.033,.966]],base:.21,cap:.23,levels:9,signAt:.93,signColor:'#356887',front:[.71,.71],eaves:.18,bay:.41,endWindows:true,
  },
  'aig-banjara-hills':{
    ...quietBlue,wall:'#c5bfb0',roof:'#b4b2a6',piers:'#e2d9c3',panes:['#49616a','#5a7075','#667e80'],
    groups:[[.07,.47],[.53,.93]],base:.17,cap:.10,levels:8,signAt:.85,signColor:'#376678',front:[.94,.34],eaves:.15,bay:.32,
  },
  'kims-sunshine-begumpet':{
    wall:'#e6e5da',roof:'#b5b6ab',piers:'#74928f',panes:teal,crown:'#e6e6da',
    groups:[[.036,.955]],base:.115,cap:.075,levels:11,signAt:.962,signColor:'#347081',
    front:[.76,-.65],eaves:.07,bay:.209,endWindows:true,
  },
  'kims-kondapur':{
    ...quietBlue,wall:'#b8b6a8',roof:'#a7a79d',piers:'#9fa3a0',panes:['#535f6a','#657078','#6c7b7f','#506775'],
    groups:[[.035,.97]],base:.125,cap:.105,levels:9,signAt:.955,front:[.92,-.40],eaves:.09,bay:.28,
  },
  'medicover-hitec-city':{
    wall:'#dfdfd4',roof:'#bebcb0',piers:'#cdcfc3',panes:dark,crown:'#eeeadc',
    groups:[[.03,.16],[.20,.35],[.40,.61],[.66,.82],[.85,.96]],base:.24,cap:.12,levels:6,signAt:.89,
    signColor:'#355f7b',front:[.43,.90],eaves:.09,bay:.33,endWindows:true,
  },
  'medicover-cancer-institute':{
    ...quietBlue,wall:'#d6dbd5',piers:'#d7d7cb',groups:[[.14,.69],[.80,.90]],base:.23,cap:.13,levels:6,
    signAt:.92,front:[.50,.87],eaves:.14,
  },
  'medicover-women-child':{
    wall:'#6d5247',roof:'#a29889',piers:'#785b4d',panes:dark,crown:'#e4dfcb',
    groups:[[.041,.96]],base:.17,cap:.38,levels:4,signAt:.95,signColor:'#2d507d',front:[.86,.51],eaves:.17,bay:.46,endWindows:true,
  },
  'medicover-chandanagar':{
    wall:'#e2e0d4',roof:'#c9c6ba',piers:'#becbc6',panes:['#3d7c94','#538da1','#629aab'],crown:'#e8e8db',
    groups:[[.42,.62]],base:.28,cap:.08,levels:4,signAt:.29,signColor:'#325e8b',front:[.31,.95],bay:.25,
  },
  'medicover-secunderabad':{
    wall:'#dedcd0',roof:'#bdbdb1',piers:'#c5c9bf',panes:blue,crown:'#d8d9cb',groups:[[.08,.43],[.52,.90]],
    base:.24,cap:.17,levels:6,signAt:1.105,signColor:'#315e80',front:[.13,-.99],eaves:.25,bay:.224,
  },
  'rainbow-heart-institute':{
    ...quietBlue,wall:'#d9d8cd',roof:'#b2b3a5',piers:'#d0d2c6',panes:['#6b9195','#7fa3a5','#538389'],
    groups:[[.07,.95]],base:.08,cap:.60,levels:2,signAt:.69,signColor:purple,eaves:.24,bay:.32,front:[.48,.86],
  },
  'rainbow-hyder-nagar':{
    ...quietBlue,wall:'#deded2',piers:'#d7d8cb',panes:teal,crown:'#dfded3',
    groups:[[.07,.16],[.21,.31],[.36,.45],[.54,.63],[.69,.78],[.83,.94]],
    base:.25,cap:.13,levels:5,signAt:.78,signColor:purple,eaves:.26,bay:.31,front:[.17,-.98],
  },
  'rainbow-lb-nagar':{
    ...quietBlue,wall:'#dfded2',piers:'#aebbb4',panes:teal,crown:'#d7d8cb',
    groups:[[.075,.925]],base:.28,cap:.085,levels:6,signAt:.31,signColor:purple,
    eaves:.30,bay:.24,endWindows:true,front:[-.79,.61],
  },
  'rainbow-kondapur':{
    ...quietBlue,wall:'#e0ded2',piers:'#a8b1a8',panes:teal,
    groups:[[.235,.785]],base:.20,cap:.10,levels:5,signAt:.27,signColor:purple,
    eaves:.21,bay:.27,endWindows:true,
  },
  'yashoda-somajiguda':{
    ...quietBlue,wall:'#dfded2',piers:'#d7d7ca',panes:['#3b4d55','#43545b','#48656e','#566d72'],
    groups:[[.06,.28],[.36,.59],[.63,.94]],base:.25,cap:.14,levels:7,signAt:.88,signColor:'#a35f4e',
    eaves:.16,bay:.43,endWindows:true,front:[.94,.27],
  },
  'yashoda-malakpet':{
    wall:'#c9bda6',roof:'#b2ab95',piers:'#ded4bd',panes:dark,crown:'#e2d8c3',
    groups:[[.13,.27],[.38,.62],[.73,.87]],base:.225,cap:.15,levels:6,signAt:.36,signColor:'#85594c',
    front:[-.44,-.90],eaves:.21,bay:.45,endWindows:true,
  },
};

// Mount a shallow lightbox beyond the projecting fins. Its face stays pale
// after dusk so the dark artwork can retain its original colours.
function lightbox(face:Wall,t:number,y:number,width:number,height:number,depth:number){
  const half=width/(2*face.length);
  face.ledge(t-half,t+half,y-height/2,y+height/2,depth,'#b8b9b2');
  face.panel(t-half,t+half,y-height/2,y+height/2,'#fffcf4','floodlit',depth+.003);
}

export function rainbowSign(face:Wall,y:number,t=.5,limit=.68){
  const width=Math.min(limit*1.62,face.length*.84);
  lightbox(face,t,y,width+.055,width*.62+.042,.155);
  facadeMark(face,'RAINBOW',t,y,width,width*.62,.168,'#534076');
}

function medicoverSign(face:Wall,t:number,y:number,fraction:number,limit=.56){
  const width=Math.min(face.length*fraction,limit*4.76);
  const half=width/(2*face.length)+.018;
  face.ledge(t-half,t+half,y-width*.105-.032,y+width*.105+.032,.19,'#225582');
  facadeMark(face,'MEDICOVER',t,y,width,width*.21,.204,'#fffaf1');
}

export function hospitalSign(face:Wall,label:string,y:number,top:number,condensed=false){
  const arete=label==='KIMS ARETE',sunshine=label==='KIMS SUNSHINE';
  const aspect=sunshine?5.33:arete?3.75:2.34;
  const height=Math.min(sunshine?.67:.61,face.length*(condensed?.34:.86)/aspect);
  const width=height*aspect,mid=Math.min(y,top-height/2-.076);
  lightbox(face,.5,mid,width+.10,height+.084,.19);
  if(arete){
    const shift=face.textDirection*height/face.length;
    facadeMark(face,'KIMS',.5-.70*shift,mid,height*2.34,height,.205,'#086c99');
    facadeMark(face,'ARETE',.5+1.30*shift,mid,height*1.11,height,.205,'#78373c');
  }else facadeMark(face,label,.5,mid,width,height,.205,'#086c99');
}

function yashodaBoard(face:Wall,y:number,t=.5,width=1.52,depth=.17){
  const w=Math.min(width,face.length*Math.min(t,1-t)*1.80);
  lightbox(face,t,y,w+.078,w*.70+.068,depth);
  facadeMark(face,'YASHODA HOSPITALS',t,y,w,w*.69,depth+.016,'#251d58',true,'YASHODA');
}


function title(face:Wall,label:string,y:number,fill:string,t=.5,width=.71) {
  const size=Math.min(.103,face.length*width/(label.length*4+2));
  if(size<.012)return;
  const half=(label.length*4+2)*size/(face.length*2);
  face.panel(t-half,t+half,y-size*3.05,y+size*3.05,fill,'solid',.173);
  word(face,label,t,y,size,'#efe7d3',false,.179,'lamp');
}

function entrance(art:SiteArt,face:Wall,y:number,trim:string,depth=.72) {
  const half=Math.min(.35,1.45/face.length);
  face.panel(.5-half,.5+half,y+.07,y+.465,'#526c70','glass',.105);
  face.ledge(.5-half,.5+half,y+.46,y+.53,depth,trim);
  face.panel(.5-half*.91,.5+half*.91,y+.449,y+.465,'#d4b68b','lamp',depth-.047);
  const pos=[.5-half*.90,.5+half*.90].map(t=>face.point(t,y,depth-.065));
  for(const [x,,z] of pos){
    const low=art.floor(x,z);
    art.box(x,z,.095,.093,y+.48-low,low,trim,Math.atan2(face.nx,face.nz));
    art.uplight(x,z,3.1,6.9);
  }
  art.path(pos.map(([x,,z])=>[x,z]),.57,.031,'#b7b1a1');
}

function glaze(face:Wall,groups:readonly [number,number][],from:number,to:number,levels:number,
  colors:readonly string[],pier:string,seed:number,bay=.32,finish?:string){
  if(levels<1||to-from<.17)return;
  const floor=(to-from)/levels;
  for(const [g,[a,b]] of groups.entries()){
    const count=Math.max(1,Math.min(40,Math.round(face.length*(b-a)/bay)));
    for(let level=0;level<levels;level++){
      const y=from+floor*level;
      if(finish&&level%3===1)face.ledge(a,b,y+.027,y+floor*.26,.052,finish);
      for(let col=0;col<count;col++){
        const u=a+(b-a)*(col+.05)/count,v=a+(b-a)*(col+.95)/count;
        face.panel(u,v,y+floor*.15,y+floor*.84,colors[(g+col*5+level*3+seed)%colors.length],'glass',.041);
        if((col*5+level*7+seed)%17<3)face.panel(u+.006,v-.006,y+floor*.25,y+floor*.77,'#deb780','lamp',.049);
        const d=Math.min(.027/face.length,(v-u)*.23);
        face.panel(u,u+d,y+floor*.10,y+floor*.91,pier,'metal',.056);
      }
    }
  }
}

function* fieldHospital(art:SiteArt,profile:Hospital,spec:WindowWall) {
  for(const [index,part] of profile.data.parts.entries()){
    const p=exterior(part.p),f=frame(p),y=art.floor(...part.at)-.048;
    const h=part.h??profile.floors*.35,top=y+h;
    const bottom=y+h*spec.base,head=top-h*spec.cap;
    art.prism(p,y,h,spec.wall,spec.roof);
    roofEdge(art,p,top+.003,spec.crown,.073);
    const faces=walls(art,p);
    const front=edgeFacing(faces,...(spec.front??[Math.sin(profile.site.angle),Math.cos(profile.site.angle)]));
    for(const [i,face] of faces.entries()){
      if(face.length<.32)continue;
      const primary=face===front;
      const groups=primary||profile.site.id==='aig-gachibowli'?spec.groups:spec.endWindows?[[.13,.91]] as [number,number][]:centre;
      const levels=index===0?spec.levels??profile.floors:Math.max(1,Math.round(h/.35));
      glaze(face,groups,bottom,head,levels,spec.panes,spec.piers,i+index,spec.bay,spec.band);
      if(spec.cap>.14&&profile.site.id!=='rainbow-heart-institute'){
        face.ledge(.018,.982,head-.036,head+.069,.108,spec.crown);
        const upperFloors=profile.site.id==='aig-gachibowli'?3:Math.max(1,Math.round(h*spec.cap/.39));
        glaze(face,[[.055,.95]],head+.071,top-.12,upperFloors,spec.panes,spec.crown,i+3,.49);
      }
      if(profile.site.id==='aig-gachibowli'||profile.site.id==='medicover-hitec-city'){
        for(const [a,b] of groups){
          const n=Math.max(2,Math.round(face.length*(b-a)/.52));
          for(let k=0;k<n;k++){
            const u=a+(b-a)*(k+.06)/n;
            face.ledge(u,u+Math.min(.07/face.length,(b-a)*.27/n),bottom-.024,head,.103,spec.piers);
          }
        }
      }
      if(h>1.1)glaze(face,[[.065,.935]],y+.081,Math.max(y+.29,bottom-.03),1,spec.panes,spec.piers,i,.35);
      if(primary&&spec.eaves)face.ledge(.024,.976,top-.04,top+.024,spec.eaves,spec.crown);
      yield;
    }
    if(index!==0)continue;
    if(profile.site.id!=='lvpei-banjara-hills'){
      entrance(art,front,y,spec.crown,profile.site.id==='aig-gachibowli'?1.08:.58);
      const level=y+h*spec.signAt;
      if(profile.sign==='AIG'){
        const flagship=profile.site.id==='aig-gachibowli';
        if(profile.site.id==='aig-somajiguda'){
          // The original institute retains its circular seal above the portico.
          hospitalBadge(front,'AIG',.5,y+1.19,.78,.78,.19,'#fffcf4','ASIAN INSTITUTE SEAL');
        }else{
          const width=Math.min(front.length*.79,flagship?2.46:1.72);
          const mid=top-width*.175;
          hospitalBadge(front,'AIG HOSPITALS',.5,mid,width,width*.51,.212,
            flagship?'#fffcf4':'#30434a',flagship?'AIG HOSPITALS':'AIG BANJARA HILLS');
        }
      }else if(profile.sign.startsWith('KIMS'))hospitalSign(front,profile.sign,level,top,profile.site.id==='kims-kondapur');
      else if(profile.sign==='YASHODA')yashodaBoard(front,Math.min(top-.62,Math.max(y+1.21,level)));
      else if(profile.sign==='RAINBOW')rainbowSign(front,Math.min(top-.41,Math.max(y+1.23,level)));
      else if(profile.sign.startsWith('MEDICOVER')){
        const emergency=profile.site.id==='medicover-secunderabad';
        medicoverSign(front,.5,Math.min(top-.41,Math.max(y+.92,level)),emergency?.44:.81);
      }else title(front,profile.sign,level,spec.signColor);
    }
    const [u,v]=f.at(0,0);
    if(f.w>1.5&&f.d>1.3&&pointInPolygon(u,v,p))equipment(art,f,0,0,Math.min(2,f.w*.42),Math.min(1.2,f.d*.33),top,.22);
    if(profile.site.id==='aig-somajiguda'){
      front.ledge(.12,.88,y+.52,y+.63,.82,'#c4b9a4');
      const posts=Math.max(5,Math.round(front.length/.37));
      for(let i=0;i<posts;i++){
        const t=(i+.5)/posts,u=.053/posts;
        front.ledge(t-u,t+u,top-.036,top+.102,.081,'#cebfa6');
        if(i>=1&&i<=posts-2)front.ledge(t-u,t+u,y+.63,y+.708,.825,'#cfbfa2');
      }
      hospitalBadge(front,'ASIAN INSTITUTE OF GASTROENTEROLOGY',.5,y+.608,front.length*.76,.184,.836,'#304668');
      const a=front.point(.19,y,.69),b=front.point(.81,y,.69);
      art.path([[a[0],a[2]],[b[0],b[2]]],1.15,.038,'#a9a291');
    }
    if(profile.site.id==='medicover-begumpet'){
      medicoverSign(front,.5,y+.74,.64,.27);
      const [a,,b]=front.point(.22,y,.45),[c,,d]=front.point(.75,y,.77);
      art.path([[a,b],[c,d]],.39,.059,'#b2ac9e');
    }
    if(profile.site.id==='kims-secunderabad'){
      front.panel(.33,.67,y+h*.18,top-.36,'#507887','glass',.105);
      for(const limit of [.36,.42,.5,.57,.64])front.ledge(limit,limit+.007,y+.51,top-.33,.127,'#96a4a0');
      for(let floor=1;floor<=8;floor++){
        const row=y+.55+floor*(h-.92)/9;
        front.ledge(.33,.67,row,row+.039,.126,'#a3aba4');
      }
      for(const t of [.16,.83]){
        const [x,,z]=front.point(t,y,1.03);
        art.tree(x,z,.78,'#758a63');
      }
    }
    if(profile.site.id==='rainbow-karkhana'){
      front.ledge(.07,.74,y+.61,y+.694,.96,'#a3a99e');
      front.panel(.10,.67,y+.595,y+.614,'#d3b88e','lamp',.92);
      word(front,'BIRTHRIGHT',.29,y+.86,.033,'#6d5b81',false,.133);
    }
    if(profile.site.id==='kims-sunshine-begumpet'){
      const side=edgeFacing(faces,.96,.26);
      for(const t of [.20,.39,.59,.78])side.ledge(t,t+.055,y+.48,top+.015,.176,'#e3e2d6');
    }
    if(profile.site.id==='kims-kondapur'){
      for(const [t,name,tint] of [[.76,'RENOVA','#725230'],[.24,'CUDDLES','#98376a']] as const){
        const width=front.length*.196;
        lightbox(front,t,top-.34,width,.29,.15);
        facadeMark(front,name,t,top-.34,width*.92,.196,.164,tint);
      }
    }
    if(profile.site.id==='medicover-secunderabad'){
      if(profile.data.boundary)art.grade(profile.data.boundary,.112,'#a9aaa1');
      title(front,'EMERGENCY',top-.41,'#a3554f',.147,.185);
      title(front,'EMERGENCY',top-.41,'#a3554f',.853,.185);
    }
  }
}

function* terraceHospital(art:SiteArt,profile:Hospital) {
  const {p,at,h=7.85}=profile.data.parts[0],f=frame(p),y=art.floor(...at)-.05;
  const podium=y+h*.47,top=y+h;
  art.prism(p,y,podium-y,'#b1aaa0','#b5b4a1');
  roofEdge(art,p,podium+.012,'#a29c82',.122);
  const roadSide=[-.16,-.98] as const;
  const front=edgeFacing(walls(art,p),...roadSide);
  for(const [i,face] of walls(art,p).entries()){
    glaze(face,[[.044,.43],[.49,.98]],y+.16,podium-.20,7,blue,'#c6c4ac',i,.48);
    for(const height of [y+.74,y+1.39,podium-.50,podium-.13])face.ledge(.02,.98,height,height+.067,.14,'#aaa58b');
    yield;
  }
  entrance(art,front,y,'#b7ad8d',.96);
  yashodaBoard(front,y+(podium-y)*.61,.5,2.06);
  for(const [i,u] of [-.264,.264].entries()){
    const local=f.w*u,half=f.w*.215,depth=f.d*.406;
    const ring=[f.at(local-half,-depth),f.at(local+half,-depth),f.at(local+half,depth),f.at(local-half,depth)];
    art.prism(ring,podium+.26,top-podium-.26,'#c6bfae','#626862');
    roofEdge(art,ring,top+.072,'#615e55',.15);
    for(const [j,face] of walls(art,ring).entries()){
      const groups: [number,number][] = j%2===0?[[.08,.34],[.65,.95]]:[[.14,.90]];
      glaze(face,groups,podium+.41,top-.16,10,blue,'#879390',i+j,.41);
      if(face.length>1.75){
        face.ledge(.043,.107,podium+.26,top+.10,.095,'#68675f');
        face.ledge(.90,.965,podium+.26,top+.10,.079,'#68675f');
      }
    }
    for(const side of [-1,1]){
      const [x,z]=f.at(local+side*f.w*.125,side*f.d*.28);
      art.box(x,z,.223,.225,.29,podium,'#999583',f.angle);
    }
    yield;
  }
  for(const t of [-.29,-.14,.06,.26,.43]){
    const [x,z]=f.at(f.w*t,f.d*.33);
    art.cylinder(x,z,.16,.15,podium,'#837f65',8);
    art.rock(x,z,.16,.24,podium+.18,'#6c7857',t*8);
  }
}

function* financialHospital(art:SiteArt,profile:Hospital) {
  const {p,at,h=9.18}=profile.data.parts[0],f=frame(p),y=art.floor(...at)-.082,top=y+h;
  const grid='#737972',brick='#a16656',glass=['#42585e','#52666c','#4c6167','#65757a'];
  // Keep the west corner seated on the lower end of the sloping site.
  const base=Math.min(y,...p.map(([x,z])=>art.floor(x,z)-.04));
  art.prism(p,base,top-base,'#676e67','#8c8c7c');
  roofEdge(art,p,top+.04,'#939586',.10);
  const faces=walls(art,p),front=edgeFacing(faces,.378,-.926);
  for(const [i,face] of faces.entries()){
    const wings=face===front?[[.01,.64],[.75,.98]] as const:[[.055,.95]] as const;
    for(const [a,b] of wings){
      const bays=Math.max(3,Math.round((b-a)*face.length/.34));
      for(let floor=0;floor<24;floor++){
        const low=y+.19+floor*(h-.19)/24;
        for(let col=0;col<bays;col++){
          const a0=a+(b-a)*(col+.05)/bays,b0=a+(b-a)*(col+.95)/bays;
          const firstWing=face===front&&b<.75;
          const selected=firstWing&&((floor+1)%6<4)&&(col%5===1||col%5===2);
          face.panel(a0,b0,low+.036,low+.306,selected?brick:glass[(floor+col*3+i)%4],selected?'solid':'glass',.056);
          if(!selected&&(floor*3+col*5+i)%11===2)
            face.panel(a0+.01,b0-.01,low+.067,low+.246,'#c49e72','lamp',.062);
        }
        face.ledge(a,b,low+.303,low+.329,floor%3===2?.123:.051,grid);
      }
    }
    if(face===front){
      face.ledge(.63,.75,y+.53,top+.19,.29,'#585f5c');
      for(let k=1;k<8;k++){
        const low=y+.27+k*(h-.38)/8;
        face.ledge(.735,1,low,low+.101,.37,'#b8afa0');
        face.panel(.95,.993,low+.10,low+.45,'#a26b56','solid',.24);
      }
    }
    yield;
  }
  entrance(art,front,y,'#b8b4a3',.69);
  // Keep the drop-off and its landscaping in the tower frame. The access
  // loop immediately east belongs to District One and stays unobstructed.
  const {at:pt}=f;
  art.path([pt(-1.28,-1.37),pt(1.28,-1.37)],.48,.044,'#d1c9b6');
  art.path([pt(-1.32,-2.475),pt(1.32,-2.475)],.42,.041,'#849969');
  art.path([pt(-2.63,1.57),pt(2.55,1.57)],.68,.041,'#869b6a');
  for(const side of [-1,1]){
    const u=side<0?-2.59:2.55;
    art.path([pt(u,-2.49),pt(u,1.24)],.54,.041,'#758b60');
    for(const x of [1.45,2.35]){
      const [px,pz]=pt(side*x,-2.73),ground=art.floor(px,pz);
      art.box(px,pz,.14,.147,.325,ground,'#ede6d6',f.angle);
      art.box(px,pz,.157,.152,.032,ground+.325,'#305978',f.angle);
      art.lamp(px,pz,ground+.389);
    }
    for(let i=0;i<5;i++){
      const x=side*(1.65+i*.122);
      art.path([pt(x,-2.68),pt(x,-2.49)],.066,.063,'#efe6d3');
    }
    for(const x of [.58,.91]){
      const [px,pz]=pt(side*x,-1.49),ground=art.floor(px,pz);
      art.cylinder(px,pz,.024,.146,ground+.04,'#526067',7);
      art.cylinder(px,pz,.025,.021,ground+.14,'#f4dfa8',7);
    }
  }
  medicoverSign(front,.34,y+h*.84,.52);
  medicoverSign(front,.36,y+.82,.47,.32);
  equipment(art,f,0,0,f.w*.52,f.d*.29,top,.32);
}

function* eyeCampus(art:SiteArt,profile:Hospital) {
  const main=profile.data.parts[0];
  yield* fieldHospital(art,profile,{
    wall:'#d5d3c5',roof:'#b8b8aa',piers:'#c9c8b9',panes:['#5b716f','#657d78','#53727e'],crown:'#e5e1d2',
    groups:[[.04,.96]],base:.135,cap:.091,levels:5,signAt:.89,signColor:'#49716c',
    front:[-.10,.995],eaves:.12,bay:.32,endWindows:true,band:'#dedace',
  });
  const y=art.floor(...main.at)-.048, roof=y+(main.h??1.95);
  const roadFace=edgeFacing(walls(art,main.p),-.10,.995);
  for(let level=1;level<5;level++){
    const low=y+.10+level*.341;
    roadFace.ledge(.018,.983,low,low+.058,.115,'#d9d7cb');
  }
  yield* buildLvpeiGrounds(art,roof);
}

function* yashodaSecunderabad(art:SiteArt,profile:Hospital) {
  const {p,at,h=3.73}=profile.data.parts[0],f=frame(p),y=art.floor(...at)-.067,top=y+h;
  const faces=walls(art,p),front=edgeFacing(faces,-.24,-.97);
  art.prism(p,y,h,'#c8c3b6','#acafa6');
  for(const face of faces){
    if(face===front)continue;
    glaze(face,[[.08,.86]],y+.50,top-.24,8,dark,'#a5a89e',4,.37);
    yield;
  }
  // Fractions run left to right as seen from Alexander Road.
  const atX=(x:number)=>.5+(x-.5)*front.textDirection;
  const span=(a:number,b:number):[number,number]=>front.textDirection>0?[a,b]:[1-b,1-a];
  const sill=y+.54;
  front.ledge(...span(.56,.994),sill,top,.092,'#ac9181');
  for(let i=0;i<42;i++){
    const x=.565+i*.0102;
    front.ledge(...span(x,x+.003),sill,top,.117,'#cfb5a1');
  }
  front.ledge(...span(.005,.146),sill,top,.126,'#ede5d9');
  for(let i=0;i<9;i++){
    const low=sill+i*(top-sill)/9,high=sill+(i+1)*(top-sill)/9;
    const left=i===3?.086:.147,right=i===3?.60:.56;
    front.panel(...span(left,right),low,high,blue[i%blue.length],'glass',.132);
    for(let j=1;j<8;j++){
      const x=left+j*(right-left)/8;
      front.panel(...span(x,x+.004),low,high,'#859597','metal',.146);
    }
    front.ledge(...span(.005,right),high-.043,high,.162,'#e4dfd6');
    if(i===3){
      for(const [k,tint] of ['#80bb54','#f1d936','#e79437','#ce5945','#487e97'].entries()){
        const x=.245+k*.065;
        front.ledge(...span(x,x+.018),low,high-.045,.18,tint);
      }
    }
  }
  entrance(art,front,y,'#b4b3a8',.62);
  yashodaBoard(front,top-.61,atX(.84),1.29,.185);
  equipment(art,f,0,-f.d*.18,1.25,.59,top,.23);
  yield;
}

export function photoHospital(art:SiteArt,profile:Hospital) {
  const id=profile.site.id;
  if(id==='yashoda-secunderabad')return yashodaSecunderabad(art,profile);
  if(id==='yashoda-hitec-city')return terraceHospital(art,profile);
  if(id==='medicover-financial-district')return financialHospital(art,profile);
  if(id==='rainbow-banjara-hills')return rainbowBanjara(art,profile.data.parts);
  if(id==='lvpei-banjara-hills')return eyeCampus(art,profile);
  const spec=exteriors[id];
  return spec&&fieldHospital(art,profile,spec);
}
