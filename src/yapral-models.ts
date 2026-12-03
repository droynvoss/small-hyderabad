import { exterior, frame, middle, oval, type Ring, type SiteArt } from './site-model-kit';
import { masonryBoundary, rectangle } from './bolarum-landscape';
import { edgeFacing, walls, word } from './hitec-facade';
import { stoneWalk } from './alwal-scenery';
import type { MapPoint } from './transit-data';
import type { YapralGround, YapralKey, YapralStreet } from './yapral-places';
import raw from './yapral-survey.json';

type Tree=[x:number,z:number,height:number,seed:number];
type Part={p:Ring;h:number;at:MapPoint};
type Ground={walls:Ring[];trees:Tree[];parts:Part[];yard?:Ring};
type Street=Ground&{paths:Ring[];lamps:MapPoint[]};
const {plots,sitePlan,context,shape}=raw as unknown as {
  plots:Record<YapralGround,Ring>;
  sitePlan:Record<YapralGround,Ground>;
  context:Record<YapralStreet,Street>;
  shape:Record<'mallannaShrine'|'mallannaHall'|'mallannaMantapa'|'ganapathiCourt',Ring>;
};
const leaves=['#586f46','#6c8454','#4f754d','#819465','#627c50'];

function* trees(art:SiteArt,points:Tree[]){
  for(const [i,[x,z,h,seed]] of points.entries()){
    const y=art.floor(x,z);
    art.cylinder(x,z,h*.048,h*.62,y,'#78664c',6,h*.032);
    for(let n=0;n<3;n++){
      const a=seed*.66+n*Math.PI*2/3;
      art.rock(x+Math.cos(a)*h*.14,z+Math.sin(a)*h*.14,h*(n===0?.39:.33),
        h*(n===0?.50:.36),y+h*(n===0?.65:.51),leaves[(seed+n)%leaves.length],a);
    }
    if(i%12===0)yield;
  }
}

function light(art:SiteArt,x:number,z:number,h=.56){
  const y=art.floor(x,z);
  art.cylinder(x,z,.024,h,y,'#5c635b',6,.018);
  art.box(x,z,.096,.073,.035,y+h,'#545950');
  art.box(x,z,.077,.058,.021,y+h-.017,'#d7ae75',0,'lamp');
  art.glow(x,z,y+h-.032,1.5,2.2);
}

function facade(art:SiteArt,part:Part,i:number,street:YapralStreet){
  const {p,h}=part,[x,z]=part.at,y=art.floor(x,z);
  const colors=street==='west'?['#c6b79b','#c1ba9e','#baaa92','#b6bba6']:['#c6b9a4','#d3c6b3','#bcbda9','#cfbbaa'];
  const roofs=['#b9ad9a','#a7aa9d','#b3a997','#a49380'];
  art.prism(p,y-.12,h+.12,colors[i%4],roofs[(i+2)%4]);
  const ring=exterior(p),floors=Math.max(1,Math.round(h/.31));
  for(let side=0;side<ring.length;side++){
    const [a,b]=ring[side],[c,d]=ring[(side+1)%ring.length],length=Math.hypot(c-a,d-b);
    if(length<.42)continue;
    const centerX=(a+c)/2,centerZ=(b+d)/2;
    const angle=-Math.atan2(d-b,c-a),count=Math.max(1,Math.floor(length/.36));
    art.box(centerX,centerZ,length,.05,.058,y+h,'#c4b8a2',angle);
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,px=a+(c-a)*t,pz=b+(d-b)*t;
      for(let floor=0;floor<floors;floor++){
        const lit=(floor*7+n*3+side+i)%9===3,level=y+h/floors*floor;
        art.box(px,pz,Math.min(.205,length/count*.62),.045,.126,level+.09,'#6b7772',angle,'glass');
        if(lit)art.box(px,pz,Math.min(.183,length/count*.53),.048,.104,level+.102,'#d3a881',angle,'lamp');
      }
    }
  }
  art.box(x,z,.16,.14,.08,y+h,'#8d9287');
}

