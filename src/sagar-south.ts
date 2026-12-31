import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, equipment, facadeMark, poleLight, roofEdge, walls } from './hitec-facade';

const chalk='#ece7d7',red='#994932',slate='#46596a',ivory='#ded6c2';
const division:Ring=[[66.27,-26.62],[60.31,-26.47],[60.34,-25.39],[61.14,-25.41],[61.18,-24.1],[62.4,-24.13],[62.39,-24.72],[66.32,-24.82]];
const annex:Ring=[[60.19,-23.88],[60.3,-22.21],[63.33,-22.4],[63.22,-24.07]];
// The source shell runs into the driveway. Keep the rear line and set the entrance back.
const zone:Ring=[[60.32,-19.45],[60.41,-17.85],[66.45,-18.20],[66.37,-19.69]];

function solar(art:SiteArt,x:number,z:number,cols:number,rows:number,a:number,y:number){
  const c=Math.cos(a),s=Math.sin(a);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const u=(i-(cols-1)/2)*.393,v=(j-(rows-1)/2)*.308;
    const px=x+c*u-s*v,pz=z+s*u+c*v;
    art.box(px,pz,.379,.288,.039,y,'#999f9d',a);
    art.box(px,pz,.357,.268,.012,y+.039,i%4?'#385266':'#455e74',a);
  }
}

function* office(art:SiteArt,p:Ring,h:number,levels:number,plaza=false){
  const {low,high}=art.gradeRange(p),y=high+.076,top=y+h,step=h/levels;
  art.prism(p,low-.06,y-low+.06,'#a19483',ivory);
  art.prism(p,y,h,plaza?ivory:chalk,'#c9c2ae');
  const sides=walls(art,p),front=edgeFacing(sides,0,plaza?1:-1);
  for(const f of sides){
    const n=Math.max(2,Math.round(f.length/(plaza?.405:.356)));
    for(let j=0;j<levels;j++){
      const b=y+step*j;
      const arcade=plaza&&f===front;
      if(!arcade)f.panel(.018,.982,b+.073,b+step-.082,j?slate:'#234556','glass');
      for(let k=0;k<n;k++){
        const l=(k+.1)/n,r=(k+.9)/n;
        if(arcade){
          const arch=[f.point(l,b+.041,.011),f.point(r,b+.041,.011)];
          for(let i=0;i<=8;i++){
            const a=i*Math.PI/8;
            arch.push(f.point((k+.5+.4*Math.cos(a))/n,b+step-.167+.109*Math.sin(a),.011));
          }
          art.surface(arch,j?'#384e58':'#263e49','glass');
        }else{
          f.panel(l,r,b+.092,b+step-.091,(k+3*j)%5?'#3b5f6c':'#648691','glass',.018);
          if(k)f.ledge((k-.062)/n,(k+.062)/n,b+.05,b+step-.048,.036,chalk);
        }
      }
      f.ledge(0,1,b+step-.061,b+step-.029,.045,plaza?chalk:red);
    }
    yield;
  }
  front.ledge(.39,.61,y+.282,y+.321,.186,plaza?chalk:'#b59d81');
  for(const t of [.407,.594]){
    const [x,,z]=front.point(t,y,.147);
    art.cylinder(x,z,.021,y+.287-art.floor(x,z),art.floor(x,z),ivory,8);
  }
  if(p===division||p===zone){
    front.ledge(.435,.565,top-.374,top-.081,.082,'#23488e');
    facadeMark(front,'LIC',.5,top-.227,.627,.212,.087,chalk);
  }
  roofEdge(art,p,top+.048,chalk,.048);
  if(p===division)solar(art,63.44,-25.69,13,2,-.025,top);
  if(p===annex)solar(art,61.69,-23.13,6,4,-.061,top);
  if(p===zone)solar(art,63.43,-18.75,13,2,-.053,top);
  if(plaza){
    const f=frame(p);
    art.box(f.x,f.z,1.12,1.93,.239,top,chalk,.053);
    for(const side of [-1,1])equipment(art,f,side*1.42,0,.63,.59,top);
  }
}

