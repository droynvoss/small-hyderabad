import { pointInPolygon } from './geo.mjs';
import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { parkingLane, parkingSpaces } from './landmark-parking';
import { dallasFootprints, equinoxPodium, equinoxTowers, gardeniaFootprints, nagarjunaFootprints } from './raidurg-neighbor-layout';
import { parkedCar } from './saidabad-art';
import { frame, type Ring, type SiteArt } from './site-model-kit';
import { raisedPlanter } from './streetscape-model-kit';
import type { MapPoint } from './transit-data';

const paving='#b5ae9c',stone='#b9b4a2',cream='#d2ccbb',rail='#56665e',lawn='#667e55';

function fence(art:SiteArt,paths:Ring[],wallHeight=.11,metalHeight=.18) {
  for(const path of paths)for(let i=1;i<path.length;i++){
    const [x,z]=path[i-1],[u,v]=path[i],length=Math.hypot(u-x,v-z);
    const at=(t:number,y:number):[number,number,number]=>{
      const a=x+(u-x)*t,b=z+(v-z)*t;
      return [a,art.floor(a,b)+y,b];
    };
    const runs=Math.max(1,Math.ceil(length/.62));
    for(let j=0;j<runs;j++){
      const a=j/runs,b=(j+1)/runs;
      art.beam(at(a,wallHeight*.46),at(b,wallHeight*.46),wallHeight,stone);
      art.beam(at(a,wallHeight),at(b,wallHeight),.042,cream);
      if(metalHeight){
        art.beam(at(a,wallHeight+metalHeight),at(b,wallHeight+metalHeight),.024,rail);
        const pickets=Math.max(2,Math.ceil(length/runs/.107));
        for(let k=0;k<pickets;k++){
          const t=a+(b-a)*(k+.5)/pickets;
          art.beam(at(t,wallHeight),at(t,wallHeight+metalHeight),.013,rail);
        }
      }
      const [px,py,pz]=at(a,0);
      art.box(px,pz,.078,.081,wallHeight+metalHeight+.045,py,stone);
    }
  }
}

function way(art:SiteArt,path:Ring,width=.32) {
  art.path(path,width,.046,paving);
  art.path(path,width*.83,.050,'#c1bbab');
}

function verge(art:SiteArt,outline:Ring,trees:MapPoint[]) {
  art.grade(outline,.025,lawn);
  for(const [x,z] of trees)art.tree(x,z,.67,lawn);
}

function gatehouse(art:SiteArt,a:MapPoint,b:MapPoint,title:string,tone:string,slatted=false) {
  const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const f=yard(art,x,z,Math.atan2(b[1]-a[1],b[0]-a[0]));
  const top=Math.max(art.floor(...a),art.floor(...b))+.48;
  for(const u of [-length*.5,length*.5]){
    const floor=f.grade(u,0);
    f.box(u,0,.16,.28,top-floor,floor,tone);
    f.box(u,0,.09,.291,.16,floor+.16,'#678080','glass');
  }
  const slab=f.rectangle(0,0,length+.22,.30);
  if(slatted){
    for(const v of [-.16,.16])f.box(0,v,length+.23,.095,.071,top,'#c1b397');
    for(let u=-length*.5;u<=length*.5;u+=.07)f.box(u,0,.031,.30,.057,top,'#b9ad94');
  }else art.prism(slab,top,.085,'#d3cebd','#969e96');
  const face=walls(art,slab)[slatted?2:0];
  word(face,title,.50,top+.05,Math.min(.024,length/(title.length*4.7)),slatted?'#e8dbc4':'#345279',false,.020,slatted?'lamp':'solid');
  art.glow(x,z,top-.06,1.7,2.0);
}

function pool(art:SiteArt,x:number,z:number,w:number,d:number,angle=0) {
  const f=yard(art,x,z,angle);
  art.grade(f.rectangle(0,0,w+.16,d+.16),.041,'#c0beb0');
  art.water(f.rectangle(0,0,w,d),.055,'#4e8c9f');
  for(const u of [-w*.38,w*.38]){
    for(const side of [-1,1]){
      const a=f.at(u+side*.032,-d*.54),b=f.at(u+side*.032,-d*.38);
      art.beam([a[0],f.grade(u,-d*.54)+.12,a[1]],[b[0],f.grade(u,-d*.38)+.12,b[1]],.016,'#c1c7bc');
    }
  }
}

function court(art:SiteArt,x:number,z:number,w:number,d:number) {
  const f=yard(art,x,z,.02);
  art.grade(f.rectangle(0,0,w+.25,d+.25),.028,'#a47d68');
  art.grade(f.rectangle(0,0,w,d),.039,'#527581');
  for(const u of [-w*.37,w*.37])art.path([f.at(u,-d*.43),f.at(u,d*.43)],.018,.044,'#dbd8c1');
  for(const v of [-d*.43,0,d*.43])art.path([f.at(-w*.38,v),f.at(w*.38,v)],.018,.044,'#dbd8c1');
  art.beam(f.point(-w*.42,0,f.grade(-w*.42,0)+.13),f.point(w*.42,0,f.grade(w*.42,0)+.13),.015,'#cbc9b7');
  for(const u of [-w*.43,w*.43]){
    const [a,b]=f.at(u,0),y=art.floor(a,b);
    art.box(a,b,.02,.02,.15,y,rail);
  }
  for(const u of [-w*.53,w*.53])poleLight(art,...f.at(u,-d*.39),.54);
}

