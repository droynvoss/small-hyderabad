import { compoundGrounds } from './compound-grounds';
import { buildKbrMainGate, buildKbrVisitorLot } from './kbr-visitor-models';
import { edgeFacing, facadeMark, equipment, poleLight, roofEdge, walls, word, type Wall } from './hitec-facade';
import { frame, oval, type Ring, type SiteArt } from './site-model-kit';
import type { WestDiscoveryKey } from './west-discovery-places';
import survey from './west-discovery-survey.json';

const mpmOutline=survey.mpm as Ring;
const galleriaOutline=survey.galleria as Ring;
const lakeshoreOutline=survey.lakeshore as Ring;
const clubOutline=survey.jubilee as Ring;
const glazing='#6f8b92';
const mullion='#b3b7af';

function pad(x:number,z:number,width:number,depth:number,angle=0):Ring {
  const ux=Math.cos(angle)*width*.5,uz=Math.sin(angle)*width*.5;
  const vx=-Math.sin(angle)*depth*.5,vz=Math.cos(angle)*depth*.5;
  return [[x-ux-vx,z-uz-vz],[x+ux-vx,z+uz-vz],[x+ux+vx,z+uz+vz],[x-ux+vx,z-uz+vz]];
}

function curtainWall(face:Wall,low:number,floors:number,step:number,start=0,end=1,color=glazing) {
  const bays=Math.max(1,Math.round((end-start)*face.length/.39));
  const width=(end-start)/bays;
  for(let floor=0;floor<floors;floor++){
    const sill=low+floor*step;
    for(let bay=0;bay<bays;bay++){
      const left=start+bay*width;
      const lit=(bay*11+floor*7)%19===2;
      face.panel(left+width*.075,left+width*.925,sill,sill+step*.79,color,'glass',.036);
      if(lit)face.panel(left+width*.075,left+width*.925,sill,sill+step*.79,'#dfc6a1','window-light',.046);
    }
    face.panel(start,end,sill+step*.80,sill+step*.88,mullion,'metal',.045);
  }
}