function* streets(art:SiteArt,name:YapralStreet){
  const plan=context[name],wooded=name==='west';
  for(const path of plan.paths){
    art.path(path,.29,.023,wooded?'#a39b7c':'#b4a991');
    art.path(path,.17,.030,wooded?'#b8ab89':'#c3baa4');
    if(!wooded&&path.length<20)stoneWalk(art,path,.17);
    yield;
  }
  yield* masonryBoundary(art,plan.walls,'grounds');
  yield* trees(art,plan.trees);
  for(const point of plan.lamps)light(art,...point);
  for(const [i,part] of plan.parts.entries()){
    facade(art,part,i,name);
    yield;
  }
}

function* school(art:SiteArt){
  const plan=sitePlan.kv,base=plan.parts[0],f=frame(base.p),y=art.floor(f.x,f.z);
  art.grade(plots.kv,.017,'#a49e7e');
  art.grade(plan.yard!,.029,'#b6a888');
  const play=frame(plan.yard!),[px,pz]=play.at(-.1,0);
  art.grade(oval(px,pz,.62,.98,18,play.angle),.039,'#bcae91');
  const line=(a:MapPoint,b:MapPoint)=>art.path([a,b],.022,.044,'#dfd2b4');
  line(play.at(-.62,-.44),play.at(.62,-.44));
  line(play.at(-.62,.44),play.at(.62,.44));
  line(play.at(-.62,-.44),play.at(-.62,.44));
  line(play.at(.62,-.44),play.at(.62,.44));
  line(play.at(0,-.44),play.at(0,.44));
  art.prism(base.p,y-.16,base.h+.16,'#d3be9c','#bcb7a5');
  for(const s of [-1,1]){
    for(let n=0;n<9;n++){
      const u=(n-4)*f.w*.101,[x,z]=f.at(u,s*(f.d*.50+.018));
      art.box(x,z,f.w*.078,.05,.29,y+.19,'#647572',f.angle,'glass');
      if(n%4===1)art.box(x,z,f.w*.062,.054,.265,y+.202,'#d2ac80',f.angle,'lamp');
      const [a,b]=f.at(u-f.w*.044,s*f.d*.50);
      art.box(a,b,.051,.099,.67,y+.01,'#ae7662',f.angle);
      art.box(x,z,f.w*.081,.062,.027,y+.325,'#d0bf9f',f.angle);
    }
    const [x,z]=f.at(0,s*f.d*.50);
    art.box(x,z,f.w,.075,.073,y+.79,'#ded0b5',f.angle);
  }
  facade(art,plan.parts[1],1,'west');
  const gate:[MapPoint,MapPoint]=[[692.13,-1139.93],[693.15,-1139.13]];
  const [a,b]=gate;
  const gateAngle=-Math.atan2(b[1]-a[1],b[0]-a[0]);
  const [x,z]=middle(gate);
  const top=Math.max(art.floor(...a),art.floor(...b))+.51,len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  for(const p of gate){
    const g=art.floor(...p);
    art.box(...p,.19,.18,top-g,g,'#ded4b9',gateAngle);
    art.box(...p,.22,.21,.05,top,'#b4937b',gateAngle);
    light(art,p[0]-.18,p[1]+.35,.62);
  }
  art.box(x,z,len+.19,.104,.107,top-.05,'#4d6884',gateAngle);
  const caption='KENDRIYA VIDYALAYA BOLARUM';
  const header=walls(art,rectangle(x,z,len+.19,.104,gateAngle));
  const front=edgeFacing(header,-Math.sin(gateAngle),-Math.cos(gateAngle));
  word(front,caption,.5,top+.006,Math.min(.014,len/(caption.length*4.1)),'#e4dcbd',false,.009,'lamp');
  yield* masonryBoundary(art,plan.walls,'school');
  yield* trees(art,plan.trees);
}

