import { buildFrontage } from './landmark-boundaries';
import { walls, poleLight, roofEdge, facadeMark } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { displayBike, galleryShell } from './motorcycle-gallery';
import type { Ring, SiteArt } from './site-model-kit';

const chalk='#eae6d9',slate='#45586a',blue='#164882',glass='#316281',sage='#829856';
function* wall(art:SiteArt,chains:Ring[]){
  yield* buildFrontage(art,chains,{masonry:'#baa990',cap:'#e7ddc2',iron:'#46545c',rail:.081,base:.083,pitch:1.28,picketSpacing:.1});
}

function* modi(art:SiteArt){
  // Street View, April 2026. The bike gallery replaced the old car showroom.
  const p:Ring=[[248.33,-268.66],[246.06,-265.59],[246.05,-265.45],[246.12,-265.34],
    [247.12,-264.65],[247.58,-264.56],[247.9,-264.61],[249.96,-267.34]];
  const {low,high}=art.gradeRange(p),y=high+.122,top=y+1.84;
  const front=walls(art,p)[0];
  galleryShell(art,p,0,low-.08,y,y+.375,top,chalk,'#c5c5bb');
  roofEdge(art,p,top+.021,chalk,.049);
  for(const [j,f] of walls(art,p).entries()){
    if(f.length<.5)continue;
    if(j===0){
      for(let i=0;i<7;i++){
        const a=(i+.08)/7,b=(i+.92)/7;
        if(i%2===0){
          f.panel(a,b,y+.575,top-.043,glass,'glass');
          for(let k=1;k<4;k++)f.panel(a,b,y+.575+k*.31,y+.59+k*.31,'#a9bec0','metal',.019);
          f.panel((i+.49)/7,(i+.51)/7,y+.575,top-.043,'#a9bec0','metal',.019);
        }else for(let k=0;k<4;k++)f.panel(a,b,y+.632+k*.31,y+.795+k*.31,slate,'glass');
      }
    }else{
      const n=Math.ceil(f.length/.46);
      for(let k=0;k<4;k++)for(let i=0;i<n;i++)f.panel((i+.1)/n,(i+.9)/n,y+.625+k*.31,y+.8+k*.31,glass,'glass');
      f.panel(0,1,y,y+.38,'#274557','glass');
    }
    f.ledge(0,1,y+.36,y+.56,.071,blue);
    yield;
  }
  const steps:Ring=[p[0],p[1],[245.77,-265.81],[248.04,-268.88]];
  art.grade(steps,.042,'#bdb9af');
  for(let j=0;j<4;j++)front.ledge(.01,.99,y-.032*(j+1),y-.032*j,.047+j*.045,'#cbc7b9');
  for(let j=0;j<=14;j++){
    const t=j/14;
    front.panel(t-.004,t+.004,y-.016,y+.369,slate,'metal',.01);
    if(j<7)front.panel(t,t+1/14,y,y+.36,glass,'glass');
  }
  front.panel(.5,1,y,y+.334,'#bcb7ad','solid',-.51);
  front.panel(.5,1,y+.269,y+.344,glass,'glass');
  front.ledge(.48,.5,y,y+.376,.028,chalk);
  facadeMark(front,'BAJAJ',.817,y+.461,.446,.178,.084,chalk);
  facadeMark(front,'SIDDI VINAYAKA',.631,y+.458,.739,.079,.086,chalk,true,null);
  facadeMark(front,'CITY UNION BANK',.255,y+.456,1.33,.103,.084,chalk,true,null);
  facadeMark(walls(art,p)[3],'I ♥ BAJAJ',.5,y+.451,.893,.125,.09,chalk,true,null);
  for(let i=0;i<5;i++){
    const [x,,z]=front.point(.55+i*.093,y,-.179);
    displayBike(art,x,z,y+.003,2.12,'commuter',['#154f91','#b23222',slate][i%3]);
  }
  for(let i=0;i<4;i++){
    const [x,,z]=front.point(.29+i*.067,y,.277);
    art.parkVehicle('scooter',x,z,.82,.186,.045,i%2?slate:'#bc3927');
  }
  const q=yard(art,248,-266.6,.637);
  q.box(.36,0,.78,2.98,.117,top,'#a6bac4');
  for(let k=0;k<10;k++)q.box(.36,-1.42+k*.318,.78,.023,.019,top+.115,'#647f8b');
  art.tree(247.26,-264.15,.63,'#50804b');
}
function* pump(art:SiteArt){
  const q=yard(art,247.3,-270.87,.435);
  art.grade([[246.93,-272.77],[248.93,-271.8],[246.51,-268.49],[245.89,-268.84],[246.49,-272.02]],.039,'#b1afa6');
  const y=q.grade(0,0);
  q.box(0,0,1.45,.88,.096,y+.474,'#f6bf2f');
  q.box(0,0,1.463,.895,.046,y+.47,blue);
  const f=walls(art,q.rectangle(0,0,1.47,.901))[2];
  facadeMark(f,'BHARAT PETROLEUM EMBLEM',.5,y+.533,.155,.155,.016,blue);
  for(const u of [-.399,.399]){
    const g=q.grade(u,0);
    q.box(u,0,.082,.08,y+.49-g,g,'#ebebdf');
    q.box(u,.061,.166,.066,.174,g+.045,blue);
    q.box(u,.097,.116,.014,.061,g+.127,'#a5c2cb');
    q.box(u,0,.284,.299,.037,g+.039,chalk);
    art.lamp(...q.at(u,0),y+.462);
  }
  art.parkVehicle('car',...q.at(-.307,.39),1.1,.4,.047,'#5c7184');
  art.parkVehicle('scooter',...q.at(.355,.333),1.1,.18,.042);
  yield;
}

