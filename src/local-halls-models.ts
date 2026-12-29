import { equipment, facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { frame, middle, type Ring, type SiteArt } from './site-model-kit';
import type { LocalHallKey } from './local-halls-places';
import index from './local-halls-index.json';
import plans from './local-halls-plans.json';

type Place=keyof typeof index;
type Plan=typeof plans[Place];

// The first edge faces the approach. Distances are independently fitted to the
// available opening at each site, including the recessed entries on tight lanes.
function court(art:SiteArt,face:Wall,{t,depth,half,route,slope}:Plan,style:string){
  const at=(u:number,d:number):[number,number]=>{
    const [x,,z]=face.point(t+u/face.length,0,d);
    return [x,z];
  };
  const lot=(u:number,v:number,a:number,b:number)=>[at(u,a),at(v,a),at(v,b),at(u,b)];
  const gap=Math.min(.325,half*.62);
  art.grade(lot(-half,half,0,depth),.058,'#d6c9b5');
  // End the full gate opening on the kerb, including oblique junctions.
  const lip=(u:number)=>at(u,route+u*slope);
  art.grade([at(-gap,0),at(gap,0),lip(gap),lip(-gap)],.066,'#e4d3ba');
  if(route-depth>1){
    for(const side of [-1,1]){
      const u=side*gap,v=side*(gap-.038);
      art.grade([at(u,depth),at(v,depth),lip(v),lip(u)],.071,'#b9aa91');
      for(let d=depth+.52;d<route-.4;d+=1.48){
        const [x,z]=at(side*(gap-.023),d);
        art.cylinder(x,z,.018,.092,art.floor(x,z)+.071,'#536668',7);
        art.cylinder(x,z,.022,.029,art.floor(x,z)+.163,'#ffe4aa',7,.022,'lamp');
      }
    }
  }
  const turn=Math.atan2(face.nz,face.nx);
  const trees=style==='library'||style==='solar'||style==='public';
  for(const side of [-1,1]){
    const line=(u:number,a:number,v:number,b:number,h:number,w:number,paint:string)=>{
      const [x,z]=at(u,a),[xx,zz]=at(v,b);
      art.beam([x,art.floor(x,z)+h,z],[xx,art.floor(xx,zz)+h,zz],w,paint);
    };
    const tip=side*(half-.025);
    if(depth>.43)line(tip,.01,tip,depth,.104,.084,'#beab91');
    if(half-gap>.16&&depth>.21){
      line(tip,depth,side*gap,depth,.1,.074,'#d4b99a');
      line(tip,depth,side*gap,depth,.188,.016,'#6b7067');
      for(const u of [tip,side*gap]){
        const [x,z]=at(u,depth);
        art.box(x,z,.066,.069,.18,art.floor(x,z)+.048,'#ead4ac',Math.PI/2-turn);
        art.box(x,z,.07,.07,.026,art.floor(x,z)+.228,'#ffe1af',Math.PI/2-turn,'lamp');
      }
    }
    if(half>.47&&depth>.39){
      const strip=trees?.27:.19;
      const u=side*(half-strip);
      art.grade(lot(u,tip,.05,depth-.055),.071,'#729353');
      const count=Math.max(1,Math.floor(depth/(trees?.46:.75)));
      for(let i=0;i<count;i++){
        const [x,z]=at((u+tip)/2,.18+(depth-.32)*(i+.5)/count);
        if(depth>.72&&half>.64)art.tree(x,z,trees?.69:.56,i%2?'#497e4a':'#336e4b',style==='pleats'||style==='pavilion');
        else art.cylinder(x,z,.064,.117,art.floor(x,z)+.07,'#597d43',7,.043);
      }
    }
    if(half>.9&&depth>1.05&&!trees){
      for(let i=0;i<Math.min(5,Math.floor((half-.53)/.267));i++){
        const u=side*(.42+i*.267);
        const [x,z]=at(u,depth-.35);
        art.parkVehicle('car',x,z,turn,.384,.063,['#e9e2d5','#54616d','#943c36'][i%3]);
        line(u+side*.127,depth-.61,u+side*.127,depth-.102,.068,.012,'#fff1c8');
      }
    }
  }
}

function roof(art:SiteArt,p:Ring,y:number,id:Place){
  const {style}=index[id];
  const f=frame(p);
  if(p.length===4&&(style==='pavilion'||id==='sapphire-function-palace')){
    const red=id==='sapphire-function-palace';
    const [a,b,c]=p;
    const cross=(u:number)=>p.map(([x,z],i)=>{
      const [xx,zz]=p[(i+1)%4];
      return [x+(xx-x)*u,y+.004,z+(zz-z)*u] as [number,number,number];
    });
    const j=Math.hypot(a[0]-b[0],a[1]-b[1])<Math.hypot(b[0]-c[0],b[1]-c[1])?0:1;
    const ends=cross(0),ridges=cross(.5);
    const rise=Math.min(.21,.06*f.d);
    for(const k of [j,j+2]){
      const u=ends[k],v=ends[(k+1)%4],r=ridges[k];
      r[1]+=rise;
      art.surface([u,r,v],red?'#ab7867':'#dbd6c9');
    }
    for(const k of [j,j+2]){
      const u=ends[k],v=ends[(k+3)%4],r=ridges[k],s=ridges[(k+2)%4];
      art.surface([u,v,s,r],red?(k===j?'#955f51':'#855044'):(k===j?'#e3ded2':'#b9bfbb'));
      for(let i=1;i<13;i++){
        const t=i/13;
        art.beam([u[0]+(v[0]-u[0])*t,y+.006,u[2]+(v[2]-u[2])*t],
          [r[0]+(s[0]-r[0])*t,r[1]+.002,r[2]+(s[2]-r[2])*t],.012,red?'#bc8a77':'#eae3d9');
      }
    }
    return;
  }
  roofEdge(art,p,y+.015,'#eee5d2',.047);
  if(style==='solar'){
    for(let i=0;i<8;i++)for(const side of [-1,1]){
      art.box(...f.at((i-3.5)*f.w*.096,side*f.d*.19),f.w*.082,f.d*.34,.05,y,'#516779',f.angle,'metal');
    }
  }else if(p.length===4&&f.d>.79){
    equipment(art,f,-f.w*.21,0,.285,.189,y,.088);
    const [x,z]=f.at(f.w*.22,.074);
    art.cylinder(x,z,.083,.127,y,'#677174',10);
    art.cylinder(x,z,.086,.017,y+.125,'#384b55',10);
  }
}

function porch(art:SiteArt,face:Wall,plan:Plan,y:number,style:string,trim:string){
  const {t,half,depth}=plan;
  const angle=Math.atan2(face.nx,face.nz);
  const out=Math.min(depth*.61,style==='pleats'?.48:style==='club'?.28:.227);
  const w=Math.min(half*.76,style==='pleats'?1.18:.54)/face.length;
  const a=Math.min(.173/face.length,w*.72);
  face.ledge(t-a,t+a,y,y+.298,.027,'#384e59');
  for(const side of [-1,1]){
    const mid=t+side*a*.5;
    face.panel(mid-a*.446,mid+a*.446,y+.021,y+.277,'#6697a1','glass',.031);
    const [x,,z]=face.point(t+side*w*.89,y,out-.028);
    art.cylinder(x,z,.021,.375,y-.052,'#ebddc5',8,.021);
  }
  face.ledge(t-w,t+w,y+.315,y+.345,out,trim);
  face.panel(t-w*.94,t+w*.94,y+.321,y+.332,'#ffd398','lamp',out+.003);
  if(style==='bank'||style==='post'){
    const width=Math.min(.7,face.length*.75);
    face.ledge(t-width*.5/face.length,t+width*.5/face.length,y+.36,y+.536,.042,'#f5f1e8');
    facadeMark(face,style==='post'?'INDIA POST':'BANK OF INDIA',t,y+.448,width*.93,.148,.048,'#ffffff',true,style==='post'?'POST EMBLEM':'BANK OF INDIA');
  }
  if(style==='pleats'){
    for(let i=-11;i<=11;i++){
      art.beam(face.point(t+i*w/11,y+.385,.025),face.point(t-i*w/11,y+.385,out),.034,i%2?'#ae784d':'#e3bc82');
    }
  }
  const [x,,z]=face.point(t,y,out*.55);
  art.box(x,z,.116,.061,.022,y+.303,'#fff2ce',angle,'lamp');
  art.glow(x,z,y+.289,1.15,2.7);
}

// Road No. 36. The club occupies the fourth floor above the commercial
// podium, with a planted balcony looking out over the elevated metro line.
function rage(art:SiteArt,faces:Wall[],y:number,h:number){
  const front=faces[0];
  const deck=y+1.44;
  for(const face of faces){
    const bays=Math.max(1,Math.round(face.length/.26));
    face.panel(0,1,y,y+h,'#453c3c','metal',.008);
    for(let i=0;i<bays;i++){
      for(let floor=0;floor<4;floor++){
        const low=y+.36*floor;
        face.panel((i+.033)/bays,(i+.967)/bays,low+.045,low+.318,
          floor===0?'#254050':'#526774','glass',.015);
      }
      face.panel((i+.047)/bays,(i+.953)/bays,deck+.034,y+h-.126,'#302a43','glass',.019);
    }
    for(let i=1;i<=4;i++)face.ledge(0,1,y+.36*i-.043,y+.36*i,.036,'#b0a598');
    face.ledge(0,1,y+h-.126,y+h,.041,'#24222b');
    face.panel(0,1,y+h-.121,y+h-.111,'#ef5593','lamp',.046);
  }
  front.ledge(.018,.982,deck-.06,deck+.005,.285,'#342c35');
  front.panel(.02,.98,deck+.007,deck+.101,'#527680','glass',.276);
  front.ledge(.02,.98,deck+.101,deck+.114,.282,'#bf9566');
  front.ledge(.014,.986,y+h-.128,y+h+.003,.272,'#28212e');
  facadeMark(front,'RAGE',.5,y+h-.029,.61,.108,.287,'#ffdfab',true,null);
  facadeMark(front,'CLUB & KITCHEN',.5,y+h-.104,.504,.038,.289,'#fff1cf',true,null);
  for(let i=0;i<9;i++){
    const t=(i+.5)/9;
    art.surface([front.point(t-.044,deck+.183,.026),front.point(t-.035,deck+.183,.026),
      front.point(t+.044,deck+.415,.026),front.point(t+.035,deck+.415,.026)],
      i%2?'#bf6cca':'#ec528b','accent-lamp');
    if(i%2===0){
      const [x,,z]=front.point(t,deck,.153);
      art.cylinder(x,z,.006,.09,deck+.347,'#4c3e37',6);
      art.cylinder(x,z,.037,.047,deck+.307,'#ffbd70',8,.021,'lamp');
      art.cylinder(x,z,.046,.07,deck+.008,'#ac7061',8,.055);
      art.cylinder(x,z,.06,.103,deck+.075,'#487644',8,.022);
    }
  }
  for(const t of [.025,.975]){
    const [x,,z]=front.point(t,y,.246);
    art.cylinder(x,z,.022,.45,deck,'#af865d',8);
  }
  const [x,,z]=front.point(.5,y,.14);
  art.glow(x,z,deck+.32,1.6,2.45);
}

function* build(art:SiteArt,id:Place){
  const plan=plans[id],p=plan.p as Ring;
  const {height:h,style}=index[id];
  const y=art.floor(...middle(p))+.061;
  const base=Math.min(y,...p.map(a=>art.floor(...a)))-.085;
  const arc=style==='arcade'||style==='regency';
  const trim=({clinic:'#197d85',post:'#bb333e',public:'#344973',club:'#395649',market:'#964d44',bank:'#225b92',
    hotel:'#785641',library:'#546f64',civic:'#946652',modern:'#555f66',regency:'#aa804d'} as Record<string,string>)[style]??'#967254';
  const paint=arc?'#ead6b7':style==='clinic'?'#f5f4e9':style==='club'?'#c4b08e':'#e7e0cf';
  art.prism(p,base,y+h-base,paint,'#d1c8b6');
  const faces=walls(art,p),front=faces[0];
  court(art,front,plan,style);
  roof(art,p,y+h,id);
  yield;
  if(id==='rage-club-kitchen'){
    rage(art,faces,y,h);
    porch(art,front,plan,y,style,'#39333e');
    return;
  }
  const stories=arc||style==='pavilion'||style==='modern'||style==='pleats'?1:Math.max(1,Math.round(h/.366));
  for(const face of faces){
    if(face.length<.29)continue;
    const count=Math.max(1,Math.round(face.length/(arc?.48:.37)));
    const angle=Math.atan2(face.nx,face.nz);
    face.ledge(.005,.995,y+h-.071,y+h-.029,.031,trim);
    for(let floor=0;floor<stories;floor++){
      const bottom=y+floor*h/stories,step=h/stories;
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        if(face===front&&floor===0&&Math.abs(t-plan.t)*face.length<.325)continue;
        const wide=style==='modern'||style==='market'||style==='bank';
        const w=(wide?.468:.343)/count;
        if(arc&&face===front){
          const [x,,z]=face.point(t,y,.014);
          art.arch(x,z,y+.036,w*face.length*2.13,h*.74,angle,'#926947',false);
          const [a,,b]=face.point(t,y,.022);
          art.arch(a,b,y+.056,w*face.length*1.82,h*.687,angle,'#476267',false,'glass');
          face.ledge(t-w,t+w,y+.046,y+.086,.043,'#fff1d4');
        }else{
          if(face===front&&(style==='bank'||style==='post')&&floor===1&&Math.abs(t-plan.t)*face.length<.49)continue;
          const low=bottom+step*(wide?.12:style==='pavilion'?.5:.29);
          const high=bottom+step*.79;
          face.panel(t-w,t+w,low,high,wide?'#426477':'#53737a','glass');
          face.panel(t-.008/face.length,t+.008/face.length,low,high,'#ddd7c7','metal',.016);
          face.ledge(t-w,t+w,high,high+.018,.041,paint);
        }
      }
    }
    if(face===front)for(let j=0;j<=count;j+=2){
      const t=Math.max(.015,Math.min(.985,j/count));
      if(Math.abs(t-plan.t)*face.length<(style==='bank'||style==='post'?.39:.31))continue;
      face.ledge(t-.013/face.length,t+.013/face.length,y,y+h-.071,.043,arc?'#fff1d2':trim);
    }
  }
  if(id==='srinivasa-function-hall'){
    const t=plan.t;
    front.ledge(t-.181,t+.181,y+.356,y+.615,.065,'#774539');
    front.panel(t-.179,t+.179,y+.37,y+.6,'#542f35','metal',.07);
    for(let j=-5;j<=5;j++){
      const mid=t+j*.029;
      front.panel(mid-.0018,mid+.0018,y+.398,y+.564,'#e6c08b','metal',.074);
      front.panel(mid-.008,mid+.008,y+.472,y+.501,'#ffdca0','lamp',.076);
    }
    for(const side of [-1,1])for(let j=0;j<4;j++){
      const x=t+side*(.188+.009*j);
      front.ledge(x-.002,x+.002,y+.07,y+.627,.057,'#dbb67f');
    }
  }
  porch(art,front,plan,y,style,trim);
}

export const localHallBuilders:Record<LocalHallKey,(art:SiteArt)=>Generator>=Object.fromEntries(
  (Object.keys(plans) as Place[]).map(id=>['local-hall:'+id,(art:SiteArt)=>build(art,id)])
);