function residence(art:SiteArt,ring:Ring,floors:number,height:number,gardenia:boolean,index:number) {
  const base=Math.min(...ring.map(p=>art.floor(...p)));
  const top=base+height,wall=gardenia?'#d6d6c8':'#ccc5b3',trim=gardenia?'#e1e0d1':'#e0d6be';
  art.prism(ring,base-.035,height+.035,wall,'#c8c6b9');
  roofEdge(art,ring,top+.034,trim,.071);
  const faces=walls(art,ring);
  for(const [edge,face] of faces.entries()){
    if(face.length<.29)continue;
    const bays=Math.max(1,Math.round(face.length/.63));
    for(let i=0;i<bays;i++){
      const a=(i+.13)/bays,b=(i+.88)/bays;
      const balcony=face.length>.97&&(edge+i+index)%3!==1;
      const floorHeight=(height-.32)/floors;
      for(let j=0;j<floors;j++){
        const y=base+.18+j*floorHeight;
        face.panel(a+.02/bays,b-.02/bays,y+.06,y+floorHeight*.80,'#627679','glass');
        if((j*7+i*3+edge+index)%11<2)face.panel(a+.04/bays,b-.04/bays,y+.09,y+floorHeight*.67,'#e6c89b','window-light',.015);
        if(balcony){
          const width=(b-a)*face.length;
          if(gardenia&&width>.37){
            // Each slab is bowed out from the window wall with short flat ends.
            const p=(t:number,d:number):MapPoint=>{
              const v=face.point(t,0,d);
              return [v[0],v[2]];
            };
            const mid=(a+b)*.5;
            const slab=[p(a,0),p(b,0),p(b,.105),p(mid+(b-a)*.30,.153),p(mid-(b-a)*.30,.153),p(a,.105)];
            art.prism(slab,y-.035,.048,trim);
            for(let k=3;k<slab.length;k++){
              const [x,z]=slab[k-1],[u,v]=slab[k];
              art.beam([x,y+.100,z],[u,y+.100,v],.017,'#849493');
            }
          }else{
            face.ledge(a,b,y-.034,y+.003,.116,trim);
            face.panel(a,b,y+.022,y+.093,'#72837f','glass',.117);
          }
        }
      }
    }
  }
  const f=frame(ring);
  for(const [u,v] of [[0,0],[-.23,.15],[.22,-.16]]){
    const at=f.at(u*f.w,v*f.d);
    if(![-.20,.20].every(dx=>[-.14,.14].every(dz=>pointInPolygon(at[0]+dx,at[1]+dz,ring))))continue;
    art.box(...at,.32,.22,.19,top,'#b8b6a7',f.angle);
    art.box(...at,.30,.20,.026,top+.19,'#727e7a',f.angle,'metal');
  }
}

function office(art:SiteArt,outline:Ring,base:number,height:number,floors:number,sign?:string) {
  const top=base+height,faces=walls(art,outline);
  art.prism(outline,base,height,'#778789','#c0bfb4');
  for(const [index,face] of faces.entries()){
    const columns=Math.max(1,Math.round(face.length/.31));
    face.panel(.024,.976,base+.12,top-.12,index%2?'#59788c':'#7290a0','glass');
    for(let i=1;i<columns;i++){
      const at=i/columns;
      face.panel(at-.009/face.length,at+.009/face.length,base+.11,top-.11,'#a1a7a4','metal',.025);
    }
    for(let j=1;j<floors;j++){
      const y=base+height*j/floors;
      face.panel(.022,.978,y-.026,y+.021,'#aeb5b1','metal',.026);
      for(let i=0;i<columns;i++){
        if((i*5+j*7+index)%13>1)continue;
        face.panel((i+.13)/columns,(i+.87)/columns,y+.04,y+height/floors*.72,'#d8ceab','window-light',.022);
      }
    }
  }
  if(sign)word(edgeFacing(faces,.94,-.33),sign,.49,top-.31,.027,'#e6e2cf',false,.035,'lamp');
  roofEdge(art,outline,top+.053,'#c6c6b8',.093);
}

