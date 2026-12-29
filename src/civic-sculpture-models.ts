import { BufferGeometry, Color, Float32BufferAttribute, ShapeUtils, Vector2 } from 'three';
import type { MapPoint } from './transit-data';
import { type Point3, type Ring, type SiteArt } from './site-model-kit';
import { skylineSites, type SkylineKey } from './skyline-site-places';

const tau=Math.PI*2;
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;

function sculptureSite(art:SiteArt,key:Extract<SkylineKey,'fish'|'deepam'>,turn:number) {
  const [x,z]=skylineSites.find(site=>site.key===key)!.center;
  const c=Math.cos(turn),s=Math.sin(turn),y=art.floor(x,z)+(key==='fish'?.16:0);
  const at=(u:number,v:number):MapPoint=>[x+c*u-s*v,z+s*u+c*v];
  const model=(u:number,v:number,h:number):Point3=>[x+c*u-s*v,y+h,z+s*u+c*v];
  const ring=(points:Ring)=>points.map(([u,v])=>at(u,v));
  const box=(u:number,v:number,w:number,d:number,h:number,low:number,color:string)=>{
    art.box(...at(u,v),w,d,h,y+low,color,-turn);
  };
  const oval=(u:number,v:number,rx:number,rz:number,count=32):Ring=>Array.from({length:count},(_,i)=>{
    const a=i/count*tau;
    return at(u+rx*Math.cos(a),v+rz*Math.sin(a));
  });
  return {at,model,ring,box,oval,y};
}

const fishProfiles=[
  [-2.61,1.02,.27,.38],[-2.46,1.08,.50,.59],[-2.21,1.17,.67,.78],[-1.93,1.25,.81,.93],
  [-1.55,1.27,.88,1.00],[-1.13,1.29,.90,1.05],[-.69,1.31,.92,1.09],[-.25,1.32,.94,1.13],
  [.19,1.31,.92,1.12],[.62,1.29,.89,1.08],[1.04,1.27,.83,1.00],
  [1.28,1.23,.75,.92],[1.40,1.20,.70,.87],[1.65,1.14,.61,.77],
  [1.91,1.07,.47,.62],[2.14,1.00,.34,.44],[2.31,.94,.19,.24],[2.38,.92,.045,.066],[2.40,.92,0,0],
];

