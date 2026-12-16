import { edgeFacing, roofEdge, walls, word } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { type Ring, type SiteArt } from './site-model-kit';

const cream='#efd5a5',maroon='#813a49',trim='#f6e9d0',glass='#425257',sand='#c7b7a0';

// Local coordinates follow the solar rows on the south wing. Leave the existing
// access road and its turning loop in place. The only break faces the approach.
const perimeter:Ring=[
  [1.17,2.48],[-1.82,2.48],[-1.82,-.85],[-2.75,-1.55],[-2.75,-3.22],[-3.78,-3.22],
  [-3.78,-9.87],[-2.4,-10.05],[1.74,-9.12],[6.72,-7.79],[10.35,-6.85],
  [13.22,-5.39],[13.22,-1.65],[14.1,-1.02],[14.1,3.89],[14.34,4.47],
  [14.34,6.53],[11.44,6.22],[9.18,5.58],[5.99,5.58],[5.74,3.47],[4.89,2.57],[2.4,2.48],
];

function grounds(art:SiteArt,f:Yard){
  const {at,grade,point,box,rectangle}=f;
  const loop=perimeter.map(([x,z])=>at(x,z));
  art.grade(loop,.053,'#829563');
  for(let j=1;j<perimeter.length;j++){
    const [a,b]=perimeter[j-1],[c,d]=perimeter[j],count=Math.ceil(Math.hypot(c-a,d-b)/.79);
    for(let i=0;i<count;i++){
      const u=a+(c-a)*i/count,v=b+(d-b)*i/count,x=u+(c-a)/count,z=v+(d-b)/count;
      const y=grade(u,v),h=grade(x,z);
      const wall=point(x,z,h+.294),start=point(u,v,y+.294);
      art.surface([point(u,v,y),start,wall,point(x,z,h)],'#c8bda9');
      art.beam(start,wall,.041,'#a47662');
      box(u,v,.067,.067,.32,y,'#ead9b9');
    }
  }
  for(const x of [1.17,2.4]){
    const y=grade(x,2.48);
    box(x,2.48,.15,.17,.53,y,maroon);
    box(x,2.48,.19,.21,.048,y+.53,trim);
    for(let i=0;i<6;i++)box(x,2.33-i*.074,.023,.024,.27,grade(x,2.33-i*.074)+.08,'#454845');
    box(x,2.12,.028,.49,.026,y+.33,'#454845');
  }
  const sill=Math.max(grade(1.17,2.48),grade(2.4,2.48))+.55;
  box(1.785,2.48,1.62,.2,.155,sill,cream);
  word(edgeFacing(walls(art,rectangle(1.785,2.48,1.62,.2)),0,1),'ST FRANCIS COLLEGE',.5,sill+.075,.018,maroon);
  art.grade(rectangle(3.83,.68,8.83,1.96),.081,sand);
  art.grade(rectangle(7.55,1.47,1.65,2.05),.084,sand);
  art.grade(rectangle(-.69,1.08,1.96,1.56),.083,'#bab2a1');
  art.path([at(-1.6,-3.57),at(-1.6,-2.09),at(-.38,-1.36),at(-.38,.65)],.36,.092,sand);
  art.path([at(7.44,-5.81),at(8.03,-5.2),at(8.03,.42),at(7.43,1.48),at(6.52,2.51)],.32,.096,sand);
  art.path([at(8.72,1.07),at(8.21,2.01),at(7.32,2.53),at(7.26,3.46)],.37,.094,sand);
  art.path([at(10.35,1.59),at(10.35,2.68),at(11.92,4.27),at(11.92,5.69)],.24,.093,sand);
  const island=at(6.84,1.42),y=grade(6.84,1.42);
  art.cylinder(...island,.50,.067,y+.082,trim,24);
  art.cylinder(...island,.45,.016,y+.15,'#648453',24);
  art.cylinder(...island,.135,.26,y+.166,'#b79d7d',10,.091);
  art.ellipsoid(...island,y+.498,.085,.105,.085,'#ddd2b7');
  for(let i=0;i<14;i++){
    const t=Math.PI*i/7;
    art.ellipsoid(...at(6.84+.34*Math.cos(t),1.42+.34*Math.sin(t)),y+.19,.061,.042,.061,i%2?'#b75949':'#ffcf62');
  }
  for(const [x,z] of [[1.03,2.18],[2.61,2.19],[5.8,.29],[7.92,1.77],[9.62,4.25],[-1.97,-2.72],[12.28,-3.98]]){
    const base=grade(x,z);
    art.cylinder(...at(x,z),.018,.53,base,'#464d47',6);
    art.lamp(...at(x,z),base+.53);
  }
}