function* mpm(art:SiteArt) {
  const site=frame(mpmOutline),base=art.floor(-178.23,-226.63)-.18,top=base+4.36;
  art.prism(mpmOutline,base,4.36,'#b0b6ad','#b8b5a4');
  const edges=walls(art,mpmOutline),front=edgeFacing(edges,1,.42),side=edgeFacing(edges,-.25,1);
  for(const face of edges){
    if(face.length<.5)continue;
    const exposed=face===front||face===side;
    if(face===front){
      // Two deep display windows sit below the continuous blue office glazing.
      face.panel(.015,.985,base+.13,base+.93,'#404b4e','glass',.046);
      for(const t of [.04,.21,.41,.58,.77,.96]){
        face.ledge(t-.009,t+.009,base+.025,base+.92,.108,'#9d9d90');
      }
      for(const [left,right] of [[.052,.435],[.535,.949]]){
        face.panel(left,right,base+.95,base+2.35,'#5b6d71','glass',.105);
        for(let row=1;row<=2;row++)face.panel(left,right,base+.92+row*.46,base+1.00+row*.46,'#b8bdb0','solid',.124);
        for(const t of [left,right])face.ledge(t-.009,t+.009,base+.92,base+2.41,.156,'#d5d0bc');
        for(const y of [base+.89,base+2.36])face.ledge(left,right,y,y+.077,.157,'#ccc7b6');
        for(let bay=1;bay<9;bay++){
          const u=left+(right-left)*bay/9;
          face.panel(u-.0018,u+.0018,base+.965,base+2.36,'#8b9996','metal',.127);
        }
      }
      curtainWall(face,base+2.43,4,.435,.026,.975,'#486d7b');
    }else{
      curtainWall(face,base+.54,7,.49,.025,.975,exposed?'#5a7d85':'#81918c');
      face.panel(.05,.92,base+.14,base+.60,'#526f70','glass',.065);
    }
    if(exposed)face.ledge(.03,.97,top-.16,top-.07,.084,'#b0b2a5');
    yield;
  }
  // The shop divisions run south to north along Road No. 1. Keep the
  // lighting and lettering within each bay, clear of the six stone piers.
  const tenants=[
    [.04,.21,'ZUDIO','#252627'],[.21,.41,'THE BEAR HOUSE','#fff9ed'],
    [.58,.77,'BANANA CLUB','#243332'],[.77,.96,'SOLITARIO','#375c54'],
  ] as const;
  for(const [a,b,name,back] of tenants){
    const mid=(a+b)/2;
    front.ledge(a+.011,b-.011,base+.67,base+.859,.114,back);
    facadeMark(front,name,mid,base+.765,(b-a-.037)*front.length,.142,.12,name==='THE BEAR HOUSE'?'#af2033':'#fff3d9');
    front.ledge(a+.012,b-.012,base+.608,base+.647,.181,'#cec7bb');
    front.panel(a+.019,b-.019,base+.581,base+.603,'#f9d997','window-light',.095);
    for(const k of [-1,1]){
      const u=mid+k*.016;
      front.panel(u-.014,u+.014,base+.194,base+.575,'#627e85','glass',.06);
      front.ledge(u-.001,u+.001,base+.286,base+.403,.082,'#d3c4a7');
      const v=mid+k*.034;
      front.ledge(v-.002,v+.002,base+.185,base+.604,.079,'#a5aba4');
    }
  }
  front.ledge(.57,.98,top-.65,top-.16,.103,'#666862');
  word(front,'MPM TIMESQUARE',.77,top-.40,Math.min(.045,front.length*.007),'#eadac0',false,.119,'lamp');
  roofEdge(art,mpmOutline,top+.06,'#aaa99b');
  equipment(art,site,-.7,.25,1.22,.73,top,.23);
  equipment(art,site,.52,-.55,.65,.55,top,.18);
  const [x,,z]=front.point(.45,base,.36);
  art.grade(pad(x,z,Math.min(front.length*.8,4.4),.71,Math.atan2(-front.nx,front.nz)),.039,'#a5a59a');
  poleLight(art,x,z,.62);
}

function* galleria(art:SiteArt) {
  const base=art.floor(-156.2,-266.45)-.18,top=base+3.89;
  const outline=galleriaOutline,site=frame(outline);
  art.prism(outline,base,top-base,'#c0c0b7','#babbae');
  const edges=walls(art,outline),front=edgeFacing(edges,1,.2),entrance=edgeFacing(edges,.3,1);
  for(const face of edges){
    if(face.length<.45)continue;
    const publicSide=face===front||face===entrance||face.nx>.44;
    face.panel(0,1,base+.12,base+.74,publicSide?'#56696d':'#8f9185',publicSide?'glass':'solid',.029);
    for(const level of [.77,1.61,2.45,3.30]){
      face.ledge(.012,.988,base+level,base+level+.118,.11,'#bdbeb4');
      face.panel(.01,.99,base+level+.16,base+level+.42,'#979e9e','metal',.046);
      face.panel(.015,.985,base+level+.46,base+level+.53,'#c4c6ba','metal',.077);
    }
    if(publicSide){
      curtainWall(face,base+.98,3,.72,.12,.91,'#708994');
      face.ledge(.075,.91,base+.74,base+.85,.46,'#c3c2b3');
      face.panel(.09,.89,base+.775,base+.796,'#e0c99b','lamp',.48);
    }
    yield;
  }
  front.panel(.035,.975,top-.70,top-.17,'#464f55','metal',.045);
  facadeMark(front,'NEXT GALLERIA',.50,top-.43,front.length*.74,.475,.118,'#ece7da');
  word(entrance,'PVR',.59,top-.37,.075,'#d9ba76',false,.065,'lamp');
  const [entryX,,entryZ]=front.point(.57,base,.44);
  for(const offset of [-.22,.20]){
    const [x,,z]=front.point(.57+offset,base,.27);
    art.box(x,z,.10,.13,.70,art.floor(x,z),'#aaab9f');
  }
  art.glow(entryX,entryZ,base+.66,2.5,4.6);
  roofEdge(art,outline,top+.045,'#afafa2');
  equipment(art,site,-1.7,-.3,.91,1.12,top,.22);
  equipment(art,site,.5,.2,1.32,.86,top,.23);
  equipment(art,site,1.55,.45,.85,1.14,top,.27);
}