// The street grid rotates here. Keep the common central courtyard, cross
// streets and lane access in one frame for both housing developments.
function* apartment(art:SiteArt,p:Ring,levels:number,solar=false){
  const {low,high}=art.gradeRange(p),y=high+.07,top=y+.24+levels*.302;
  art.prism(p,low-.12,y-low+.12,'#a69e91','#d8d6cc');
  art.prism(p,y,top-y,solar?'#d2b697':'#e4dfce','#b6b6ac');
  roofEdge(art,p,top+.021,chalk,.041);
  for(const f of walls(art,p)){
    if(f.length<.39)continue;
    const count=Math.ceil(f.length/.58);
    f.panel(.061,.939,y,y+.218,'#4f565a','glass');
    for(let j=0;j<levels;j++){
      const h=y+.292+j*.302;
      for(let i=0;i<count;i++){
        const a=(i+.16)/count,b=(i+.84)/count;
        const balcony=i%3===0&&f.length>.77;
        const lit=(i*3+j*5+count)%13===0;
        f.panel(a,b,h,h+.168,lit?'#f7ce8c':balcony?'#536b75':'#355567',lit?'window-light':'glass');
        if(balcony){
          f.ledge(a-.03,b+.03,h-.039,h+.012,.075,chalk);
          f.panel(a-.03,b+.03,h+.012,h+.083,'#8ea1a0','glass',.074);
        }
      }
    }
  }
  yield;
}