function* lic(art:SiteArt){
  const lot:Ring=[[59.46,-29.15],[66.53,-29.32],[66.69,-17.83],[59.58,-17.54]];
  art.grade(lot,.021,'#bfb7a3');
  for(const [i,f] of walls(art,lot).entries()){
    const n=Math.ceil(f.length/.32);
    for(let j=0;j<n;j++){
      const [x,,z]=f.point((j+.5)/n,0);
      // Break the railings on both ends of the cross drive and at the lateral gates.
      if((i===1&&(z< -27||Math.abs(z+20.28)<.56))||(i===3&&z< -27.97)||(i===0&&x>62&&x<63.65))continue;
      const post=(k:number,lift:number)=>{
        const p=f.point(k/n,0);
        p[1]=art.floor(p[0],p[2])+lift;
        return p;
      };
      art.beam(post(j,.065),post(j+1,.065),.052,ivory,.114);
      art.beam(post(j,.214),post(j+1,.214),.029,slate);
      art.beam(post(j,.086),post(j,.24),.045,chalk);
    }
  }
  yield* office(art,division,1.62,4);
  yield* office(art,annex,1.23,3);
  yield* office(art,zone,2.39,6);
  const hut=rectangularPad(60.63,-27.54,1.42,.6,-.026),base=art.gradeRange(hut);
  art.prism(hut,base.low-.03,base.high-base.low+.416,ivory,red);
  for(const side of walls(art,hut))side.panel(.09,.91,base.high+.132,base.high+.312,slate,'glass');
  const sign=rectangularPad(61.63,-27.89,.75,.117),ground=art.floor(61.63,-27.89);
  art.prism(sign,ground,.646,chalk,ivory);
  facadeMark(edgeFacing(walls(art,sign),0,-1),'LIC',.5,ground+.455,.66,.245,.014,slate);
  const canopy=rectangularPad(64.93,-28.078,1.72,.405,-.022),cap=art.gradeRange(canopy).high+.386;
  for(const [x,z] of canopy)art.cylinder(x,z,.018,cap-art.floor(x,z),art.floor(x,z),slate,7);
  art.prism(canopy,cap,.035,'#656969','#9caaa9');
  for(const [x,z,w,d] of [[65.07,-22.72,1.36,2.96],[59.88,-23.65,.35,5.48]]){
    art.grade(rectangularPad(x,z,w,d),.035,'#769855');
    for(let j=0;j<5;j++)art.tree(x+(j%2-.5)*w*.55,z+d*(j-2)/5,.67+(j%3)*.117,j%2?'#437442':'#609345');
  }
  for(const [x,z] of [[60,-28.87],[61.33,-28.88],[64.34,-28.97],[65.75,-28.99],[63.96,-24.21],[59.99,-18.15]])
    art.tree(x,z,.68,'#52833b');
  // Replace the long shed that straddled the eastern drive with an open carport.
  const shade=rectangularPad(66.16,-22.84,.605,2.744);
  const soffit=art.gradeRange(shade).high+.334;
  for(const [x,z] of shade)art.cylinder(x,z,.015,soffit-art.floor(x,z),art.floor(x,z),slate,6);
  art.prism(shade,soffit,.029,slate,'#95a8ad');
  for(let j=0;j<6;j++)art.parkVehicle('car',66.16,-23.94+j*.442,1.58,.409,.041,[chalk,slate,'#a24a34'][j%3]);
  for(const [x,z] of [[62.92,-26.96],[64.36,-21],[59.93,-21.09]])poleLight(art,x,z,.53);
}

function* sarovar(art:SiteArt){
  yield* office(art,[[79.26,-19.59],[75.79,-19.72],[75.52,-14.12],[78.97,-13.98]],2.86,7,true);
  for(const [x,z] of [[75.07,-19.42],[75.18,-16.68],[79.36,-18.38],[75.32,-14.43]])art.tree(x,z,.57,'#507a4a');
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={
  'sagar:lic':lic,'sagar:sarovar':sarovar,
};
