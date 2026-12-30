import {facadeMark,namedMark,type Wall, walls} from './hitec-facade';
import type {Point3, Ring, SiteArt} from './site-model-kit';

// Metres in the longitudinal bike plane. The MT-15's 1.325 m wheelbase
// and the R15's 1.325 m wheelbase use the same jig. Yellow USD forks,
// the raised pillion, screens and side panels distinguish the silhouettes.
// https://www.yamaha-motor-india.com/theme/v4/pdfs/brochure/MT-15_Brochure%202025_July.pdf
type Shape='r15'|'mt15'|'commuter';
type Profile=[number,number][];
export function displayBike(art:SiteArt,x:number,z:number,base:number,turn:number,shape:Shape,paint:string){
  const c=Math.cos(turn)*.1,s=Math.sin(turn)*.1;
  const pt=(a:number,h:number,v=0):Point3=>[x+c*a+s*v,base+h*.1,z-s*a+c*v];
  const dark='#202433',alloy='#c3ccd3',rubber='#121622';
  const sport=shape==='r15',basic=shape==='commuter';
  const rim=basic?'#a4adb4':sport?'#2659df':'#13aebe';
  const bar=(a:Point3,b:Point3,w:number,tint:string)=>art.beam(a,b,w*.1,tint);
  // Extrude small convex body panels into the site's existing colour batch.
  function fairing(points:Profile,width:number,tint:string){
    const left=points.map(([a,h])=>pt(a,h,-width)),right=points.map(([a,h])=>pt(a,h,width));
    art.surfaces([left.slice().reverse(),right,...left.map((p,i)=>{
      const j=(i+1)%left.length;
      return [p,left[j],right[j],right[i]];
    })],tint);
  }
  for(const a of [-.6625,.6625]){
    const ring=(r:number,v:number)=>Array.from({length:14},(_,i)=>{
      const b=i*Math.PI/7;
      return pt(a+Math.cos(b)*r,.31+Math.sin(b)*r,v);
    });
    const tyre:Point3[][]=[],band:Point3[][]=[];
    for(const side of [-1,1]){
      const outside=ring(.31,0),edge=ring(.283,.061*side),inner=ring(.222,.052*side),lip=ring(.197,.047*side);
      const hub=pt(a,.31,.051*side),disc=ring(.093,.055*side);
      for(let i=0;i<14;i++){
        const j=(i+1)%14;
        tyre.push([outside[i],edge[i],edge[j],outside[j]],[edge[i],inner[i],inner[j],edge[j]]);
        band.push([inner[i],lip[i],lip[j],inner[j]]);
        if(i%2===0)band.push([hub,lip[i],lip[j]]);
        if(!i)art.surface(disc,alloy);
      }
    }
    art.surfaces(tyre,rubber);art.surfaces(band,rim);
    for(const side of [-.096,.096]){
      if(a>0)bar(pt(a,.31,side),pt(.417,.931,side),.056,basic?alloy:'#e9b440');
      else bar(pt(a,.31,side),pt(-.01,.42,side),.072,dark);
    }
  }
  fairing([[-.27,.26],[.173,.215],[.303,.514],[.184,.711],[-.281,.646]],.151,'#414959');
  fairing([[-.94,.866],[-.24,.698],[.03,.768],[-.049,.837],[-.86,.972]],.137,dark);
  fairing([[-.177,.759],[.169,.688],[.416,.811],[.256,.99],[.036,.96]],.211,paint);
  fairing([[-.96,.886],[-.55,.676],[-.29,.738],[-.688,.866]],.123,paint);
  fairing([[-.86,.344],[-.255,.231],[-.212,.314],[-.803,.48]],.088,alloy);
  if(sport){
    fairing([[-.269,.238],[.24,.212],[.425,.661],[.065,.8],[-.248,.539]],.19,paint);
    fairing([[.287,.837],[.779,.864],[.723,.98],[.491,1.023]],.181,paint);
    fairing([[.43,1.01],[.717,.986],[.369,1.159]],.12,'#375069');
    for(const side of [-.192,.192])
      art.surface([pt(-.18,.38,side),pt(.362,.645,side),pt(.271,.51,side)],'#f0f3fa');
  }else{
    fairing([[.435,.658],[.633,.72],[.639,.891],[.465,.919]],.143,dark);
    bar(pt(.35,.66),pt(-.25,.41),.052,paint);
  }
  bar(pt(.385,.951,-.306),pt(.385,.951,.306),.048,dark);
  for(const side of [-1,1]){
    bar(pt(.4,.96,.21*side),pt(.422,1.095,.275*side),.021,alloy);
    bar(pt(.391,1.097,.27*side),pt(.468,1.11,.31*side),.051,dark);
  }
  bar(pt(-.929,.89,-.09),pt(-.929,.89,.09),.046,'#ff3631');
  const u=sport?.754:.643,h=sport?.934:.796;
  bar(pt(u,h,-.1),pt(u,h,.1),.051,'#fff5c2');
}