function* lakeshore(art:SiteArt) {
  const outline=lakeshoreOutline,base=art.floor(-445,-803)-.24,top=base+4.38;
  art.prism(outline,base,top-base,'#c4bfb0','#c3bdad');
  const edges=walls(art,outline);
  const front=edgeFacing(edges,-.32,.94);
  for(const face of edges){
    const publicSide=face.nz>.39||face.nx<-.6;
    if(face.length<.7)continue;
    if(publicSide){
      curtainWall(face,base+.19,4,.74,.04,.96,'#668691');
      face.panel(.21,.79,base+.16,base+1.84,'#526e7a','glass',.16);
      face.panel(.24,.77,base+.23,base+.94,'#b29e7c','window-light',.177);
      for(const t of [.19,.27,.44,.60,.76,.81]){
        face.ledge(t-.006,t+.006,base+.12,base+1.97,.18,'#b29e82');
      }
    }
    for(const level of [1.01,1.92,2.84,3.71]){
      face.ledge(.015,.985,base+level,base+level+.114,.15,publicSide?'#c5c6ba':'#aaa99f');
    }
    if(!publicSide){
      for(let panel=1,total=Math.max(2,Math.round(face.length/.86));panel<total;panel++){
        const t=panel/total;
        face.panel(t-.003,t+.003,base+.41,top-.29,'#9ca19a','metal',.039);
      }
    }
    yield;
  }
  front.panel(.12,.85,top-.73,top-.16,'#e3dfcf','solid',.06);
  word(front,'LAKE SHORE',.52,top-.43,Math.min(.085,front.length*.016),'#944d3d',false,.078);
  front.ledge(.11,.86,base+.85,base+1.03,.50,'#777c72');
  front.panel(.14,.83,base+.935,base+.968,'#dfc996','lamp',.51);
  for(const [t,label] of [[.24,'PVR'],[.71,'H M']] as const){
    word(front,label,t,top-.98,.05,'#dac3a1',false,.090,'lamp');
  }
  art.prism(survey.lakeCanopy as Ring,top,.25,'#547176','#537982');
  const terrace=survey.lakeTerrace as Ring;
  art.prism(terrace,top+.10,.055,'#b3ab91','#749269');
  const garden=frame(terrace);
  for(let i=0;i<5;i++){
    const u=(i-2)*garden.w*.13;
    art.box(...garden.at(u,-.18),.24,.34,.09,top+.165,'#8f8069',garden.angle);
    art.ellipsoid(...garden.at(u,-.18),top+.33,.11,.14,.12,'#6e8c64');
  }
  art.prism(survey.lakeSetbacks as Ring,top+.012,.092,'#9e9e91','#b8b7a7');
  roofEdge(art,outline,top+.084,'#aaab9c');
  const roof=frame(outline);
  for(const [x,z] of survey.lakeSkylights){
    const angle=roof.angle;
    art.box(x,z,1.55,1.03,.08,top+.105,'#485f65',angle,'glass');
    for(let line=-3;line<=3;line++){
      const shift=line*.21;
      art.box(x+Math.cos(angle)*shift,z+Math.sin(angle)*shift,.018,1.03,.013,top+.185,'#b4b8ae',angle);
    }
  }
  for(const t of [.15,.39,.68,.83]){
    const [x,,z]=front.point(t,base,.81);
    art.tree(x,z,.65,'#637d51',true);
    poleLight(art,x+.13,z,.81);
  }
}

