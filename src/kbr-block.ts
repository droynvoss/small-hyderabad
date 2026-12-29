import type { Ring, SiteArt } from './site-model-kit';
import { facadeMark, walls, type Wall } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { vimana } from './shrine-tower';
// The tile footprints and road edges set each envelope and approach. Facade
// finishes, bays and rooftop equipment are interpretations at map scale.
const palettes = {
  tower:['#ebdfcc','#a78363','#49656b'],
  temple:['#f1cd8d','#aa493a','#69402e'],
  terrace:['#e6d9bf','#9c7252','#465962'],
  glass:['#617f92','#d8ddd9','#295168'],
  frame:['#ebdfc8','#785f50','#42616e'],
  ribbon:['#dddace','#6c7d83','#314f60'],
  studio:['#f4e5d6','#b58f70','#6d6561'],
  brick:['#bc7658','#efdbb6','#495358'],
  pavilion:['#624739','#db9a51','#30444b'],
};
export type Block={
  plant?:Ring;brand?:string;
  p:Ring;holes:Ring[];h:number;floors:number;style:keyof typeof palettes;
  entry:number;t:number;w:number;d:number;path:Ring;roof:[number,number,number];
};
const ivory='#f0e9d9', metal='#3c5056';

function faceDetail(f:Wall,s:Block,y:number,entry:boolean) {
  const {length,panel,ledge}=f;
  if(length<.13)return;
  const [stone,trim,pane]=palettes[s.style];
  const pitch=s.h/s.floors;
  // On a many-sided tower, the short returns already divide each floor
  // into bays. Keep the spandrels flush on those faces.
  const compact=s.floors*s.p.length>160;
  const count=Math.max(1,Math.round(length/(compact?.72:s.style==='terrace'?.63:.46)));
  const top=y+s.h;
  for(let row=0;row<s.floors;row++){
    const base=y+pitch*row;
    const band=base+pitch*.87;
    if(s.style==='tower'){
      if(row===0&&entry)continue;
      if(length>.82){
        // Recessed balcony bay, pale fascia, paired doors and thin balustrade.
        panel(.085,.915,base+.027,band,pane,'glass');
        panel(.489,.511,base+.027,band,ivory,'metal',.023);
        panel(.06,.94,base,base+.07,trim,'solid',.036);
        panel(.06,.94,base+.09,base+.101,metal,'metal',.037);
      }else if(length>.26){
        panel(.21,.79,base+pitch*.26,band-.01,pane,'glass');
      }
      continue;
    }
    if(compact){
      if(row===0&&entry)continue;
      if(length>.21) panel(.07,.93,base+pitch*.2,band,pane,'glass');
      if(length>.65)panel(0,1,band,base+pitch*.97,trim,'solid',.019);
      continue;
    }
    ledge(0,1,band,base+pitch,.035,s.style==='glass'?metal:trim);
    for(let i=0;i<count;i++){
      const a=i/count,b=(i+1)/count,c=(i+.5)/count;
      if(row===0&&entry&&Math.abs(c-s.t)*length<s.w/2+length/count*.4)continue;
      if(s.style==='temple'||s.style==='studio'){
        const [x,,z]=f.point(c,base,.014);
        f.art.arch(x,z,base+.024,Math.min(length/count*.76,.38),pitch*.74,
          Math.atan2(f.nx,f.nz),pane,false,'glass');
        ledge(a,a+.11/count,base,band,.049,ivory);
        ledge(a,a+.14/count,band-.055,band,.055,trim);
      }else if(s.style==='terrace'){
        panel(a,b,base+.026,band,pane,'glass');
        ledge(a,a+.09/count,base,band,.052,stone);
        panel(a,b,base,base+.067,stone,'solid',.047);
        panel(a,b,base+.087,base+.101,metal,'metal',.05);
        for(let k=1;k<5;k++)panel(a+k*.2/count,a+(k*.2+.018)/count,base+.064,base+.09,metal,'metal',.05);
      }else{
        const glazed=s.style==='glass'||s.style==='ribbon'||s.style==='pavilion';
        const gap=glazed?.017/count:.12/count;
        const sill=base+pitch*(glazed?.06:.23);
        panel(a+gap,b-gap,sill,band-.013,pane,'glass');
        panel(c-.014/count,c+.014/count,sill,band-.013,trim,'metal',.021);
        if(s.style==='glass'||s.style==='frame')ledge(a,a+.061/count,base,band,.047,trim);
        if(s.style==='brick')ledge(a+gap,b-gap,sill-.024,sill,.042,ivory);
        if(s.style==='pavilion')panel(a,b,band-.04,band-.025,'#ffd389','lamp',.029);
      }
    }
  }
  ledge(0,1,top,top+.051,.036,ivory);
  if(!entry)return;
  const {w,d,t}=s;
  const [x,,z]=f.point(t,y);
  const q=yard(f.art,x,z,-Math.atan2(f.nx,f.nz));
  const cap=y+pitch*.82;
  q.box(0,.018,w,.031,cap-y,y,pane,'glass');
  q.box(0,.038,.016,.012,cap-y,y,ivory);
  q.box(0,d/2,w,d,.033,cap,trim);
  if(s.brand){
    const width=Math.min(w*1.04,.77);
    q.box(0,.057,width,.04,.209,cap+.034,'#154489');
    facadeMark(f,s.brand,t,cap+.135,width*.76,.16,.081,ivory);
  }
  const foot=q.grade(0,d)+.066;
  const rise=Math.max(.025,y+.008-foot);
  const steps=Math.max(2,Math.ceil(rise/.032));
  for(let k=0;k<steps;k++){
    const depth=d*(1-k*.7/steps);
    q.box(0,depth*.5,w,depth,rise/steps+.004,y+.008-rise*(1-k/steps),ivory);
  }
  for(const side of [-1,1]){
    q.box(side*(w/2-.027),d-.021,.036,.032,cap-foot,foot,trim);
    q.box(side*.029,.052,.008,.012,.07,y+.081,ivory);
  }
  q.box(0,d*.7,w*.64,.016,.014,cap-.016,'#ffdb9d','lamp');
}

