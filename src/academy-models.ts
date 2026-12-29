import type { MapPoint } from './transit-data';
import type { Ring, SiteArt } from './site-model-kit';
import { walls, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { schoolSign } from './school-signs';
import layouts from './academy-layouts.json';
import type { AcademyKey } from './academy-places';

const paint = {
  cream:['#f0dfba','#658099'], sand:['#ead3a7','#b08155'], ivory:['#eee9da','#c2b99d'],
  clay:['#ecd6bd','#ad5941'], peach:['#eed3c0','#ae816b'], brick:['#f4ead7','#b55341'],
  azure:['#eeeee6','#318bbb'], orchid:['#e9eeee','#c93842'], grey:['#d7ddde','#849ca8'],
  blue:['#eee7d7','#365f92'], lemon:['#f5e4a8','#cb8155'], rose:['#efe5df','#b96585'],
  sienna:['#e6d6c0','#c35b34'], slate:['#77909b','#f2ece1'],
};
type School = {
  p:Ring; holes:Ring[]; plot:Ring; fences:Ring[]; path:Ring;
  porch?:number; edge:number; t:number; roof:[number,number,number]; angle:number;
  bay:MapPoint|null; court:MapPoint|null; trees:MapPoint[];
  floors:number; color:keyof typeof paint; style:string; sign:string;
};
const limestone='#f4ecd9',iron='#405866',glass='#365468';
const storey=.35;

function elevation(art:SiteArt,s:School,face:Wall,base:number,front:boolean) {
  const {length,ledge,panel,point}=face;
  if(length<.23)return;
  const [body,trim]=paint[s.color];
  const {style,floors}=s;
  const top=base+floors*storey;
  const entryWidth=front?Math.min(.8,length*Math.min(s.t,1-s.t)*1.7):0;
  const count=Math.max(1,Math.floor(length/(style==='arch' ? .35 : .435)));
  for(let row=0;row<floors;row++){
    const y=base+row*storey;
    if(style==='balcony'||style==='ribbon'){
      ledge(0,1,y+.29,y+.342,.048,style==='ribbon'?trim:limestone);
    }else if(style==='stripes'&&row>0){
      panel(.01,.99,y,y+.31,row%2?'#eaa632':trim,'solid',.006);
    }
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      if(front&&Math.abs(t-s.t)*length<entryWidth*.5+.12&&
        (row===0||style==='glazed'||style==='round'||style==='portal'))continue;
      if(style==='arch'){
        const [x,low,z]=point(t,y+.036,.016);
        art.arch(x,z,low,Math.min(.265,.77*length/count),.25,Math.atan2(face.nx,face.nz),glass,true,'glass');
      }else if(style==='balcony'){
        panel(i/count,(i+1)/count,y+.083,y+.294,'#645c53','glass');
        ledge(i/count,(i+.074)/count,y,y+storey,.056,trim);
        panel((i+.07)/count,(i+.97)/count,y+.03,y+.104,body,'solid',.026);
      }else{
        const width=(style==='ribbon' ? .34 : .246)/count;
        if(style==='frame'||style==='check'){
          const shade=style==='check'&&(i+row)%2?'#eed49a':trim;
          panel((i+.115)/count,(i+.885)/count,y+.056,y+.287,shade,'solid',.008);
        }
        panel(t-width,t+width,y+.098,y+.25,glass,'glass',.016);
        panel(t-.014/count,t+.014/count,y+.098,y+.25,limestone,'solid',.022);
      }
    }
  }
  ledge(0,1,top-.018,top+.049,.038,limestone);
  if(!front)return;

  const [x,,z]=point(s.t,base);
  const door=yard(art,x,z,-s.angle);
  const scale=s.porch??1;
  const w=entryWidth*scale;
  // Central stairwell glazing, projecting portico or curved bay.
  if(style==='glazed'||style==='round'||style==='portal'){
    const curve=style==='round';
    const pieces=curve?6:3;
    const pane=(i:number,y:number)=>door.point(w*(i/pieces-.5),
      .022+(curve ? .13*Math.sin(i*Math.PI/pieces):0),y);
    for(let i=0;i<pieces;i++){
      art.surface([pane(i,base+.3),pane(i+1,base+.3),pane(i+1,top),pane(i,top)],'#387690','glass');
      art.beam(pane(i,base+.3),pane(i,top),.018,iron);
      for(let level=1;level<=floors;level++){
        const y=base+level*storey;
        art.beam(pane(i,y),pane(i+1,y),.036,trim);
      }
    }
    for(const side of [-1,1])door.box(side*w*.5,.038,.044,.088,top-base+.06,base,trim);
  }
  door.box(0,.02,w*.74,.046,.27,base,glass,'glass');
  door.box(0,.047,.018,.018,.27,base,limestone);
  // Extend the stair down to the actual walk on sloping parcels.
  const landing=door.grade(0,.19)+.065;
  const rise=Math.max(.042,base+.01-landing);
  const steps=Math.max(3,Math.ceil(rise/.03));
  for(let i=0;i<steps;i++){
    const depth=.19-.12*i/steps;
    door.box(0,depth/2,w,depth,rise/steps+.003,base+.01-rise*(1-i/steps),'#c8bba5');
  }
  const cap=style==='portal' ? .64 : .302;
  door.box(0,.139*scale,w+.052,.285*scale,.05,base+cap,trim);
  for(const side of [-1,1])door.box(side*(w*.5-.026),.241*scale,.037,.041,cap+.04,base-.03,limestone);
  if(s.sign)schoolSign(walls(art,door.rectangle(0,.14*scale,w+.05,.28*scale))[2],s.sign,base+cap+.052,.023,w,.128);
}