function* observatory(art:SiteArt) {
  const x=-132.64,z=-300.12,base=art.floor(x,z)-.10;
  art.prism(pad(x-.22,z,2.1,1.42,.03),base,.61,'#bcb5a0','#acac9b');
  art.cylinder(x+.25,z,.64,.83,base+.42,'#b4ad9c',24);
  const radius=.68,segments=9;
  for(let i=0;i<segments;i++){
    const lower=i*Math.PI*.5/segments,upper=(i+1)*Math.PI*.5/segments;
    const height=radius*(Math.sin(upper)-Math.sin(lower));
    art.cylinder(x+.25,z,Math.cos(lower)*radius,height,base+1.25+radius*Math.sin(lower),'#a0a49f',24,
      Math.max(.003,Math.cos(upper)*radius),'metal');
  }
  art.box(x+.25,z-.58,.075,.19,.44,base+1.28,'#6c7370');
  const facade=edgeFacing(walls(art,pad(x-.22,z,2.1,1.42,.03)),.15,1);
  for(const t of [.17,.47,.76]){
    facade.panel(t-.019,t+.125,base+.102,base+.48,'#a0967f','solid',.027);
    facade.panel(t,t+.107,base+.13,base+.44,'#575a4d','glass',.036);
    facade.ledge(t-.02,t+.13,base+.44,base+.485,.06,'#c2b49a');
  }
  for(const t of [.11,.36,.64,.9])facade.ledge(t-.014,t+.014,base-.018,base+.60,.063,'#aea78f');
  art.cylinder(x+.25,z,.684,.039,base+1.24,'#757d74',24,.684,'metal');
  art.path([[x-1.6,z+1.9],[x-1.15,z+.84],[x-.72,z+.63]],.40,.038,'#a9a693');
  yield;
}

function court(art:SiteArt,x:number,z:number) {
  const surface=pad(x,z,1.59,3.41);
  art.grade(surface,.066,'#508692');
  const lines=pad(x,z,1.10,2.378);
  art.path([...lines,lines[0]],.018,.079,'#f1efe3');
  for(const u of [-.411,0,.411]){
    const d=u===0?.64:1.189;
    art.path([[x+u,z-d],[x+u,z+d]],.014,.079,'#f1efe3');
  }
  for(const v of [-.64,.64])art.path([[x-.411,z+v],[x+.411,z+v]],.015,.079,'#f1efe3');
  for(const u of [-.65,.65])art.cylinder(x+u,z,.014,.119,art.floor(x+u,z)+.065,'#384e51',6);
  for(const h of [.095,.126,.163])art.beam([x-.65,art.floor(x-.65,z)+h,z],[x+.65,art.floor(x+.65,z)+h,z],
    h>.15?.018:.011,h>.15?'#f1eee3':'#344552');
  for(const v of [-1.68,1.68]){
    for(const u of [-.75,0,.75])art.cylinder(x+u,z+v,.012,.34,art.floor(x+u,z+v)+.06,'#405b55',6);
    for(const h of [.18,.39])art.beam([x-.75,art.floor(x-.75,z+v)+h,z+v],[x+.75,art.floor(x+.75,z+v)+h,z+v],.012,'#405b55');
  }
}