export function* build(art:SiteArt,s:Block){
  const [body,trim]=palettes[s.style];
  const heights=s.p.map(([x,z])=>art.floor(x,z));
  const low=Math.min(...heights),base=Math.max(...heights)+.09;
  const top=base+s.h;
  art.path(s.path,.36,.068,'#c3b39a');
  art.path(s.path,.307,.072,'#d8cbb5');
  for(const [i,[x,z]] of (s.plant??[]).entries()){
    art.cylinder(x,z,.179,.051,art.floor(x,z)+.012,'#ad9075',9);
    art.tree(x,z,i%2?.73:.87,i%2?'#3e7650':'#537a45');
  }
  art.prism(s.p,low,base-low,'#978b79',ivory,s.holes);
  art.prism(s.p,base,s.h,body,'#d4cabb',s.holes);
  const faces=walls(art,s.p);
  for(const [i,f]of faces.entries()){
    faceDetail(f,s,base,i===s.entry);
    if(i%3===0)yield;
  }
  for(const hole of s.holes)for(const f of walls(art,hole,true))faceDetail(f,s,base,false);
  const {nx,nz}=faces[s.entry];
  const angle=Math.atan2(nx,nz);
  const [x,z,r]=s.roof;
  const q=yard(art,x,z,-angle);
  if(s.style==='temple'){
    vimana(art,x,z,top,Math.min(1.14,r),angle,'#f3c061',trim,4);
    for(const side of [-1,1])vimana(art,...q.at(.99*side,0),top,.524,angle,ivory,trim,2);
  }else if(s.style==='pavilion'){
    for(let i=-3;i<=3;i++)q.box(i*.062,0,.029,.37,.043,top,trim);
  }else if(r<.41){
    art.cylinder(x,z,.113,.147,top,metal,10);
  }else{
    q.box(-.12,0,.33,.31,.19,top,body);
    q.box(-.12,0,.36,.34,.022,top+.19,ivory);
    if(s.style==='glass'||s.style==='ribbon'){
      for(const v of [-.125,.125]){
        q.box(.19,v,.22,.19,.096,top,'#9ea8a8');
        art.cylinder(...q.at(.19,v),.068,.012,top+.096,metal,10);
      }
    }else art.cylinder(...q.at(.19,0),.097,.149,top,metal,10);
    if(r>.82)for(let i=-2;i<=2;i++){
      q.box(i*.175,-.43,.174,.235,.065,top,metal);
      q.box(i*.175,-.43,.157,.215,.009,top+.065,'#395b79','glass');
    }
  }
}
