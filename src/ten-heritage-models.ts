import { doorOn,flutedColumn,gable,wideSteps,yard,type Yard } from './heritage-district-kit';
import { edgeFacing,poleLight,roofEdge,walls,word,type Wall } from './hitec-facade';
import { oval,type Ring,type SiteArt } from './site-model-kit';
import { balkampetTemple } from './balkampet-model';
import { numaish } from './numaish-model';
import type { SiteSurvey } from './heritage-site-models';
import type { TenHeritageKey } from './ten-heritage-places';
export { tenHeritageSurvey } from './ten-heritage-survey';
export { createTenHeritageActivity } from './ten-heritage-activity';

type Builder = (art:SiteArt,survey:SiteSurvey)=>Generator<void,void,unknown>;
const pale='#e3dcc3',ivory='#ede5ce',recess='#59574b';
const pi=Math.PI;

function slab(art:SiteArt,polygon:Ring,top:number,body:string,roof=body){
  const low=Math.min(...polygon.map(([x,z])=>art.floor(x,z)))-.055;
  art.prism(polygon,low,Math.max(.005,top-low),body,roof);
}

function faceWindow(art:SiteArt,face:Wall,t:number,y:number,w:number,h:number,pointed=false){
  doorOn(art,face,t,y,w,h,ivory,recess,pointed?'pointed':'round');
  const [x,,z]=face.point(t,y+.043,.076);
  art.arch(x,z,y+.043,w*.62,h*.67,Math.atan2(face.nx,face.nz),'#da9f64',pointed,'window-light');
}

function openArch(art:SiteArt,q:Yard,u:number,v:number,y:number,w:number,h:number,thick:number,color:string,pointed=false){
  const profile=(i:number,r:number,center:number,depth:number)=>{
    const t=i/14*pi;
    const x=Math.cos(t)*r;
    const height=Math.sin(t)*(pointed?.86+.14*Math.sin(t):1);
    return q.point(u+x,v+depth,y+center+height*h*(r/(w*.5)));
  };
  const spring=h*.60,depth=.064;
  for(const side of [-1,1])q.box(u+side*(w/2+thick/2),v,thick,depth,spring,y,color);
  for(let i=0;i<14;i++){
    for(const edge of [-depth/2,depth/2]){
      art.surface([profile(i,w/2,spring,edge),profile(i+1,w/2,spring,edge),
        profile(i+1,w/2+thick,spring,edge),profile(i,w/2+thick,spring,edge)],color);
    }
    art.surface([profile(i,w/2,spring,-depth/2),profile(i+1,w/2,spring,-depth/2),
      profile(i+1,w/2,spring,depth/2),profile(i,w/2,spring,depth/2)],color);
  }
}

function ballast(art:SiteArt,face:Wall,y:number,color:string,spacing=.14){
  face.ledge(0,1,y,y+.033,.04,color);
  const count=Math.ceil(face.length/spacing);
  for(let i=0;i<count;i++){
    const [x,,z]=face.point((i+.5)/count,y,.03);
    art.profile(x,z,y,[[.025,0],[.018,.04],[.014,.06],[.023,.107],[.014,.137]],color,6);
  }
  face.ledge(0,1,y+.139,y+.164,.043,color);
}

function pediment(art:SiteArt,q:Yard,u:number,v:number,base:number,width:number,color:string) {
  const a=q.point(u-width*.5,v,base),b=q.point(u+width*.5,v,base),c=q.point(u,v,base+width*.18);
  art.surface([a,b,c],color);
  const facing=v>0?1:-1;
  art.beam(q.point(u-width*.53,v+facing*.02,base),q.point(u+width*.53,v+facing*.02,base),.033,ivory);
  art.beam(a,c,.026,ivory);
  art.beam(c,b,.026,ivory);
}