function* gardenia(art:SiteArt) {
  fence(art,[
    [[-964.08,-335.98],[-964.51,-337.58],[-964.82,-340.20],[-966.47,-341.17],[-968.62,-341.84],[-971.96,-343.04],[-975.97,-345.78],[-978.01,-346.10],[-979.32,-344.40],[-980.09,-342.54],[-980.25,-340.44],[-981.50,-340.42],[-981.45,-338.56]],
    [[-963.92,-334.77],[-963.91,-330.40],[-964.28,-329.42],[-966.26,-329.17],[-969.42,-330.21],[-972.37,-332.71],[-976.07,-335.16],[-979.45,-337.44],[-981.45,-338.56]],
  ],.20,.14);
  gatehouse(art,[-964.08,-335.98],[-963.92,-334.77],'NCC URBAN GARDENIA','#bba992');
  parkingLane(art,[[-962.32,-335.15],[-963.85,-335.39],[-964.52,-335.86],[-967.15,-337.70]],.40);
  way(art,[[-977.36,-343.99],[-975.41,-342.48],[-972.86,-340.59],[-971.62,-339.45],[-968.98,-338.15]]);
  way(art,[[-972.22,-336.12],[-974.10,-335.72],[-976.25,-336.47],[-978.43,-337.74]]);
  verge(art,[[-977.71,-344.11],[-972.45,-340.48],[-971.58,-339.29],[-969.08,-338.45],
    [-969.24,-337.68],[-972.17,-338.25],[-972.41,-339.31],[-974.05,-340.88],[-976.61,-342.72]],
    [[-975.02,-342.32],[-973.25,-341.01],[-971.85,-339.20],[-970.17,-338.76]]);
  verge(art,[[-970.83,-332.78],[-965.31,-330.78],[-965.94,-329.70],[-967.93,-330.44],[-970.62,-332.27]],
    [[-969.88,-332.03],[-968.74,-331.50],[-967.32,-331.00]]);
  pool(art,-970.52,-339.87,1.50,1.02,.69);
  pool(art,-965.38,-330.05,1.12,.59,-.09);
  verge(art,[[-972.35,-340.58],[-972.16,-341.82],[-970.91,-341.23],[-970.82,-340.72],[-971.56,-340.13]],[[-971.72,-341.05],[-971.13,-340.93]]);
  for(const [x,z] of [[-965.01,-336.19],[-966.85,-337.47],[-969.51,-338.79],[-972.80,-339.30],[-975.63,-335.99],[-980.05,-341.42]]){
    raisedPlanter(art,x,z,.54,.41,true);
    poleLight(art,x+.18,z+.17,.43);
  }
  for(const [i,{outline}] of gardeniaFootprints.entries()){
    residence(art,outline,13,4.19,true,i);
    yield;
  }
  const club=yard(art,-977.27,-344.98,.59),outline=club.rectangle(0,0,1.52,.66);
  office(art,outline,club.grade(0,0),.72,2);
  roofEdge(art,outline,club.grade(0,0)+.79,'#d0c5ac');
}

function* nagarjuna(art:SiteArt) {
  fence(art,[
    [[-996.26,-366.14],[-995.82,-366.53],[-994.59,-366.16],[-993.42,-365.18],[-992.16,-364.08],
      [-987.85,-358.61],[-985.53,-355.99]],
    [[-983.73,-354.07],[-983.66,-354.0],[-981.91,-352.2],[-981.75,-352.13],[-981.17,-350.83],
      [-980.41,-349.69],[-980.43,-343.25],[-980.89,-341.28],[-983.4,-337.0],[-984.62,-335.09],
      [-986.25,-334.43],[-989.3,-334.33],[-990.84,-335.02],[-993.42,-336.99],[-994.51,-338.12],
      [-994.62,-339.12],[-994.59,-339.37]],
    [[-996.73,-340.99],[-996.74,-341.0],[-996.94,-341.2]],
    [[-997.34,-341.61],[-997.73,-342.01],[-998.72,-342.81],[-998.77,-342.87]],
    [[-999.34,-343.57],[-999.87,-344.21],[-999.68,-344.46],[-999.96,-345.11],[-999.78,-345.8],
      [-999.73,-346.75],[-999.21,-347.28],[-998.4,-347.54],[-997.98,-347.48]],
    [[-997.5,-347.41],[-997.06,-347.34],[-992.86,-344.97],[-991.33,-344.92],[-990.76,-345.88],
      [-990.61,-347.35],[-990.83,-348.53],[-993.05,-350.6],[-995.57,-353.29]],
    [[-995.84,-353.56],[-998.54,-355.95],[-999.04,-357.51],[-999.08,-359.82],[-998.77,-361.55],
      [-997.9,-362.92],[-997.15,-363.92],[-996.88,-364.52]],
  ],.29,.14);
  gatehouse(art,[-996.26,-366.14],[-996.88,-364.52],'NAGARJUNA RESIDENCY','#b2a28a',true);
  parkingLane(art,[[-997.00,-365.66],[-996.70,-365.49],[-996.06,-364.37],[-995.10,-364.82],[-993.76,-364.49]],.43);
  for(const path of [
    [[-997.91,-358.04],[-992.14,-358.23],[-988.64,-358.64]],
    [[-994.97,-353.55],[-991.30,-353.63],[-987.55,-353.98],[-984.29,-354.35]],
    [[-990.28,-349.18],[-987.10,-349.25],[-983.04,-349.39]],
    [[-989.72,-345.62],[-986.20,-345.97],[-982.34,-345.98]],
    [[-994.62,-340.63],[-991.24,-340.88],[-987.49,-341.27],[-982.81,-341.52]],
  ] as Ring[])way(art,path,.19);
  verge(art,[[-996.11,-364.03],[-994.83,-364.68],[-993.68,-364.22],[-993.44,-363.93],[-996.18,-363.82]],
    [[-995.42,-364.20],[-994.13,-364.19]]);
  verge(art,[[-985.48,-349.04],[-981.89,-349.12],[-981.88,-346.10],[-985.48,-346.14]],
    [[-985.10,-348.60],[-984.78,-346.68],[-982.42,-347.55]]);
  verge(art,[[-998.92,-346.60],[-998.48,-346.91],[-996.95,-346.55],[-994.36,-344.99],[-993.94,-344.62],[-996.09,-345.28]],
    [[-997.85,-346.56],[-996.77,-346.19],[-995.22,-345.28]]);
  pool(art,-983.35,-348.48,1.87,.91,-.02);
  court(art,-980.99,-347.21,.79,2.17);
  for(const [x,z] of [[-996.16,-364.79],[-993.62,-364.08],[-992.39,-358.10],[-989.12,-358.16],[-995.09,-353.92],[-988.44,-353.70],[-984.43,-349.01],[-983.01,-346.88],[-988.12,-345.69],[-996.44,-346.32],[-989.60,-335.65]]){
    raisedPlanter(art,x,z,.10,.42,true);
    poleLight(art,x+.14,z+.13,.42);
  }
  for(const [index,{outline}] of nagarjunaFootprints.entries()){
    if(index===10)office(art,outline,Math.min(...outline.map(p=>art.floor(...p))),.95,3);
    else residence(art,outline,10,3.54,false,index);
    yield;
  }
}

