import * as T from 'three';

type Bounds=[number,number,number,number];
type FlightVisitor=(position:T.Vector3,trail:T.Vector3,heading:T.Vector3,
  halfSpan:number,wake:number)=>boolean|void;
const CLOUD_HEIGHT=32;
const FLIGHT_HOLES=12;

function boundaryMask(boundary:number[][],bounds:Bounds) {
  const size=1024;
  const [west,north,east,south]=bounds;
  const silhouette=document.createElement('canvas');
  silhouette.width=silhouette.height=size;
  const shape=silhouette.getContext('2d')!;
  shape.beginPath();
  for(const [i,[x,z]] of boundary.entries()){
    const u=(x-west)/(east-west)*size,v=(z-north)/(south-north)*size;
    if(i===0)shape.moveTo(u,v);else shape.lineTo(u,v);
  }
  shape.closePath();shape.fill();

  const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#ffffff';ctx.fillRect(0,0,size,size);
  ctx.filter='blur(8px)';ctx.drawImage(silhouette,0,0);
  const map=new T.CanvasTexture(canvas);
  map.generateMipmaps=false;
  map.minFilter=T.LinearFilter;map.magFilter=T.LinearFilter;
  return map;
}

export function createCloudBank(boundary:number[][],terrainBounds:Bounds) {
  const [west,north,east,south]=terrainBounds;
  const maskMargin=6900,margin=19000;
  const bounds:Bounds=[west-margin,north-margin,east+margin,south+margin];
  const surface=new T.PlaneGeometry(bounds[2]-bounds[0],bounds[3]-bounds[1]);
  surface.rotateX(-Math.PI/2);
  surface.translate((west+east)/2,CLOUD_HEIGHT,(north+south)/2);
  const mask=boundaryMask(boundary,[west-maskMargin,north-maskMargin,east+maskMargin,south+maskMargin]);
  const maskSize={value:new T.Vector2(east-west+maskMargin*2,south-north+maskMargin*2)};
  const seconds={value:0},detail={value:0},arrival={value:1};
  const sweepAxis={value:new T.Vector2(1,0)};
  const color={value:new T.Color('#edf3f5')};
  const sky={value:new T.Color('#dbe6ec')};
  const groundCenter={value:new T.Vector2((west+east)/2,(north+south)/2)};
  const groundSize={value:new T.Vector2((east-west)/2,(south-north)/2)};
  const holes={value:Array.from({length:FLIGHT_HOLES},()=>new T.Vector4())};
  const wakes={value:Array.from({length:FLIGHT_HOLES},()=>new T.Vector4())};
  const holeCount={value:0};
  const gaze=new T.Vector3(),head=new T.Vector2(),tail=new T.Vector2(),direction=new T.Vector2();
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
    uniforms:{mask:{value:mask},maskSize,seconds,detail,arrival,
      sweepAxis,cloudColor:color,skyColor:sky,groundCenter,groundSize,holes,wakes,holeCount},
    vertexShader:`
      uniform vec2 maskSize;
      uniform vec2 groundCenter;
      varying vec2 vUv;
      varying vec2 vWorld;
      void main(){
        vWorld=position.xz;
        vUv=vec2(.5)+(vWorld-groundCenter)*vec2(1.0,-1.0)/maskSize;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader:`
      uniform sampler2D mask;
      uniform float seconds;
      uniform float detail;
      uniform float arrival;
      uniform vec2 sweepAxis;
      uniform vec3 cloudColor;
      uniform vec3 skyColor;
      uniform vec2 groundCenter;
      uniform vec2 groundSize;
      uniform vec4 holes[${FLIGHT_HOLES}];
      uniform vec4 wakes[${FLIGHT_HOLES}];
      uniform int holeCount;
      varying vec2 vUv;
      varying vec2 vWorld;
      float random2(vec2 p){
        vec3 q=fract(vec3(p.xyx)*.1031);
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise2(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(random2(i),random2(i+vec2(1,0)),f.x),
          mix(random2(i+vec2(0,1)),random2(i+1.0),f.x),f.y);
      }
      float cloud(vec2 p){
        return .53*noise2(p)+.27*noise2(p*2.07)+.13*noise2(p*4.3)+.07*noise2(p*8.7);
      }
      void main(){
        float outside=texture2D(mask,vUv).r;
        if(outside<.16&&arrival>=1.0)discard;
        vec2 p=vWorld*.006+vec2(seconds*.003,seconds*.0016);
        float billows=cloud(p*.43+vec2(76.4,19.8));
        float body=cloud(p)*.72+billows*.28;
        float grain=0.5;
        if(detail>.01){
          vec2 drift=vWorld*.081+vec2(seconds*.032,seconds*.017);
          grain=.68*noise2(drift)+.32*noise2(drift*2.35-vec2(27.0,45.0));
        }
        float threshold=mix(.82,.26,smoothstep(.16,.86,outside));
        float alpha=smoothstep(threshold-.075,threshold+.16,body);
        alpha=max(alpha,smoothstep(.67,1.0,outside)*.97);
        alpha*=step(.16,outside);
        vec2 groundRoom=groundSize-abs(vWorld-groundCenter);
        vec2 beyondGround=max(vec2(180.0)-groundRoom,vec2(0.0));
        float distanceFromGround=max(beyondGround.x,beyondGround.y);
        float distant=smoothstep(100.0,2600.0,distanceFromGround);
        alpha*=mix(1.0,.79,distant);
        float opening=0.0;
        float rollingBank=0.0;
        float innerShade=0.0;
        for(int i=0;i<${FLIGHT_HOLES};i++){
          if(i>=holeCount)break;
          vec4 hole=holes[i];
          vec2 offset=vWorld-hole.xy;
          if(max(abs(offset.x),abs(offset.y))>hole.w+hole.z*3.2)continue;
          vec4 wake=wakes[i];
          vec2 axis=wake.xy;
          float along=dot(offset,axis);
          float crosswind=dot(offset,vec2(axis.y,-axis.x));
          float lengthRatio=clamp(-along/hole.w,0.0,1.0);
          float lifetime=1.0-smoothstep(.53,1.08,lengthRatio);
          float tailWave=sin(lengthRatio*8.0+wake.w)*lengthRatio*hole.z*.24*wake.z;
          float spread=hole.z*(.82+wake.z*.92*lengthRatio);
          float cap=max(along,-along-hole.w);
          float bow=max(cap,0.0)/hole.z;
          float across=abs(crosswind-tailWave)/spread;
          float contour=length(vec2(bow,across));
          float curl=clamp(lengthRatio*.9+.12,0.0,1.0);
          if(detail>.01)contour+=(grain-.5)*(.18+curl*.31)*detail;
          float pocket=(1.0-smoothstep(.38,1.04,contour))*lifetime;
          opening=max(opening,pocket*(.56+.44*wake.z));
          float edge=smoothstep(.75,1.10,contour)*(1.0-smoothstep(1.10,1.92,contour));
          float frontFade=1.0-smoothstep(.25,1.22,bow);
          float scud=.57+.43*sin(lengthRatio*17.0-wake.w+(grain-.5)*3.4);
          rollingBank=max(rollingBank,edge*frontFade*lifetime*(.34+.66*wake.z)*scud);
          innerShade=max(innerShade,smoothstep(.40,.86,contour)*(1.0-smoothstep(.89,1.13,contour))*lifetime);
        }
        float overTerrain=smoothstep(0.0,150.0,min(groundRoom.x,groundRoom.y));
        float clearing=opening*mix(.87,.985,overTerrain);
        float highlight=mix(body,noise2(p*1.8-vec2(.26,.45)),.48)+(grain-.5)*detail*.52;
        vec3 base=mix(skyColor,cloudColor,.55+billows*.45);
        vec3 shade=base*(mix(.78,1.04,smoothstep(.24,.72,highlight))-innerShade*.14);
        shade=mix(shade,cloudColor*1.09,rollingBank*.43);
        float density=alpha*(1.0-clearing);
        float hollow=clearing*distant*.30;
        vec3 cavity=mix(skyColor,skyColor*vec3(.77,.86,.95),.73);
        shade=mix(shade,cavity,hollow/(max(.08,density)+hollow));
        alpha=clamp(density+hollow+rollingBank*.10,0.0,1.0);
        if(arrival<1.0){
          vec2 offset=vWorld-groundCenter;
          vec2 bank=vec2(dot(offset,sweepAxis),dot(offset,vec2(-sweepAxis.y,sweepAxis.x)))*.00046;
          float sweep=smoothstep(.08,.86,arrival);
          float across=bank.x+sin(bank.y*2.1-.35)*.29;
          float left=cloud(vec2((bank.x+sweep*2.1)*3.3,bank.y*5.8)+vec2(43.7,18.6));
          float right=cloud(vec2((bank.x-sweep*2.6)*3.6,bank.y*5.0)+vec2(8.8,32.7));
          float lobeL=-across+(left-.48)*.94;
          float lobeR=across+(right-.48)*.95-.16;
          float edge=mix(-.36,1.45,sweep);
          float bankL=smoothstep(edge-.17,edge+.26,lobeL);
          float bankR=smoothstep(edge-.19,edge+.27,lobeR);
          float canopy=max(bankL,bankR)*(1.0-smoothstep(.78,1.0,arrival));
          float bankLight=mix(left,right,bankR/max(.001,bankL+bankR));
          float veil=canopy*mix(.76,.99,smoothstep(.22,.74,bankLight));
          vec3 mist=mix(skyColor,cloudColor,.74)*mix(.76,1.14,smoothstep(.19,.78,bankLight));
          alpha+=veil*(1.0-alpha);
          shade=mix(shade,mist,veil/max(.001,alpha));
        }
        if(alpha<.012)discard;
        gl_FragColor=vec4(shade,alpha);
        #include <colorspace_fragment>
      }`,
  });
  const mesh=new T.Mesh(surface,material);
  mesh.name='Clouds around Hyderabad';mesh.renderOrder=12;
  function projectOnCloud(point:T.Vector3,result:T.Vector2) {
    const distance=(CLOUD_HEIGHT+mesh.position.y-point.y)/gaze.y;
    return result.set(point.x+gaze.x*distance,point.z+gaze.z*distance);
  }
  function followAircraft(camera:T.Camera, sample:(visit:FlightVisitor)=>void){
    camera.getWorldDirection(gaze);
    holeCount.value=0;
    if(Math.abs(gaze.y)<.1)return;
    sample((position,trail,heading,halfSpan,wake)=>{
      projectOnCloud(position,head);
      const {x,y:z}=head;
      if(x<bounds[0]||z<bounds[1]||x>bounds[2]||z>bounds[3])return;
      projectOnCloud(trail,tail);
      tail.sub(head);
      const radius=Math.max(1.30,halfSpan*1.18);
      const distance=tail.length();
      // Project the motion trail onto the very same sheet as the airframe. A partly
      // recovered wake follows the heading when the path is shorter than a wingspan.
      const slope=heading.y/gaze.y;
      direction.set(heading.x-gaze.x*slope,heading.z-gaze.z*slope).normalize();
      if(distance>.005)direction.lerp(tail.multiplyScalar(-1/distance),Math.min(.85,distance/radius)).normalize();
      const i=holeCount.value++;
      holes.value[i].set(x,z,radius,radius*(.42+wake*2.65)+Math.min(distance,radius*2.0)*wake);
      wakes.value[i].set(direction.x,direction.y,wake,seconds.value*.95+i*1.3);
      return holeCount.value<FLIGHT_HOLES;
    });
  }
  function setArrival(progress:number,heading?:number){
    if(heading!==undefined)sweepAxis.value.set(Math.cos(heading),-Math.sin(heading));
    arrival.value=progress;
    mesh.position.y=240*(1-T.MathUtils.smoothstep(progress,.07,.90));
  }
  return {mesh,seconds,detail,color,sky,followAircraft,setArrival,dispose:()=>mask.dispose()};
}
