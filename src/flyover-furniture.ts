import * as T from 'three';
import type { Road } from './region';

// One set of piers in the median of each pair of carriageways.
// Leave cross streets and ramp noses clear.
const corridors=[
  {start:[58.44,-31.25],slope:-.1734,x:78.11,z:-32.47,width:1.34,
    piers:[76,79.5,83,93,96.5,100],board:79.5,
    title:'Telangana Talli Flyover',exits:['↖ Secretariat','↑ Tank Bund','↑ Lower Tank Bund','↑ Himayat Nagar']},
  {start:[-498.82,688.92],slope:.2173,x:-489.09,z:692.75,width:1.70,
    piers:[-487,-483.5,-480,-476.5,-473,-469.5,-466,-462.5,-459,-455.5],board:-473,
    title:'P. V. Narasimha Rao Expressway',exits:['↑ Aramghar','↑ Airport']},
];

function sign(title:string,exits:string[],width:number){
  const assembly=new T.Group();
  assembly.name=title;
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=192;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#114b8b';ctx.fillRect(0,0,1024,192);
  ctx.strokeStyle=ctx.fillStyle='#f6fbff';ctx.lineWidth=4;ctx.strokeRect(3,3,1018,186);
  ctx.textAlign='center';ctx.font='600 54px sans-serif';ctx.fillText(title,512,69,970);
  const step=1024/exits.length;
  ctx.font='500 40px sans-serif';
  exits.forEach((label,i)=>{
    ctx.strokeRect(i*step+3,92,step-6,96);
    ctx.fillText(label,(i+.5)*step,153,step-26);
  });
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const steel=new T.MeshStandardMaterial({color:'#a4abae'});
  const face=new T.Mesh(new T.PlaneGeometry(width,width*.1875),new T.MeshBasicMaterial({map}));
  face.position.set(0,.57+width*.09375,.021);
  const back=new T.Mesh(new T.BoxGeometry(width,width*.1875,.038),steel);
  back.position.y=face.position.y;
  assembly.add(back,face);
  for(const side of [-1,1]){
    const leg=new T.Mesh(new T.CylinderGeometry(.022,.029,.75,8),steel);
    leg.position.set(side*(width/2-.027),.36,0);
    assembly.add(leg);
  }
  return assembly;
}

export function medianPiers(road:Road,parent:T.Group,surface:(x:number,z:number,r:Road)=>number){
  if(road.y!==1)return;
  const spec=corridors.find(c=>road.p[0][0]===c.start[0]&&road.p[0][1]===c.start[1]);
  if(!spec)return;
  const heading=Math.atan(spec.slope);
  const along=(x:number)=>spec.z+spec.slope*(x-spec.x);
  if(typeof document!=='undefined'){
    const x=spec.board,z=along(x),board=sign(spec.title,spec.exits,spec.width);
    board.position.set(x,surface(x,z,road),z);
    board.rotation.y=-Math.PI/2-heading;
    parent.add(board);
  }
  return spec.piers.map(x=>[x,along(x),heading,spec.width-.12]);
}