// Recess the display into the ground floor instead of projecting bikes out
// over the pavement. The solid upper prism starts at the lintel.
export function bikeGallery(f:Wall,floor:number,lintel:number,brand:'YAMAHA'|'HERO MOTOCORP'|'RAAM HONDA'){
  const art=f.art,yamaha=brand==='YAMAHA',tone=yamaha?'#1e388e':'#bc222b';
  const turn=Math.atan2(f.nx,f.nz),back=-.337;
  const box=(t:number,d:number,w:number,depth:number,lo:number,h:number,col:string,light=false)=>{
    const [x,,z]=f.point(t,0,d);
    art.box(x,z,w,depth,h,lo,col,turn,light?'lamp':'solid');
  };
  const cap=lintel-floor,signH=Math.min(.164,cap*.312),head=lintel-signH;
  const pane=(a:number,b:number,d:number,low:number,hi:number,col:string,glass=false)=>
    art.surface([f.point(a,low,d),f.point(b,low,d),f.point(b,hi,d),f.point(a,hi,d)],col,glass?'roof-glazing':'solid');
  const bays=f.length>3?7:f.length>1.8?5:3;
  const entrance=Math.floor(bays/2),width=f.length/bays;
  pane(0,1,back,floor,head,'#34445c');
  pane(0,1,back+.002,floor+.085,head-.04,tone);
  for(const t of [0,1]){
    art.surface([f.point(t,floor),f.point(t,floor,back),f.point(t,head,back),f.point(t,head)],'#b3c2cd');
  }
  box(.5,-.153,f.length,.357,floor-.018,.021,'#d7dfe2');
  box(.5,-.123,f.length,.421,head-.01,.014,'#e2e6eb');
  box(.5,-.031,f.length,.156,head,signH,'#faf9f5');
  box(.5,.052,f.length,.017,head,.014,tone);
  if(brand==='RAAM HONDA')namedMark(f,'RAAM CREST',brand,.5,head+signH*.54,Math.min(f.length*.92,1.18),signH*.81,.065,tone);
  else facadeMark(f,brand,.5,head+signH*.54,Math.min(1.25,f.length*.88),signH*.775,.064,'#c93436');
  box(.5,.039,f.length,.048,lintel-.009,.011,tone);
  for(let j=0;j<=bays;j++){
    const t=j/bays,edge=j===0||j===bays;
    box(t,.009,edge?.033:.011,.024,floor,head-floor,edge?tone:'#98afba');
    if(j===bays)break;
    const at=(j+.5)/bays;
    box(at,-.068,width*.66,.031,head-.017,.007,'#fff1cd',true);
    if(j===entrance){
      for(const sign of [-1,1]){
        const u=at+sign*.415/bays;
        pane(u-.076/bays,u+.076/bays,.007,floor,head,'#c0e0f3',true);
        box(at+sign*.34/bays,.024,.009,.013,floor+.082,.077,'#eeeae3');
      }
      box(at,.058,width*.76,.092,floor-.027,.029,'#808992');
      box(at,-.076,width*.67,.158,floor+.003,.002,'#344468');
      continue;
    }
    pane(t,(j+1)/bays,.006,floor+.018,head,'#bedbe7',true);
    box(at,.015,width,.026,floor,.017,tone);
    box(at,-.133,width*.86,.207,floor+.003,.014,'#e2ddd5',true);
    box(at,-.026,width*.86,.005,floor+.006,.007,'#d1efff',true);
    const n=width>.55?2:1;
    for(let i=0;i<n;i++){
      const k=j+i,model=yamaha?(k%3===0?'r15':'mt15'):'commuter';
      const [x,,z]=f.point((j+(i+.5)/n)/bays,0,-.098);
      displayBike(art,x,z,floor+.017,turn+(j<entrance?-.384:Math.PI+.384),
        model,yamaha?['#1a48e2','#f1f3fc','#13acbb','#324bb5'][k%4]:k%2?'#cc292f':'#232c43');
    }
  }
}

export function galleryShell(art:SiteArt,shape:Ring,front:number,bottom:number,y:number,lintel:number,top:number,tone:string,roof:string){
  art.prism(shape,bottom,y-bottom-.018,tone,'#9ca4ad');
  art.prism(shape,lintel,top-lintel,tone,roof);
  for(const [i,f] of walls(art,shape).entries()){
    if(i!==front)f.panel(0,1,y-.018,lintel,tone,'solid',0);
  }
}