function* equinox(art:SiteArt) {
  const base=Math.max(...equinoxPodium.map(p=>art.floor(...p)))+.045;
  const deck=base+2.44;
  art.prism(equinoxPodium,base-.10,deck-base+.10,'#7a8684','#bcbbaf');
  for(const face of walls(art,equinoxPodium)){
    const bays=Math.max(1,Math.round(face.length/.36));
    for(let floor=0;floor<7;floor++){
      const y=base+.17+floor*.314;
      face.panel(.024,.976,y,y+.224,'#465355','solid',.017);
      for(let b=1;b<bays;b++){
        const t=b/bays;
        face.ledge(t-.028/face.length,t+.028/face.length,y,y+.224,.031,'#bec0b5');
      }
      if(floor%2===0)face.panel(.047,.956,y+.159,y+.179,'#cbc098','window-light',.021);
    }
  }
  roofEdge(art,equinoxPodium,deck+.058,'#aeb6ad',.092);
  for(const [index,outline] of equinoxTowers.entries()){
    const tall=index<2;
    const floor=tall?deck:Math.min(...outline.map(p=>art.floor(...p)));
    office(art,outline,floor,[8.08,8.15,3.88,3.57][index],tall?20:8,index===0?'EQUINOX':undefined);
    const f=frame(outline);
    for(const offset of [-.30,0,.26]){
      const p=f.at(f.w*offset,0);
      const y=floor+[8.08,8.15,3.88,3.57][index];
      art.box(...p,.66,.43,.12,y,'#a6ac9d',f.angle);
      art.box(...p,.61,.37,.028,y+.12,'#646e70',f.angle,'metal');
    }
    yield;
  }
  for(const y of [deck+.69,deck+1.61,deck+2.53,deck+3.45,deck+4.37,deck+5.29,deck+6.21,deck+7.13]){
    const link:Ring=[[-971.26,-353.65],[-969.51,-353.82],[-969.37,-351.84],[-971.10,-351.66]];
    art.prism(link,y,.074,'#828e8c','#abb3ac');
    for(const [a,b] of [[link[0],link[3]],[link[1],link[2]]]){
      art.beam([a[0],y+.10,a[1]],[b[0],y+.35,b[1]],.038,'#999f98');
      art.beam([a[0],y+.35,a[1]],[b[0],y+.10,b[1]],.038,'#999f98');
      art.beam([a[0],y+.35,a[1]],[b[0],y+.35,b[1]],.025,'#aab4ad');
    }
    art.glow(-970.30,-352.70,y+.09,.92,1.27);
  }
  fence(art,[
    [[-967.11,-360.99],[-965.42,-358.56],[-965.20,-356.79],[-964.77,-353.72],[-964.58,-350.58],[-964.86,-347.83],[-965.52,-346.97],[-968.90,-346.19],[-973.56,-345.90],[-975.69,-346.18],[-976.48,-347.24],[-976.48,-352.76],[-976.46,-354.75],[-974.49,-358.87],[-973.92,-360.63],[-973.31,-363.65],[-972.43,-365.85],[-970.10,-364.63]],
    [[-968.91,-363.09],[-968.41,-362.56],[-967.67,-361.93]],
  ],.10,.22);
  parkingLane(art,[[-966.54,-361.85],[-968.35,-360.93],[-966.58,-358.80],[-965.79,-350.37]],.40,1);
  way(art,[[-968.44,-361.44],[-970.20,-360.82],[-971.92,-360.73],[-973.29,-360.43]],.27);
  for(const [x,z] of [[-966.79,-361.92],[-973.07,-360.98],[-975.94,-354.65],[-965.00,-353.62],[-965.09,-349.59],[-968.10,-346.49],[-972.52,-346.14]]){
    raisedPlanter(art,x,z,.10,.43,true);
    poleLight(art,x+.16,z-.15,.56);
  }
}

function* dallas(art:SiteArt) {
  const outline=dallasFootprints[0].outline,f=frame(outline);
  const y=Math.min(...outline.map(p=>art.floor(...p)));
  office(art,outline,y,6.77,16);
  const faces=walls(art,outline),face=edgeFacing(faces,-.28,-.95);
  for(const facade of faces){
    for(const level of [1.19,2.56,4.04,5.57]){
      facade.ledge(.019,.981,y+level,y+level+.045,.047,'#607478');
      if(facade.length>4)facade.panel(.29,.53,y+level-.13,y+level+.03,'#586766','solid',.030);
    }
    if(facade.length>4){
      for(const t of [.64,.66,.68,.70])facade.ledge(t-.005,t+.005,y+.58,y+6.63,.087,'#55656a');
      facade.ledge(.17,.83,y+.56,y+.65,.29,'#c2c4b5');
      facade.panel(.22,.78,y+.10,y+.54,'#38545a','glass',.073);
    }
  }
  const [sx,,sz]=face.point(.5,y+.2,.24);
  art.glow(sx,sz,y+.51,1.75,2.3);
  face.ledge(.15,.86,y+6.78,y+6.99,.042,'#7a827d');
  word(face,'DALLAS CENTER',.50,y+6.885,.034,'#ebdcc0',false,.057,'lamp');
  art.box(...f.at(.1,0),1.04,.73,.28,y+6.77,'#b5b0a1',f.angle);
  for(const u of [-.33,.33])art.box(...f.at(u*f.w,0),.66,.81,.082,y+6.77,'#65777c',f.angle,'metal');
  fence(art,[
    [[-922.00,-312.96],[-921.52,-309.83],[-920.71,-305.08],[-920.16,-304.47],[-919.39,-304.22],[-916.74,-304.73],[-916.23,-305.39],[-917.20,-313.04]],
    [[-918.80,-313.93],[-920.84,-313.68]],
  ],.108,.195);
  parkingLane(art,[[-917.59,-313.81],[-916.55,-305.46],[-916.85,-305.11],[-919.32,-304.65],[-920.10,-304.87]],.37);
  way(art,[[-921.12,-313.40],[-920.71,-313.72],[-919.96,-313.54],[-919.52,-313.27]],.29);
  for(const [x,z] of [[-921.11,-313.82],[-916.48,-305.09],[-919.54,-304.48],[-917.24,-313.76]]){
    poleLight(art,x,z,.45);
  }
  yield;
}