function* towers(art:SiteArt){
  const q=yard(art,216,-135,.532);
  const line=(p:Ring)=>p.map(([x,z])=>q.at(x,z));
  const plots=[[-6.42,-3.73,4.08,2.37],[-.69,-3.73,4.02,2.37],[4.93,-3.73,4.04,2.37],
    [-7.17,.68,2.69,3.77],[5.53,1.03,2.89,4.78],[-4.37,4.37,4.63,2.01],[2.65,4.53,4.33,2.16],
    [2.11,-8.54,1.88,3.23],[6.08,-8.41,1.93,3.31]];
  for(const [i,[x,z,w,d]] of plots.entries()){
    // Three stair cores along the northern row, separated by deep courts.
    const shape:Ring=i<3?line([
      [x-w/2,z-d/2],[x-1.13,z-d/2],[x-1.13,z-.32],[x-.48,z-.32],
      [x-.48,z-d/2],[x+.48,z-d/2],[x+.48,z-.32],[x+1.13,z-.32],
      [x+1.13,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x+1.13,z+d/2],
      [x+1.13,z+.46],[x+.48,z+.46],[x+.48,z+d/2],[x-.48,z+d/2],
      [x-.48,z+.46],[x-1.13,z+.46],[x-1.13,z+d/2],[x-w/2,z+d/2],
    ]):q.rectangle(x,z,w,d);
    yield* apartment(art,shape,8);
    const y=art.gradeRange(shape).high+2.726;
    q.box(x,z,.66,.61,.203,y,chalk);
    for(const k of [-1,1])art.cylinder(...q.at(x+k*.54,z),.118,.15,y,slate,12);
    if(i<3)art.path([q.at(x,z+d/2),q.at(x,-2.271)],.34,.059,'#c9b995');
  }
  art.grade(q.rectangle(-.86,.17,5.79,3.43),.075,'#dbbc9a');
  art.grade(q.rectangle(-.86,.17,5.05,2.98),.091,sage);
  art.path([q.at(-.86,-1.33),q.at(-.86,1.67)],.091,.103,'#d5bf91');
  // A small surfaced games area flanks the lawn, clear of the internal loop.
  art.grade(q.rectangle(2.6,.1,1.57,2.92),.075,'#4e7c6d');
  art.grade(q.rectangle(2.6,.1,1.13,2.36),.083,'#bc7256');
  for(const k of [-1,1]){
    art.path([q.at(2.6+k*.559,-1.07),q.at(2.6+k*.559,1.27)],.019,.09,chalk);
    art.path([q.at(2.04,.1+k*1.169),q.at(3.16,.1+k*1.169)],.019,.09,chalk);
    const u=2.6+k*.615;
    q.box(u,.1,.023,.023,.126,q.grade(u,.1)+.076,slate);
  }
  art.beam(q.point(1.985,.1,q.grade(1.985,.1)+.201),q.point(3.215,.1,q.grade(3.215,.1)+.201),.014,chalk);
  art.grade(q.rectangle(-1.53,-7.89,1.88,1.54),.067,chalk);
  art.grade(q.rectangle(-1.53,-7.89,1.61,1.29),.077,'#3599b4');
  yield* apartment(art,q.rectangle(-3.92,-7.54,2.34,1.7),1);
  yield* wall(art,[line([[-6.79,6.7],[-9.48,5.79],[-9.61,-5.58]]),line([[-9.82,-6.58],[-9.82,-7.52],[-8.7,-7.83],[-5.61,-8.49],[-5.61,-8.85],[-2.41,-8.85],[.93,-9.71],[.93,-10.53],[3.32,-10.53]]),
    line([[4.44,-10.36],[7.89,-10.36],[7.89,3.91]]),line([[7.91,4.98],[7.91,7.19],[5.9,7.19]]),line([[4.89,7.19],[-5.83,6.88]])]);
  for(const z of [-5.44,-2.67,-1.48,2.94,5.59]){
    for(const u of [-8.81,7.15]){
      const x=z===5.59?u*.87:u;
      art.tree(...q.at(x,z),.82,'#56814e',false,'canopy');
    }
  }
  for(const x of [-4.2,-3.2,-2.2,.39,1.62,2.68]){
    art.tree(...q.at(x,1.82),.71,'#688b55',false,'canopy');
    if(x>0)poleLight(art,...q.at(x,-1.49),.46);
  }
  for(const [x,z] of [[-8.61,-6.62],[-7.91,-6.62],[-2.82,-2.45],[1.04,-5.49],[5.39,-5.49]])art.parkVehicle('car',...q.at(x,z),1.04,.401,.042,chalk);
}

function* centrum(art:SiteArt){
  const q=yard(art,216,-135,.532);
  for(const [x,w] of [[-4.65,6.88],[1.4,3.24],[5.57,3.32]]){
    const p=q.rectangle(x,9.68,w,2.65);
    yield* apartment(art,p,5,true);
    const top=art.gradeRange(p).high+1.82;
    for(let i=0;i<w-1;i++){
      const u=x-w/2+.52+i;
      q.box(u,10.1,.72,1.36,.048,top,'#324b65');
      for(let j=0;j<6;j++)q.box(u,9.5+.23*j,.716,.011,.01,top+.049,'#91aab6');
      if(Math.abs(u-x)>.44)art.tree(...q.at(u,8.226),.62,'#61824b');
    }
    const l=x-w/2-.046,r=x+w/2+.046;
    yield* wall(art,[[q.at(x+.32,8.28),q.at(r,8.28),q.at(r,11.127),q.at(l,11.127),q.at(l,8.28),q.at(x-.32,8.28)]]);
    art.path([q.at(x,8.045),q.at(x,8.35)],.503,.062,'#c2b59c');
  }
}

