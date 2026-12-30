import { yard } from './heritage-district-kit';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import type { SiteArt } from './site-model-kit';

// Official map pin https://ksjc.in/contact-us.php and the long five-storey
// elevation https://ksjc.in/assets/media/gallery/gallery_697305e8e45b65.65004637.webp
// orient the gate toward the narrower street, past the corner canopy.
const white='#f5f5ee',grey='#c4bdb6',iron='#3e4247',glass='#405866';

function gateBoard(f:Wall,y:number){
  facadeMark(f,'KESHAV SMARAK JUNIOR COLLEGE',.43,y,.956,.088,.014,'#b22533',false,null);
  // The KSJC lockup has two rising strokes underneath its lower-case letters.
  facadeMark(f,'ksjc',.920,y+.012,.121,.057,.015,'#2d3540',false,null);
  for(const n of [0,1]){
    const point=(i:number)=>f.point(.919+(.5-i/7)*.117-.01*n,
      y-.032-n*.016+.025*((i-3.5)/3.5)**2,.018);
    for(let i=0;i<7;i++)f.art.beam(point(i),point(i+1),.009,n?'#097285':'#db712d');
  }
}

export function* smarakCollege(art:SiteArt){
  const q=yard(art,325.81,128.2,2.0364);
  const campus=[q.at(-1.23,-1.043),q.at(3.416,-1.043),q.at(3.416,.93),
    q.at(-1.089,.93),q.at(-1.23,.735)];
  const plan=q.rectangle(1.217,-.231,3.982,1.224);
  const base=q.grade(.395,.381)+.069,top=base+1.721;
  const ground=Math.min(...plan.map(p=>art.floor(...p)))-.085;
  art.grade(campus,.037,'#d2c5b4',[plan]);
  art.path([q.at(.39,.384),q.at(.39,1.027)],.483,.05,'#d3cdc0');
  // Continuous wall with a single main opening. The adjacent blue awning
  // projects over a walk-up counter on the public side of the railings.
  for(const [k,f] of walls(art,campus).entries()){
    const width=k===2?.172:.127;
    const piece=(a:number,b:number)=>{
      const n=Math.ceil((b-a)*f.length/.704);
      for(let i=0;i<n;i++){
        const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n;
        const [x,,z]=f.point(l,0),y=art.floor(x,z);
        f.ledge(l,r,y-.05,y+width,.028,'#aaa195');
        f.ledge(l,r,y+width,y+width+.019,.032,white);
        art.box(x,z,.055,.055,width+.066,y-.038,grey,q.angle);
        if(k===2){
          f.ledge(l,r,y+width+.056,y+width+.065,.019,iron);
          for(let j=0;j<8;j++){
            const u=l+(r-l)*j/8;
            f.ledge(u,u+.002,y+width,y+width+.065,.019,iron);
          }
        }
      }
    };
    if(k===2){piece(0,(3.416-.957)/f.length);piece((3.416+.162)/f.length,1);}
    else piece(0,1);
  }
  const gate=q.grade(.395,.93)+.045;
  for(const side of [-1,1]){
    const x=.395+side*.536;
    q.box(x,.93,.069,.096,.353,gate,'#877c70');
    for(let j=0;j<7;j++)q.box(x-side*(.04+j*.03),.925,.012,.017,.29,gate,iron);
    for(const h of [.046,.238])q.box(x-side*.12,.925,.214,.022,.018,gate+h,iron);
  }
  const sign=q.rectangle(.395,.927,1.196,.143);
  art.prism(sign,gate+.338,.147,white,grey);
  gateBoard(walls(art,sign)[2],gate+.415);
  for(const [x,z,h] of [[-.928,.694,1.43],[-.993,-.417,.92],[2.677,.769,1.25],[3.243,.322,.74]]){
    art.tree(...q.at(x,z),h,x<0?'#315c40':'#487453',false,'canopy');
  }
  for(let j=0;j<3;j++)art.parkVehicle('scooter',...q.at(-1.05,-.057+j*.139),q.angle-.72,.18,.05);
  yield;

  art.prism(plan,ground,top-ground,grey,'#d0cbc0');
  const faces=walls(art,plan),front=faces[2];
  roofEdge(art,plan,top+.022,grey,.048);
  for(const [i,f] of faces.entries()){
    if(i===2)continue;
    const count=Math.round(f.length/.407);
    for(let j=0;j<5;j++)for(let k=0;k<count;k++){
      const a=(k+.192)/count,b=(k+.81)/count,sill=base+.105+.336*j;
      f.panel(a,b,sill,sill+.137,glass,'glass');
      f.ledge(a,b,sill-.015,sill,.028,white);
      f.panel((k+.48)/count,(k+.52)/count,sill,sill+.137,white,'solid',.014);
    }
  }
  // Raised white stair cores alternate with recessed classroom windows.
  for(const u of [.986,2.426]){
    q.box(u,.421,.372,.17,1.934,base,white);
    q.box(u,.283,.372,.457,.236,top,white);
    for(let j=0;j<5;j++){
      const low=base+.234+j*.346;
      q.box(u,.511,.128,.019,.121,low,'#334451', 'glass');
      for(let k=1;k<4;k++)q.box(u,.524,.128,.008,.007,low+k*.03,'#978e85');
    }
  }
  for(const [x,w] of [[-.113,.421],[1.984,.479]])q.box(x,.394,w,.044,1.722,base,white);
  for(const [i,x] of [-.55,.426,1.336,1.651,2.031,2.804,3.08].entries()){
    for(let j=0;j<5;j++){
      if(!j&&i<2)continue;
      const low=base+.101+j*.329,depth=i===4?.423:.395;
      const w=i>4?.185:.227;
      q.box(x,depth,w+.024,.026,.171,low-.012,white);
      q.box(x,depth+.017,w,.012,.146,low,glass,'glass');
      if((i*3+j)%6===1)q.box(x,depth+.024,w,.006,.146,low,'#f7ce91','window-light');
      for(const side of [-1,1])q.box(x+w*.171*side,depth+.032,.009,.008,.146,low,white);
      for(const h of [.043,.096])q.box(x,depth+.036,w,.006,.005,low+h,'#a2a7a4');
    }
  }
  front.panel(.619,.959,base+.012,base+.264,glass,'glass',.056);
  for(const x of [-.563,.036,.722])q.box(x,.466,.058,.108,.301,base,white);
  q.box(.119,.464,1.373,.234,.061,base+.285,'#707781');
  yield;
  // Corrugated sheet over the counter to the right of the gate.
  q.box(1.668,.593,1.247,.344,.299,base,'#eaddc9');
  q.box(1.668,.777,.923,.039,.184,base+.054,glass,'glass');
  q.box(1.668,.813,1.032,.104,.092,base,'#cec6b2');
  for(const x of [1.075,2.253])q.box(x,.869,.04,.04,.285,base,iron);
  const rear=(u:number)=>q.point(u,.404,base+.381);
  const edge=(u:number)=>q.point(u,.96,base+.295);
  art.surface([rear(1.011),edge(1.011),edge(2.337),rear(2.337)],'#5482a5');
  for(let i=0;i<=16;i++)art.beam(rear(1.011+.0828*i),edge(1.011+.0828*i),.012,'#779cba');
  art.beam(edge(1.011),edge(2.337),.037,'#27597c');
  // Rooftop lattice at the corner end, small service head at the far end.
  q.box(2.76,-.291,.328,.37,.181,top,white);
  art.cylinder(...q.at(2.76,-.291),.106,.115,top+.182,'#416478',10);
  for(const u of [-.722,-.14])for(const v of [-.422,.263])q.box(u,v,.019,.019,.194,top,iron);
  for(let j=0;j<9;j++)q.box(-.432,-.422+j*.086,.622,.018,.017,top+.194,iron);
  for(let j=0;j<5;j++)q.box(-.723+j*.145,-.079,.018,.734,.017,top+.194,iron);
}