function templeBuilding(art:SiteArt,ring:Ring,h:number,wall:string,top:string){
  const f=frame(ring),y=art.floor(f.x,f.z);
  art.prism(ring,y-.15,h+.15,wall,top);
  return {f,y};
}

function* mallanna(art:SiteArt){
  const plan=sitePlan.mallanna;
  art.grade(plots.mallanna,.018,'#ac9e80');
  art.grade(plan.yard!,.039,'#c0ad90');
  const {f,y}=templeBuilding(art,shape.mallannaShrine,.53,'#cfada2','#c9ae9f');
  for(let tier=0;tier<3;tier++){
    const size=.71-tier*.145;
    art.box(f.x,f.z,size,size*.74,.111,y+.53+tier*.106,['#c89987','#dbb4a0','#d5b391'][tier],f.angle);
    art.box(f.x,f.z,size+.074,size*.74+.063,.027,y+.609+tier*.106,'#e1c2ad',f.angle);
  }
  art.cylinder(f.x,f.z,.055,.104,y+.845,'#c5a565',8,.018);
  const [x,z]=f.at(0,f.d*.5+.021);
  art.arch(x,z,y+.046,.37,.36,f.angle,'#605451',true);
  art.arch(x+Math.sin(f.angle)*.008,z+Math.cos(f.angle)*.008,y+.093,.245,.252,f.angle,'#bd9560',true,'lamp');
  art.glow(x,z,y+.25,1.25,2.7);
  const shrine=walls(art,shape.mallannaShrine);
  for(const side of shrine){
    side.ledge(.015,.985,y+.042,y+.102,.029,'#af887d');
    side.ledge(.02,.98,y+.459,y+.528,.040,'#e0c1b2');
  }
  stoneWalk(art,[f.at(0,f.d*.52),f.at(0,f.d*.50+.46),f.at(.79,f.d*.50+.46)],.27);

  templeBuilding(art,shape.mallannaHall,.42,'#cec4ad','#d8cdb6');
  templeBuilding(art,shape.mallannaMantapa,.38,'#b29096','#a6848c');
  for(const [i,ring] of [shape.mallannaHall,shape.mallannaMantapa].entries()){
    const f=frame(ring),y=art.floor(f.x,f.z);
    for(let j=-2;j<=2;j++){
      const [x,z]=f.at(j*f.w*.17,f.d*.45);
      art.box(x,z,.084,.084,.45,y-.02,'#c5aca0',f.angle);
    }
    const [x,z]=f.at(0,f.d*.5);
    art.box(x,z,f.w*.65,.054,.042,y+.32,'#d5ad7e',f.angle,'lamp');
    light(art,...f.at(f.w*.26,f.d*.42),.48+i*.06);
  }
  facade(art,plan.parts[0],1,'yapral');
  yield* masonryBoundary(art,plan.walls,'grounds');
  yield* trees(art,plan.trees);
}