function chargeBays(art:SiteArt,x:number,z:number,angle:number,color:string) {
  const f=yard(art,x,z,angle);
  art.grade(f.rectangle(0,0,.78,.66),.052,'#748f76');
  parkingSpaces(art,f.at(-.38,.23),f.at(.38,.23),2,-1);
  const [a,b]=f.at(0,-.31),y=art.floor(a,b)+.054;
  f.box(0,-.31,.16,.088,.27,y,'#d0d4c8');
  f.box(0,-.31,.137,.095,.073,y+.191,color,'lamp');
  for(const side of [-1,1]){
    art.beam(f.point(side*.074,-.30,y+.197),f.point(side*.125,-.265,y+.074),.012,'#364846');
    art.beam(f.point(side*.125,-.265,y+.074),f.point(side*.083,-.26,y+.125),.012,'#364846');
    f.box(side*.27,-.25,.044,.046,.128,y,'#dec379');
  }
  parkedCar(art,...f.at(-.18,.03),f.angle+Math.PI/2,'#959d98');
}

function fuelCanopy(art:SiteArt,outline:Ring,f:ReturnType<typeof yard>,rows:number[],columns:number[]) {
  const blue='#314d68',orange='#dc7848',soffit='#ded9c7';
  const top=Math.max(...outline.map(p=>art.floor(...p)))+.58;
  art.prism(outline,top,.106,soffit,'#819aa6');
  const faces=walls(art,outline);
  for(const face of faces){
    face.panel(0,1,top+.018,top+.078,orange,'solid',.021);
    face.panel(0,1,top+.078,top+.118,blue,'metal',.021);
  }
  word(edgeFacing(faces,-.51,-.88),'INDIANOIL',.51,top+.061,.018,'#fff0d5',false,.034,'lamp');
  for(const u of columns)for(const v of rows){
    const y=f.grade(u,v)+.043;
    f.box(u,v,.43,.35,.058,y,'#4c5555');
    f.box(u,v,.16,.124,.272,y+.06,'#e2ded2');
    f.box(u,v,.162,.126,.063,y+.207,orange);
    f.box(u,v,.15,.127,.045,y+.149,'#506461','glass');
    f.box(u,v+.19,.079,.080,top-y,y,'#c2c2b4');
    f.box(u,v+.18,.126,.125,.08,y+.06,'#cd7944');
    f.box(u,v,.14,.051,.019,top-.03,'#f6e9c8','lamp');
    art.glow(...f.at(u,v),top-.05,1.3,1.98);
  }
}

function fuelChargingCourt(art:SiteArt) {
  // The rear parking row and its manoeuvring apron occupy separate parts of the shelf.
  const lot=yard(art,-954.97,-344.34,-.09);
  art.grade(lot.rectangle(0,0,4.12,1.96),.058,'#a1a39b');
  art.grade(lot.rectangle(0,.47,3.84,.67),.063,'#789385');
  parkingSpaces(art,lot.at(-1.89,.13),lot.at(1.89,.13),8,1);
  for(const u of [-1.0,.70]){
    const device=yard(art,...lot.at(u,.87),lot.turn+Math.PI);
    const floor=device.grade(0,0)+.057;
    const outline=device.rectangle(0,0,.218,.123);
    art.prism(outline,floor,.34,'#456eaa','#dddcd0');
    const face=walls(art,outline)[2];
    face.panel(.20,.80,floor+.186,floor+.274,'#a9cbc3','lamp');
    face.panel(.09,.91,floor+.105,floor+.153,'#e8e4d4');
    for(const side of [-1,1]){
      device.box(side*.26,-.015,.050,.048,.145,floor,'#d4b55b');
      art.beam(device.point(side*.105,.02,floor+.252),device.point(side*.16,.060,floor+.105),.013,'#333e42');
      art.beam(device.point(side*.16,.060,floor+.105),device.point(side*.108,.070,floor+.176),.013,'#333e42');
    }
    art.glow(...device.at(0,-.10),floor+.26,1.35,1.8);
  }
  for(const [u,color] of [[-1.61,'#e7e8db'],[-.68,'#81918a'],[.28,'#d6d7cc'],[1.21,'#677f85']] as const){
    parkedCar(art,...lot.at(u,.46),lot.angle+Math.PI/2,color);
  }
  const wayfinding=lot.rectangle(.02,.96,1.16,.078),y=lot.grade(0,.96);
  for(const u of [-.52,.52])lot.box(u,.96,.042,.044,.39,y,'#65746d');
  art.prism(wayfinding,y+.31,.16,'#3c6e64','#83a297');
  word(walls(art,wayfinding)[0],'EV CHARGING',.5,y+.39,.023,'#efeadd',false,.02,'lamp');
  for(const u of [-1.83,1.83])poleLight(art,...lot.at(u,.89),.51);
}

