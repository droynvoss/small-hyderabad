import { hospitalBadge } from './hospital-signs';
import { buildFrontage } from './landmark-boundaries';
import { poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import type { SiteArt, Ring } from './site-model-kit';

// The small mapped roof on the northern side is the arrival canopy, not a
// second solid tower. Keep the drop-off forecourt on the axis of the footpath.
export function* aigCampus(art:SiteArt) {
  const y=Math.max(art.floor(-1050,-425)-.08,
    art.gradeRange([[-1051,-428.43],[-1046.8,-428.95]]).high-.077);
  const stone='#e5dfcf',frame='#bdb7a4',glass=['#3d5963','#52737c','#426374','#60818a'];
  const east:Ring=[[-1051.5,-427.28],[-1044.75,-428.09],[-1047.12,-419.31],[-1051.5,-421.39],
    [-1051.5,-422.78],[-1049.44,-422.98],[-1049.04,-425.51],[-1051.5,-425.26]];
  const west:Ring=[[-1051.5,-427.28],[-1051.5,-425.26],[-1053.38,-425.06],[-1053.23,-423.05],
    [-1051.5,-422.78],[-1051.5,-421.39],[-1054.95,-422.88],[-1057.45,-424.74],[-1057.62,-426.55]];
  function windows(face:Wall,floors:number,height:number){
    const bays=Math.max(2,Math.round(face.length/.48)),level=(height-.92)/(floors-1);
    face.panel(.01,.99,y+.12,y+.77,'#304e5b','glass',.021);
    for(let i=0;i<bays;i++){
      const a=(i+.12)/bays,b=(i+.88)/bays;
      face.panel(a,b,y+.14,y+.75,glass[i%4],'glass',.031);
      face.ledge(i/bays,(i+.10)/bays,y+.1,y+.81,.063,'#736f66');
      const crown=y+height-2*level-.1;
      face.ledge(a-.044/bays,a+.05/bays,y+.84,crown,.09,frame);
      for(let f=0;f<floors-1;f++){
        const low=y+.83+level*f;
        face.panel(a,b,low+.025,low+level*.87,glass[(i*3+f)%4],'glass',.021);
        if((i*11+f*3)%17<4)face.panel(a,b,low+.07,low+level*.8,'#efc78d','lamp',.027);
        face.panel(a,a+.055/bays,low+.02,low+level*.92,stone,'metal',.038);
      }
    }
    for(const levelY of [.8,height-2*level-.09,height-.06])
      face.ledge(.002,.998,y+levelY-.03,y+levelY+.05,.115,stone);
  }
  for(const [p,h,n] of [[east,5.86,12],[west,4.85,10]] as const){
    const foot=Math.min(y,art.gradeRange(p).low-.08);
    art.prism(p,foot,y+h-foot,'#99958a','#c5c1b1');
    roofEdge(art,p,y+h+.014,stone);
    const faces=walls(art,p);
    for(const [i,face] of faces.entries()){
      if((p===west&&(i===0||i===4))||(p===east&&(i===3||i===7)))continue;
      windows(face,n,h);
      yield;
    }
    if(p===east){
      hospitalBadge(faces[1],'AIG HOSPITALS',.47,y+h-.34,2.42,1.16,.16);
      const lobby=faces[0];
      lobby.panel(.18,.61,y+.12,y+.74,'#253f4a','glass',.077);
      for(const t of [.32,.41,.5])lobby.ledge(t,t+.013,y+.12,y+.71,.101,stone);
      lobby.ledge(.09,.69,y+.64,y+.71,1.06,stone);
      lobby.panel(.095,.685,y+.55,y+.67,'#2a4c5e','solid',1.062);
      word(lobby,'ENTRY',.40,y+.61,.019,'#fff7e4',false,1.07,'lamp');
      for(const t of [.116,.664]){
        const [x,,z]=lobby.point(t,y,.955);
        const low=art.floor(x,z);
        art.box(x,z,.135,.136,y+.65-low,low,'#605e56',.12);
        art.uplight(x,z,2.4,5.2);
      }
    }
  }
  // Glazed courtyard skylight between the two wards and roof plant.
  const atrium:Ring=[[-1053.38,-425.06],[-1049.04,-425.51],[-1049.44,-422.98],[-1051.5,-422.78],[-1053.23,-423.05]];
  art.prism(atrium,y,1.28,frame,'#6999a6');
  for(let k=1;k<10;k++){
    const t=k/10;
    art.beam([-1053.38+t*4.34,y+1.3,-425.06-t*.45],[-1053.23+t*3.79,y+1.3,-423.05+t*.07],.034,stone);
  }
  for(const [x,z,h,w,d] of [[-1047.4,-426.75,5.86,2.55,1.05],[-1047.85,-421.96,5.86,1.2,.8],[-1055.12,-425.36,4.85,2.37,1.07]]){
    art.box(x,z,w,d,.235,y+h,frame,.12);
    art.box(x,z,w-.05,d-.05,.031,y+h+.235,'#566974',.12);
    for(let i=0;i<5;i++)art.box(x+(i-2)*w*.18,z-(i-2)*w*.022,.04,d-.08,.028,y+h+.266,stone,.12);
  }
  yield;
  yield* grounds(art);
}

function* grounds(art:SiteArt) {
  // Wrap around the public service loop, leaving the north drive pair and
  // eastern approach open. Keep the narrow southern boundary inside the loop
  // where the residential buildings run up to the outside kerb.
  const runs:Ring[]=[
    [[-1041.69,-433.16],[-1056.42,-430.51]],
    [[-1057.6,-430.56],[-1058.49,-430.34],[-1059.38,-429.67],[-1059.82,-427.65],[-1059.8,-426.49],
      [-1058.97,-424.98],[-1058.53,-423.63],[-1057.52,-422.51],[-1056.39,-421.63],[-1054.93,-420.86]],
    [[-1054.66,-421.48],[-1053.16,-420.76],[-1049.28,-419.1],[-1046.97,-418.12],[-1046.39,-418.12],[-1046.21,-418.31],[-1045.69,-420.02]],
    [[-1045.12,-417.98],[-1044.48,-419.93],[-1044.14,-420.34]],
    [[-1043.72,-421.42],[-1042.49,-425.19],[-1041.43,-427.96],[-1041.26,-429.54],[-1041.52,-430.66],[-1041.91,-431.42]],
  ];
  yield* buildFrontage(art,runs,{masonry:'#b6af9b',cap:'#e0d9c4',iron:'#49595a',base:.104,rail:.125,pitch:.9,picketSpacing:.105});
  art.grade([[-1058.12,-426.61],[-1057.67,-427.8],[-1043.72,-429.3],[-1043.13,-428.75],[-1043.26,-427.48],
    [-1044.03,-425.54],[-1046.26,-418.36],[-1046.95,-418.21],[-1056.03,-422.29],[-1057.87,-424.1]],.017,'#c3bcac');
  art.grade([[-1043.38,-421.48],[-1042.31,-424.95],[-1041.41,-428.08],[-1041.59,-429.99],
    [-1041.98,-431.46],[-1048.57,-430.43],[-1048.44,-429.52],[-1043.66,-430.11],[-1042.58,-429.56],[-1042.34,-428.67],[-1042.46,-427.21],[-1043.25,-425.28],[-1044.25,-421.65]],.024,'#578754');
  art.path([[-1043.79,-420.85],[-1045.01,-421.09]],.55,.034,'#858881');
  for(const [x,z] of [[-1044.14,-420.34],[-1043.72,-421.42],[-1041.91,-431.42],[-1041.69,-433.16]]){
    art.box(x,z,.145,.14,.34,art.floor(x,z),'#b1a68f');
    art.lamp(x,z,art.floor(x,z)+.38);
  }
  // Cars in the strip between the parallel access lanes.
  for(let i=0;i<13;i++){
    const x=-1057+i*.34,z=-428.85-i*.04;
    art.path([[x-.024,z-.32],[x+.024,z+.32]],.018,.038,'#fdf1d2');
    if(i%4!==2&&i<12)art.parkVehicle('car',x+.17,z-.02,.08,.454,.044,['#ebeeeb','#4a606d','#c5caca','#974943'][i%4]);
  }
  yield;
  const strips=[
    [-1057.16,-427.48,1.05,-.105,6],[-1052.07,-429.54,.86,-.108,4],
    [-1047.97,-429.97,.84,-.13,8],[-1042.1,-430.02,.1,.82,4],
    [-1042.18,-426.82,-.26,.85,7],[-1045.14,-424.32,-.26,.92,6],
    [-1057.58,-424.24,.88,.66,3],[-1054.07,-421.64,.94,.427,8],
  ];
  for(const [a,b,dx,dz,count] of strips){
    const end=count-1;
    art.path([[a,b],[a+dx*end,b+dz*end]],.295,.047,'#538049');
    for(let i=0;i<count;i++){
      const x=a+dx*i,z=b+dz*i;
      if(i%5===3)poleLight(art,x,z,.56);
      else art.tree(x,z,.61+.072*(i%4),['#336d50','#487544','#356245'][i%3],i%3===1,'canopy');
      if(i<end)art.rock(x+dx*.5,z+dz*.5,.131,.148,art.floor(x,z)+.05,'#60843e',i,'canopy');
    }
    yield;
  }
}