// Closed polygon outlines may split at their original first point. Reserve
// tall gate piers for the actual opening, never the join between segments.
function nearGate(x:number,z:number,[a,b]:MapPoint,[u,v]:MapPoint){
  const dx=u-a,dz=v-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a-dx*t,z-b-dz*t)<.4;
}

function grounds(art:SiteArt,s:School) {
  const trim=paint[s.color][1];
  art.grade(s.plot,.046,'#82ac69');
  art.path(s.path,.46,.064,'#dec9a8');
  art.path(s.path,.39,.069,'#cbb89d');
  const walk=s.path[0];
  for(const fence of s.fences){
    for(let i=0;i<fence.length;i++){
      const [x,z]=fence[i];
      const y=art.floor(x,z)+.045;
      const last=i===fence.length-1;
      if((!i||last)&&nearGate(x,z,walk,s.path[1])){
        art.box(x,z,.076,.076,.22,y,trim);
        art.box(x,z,.09,.09,.021,y+.22,limestone);
      }
      if(last)break;
      const [a,b]=fence[i+1],end=art.floor(a,b)+.045;
      art.box((a+x)/2,(b+z)/2,Math.hypot(a-x,b-z),.035,.092,(y+end)/2,'#d5c6ae',Math.atan2(z-b,a-x));
      art.beam([x,y+.143,z],[a,end+.143,b],.018,iron);
      const count=Math.ceil(Math.hypot(a-x,b-z)/.49);
      for(let j=0;j<count;j++){
        const t=j/count;
        art.box(x+(a-x)*t,z+(b-z)*t,.03,.03,.153,y+(end-y)*t,iron);
      }
    }
  }
  if(s.bay){
    const bay=yard(art,...s.bay,-s.angle);
    art.grade(bay.rectangle(0,0,.87,.35),.058,'#c9c0ad');
    for(let i=-2;i<=2;i++)art.parkVehicle('scooter',...bay.at(i*.163,0),bay.turn+1.29,.211,.068);
  }
  if(s.court){
    const q=yard(art,...s.court,-s.angle);
    art.grade(q.rectangle(0,0,1.54,.97),.059,s.color==='ivory'?'#537f95':'#a6654e');
    const lines=q.rectangle(0,0,1.34,.73);
    art.path([...lines,lines[0]],.016,.065,limestone);
    art.path([q.at(0,.37),q.at(0,-.37)],.016,.065,limestone);
    for(const side of [-1,1]){
      const x=side*.698;
      q.box(x,0,.02,.02,.31,q.grade(x,0)+.056,iron);
      q.box(x,0,.018,.164,.094,q.grade(x,0)+.321,limestone);
      q.box(x-side*.04,0,.068,.066,.013,q.grade(x,0)+.326,'#bd602c');
    }
  }
  s.trees.forEach(([x,z],i)=>art.tree(x,z,.48+(i%4)*.078,['#38724b','#539342','#337558'][i%3],i%8===3));
}

function* school(art:SiteArt,s:School){
  grounds(art,s);
  yield;
  const base=.102+Math.max(...s.p.map(([x,z])=>art.floor(x,z)));
  const bottom=Math.min(...s.p.map(([x,z])=>art.floor(x,z)));
  const height=storey*s.floors;
  art.prism(s.p,bottom,base-bottom,'#aa9986',limestone,s.holes);
  art.prism(s.p,base,height,paint[s.color][0],'#d9d2c3',s.holes);
  const faces=walls(art,s.p);
  for(const [i,face] of faces.entries()){
    elevation(art,s,face,base,i===s.edge);
    if(i%4===3)yield;
  }
  for(const ring of s.holes)for(const face of walls(art,ring,true))elevation(art,s,face,base,false);
  const [x,z,r]=s.roof;
  const roof=yard(art,x,z,-s.angle);
  if(r>.32){
    roof.box(-.094,0,.324,.282,.216,base+height,paint[s.color][0]);
    roof.box(-.094,0,.354,.313,.024,base+height+.216,limestone);
    art.cylinder(...roof.at(.168,0),.083,.138,base+height,'#355364',9);
  }
}

export const academyBuilders = Object.fromEntries(Object.entries(layouts).map(([id,layout]) =>
  [`academy:${id}`,(art:SiteArt)=>school(art,layout as School)]
)) as Record<AcademyKey,(art:SiteArt)=>Generator<void>>;
