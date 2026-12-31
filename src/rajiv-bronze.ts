import { BufferGeometry, Color, Float32BufferAttribute } from 'three';
import type { SiteArt } from './site-model-kit';

// Static memorial casts. Sections are measured in millimetres at life
// size, with depth positive towards the front of the plinth.
type Section=[height:number,x:number,depth:number,halfWidth:number,halfDepth:number];

// Cast heights in metres, excluding stonework. The two unmeasured figures
// use photographic estimates, not dimensions of other memorials to them.
const figureMetres={
  rao:16*.3048, // Telugu360, 28 June 2021, bronze alone
  bapuji:15*.3048, // New Indian Express, 22 September 2022, procurement
  rajiv:4.9, // Secretariat, estimated
  kaka:3.7, // Tank Bund, estimated to crown
};

export function bronzeFigure(art:SiteArt,x:number,base:number,z:number,
  pose:keyof typeof figureMetres='rajiv',bearing=Math.PI){
  const rao=pose==='rao',full=pose==='rajiv'||rao;
  const vertices:number[]=[],colors:number[]=[],indices:number[]=[];
  const {sin,cos,exp,PI}=Math;
  // Scale to the crown, not to a raised hand. World units are ten metres.
  const scale=figureMetres[pose]/(10*(rao?1692:1711));
  const c=cos(bearing)*scale,s=sin(bearing)*scale;
  const bronze=new Color(rao?'#968a79':pose==='rajiv'?'#b68145':'#d6a449');
  const patina=rao?new Color('#807567'):full?new Color('#855b35'):bronze.clone().multiplyScalar(.58),gold=new Color('#ce9959');
  // Loft anatomical cross sections. Shared rings carry smooth normals
  // through the jaw, neck, shoulders, elbows, wrists and garment folds.
  function loft(rows:Section[],segments:number,color:Color,
    sculpt?:(a:number,y:number,p:number[])=>number){
    if(!full)segments=Math.max(6,Math.ceil(segments*.48));
    let previous=-1;
    for(const [y,u,v,w,d] of rows){
      const start=vertices.length/3;
      for(let j=0;j<segments;j++){
        const a=j*2*PI/segments;
        const p=[u+w*sin(a),y,v+d*cos(a)];
        const shade=sculpt?.(a,y,p)??1;
        if(pose==='kaka')p[0]*=1.16;
        if(rao){
          // Broad jaw, fuller cheeks and a slightly stooped neck.
          if(y>1430){p[0]*=1.055;p[2]+=Math.min(1,(y-1430)/90)*28;}
          else if(y>620&&Math.abs(u)>200)p[0]*=1.09;
        }
        vertices.push(x+p[0]*c+p[2]*s,base+p[1]*scale,z+p[2]*c-p[0]*s);
        colors.push(color.r*shade,color.g*shade,color.b*shade);
        const k=(j+1)%segments;
        if(previous>=0)indices.push(previous+j,previous+k,start+j,start+j,previous+k,start+k);
      }
      previous=start;
    }
  }
  for(const side of [-1,1]){
    // Slightly staggered stance, gathered churidar cuffs and low shoes.
    const u=side*94,v=side*63;
    loft([[0,u,v+54,46,128],[9,u,v+54,55,137],[22,u,v+54,54,136],
      [42,u,v+51,55,131],[56,u,v+32,51,112],[81,u,v,46,73],[89,u,v,40,57]],14,patina);
    loft([[62,u,v,47,60],[94,u,v,52,64],[108,u,v,45,55],[126,u,v,55,62],
      [147,u,v,48,52],[180,u,v,52,62],[270,u,v*.89,64,73],[378,u,v*.7,78,85],
      [470,u,v*.53+19,69,79],[541,u,v*.48+21,76,80],[664,side*87,10,85,86]],14,bronze,
      (a,y,p)=>{p[2]+=4*cos(a*5+y*.02);return .92+.08*sin(a*4+y*.014)});
  }
  if(rao||pose==='bapuji'){
    // Drapery wraps both legs, with diagonal swags tucked into a pleated fall.
    const folds:Section[]=[];
    for(let i=0;i<=32;i++){
      const t=i/32;
      folds.push([31+t*536,0,7,166+t*17,110+t*13]);
    }
    loft(folds,48,bronze,(a,y,p)=>{
      const front=Math.max(0,cos(a));
      const pleat=front**9;
      const fall=sin(28*a+sin(y*.009)-y*.005);
      const wrap=sin(.047*y+5*cos(a-.4)+2*sin(a));
      const f=14*pleat*fall+12*(1-pleat)*wrap;
      p[0]+=f*sin(a);p[2]+=f*cos(a)+pleat*52;
      p[1]+=Math.max(0,1-y/145)*(18+16*cos(3*a));
      return .9+f*.016;
    });
    loft([[479,0,0,1,1],[480,0,0,239,168],[506,0,0,240,166],
      [584,0,0,234,167],[696,0,0,228,167],[833,0,0,222,156]],40,bronze,
      (a,y,p)=>{
        const fold=sin(11*a+.003*y)*Math.max(0,850-y)/42;
        p[2]+=fold*cos(a);p[0]+=fold*sin(a);p[1]+=12*cos(2*a);
        return .94+.013*fold;
      });
    // Straight buttoned jacket, standing collar and the two ends of the stole.
    loft([[779,0,0,227,174],[793,0,0,232,176],[914,0,6,228,178],
      [1010,0,11,225,174],[1128,0,6,217,165],[1240,0,0,212,150],
      [1321,0,0,210,128],[1377,0,0,175,99],[1402,0,0,98,88],
      [1409,0,0,89,84],[1452,0,0,87,81],[1454,0,0,65,62]],36,bronze,
      (a,y,p)=>{
        p[2]+=4*sin(a*7+y*.015);
        p[1]+=9*cos(a*2);
        return 1-.18*exp(-((p[0]/10)**2));
      });
    if(rao)for(const side of [-1,1]){
      loft([[1192,side*142,115,54,22],[1204,side*142,116,56,24],
        [1320,side*141,94,55,28],[1390,side*121,52,49,37],
        [1417,side*96,10,36,49],[1425,side*85,0,16,36]],20,patina,
        (a,_y,p)=>{p[2]+=4*sin(a*8);return 1.13+.11*sin(a*8)});
    }
    for(const [h,d] of [[824,174],[939,185],[1054,182],[1169,168],[1284,139],[1401,92]])
      loft([[h-10,0,d,2,3],[h,0,d,10,9],[h+10,0,d,2,3]],8,patina);
  }else{
    // The pleats spread above the leading knee and gather at the waist.
    loft([[553,0,3,1,1],[556,0,3,203,147],[573,0,3,204,146],[644,0,1,201,142],
      [730,0,0,193,135],[806,0,0,181,130],[910,0,0,177,127],[1010,0,0,166,119]],36,bronze,
      (a,y,p)=>{
        const f=sin(13*a+.6*sin(3*a)+y*.004)*Math.max(0,960-y)/43;
        p[0]+=sin(a)*f;p[2]+=cos(a)*f+sin(a)*22;
        p[1]+=Math.min(1,(980-y)/425)*(13*sin(4*a)+21*sin(a));
        return .97+.018*f;
      });
    // High-buttoned vest, stand collar and slightly dropped right shoulder.
    loft([[807,0,0,161,114],[825,0,0,192,147],[847,0,0,191,145],
      [948,0,0,178,139],[1043,0,2,174,137],[1124,0,1,181,139],[1206,0,2,194,136],
      [1284,0,0,203,131],[1340,0,0,211,113],[1375,0,0,192,94],[1407,0,0,95,85],
      [1412,0,0,86,81],[1452,0,0,81,77],[1456,0,0,70,65]],32,patina,
      (a,y,p)=>{
        p[1]+=sin(a)*8+Math.max(0,884-y)*.87*Math.pow(Math.max(0,cos(a)),35);
        const b=sin(5*a+y*.034)*exp(-(((y-1050)/116)**2));
        p[2]+=3*b;
        return 1.1+.08*b;
      });
    for(const [h,d] of [[921,141],[1022,140],[1123,142],[1224,138],[1325,119],[1418,82]])
      loft([[h-10,0,d,2,3],[h,0,d,10,8],[h+10,0,d,2,3]],8,gold);
  }
  for(const s of [-1,1]){
    if(pose==='kaka'&&s===-1){
      // Raised right palm, thumb inward. The upper arm runs out from the shoulder.
      loft([[1194,-178,7,27,35],[1234,-227,12,64,73],[1301,-267,25,113,81],
        [1360,-317,36,117,70],[1416,-386,47,75,64],[1481,-423,61,60,58],
        [1570,-442,77,55,54],[1690,-450,98,48,46],[1749,-458,111,52,46]],14,bronze);
      loft([[1732,-457,111,32,29],[1778,-460,118,49,25],[1842,-466,120,48,22]],12,bronze);
      for(let i=0;i<4;i++){
        const u=-498+i*22;
        loft([[1830,u,120,12,15],[1886,u-4,119,11,11],[1919-Math.abs(i-2)*10,u-9,124,7,7]],8,bronze);
      }
      loft([[1778,-431,122,17,17],[1811,-411,128,14,14],[1844,-400,132,8,8]],8,bronze);
      continue;
    }
    const reach=!rao&&s===1?62:0;
    // Each sleeve follows a shoulder-to-cuff curve. The slight bend
    // at the elbow is mirrored in the creases across the fabric.
    loft([[809,247*s,85+reach,41,46],[838,249*s,77+reach,48,52],
      [850,251*s,72+reach,43,49],[878,254*s,68+reach,51,57],
      [945,261*s,29+reach*.75,58,61],[1009,264*s,2+reach*.43,62,68],
      [1036,261*s,-4+reach*.38,55,60],[1058,259*s,-9+reach*.3,67,66],
      [1089,257*s,-10,59,70],[1180,237*s,-7,67,76],[1280,212*s,0,70,82],
      [1338,193*s,0,69,69],[1364,176*s,0,52,48],[1375,162*s,0,21,18]],16,bronze,
      (a,y,p)=>{const fold=sin(5*a+y*.036);p[0]+=fold*4;p[1]+=cos(a)*(y<1100?14:4);return .95+.08*fold});
    loft([[684,s*232,117+reach,12,23],[708,s*244,110+reach,25,39],
      [752,s*251,97+reach,32,44],[786,s*248,90+reach,30,36],[839,s*247,83+reach,30,34]],12,bronze);
    for(let i=0;i<4;i++){
      const f=reach+73+i*18;
      loft([[652+Math.abs(i-1)*10,s*218,f+18,5,6],[675+Math.abs(i-1)*7,s*231,f+14,10,10],
        [704,s*246,f+7,11,11],[730,s*250,f,10,11]],7,bronze);
    }
    loft([[711,s*226,158+reach,8,7],[734,s*228,151+reach,15,15],[777,s*238,118+reach,19,18]],9,bronze);
  }
  // Model the facial planes directly in the head surface. The bridge,
  // nostrils, lips, brows and eye sockets share the same continuous skin.
  loft([[1422,0,0,63,58],[1455,0,5,63,61],[1466,0,16,62,74],
    [1479,0,29,58,88],[1490,0,27,69,93],[1501,0,22,76,96],[1508,0,20,80,98],
    [1516,0,19,82,97],[1525,0,18,85,97],[1533,0,16,88,99],[1542,0,15,90,99],
    [1552,0,15,92,99],[1566,0,15,92,99],[1576,0,14,92,98],[1586,0,13,92,100],
    [1599,0,12,91,102],[1613,0,10,91,104],[1638,0,7,91,103],[1661,0,5,81,94],
    [1681,0,5,59,69],[1692,0,5,2,3]],48,bronze,
    (a,y,p)=>{
      if(cos(a)<0||y<1475)return 1;
      const bump=(u:number,h:number,w:number,d:number)=>exp(-(((Math.abs(p[0])-u)/w)**2+((y-h)/d)**2));
      const eyes=bump(35,1575,20,11),lip=bump(0,1508,32,4);
      p[2]+=30*bump(0,1542,13,17)+14*bump(0,1564,11,29)+10*bump(14,1536,9,9)
        +8*bump(0,1507,28,11)-lip*6-11*eyes+8*bump(35,1596,26,10)+6*bump(50,1553,26,19);
      return 1.05-.47*eyes-.44*lip-.25*bump(10,1532,10,5)-.25*bump(36,1590,27,7);
    });
  for(const s of [-1,1])loft([[1523,89*s,8,6,7],[1536,91*s,7,12,17],
    [1569,93*s,5,14,19],[1586,90*s,7,7,10]],10,bronze);
  if(rao){
    // A receding fringe follows the sides and back of the bare crown.
    loft([[1550,0,2,92,104],[1590,0,1,94,111],[1622,0,2,94,111],[1652,0,3,89,102]],40,patina,
      (a,_y,p)=>{p[2]-=Math.max(0,cos(a))*52;p[1]-=19*cos(a);return 1+.06*cos(26*a)});
  }else loft([[1520,0,0,94,107],[1580,0,0,98,114],[1610,0,0,101,117],
    [1642,0,0,101,117],[1663,-2,2,96,109],[1683,-4,3,81,93],
    [1699,-6,5,59,70],[1710,-6,6,25,29],[1711,-6,6,0,0]],36,patina,
    (a,y,p)=>{
      const sweep=sin(a*17-y*.035);
      p[1]+=Math.max(0,(1642-y)/122)*(50+73*cos(a)+12*sin(3*a));
      p[2]+=sweep*2;
      return .86+.12*sweep;
    });
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  art.coloredGeometry(geometry,'metal');
}