// Paired windows, shaded galleries and the projecting screen beside the entry
// follow the college photograph at sfc.ac.in/assets/images/ug.JPG.
function academic(art:SiteArt,f:Yard,outline:Ring,court?:Ring) {
  const {grade,box,at,rectangle}=f;
  const base=Math.max(...outline.map(p=>art.floor(...p)))+.082;
  const top=base+1.46;
  const bottom=Math.min(...outline.map(p=>art.floor(...p)))-.04;
  art.prism(outline,bottom,top-bottom,cream,'#c5bbaa',court?[court]:[]);
  for(const ring of court?[outline,court]:[outline]){
    roofEdge(art,ring,top+.021,trim,.062);
    const inside=ring===court;
    for(const face of walls(art,ring,inside)){
      if(face.length<.32)continue;
      const count=Math.max(1,Math.round(face.length/.575));
      for(let floor=0;floor<4;floor++){
        const h=base+floor*.36;
        face.ledge(0,1,h+.314,h+.35,inside?.10:.046,inside?trim:'#e6be94');
        if(inside)face.panel(0,1,h+.064,h+.31,'#5b5148');
        for(let i=0;i<count;i++){
          const t=(i+.5)/count;
          if(inside){
            face.ledge(i/count,(i+.103)/count,h,h+.316,.087,maroon);
            face.panel(i/count,(i+1)/count,h+.055,h+.139,cream,'solid',.077);
          }else{
            const light=(i+floor*3)%7===1?'window-light':'glass';
            face.panel(t-.286/count,t+.286/count,h+.084,h+.282,glass,light);
            face.panel(t-.024/count,t+.024/count,h+.081,h+.285,trim,'solid',.016);
            face.ledge(t-.32/count,t+.32/count,h+.065,h+.085,.031,'#c19269');
            face.ledge(i/count,(i+.104)/count,h+.289,h+.367,.055,maroon);
          }
        }
      }
    }
  }
  if(!court)return top;
  const door=3.28;
  box(door,.035,1.18,.074,.34,base,'#342b2b');
  box(door,.227,1.45,.49,.128,base+.328,cream);
  for(const x of [door-.64,door+.64]){
    box(x,.416,.10,.112,.365,grade(x,.416)+.073,maroon);
    box(x,.416,.14,.14,.065,base+.41,'#c7a875');
  }
  word(edgeFacing(walls(art,rectangle(door,.227,1.45,.49)),0,1),'ST FRANCIS COLLEGE',.5,base+.393,.016,maroon);
  for(let i=-1;i<=1;i++)box(door+i*.277,.082,.26,.038,.298,base,glass,'glass');
  box(4.41,.063,.746,.159,1.768,base,maroon);
  box(4.29,.15,.428,.027,1.18,base+.29,'#554c44');
  for(let i=0;i<24;i++)box(4.29,.17,.452,.039,.022,base+.312+i*.049,trim);
  box(4.4,.16,.72,.053,.186,base+1.235,maroon);
  const sign=edgeFacing(walls(art,rectangle(4.4,.16,.72,.053)),0,1);
  word(sign,'ST FRANCIS COLLEGE',.5,base+1.36,.009,trim);
  word(sign,'FOR WOMEN',.5,base+1.296,.009,trim);
  box(4.41,.023,.862,.58,.049,base+1.756,trim);
  box(door,.077,.92,.044,.266,base+.51,'#353841');
  art.uplight(...at(door,.51),2.5,10);
  for(const x of [1.22,1.55,1.88,2.21,4.22,4.55,4.88,5.21,5.54]){
    const z=.32,h=grade(x,z);
    art.cylinder(...at(x,z),.049,.089,h+.082,maroon,7,.078);
    art.ellipsoid(...at(x,z),h+.226,.112,.116,.109,'#456b3f');
  }
  return top;
}

function solar(f:Yard,x:number,z:number,w:number,d:number,y:number,cols:number,rows:number){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    f.box(x+w*((i+.5)/cols-.5),z+d*((j+.5)/rows-.5),w/cols-.036,d/rows-.052,.025,y,'#354958','roof-glazing');
  }
}

