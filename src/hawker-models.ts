import * as T from 'three';

export const hawkerKinds=['chai','fruit','flowers','dosa','juice','chaat','books'] as const;
export type HawkerKind=typeof hawkerKinds[number];

type Point=[number,number,number];
const iron=0x384444,steel=0x9baaa9,tin=0xdce0d4,brass=0xd59b4d,wood=0x9e623b,
  ivory=0xffedc6,coal=0x2c2828,leaf=0x527b37,mango=0xffae23,red=0xc84431;
const paints={
  chai:[0x187167,0xb34829],fruit:[0x459086,0x168363],flowers:[0x305273,0xb13561],
  dosa:[0x397193,0xe27525],juice:[0x147983,0x189ca0],chaat:[0xb43a28,0xaa2337],books:[0x325c61,0xb54531],
};

function vertices(geometry:T.BufferGeometry){
  return (geometry.index?geometry.toNonIndexed():geometry).attributes.position.array;
}
const cube=vertices(new T.BoxGeometry());
const round=vertices(new T.IcosahedronGeometry(1,0));
const produce=vertices(new T.OctahedronGeometry(1));
const drum=vertices(new T.CylinderGeometry(1,1,1,8));
const basket=vertices(new T.CylinderGeometry(1,.73,1,8));
const axle=new T.Vector3(0,1,0);