export function* buildFishBuilding(art:SiteArt) {
  const f=sculptureSite(art,'fish',.245);
  const p=(u:number,angle:number,offset=0)=>{
    const i=Math.max(1,fishProfiles.findIndex(profile=>profile[0]>=u));
    const a=fishProfiles[i-1],b=fishProfiles[i];
    const t=(u-a[0])/(b[0]-a[0]);
    return f.model(u,(mix(a[3],b[3],t)+offset)*Math.cos(angle),
      mix(a[1],b[1],t)+(mix(a[2],b[2],t)+offset)*Math.sin(angle));
  };

  art.grade(f.ring([[-2.9,-1.55],[-2.9,1.6],[2.54,1.65],[2.69,-1.18],[2.05,-1.64]]),.05,'#a5a89c');
  for(const [u,v] of [[-1.72,-.58],[-1.72,.58],[-.76,-.70],[-.76,.70],[.52,-.67],[.52,.67],[1.54,-.48],[1.54,.48]]){
    const [x,z]=f.at(u,v);
    const ground=art.floor(x,z);
    art.cylinder(x,z,.10,Math.max(.26,f.y+.69-ground),ground,'#989f9b',8,.084);
  }
  f.box(.22,-.05,3.8,.85,.82,-.17,'#7f8889');

  const silver=['#bbc9cb','#c5cfd0','#ccd4d3','#c0c9cb','#a6b3b8','#aebbc0'];
  const segments=48;
  // Leave a fine reveal between strips of cladding and wrap the blue gill around the shell.
  for(let ring=0;ring<fishProfiles.length-1;ring++){
    const a=fishProfiles[ring][0],b=fishProfiles[ring+1][0];
    const gill=a>=1.28&&b<=1.40;
    const crease=ring>0&&ring<fishProfiles.length-3;
    if(crease)for(let j=0;j<segments;j++){
      const t=j/segments*tau,q=(j+1)/segments*tau;
      art.surface([p(a-.005,t),p(a+.013,t),p(a+.013,q),p(a-.005,q)],
        ring===2||ring===3?'#687c85':'#9ba9ad','metal');
    }
    for(let j=0;j<segments;j++){
      const t=(j+.035)/segments*tau,q=(j+.965)/segments*tau;
      const tint=gill?Math.sin(t)>.19?'#477e9f':'#396179'
        :silver[(Math.floor((1+Math.sin(t))*2)+((ring*13+j*7)%11===0?1:0))%silver.length];
      art.surface([p(a,t),p(b,t),p(b,q),p(a,q)],tint,gill?'glass':'metal');
      art.surface([p(a,q),p(b,q),p(b,(j+1.035)/segments*tau),p(a,(j+1.035)/segments*tau)],gill?tint:'#aab7bb','metal');
    }
    yield;
  }
  const window=(u:number,v:number,a:number,w:number,depth:number)=>[
    p(u,a-w,depth),p(v,a-w,depth),p(v,a+w,depth),p(u,a+w,depth),
  ];
  for(const side of [-1,1]){
    for(const a of [-.43,.018,.46]){
      for(let n=0;n<13;n++){
        const u=-1.79+n*.23;
        const theta=side===1?a:Math.PI-a;
        art.surface(window(u,u+.175,theta,.083,.019),'#86989e','metal');
        art.surface(window(u+.017,u+.161,theta,.061,.027),(n+Math.round(a*10))%5===0?'#668894':'#465e6e','glass');
      }
    }
    const eyeAngle=side===1?.42:Math.PI-.42;
    const eye=(rx:number,ry:number,offset:number)=>Array.from({length:24},(_,i)=>{
      const a=i/24*tau;
      return p(1.822+rx*Math.cos(a),eyeAngle+ry*Math.sin(a),offset);
    });
    art.surface(eye(.153,.195,.018),'#738997','metal');
    art.surface(eye(.126,.159,.022),'#397b9e','glass');
    art.surface(eye(.066,.079,.024),'#244451','glass');
    const [x,y,z]=p(1.79,eyeAngle+(side===1?.047:-.047),.024);
    art.rock(x,z,.022,.017,y,'#cbd9dc');
  }
  // Dorsal fin and the swept upper and lower edges of the tail.
  const fin=(profile:[number,number][],thickness:number,warm:string)=>{
    const [left,right]=[-1,1].map(side=>profile.map(([u,h],i)=>
      f.model(u,side*thickness*(i===0||i===profile.length-1?1:.36),h)));
    const faces=ShapeUtils.triangulateShape(profile.map(([u,h])=>new Vector2(u,h)),[]);
    for(const face of faces){
      art.surface(face.map(i=>left[i]),warm,'metal');
      art.surface(face.map(i=>right[i]).reverse(),warm,'metal');
    }
    for(let i=0;i<profile.length;i++){
      const j=(i+1)%profile.length;
      art.surface([left[i],left[j],right[j],right[i]],'#cad2d2','metal');
    }
  };
  fin([[.26,2.14],[.06,2.32],[-.25,2.51],[-.63,2.58],[-1.05,2.57],[-.87,2.39],[-.85,2.14]],.11,'#aebdc3');
  fin([[-2.30,.67],[-2.55,.78],[-2.83,.56],[-3.14,.48],[-3.04,1.11],[-2.99,1.56],[-3.13,2.18],
    [-2.91,2.11],[-2.67,1.91],[-2.46,1.62],[-2.31,1.61]],.18,'#afbec2');
  for(const t of [.1,.38,.67]){
    art.beam(f.model(-2.38,-.073,.80+t),f.model(-3.015,-.071,.61+t*1.80),.017,'#9eacb1');
  }

  // Street-facing fin canopy and stair down to the round drop-off.
  art.prism(f.oval(.38,-1.02,.72,.48),f.y+.59,.105,'#7894a1','#d6e1e3');
  f.box(.38,-.91,.76,.27,.57,.02,'#345870');
  for(let i=0;i<6;i++)f.box(.38,-1.19+i*.051,.82,.062,.21+i*.037,-.18,'#d0cabe');
  for(const u of [-.15,.91]){
    const [x,z]=f.at(u,-1.09);
    const ground=art.floor(x,z);
    art.cylinder(x,z,.038,f.y+.60-ground,ground,'#99a8ae',10);
  }
  yield;
  // Keep the surveyed drive, gate spurs and service loop open.
  const level=(u:number,v:number,h:number):Point3=>{
    const [x,z]=f.at(u,v);
    return [x,art.floor(x,z)+h,z];
  };
  function fence(a:number[],b:number[]){
    const count=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.56);
    const point=(i:number,h:number)=>level(mix(a[0],b[0],i/count),mix(a[1],b[1],i/count),h);
    for(let i=0;i<=count;i++){
      const [x,y,z]=point(i,-.03);
      art.box(x,z,.072,.072,.303,y,'#e0d8bf',-.245);
      if(i){
        art.beam(point(i-1,.065),point(i,.065),.14,'#aca995',.044);
        art.beam(point(i-1,.235),point(i,.235),.023,'#51616a');
        for(let j=1;j<=6;j++)art.beam(point(i-1+j/7,.11),point(i-1+j/7,.23),.012,'#4c6065');
      }
    }
  }
  fence([-4.14,-5.04],[3.43,-5.04]);
  fence([-4.14,-5.04],[-3.98,-3.00]);
  fence([3.43,-5.04],[3.42,-2.73]);
  fence([-3.95,-2.02],[-3.95,1.12]);
  fence([3.44,-1.69],[3.50,1.12]);
  fence([-3.95,1.12],[3.50,1.12]);
  for(const [u,v,r] of [[.36,-2.25,.53],[-2.03,-3.83,.73],[2.30,-3.77,.70]]){
    art.grade(f.oval(u,v,r,r,24),.068,'#66864e');
    art.path(f.oval(u,v,r,r,24).concat([f.at(u+r,v)]),.076,.075,'#ded2b0');
    art.tree(...f.at(u,v),r*1.37,'#628959',true);
    for(let i=0;i<10;i++){
      const [x,y,z]=level(u+Math.cos(tau*i/10)*r*.66,v+Math.sin(tau*i/10)*r*.66,.078);
      art.rock(x,z,.095,.13,y,i%3?'#58804d':'#9da649');
    }
  }
  for(const u of [-3.53,3.08])for(const v of [-4.54,-3.22,-1.10,.73]){
    art.tree(...f.at(u,v),.78,'#507448',true);
  }
  for(const u of [-3.85,3.35,-.53,1.35]){
    const [x,y,z]=level(u,-3.36,0);
    art.lamp(x,z,y);
  }
  art.path(f.ring([[-.2,-4.84],[-.2,-3.21]]),.25,.068,'#d7c9b0');
  for(const u of [-1.34,1.19])art.path(f.ring([[u,-4.55],[u,-3.33]]),.135,.075,'#719256');
  yield;
}

