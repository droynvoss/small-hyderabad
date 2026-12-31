import { onRoof } from './roof-clearance';
import { buildFrontage } from './landmark-boundaries';
import { facadeMark, walls, roofEdge } from './hitec-facade';
import { frame, rectangularPad, type Ring, type SiteArt } from './site-model-kit';
import type { BeltPlot, ShamshabadBeltKey } from './shamshabad-belt-places';
import plans from './shamshabad-belt-plan.json';

type Block=[Ring,number,'shed'|'panel'|'venue'|'clinic'|'utility'];
type Site={lot:Ring;fence:Ring;trees:Ring;parking:Ring;drive:Ring;blocks:Block[];lawn:Ring};

// Survey footprints and Esri World Imagery inform the roof runs, solar arrays,
// open courts and parking strips. Heights and facade subdivisions are estimates.
function block(art:SiteArt,key:BeltPlot,[p,h,kind]:Block,gate:Ring[number],i:number){
  const {low,high}=art.gradeRange(p),base=low-.036;
  const y=high+.049,top=y+h,f=frame(p);
  const venue=kind==='venue',clinic=kind==='clinic',shed=kind==='panel'||kind==='shed';
  const trim=venue?'#9f7443':clinic?'#27666b':['#527285','#396363','#83523e'][i%3];
  const roof=key==='mayfair'?'#ce9b83':key==='mallika'?'#d4daba':venue?'#eadac2':clinic?'#e1dacc':['#d6d7cc','#a4bcca','#a3bfbb'][i%3];
  art.prism(p,base,y-base,'#887e72');
  art.prism(p,y,h,venue?'#efe0c8':clinic?'#f4f0df':'#c8c6ba',roof);
  roofEdge(art,p,top,trim,.034);
  const faces=walls(art,p),[gx,gz]=gate;
  const score=(w:typeof faces[number])=>{
    const [x,,z]=w.point(.5,0),dx=gx-x,dz=gz-z;
    return Math.min(w.length,2.6)*(dx*w.nx+dz*w.nz)/Math.max(.01,dx*dx+dz*dz);
  };
  const front=faces.reduce((a,b)=>score(a)>score(b)?a:b);
  for(const w of faces){
    if(w.length<.38)continue;
    const bays=Math.max(1,Math.min(17,Math.floor(w.length/(clinic?.43:venue?.72:.94))));
    const floors=clinic?Math.max(1,Math.round(h/.38)):1;
    if(venue){
      w.ledge(0,1,top-.105,top-.069,.067,'#fcf0d6');
      for(let j=0;j<=bays;j++){
        const a=Math.max(0,j/bays-.042/w.length),b=Math.min(1,j/bays+.042/w.length);
        w.ledge(a,b,y+.018,top-.103,w===front?.115:.049,'#e5d4b4');
        w.ledge(a,b,y+.018,y+.145,w===front?.126:.058,trim);
      }
    }else if(shed&&w.length>1.8){
      for(let j=1;j<bays;j++)w.ledge(j/bays-.021/w.length,j/bays+.021/w.length,y+.026,top-.068,.031,trim);
    }
    w.panel(0,1,y,y+.057,trim);
    w.panel(0,1,top-.071,top,trim,'metal');
    for(let j=0;j<bays;j++){
      const t=(j+.5)/bays,l=t-.39/bays,r=t+.39/bays;
      if(j)w.panel(j/bays-.014/w.length,j/bays+.014/w.length,y+.057,top-.071,venue?'#fff2dc':'#aaa89c');
      for(let floor=0;floor<floors;floor++){
        const bottom=y+h*floor/floors,height=h/floors;
        const loading=shed&&bays>=4&&j%3===1;
        const door=!floor&&((w===front&&j===Math.floor(bays/2))||loading);
        const low=bottom+(door?.016:height*(shed?.66:venue?.16:.26));
        const high=bottom+height*(door&&shed?.56:.78);
        if(door&&shed){
          w.panel(l,r,low,high,'#384953');
          w.panel(l+.05/bays,r-.05/bays,low+.014,high-.019,'#7f9699','metal',.016);
          for(let stripe=1;stripe<6;stripe++){
            const sill=low+stripe*(high-low)/6;
            w.panel(l,r,sill,sill+.009,'#526e75','metal',.019);
          }
        }else{
          w.panel(l,r,low,high,venue?'#355660':'#4c727b','glass');
          w.panel(t-.012/w.length,t+.012/w.length,low,high,'#efe9d7','metal',.018);
          if(venue)w.panel(l,r,high-.19,high-.166,'#c59357','metal',.019);
        }
        if(door){
          const projection=venue?.277:clinic?.165:.093;
          w.ledge(l,r,high,high+.037,projection,trim);
          if(venue||clinic){
            w.ledge(l,r,high+.037,high+.064,projection,'#fff2d8');
            for(const t of [l,r])w.ledge(t-.017/w.length,t+.017/w.length,y+.015,high,.068,trim);
            w.panel(l,r,low+.015,low+.28,'#253d48','glass',.026);
            w.panel(t-.01/w.length,t+.01/w.length,low+.015,low+.28,'#e2c582','metal',.029);
          }
          w.panel(t-.16/bays,t+.16/bays,high+.005,high+.024,'#ffe7be','lamp',projection+.005);
        }
      }
    }
  }
  if(shed&&f.d>1.2&&(p.length===4||kind==='panel'||key==='chali'||key==='west')){
    // Keep skylights inset from the loading bays and tapered end walls.
    const rows=Math.floor(f.w/.75);
    for(let j=1;j<rows-1;j++){
      const u=(j+.5-rows/2)*f.w/rows;
      for(const side of [-1,1]){
        const solar=kind==='panel'&&(key==='solar'?u>0:u<0)&&side===1;
        const at=f.at(u,side*f.d*.146),width=solar?.67:.18,depth=solar?f.d*.23:.23;
        if(onRoof(p,...at,width+.05,depth+.05,f.angle))
          art.box(...at,width,depth,.024,top,solar?'#294c64':'#e7ebdf',f.angle);
      }
    }
  }
  if(venue){
    // Mayfair has alternating light roof strips. Mallika has two long
    // pale green halls with a higher perimeter cap on the service side.
    const pitch=key==='mayfair'?.55:.38;
    for(let u=-f.w/2+pitch;u<f.w/2;u+=pitch){
      for(let v=-f.d/2+.27;v<f.d/2;v+=.49){
        const at=f.at(u,v);
        if(onRoof(p,...at,pitch*.55,.51,f.angle))
          art.box(...at,key==='mayfair'?.235:.028,.486,.016,top,key==='mayfair'?'#f6dfc9':'#c7caba',f.angle);
      }
    }
  }
  if(venue||key==='indira'){
    const tank:Ring[number]=key==='mallika'&&i===0?[-727.38,1455.42]:f.at(0,0);
    if(!onRoof(p,...tank,.27,.27,0))return;
    art.cylinder(...tank,.124,.14,top,'#515958',10);
    art.cylinder(...tank,.111,.018,top+.14,'#7b8281',10);
  }
}

