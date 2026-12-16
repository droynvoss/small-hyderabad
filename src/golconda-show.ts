import * as T from 'three';
import type { SiteArt, frame } from './site-model-kit';

type Court=ReturnType<typeof frame>;

function audience(group:T.Group) {
  // Two banks of folding chairs leave a sightline to the basin down the aisle.
  const chairs=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),8*12*7);
  const heads=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial(),8*12);
  chairs.name='courtyard-chairs';
  heads.name='show-audience';
  const colour=new T.Color(),matrix=new T.Matrix4();
  chairs.count=heads.count=0;
  function part(mesh:T.InstancedMesh,x:number,h:number,z:number,w:number,y:number,d:number,tint:string){
    matrix.makeScale(w,y,d).setPosition(x,h,z);
    mesh.setMatrixAt(mesh.count,matrix);
    mesh.setColorAt(mesh.count++,colour.set(tint));
  }
  const clothes=['#c47844','#8e4467','#2a657e','#917e4e','#486477','#cbab94','#573e6b','#447567','#ad5035'];
  for(let row=0;row<8;row++)for(let i=0;i<12;i++){
    const x=-1.91+row*.197,z=(i-5.5)*.154+Math.sign(i-5.5)*.099;
    const n=row*12+i;
    for(const side of [-1,1])part(chairs,x,.037,z+side*.037,.078,.074,.009,'#40454d');
    part(chairs,x,.074,z,.095,.014,.096,'#9e8b7a');
    part(chairs,x-.044,.11,z,.013,.082,.094,'#9e9388');
    if((n*17)%23<3)continue;
    const h=.086+.012*Math.sin(49*n);
    part(chairs,x+.044,.09,z,.095,.028,.069,'#303139');
    part(chairs,x,.094+h/2,z,.055,h,.082,clothes[(n*13+row*5)%clothes.length]);
    part(heads,x+.006,.118+h,z,.031,.036,.031,n%4?'#402c27':'#79523a');
  }
  group.add(chairs,heads);
}

export function courtShow(art:SiteArt,f:Court,floor:number,summit:Court){
  art.addMachine((model,coverage)=>{
    const stage=new T.Group();
    stage.position.set(f.x-model.position.x,floor,f.z-model.position.z);
    stage.rotation.y=f.angle;
    stage.visible=false;
    model.add(stage);
    audience(stage);

    // Project onto the actual stone. Open arches stay open and no extra
    // shadow passes or per-frame geometry uploads are needed.
    const local=new T.Matrix4();
    stage.updateMatrix();
    local.copy(stage.matrix).invert();
    const clock={value:-1};
    const ridge=new T.Vector2(summit.x-model.position.x,summit.z-model.position.z);
    const uphill=new T.Vector2(summit.x-f.x,summit.z-f.z).normalize();
    const stone=new Set(['architectural','solid','granite']);
    const materials=new Set<T.MeshStandardMaterial>();
    for(const mesh of model.children){
      if(!stone.has(mesh.name)||!(mesh instanceof T.Mesh)||materials.has(mesh.material))continue;
      const material:T.MeshStandardMaterial=mesh.material;
      materials.add(material);
      const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
      material.customProgramCacheKey=()=>key+'|golconda-show';
      material.onBeforeCompile=function(shader,renderer){
        compile.call(this,shader,renderer);
        shader.uniforms.courtTransform={value:local};
        shader.uniforms.showTime=clock;
        shader.uniforms.ridge={value:ridge};
        shader.uniforms.uphill={value:uphill};
        shader.vertexShader=`uniform mat4 courtTransform;
          uniform vec2 ridge;
          varying vec3 court;
          varying vec3 hillside;
        `+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
          court=(courtTransform*vec4(position,1.)).xyz;
          hillside=vec3(position.xz-ridge,1.-abs(normal.y));
        `);
        shader.fragmentShader=`uniform float showTime;
          uniform vec2 uphill;
          varying vec3 court;
          varying vec3 hillside;
        `+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          // A delayed colour wave climbs the inner walls, then catches the
          // pavilion. Keep the distant perimeter and flat paving out of it.
          if(showTime>=0. && hillside.z>.01){
            float along=-dot(hillside.xy,uphill);
            float across=dot(hillside.xy,vec2(-uphill.y,uphill.x));
            float reach=length(vec2((along-10.)*.82,across*.9));
            float stone=1.-smoothstep(10.,15.,reach);
            if(stone>0.){
              float summit=1.-smoothstep(2.3,5.5,length(hillside.xy));
              float phase=showTime*.68-(28.-along)*.155;
              float crest=.5+.5*cos(phase-across*.18);
              float sweep=abs(across-5.*sin(phase+.23*court.y));
              float ray=1.-smoothstep(.18,2.3,sweep);
              vec3 indigo=vec3(.17,.06,.47);
              vec3 amber=vec3(1.,.32,.048);
              vec3 wash=mix(indigo,amber,crest);
              vec3 beam=mix(vec3(.055,.48,.64),vec3(1.,.69,.26),crest);
              // Shape the wash into overlapping fans and let the stone
              // colours show through, particularly on the broad plinth.
              float fan=.5+.5*cos(across*4.1+along*2.3+phase*1.6+court.y*.81);
              float strength=stone*hillside.z*(.34+.49*summit);
              vec3 tint=mix(vec3(.28),diffuseColor.rgb, .65);
              totalEmissiveRadiance+=strength*tint*(wash*(.48+.56*crest+.54*fan)+beam*ray*1.74);
            }
          }
          if(showTime>=0. && abs(court.x)<2.65 && abs(court.z)<1.84 && court.y>0. && court.y<1.35){
            float wave=0.5+0.5*sin(showTime*0.68+court.z*2.3+court.x);
            vec3 wash=mix(vec3(.13,.04,.39),vec3(.88,.29,.045),wave);
            float sweep=abs(abs(court.z)-abs(1.18*sin(showTime*.73)));
            float band=1.-smoothstep(.03,.52,sweep);
            float rim=smoothstep(1.18,1.53,max(abs(court.z),court.x*.75));
            totalEmissiveRadiance+=rim*(wash*.54+band*vec3(.15,.49,.69));
          }`);
      };
    }
    const beam=new T.CylinderGeometry(.225,.013,1,12,1,true);
    const beams=[-1,1].map(sign=>{
      const shaft=new T.Mesh(beam,new T.MeshBasicMaterial({transparent:true,depthWrite:false,
        blending:T.AdditiveBlending,opacity:.19}));
      shaft.name='show-projector';
      const start=new T.Vector3(.87,.117,sign*1.13);
      stage.add(shaft);
      return {sign,shaft,start};
    });
    const up=new T.Vector3(0,1,0),delta=new T.Vector3();
    return (seconds,night)=>{
      stage.visible=night&&coverage.value>.45;
      clock.value=stage.visible?seconds:-1;
      if(!stage.visible)return;
      for(const {sign,shaft,start} of beams){
        delta.set(f.w/2-.19,.61+.19*Math.sin(seconds*.94+sign),sign*1.18*Math.sin(seconds*.73)).sub(start);
        shaft.position.copy(start).addScaledVector(delta,.5);
        shaft.scale.y=delta.length();
        shaft.quaternion.setFromUnitVectors(up,delta.normalize());
        shaft.material.color.setHSL(.57+.16*sign+.24*Math.sin(seconds*.31),.86,.69);
      }
    };
  });
}