export function* college(art:SiteArt){
  const f=yard(art,-44.95,-357.35,.126);
  const {at,box,grade,rectangle}=f;
  grounds(art,f);
  const court=rectangle(4.19,-3.56,3.57,2.99);
  const outline:Ring=[at(-.1,0),at(-.1,-2.11),at(.65,-2.11),at(.65,-7.08),at(2.18,-7.08),
    at(2.18,-6.67),at(7.59,-6.67),at(7.59,-5.17),at(7.17,-5.17),at(7.17,0)];
  const roof=academic(art,f,outline,court);
  solar(f,4.32,-.956,5.1,1.56,roof,5,4);
  box(1.46,-3.61,1.47,6.77,.06,roof,'#d4b59e');
  box(4.9,-5.88,5.13,1.36,.065,roof,'#aab4bc','metal');
  box(6.57,-3.53,1.01,3.24,.068,roof,'#aab4bc','metal');
  art.grade(court,.086,sand);
  art.grade(rectangle(4.19,-3.56,2.96,2.39),.096,'#779c4c');
  for(const z of [-4.55,-2.56])for(const x of [2.93,3.32,5.04,5.43]){
    art.tree(...at(x,z),.36,'#486d38');
  }
  box(4.19,-4.83,1.15,.34,.33,grade(4.19,-4.83)+.076,cream);
  box(4.19,-4.64,.86,.048,.257,grade(4.19,-4.83)+.086,glass,'glass');
  art.uplight(...at(4.19,-4.39),2.3,7);
  yield;
  const east=academic(art,f,[at(8.72,-4.61),at(12.13,-4.61),at(12.13,-3.64),
    at(11.21,-3.64),at(11.21,1.56),at(8.72,1.56)]);
  solar(f,9.93,-1.5,1.77,5.48,east,4,14);
  box(10.34,1.601,.76,.093,.31,east-1.46,glass,'glass');
  box(10.34,1.76,1.06,.42,.05,east-1.15,maroon);
  const bridge=Math.min(roof,east)-.74;
  box(7.945,-.85,1.56,.56,.065,bridge,cream);
  box(7.945,-.85,1.56,.59,.054,bridge+.35,'#ba8067');
  for(const z of [-1.09,-.61]){
    box(7.945,z,1.56,.05,.105,bridge+.06,trim);
    for(let i=1;i<=4;i++)box(7.17+i*.31,z,.045,.045,.31,bridge+.05,maroon);
  }
  const stadium=rectangle(-1.66,-5.88,3.65,3.46),y=Math.max(...stadium.map(p=>art.floor(...p)));
  art.prism(stadium,y-.28,1.39,'#e7dabd','#a8b0b5');
  roofEdge(art,stadium,y+1.13,trim,.055);
  for(const wall of walls(art,stadium)){
    wall.ledge(0,1,y+.66,y+.72,.035,maroon);
    for(let i=0;i<10;i++)wall.panel((i+.11)/10,(i+.91)/10,y+.76,y+.99,glass,'glass');
  }
  box(-1.6,-4.13,.65,.055,.39,y,glass,'glass');
  box(-1.60,-3.92,1.16,.5,.064,y+.39,maroon);
  solar(f,-1.66,-5.88,3,2.61,y+1.11,5,7);
  // The court runs along the rail side of the quadrangle.
  art.grade(rectangle(3.82,-7.57,3.38,1.45),.085,'#c09c76');
  const lines=rectangle(3.82,-7.57,3.12,1.24);
  art.path([...lines,lines[0]],.023,.097,trim);
  art.path([at(3.82,-8.19),at(3.82,-6.95)],.02,.099,trim);
  for(const x of [2.26,5.38]){
    box(x,-7.57,.045,.67,.18,grade(x,-7.57)+.084,trim);
  }
  yield;
  // Keep canopies clear of the turning loop, balconies, walls and sport court.
  const groves:Ring=[
    [-3.19,-9.21],[-2.45,-9.32],[-1.72,-9.17],[-.85,-9.01],[.03,-8.93],[.65,-8.48],[1.34,-8.17],
    [6.03,-7.36],[6.69,-7.28],[7.38,-7.22],[8.12,-6.56],[8.86,-6.12],[9.68,-6.15],[10.83,-5.74],[11.7,-5.53],
    [-2.26,-3.51],[-.67,-3.48],[-.12,-2.78],[-1.42,-1.24],[-.89,-.69],[-1.22,.01],
    [12.72,-4.8],[12.06,-2.89],[12.72,-2.45],[12.18,-1.96],[11.93,-1.16],[12.88,-.75],
    [13.61,-.38],[12.33,.13],[13.16,.65],[11.92,1.06],[13.58,1.55],[12.51,1.97],[11.61,2.13],
    [13.34,2.62],[12.48,3.07],[13.32,3.58],[13.56,4.61],[12.65,4.54],
    [8.44,2.99],[9.28,2.34],[9.66,3.36],[8.33,4.89],[7.61,4.58],[6.71,4.88],[6.43,3.91],
  ];
  groves.forEach(([x,z],i)=>{
    art.tree(...at(x,z),.86+.086*(i%5),['#466832','#567d46','#416444','#6a8544'][i%4],i%9===3);
  });
  for(const x of [.46,6.05,7.93])art.tree(...at(x,.33),.59,'#597a3d',true);
}