function fuel(art:SiteArt){
  const x=-605.48,z=1408.99,a=.43;
  const p=rectangularPad(x,z,1.84,1.08,a),f=frame(p),top=Math.max(...p.map(q=>art.floor(...q)))+.61;
  art.grade(p,.034,'#c5bfb0');
  art.prism(p,top,.13,'#23396c','#e2e2dc');
  for(const w of walls(art,p)){
    w.panel(0,1,top+.093,top+.13,'#f5812b');
    facadeMark(w,'IndianOil',.5,top+.047,.46,.075,.015,'#fffaf0',true,null);
    for(const t of [.11,.89])facadeMark(w,'IndianOil',t,top+.057,.102,.102,.013,'#fffaf0',true,'INDIAN OIL');
  }
  for(const u of [-.5,.5]){
    const q=f.at(u,0),y=art.floor(...q);
    art.box(...q,.23,.79,.046,y+.04,'#e4dbcc',a);
    art.box(...q,.083,.083,top-y-.08,y+.08,'#d7d9d2',a);
    for(const v of [-.25,.25]){
      const r=f.at(u,v);
      art.box(...r,.12,.12,.21,y+.086,'#f5812b',a);
      art.box(...r,.13,.13,.09,y+.19,'#23396c',a);
      art.box(...r,.14,.14,.026,y+.29,'#ffe9b9',a,'lamp');
    }
  }
  art.glow(x,z,top,1.6,.84);
}

function* build(art:SiteArt,key:BeltPlot){
  const g=plans[key] as unknown as Site;
  const [gateX,gateZ]=g.drive[1];
  art.grade(g.lot,.032,'#cebfab');
  if(key==='padmalaya')fuel(art);
  else{
    if(g.lawn.length)art.grade(g.lawn,.043,'#74944f');
    art.path(g.drive,.49,.047,'#aead9e');
    yield* buildFrontage(art,[g.fence],{masonry:'#b7a98f',cap:'#e7dbc6',iron:'#476465',
      base:.123,rail:.084,pitch:1.4,picketSpacing:.145});
    for(const [x,z] of [g.fence[0],g.fence[g.fence.length-1]]){
      const y=art.floor(x,z);
      art.box(x,z,.133,.133,.314,y,'#9e8e76');
      art.box(x,z,.112,.112,.06,y+.314,'#ffe8ba',0,'lamp');
      art.box(x,z,.147,.147,.014,y+.374,'#566463');
      art.glow(x,z,y+.34,.98,.64);
    }
  }
  for(const [i,b] of g.blocks.entries()){
    block(art,key,b,[gateX,gateZ],i);
    yield;
  }
  for(const [i,[x,z]] of g.trees.entries())
    art.tree(x,z,.44+(i*7%17)*.017,['#55763f','#70934a','#3f7043'][i%3],key==='mallika'&&i%7===4);
  const [x0,z0]=g.drive[0],yaw=Math.atan2(x0-gateX,z0-gateZ);
  for(const [i,[x,z]] of g.parking.entries()){
    const freight=g.blocks[0][2]==='shed'||g.blocks[0][2]==='panel';
    const truck=freight&&i%3===0;
    art.parkVehicle(truck?'truck':'car',x,z,yaw,truck?.61:.391,.062,['#eae4ce','#526e81','#ac6450','#d7dddf'][i%4]);
  }
}

export const shamshabadBeltBuilders=Object.fromEntries((Object.keys(plans) as BeltPlot[])
  .map(key=>[`shamshabad-belt:${key}`,(art:SiteArt)=>build(art,key)])) as Record<ShamshabadBeltKey,(art:SiteArt)=>Generator<void>>;
