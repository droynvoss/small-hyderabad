import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three';
import type { SiteArt } from './site-model-kit';

export type BundPose='vivekananda'|'poet'|'scholar'|'saint'|'king'|'queen'|'statesman'|'orator'
  |'musician'|'monk'|'warrior'|'seated'|'mounted'|'radhakrishnan'|'ramadasu';

type Section=[height:number,x:number,z:number,width:number,depth:number];
type Joint=[x:number,y:number,z:number,radius:number];
const {sin,cos,PI,exp}=Math;

// A single smooth, indexed casting per plinth. Dimensions below are in a
// life-size millimetre frame. Local +Z faces the promenade.
export function bundSculpture(art:SiteArt,x:number,baseY:number,z:number,bearing:number,
  pose:BundPose,heightMetres?:number,color?:string){
  const swami=pose==='vivekananda',horse=pose==='mounted';
  const music=pose==='musician'||pose==='ramadasu';
  const sits=music||pose==='seated'||pose==='monk';
  const royal=horse||pose==='king'||pose==='warrior';
  const coat=pose==='statesman'||pose==='radhakrishnan'||pose==='scholar'||pose==='orator';
  const metal=new Color(color??(swami?'#eab43b':'#6c6a5d'));
  const vertices:number[]=[],indices:number[]=[],colors:number[]=[];
  const put=(a:number,b:number,c:number,t:number)=>{
    vertices.push(a,b,c);
    colors.push(metal.r*t,metal.g*t,metal.b*t);
  };
  // Join matching sections, sharing normals across every meridian. End caps
  // use triangle fans across the small terminal rings.
  function skin(rows:number,n:number,point:(row:number,theta:number)=>void){
    const begin=vertices.length/3;
    for(let i=0;i<rows;i++)for(let j=0;j<n;j++){
      point(i,2*PI*j/n);
      if(!i)continue;
      const a=begin+(i-1)*n+j,b=begin+(i-1)*n+(j+1)%n;
      indices.push(a,b,a+n,b,b+n,a+n);
    }
    for(const end of [0,rows-1]){
      const start=begin+end*n;
      for(let j=1;j<n-1;j++){
        if(end)indices.push(start,start+j,start+j+1);
        else indices.push(start,start+j+1,start+j);
      }
    }
  }
  function loft(rows:Section[],n:number,tone=1,detail?:(p:number[],theta:number)=>number){
    skin(rows.length,n,(row,a)=>{
      const [h,u,v,r,d]=rows[row];
      const p=[u+r*sin(a),h,v+d*cos(a)];
      const shade=detail?.(p,a)??1;
      put(p[0],p[1],p[2],tone*shade);
    });
  }
  // Transport a continuous cross-section through shoulders, elbows and wrists
  // so folded arms bend without the seams of a chain of separate cylinders.
  function sweep(rows:Joint[],n=7,tone=1){
    const tangent=new Vector3(),side=new Vector3(),out=new Vector3();
    skin(rows.length,n,(i,a)=>{
      if(!a){
        const l=rows[Math.max(0,i-1)],r=rows[Math.min(rows.length-1,i+1)];
        tangent.set(r[0]-l[0],r[1]-l[1],r[2]-l[2]).normalize();
        if(!i)side.set(Math.abs(tangent.x)>.8?0:1,0,Math.abs(tangent.x)>.8?1:0);
        side.addScaledVector(tangent,-side.dot(tangent)).normalize();
        out.crossVectors(side,tangent);
      }
      const [u,y,v,r]=rows[i],a1=r*sin(a),a2=r*cos(a);
      put(u+a1*side.x+a2*out.x,y+a1*side.y+a2*out.y,v+a1*side.z+a2*out.z,tone);
    });
  }

  const lift=sits?-681:horse?685:0;
  if(horse){
    // Rearing horse, as at the Shalivahana monument. The saddle rests behind
    // the withers, with a rider's leg over either side of the barrel.
    sweep([[0,740,-485,151],[0,830,-401,302],[0,1045,-217,331],[0,1270,12,322],
      [0,1462,169,305],[0,1677,212,214],[0,1931,316,151],[0,2027,437,129],
      [0,1984,572,118],[0,1879,755,74],[0,1852,789,61]],14);
    sweep([[0,1174,-329,40],[0,1451,-118,79],[0,1624,-11,92],[0,1815,79,67],[0,2018,248,55],[0,2092,390,32]],9,.59);
    sweep([[-238,1498,206,24],[-211,1376,326,32],[0,1312,423,36],[211,1376,326,32],[238,1498,206,24]],8,1.37);
    sweep([[0,891,-621,62],[0,708,-743,85],[0,404,-713,111],[0,74,-890,38]],8,.58);
    for(const k of [-1,1]){
      sweep([[k*169,943,-422,144],[k*181,720,-271,135],[k*189,490,-330,70],
        [k*188,322,-472,51],[k*171,118,-380,39],[k*167,55,-345,70],[k*167,2,-345,68]],9);
      const h=k*80;
      sweep([[k*182,1371,172,118],[k*176,1478,398,87],[k*171,1593+h,665,55],
        [k*171,1590+h,740,46],[k*163,1406+h,900,40],[k*159,1340+h,976,61]],8);
      sweep([[k*74,2070,411,42],[k*86,2212,412,5]],6);
      sweep([[k*106,1516,-118,92],[k*317,1350,117,78],[k*329,1228,90,69],[k*293,858,-93,49],[k*303,819,38,53]],8);
      sweep([[k*112,2055,421,16],[k*116,1955,523,17],[k*86,1851,674,14]],6,.66);
      sweep([[k*111,2022,527,17],[k*110,1988,554,21]],7,.54);
      sweep([[k*71,1898,689,11],[k*155,1764,454,13],[k*112,1735,229,14]],5,.65);
    }
  }else if(sits){
    for(const s of [-1,1]){
      sweep([[s*65,191,-78,123],[s*218,147,-24,120],[s*366,131,111,107],
        [s*346,100,203,89],[s*141,73,233,72],[-s*74,72,231,59],[-s*237,106,173,41]],10,.91);
    }
    loft([[0,0,17,232,174],[16,0,15,326,204],[75,0,17,365,217],[168,0,17,279,162]],12,.86);
  }else{
    for(const s of [-1,1]){
      const u=s*(swami?70:99),v=s*(swami?34:42);
      loft([[0,u,v+63,58,142],[21,u,v+65,59,143],[44,u,v+46,58,120],
        [73,u,v,48,77],[94,u,v,44,59]],swami?14:8,.76);
      loft([[67,u,v,52,61],[91,u,v,63,74],[124,u,v,52,61],[155,u,v,67,75],
        [262,u,v*.84,72,82],[441,u,v*.7,66,76],[538,u,v*.51+13,74,84],
        [695,u,8,90,99],[878,u,0,98,104]],swami?16:8,.92);
    }
    const hem=swami?318:coat?532:royal?588:101;
    const skirt:Section[]=[];
    for(const t of [0,.028,.15,.42,.67,.86,.95,1]){
      const width=(swami?233:coat?218:256)*(1-.16*t);
      skirt.push([hem+t*(997-hem),0,8,width,166-42*t]);
    }
    loft(skirt,swami?40:18,1,(p,a)=>{
      const t=(p[1]-hem)/(997-hem);
      const fold=sin(9*a+t*.75)+.4*cos(16*a-t*1.7);
      const front=Math.max(0,cos(a))**15;
      const r=(coat?4:11)*fold+front*16;
      p[0]+=r*sin(a);p[2]+=r*cos(a);
      p[1]+=9*cos(3*a)*(1-t);
      return .96+.114*fold-.34*front;
    });
  }

  const torso:Section[]=[[792,0,0,184,134],[897,0,0,198,145],[980,0,0,189,131],
    [1062,0,3,185,135],[1190,0,2,199,148],[1272,0,2,217,151],
    [1353,0,0,219,124],[1396,0,0,188,106],[1420,0,2,104,92],
    [1435,0,2,79,80],[1505,0,9,74,70]];
  loft(torso.map(([h,u,v,w,d])=>[h+lift,u,v,w,d]),swami?32:12,1,(p,a)=>{
    const fold=sin(a*7+p[1]*.009);
    p[2]+=fold*6;
    return .96+.065*fold;
  });
  const arm=(rows:Joint[],n=8,tone=1)=>sweep(rows.map(([u,h,v,r])=>[u,h+lift,v,r]),n,tone);
  if(swami){
    // Crossed wrists, folded sleeves, the overlaid fingers of the right hand
    // and two unequal sash ends visible on the Tank Bund memorial.
    for(const s of [-1,1]){
      arm([[s*134,1341,8,51],[s*184,1327,16,86],[s*219,1295,43,91],
        [s*243,1231,95,82],[s*257,1154,157,79],[s*243,1118,199,78],
        [s*183,1126,214,76],[s*104,1164+s*29,212,74],[s*35,1195+s*40,205+s*38,65],
        [-s*73,1230+s*36,185+s*46,56],[-s*132,1256+s*35,171+s*26,51]],18);
      arm([[-s*134,1256+s*35,172+s*26,47],[-s*166,1272+s*35,155+s*26,43],
        [-s*194,1282+s*35,135+s*26,35]],12,1.13);
      for(let j=0;j<4;j++)arm([[-s*177,1253+j*16+s*35,161+s*24,10],
        [-s*213,1264+j*15+s*35,146+s*21,10],[-s*232,1261+j*13+s*35,126+s*17,6]],6,1.08);
      loft([[s>0?576:670,73*s,188,23,13],[712,71*s,184,35,21],[896,52*s,161,36,21],
        [982,42*s,148,34,16],[1023,51*s,131,22,13]],12,1.03);
    }
    for(let j=0;j<3;j++){
      const h=955+j*19;
      loft([[h,0,2,199,145],[h+11,0,2,208,154],[h+23,0,2,199,145]],32,1.08,(p,a)=>{
        p[1]+=14*sin(a)+3*sin(5*a);
        return .99+.08*cos(a*12);
      });
    }
    loft([[1406,0,5,110,104],[1437,0,7,91,94],[1459,0,9,83,84]],24,1.12);
  }else{
    for(const s of [-1,1]){
      const shoulder:Joint[]=[[s*161,1333,5,53],[s*208,1303,14,72]];
      if(((music||pose==='orator')&&s===-1)||(royal&&!horse&&s===1)){
        const liftHand=pose==='orator';
        arm([...shoulder,[s*291,1126,83,54],[s*326,1156,165,46],
          [s*304,liftHand?1433:1238,257,33],[s*309,liftHand?1510:1317,266,44],
          [s*312,liftHand?1591:1366,274,20]]);
      }else if(pose==='statesman'||pose==='radhakrishnan'||royal&&!horse){
        arm([...shoulder,[s*244,1075,37,57],[s*249,897,60,44],[s*249,845,61,35],
          [s*242,788,80,42],[s*236,733,75,26]]);
      }else{
        arm([...shoulder,[s*267,1134,61,55],[s*254,1071,124,48],
          [s*(sits?204:126),sits?979:1085,210,36],[s*(sits?151:74),sits?956:1101,226,46],
          [s*(sits?113:39),sits?936:1111,219,27]]);
      }
    }
    if(music){
      // Traditional long-necked instrument with gourd and tuning pegs.
      loft([[146,-308,289,66,47],[178,-308,289,123,78],[290,-308,292,148,103],
        [389,-308,292,99,65],[465,-308,292,38,33]],12,1.11);
      sweep([[-308,418,282,42],[-308,1327,282,32]],9);
      for(let i=0;i<3;i++)sweep([[-371,1174+49*i,282,16],[-252,1174+49*i,282,12]],6,.83);
    }else if(pose==='poet'||pose==='scholar'||pose==='seated'){
      const h=sits?264:1089;
      for(const k of [-1,1])loft([[h-34,k*88,229,88,61],[h,k*88,229,91,70],[h+14,k*88,222,89,64]],8,1.2);
      sweep([[-131,h-6,246,9],[-47,h+171,237,6]],5,.7);
    }
    if(royal&&!horse){
      sweep([[311,47,261,17],[311,1311,261,22],[311,1580,261,20],[311,1740,261,47],[311,1946,261,3]],7,1.1);
    }
    if(!coat||pose==='scholar'){
      arm([[-102,1412,32,22],[-137,1383,97,25],[-126,1290,143,24],
        [-70,1198,159,17],[0,1163,162,15],[70,1198,159,17],[126,1290,143,24],
        [137,1383,97,25],[102,1412,32,22]],6,1.17);
    }
  }

  const head=(rows:Section[],n:number,tone=1,detail?:(p:number[],a:number)=>number)=>
    loft(rows.map(([y,u,v,w,d])=>[y+lift,u,v,w,d]),n,tone,detail);
  // The profile narrows below the cheekbones. Model the features in the
  // facial surface itself so the brow and nose have a continuous highlight.
  const face:Section[]=[[1467,0,68,41,49],[1483,0,42,67,86],[1500,0,29,78,93],
    [1512,0,21,84,102],[1525,0,16,88,104],[1544,0,14,94,105],
    [1563,0,13,95,104],[1577,0,12,94,103],[1591,0,10,94,106],
    [1607,0,9,96,106],[1631,0,6,97,107],[1663,0,5,88,99],
    [1690,0,6,64,69],[1706,0,9,31,37]];
  head(swami?face:face.filter((_,i)=>![1,2,4,6,9,11].includes(i)),swami?44:16,1.06,(p,a)=>{
    if(cos(a)<0)return .9;
    const bump=(u:number,h:number,w:number,d:number)=>exp(-(((Math.abs(p[0])-u)/w)**2+((p[1]-lift-h)/d)**2));
    const eye=bump(36,1577,22,11),lip=bump(0,1512,32,5);
    p[2]+=bump(0,1544,16,19)*32+bump(0,1563,11,37)*15+bump(15,1544,10,10)*8
      +bump(43,1591,27,11)*9+bump(54,1552,25,20)*6-eye*14-lip*6;
    return 1-eye*.61-lip*.52-bump(12,1532,12,7)*.35-bump(42,1591,24,6)*.24;
  });
  for(const s of [-1,1])head([[1528,s*87,8,8,10],[1557,s*95,9,14,17],[1583,s*90,9,8,12]],swami?10:6);
  if(swami||pose==='radhakrishnan'||pose==='scholar'||music){
    const rows:Section[]=[];
    for(let i=0;i<= (swami?6:3);i++){
      const h=1607+i*(swami?18:31),r=115+11*sin(i*.84);
      rows.push([h,0,6,r,r+8],[h+6,0,6,r+6,r+14]);
    }
    rows.push([1735,0,5,88,86],[1754,1,3,57,48],[1763,8,5,15,11]);
    head(rows,swami?36:12,1.1,(p,a)=>{
      const taper=Math.min(1,(1764-p[1]+lift)/85);
      p[1]+=taper*(36*sin(a+.3)+18*Math.abs(cos(a+.51)));
      return .94+.11*cos((p[1]-lift)*PI/9+a);
    });
    if(swami)arm([[-41,1741,19,28],[-17,1768,26,26],[2,1778,23,12],[26,1762,20,22]],12);
  }else if(royal){
    head([[1604,0,2,102,116],[1627,0,2,126,132],[1652,0,2,117,124],
      [1664,0,4,127,133],[1681,0,4,118,127],[1724,0,4,86,97],
      [1756,0,4,72,82],[1773,0,4,81,88],[1803,0,2,38,41],[1840,0,2,9,12]],14,1.1);
  }else if(pose!=='monk'){
    head([[1588,0,0,95,105],[1648,0,0,103,112],[1688,0,0,79,91],
      [1714,0,0,24,30]],12,.58,(p,a)=>{p[1]+=35*cos(a);return 1+.08*sin(a*7);});
    if(pose==='saint'||pose==='poet'){
      head([[1306,0,135,14,22],[1415,0,119,69,45],[1493,0,78,82,61],[1520,0,67,76,48]],10,.81);
      head([[1692,0,-41,50,54],[1749,0,-57,62,60],[1787,0,-45,15,23]],10,.8);
    }
  }
  if(pose==='queen'){
    // Sari edge descends from the left shoulder and gathers over the waist.
    arm([[141,1398,43,43],[179,1312,114,48],[42,1152,164,51],[-143,1005,119,48],[-167,899,98,46]],10,1.24);
    for(const s of [-1,1])head([[1391,s*105,31,23,23],[1464,s*112,13,34,31],[1548,s*109,5,25,29]],8,.81);
  }else if(pose==='warrior'){
    // Raise a convex buckler in front of the left hand.
    loft([[103,-256,-787,150,150],[125,-256,-787,199,199],[149,-256,-787,195,195],
      [166,-256,-787,169,169],[189,-256,-787,83,83],[217,-256,-787,34,34]],14,.87,p=>{
      const front=p[1];p[1]=-p[2];p[2]=front;
      return front===149?1.5:1;
    });
    arm([[-202,1333,19,78],[-104,1290,159,23],[152,980,96,29]],7,1.25);
  }
  if(pose==='ramadasu'){
    // Tank Bund group (Wikimedia Commons, Monuments_on_tank_bund.JPG):
    // the tambura player is forward of a seated pair and a standing archer.
    // Raise the rear group on two low stepped castings.
    for(let i=0;i<vertices.length;i+=3){vertices[i]-=182;vertices[i+2]+=207;}
    for(const [u,v,w,d,h] of [[-182,197,499,335,24],[-125,-272,465,321,242],[566,-118,241,238,161]]){
      loft([[0,u,v,w,d],[h*.71,u,v,w,d],[h*.85,u,v,w+12,d+12],[h,u,v,w+12,d+12]],12,.83);
    }
    function deity(u:number,v:number,waist:number,k:number,standing:boolean){
      function profile(rows:Section[],tone=1,n=10){
        loft(rows.map(([h,a,b,r,d])=>[waist+k*h,u+a*k,v+b*k,r*k,d*k]),n,tone);
      }
      function limb(rows:Joint[],tone=1){
        sweep(rows.map(([a,b,c,r])=>[u+k*a,waist+k*b,v+k*c,k*r]),7,tone);
      }
      profile([[-103,0,2,186,132],[37,0,3,168,124],[138,0,0,145,114],[300,0,4,198,122],
        [398,0,2,221,118],[452,0,4,177,93],[481,0,4,66,73],[551,0,0,67,68]]);
      profile([[499,0,47,47,64],[560,0,15,97,103],[622,0,5,104,115],[701,0,0,94,103]],1.05);
      profile([[659,0,0,117,124],[691,0,0,133,143],[708,0,0,116,124],
        [799,0,0,86,92],[830,0,0,96,102],[893,0,0,59,60],[961,0,0,11,14]],1.13,12);
      profile([[653,0,116,28,18],[737,0,113,33,34],[813,0,90,10,17]],1.32);
      limb([[-118,442,72,22],[0,307,123,19],[118,442,72,22]],1.24);
      for(const s of [-1,1]){
        limb([[s*180,387,0,68],[s*226,348,17,73],[s*257,160,39,54],
          [s*268,148,106,52],[s*269,222,201,38],[s*275,268,214,50]]);
        if(standing){
          limb([[s*80,-13,15,105],[s*126,-266,38,98],[s*106,-413,47,69],
            [s*95,-582,7,65],[s*91,-773,12,43],[s*108,-774,112,57]]);
          limb([[s*274,155,225,16],[s*274,313,215,19],[s*271,691,198,11],[s*268,776,199,28],[s*269,837,201,3]]);
        }else{
          limb([[s*77,0,0,119],[s*304,-96,72,109],[s*231,-148,199,81],[-s*160,-157,185,58]]);
        }
      }
      if(standing)profile([[-314,0,20,224,151],[-244,0,18,214,142],[-53,0,3,199,148],
        [10,0,0,217,152],[44,0,0,210,158]],.92);
    }
    deity(-148,-298,493,1.01,false);
    deity(129,-194,639,.51,false);
    deity(570,-88,907,.92,true);
    sweep([[361,160,29,12],[252,546,85,16],[278,887,101,18],[358,1171,86,17],[273,1434,97,14],[372,1733,81,9]],6);
  }

  // Scale to the human crown rather than the end of a spear or instrument.
  const crown=pose==='ramadasu'?1792:lift+(swami?1790:royal?1840:pose==='monk'?1706:
    pose==='poet'||pose==='saint'?1787:coat&&pose!=='radhakrishnan'&&pose!=='scholar'?1749:1763);
  const scale=(heightMetres??(swami?5.5:horse?4.4:pose==='ramadasu'?4.2:sits?2.4:3.6))/(10*crown);
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.rotateY(bearing);
  geometry.scale(scale,scale,scale);
  geometry.translate(x,baseY,z);
  art.coloredGeometry(geometry,'metal');
}
