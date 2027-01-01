import { doorOn,flutedColumn,gable,wideSteps,yard,type Yard } from './heritage-district-kit';
import { border,grove,perimeter } from './greenlands-grounds';
import { shrub } from './alwal-scenery';
import { facadeMark,poleLight,edgeFacing,roofEdge,walls,type Wall } from './hitec-facade';
import { oval,type Ring,type SiteArt } from './site-model-kit';
import { balkampetTemple } from './balkampet-model';
import { numaish } from './numaish-model';
import type { SiteSurvey } from './heritage-site-models';
import type { TenHeritageKey } from './ten-heritage-places';
export { tenHeritageSurvey } from './ten-heritage-survey';
export { createTenHeritageActivity } from './ten-heritage-activity';

type Builder = (art:SiteArt,survey:SiteSurvey)=>Generator<void,void,unknown>;
const ivory='#ede5ce',recess='#59574b';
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

// Two distinct gardens meet the carriage court. Keep the Patigadda
// approach open all the way from the east gates to the portico.
function* palaceGrounds(art:SiteArt){
  const stone='#f4ecd9',paving='#d8bfa5',slate='#927960';
  const edge:Ring=[[104.55,-394.08],[109.2,-394.03],[112.28,-393.85],[112.68,-394.15],
    [117.34,-393.82],[117.53,-393.37],[121.68,-392.91],[121.33,-389.06],[121.04,-386.2],
    [120.95,-383.98],[116.5,-383.84],[113.4,-384.04],[108.03,-384.84],[106.9,-385.98],[104.12,-386.17],
    [104.17,-387.27],[104.25,-388.11]];
  art.grade(edge,.026,paving);
  perimeter(art,edge,[7,15],stone);
  art.grade([[121.33,-389.06],[123.21,-388.86],[122.79,-386.09],[121.04,-386.2]],.031,paving);
  art.path([[121.17,-387.64],[123.75,-387.91]],.78,.046,paving);
  for(const [x,z] of [[122.84,-388.61],[122.59,-386.38]]){
    art.tree(x,z,.88,'#61944e',true);
    border(art,[[x-.98,z-.09],[x-.3,z-.03]],.176);
  }
  art.path([[103.49,-387.72],[104.79,-387.63],[105.05,-386.19]],.53,.046,paving);

  const gate=yard(art,121.185,-387.63,-1.47);
  const base=gate.grade(0,0)+.047;
  gate.box(0,0,1.43,.107,.515,base,stone);
  for(const side of [-1,1]){
    gate.box(side*1.387,0,.164,.097,.49,base,stone);
    gate.box(side*1.39,0,.18,.126,.026,base+.49,'#dfd1ae');
  }
  ballast(art,walls(art,gate.rectangle(0,0,1.43,.107))[2],base+.515,stone,.092);
  const plaque=walls(art,gate.rectangle(0,0,1.43,.107))[2];
  facadeMark(plaque,'Paigah Palace',.5,base+.296,1.19,.159,.015,'#61412c',false);
  for(const u of [-1,1]){
    openArch(art,gate,u,0,base,.511,.435,.084,stone);
    gate.box(u,0,.747,.179,.053,base+.696,stone);
    gate.box(u,0,.81,.225,.029,base+.747,'#d2c7a7');
    for(const v of [-.28,.28]){
      const a=u+v;
      gate.box(a,0,.093,.157,.7,base,stone);
      for(const offset of [-.052,.052])gate.box(a+offset,0,.023,.093,.159,base+.775,stone);
      art.profile(...gate.at(a,0),base+.932,[[.09,0],[.074,.047],[.02,.094],[.009,.14]],stone,10);
    }
    for(const side of [-.21,.21])gate.box(u+side,0,.047,.091,.084,base+.772,stone);
    for(let i=-2;i<=2;i++)gate.box(u+i*.065,0,.022,.04,.075,base+.772,stone);
    gate.box(u,0,.415,.06,.018,base+.85,stone);
    if(u>0)for(let j=-6;j<=6;j++)gate.box(u+j*.036,0,.013,.023,.418,base,'#493c36');
    art.uplight(...gate.at(u*.62,.13),1.2,5);
  }
  for(let i=-3;i<=3;i++)shrub(art,...gate.at(i*.15,.145),.092,i+9,true);
  yield;

  const terrace=yard(art,110.51,-386.42,.097);
  const lawn=terrace.rectangle(0,0,4.31,3.42);
  art.grade(lawn,.048,'#78a451');
  for(const side of [-1,1]){
    art.path([terrace.at(.23*side,0),terrace.at(2.19*side,0)],.172,.066,'#eedcba');
    art.path([terrace.at(0,.23*side),terrace.at(0,1.77*side)],.172,.066,'#eedcba');
    border(art,[terrace.at(.24*side,1.615),terrace.at(2.05*side,1.615),terrace.at(2.05*side,.24)],.118);
  }
  const y=terrace.grade(0,0);
  art.cylinder(110.51,-386.42,.4,.052,y+.047,stone,24);
  art.cylinder(110.51,-386.42,.242,.055,y+.099,slate,20);
  art.cylinder(110.51,-386.42,.196,.018,y+.154,'#71adba',20);
  art.profile(110.51,-386.42,y+.17,[[.074,0],[.034,.12],[.121,.163],[.104,.184],[.04,.202]],stone,12);
  const lower=yard(art,114.78,-385.26,.086);
  art.grade(lower.rectangle(0,0,3.32,2.36),.047,'#68994c');
  art.path([lower.at(-1.69,0),lower.at(1.7,0)],.16,.069,'#ebd5aa');
  border(art,[lower.at(-1.55,1.06),lower.at(1.55,1.06)],.14);
  grove(art,[[104.67,-389.85],[104.56,-388.68],[105.64,-386.51],[106.66,-386.22],[107.54,-385.65],
    [108.23,-387.23],[108.32,-385.74],[109.23,-387.76],[112.5,-387.54],[113.65,-386.01],
    [115.81,-384.59],[116.23,-385.86],[119.76,-386.68],[120.61,-388.99]],.96);
  grove(art,[[104.81,-387.99],[105.18,-386.57],[107.88,-386.68],[108.4,-388.26],
    [111.26,-388.47],[113.24,-387.84],[113.36,-385.72],[116.02,-386.31],[118.28,-386.29]],1.14);
  border(art,[[108.45,-388.67],[110.33,-388.48]],.19);
  border(art,[[110.93,-388.39],[113.33,-388.14]],.19);
  for(const [x,z] of [[109.31,-384.93],[111.85,-384.58],[114.57,-384.25],[115.52,-384.25]])poleLight(art,x,z);
  art.lakeWalk([[120.79,-386.94],[118.6,-387.03],[117.76,-387.81],[115.24,-387.85]],.055);
  yield;
  // Flat-roofed western annexes and terracotta-roofed east hall.
  for(const [x,z,w,d,h] of [[107.26,-392.08,4.51,3.24,1.78],[106.22,-388.71,2.52,3.18,1.78],
    [119.54,-391.21,3.21,3.48,.87],[118.87,-385.02,3.61,1.49,.74]]){
    const q=yard(art,x,z,.094),p=q.rectangle(0,0,w,d),floor=q.grade(0,0)+.077;
    slab(art,p,floor,slate);
    art.prism(p,floor,h,'#dac9ac',h<1?'#ae6048':'#c8bdab');
    for(const f of walls(art,p)){
      const bays=Math.floor(f.length/.421),levels=h<1?1:4;
      f.ledge(0,1,floor+h-.045,floor+h+.056,.056,stone);
      for(let i=0;i<levels;i++){
        const bottom=floor+.11+i*h/levels;
        for(let k=0;k<bays;k++){
          f.panel((k+.17)/bays,(k+.83)/bays,bottom,bottom+.225,'#40555b','glass');
          f.ledge((k+.1)/bays,(k+.9)/bays,bottom+.216,bottom+.242,.055,stone);
        }
      }
    }
    if(h<1)for(let k=-7;k<=7;k++)q.box(k*w/16,0,.019,d-.12,.024,floor+h,'#d5906c');
    else q.box(.3,0,.75,.66,.22,floor+h,'#dfd5c1');
    yield;
  }
}