function* paigahPalace(art:SiteArt) {
  const q=yard(art,116.70,-391.47,.106),gy=q.grade(0,0);
  const stone='#cdb892', fresco='#d9c29b', trim='#eee4cb', foundation='#a78169', roofing='#aaa692';
  const core=q.rectangle(.10,-.04,5.03,3.56);
  const plinth=gy+.15,top=plinth+1.43;
  const court=q.rectangle(-.20,-.43,1.52,1.22);
  slab(art,core,plinth,foundation);
  art.prism(core,plinth,1.43,stone,roofing,[court]);
  art.grade(court,.022,'#b1a98c');
  for(const d of [-.18,.21]){
    q.box(-.2,-.43+d,.65,.027,.01,gy+.035,'#9b8d74');
  }
  const faces=walls(art,core);
  const [px,pz]=q.at(0,1),[ox,oz]=q.at(0,0);
  const front=edgeFacing(faces,px-ox,pz-oz);
  for(const face of faces){
    face.ledge(0,1,plinth+.64,plinth+.69,.05,trim);
    face.ledge(0,1,top-.102,top-.048,.06,trim);
    face.ledge(0,1,top-.04,top+.025,.075,trim);
    ballast(art,face,top+.031,trim,.104);
    const count=face.length>4?7:5;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      if(face===front&&i===2)continue;
      const outer=i===0||i===count-1;
      for(const floor of [0,1]){
        const y=plinth+floor*.708+.105;
        faceWindow(art,face,t,y,outer?.27:.38,outer?.394:.46);
        if(outer){
          const [x,,z]=face.point(t,y,.033);
          pediment(art,yard(art,x,z,-Math.atan2(face.nx,face.nz)),0,.017,y+.42,.42,trim);
        }else{
          for(const tx of [-.233,.233]){
            const [x,,z]=face.point(t+tx/face.length,y,.07);
            flutedColumn(art,x,z,y,.47,.038,trim,trim);
          }
        }
      }
    }
  }
  q.box(.1,-.635,2.42,.69,.11,top,'#bab09a');
  q.box(.275,-.64,.452,.48,.18,top+.109,'#cfc1a3');
  q.box(.27,-.635,.453,.49,.046,top+.289,'#9c9f9b');
  yield;

  // A freestanding three-bay portico leaves the shaded drive visibly open.
  const p=yard(art,115.62,-389.04,.106),y=p.grade(0,0)+.117;
  const vFront=.64;
  for(const u of [-.87,.87]){
    for(const v of [-.52,.65])flutedColumn(art,...p.at(u,v),y,.88,.065,trim,ivory);
  }
  for(const u of [-.87,.87]){
    const side=yard(art,...p.at(u,0),p.turn+pi*.5);
    openArch(art,side,0,0,y+.04,.94,.37,.083,fresco);
    flutedColumn(art,...p.at(u,0),y,.77,.045,trim);
  }
  openArch(art,p,0,vFront,y+.025,1.65,.44,.091,trim);
  p.box(0,0,1.91,1.47,.12,y+.939,fresco);
  p.box(0,0,2.02,1.56,.056,y+1.048,trim);
  for(const face of walls(art,p.rectangle(0,0,1.95,1.47)))ballast(art,face,y+1.11,trim,.113);
  wideSteps(art,p,0,.78,1.71,.106,.46,y-.112,foundation,5);
  for(const u of [-.82,.81]) art.uplight(...p.at(u,.84),2.9,11);

  const f=yard(art,116.94,-387.30,.10),ground=f.grade(0,0);
  art.grade(oval(...f.at(0,0),.86,.58,24,f.angle),.014,'#8e9a64');
  art.cylinder(...f.at(0,0),.43,.065,ground+.014,foundation,24);
  art.cylinder(...f.at(0,0),.395,.046,ground+.063,'#83a7a3',24);
  art.profile(...f.at(0,0),ground+.11,[[.096,0],[.061,.097],[.147,.146],[.137,.162],[.055,.179],[.045,.26],[.097,.304],[.10,.322]],trim,16);
  for(const u of [-.61,.61]){
    for(const v of [-.19,.19]){
      const [x,z]=f.at(u,v);
      art.ellipsoid(x,z,f.grade(u,v)+.095,.167,.092,.076,'#738953');
    }
  }
  for(const [u,v] of [[-1.19,-.72],[1.15,-.46]] as const){
    art.tree(...f.at(u,v),.62,'#849264',true);
  }
}

function grille(art:SiteArt,face:Wall,t:number,y:number,width:number,height:number){
  // Diamond lattice remains legible in the oblique camera without a texture.
  const cells=5;
  for(let i=0;i<cells;i++){
    const u=-width*.5+(i+.5)*width/cells;
    for(let j=0;j<5;j++){
      if(j===4&&(i===0||i===cells-1)) continue;
      const base=y+j*height/5,mid=base+height*.1,r=width*.46/cells;
      const p=(dx:number,dy:number)=>face.point(t+(u+dx)/face.length,mid+dy,.096);
      const a=p(0,-height*.082),b=p(r,0),c=p(0,height*.082),d=p(-r,0);
      for(const [from,to] of [[a,b],[b,c],[c,d],[d,a]] as const)art.beam(from,to,.007,'#c7bca4');
    }
  }
}