function* jubilee(art:SiteArt) {
  yield* compoundGrounds(art,'jubilee-hills-international-centre','JHIC');
  const outline=clubOutline,base=art.floor(-532,-277)-.14,top=base+2.05;
  art.prism(outline,base,2.05,'#cec4ac','#b9b8a9');
  roofEdge(art,outline,top+.085,'#a8a598');
  for(const edge of walls(art,outline)){
    if(edge.length>.45)curtainWall(edge,base+.21,3,.53,.06,.94,'#819191');
  }
  for(let row=0;row<4;row++)for(let bay=0;bay<2;bay++){
    art.box(-534.27+bay*1.09-row*.042,-280.56+row*.916,1.01,.712,.051,top+.064,'#496875',-.049,'glass');
  }
  for(let i=0;i<4;i++)art.box(-531.94+i*1.01,-277.55+i*.36,.83,1.37,.055,top+.063,'#557584',-.32,'glass');
  const pool=survey.clubPool as Ring;
  art.grade(pool,.065,'#71a9af');
  art.path([...pool,pool[0]],.18,.078,'#cfb88e');
  for(const [x,z] of survey.clubCourts)court(art,x,z);
  const plaza=oval(-532.1,-272.8,.92,.60,24,.28);
  art.grade(plaza,.094,'#a8a69a');
  art.grade(oval(-532.1,-272.8,.41,.25,16,.28),.104,'#718e89');
  art.cylinder(-532.1,-272.8,.11,.31,art.floor(-532.1,-272.8)+.065,'#acac9d',12);
  const canopy=oval(-530.5,-274.1,1.10,.57,20,.13);
  const portico=art.floor(-530.5,-274.1)+.68;
  art.prism(canopy,portico,.065,'#b4b1a4','#d9d2bc');
  for(const x of [-531.13,-530.04])art.cylinder(x,-273.84,.085,.68,art.floor(x,-273.84),'#b3a896',9);
  // The event lawn is west of the drop-off. The diagonal parking
  // court runs south of the clubhouse, clear of the pool terrace.
  art.grade(pad(-534.75,-272.54,2.55,2.62),.061,'#579054');
  art.grade(pad(-537.95,-279.94,1.87,2.16),.068,'#af795b');
  art.grade(pad(-531.95,-266.21,2.38,3.46,.63),.067,'#96978d');
  const lot=(u:number,v:number):[number,number]=>[-531.95+u*Math.cos(.63)-v*Math.sin(.63),
    -266.21+v*Math.cos(.63)+u*Math.sin(.63)];
  for(let k=-4;k<=4;k++){
    for(const sign of [-1,1]){
      art.path([lot(sign*.54,k*.364),lot(sign*1.12,k*.364)],.017,.078,'#e5dfca');
      if(k===4||(k+sign*2)%3===0)continue;
      art.parkVehicle('car',...lot(sign*.84,(k+.5)*.364),Math.PI/2-.63,.408,.08,
        ['#e0e6de','#526579','#d7c4aa','#8a4742'][k+4&3]);
    }
  }
  for(let lane=1;lane<=3;lane++){
    const t=lane/4;
    const lerp=(a:number,b:number):[number,number]=>[pool[a][0]*(1-t)+pool[b][0]*t,pool[a][1]*(1-t)+pool[b][1]*t];
    art.path([lerp(0,1),lerp(3,2)],.014,.074,'#b5e3dc');
  }
  yield;
  for(const [x,z] of [[-532.25,-271.91],[-529.57,-272.98],[-526.66,-264.04]]){
    const y=art.floor(x,z);
    art.box(x,z,.29,.11,.038,y+.081,'#998765',-.4);
    art.box(x-.078,z,.028,.067,.081,y,'#737970',-.4);
    art.box(x+.078,z,.028,.067,.081,y,'#737970',-.4);
    poleLight(art,x+.18,z+.08,.54);
  }
  const [x,z]=pool[0],y=art.floor(x,z);
  art.box(x+.18,z+.24,.032,.36,.018,y+.18,'#b7c7c1',.21,'metal');
  art.box(x+.23,z+.24,.032,.36,.018,y+.18,'#b7c7c1',.21,'metal');
  yield;
}

export const westDiscoveryBuilders = {
  'west-discovery:mpm':mpm,
  'west-discovery:galleria':galleria,
  'west-discovery:lakeshore':lakeshore,
  'west-discovery:observatory':observatory,
  'west-discovery:jubilee':jubilee,
  'west-discovery:kbr-gate':buildKbrMainGate,
  'west-discovery:parking1':art=>buildKbrVisitorLot(art,'parking1'),
  'west-discovery:parking2':art=>buildKbrVisitorLot(art,'parking2'),
  'west-discovery:parking3':art=>buildKbrVisitorLot(art,'parking3'),
  'west-discovery:parking5':art=>buildKbrVisitorLot(art,'parking5'),
  'west-discovery:parking6':art=>buildKbrVisitorLot(art,'parking6'),
  'west-discovery:parking7':art=>buildKbrVisitorLot(art,'parking7'),
  'west-discovery:parking8':art=>buildKbrVisitorLot(art,'parking8'),
  'west-discovery:parking9':art=>buildKbrVisitorLot(art,'parking9'),
} satisfies Record<WestDiscoveryKey,(art:SiteArt)=>Generator>;
