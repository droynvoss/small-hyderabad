import {yard} from './heritage-district-kit';
import {walls,roofEdge,facadeMark} from './hitec-facade';
import type {Ring,SiteArt} from './site-model-kit';

const cream='#fff5d8',fence='#376059';

function court(art:SiteArt,x:number,z:number,surface:string){
  const plot:Ring=[[x-.834,z-1.694],[x+.834,z-1.694],[x+.834,z+1.694],[x-.834,z+1.694]];
  art.grade(plot,.051,surface);
  for(const dx of [-.548,-.411,.411,.548])
    art.path([[x+dx,z-1.19],[x+dx,z+1.19]],.017,.063,cream);
  for(const dz of [-1.19,-.64,.64,1.19]){
    const w=Math.abs(dz)>1?.548:.411;
    art.path([[x-w,z+dz],[x+w,z+dz]],.017,.063,cream);
  }
  art.path([[x,z-.64],[x,z+.64]],.013,.063,cream);
  const y=art.floor(x,z);
  for(const side of [-1,1]){
    art.cylinder(x+side*.622,z,.014,.18,y+.044,fence,6);
    for(let j=-1;j<2;j++)art.cylinder(x+j*.788,z+side*1.62,.012,.341,y+.05,fence,6);
    for(const h of [.13,.21,.29,.37])art.box(x,z+side*1.62,1.579,.009,.008,y+h,fence);
  }
  art.box(x,z,1.234,.012,.092,y+.081,fence);
  art.box(x,z,1.245,.019,.014,y+.173,cream);
}

// The parked school shuttles are part of the apron batch, so the fleet
// arrives with the courts even before transit assets stream in.
function schoolShuttle(art:SiteArt,x:number,z:number){
  const q=yard(art,x,z,.285),y=art.floor(x,z)+.039;
  const amber='#ffbf2b',steel='#303c43',glass='#263844';
  q.box(0,0,.213,.882,.054,y+.049,steel);
  q.box(0,0,.243,.911,.117,y+.067,amber);
  q.box(0,0,.234,.901,.097,y+.184,glass,'glass');
  q.box(0,0,.241,.905,.033,y+.281,amber);
  q.box(0,0,.212,.874,.014,y+.314,'#ffdc76');
  q.box(0,.061,.132,.132,.013,y+.328,'#ebac32');
  for(const side of [-1,1]){
    q.box(side*.122,0,.006,.895,.017,y+.143,steel);
    for(let j=-3;j<=3;j++)q.box(side*.117,.111*j,.009,.011,.095,y+.184,amber);
    q.box(0,side*.457,.242,.016,.032,y+.07,steel);
    q.box(0,side*.452,.012,.008,.093,y+.184,amber);
    for(const v of [-.274,.277]){
      const a=q.point(.091*side,v,y+.051),b=q.point(.129*side,v,y+.051);
      art.taperedRod(a,b,.05,.05,'#202627',10);
      art.taperedRod(b,q.point(.134*side,v,y+.051),.024,.024,'#b8b7a6',8);
    }
    for(const u of [-.081,.081])q.box(u,side*.458,.044,.012,.024,y+.114,side===1?'#a53327':cream);
  }
}

// Esri World Imagery, 17.4642 N, 78.4866 E. The open bus apron at the
// southern end wraps round the existing diagonal service drive.
export function* pallaviCourts(art:SiteArt){
  const boundary:Ring=[[222.76,-667.55],[233.46,-667.45],[233.71,-662.99],[233.361,-660.39],
    [233.38,-656.62],[233.51,-654.94],[233.85,-650.99],[231.55,-651.659],
    [230.28,-652.029],[225.53,-653.52],[223.884,-659.87]];
  art.grade(boundary,.023,'#a4ad69');
  for(const [i,f] of walls(art,boundary).entries()){
    if(i===4||i===7)continue;
    const n=Math.ceil(f.length/.875);
    for(let j=0;j<n;j++){
      const [x,,z]=f.point((j+.5)/n,0),y=art.floor(x,z);
      f.ledge(j/n,(j+1)/n,y-.043,y+.168,.025,'#d9cca8');
      f.ledge(j/n,(j+1)/n,y+.168,y+.191,.03,fence);
      const [u,,v]=f.point(j/n,0);
      art.box(u,v,.052,.052,.224,y,cream);
    }
  }
  art.grade([[225.93,-657.44],[230.76,-658.71],[233.39,-654.53],[233.66,-651.22],[225.82,-653.82]],.034,'#b19c83');
  art.path([[230.502,-650.612],[230.914,-651.888],[230.77,-655],[229.48,-658.96],[229.28,-660.25]],.71,.045,'#dac9a8');
  art.path([[229.38,-658.97],[227.07,-660.43],[226.74,-663.59],[230.89,-663.72]],.338,.044,'#d6be93');
  for(const x of [224.24,225.95,228.87,230.63,232.39])court(art,x,-665.61,'#c47947');
  yield;
  court(art,225.7,-661.52,'#ba6e44');
  for(const x of [230.57,232.29])court(art,x,-661.7,'#356481');
  yield;
  const lodge:Ring=[[227.37,-662.49],[229.21,-662.91],[229.69,-660.77],[227.85,-660.35]];
  const y=art.floor(228.5,-661.4);
  art.prism(lodge,y-.063,.589,'#f4e4c9','#d7cfba');
  roofEdge(art,lodge,y+.534,cream,.06);
  for(const [i,f] of walls(art,lodge).entries()){
    for(let j=0;j<5;j++)f.panel((j+.07)/5,(j+.93)/5,y+.12,y+.346,'#274c63','glass');
    if(i===2){
      f.panel(.371,.629,y+.036,y+.33,fence,'glass',.022);
      f.ledge(.18,.82,y+.351,y+.49,.11,cream);
      facadeMark(f,'PALLAVI MODEL SCHOOL',.5,y+.424,.83,.128,.123,fence);
    }
  }
  art.box(228.47,-661.67,.555,.48,.157,y+.532,cream,.224);
  for(let i=0;i<6;i++){
    const x=227.18+.455*i,z=-653.93+.133*i;
    schoolShuttle(art,x,z);
  }
  for(const [x,z] of [[223.72,-663.44],[227.15,-667.02],[227.16,-664.65],[227.95,-663.63],
    [224.92,-658.91],[225.35,-657.16],[225.67,-655.8],[226.23,-654.69],[227.43,-658.42],
    [228.41,-658.84],[232.66,-657.76],[233.06,-653.88],[233.21,-652.58]]){
    art.tree(x,z,.79+(x%1)*.35,z<-659?'#47783f':'#577d39',true,'canopy');
  }
}