type LampRing=[height:number,rx:number,rz:number,shift:number,rise:number];
type FlameRing=[height:number,rx:number,rz:number,dx:number,dz:number];

function skin(art:SiteArt,rings:number,segments:number,point:(row:number,angle:number)=>Point3,
  paint:(row:number,angle:number,point:Point3)=>Color,finish:'metal'|'gold'){
  const positions:number[]=[],colors:number[]=[],indices:number[]=[];
  for(let row=0;row<rings;row++)for(let i=0;i<segments;i++){
    const angle=i/segments*tau,p=point(row,angle);
    positions.push(...p);
    paint(row,angle,p).toArray(colors,colors.length);
    if(row===rings-1)continue;
    const a=row*segments+i,b=row*segments+(i+1)%segments;
    indices.push(a,a+segments,b,b,a+segments,b+segments);
  }
  const geometry=new BufferGeometry();
  geometry.setAttribute('position',new Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  art.coloredGeometry(geometry,finish);
}

export function* buildAmaraDeepam(art:SiteArt) {
  const f=sculptureSite(art,'deepam',-.035);
  const grounds:Ring=[[-7.75,-5.49],[-7.54,-4.31],[-6.86,-2.13],[-5.82,-.65],[-4.43,.86],[-3.3,1.61],[-1.73,2.46],[.2,2.89],[5.64,2.89],[5.64,-5.46]];
  art.grade(f.ring(grounds),.055,'#b9b8ab');
  art.prism(f.oval(.02,.06,2.78,1.90,64),f.y-.12,.46,'#b2b4ab','#d1cfc2');
  art.prism(f.oval(.02,.01,1.98,1.19,48),f.y+.31,.53,'#777f7d','#b9baac');
  for(let index=0;index<36;index++){
    const a=index/36*tau,b=(index+.91)/36*tau;
    const edge=(angle:number,y:number)=>f.model(.02+1.987*Math.cos(angle),.01+1.197*Math.sin(angle),y);
    art.surface([edge(a,.40),edge(a,.73),edge(b,.73),edge(b,.40)],index%5===0?'#7c9397':'#4c6164','glass');
  }

  // The rising rim folds inward around the open terrace.
  const shell:LampRing[]=[
    [.49,1.82,1.12,.005,.02],[.57,1.99,1.23,.015,.06],[.70,2.17,1.36,.025,.09],
    [.88,2.28,1.44,.030,.14],[1.12,2.34,1.48,.030,.20],[1.38,2.32,1.47,.035,.28],
    [1.62,2.24,1.41,.045,.36],[1.83,2.12,1.31,.06,.42],[2.01,1.98,1.20,.073,.48],
    [2.09,1.84,1.08,.07,.48],[2.105,1.66,.95,.025,.45],[2.06,1.49,.84,-.05,.41],
    [1.95,1.38,.76,-.115,.36],[1.77,1.34,.74,-.13,.30],[1.54,1.32,.73,-.145,.19],
    [1.35,1.30,.72,-.15,.10],
  ];
  const lower=new Color('#54676b'),trees=new Color('#576c65'),steel=new Color('#aab7b8');
  const sky=new Color('#d5e1e1'),blue=new Color('#869caa'),shadow=new Color('#697c81'),tint=new Color();
  const lampPoint=(row:number,a:number)=>{
    const [y,rx,rz,shift,rise]=shell[row];
    const c=Math.cos(a),s=Math.sin(a);
    return f.model(shift+rx*c,rz*s*(1+.10*c),y+rise*c+.055*s);
  };
  skin(art,shell.length,72,lampPoint,(row,a,p)=>{
    const h=p[1]-f.y,shore=.5+.5*Math.sin(a-.55);
    if(row>=10)return tint.copy(sky).lerp(blue,.32+shore*.38+(row-10)*.042);
    const darkBand=Math.exp(-((row-3.82-.70*Math.sin(a+.5))**2)*.64);
    const pale=Math.min(1,Math.max(0,(h-.61)/1.13+.13*Math.sin(a*2+.6)));
    return tint.copy(steel).lerp(sky,pale).lerp(lower,darkBand*.86).lerp(trees,darkBand*shore*.28)
      .lerp(shadow,Math.max(0,Math.cos(a+.72))*.22);
  },'metal');
  art.prism(f.oval(-.17,0,1.36,.77,54),f.y+1.30,.067,'#7d8c8e','#b4ada0');
  for(let i=0;i<22;i++){
    const a=i/22*tau,b=(i+.86)/22*tau;
    const inset=(angle:number,y:number)=>f.model(-.14+1.30*Math.cos(angle),.71*Math.sin(angle),y);
    art.surface([inset(a,1.41),inset(a,1.56),inset(b,1.56),inset(b,1.41)],
      i%3===0?'#826d52':'#516367',i%3===0?'window-light':'glass');
  }
  yield;

  const wickX=-1.07,wickZ=.015;
  art.prism(f.oval(wickX,wickZ,.56,.43,36),f.y+1.49,.39,'#919a94','#c3b79a');
  const flame:FlameRing[]=[
    [1.88,.26,.21,-.035,0],[1.96,.38,.29,-.04,-.01],[2.09,.51,.38,-.025,-.016],
    [2.25,.61,.43,.008,-.02],[2.43,.645,.46,.028,-.025],[2.62,.606,.425,.042,-.023],
    [2.81,.535,.377,.047,-.014],[3.02,.465,.323,.038,-.006],[3.24,.392,.268,.025,.007],
    [3.46,.317,.218,.009,.021],[3.68,.248,.165,-.008,.036],[3.90,.177,.115,-.023,.058],
    [4.10,.122,.076,-.030,.077],[4.27,.074,.046,-.017,.094],[4.40,.038,.026,.012,.112],[4.50,.003,.003,.055,.134],
  ];
  const amber=new Color('#b17532'),gold=new Color('#e8b752'),lightGold=new Color('#f6dea0');
  skin(art,flame.length,48,(row,a)=>{
    const [h,rx,rz,dx,dz]=flame[row];
    const turn=.17+(h-1.88)*.34;
    const fold=1-.10*Math.exp(-((Math.cos(a-.68)-1)**2)*21);
    const u=rx*Math.cos(a)*fold,v=rz*Math.sin(a);
    return f.model(wickX+dx+Math.cos(turn)*u-Math.sin(turn)*v,
      wickZ+dz+Math.sin(turn)*u+Math.cos(turn)*v,h);
  },(row,a)=>{
    const shade=.48+.42*Math.cos(a-.83-row*.025);
    const rim=Math.max(0,Math.cos(a-2.48+row*.036))**6;
    return tint.copy(amber).lerp(gold,shade).lerp(lightGold,rim*.65+.08);
  },'gold');

  // Three formal lawns and paired shade halls either side of the water
  // axis. Work in the same rotated frame as the lamp and its terrace.
  const paving='#ddc7a3',kerb='#cabb9e',hedge='#4e754a';
  const rect=(u:number,v:number,w:number,d:number)=>f.ring([
    [u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]]);
  const garden=(u:number,v:number,w:number,d:number)=>{
    art.grade(rect(u,v,w,d),.074,paving);
    art.grade(rect(u,v,w-.14,d-.14),.081,'#77a55c');
    art.grade(rect(u,v,w-.42,d-.49),.087,'#579057');
    for(const side of [-1,1]){
      const a=side*(w/2-.12),b=side*(d/2-.12);
      f.box(u+a,v,.081,d-.17,.096,.066,hedge);
      f.box(u,v+b,w-.28,.082,.096,.066,hedge);
      for(const t of [-1,1]){
        const [x,z]=f.at(u+side*(w/2-.24),v+t*(d/2-.25));
        art.cylinder(x,z,.098,.142,art.floor(x,z)+.088,'#436848',8,.082);
        art.rock(x,z,.091,.063,art.floor(x,z)+.228,'#e49a5d',t);
      }
    }
    art.grade(f.oval(u,v,.18,.18,12),.092,'#d2c6a2');
    art.cylinder(...f.at(u,v),.091,.17,f.y+.09,'#44724e',10,.06);
  };
  for(const u of [-3.78,-1.91,1.89])garden(u,-3.55,1.55,2.41);
  for(const u of [-3.75,3.72])garden(u,-1.46,1.46,1.18);
  for(const u of [-5.74,4.13]){
    art.grade(rect(u,-3.55,1.81,2.91),.076,kerb);
    for(const du of [-.69,.69]){
      for(const dv of [-1.14,-.38,.38,1.14]){
        f.box(u+du,-3.55+dv,.079,.079,.57,.071,'#e9d7b4');
        f.box(u+du,-3.55+dv,.12,.12,.093,.08,'#9a856e');
      }
      f.box(u+du,-3.55,.092,2.57,.087,.564,'#a69178');
    }
    f.box(u,-3.55,1.72,2.72,.075,.64,'#aa9172');
    f.box(u,-3.55,1.69,2.69,.054,.715,'#ede1c7');
    for(let j=-3;j<=3;j++)f.box(u,-3.55+j*.386,1.66,.019,.016,.77,'#cebd9e');
    art.glowAt(f.model(u,-3.55,.49),1.64,1.15);
  }
  yield;

  art.grade(rect(0,-3.83,.96,3.01),.079,kerb);
  art.water(rect(0,-3.83,.74,2.82),.095,'#438a91');
  for(const side of [-1,1]){
    art.path(f.ring([[side*.75,-5.17],[side*.75,-2.03]]),.33,.091,paving);
    for(const v of [-4.88,-4.16,-3.44,-2.72]){
      f.box(side*.43,v,.064,.084,.039,.094,'#fff2c9');
      art.box(...f.at(side*.43,v),.043,.048,.024,f.y+.132,'#f4cc88',0,'lamp');
    }
  }
  for(let i=0;i<8;i++){
    const [x,z]=f.at(0,-4.89+i*.338);
    art.cylinder(x,z,.039,.058,art.floor(x,z)+.093,'#b2c6bb',8);
    art.cylinder(x,z,.018,.14+.094*Math.sin(i*Math.PI/7),art.floor(x,z)+.15,'#acdbe4',6,.009,'floodlit');
  }
  // Continuous perimeter, interrupted at the public approach and service gates.
  const approach:Ring=[[-7.24,-5.95],[-7.12,-4.49],[-6.43,-2.27],[-5.51,-.92],[-4.14,.48],[-3.15,1.22],[-1.65,2.08],[.25,2.42],[2.42,2.42],[3.18,2.08],[3.18,-.5]];
  art.path(f.ring(approach),.66,.071,kerb);
  art.path(f.ring(approach),.50,.083,'#a59e92');
  const perimeter:Ring[]=[
    [[-7.75,-5.49],[-7.54,-4.31],[-6.86,-2.13],[-5.82,-.65],[-4.43,.86],[-3.3,1.61],[-1.73,2.46],[.2,2.89],[5.64,2.89],[5.64,.42]],
    [[5.64,-.5],[5.64,-5.46],[.55,-5.46]],
    [[-.55,-5.46],[-6.75,-5.46]],
  ];
  for(const edge of perimeter){
    for(let j=1;j<edge.length;j++){
      const [u,v]=edge[j-1],[a,b]=edge[j],n=Math.ceil(Math.hypot(u-a,v-b)/.71);
      for(let i=0;i<n;i++){
        const p=(t:number,h:number)=>f.model(mix(u,a,t/n),mix(v,b,t/n),h);
        art.beam(p(i,.08),p(i+1,.08),.094,'#bcaa92',.071);
        art.beam(p(i,.20),p(i+1,.20),.018,'#496467');
        art.beam(p(i,0),p(i,.24),.056,'#e6d4b0');
      }
    }
  }
  art.path(f.ring([[3.19,-.03],[6.46,-.03]]),.51,.092,'#cdbda4');
  art.path(f.ring([[0,-5.86],[0,-5.21]]),.96,.089,paving);
  // Low planting along the entrance keeps the sightline to the flame open.
  for(const side of [-1,1]){
    const v=side<0?-1.06:1.23;
    art.grade(rect(4.66,v,1.33,side<0?1.33:1.77),.081,'#709456');
    for(let i=0;i<5;i++){
      const [x,z]=f.at(5.18,side*(.6+i*.302));
      art.tree(x,z,.53+(i%2)*.19,'#517d55');
    }
  }
  for(const [u,v] of [[-7.16,-2.18],[-6.72,-1.48],[-6.21,-.81],[-5.67,-.26],
    [-5.01,.39],[-4.3,.96],[-3.54,1.52],[-2.83,1.9],[-2.03,2.36]]){
    const [x,z]=f.at(u,v);
    art.tree(x,z,.68+.14*Math.cos(u*4),'#4f8158');
  }
  for(const u of [-6.79,-4.79,-.97,.98,3.08,5.28]){
    const [x,z]=f.at(u,-5.06);
    art.cylinder(x,z,.019,.35,art.floor(x,z)+.074,'#637475',8);
    art.box(x,z,.061,.061,.052,art.floor(x,z)+.414,'#f1d395',0,'lamp');
  }
  for(let i=0;i<6;i++){
    f.box(0,-1.96-i*.067,1.27,.076,.269-i*.039,.062,'#d5c9ae');
  }
  art.pedestrianRoutes=[
    {path:f.ring([[-6.56,-5.27],[-.77,-5.27],[-.77,-2.26]]),count:3,speed:.108,offset:.097,passing:.046},
    {path:f.ring([[.72,-2.21],[.72,-5.27],[4.87,-5.27]]),count:3,speed:.116,offset:.098,passing:.046},
  ];
  for(const [u,v] of [[-1.97,.96],[.62,1.31],[1.93,-.76],[-1.84,-1.03]]){
    const [x,z]=f.at(u,v);
    art.uplight(x,z,3.8,6);
  }
}
