import { perimeter } from './campus-arrivals';
import { edgeFacing, facadeMark, poleLight, roofEdge, walls } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { vimana } from './shrine-tower';
import type { Ring, SiteArt } from './site-model-kit';
import type { GundlaKey } from './gundla-places';

const chalk='#f7f0dc',iron='#505c65',green='#799731';

// Local building survey and World Imagery. Roof pitch, facade treatment,
// tree crowns and small fittings are illustrative. Each plinth follows its
// own terrain range, especially on the slope down towards the railway.
function block(art:SiteArt,p:Ring,h:number,paint:string,roof:string){
  const levels=p.map(pt=>art.floor(...pt));
  const base=Math.min(...levels)-.04,y=Math.max(...levels)+.045,top=y+h;
  art.prism(p,base,top-base,paint,roof);
  return {y,top,faces:walls(art,p)};
}

function grove(art:SiteArt,points:Ring){
  const tints=['#587547','#46683e','#789446','#446747','#6f8746'];
  for(const [i,[x,z]] of points.entries())
    art.tree(x,z,.67+i%4*.103,tints[i%5],false,'canopy');
}

function* distributionCentre(art:SiteArt){
  const q=yard(art,240.227,-1940.472,.202);
  const outline:Ring=[[245.62,-1949.45],[238.8,-1950.85],[234.84,-1931.49],[241.65,-1930.1]];
  const apron:Ring=[[233.16,-1928.34],[233.62,-1934.63],[233.95,-1944.88],[234.12,-1950.11],
    [234.81,-1952.97],[237.89,-1952.41],[237.65,-1951.45],[246.08,-1949.8],[241.42,-1927.08]];
  art.grade(apron,.031,'#c9beab');
  const {y,top,faces}=block(art,outline,1.15,'#d1d4d3','#dad6c9');
  const front=edgeFacing(faces,-.2,.98),west=edgeFacing(faces,-.98,-.2);
  for(const wall of faces){
    wall.panel(0,1,y-.05,y+.25,'#9a9b93');
    wall.panel(0,1,top-.14,top,'#929896');
    const n=Math.round(wall.length/.68);
    for(let i=1;i<n;i++)wall.panel((i-.026)/n,(i+.026)/n,y+.26,top-.15,'#a6adae');
  }
  front.ledge(.37,.63,y+.42,y+1.09,.071,'#fffdf7');
  facadeMark(front,'BIGBASKET',.5,y+.76,1.59,.59,.086,'#29262c');
  for(const t of [.1,.22,.78,.9]){
    front.panel(t-.033,t+.033,y-.23,y+.39,iron,'metal',.023);
    front.ledge(t-.04,t+.04,y+.37,y+.409,.12,chalk);
  }
  // The covered loading line is on the western side of the internal loop.
  for(let i=0;i<23;i++){
    const t=(i+1)/24;
    west.panel(t-.014,t+.014,y+.045,y+.46,iron,'metal',.028);
    west.panel(t-.011,t+.011,y+.06,y+.435,i%5?'#8a9293':'#303f4a','metal',.038);
    west.ledge(t-.013,t+.013,y+.46,y+.493,.045,i%4?'#e6b44a':green);
    if(i%4===1)art.glowAt(west.point(t,y+.522,.29),1.1,1.32);
  }
  q.box(-3.74,0,.56,19.47,.048,y+.545,'#b3bcb9','metal');
  for(let i=-9;i<=9;i+=2){
    const low=q.grade(-3.96,i);
    q.box(-3.96,i,.032,.032,y+.55-low,low,iron);
  }
  yield;
  // Six module strings, interrupted along the ridge. North of the array
  // the same four lines of skylights continue to the far gable.
  const height=(u:number)=>top+.025+.22*(1-Math.abs(u)/3.5);
  const point=(u:number,v:number,h=0)=>q.point(u,v,height(u)+h);
  const sheet=(l:number,r:number,a:number,b:number,h:number,color:string)=>
    art.surface([point(l,a,h),point(l,b,h),point(r,b,h),point(r,a,h)],color,'metal');
  for(const side of [-1,1]){
    const edge=side*3.5;
    sheet(Math.min(0,edge),Math.max(0,edge),-9.9,9.9,0,side<0?'#e7e2d6':'#f3eee1');
    q.box(edge,0,.063,19.81,.067,top-.018,'#989b95');
    for(const end of [-9.89,9.89])
      art.surface([point(0,end),point(edge,end),q.point(0,end,top-.01)],'#d1d4d3');
    for(let row=0;row<26;row++){
      const v=row*.75-9.48;
      for(const u of [side*.94,side*2.6])sheet(u-.148,u+.148,v-.043,v+.043,.009,'#adb4b1');
    }
    for(const u of [side*.49,side*1.57,side*2.24]){
      for(let j=0;j<6;j++){
        const v=3.12+j*1.11;
        sheet(u-.31,u+.31,v,v+1.036,.026,'#324e5e');
        sheet(u-.291,u+.291,v+.025,v+1.01,.032,j%2?'#4f6977':'#496475');
        sheet(u-.009,u+.009,v+.024,v+1.015,.037,'#acb9bc');
        sheet(u-.29,u+.29,v+.51,v+.525,.038,'#9aafb6');
      }
    }
    yield;
  }
  q.box(0,0,.122,19.84,.048,top+.233,'#e9e4d7');
  for(let i=0;i<11;i++)q.box(0,-9+i*1.78,.19,.39,.083,top+.278,'#c2c4ba');
  // Ancillary roofs and parking on the far side of the dock lane.
  const office:Ring=[[234.3,-1949.79],[235.14,-1949.61],[235.35,-1950.58],[237.14,-1950.19],[237.57,-1952.21],[234.94,-1952.78]];
  const annex=block(art,office,.63,'#e7ddc4','#e9e4d8');
  roofEdge(art,office,annex.top+.02,chalk,.04);
  for(const face of annex.faces)if(face.length>1)
    for(const t of [.2,.5,.8])face.panel(t-.1,t+.1,annex.y+.26,annex.y+.46,'#435f6c','glass');
  for(const [x,z,w,d,turn] of [[234.68,-1947.44,.6,4.26,0],[234.66,-1928.66,2.32,.48,.145],
    [238.64,-1928.32,1.78,.36,.138],[240.55,-1927.67,.64,.42,.157]]){
    const shed=yard(art,x,z,turn),p=shed.rectangle(0,0,w,d);
    const s=block(art,p,.34,'#b6aea0','#aabac5');
    roofEdge(art,p,s.top+.01,'#e1ded6',.028);
  }
  for(let i=0;i<10;i++){
    const z=-1944.78+i*.335;
    if(i!==3&&i!==6)art.parkVehicle('car',234.46,z,0,.42,.047);
    art.path([[234.16,z-.163],[234.82,z-.163]],.015,.049,chalk);
  }
  for(const v of [-4.2,-3,-1.3,.9,2.6]){
    const [x,z]=q.at(-4.47,v);
    art.parkVehicle('truck',x,z,.202,.637,.054);
  }
  yield* perimeter(art,[[[233.23,-1928.35],[233.68,-1934.5],[234,-1944.9],[234.2,-1950.1],
    [234.84,-1952.94],[237.8,-1952.31]],[[238.04,-1951.39],[245.72,-1950.05]],
    [[233.23,-1928.35],[239.59,-1927.36]]]);
  for(const [x,z] of [[233.77,-1933.67],[234.16,-1942.11],[240.02,-1927.8]])poleLight(art,x,z,.64);
  grove(art,[[234.14,-1937.69],[234.15,-1939.25],[233.69,-1931.67],[233.55,-1929.88],
    [239.22,-1951.02],[240.17,-1950.88],[242.93,-1950.33],[244.47,-1949.99]]);
}