function* iocl(art:SiteArt) {
  const parcel:Ring=[[-959.57,-353.15],[-958.26,-352.87],[-956.44,-351.36],[-954.93,-349.83],
    [-952.91,-347.92],[-951.22,-346.25],[-949.93,-344.27],[-951.20,-343.68],[-952.35,-343.21],
    [-954.65,-343.11],[-956.53,-342.99],[-959.53,-342.43],[-960.00,-343.05],[-960.28,-345.48],
    [-960.24,-348.93],[-960.07,-350.56],[-959.84,-352.10]];
  art.grade(parcel,.032,'#b3aea1');
  const apron:Ring=[[-959.37,-349.42],[-957.71,-350.41],[-956.22,-350.48],[-954.63,-348.60],
    [-952.23,-346.89],[-950.63,-344.33],[-951.83,-343.60],[-956.55,-343.25],[-959.32,-343.74]];
  art.grade(apron,.041,'#a3a39a');

  // Road-facing edges are planted kerbs with open mouths. The rear edge has a solid wall.
  for(const edge of [
    [[-959.54,-353.08],[-958.42,-352.84],[-957.19,-352.35],[-956.70,-351.87]],
    [[-955.20,-350.76],[-953.47,-349.17],[-951.95,-347.78]],
    [[-951.22,-346.39],[-950.05,-344.37],[-950.88,-343.92]],
    [[-960.11,-348.76],[-960.16,-346.25],[-960.05,-345.02]],
    [[-959.99,-343.48],[-959.60,-342.93]],
  ] as Ring[])art.path(edge,.126,.053,'#bfc0ad');
  fence(art,[
    [[-959.63,-343],[-957.05,-343.18],[-954.88,-343.25],[-952.43,-343.38],[-951.22,-343.90]],
  ],.225,0);

  const island:Ring=[[-959.69,-351.79],[-959.33,-352.57],[-958.80,-352.56],[-957.58,-351.82],
    [-957.11,-351.19],[-957.10,-350.55],[-957.54,-349.78],[-958.26,-349.74],[-959.51,-350.06],[-959.75,-350.91]];
  verge(art,island,[[-959.26,-351.67],[-958.91,-352.23],[-957.62,-351.35],[-958.92,-350.32]]);
  art.path([...island,island[0]],.079,.055,'#c9c1ac');
  const islandFloor=art.floor(-958.30,-351.02)+.033;
  art.cylinder(-958.30,-351.02,.46,.087,islandFloor,'#aea692',24);
  art.cylinder(-958.30,-351.02,.361,.073,islandFloor+.079,'#8d9380',24);
  art.cylinder(-958.30,-351.02,.282,.025,islandFloor+.151,'#686f60',24);
  for(const [x,z] of [[-959.86,-347.49],[-959.84,-346.50],[-954.20,-348.64],[-952.57,-347.07],[-951.45,-345.73]]){
    art.tree(x,z,.58,'#657a53');
  }

  const west=yard(art,-958.69,-346.51,.112);
  fuelCanopy(art,west.rectangle(0,0,1.77,3.65),west,[-1.21,-.43,.34,1.13],[-.15,.47]);
  yield;
  const northeast:Ring=[[-956.33,-349.22],[-954.66,-347.98],[-955.74,-346.53],[-956.32,-346.87],
    [-956.71,-346.47],[-957.39,-347.04],[-956.91,-347.65],[-957.40,-348.10]];
  fuelCanopy(art,northeast,yard(art,-955.90,-347.91,.69),[-.44,.31],[-.49,.47]);

  const service=yard(art,-957.73,-343.89,-.095),store=service.rectangle(0,0,2.66,.49);
  const floor=service.grade(0,0);
  art.prism(store,floor,.34,'#dcd7c8','#a6aba1');
  const glass=walls(art,store)[0];
  for(const t of [.23,.46,.69]){
    glass.panel(t-.095,t+.095,floor+.048,floor+.275,'#5e7476','glass');
    art.glow(...service.at((t-.5)*2.66,-.32),floor+.26,.91,1.48);
  }
  glass.ledge(.03,.97,floor+.273,floor+.330,.18,'#d97b48');
  word(glass,'INDIANOIL',.54,floor+.294,.012,'#f8e8c9',false,.198,'lamp');
  const kiosk=yard(art,-956.84,-346.02,-.06);
  const kioskFloor=kiosk.grade(0,0);
  art.prism(kiosk.rectangle(0,0,.83,.42),kioskFloor,.33,'#d0c8b7','#7292a4');
  walls(art,kiosk.rectangle(0,0,.83,.42))[0].panel(.16,.84,kioskFloor+.08,kioskFloor+.27,'#81999e','glass');
  fuelChargingCourt(art);
  yield;

  // Preserve the rest of the drive-through loop as paved apron around the islands.
  parkingLane(art,[[-960.73,-344.23],[-959.86,-344.39],[-959.42,-344.86],[-959.64,-347.69],[-959.77,-348.98],[-960.10,-349.35],[-960.73,-349.60]],.43);
  parkingLane(art,[[-955.72,-351.23],[-956.00,-350.21],[-956.01,-349.73]],.42);
  parkingLane(art,[[-951.98,-347.74],[-952.83,-347.27],[-953.90,-347.30],[-954.69,-347.63]],.42);
  way(art,[[-958.91,-343.50],[-957.42,-343.47],[-956.53,-343.62]],.21);
  for(const [x,z,color] of [[-957.37,-347.23,'#d7d9d0'],[-958.03,-345.89,'#9da4a2'],[-955.12,-348.58,'#b76f57'],[-953.46,-346.80,'#dedcd1']] as const){
    parkedCar(art,x,z,.25,color);
  }
  const pylon=yard(art,-957.04,-350.12,.60),y=pylon.grade(0,0),sign=pylon.rectangle(0,0,.285,.139);
  art.prism(sign,y,1.43,'#dfd7c4','#456483');
  pylon.box(0,0,.293,.153,.20,y+1.21,'#dc7947','lamp');
  for(const n of [.38,.53,.68,.83])pylon.box(0,0,.26,.152,.042,y+n,'#355779');
  for(const [x,z] of [[-959.44,-349.95],[-957.17,-352.19],[-954.08,-348.95],[-951.98,-346.19],[-950.89,-344.15]])poleLight(art,x,z,.61);
  yield;
}