function* paigahPalace(art:SiteArt) {
  yield* palaceGrounds(art);
  const q=yard(art,114,-391.5,.094),gy=q.grade(0,0);
  const stone='#cdb892', fresco='#d9c29b', trim='#eee4cb', foundation='#a78169', roofing='#aaa692';
  const core=q.rectangle(-.46,0,7.55,3.55);
  const plinth=gy+.15,top=plinth+1.43;
  const court=q.rectangle(.65,-.31,3.13,2.62),west=q.rectangle(-2.49,-.31,2.81,2.62);
  slab(art,core,plinth,foundation);
  art.prism(core,plinth,1.43,stone,roofing,[court,west]);
  for(const [outline,color] of [[court,'#71994c'],[west,'#dec7a3']] as const){
    art.prism(outline,plinth,.018,color,color);
    for(const face of walls(art,outline,true)){
      const n=Math.floor(face.length/.48);
      for(let i=0;i<n;i++)for(const level of [0,.7])
        face.panel((i+.16)/n,(i+.84)/n,plinth+.12+level,plinth+.55+level,recess,'glass');
    }
  }
  q.box(.65,-.31,.121,2.62,.023,plinth+.018,trim);
  art.cylinder(...q.at(.65,-.31),.244,.072,plinth+.018,trim,20);
  art.cylinder(...q.at(.65,-.31),.181,.025,plinth+.09,'#78afbc',20);
  const faces=walls(art,core);
  const [px,pz]=q.at(0,1),[ox,oz]=q.at(0,0);
  const front=edgeFacing(faces,px-ox,pz-oz);
  for(const face of faces){
    face.ledge(0,1,plinth+.64,plinth+.69,.05,trim);
    face.ledge(0,1,top-.102,top-.048,.06,trim);
    face.ledge(0,1,top-.04,top+.025,.075,trim);
    ballast(art,face,top+.031,trim,.104);
    const count=face.length>4?11:5;
    for(let i=0;i<count;i++){
      const t=(i+.5)/count;
      if(face===front&&Math.abs(face.point(t,plinth)[0]-115.62)<.78)continue;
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
  q.box(1.84,1.39,.75,.62,.12,top,'#cabfa7');
  q.box(1.84,1.39,.8,.65,.036,top+.12,trim);
  yield;

  // A freestanding three-bay portico leaves the shaded drive visibly open.
  const p=yard(art,115.62,-388.91,.094),y=p.grade(0,0)+.117;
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

  const f=yard(art,117.33,-387.13,.10),ground=f.grade(0,0);
  art.grade(oval(...f.at(0,0),.86,.58,24,f.angle),.05,'#8e9a64');
  art.cylinder(...f.at(0,0),.43,.065,ground+.014,foundation,24);
  art.cylinder(...f.at(0,0),.395,.046,ground+.063,'#83a7a3',24);
  art.profile(...f.at(0,0),ground+.11,[[.096,0],[.061,.097],[.147,.146],[.137,.162],[.055,.179],[.045,.26],[.097,.304],[.10,.322]],trim,16);
  for(const u of [-.61,.61]){
    for(const v of [-.19,.19]){
      const [x,z]=f.at(u,v);
      art.ellipsoid(x,z,f.grade(u,v)+.095,.167,.092,.076,'#738953');
    }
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