function* school(art:SiteArt){
  const p:Ring=[[223.31,-1854.34],[222.26,-1854.52],[221.67,-1850.97],
    [227.18,-1850.06],[227.32,-1850.94],[222.91,-1851.92]];
  const edge:Ring=[[227.71,-1850.87],[227.49,-1849.86],[221.13,-1850.85],
    [221.99,-1855.95],[223.01,-1856.59],[225.54,-1856.43],[227.33,-1852.39],[227.51,-1851.77]];
  art.grade(edge,.034,'#bf9e78');
  art.path([[228.41,-1851.04],[227.16,-1851.51],[224.84,-1852.19],[224.91,-1855.1]],.251,.047,'#d4b896');
  const {y,top,faces}=block(art,p,.537,'#ead3a2','#e5e0d3');
  roofEdge(art,p,top+.026,chalk,.05);
  for(const face of faces){
    if(face.length<1.3)continue;
    const bays=Math.floor(face.length/.51),court=face.nx>.8||face.nz<-.8;
    face.ledge(0,1,y-.137,y+.066,.028,'#44838e');
    face.ledge(0,1,top-.065,top,.103,'#34747a');
    for(let i=0;i<bays;i++){
      const t=(i+.5)/bays;
      if(court&&i%3===1){
        face.panel(t-.22/bays,t+.22/bays,y+.018,y+.34,'#435859');
        face.ledge(t-.36/bays,t+.36/bays,y-.045,y+.024,.15,'#c9b798');
      }else{
        face.panel(t-.27/bays,t+.27/bays,y+.124,y+.345,'#41636c','glass');
        face.ledge(t-.025/bays,t+.025/bays,y+.119,y+.35,.023,chalk);
        face.ledge(t-.32/bays,t+.32/bays,y+.348,y+.376,.076,chalk);
      }
    }
  }
  const east=edgeFacing(faces,1,.15);
  east.ledge(.13,.87,top-.04,top+.156,.113,'#235873');
  facadeMark(east,'ZPHS GUNDLAPOCHAMPALLY',.5,top+.053,1.63,.132,.127,chalk,false,null);
  yield;
  for(const [x,z,w,d,turn] of [[223.65,-1855.23,.91,1.36,.17],[224.93,-1855.31,.75,.93,-.02],[226.54,-1852.69,.62,.64,-.2]]){
    const wing=yard(art,x,z,turn).rectangle(0,0,w,d);
    const unit=block(art,wing,.358,'#e6ca91','#e9e5d7');
    const face=edgeFacing(unit.faces,0,1);
    face.panel(.34,.66,unit.y,unit.y+.24,'#426778');
    roofEdge(art,wing,unit.top+.021,chalk,.035);
  }
  yield* perimeter(art,[edge],'#3b6b6a');
  grove(art,[[221.87,-1853.41],[221.76,-1852.68],[221.59,-1851.74],[222.58,-1855.03],
    [223.11,-1856.12],[225.26,-1855.94],[225.89,-1854.63],[226.22,-1853.87],[224.15,-1852.06]]);
}