function* tWorksEv(art:SiteArt) {
  chargeBays(art,-923.27,-328.58,.698,'#598e75');
  poleLight(art,-923.12,-328.93,.45);
  yield;
}




// Aerial-aligned campus edges. The gaps line up with the mapped public or service drives.
function* orbitGrounds(art:SiteArt) {
  fence(art,[
    [[-946.07,-321.72],[-946.31,-327.64],[-946.27,-331.48],[-940.68,-332.51],[-939.63,-332.64]],
    [[-935.73,-330.68],[-934.25,-329.61],[-931.03,-326.60],[-928.56,-323.66],[-928.63,-322.70],[-929.26,-322.35],[-932.50,-322.07],[-935.41,-321.65]],
    [[-936.83,-321.44],[-941.13,-320.83],[-945.82,-320.24],[-946.07,-321.72]],
  ],.21,.27);
  const mouth=yard(art,-936.12,-321.54,-.14),y=mouth.grade(0,0);
  mouth.box(0,0,1.39,.26,.10,y+.45,'#95795f');
  for(const u of [-.64,0,.64])mouth.box(u,0,.105,.32,.50,y,'#a08365');
  const drive:Ring=[[-935.99,-320.95],[-936.10,-321.54],[-936.26,-321.96]];
  parkingLane(art,drive,.94);
  art.glow(-936.12,-321.54,y+.44,1.66,2.3);
  verge(art,[[-935.31,-322.23],[-929.38,-323.27],[-928.77,-322.08],[-935.07,-321.68]],
    [[-934.33,-321.63],[-932.68,-322.02],[-931.42,-322.25],[-929.95,-322.44]]);
  way(art,[[-946.07,-321.73],[-943.63,-322.09],[-940.27,-322.54],[-937.44,-323.06]],.28);
  for(const [x,z] of [[-943.79,-322.57],[-940.32,-323.00],[-938.49,-322.06],[-934.68,-321.81],[-931.64,-322.49]])poleLight(art,x,z,.48);
  yield;
}

function* galaxyGrounds(art:SiteArt) {
  fence(art,[
    [[-955.16,-356.37],[-955.01,-355.25],[-954.52,-355.11],[-951.00,-351.67],[-948.20,-349.02]],
    [[-947.39,-348.31],[-946.87,-347.85]],
    [[-946.21,-347.21],[-939.51,-340.81]],
    [[-938.05,-340.04],[-937.45,-340.09],[-934.53,-343.09]],
    [[-934.22,-345.24],[-939.25,-350.20],[-943.96,-354.20],[-948.92,-358.45],[-949.46,-359.15]],
    [[-950.34,-359.38],[-951.85,-359.11]],
  ],.086,.18);
  way(art,[[-947.89,-348.76],[-947.07,-347.97],[-946.45,-347.42]],.21);
  for(const [x,z] of [[-952.98,-354.09],[-951.43,-352.59],[-949.93,-351.14],[-944.56,-346.34],[-942.86,-344.74],[-941.26,-343.23],[-939.30,-341.34]]){
    raisedPlanter(art,x,z,.74,.39,true);
    poleLight(art,x+.16,z-.18,.49);
  }
  yield;
}

function* skyviewEdges(art:SiteArt) {
  fence(art,[
    [[-956.84,-316.52],[-956.31,-312.78]],
    [[-956.44,-311.87],[-954.91,-300.28]],
    [[-954.39,-299.46],[-953.46,-291.41]],
    [[-953.43,-290.53],[-952.49,-283.98]],
    [[-952.15,-283.20],[-951.60,-279.90],[-949.99,-279.36],[-942.35,-280.43]],
    [[-942.11,-281.15],[-943.95,-295.53],[-945.51,-306.08],[-946.80,-316.69],[-947.33,-317.20],[-956.84,-316.52]],
  ],.098,.18);
  way(art,[[-946.56,-315.77],[-945.13,-305.40],[-943.63,-295.43],[-942.44,-284.70],[-942.10,-281.27]],.23);
  for(const [x,z] of [[-946.53,-313.45],[-945.97,-309.31],[-945.49,-305.58],[-944.86,-301.81],[-944.12,-296.93],[-943.71,-292.63],[-943.13,-288.26],[-942.62,-284.67]]){
    raisedPlanter(art,x-.30,z,-1.44,.44,true);
    poleLight(art,x-.13,z+.30,.52);
  }
  yield;
}