function* ganapathi(art:SiteArt){
  const plan=sitePlan.ganapathi;
  const {p,h}=plan.parts[0],{f,y}=templeBuilding(art,p,h,'#d9c3a0','#c4b39a');
  const [x,z]=middle(shape.ganapathiCourt);
  const [sx,sz]=f.at(-f.w*.15,0);
  const street=edgeFacing(walls(art,p),.72,-.69);
  art.grade(shape.ganapathiCourt,.028,'#baa586');
  art.box(x,z,.66,.50,.07,y+h,'#d4b892',f.angle);
  for(let n=0;n<3;n++)art.box(sx,sz,.72-n*.16,.62-n*.135,.09,y+h+n*.087,'#cead7d',f.angle);
  art.cylinder(sx,sz,.058,.10,y+h+.24,'#af8249',10,.024);
  street.ledge(.035,.965,y+.035,y+.081,.055,'#b88259');
  street.ledge(.035,.965,y+h-.074,y+h-.018,.065,'#e2cbaa');
  const angle=Math.atan2(street.nx,street.nz);
  for(const t of [.18,.36,.55,.74,.91]){
    const [gx,,gz]=street.point(t,0,.021),g=art.floor(gx,gz),gate=t===.55;
    const width=gate?.56:.24,height=gate?.40:.245;
    art.arch(gx,gz,g+.075,width+.072,height+.035,angle,gate?'#d9a658':'#d1a274',false);
    const [a,,b]=street.point(t,0,.032);
    art.arch(a,b,g+.084,width,height,angle,gate?'#544d42':'#837360',false);
    if(gate){
      const [lx,,lz]=street.point(t,0,.039);
      art.arch(lx,lz,g+.111,width*.70,height*.78,angle,'#bc9154',false,'lamp');
      art.glow(lx,lz,g+.25,1.72,3.15);
    }
  }
  street.ledge(.37,.74,y+h-.007,y+h+.102,.082,'#dbb16e');
  word(street,'VIJAYA GANAPATHI',.555,y+h+.044,.013,'#ffe4a7',false,.084,'lamp');
  light(art,820.36,-1028.20,.48);
  light(art,822.04,-1028.68,.55);
  yield* masonryBoundary(art,plan.walls,'grounds');
}

function* park(art:SiteArt,key:'park'|'jupally'){
  const outline=plots[key],plan=sitePlan[key],f=frame(outline),children=key==='park';
  art.grade(outline,.019,children?'#8c9b6f':'#97a277');
  art.grade(oval(f.x,f.z,f.w*.31,f.d*.29,22,f.angle),.030,children?'#b3a68a':'#aea17e');
  const walk:Ring=[f.at(-f.w*.41,-f.d*.33),f.at(f.w*.39,-f.d*.33),f.at(f.w*.39,f.d*.33),f.at(-f.w*.40,f.d*.33)];
  stoneWalk(art,walk,children?.25:.18);
  for(const side of [-1,1]){
    const [x,z]=f.at(f.w*.30*side,f.d*.218),y=art.floor(x,z);
    art.box(x,z,.31,.13,.037,y+.064,'#8c654b',f.angle);
    for(const dx of [-.107,.107]){
      const u=x+dx*Math.cos(f.angle),v=z-dx*Math.sin(f.angle);
      art.box(u,v,.034,.106,.079,y,'#796e5f',f.angle);
    }
    light(art,...f.at(f.w*.36*side,-f.d*.285),.5);
  }
  if(children){
    const [x,z]=f.at(-f.w*.24,-f.d*.14),y=art.floor(x,z);
    for(const u of [-.19,.19]){
      const a=x+u*Math.cos(f.angle),b=z-u*Math.sin(f.angle);
      art.box(a,b,.026,.026,.25,y,'#88735c',f.angle);
    }
    art.box(x,z,.42,.024,.025,y+.224,'#88735c',f.angle);
    art.box(x,z,.11,.067,.021,y+.08,'#a8785f',f.angle);
    for(const u of [-.047,.047]){
      const a=x+u*Math.cos(f.angle),b=z-u*Math.sin(f.angle);
      art.box(a,b,.012,.012,.13,y+.101,'#a59a7e',f.angle);
    }
  }
  yield* masonryBoundary(art,plan.walls,'grounds');
  yield* trees(art,plan.trees);
}

export const yapralBuilders:Record<YapralKey,(art:SiteArt)=>Generator<void>>={
  'yapral-corridor:kv':school,
  'yapral-corridor:mallanna':mallanna,
  'yapral-corridor:ganapathi':ganapathi,
  'yapral-corridor:park':art=>park(art,'park'),
  'yapral-corridor:jupally':art=>park(art,'jupally'),
  'yapral-corridor:west':art=>streets(art,'west'),
  'yapral-corridor:yapral':art=>streets(art,'yapral'),
  'yapral-corridor:tension':art=>streets(art,'tension'),
  'yapral-corridor:avenues':art=>streets(art,'avenues'),
};
