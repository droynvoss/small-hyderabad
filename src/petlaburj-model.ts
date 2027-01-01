import { edgeFacing, poleLight, roofEdge, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import type { SiteArt } from './site-model-kit';

// Petlaburj. The rear range follows the river. The two narrow light wells
// separate it from the wards on the road side, with a shared arrival court.
export function* maternityHospital(art:SiteArt){
  const q=yard(art,25.30,407.25,-.09);
  const plaster='#ece7d9',stone='#d6c8ac',blue='#286484',trim='#b8c5c8';
  const plot=[[-8.72,-3.05],[11.79,-3.05],[11.79,2.25],[9.65,4.40],[-8.72,4.40]];
  art.grade(plot.map(([u,v])=>q.at(u,v)),.021,'#aab785');
  art.grade(q.rectangle(.30,1.42,17.0,3.86),.03,'#c4b398');
  art.grade(q.rectangle(2.58,3.87,1.22,1.32),.033,'#b6a791');
  const shell=[
    [-7.79,-2.61],[7.99,-2.61],[7.99,-.42],[5.88,-.42],[5.88,.05],[7.79,.05],
    [7.79,2.24],[3.19,2.24],[3.19,.67],[-3.58,.67],[-3.58,2.25],[-7.82,2.25],
    [-7.82,.06],[-5.27,.06],[-5.27,-.42],[-7.79,-.42],
  ];
  const holes=[[ -4.80,-1.09 ],[1.07,5.41]].map(([a,b])=>q.rectangle((a+b)/2,-.18,b-a,.46));
  const base=q.grade(0,0)+.06;
  function block(coords:number[][],floors:number,entry=false){
    const ring=coords.map(([u,v])=>q.at(u,v)),h=.39*floors,top=base+h;
    art.prism(ring,base-.21,h+.21,plaster,'#c8c2b3',entry?holes:[]);
    roofEdge(art,ring,top,plaster,.042);
    for(const face of walls(art,ring)){
      if(face.length<.79)continue;
      const n=Math.max(1,Math.floor(face.length/.41));
      const front=entry&&face.nz>.96&&face.length>6;
      const glazed=entry&&face.nz>.96&&face.length>4;
      face.ledge(0,1,base-.02,base+.081,.035,stone);
      for(let i=0;i<n;i++){
        const glass=glazed&&(front?Math.abs((i+.5)/n-.5)<.15:i<2||i>=n-2);
        if(glass)face.panel(i/n,(i+1)/n,base+.03,top-.07,blue,'glass',.022);
        for(let f=0;f<floors;f++){
          const y=base+f*.39;
          if(front&&f===0)continue;
          const lit=(i*7+f*5)%11<3;
          face.panel((i+.14)/n,(i+.86)/n,y+.105,y+.32,lit?'#51788b':'#365667',lit?'window-light':'glass',.037);
        }
        if(i%2===0&&!glass)face.ledge((i+.94)/n,Math.min(1,(i+1.06)/n),base+.083,top-.053,.068,plaster);
      }
      for(let i=1;i<=floors;i++)face.ledge(0,1,base+.39*i-.052,base+.39*i,.059,trim);
      if(front){
        face.panel(.15,.85,base,base+.38,'#254156','glass',.03);
      }
    }
  }
  block(shell,5,true);
  for(const u of [-5.76,5.52,0]){
    q.box(u,-1.56,1.23,.86,.22,base+1.95,stone);
    q.box(u,-1.56,1.31,.91,.04,base+2.17,plaster);
    for(const d of [-.27,.27])art.cylinder(...q.at(u+d,-1.56),.16,.18,base+2.21,'#475968',10);
  }
  yield;
  block([[9.62,-2.54],[11.57,-2.54],[11.57,1.14],[10.95,1.14],[10.95,2.35],[9.34,2.35],[9.34,-.46],[9.62,-.46]],4);
  // Keep the internal ambulance lane and its two spurs open beneath the canopy.
  q.box(-.19,1.09,3.97,.86,.064,base+.346,plaster);
  q.box(-.19,1.51,3.96,.055,.16,base+.376,'#195678');
  word(edgeFacing(walls(art,q.rectangle(-.19,1.51,3.96,.055)),.09,.99),
    'GOVT MATERNITY HOSPITAL',.5,base+.46,.026,'#fff6dd',false,.016,'lamp');
  for(const u of [-2.04,.28,1.67])q.box(u,1.44,.064,.064,.354,base-.008,trim);
  for(const u of [-2.74,2.28]){
    q.box(u,.74,.28,.051,.28,base+.036,blue);
    q.box(u,.78,.18,.03,.054,base+.15,plaster);
    q.box(u,.78,.054,.03,.18,base+.086,plaster);
  }
  art.glow(...q.at(0,1.19),base+.28,3.2,5);
  for(const u of [-1.16,2.58])art.path([q.at(u,2.53),q.at(u,.69)],.29,.036,'#a3998c');
  art.grade(q.rectangle(-2.18,3.78,8.43,.91),.041,'#a59d8f');
  art.grade(q.rectangle(9.37,3.78,.63,.91),.041,'#a59d8f');
  for(const u of [-5.82,-5.02,-4.22,-3.42,1.01,1.78])
    q.box(u,3.82,.018,.63,.007,q.grade(u,3.82)+.047,plaster);
  // Low covered waiting range on the street side.
  q.box(6.35,3.79,5.49,.67,.32,q.grade(6.35,3.79),stone);
  q.box(6.35,3.79,5.68,.79,.048,q.grade(6.35,3.79)+.32,'#84989c');
  for(let i=0;i<8;i++)art.parkVehicle('scooter',...q.at(-2.63+i*.27,3.68),.38,.18,.046);
  for(const u of [-5.43,-4.62,-3.81,1.39,9.34])art.parkVehicle('car',...q.at(u,3.82),.09,.405,.048,u>0?'#f1eadd':'#94a7ab');
  const fence=(a:number,b:number,v:number,side=false)=>{
    const count=Math.ceil((b-a)/.58);
    for(let i=0;i<count;i++){
      const l=a+(b-a)*i/count,r=a+(b-a)*(i+1)/count;
      const u=side?v:(l+r)/2,w=side?(l+r)/2:v,y=q.grade(u,w);
      q.box(u,w,side?.055:r-l,side?r-l:.055,.24,y-.024,stone);
      q.box(u,w,side?.075:r-l,side?r-l:.075,.026,y+.216,plaster);
    }
  };
  fence(-8.72,11.79,-3.05);
  fence(-3.05,2.29,11.79,true);
  fence(-3.05,4.40,-8.72,true);
  fence(-8.72,1.91,4.4);
  fence(3.28,9.65,4.4);
  for(const h of [.10,.222])art.beam(q.point(9.65,4.4,q.grade(9.65,4.4)+h),q.point(11.79,2.25,q.grade(11.79,2.25)+h),h>.2?.036:.22,h>.2?plaster:stone);
  for(const u of [1.91,3.28]){
    const y=q.grade(u,4.4);
    q.box(u,4.4,.115,.127,.44,y,plaster);
    q.box(u,4.4,.146,.156,.044,y+.44,blue);
    q.box(u,4.15,.047,.49,.28,y+.015,blue);
  }
  const sign=q.rectangle(2.595,4.4,1.49,.11);
  q.box(2.595,4.4,1.49,.11,.15,q.grade(2.595,4.4)+.48,blue);
  word(edgeFacing(walls(art,sign),.09,.99),'PETLABURJ',.5,q.grade(2.595,4.4)+.555,.022,plaster,false,.017,'lamp');
  for(const u of [-7.9,-6.85,-6.28,.51,4.04,5.72,7.43,8.69,9.97])
    art.tree(...q.at(u,u>9?3.11:u>3?4.27:4.12),u<0?1.03:.79,u>1?'#41774b':'#628542');
  for(const u of [-7.38,.91,3.47,9.02])poleLight(art,...q.at(u,3.29),.79);
}