function* twitzaGrounds(art:SiteArt) {
  fence(art,[
    [[-958.11,-328.44],[-953.96,-329.27],[-949.38,-329.80],[-947.30,-329.70],[-946.72,-328.89],[-945.90,-322.64]],
    [[-946.98,-321.21],[-948.07,-320.81]],
    [[-950.42,-320.31],[-955.75,-319.88],[-957.78,-320.25],[-958.41,-323.45],[-958.57,-327.19]],
  ],.13,.25);
  way(art,[[-958.56,-327.51],[-958.31,-325.77],[-958.05,-323.59],[-957.08,-321.95]],.22);
  for(const [x,z] of [[-958.04,-327.70],[-958.22,-323.92],[-957.89,-321.45],[-955.28,-320.23],[-952.99,-320.71],[-950.78,-321.04],[-948.72,-321.42]]){
    raisedPlanter(art,x,z,.15,.43,true);
    poleLight(art,x+.16,z-.24,.45);
  }
  yield;
}

function* knowledgeParkEdges(art:SiteArt) {
  fence(art,[
    [[-919.45,-291.58],[-919.61,-295.23],[-918.66,-296.20],[-915.94,-296.10],[-914.81,-296.06]],
    [[-913.88,-295.96],[-913.40,-295.86]],
    [[-912.52,-295.70],[-911.99,-295.61]],
    [[-910.97,-295.28],[-906.93,-294.07],[-903.31,-292.65],[-900.99,-291.42]],
    [[-900.10,-290.26],[-899.79,-290.02]],
    [[-899.17,-289.14],[-899.67,-286.04],[-900.91,-282.94],[-903.97,-278.56],[-906.93,-275.99],[-909.20,-272.77],[-912.01,-272.86]],
    [[-914.72,-272.58],[-916.07,-273.87],[-916.56,-275.50]],
    [[-916.61,-276.65],[-917.32,-279.31]],
    [[-917.58,-280.23],[-918.48,-285.18]],
    [[-918.81,-286.01],[-919.40,-290.13]],
  ],.12,.16);
  way(art,[[-914.17,-294.42],[-911.59,-293.43],[-908.72,-292.47],[-905.79,-291.48],[-903.61,-290.34]],.23);
  for(const [x,z] of [[-918.13,-295.57],[-917.21,-294.91],[-910.68,-294.38],[-908.44,-293.66],[-905.66,-292.77],[-903.19,-291.37],[-917.57,-284.89],[-917.11,-282.24]])poleLight(art,x,z,.53);
  yield;
}

function* commerzoneEdges(art:SiteArt) {
  fence(art,[
    [[-898.20,-260.24],[-896.59,-262.10]],
    [[-895.17,-264.14],[-893.07,-265.93],[-887.30,-272.68],[-885.93,-274.40]],
    [[-886.74,-276.52],[-887.05,-276.91]],
    [[-887.75,-277.85],[-889.55,-279.76]],
    [[-890.31,-281.04],[-890.58,-281.31]],
    [[-891.58,-282.58],[-893.71,-285.06],[-895.32,-285.88],[-900.14,-281.94],[-910.28,-268.38],[-910.52,-267.49],[-905.69,-263.39],[-900.35,-258.95]],
  ],.11,.21);
  const plaza=yard(art,-892.44,-274.04,-.88);
  art.grade(plaza.rectangle(0,0,2.57,1.17),.039,'#b9b5a5');
  for(const v of [-.41,.40]){
    art.path([plaza.at(-1.20,v),plaza.at(1.20,v)],.145,.047,'#a49f8c');
    for(const u of [-.82,0,.83])raisedPlanter(art,...plaza.at(u,v),plaza.angle,.39,true);
  }
  way(art,[[-894.86,-276.22],[-892.66,-274.61],[-891.14,-273.58]],.26);
  for(const [x,z,length,width] of [[-894.10,-267.77,1.33,.57],[-899.60,-268.33,1.42,.44],[-898.85,-262.03,2.75,.41],[-897.14,-263.94,1.85,.40]]){
    const shade=yard(art,x,z,-.87),roof=shade.rectangle(0,0,length,width);
    const top=Math.max(...roof.map(p=>art.floor(...p)))+.32;
    art.prism(roof,top,.046,'#9b9f96','#a9b0a5');
    for(const u of [-.42,.42])for(const v of [-.38,.38]){
      const a=u*length,b=v*width,y=shade.grade(a,b);
      shade.box(a,b,.044,.045,top-y,y,'#87958e');
    }
  }
  const plantedEdge=yard(art,-894.29,-264.35,-.89);
  art.grade(plantedEdge.rectangle(0,0,1.85,.45),.041,lawn);
  for(const u of [-.65,0,.65])raisedPlanter(art,...plantedEdge.at(u,0),plantedEdge.angle,.38,true);
  for(const [x,z] of [[-886.88,-275.62],[-889.70,-272.23],[-891.71,-269.80],[-893.42,-267.54],[-895.78,-264.61]])poleLight(art,x,z,.55);
  yield;
}

export const raidurgNeighborBuilders={gardenia,nagarjuna,equinox,dallas,iocl,tWorksEv,orbitGrounds,galaxyGrounds,skyviewEdges,twitzaGrounds,knowledgeParkEdges,commerzoneEdges};
