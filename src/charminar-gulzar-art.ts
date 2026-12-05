import { oval, type Point3, type Ring, type SiteArt } from './site-model-kit';

const centerX=106.19, centerZ=462.53;
const stone='#c7beac', iron='#3e493e';
const octagon=(radius:number)=>oval(centerX,centerZ,radius,radius,8,Math.PI/8);

function paintBasin(art:SiteArt,y:number,rim:Ring,water:Ring) {
  const shade=['#799a96','#82a09a','#799d9c','#8aa8a0'];
  for(let i=0;i<rim.length;i++){
    const a=rim[i],b=rim[(i+1)%rim.length],c=water[(i+1)%water.length],d=water[i];
    art.surface([[centerX,y+.033,centerZ],[d[0],y+.033,d[1]],[c[0],y+.033,c[1]]],shade[i%shade.length]);
    art.surface([[a[0],y+.13,a[1]],[b[0],y+.13,b[1]],[c[0],y+.027,c[1]],[d[0],y+.027,d[1]]],'#d6dace');
    const tile=(u:number,v:number):Point3=>{
      const x=a[0]+(b[0]-a[0])*u, z=a[1]+(b[1]-a[1])*u;
      return [x+(d[0]+(c[0]-d[0])*u-x)*v,y+.132-.103*v,z+(d[1]+(c[1]-d[1])*u-z)*v];
    };
    for(let j=0;j<8;j++){
      const u=(j+.5)/8;
      art.surface([tile(u,.20),tile(u+.044,.51),tile(u,.83),tile(u-.044,.51)],j%2===0?'#52768a':'#6e93a0');
    }
  }
}

function* castIronRail(art:SiteArt,y:number,rail:Ring) {
  for(let i=0;i<rail.length;i++){
    const [x,z]=rail[i],[nextX,nextZ]=rail[(i+1)%rail.length];
    const post=(t:number,height:number):Point3=>[x+(nextX-x)*t,y+height,z+(nextZ-z)*t];
    art.beam(post(0,.353),post(1,.353),.023,iron);
    art.beam(post(0,.208),post(1,.208),.018,iron);
    art.cylinder(x,z,.027,.231,y+.135,iron,6,.023);
    art.cylinder(x,z,.031,.022,y+.356,iron,6,.011);
    for(let j=1;j<6;j++){
      const [px,,pz]=post(j/6,0);
      art.beam(post(j/6,.166),post(j/6,.354),.012,iron);
      art.box(px,pz,.026,.026,.013,y+.272,'#62705e',Math.PI/4);
    }
    if(i%2===0){
      art.profile(x,z,y+.135,[[.042,0],[.042,.052],[.027,.062],[.018,.121],
        [.016,.426],[.026,.443],[.025,.461]],iron,8);
      art.cylinder(x,z,.037,.067,y+.595,'#f6e8bd',6,.044,'lamp');
      art.cylinder(x,z,.051,.023,y+.662,iron,6,.018);
      art.glow(x,z,y+.626,1.45,1.6);
    }
    yield;
  }
}

function fountain(art:SiteArt,y:number) {
  art.profile(centerX,centerZ,y,[[.117,0],[.117,.059],[.082,.087],[.056,.137],
    [.067,.166],[.183,.196],[.211,.222],[.203,.243],[.184,.243],
    [.169,.226],[.052,.215],[.039,.278],[.048,.303],[.109,.322],
    [.121,.345],[.105,.352],[.087,.339],[.037,.330],[.025,.374],[.037,.398],
    [.011,.424],[0,.432]],'#485650',14);
  art.profile(centerX,centerZ,y,[[.185,.226],[.198,.230],[.207,.238],
    [.192,.246],[.185,.244]],'#6d7868',14);
  for(let i=0;i<12;i++){
    const angle=i*Math.PI/6,cos=Math.cos(angle),sin=Math.sin(angle);
    const jet=(t:number):Point3=>{
      const radius=.193+t*.40;
      const height=.239+.46*t-.696*t*t;
      return [centerX+cos*radius,y+height,centerZ+sin*radius];
    };
    const color=i%3===0?'#bbdbd4':'#a0c6c4';
    const rim=(point:Point3,width:number,vertical:boolean):Point3=>vertical
      ?[point[0],point[1]+width,point[2]]
      :[point[0]+sin*width,point[1],point[2]-cos*width];
    for(let step=0;step<5;step++){
      const a=jet(step/5),b=jet((step+1)/5);
      const start=.006-step*.0005,end=start-.0005;
      for(const vertical of [true,false])art.surface([rim(a,start,vertical),rim(b,end,vertical),
        rim(b,-end,vertical),rim(a,-start,vertical)],color);
    }
    const [x,,z]=jet(1);
    const [dx,dz]=[cos*.047,sin*.047];
    art.surface([[x-dx,y+.0008,z-dz],[x-dz,y+.0008,z+dx],
      [x+dx,y+.0008,z+dz],[x+dz,y+.0008,z-dx]],'#a9c6bd');
  }
  art.cylinder(centerX,centerZ,.012,.115,y+.425,'#b5d3c9',6,.006);
}

export function* buildGulzarHouz(art:SiteArt) {
  const y=art.floor(centerX,centerZ)+.126;
  art.grade(oval(centerX,centerZ,1.29,1.19,24),.151,'#acaa9b',[octagon(.88)]);
  art.prism(octagon(.975),y,.072,'#a8a092','#c4bcab',[octagon(.728)]);
  art.prism(octagon(.936),y+.071,.064,stone,stone,[octagon(.731)]);
  art.prism(octagon(.948),y+.134,.027,'#c6bda9','#d5cdb9',[octagon(.751)]);
  paintBasin(art,y,octagon(.746),octagon(.696));
  fountain(art,y+.033);
  yield;
  yield* castIronRail(art,y,octagon(.882));
}
