import * as T from 'three';
import {roadSurfaceLift} from './map-geometry';

type Point=[number,number,number];
type Profile=[number,number][];
const black='#151a22',steel='#8393a2',silver='#d2d9da',rubber='#18171b',red='#e12028';

// The road is on -Z. Work in metres and bake the whole vignette into the
// same vertex-coloured mesh. No textures or individual vehicle meshes.
function roadsideRiders(){
  const vertices:number[]=[],colors:number[]=[],tint=new T.Color();
  let ox=0,oz=0,c=1,s=0;
  function place(x:number,z:number,angle:number){
    ox=x;oz=z;c=Math.cos(angle);s=Math.sin(angle);
  }
  function face(color:string,a:Point,b:Point,d:Point,e?:Point){
    tint.set(color);
    function vertex([x,y,z]:Point){
      vertices.push((ox+x*c+z*s)*.1,y*.1,(oz+z*c-x*s)*.1);
      colors.push(tint.r,tint.g,tint.b);
    }
    vertex(a);vertex(b);vertex(d);
    if(e){vertex(a);vertex(d);vertex(e);}
  }
  function cap(color:string,ring:Point[]){
    for(let i=2;i<ring.length;i++)face(color,ring[0],ring[i-1],ring[i]);
  }
  // Counterclockwise side profiles for the tank, seat and fairings.
  function panel(color:string,path:Profile,width:number,z=0){
    const front=path.map(([x,y]):Point=>[x,y,z+width]);
    const back=path.map(([x,y]):Point=>[x,y,z-width]);
    for(let i=0;i<path.length;i++){
      const j=(i+1)%path.length;
      face(color,back[i],back[j],front[j],front[i]);
    }
    cap(color,front);cap(color,back.reverse());
  }
  function tube(color:string,a:Point,b:Point,r:number,end=r,n=4){
    const axis=new T.Vector3().subVectors(new T.Vector3(...b),new T.Vector3(...a)).normalize();
    const u=new T.Vector3(0,1,0);
    if(Math.abs(axis.y)>.98)u.set(1,0,0);
    u.cross(axis).normalize();
    const v=new T.Vector3().crossVectors(axis,u);
    const ring=(p:Point,radius:number)=>Array.from({length:n},(_,i):Point=>{
      const angle=i*Math.PI*2/n;
      return new T.Vector3(...p).addScaledVector(u,radius*Math.cos(angle))
        .addScaledVector(v,radius*Math.sin(angle)).toArray();
    });
    const lo=ring(a,r),hi=ring(b,end);
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      face(color,lo[i],lo[j],hi[j],hi[i]);
    }
    cap(color,lo.reverse());cap(color,hi);
  }

  // CB300F, 1.39 m wheelbase, 789 mm saddle, 110/150-section tyres.
  // https://images.autox.com/uploads/bikes/brochure/2024/10/honda-cb300f-flex-fuel-brochure.pdf#page=3
  function bike(honda:boolean){
    const paint=honda?red:'#101116',base=honda?.695:.635;
    for(const x of [-base,base]){
      const width=honda?(x<0?.075:.055):.046;
      const r=honda?(x<0?.306:.293):.305;
      const point=(i:number,radius:number,z:number):Point=>
        [x+Math.cos(i*Math.PI/6)*radius,r+Math.sin(i*Math.PI/6)*radius,z];
      for(let i=0;i<12;i++){
        const next=(i+1)%12;
        face(rubber,point(i,r,-width),point(next,r,-width),point(next,r,width),point(i,r,width));
        for(const side of [-1,1]){
          const a=side>0?i:next,b=side>0?next:i,z=width*side;
          face(rubber,point(a,r,z),point(b,r,z),point(b,.218,z),point(a,.218,z));
          const rim=honda?'#444953':silver;
          face(rim,point(a,.218,z),point(b,.218,z),point(b,.19,z),point(a,.19,z));
          if(i%2===0)face(rim,point(0,0,z),point(a,.19,z),point(b,.19,z));
        }
      }
      tube(steel,[x,r,-width-.007],[x,r,width+.007],x>0&&honda?.134:.093,undefined,8);
      for(const sign of [-1,1]){
        const d=sign*.099;
        if(x>0){
          tube(silver,[x,r,d],[.585,.55,d],.029);
          tube(honda?'#f6b43e':black,[.585,.55,d],[.408,.98,d],.044);
        }else tube('#414855',[x,r,d],[-.045,.39,d],.054);
      }
    }
    panel('#3d434e',[[-.21,.25],[.16,.22],[.26,.46],[.19,.713],[-.18,.765]],.149);
    tube(steel,[-.074,.38,-.17],[-.074,.38,.17],.114,undefined,8);
    if(honda)tube(black,[-.08,.35,.105],[.013,.0122,.31],.022);
    tube(steel,[.17,.44,.09],[.23,.195,.12],.031);
    tube(steel,[.23,.195,.12],[-.34,.22,.16],.03);
    tube(black,[-.26,.219,.16],[-.67,.354,.192],.058,.104,6);
    tube(silver,[-.31,.24,.207],[-.627,.354,.245],.035,.056);
    panel(paint,[[.461,.581],[.813,.582],[.752,.653],[.518,.663]],.075);
    panel(honda?black:paint,[[.43,.722],[.56,.658],[.66,.817],[.62,.924],[.456,.931]],.131);
    panel('#fff5cf',[[.572,.695],[.597,.709],[.673,.836],[.646,.837]],.098);
    tube(black,[.4,.966,-.38],[.4,.966,.38],.028);
    for(const sign of [-1,1]){
      tube(steel,[.405,.964,.212*sign],[.447,1.109,.314*sign],.013);
      tube(black,[.447,1.109,.314*sign],[.444,1.122,.394*sign],.037);
    }
    if(honda){
      panel('#a51924',[[-.87,.901],[-.438,.634],[.055,.714],[-.181,.842]],.126);
      panel(black,[[-.796,.892],[-.402,.74],[-.073,.736],[-.042,.789],[-.736,.968]],.14);
      panel(red,[[-.161,.79],[.178,.68],[.422,.866],[.298,1.017],[.04,.979]],.196);
      for(const sign of [-1,1]){
        const z=sign*.2;
        panel('#fb3736',[[.017,.838],[.198,.574],[.41,.881],[.205,.934]],.016,z);
        panel(silver,[[.1,.861],[.225,.776],[.302,.817]],.005,z*1.1);
      }
      tube(silver,[.19,.987,0],[.19,1.012,0],.065,undefined,8);
    }else{
      panel(paint,[[-.881,.667],[-.173,.61],[0,.749],[-.8,.805]],.136);
      panel(black,[[-.861,.761],[-.076,.723],[-.041,.81],[-.849,.874]],.162);
      panel(paint,[[-.121,.753],[.28,.701],[.394,.861],[.256,.935],[.024,.918]],.169);
      tube(silver,[-.896,.859,-.16],[-.896,.859,.16],.026);
      for(const sign of [-1,1])tube(silver,[-.638,.34,.13*sign],[-.483,.74,.13*sign],.033);
    }
    tube('#f02e25',[-.867,honda?.907:.743,-.083],[-.867,honda?.907:.743,.083],.034);
  }

  // A pair of relaxed stances, turned slightly out towards the street.
  function rider(helmet:boolean){
    const shirt=helmet?'#26384e':'#eba23f',jeans=helmet?'#476281':'#374653';
    const skin=helmet?'#975630':'#ac6846';
    const ring=(y:number,x:number,rx:number,rz:number)=>Array.from({length:8},(_,i):Point=>
      [x+rx*Math.cos(i*Math.PI/4),y,rz*Math.sin(i*Math.PI/4)]);
    function band(color:string,lo:Point[],hi:Point[],visor=false){
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face(visor&&(i<2||i>=6)?'#365569':color,lo[i],hi[i],hi[j],lo[j]);
      }
    }
    for(const sign of [-1,1]){
      const ankle:Point=[sign*.091,.093,sign*.172];
      const knee:Point=[.079+sign*.05,.49,sign*.123];
      tube(jeans,[0,.91,sign*.093],knee,.112,.094,6);
      tube(jeans,knee,ankle,.094,.073,6);
      const x=ankle[0];
      panel(black,[[x-.094,0],[x+.182,0],[x+.176,.074],[x,.125],[x-.091,.112]],.073,ankle[2]);
      const elbow:Point=[-.014,1.119,sign*.268];
      const wrist:Point=sign<0?[.181,1.22,-.159]:[.108,.886,.239];
      tube(shirt,[.025,1.392,.18*sign],elbow,.099,.079,6);
      tube(helmet?shirt:skin,elbow,wrist,.076,.046,6);
      tube(skin,wrist,[wrist[0]+.06,wrist[1]+(sign<0?.051:-.09),wrist[2]-.026],.059,.044,6);
    }
    const hips=ring(.814,0,.134,.18),waist=ring(.961,0,.138,.184);
    const shoulders=ring(1.376,.024,.158,.248),collar=ring(1.466,.026,.103,.119);
    band(jeans,hips,waist);
    band(shirt,waist,shoulders);
    band(helmet?'#b2322c':shirt,shoulders,collar);
    cap(shirt,collar.reverse());
    tube(skin,[.036,1.45,0],[.046,1.56,0],.077,undefined,6);
    if(helmet){
      const chin=ring(1.494,.072,.164,.135),visor=ring(1.591,.08,.173,.158);
      const brow=ring(1.696,.065,.161,.154),crown=ring(1.788,.039,.094,.108);
      band('#10131b',chin,visor);
      band('#0b101c',visor,brow,true);
      band('#101522',brow,crown);
      cap('#202b38',crown.reverse());
      cap(black,chin);
      // A glazed edge catches light even when viewed at a small scale.
      tube('#90b4c4',[.232,1.673,0],[.183,1.673,.111],.008);
    }else{
      const jaw=ring(1.505,.067,.089,.076),eyes=ring(1.651,.054,.117,.1);
      const hair=ring(1.722,.048,.119,.111),top=ring(1.768,.071,.074,.074);
      band(skin,jaw,eyes);
      band('#241b1b',eyes,hair);
      band('#362525',hair,top);
      cap('#2d2022',top.reverse());
      cap(skin,jaw);
      tube(skin,[.152,1.603,0],[.189,1.583,0],.024,.014);
    }
  }
  // Small contact washes share the material and terrain grade of the bikes.
  function shadow(rx:number,rz:number){
    const rim=(i:number):Point=>[rx*Math.cos(i*Math.PI/6),.006,rz*Math.sin(i*Math.PI/6)];
    const centre=new T.Color('#202630');
    for(let i=0;i<12;i++){
      face('#696e71',[0,.006,0],rim(i+1),rim(i));
      centre.toArray(colors,colors.length-9);
    }
  }
  place(1.54,-.27,Math.PI-.216);bike(true);shadow(1.03,.31);
  // Rest the commuter on its left bar and tyres. Roll the whole assembly
  // as a rigid body, then raise its lowest point onto the shoulder.
  place(0,0,0);
  const first=vertices.length;
  bike(false);
  const angle=-1.23,cos=Math.cos(angle),sin=Math.sin(angle);
  let bottom=Infinity;
  for(let i=first;i<vertices.length;i+=3){
    const y=vertices[i+1],z=vertices[i+2];
    vertices[i+1]=y*cos-z*sin;
    vertices[i+2]=y*sin+z*cos;
    bottom=Math.min(bottom,vertices[i+1]);
  }
  place(-1.68,.72,-.24);
  for(let i=first;i<vertices.length;i+=3){
    const x=vertices[i],z=vertices[i+2];
    vertices[i]=ox*.1+x*c+z*s;
    vertices[i+1]-=bottom;
    vertices[i+2]=oz*.1+z*c-x*s;
  }
  place(-1.55,.21,-.24);shadow(1.06,.6);
  place(.61,.25,Math.PI-.49);rider(true);shadow(.25,.32);
  place(-.31,.68,2.36);rider(false);shadow(.25,.32);

  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.computeVertexNormals();
  return geometry;
}