// Local +x follows the kerb, +z faces customers. The stall, its people
// and their shadows all fit inside a 4.4 m square. Bake once per kind,
// leaving only two vertex-coloured instance batches for the visible set.
export function hawkerModel(kind:HawkerKind){
  const [paint,cloth]=paints[kind],index=hawkerKinds.indexOf(kind);
  const body={points:[] as number[],colors:[] as number[]};
  const lights={points:[] as number[],colors:[] as number[]};
  const point=new T.Vector3(),color=new T.Color(),axis=new T.Vector3(),turn=new T.Quaternion();

  function part(shape:ArrayLike<number>,x:number,y:number,z:number,w:number,h:number,d:number,
    tint:number,rotation?:T.Quaternion,layer=body){
    color.setHex(tint);
    for(let i=0;i<shape.length;i+=3){
      point.set(shape[i]*w,shape[i+1]*h,shape[i+2]*d);
      if(rotation)point.applyQuaternion(rotation);
      layer.points.push(x+point.x,y+point.y,z+point.z);
      layer.colors.push(color.r,color.g,color.b);
    }
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,c:number){
    part(cube,x,y,z,w,h,d,c);
  }
  function pot(x:number,y:number,z:number,r:number,h:number,c:number,flare=false){
    part(flare?basket:drum,x,y,z,r,h,r,c);
  }
  function beam(a:Point,b:Point,w:number,d:number,c:number){
    axis.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    const h=axis.length();
    part(cube,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,h,d,c,
      turn.setFromUnitVectors(axle,axis.normalize()));
  }
  function shadow(x:number,z:number,w:number,d:number){
    // Low, neutral contact colour beneath feet, wheels and storage.
    const disk:number[]=[];
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,b=(j+1)*Math.PI/5;
      disk.push(0,0,0,Math.cos(b),0,Math.sin(b),Math.cos(a),0,Math.sin(a));
    }
    part(disk,x,.001,z,w,1,d,0x867e70);
  }
  function cup(x:number,y:number,z:number,c=ivory){
    pot(x,y,z,.008,.016,c,true);
    pot(x,y+.0083,z,.0065,.001,0x83412c);
  }
  function bulb(x:number,y:number,z:number,c:number){
    part(produce,x,y,z,.006,.008,.006,tin);
    part(produce,x,y,z,.007,.009,.007,c,undefined,lights);
  }

  // Hand-painted wooden box, low steel axle, rubber tyres and brass hubs.
  shadow(0,0,.177,.095);
  box(0,.071,0,.291,.055,.119,paint);
  box(0,.042,0,.312,.009,.114,iron);
  box(0,.102,0,.317,.009,.133,kind==='fruit'||kind==='flowers'||kind==='books'?wood:tin);
  box(0,.089,.061,.293,.006,.004,ivory);
  part(cube,0,.096,.063,.288,.003,.003,0xffb95d,undefined,lights);
  box(0,.06,.061,.28,.004,.004,brass);
  for(const side of [-1,1]){
    const x=side*.11;
    box(x,.04,0,.011,.01,.16,iron);
    for(const sign of [-1,1]){
      turn.setFromAxisAngle(axis.set(1,0,0),Math.PI/2);
      part(drum,x,.04,sign*.071,.04,.013,.04,coal,turn);
      part(drum,x,.04,sign*.078,.029,.004,.029,steel,turn);
      box(x,.04,sign*.081,.013,.013,.004,brass);
    }
  }

  // Keep the leading edge behind the goods so it is legible from above.
  if(kind==='fruit'||kind==='juice'){
    const cx=kind==='fruit'?-.071:.073,cz=-.057,r=.139;
    box(cx,.192,cz,.008,.174,.008,iron);
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
      const xx=r*Math.cos(a),zz=r*Math.sin(a),u=r*Math.cos(b),v=r*Math.sin(b);
      const panel=[0,.062,0,u,0,v,xx,0,zz, 0,.062,0,xx,0,zz,u,0,v,
        xx,0,zz,u,0,v,u,-.014,v, xx,0,zz,u,-.014,v,xx,-.014,zz];
      part(panel,cx,.243,cz,1,1,1,i%2?cloth:mango);
      if(i%2)bulb(cx+xx,.227,cz+zz,0xffdf94);
    }
    pot(cx,.307,cz,.008,.014,brass);
  }else{
    for(const s of [-1,1]){
      const height=kind==='chaat' ? .242 : .258;
      box(.146*s,(height+.095)/2,-.052,.009,height-.095,.009,iron);
      beam([.146*s,.206,-.052],[.146*s,.24,.035],.006,.006,brass);
    }
    if(kind==='chaat'){
      // Hip roof, gold skirting and multicoloured bulbs.
      const x=.179,z=.108;
      for(const s of [-1,1]){
        part([-x,0,z,x,0,z,0,.061,0, x,0,z,x,0,-z,0,.061,0],0,.243,-.058,s,1,s,cloth);
      }
      pot(0,.306,-.058,.009,.016,brass);
      box(0,.239,-.058,.36,.011,.217,brass);
    }else{
      const slope=turn.setFromAxisAngle(axis.set(1,0,0),kind==='flowers' ? .035 : .15);
      for(let j=-4;j<=4;j++){
        const c=j%2?kind==='flowers'?0xffb884:ivory:cloth;
        part(cube,j*.04,.259,-.055,.04,.009,.209,c,slope);
        box(j*.04,kind==='flowers' ? .245 : .233,.048,.04,.019,.006,c);
      }
    }
    if(kind==='chai'||kind==='dosa'){
      box(0,.22,.05,.235,.009,.01,tin);
      part(cube,0,.22,.05,.236,.01,.011,0xffe6ae,undefined,lights);
    }else{
      const y=kind==='flowers' ? .229 : .226;
      for(let i=-4;i<=4;i++)bulb(i*.038,y,.048,i%2?0xffcf6b:0xff8b4b);
    }
  }

  // Goods use silhouette and colour rather than invented storefront names.
  if(kind==='chai'){
    // Copper samovar with a tap, glass biscuit case and a cup tray.
    pot(-.092,.138,-.006,.039,.062,0xb96934);
    pot(-.092,.168,-.006,.042,.007,brass);
    pot(-.092,.176,-.006,.011,.012,iron);
    box(-.092,.133,.034,.01,.009,.023,brass);
    box(.088,.134,-.017,.09,.055,.068,iron);
    box(.088,.161,-.017,.095,.006,.073,steel);
    for(let i=0;i<2;i++){
      box(.088,.124+i*.02,.018,.081,.016,.004,0x85a29a);
      for(let k=-1;k<=1;k++)box(.088+k*.026,.122+i*.02,.021,.022,.009,.004,i?0xcd813c:0xffcc76);
    }
    box(.035,.11,.041,.116,.005,.04,wood);
    for(let i=-1;i<=1;i++)cup(.035+i*.029,.12,.041);
  }else if(kind==='dosa'){
    pot(-.053,.114,0,.061,.015,coal);
    pot(-.053,.122,0,.052,.003,0xf0bb65);
    part(basket,.063,.135,-.016,.036,.057,.036,steel);
    pot(.063,.163,-.016,.037,.006,tin);
    box(.063,.169,-.016,.019,.008,.01,iron);
    beam([-.025,.125,-.022],[-.003,.144,-.066],.014,.004,tin);
    for(let j=0;j<3;j++){
      const x=.043+j*.039;
      pot(x,.119,.04,.018,.025,steel);
      pot(x,.132,.04,.014,.003,[ivory,leaf,red][j]);
    }
    // Freshly rolled dosa on a banana leaf.
    box(-.122,.111,.009,.052,.007,.095,leaf);
    part(basket,-.12,.13,.008,.016,.088,.016,0xe39832,turn.setFromAxisAngle(axis.set(1,0,0),Math.PI/2));
  }else if(kind==='juice'){
    // Sugarcane bundle, flywheel press, jug and a pyramid of oranges.
    for(let i=-2;i<=2;i++)beam([-.127+i*.009,.107,-.028],[-.149+i*.016,.215+i*.008,-.028],.009,.011,0xa4b954);
    box(-.135,.164,-.028,.064,.012,.018,wood);
    box(-.045,.137,-.018,.073,.06,.06,red);
    const wheel=turn.setFromAxisAngle(axis.set(1,0,0),Math.PI/2);
    part(drum,-.045,.164,.018,.038,.01,.038,iron,wheel);
    part(drum,-.045,.164,.024,.028,.005,.028,red,wheel);
    box(-.045,.164,.031,.009,.009,.016,tin);
    pot(.039,.134,.018,.022,.055,steel,true);
    for(let j=0;j<3;j++)for(let i=0;i<3-j;i++)
      part(round,.077+i*.029+j*.014,.12+j*.022,.029,.015,.015,.015,mango);
  }else if(kind==='chaat'){
    // Pani puri piled inside an open brass-framed case.
    for(const x of [.018,.131])for(const z of [-.047,.041])box(x,.15,z,.005,.088,.005,brass);
    box(.074,.194,-.003,.123,.006,.095,tin);
    for(let j=0;j<3;j++)for(let i=0;i<4-j;i++){
      const x=.037+i*.025+j*.012;
      part(round,x,.12+j*.021,.021,.014,.013,.014,j%2?0xf7c26f:0xda913e);
      part(produce,x,.12+j*.021,-.008,.019,.016,.019,0xf6bc5d);
    }
    pot(-.078,.135,-.015,.046,.058,steel,true);
    pot(-.078,.164,-.015,.042,.003,0x62773b);
    for(let j=0;j<3;j++){
      pot(-.119+j*.043,.115,.043,.02,.016,tin,true);
      pot(-.119+j*.043,.124,.043,.016,.003,[mango,red,leaf][j]);
    }
  }else if(kind==='books'){
    // Worn block-colour jackets, ivory page edges, a tilted row of covers
    // propped against the rail and different-height stacks on the counter.
    const covers=[0xb03b32,0xca8a31,0x277679,0x476391,0x833d54];
    box(0,.144,-.053,.276,.012,.009,wood);
    for(let i=0;i<6;i++){
      const x=i*.044-.11,h=.055+(i%3)*.005;
      const lean=turn.setFromAxisAngle(axis.set(1,0,0),-.22);
      part(cube,x,.107+h/2,-.035,.041,h,.011,covers[i%5],lean);
      part(cube,x,.117+h/2,-.031,.031,.008,.003,ivory,lean);
    }
    for(let i=0;i<5;i++){
      const x=i*.054-.108,n=2+(i*3)%4;
      for(let j=0;j<n;j++){
        const y=.112+j*.011,c=covers[(i+j)%5];
        box(x,y,.027,.046,.01,.059,c);
        box(x,y,.057,.042,.006,.002,ivory);
      }
    }
  }else{
    const flowers=kind==='flowers';
    for(let i=0;i<4;i++){
      const x=(i-1.5)*.073,c=(flowers?[0xeb4464,mango,ivory,0xf28324]:[0xb3c93b,mango,0xca382e,leaf])[i];
      if(flowers)pot(x,.125,.008,.035,.037,wood,true);
      else box(x,.117,.003,.07,.021,.106,wood);
      for(let j=-1;j<=1;j++)for(const s of [-1,1])
        part(produce,x+s*.015,(flowers ? .149 : .139)+(j===0 ? .01 : 0),.01+j*.029,.021,.019,.021,c);
      part(round,x,flowers ? .169 : .165,.012,.022,.017,.02,c);
    }
    if(flowers){
      // Loose marigold strings hanging down beside the baskets.
      for(const x of [-.158,-.132,.156])for(let i=0;i<(x<-.15?7:5);i++)
        part(produce,x,.226-i*.016,.052,.009,.011,.009,i%3===1?0xe35221:mango);
    }else{
      // Hanging bananas clear of the seller's shoulder.
      for(let j=0;j<3;j++)beam([-.113+j*.01,.227,-.062],[-.126+j*.018,.186,-.062],.011,.013,0xffce38);
    }
  }

  // Bent elbows, a hand at the counter, a customer sipping tea, or a
  // shopper leaving with a bag. These figures never use a walker slot.
  function person(x:number,z:number,yaw:number,role:'vendor'|'buyer'|'friend'){
    const vendor=role==='vendor',friend=role==='friend',sari=vendor?kind==='flowers':friend;
    const skin=[0xbf8154,0x965c3d,0xca9063][(index+(vendor?0:friend?2:1))%3];
    const shirt=vendor?(sari?0x9b3372:ivory):friend?[0xcc5e3e,0,0x5271a5,0,0x845097,0x358c83,0x896841][index]:[0x517894,0x9378b1,0x33928a,0xedb449,0xe05645,0x457885,0x466e85][index];
    const cs=Math.cos(yaw),sn=Math.sin(yaw);
    const at=(u:number,y:number,v:number):Point=>[x+u*cs+v*sn,y,z-u*sn+v*cs];
    const block=(u:number,y:number,v:number,w:number,h:number,d:number,c:number)=>
      part(cube,...at(u,y,v),w,h,d,c,turn.setFromAxisAngle(axle,yaw));
    shadow(x,z,.048,.033);
    for(const side of [-1,1]){
      block(side*.013,.008,side*.006+.004,.019,.014,.031,coal);
      if(!sari)block(side*.013,.046,side*.006,.02,.073,.021,0x384352);
    }
    if(sari)part(basket,x,.052,z,.032,.077,.032,shirt,turn.setFromAxisAngle(axis.set(1,0,0),Math.PI));
    block(0,.11,0,.047,.066,.033,shirt);
    if(sari){
      beam(at(-.022,.141,.017),at(.022,.085,.017),.013,.006,brass);
      block(-.018,.108,-.019,.017,.074,.008,brass);
      block(-.018,.139,0,.018,.009,.043,brass);
      part(round,...at(0,.158,-.018),.012,.012,.011,coal);
    }else if(vendor){
      block(0,.101,.018,.041,.069,.005,paint);
      block(0,.093,.021,.026,.004,.002,ivory);
    }
    part(round,...at(0,.153,.002),.017,.019,.017,skin);
    part(round,...at(0,.166,-.003),.018,.012,.018,coal);
    if(vendor&&!sari){
      pot(x,.174,z,.019,.011,kind==='dosa'||kind==='chai'?ivory:cloth);
      block(0,.173,.017,.031,.004,.015,cloth);
    }
    for(const side of [-1,1]){
      const elbow=at(side*.027,.099,.012);
      beam(at(side*.021,.134,0),elbow,.012,.014,shirt);
      const drink=!vendor&&!friend&&(kind==='chai'||kind==='juice')&&side===1;
      const hand=drink?at(.015,.137,.035):vendor?at(side*.022,.129,.055):
        side===-1?at(side*.034,.07,.018):at(side*.018,.103,.044);
      beam(elbow,hand,.013,.014,skin);
      if(drink)cup(hand[0],hand[1]+.008,hand[2],kind==='juice'?mango:ivory);
      if(friend&&side===-1)block(-.038,.051,.021,.033,.042,.028,0xc99956);
    }
  }
  person(kind==='chai' ? .022 : -.012,-.115,.12,'vendor');
  person(.052+index*.008,.123+.008*(index%3),Math.PI+.25+.065*index,'buyer');
  if(index%2===0||kind==='chaat')person(-.09+.006*index,.131+index*.006,Math.PI-.29-index*.089,'friend');

  function finish({points,colors}:typeof body){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.computeVertexNormals();
    geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.15,0),.36);
    return geometry;
  }
  return {body:finish(body),lights:finish(lights)};
}