function* temple(art:SiteArt){
  const edge:Ring=[[226.68,-1848.05],[226.45,-1849.94],[221.44,-1850.74],
    [220.96,-1847.19],[223.38,-1845.91],[225.43,-1845.76],[226.36,-1847.15]];
  art.grade(edge,.025,'#d3b792');
  art.path([[227.59,-1847.26],[226.33,-1847.61],[225.1,-1847.79],[223.22,-1848.04]],.285,.04,'#dfc9a6');
  const q=yard(art,222.49,-1847.745,.163);
  const p=q.rectangle(0,0,1.78,.994),red='#af523d';
  const {top,y,faces}=block(art,p,.39,'#ffd795','#f2e3c2');
  roofEdge(art,p,top+.022,chalk,.05);
  for(const face of faces){
    face.ledge(0,1,top-.067,top-.03,.062,red);
    face.ledge(0,1,y-.056,y+.025,.046,red);
    if(face.nx>.9)face.panel(.27,.73,y+.012,y+.29,'#67432f');
    else for(let i=0;i<5;i++)face.ledge((i+.2)/5,(i+.44)/5,y+.014,y+.185,.019,chalk);
  }
  vimana(art,...q.at(-.34,0),top+.018,.684,q.angle,'#e99755','#a94431');
  yield;
  const hall=yard(art,224.29,-1848.53,.161);
  const canopy=hall.rectangle(0,0,1.66,.94);
  const cap=Math.max(...canopy.map(pt=>art.floor(...pt)))+.437;
  art.prism(canopy,cap,.046,'#dfe0d7','#91aebb');
  for(const v of [-.39,.39])for(let i=-2;i<=2;i++){
    const u=i*.38,base=hall.grade(u,v);
    hall.box(u,v,.064,.064,cap-base,base,chalk);
    hall.box(u,v,.098,.098,.13,base,red);
  }
  for(const [x,z,w,d] of [[223,-1849.87,1.48,.66],[222.53,-1848.96,.81,.56],
    [224.11,-1846.64,.97,.71],[225.24,-1849.7,1.03,.391]]){
    const wing=yard(art,x,z,.16).rectangle(0,0,w,d);
    const unit=block(art,wing,.339,'#e3c6a0','#c6b9a3');
    roofEdge(art,wing,unit.top+.022,chalk,.035);
    edgeFacing(unit.faces,1,0).panel(.32,.68,unit.y,unit.y+.254,'#634937');
  }
  yield* perimeter(art,[edge],red);
  grove(art,[[221.34,-1847.98],[221.57,-1848.89],[221.91,-1849.85],[222.81,-1846.76],
    [225.38,-1846.56],[225.61,-1847.02],[225.96,-1848.74],[226.19,-1849.54]]);
  poleLight(art,226.27,-1847.16,.47);
}

export const gundlaBuilders:Record<GundlaKey,(art:SiteArt)=>Generator<void>>={
  'gundla:dc':distributionCentre,
  'gundla:school':school,
  'gundla:temple':temple,
};