// Fit the slope once on first approach. A shared plane keeps the tyres,
// handlebar and shoes in contact without sampling terrain for each vertex.
export function placedRiders(x:number,z:number,ground:(x:number,z:number)=>number){
  const geometry=roadsideRiders();
  // The ramp runs northeast. Its lane is on the -Z side of the scene.
  const bearing=Math.atan2(-2.53,-2.52);
  geometry.rotateY(bearing);
  const dx=(ground(x+.2,z)-ground(x-.2,z))/.4;
  const dz=(ground(x,z+.2)-ground(x,z-.2))/.4;
  geometry.applyMatrix4(new T.Matrix4().makeShear(dx,0,0,0,0,dz));
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.72}));
  const lift=roadSurfaceLift({k:'motorway_link'})+.002;
  const surface=(u:number,v:number)=>ground(u,v)+lift;
  mesh.position.set(x,surface(x,z),z);
  mesh.name='Roadside riders';
  // Four staggered approaches from the verge. They turn towards the
  // fallen bike while waiting, then retrace their own clear paths.
  const c=Math.cos(bearing),s=Math.sin(bearing);
  const paths=[
    [-.63,.01,-.354,.027,4.2,0,12],
    [-.465,.132,-.267,.128,5.4,6,17],
    [-.18,.145,-.132,.138,6.9,3,22],
    [.39,.136,.059,.136,5.1,2,27],
  ].map(([a,b,u,v,pause,offset,id])=>{
    const run=Math.hypot(u-a,v-b)/.092;
    const face=Math.atan2(-.155-u,.021-v),travel=Math.atan2(u-a,v-b);
    const turn=Math.atan2(Math.sin(face-travel),Math.cos(face-travel));
    return {a,b,u,v,pause,offset,id,run,travel,turn};
  });
  function gather(time:number,put:(x:number,y:number,z:number,yaw:number,stride:number,id:number)=>void){
    for(const {a,b,u,v,pause,offset,id,run,travel,turn} of paths){
      const t=(time+offset)%(2*run+pause+1.2);
      const back=t>run+pause,elapsed=back?t-run-pause:t;
      const f=T.MathUtils.clamp(elapsed/run,0,1),p=back?1-f:f;
      const along=a+(u-a)*p,across=b+(v-b)*p;
      const px=x+c*along+s*across,pz=z-s*along+c*across;
      const stride=Math.sin(7*elapsed)*T.MathUtils.smoothstep(elapsed,0,.25)*
        (1-T.MathUtils.smoothstep(elapsed,run-.25,run));
      const yaw=back?Math.PI*(1-T.MathUtils.smoothstep(elapsed,run,run+1.2)):
        turn*T.MathUtils.smoothstep(t,run,run+.55)+(Math.PI-turn)*T.MathUtils.smoothstep(t,run+pause-.6,run+pause);
      put(px,surface(px,pz),pz,bearing+travel+yaw,stride,id);
    }
  }
  return {mesh,gather};
}