function* goshamahalBaradari(art:SiteArt,survey:SiteSurvey){
  const body=survey.shapes?.[0];
  if(!body)return;
  const q=yard(art,56.45,253.59,.148);
  const y=q.grade(0,0)+.094,stone='#cbbc9e',trim='#e4d9bd',roof='#a7a396';
  slab(art,body,y,'#a79980');
  art.prism(body,y,1.08,stone,roof);
  art.prism(q.rectangle(0,0,2.38,3.34),y+1.08,.087,trim,roof);
  roofEdge(art,q.rectangle(0,0,2.38,3.34),y+1.162,trim,.061);
  for(const u of [-1.08,1.08])for(const v of [-1.50,0,1.50])q.box(u,v,.024,.024,.117,y+1.159,'#6b746d');
  gable(art,q,0,0,2.47,3.42,y+1.253,.078,'#858a83','#727a75');
  let faces=walls(art,body);
  const street=edgeFacing(faces,.08,-1);
  const southern=edgeFacing(faces,0,1);
  for(const face of faces){
    face.ledge(0,1,y+.072,y+.107,.041,trim);
    face.ledge(0,1,y+.55,y+.586,.036,trim);
    face.ledge(0,1,y+1.018,y+1.058,.061,trim);
    if(face===street||face===southern)continue;
    for(const [i,t] of [.21,.49,.77].entries()){
      for(const level of [0,1])faceWindow(art,face,t,y+.13+level*.46,.20,.32,i%2===0);
    }
  }
  for(const t of [.19,.50,.81]){
    const w=t===.5?.52:.43;
    doorOn(art,southern,t,y+.20,w,.75,trim,recess,'scallop');
    grille(art,southern,t,y+.46,w*.60,.34);
    if(t===.5){
      const [x,,z]=southern.point(t,y+.83,.091);
      art.arch(x,z,y+.82,.13,.085,Math.atan2(southern.nx,southern.nz),'#bb9c63');
    }
  }
  const bay=q.rectangle(.09,-1.53,1.45,.28).map(([x,z],i)=>{
    return [x+(i===0?.20:i===1?-.20:0),z] as [number,number];
  });
  art.prism(bay,y,1.074,'#c8b89b','#b0aa94');
  roofEdge(art,bay,y+1.07,trim,.053);
  faces=walls(art,bay);
  const port=edgeFacing(faces,.12,-1);
  for(const t of [.28,.72]){
    doorOn(art,port,t,y+.18,.43,.73,trim,'#6e6e5d','scallop');
    grille(art,port,t,y+.28,.28,.47);
  }
  port.ledge(.24,.78,y+.943,y+1.01,.037,trim);
  yield;

  const back=q.rectangle(-.05,1.92,2.14,.57);
  slab(art,back,y+.044,'#b4a98e','#bfb192');
  const steps=yard(art,...q.at(-.05,2.30),q.turn);
  wideSteps(art,steps,0,0,1.62,.098,.241,y-.094,trim,5);
  for(const u of [-1.085,1.08]){
    q.box(u,1.92,.06,.55,.24,y+.04,stone);
    q.box(u,1.92,.093,.56,.037,y+.267,trim);
  }
  art.path([q.at(0,2.12),q.at(-.04,2.78),q.at(-.07,3.18)],.92,.048,'#b9aa91');
  for(const side of [-1,1]){
    const u=side*1.12,v=2.76,base=q.grade(u,v),iron='#685f50';
    q.box(u,v,1.06,.124,.259,base-.055,'#dbd6c5');
    q.box(u,v,1.10,.163,.048,base+.199,'#eee7d7');
    q.box(side*.57,v,.22,.198,.30,base-.053,'#e3ddd0');
    q.box(side*.57,v,.246,.229,.041,base+.239,'#ebe5d6');
    for(let panel=0;panel<5;panel++){
      const x=side*(.50-panel*.068),p=2.76-panel*.045;
      const h=.207+Math.sin(panel*.66)*.043;
      q.box(x,p,.052,.027,h,q.grade(x,p)+.017,panel%2?'#8d7b62':iron);
    }
    const plate=walls(art,q.rectangle(u,v,1.06,.124));
    const front=edgeFacing(plate,-.15,1);
    if(side===1){
      front.panel(.086,.45,base+.072,base+.177,'#536f8b','solid',.007);
      for(let line=0;line<3;line++)front.panel(.116,.40,base+.091+line*.024,base+.098+line*.024,'#c8c7b7','solid',.009);
    }
  }
  for(const u of [-.83,.85]){
    art.uplight(...q.at(u,-1.64),2.1,6.6);
    art.uplight(...q.at(u,1.91),2.2,6.9);
  }
}

export const tenHeritageBuilders:Record<TenHeritageKey,Builder> = {
  'ten-heritage:numaish':numaish,
  'ten-heritage:paigah-palace':paigahPalace,
  'ten-heritage:goshamahal-baradari':goshamahalBaradari,
  'ten-heritage:balkampet-temple':balkampetTemple,
};