function* lic(art:SiteArt){
  const plots:Ring[]=[
    [[228.92,-117.64],[228.64,-116.76],[231.27,-115.92],[231.58,-116.89],[230.66,-117.18],[230.96,-118.13],[230.06,-118.42],[229.73,-117.37]],
    [[228.81,-113.99],[226.08,-114.84],[225.75,-113.78],[226.68,-113.49],[226.36,-112.45],[227.23,-112.18],[227.55,-113.22],[228.48,-112.94]],
    [[232.6,-112.98],[229.85,-113.78],[229.56,-112.78],[230.5,-112.5],[230.18,-111.41],[231.12,-111.14],[231.4,-112.1],[232.28,-111.85]]];
  for(const p of plots)yield* apartment(art,p,5);
  yield* wall(art,[[[227.53,-115.98],[228.94,-118.57],[231.28,-118.56],[232.05,-117.03],[231.51,-115.77],[229.16,-116.45]],
    [[226.41,-115.43],[225.79,-115.29],[225.32,-113.79],[225.67,-112.63],[226.22,-112.16],[229.07,-111.62]],
    [[229.81,-111.51],[231.99,-110.99],[232.97,-113.32],[227.17,-115.1]]]);
  for(const [x,z] of [[227.92,-116.13],[228.6,-117.57],[231.74,-116.91],[228.47,-112.46],[229.72,-111.95],[232.02,-111.47],[226.16,-112.98]])
    art.tree(x,z,.92,'#597e43',false,'canopy');
  art.path([[229.42,-111.28],[229.4,-111.96],[229.05,-113.47]],.34,.048,'#c1b394');
}

function* transfer(art:SiteArt){
  const q=yard(art,170.57,-122.87,.594);
  const p:Ring=[[-1.58,-3.42],[2.77,-3.42],[5.21,-2.08],[5.79,2.69],[4.68,3.65],[-1.58,2.59]];
  const yardEdge=p.map(([x,z])=>q.at(x,z));
  art.grade(yardEdge,.037,'#888880');
  const {low,high}=art.gradeRange(q.rectangle(0,0,2.7,3.9)),top=high+.99;
  q.box(0,0,2.71,3.94,top-low+.14,low-.14,'#9d9d8c');
  for(const s of [-1,1]){
    art.surface([q.point(0,-2.04,top+.151),q.point(1.42*s,-2.04,top),q.point(1.42*s,2.04,top),q.point(0,2.04,top+.151)],'#8faab8','metal');
    art.surface([q.point(0,1.97*s,top+.15),q.point(-1.35,1.97*s,top),q.point(1.35,1.97*s,top)],'#bec3bd');
    for(let j=-2;j<=2;j++)q.box(s*.57,.69*j,.132,.157,.071,top+.078,slate);
    for(let j=-9;j<=9;j++)art.beam(q.point(0,j*.212,top+.154),q.point(s*1.41,j*.212,top+.004),.01,'#adbdc7');
  }
  for(let i=0;i<6;i++){
    const z=-1.6+.64*i;
    q.box(1.364,z,.041,.489,.71,high,'#384246');
    q.box(1.405,z,.145,.56,.045,high+.703,'#bbc6c4');
    art.parkVehicle('truck',...q.at(1.91,z),.977,.765,.06,chalk);
  }
  for(let i=0;i<9;i++)art.parkVehicle('truck',...q.at(4.55,-1.61+i*.474),-2.23,.791,.054,'#e2e5d8');
  yield* wall(art,[[q.at(-.52,-3.42),...yardEdge.slice(1),q.at(-1.58,-2.32)]]);
  for(const z of [-2.57,-.69,1.58,2.24])poleLight(art,...q.at(3.96,z),.675);
  for(let i=0;i<8;i++)art.tree(...q.at(-.69+i*.751,3.1+i*.145),1.23,'#4b7749',false,'canopy');
}

export const builders:Record<string,(art:SiteArt)=>Generator<void>>={
  'sagar:east-modi':modi,'sagar:east-pump':pump,'sagar:east-jvt':towers,
  'sagar:east-centrum':centrum,'sagar:east-lic':lic,'sagar:east-transfer':transfer,
};
