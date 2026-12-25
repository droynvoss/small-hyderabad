import { type Ring, type SiteArt } from './site-model-kit';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { yard } from './heritage-district-kit';
import { boundary } from './cantonment-landscape';

// Sanathnagar. The mapped service lanes form the spine between the wards,
// lawns and parking. Leave the paired driveways open through the east gate.
export function* timsCampus(art:SiteArt){
  const {rectangle:rect}=yard(art,0,0);
  const stone='#eee6d9',trim='#fffbf2',glass='#396378',paving='#d2c4af';
  const wards=rect(-297.35,-452.4,8.9,21);
  const courts=[rect(-297.6,-459.42,4.55,2.34),rect(-297.65,-454.13,3.03,3.15),
    rect(-297.65,-449.98,3.03,1.96),rect(-297.55,-445.1,4.37,1.65)];
  const y=art.floor(-297.35,-452.4)+.11,h=4.22,roof=y+h;
  const garden=(x:number,z:number,w:number,d:number)=>art.grade(rect(x,z,w,d),.046,'#8ca86a');
  const windows=(outline:Ring,base:number,levels:number,pitch:number,inward=false)=>{
    for(const face of walls(art,outline,inward)){
      const bays=Math.round(face.length/.42);
      for(let i=0;i<levels;i++){
        const sill=base+pitch*(i+.29);
        for(let j=0;j<bays;j++){
          const lit=(j*13+i*7+bays)%17===0;
          face.panel((j+.2)/bays,(j+.8)/bays,sill,sill+pitch*.54,lit?'#e8c58c':glass,lit?'window-light':'glass');
        }
      }
    }
  };
  art.prism(wards,y-.2,h+.2,stone,'#dcd9cb',courts,'architectural');
  art.prism(wards,roof,.09,trim,trim,courts,'architectural');
  windows(wards,y,10,h/10);
  for(const court of courts){
    windows(court,y,10,h/10,true);
    art.grade(court,.042,'#8b9c70');
    const [x,z]=court[0];
    art.tree(x+.78,z+.86,1.18,'#567e50',true);
    yield;
  }
  // Recessed blue glazing behind the three projecting column screens.
  for(const [z,width] of [[-459.55,5.85],[-452.4,6.44],[-445.25,5.85]]){
    const entrance=rect(-292.35,z,1.1,width);
    art.prism(entrance,y-.12,h+.12,stone,'#dbd6cb',[],'architectural');
    const faces=walls(art,entrance),front=edgeFacing(faces,1,0);
    front.panel(.025,.975,y,roof-.06,'#537a8e','glass');
    for(let i=1;i<10;i++)front.panel(.02,.98,y+i*h/10-.025,y+i*h/10+.025,'#a4b5b6','metal',.022);
    for(let i=0;i<=10;i++){
      const v=z+(i/10-.5)*(width-.26);
      art.cylinder(-291.667,v,.102,h-.16,y+.08,trim,10,.09);
      for(const base of [y,y+h-.19])art.box(-291.667,v,.224,.244,.12,base,stone);
    }
    art.box(-291.68,z,.36,width+.04,.15,roof-.08,trim);
    art.box(-291.56,z,.48,width*.47,.08,y+.59,trim);
    for(let i=0;i<3;i++)art.box(-291.56+i*.085,z,.5-i*.166,width*.5,.046,y-.035-i*.046,'#c5beb1');
    art.path([[-291.36,z],[-291.08,z]],.92,.049,paving);
    for(const side of [-1,1])art.uplight(-291.43,z+side*width*.38,2.72,5);
    if(z===-452.4){
      const sign=rect(-291.66,z,.28,2.46);
      art.prism(sign,roof+.06,.62,trim);
      word(edgeFacing(walls(art,sign),1,0),'TIMS',.5,roof+.37,.108,'#124e86');
    }
    yield;
  }
  // Dark photovoltaic banks follow the strips of roof between light wells.
  const solar=(x:number,z:number,w:number,count:number,base:number)=>{
    for(let row=0;row<count;row++){
      const v=z+(row-(count-1)/2)*.54;
      art.box(x,v,w,.42,.054,base,'#405464',0,'metal');
      for(let i=1;i<w/.39;i++)art.box(x-w/2+i*.39,v,.012,.42,.008,base+.054,'#adb9b6');
    }
  };
  for(const z of [-459.42,-445.1]){
    for(const x of [-300.94,-294.15])solar(x,z,1.34,4,roof+.09);
    solar(-297.65,z-1.78,3.97,1,roof+.09);
    solar(-297.65,z+1.8,3.97,1,roof+.09);
  }
  for(const x of [-300.51,-294.62]){
    solar(x,-453.7,1.73,6,roof+.09);
    solar(x,-449.67,1.73,3,roof+.09);
    for(const z of [-462.36,-442.52])art.box(x,z,1.06,.82,.33,roof+.09,trim);
  }
  yield;
  // Western accommodation and service wings, south plant rooms and gatehouses.
  for(const [x,z,w,d,n] of [[-304.76,-445.63,2.73,7.34,6],[-304.58,-453.36,2.28,4,3],
    [-304.3,-461.95,2.82,.99,1],[-305.09,-458.65,1.44,3.4,2],[-288.08,-439.14,3.42,2.67,2],[-284.05,-439.46,3.8,2.06,2],
    [-280.86,-459.16,1.7,1.28,1],[-280.58,-450.82,1.05,1.16,1]]){
    const outline=rect(x,z,w,d),base=art.floor(x,z),top=base+n*.398;
    art.prism(outline,base-.14,n*.398+.14,'#e4dcd0',stone,[],'architectural');
    windows(outline,base,n,.398);
    art.box(x,z,w+.046,d+.046,.066,top,trim);
    if(n>1){
      solar(x,z,w*.52,n===6?5:2,top+.066);
      art.box(x-w*.38,z+d*.29,w*.15,d*.22,.19,top+.066,'#b1b8b5');
    }
    if(n>2)art.box(n===6?-302.6:-302.62,z,n===6?1.61:1.65,.73,.27,base+.86,'#d9d7c7');
  }
  yield;
  // Low buildings immediately south of the service lane. Follow the old
  // angled footprints and leave the two access lanes clear.
  const neighbours:Ring[]=[
    [[-296.6,-439.29],[-295.6,-438.96],[-296.08,-437.52],[-290.92,-435.81],[-290.44,-437.25],
      [-289.21,-436.84],[-289.77,-435.43],[-290.16,-435.01],[-291.01,-434.75],[-296.11,-436.18],[-297.02,-437.3],[-297.03,-437.93]],
    [[-297.06,-435.02],[-291.01,-433.15],[-291.38,-431.97],[-297.43,-433.84]],
    [[-300.71,-436.63],[-298.12,-435.81],[-298.34,-434.9],[-300.92,-435.78]],
  ];
  for(const [i,outline] of neighbours.entries()){
    const base=art.floor(...outline[0]),levels=2-i%2,top=base+.36*levels;
    art.prism(outline,base-.12,.36*levels+.12,'#d9c9b3',i===1?'#a8aa99':stone,[],'architectural');
    windows(outline,base,levels,.36);
    const street=edgeFacing(walls(art,outline),0,1);
    street.panel(.39,.51,base,base+.26,'#6e5e53','solid',.026);
    street.ledge(.33,.57,base+.26,base+.3,.17,trim);
    for(const f of walls(art,outline))f.ledge(0,1,top-.027,top+.043,.035,trim);
    const [x,,z]=street.point(.72,top,-.48);
    art.cylinder(x,z,.15,.24,top,'#646968',10);
  }
  for(let i=0;i<5;i++){
    art.tree(-300.87+i*.73,-438.57+.16*(i%2),1.47,'#53724d',false,'canopy');
    art.tree(-295.1+i*.82,-438.95,1.26,'#618753',false,'canopy');
  }
  yield;
  // The three landscape courts share a shaded walk, with gaps for crossings.
  for(const [z,d] of [[-459.7,5.7],[-452.33,6.2],[-445.61,5.44]]){
    art.grade(rect(-287.98,z,4.06,d),.037,paving);
    garden(-287.98,z,3.36,d-.71);
    for(const s of [-1,1]){
      const x=-287.98+s*1.48;
      for(let i=-2;i<=2;i++)art.tree(x,z+i*(d-1.55)/4,1.07+.11*(i&1),i%2?'#507e53':'#628751',i%2===0,'canopy');
      poleLight(art,-287.98+s*1.84,z);
    }
    for(const side of [-1,1])art.path([[-289.45,z+side*(d/2-.45)],[-286.46,z+side*(d/2-.45)]],.14,.054,'#6d934e');
  }
  art.grade(rect(-287.98,-459.7,2.2,3.8),.059,'#e1d5bd');
  art.cylinder(-287.98,-459.7,.55,.18,art.floor(-287.98,-459.7)+.06,'#a49483',8);
  art.path([[-290.37,-456.15],[-285.61,-456.15]],.45,.047,paving);
  art.path([[-290.3,-448.68],[-285.58,-448.68]],.36,.047,paving);
  yield;
  for(const z of [-453.43,-443.34]){
    art.path([[-284.02,z],[-283.45,z]],.49,.051,'#95948b');
  }
  art.grade(rect(-282.9,-448.31,1.66,10.86),.037,'#95948b');
  for(let i=0;i<30;i++){
    const z=-453.52+i*.36;
    art.path([[-283.04,z],[-282.17,z]],.02,.049,'#ece7cd');
    if(i%4&&i<29)art.parkVehicle(i%5?'car':'cab',-282.57,z+.18,0,.5);
  }
  for(let i=0;i<10;i++)art.tree(-281.67,-453.63+i*1.13,1.29,'#497954',false,'canopy');
  for(let i=0;i<12;i++)art.tree(-306.46,-462.8+i*.94,1.05+(i%3)*.11,'#476d4d',false,'canopy');
  boundary(art,[[-279.08,-457.18],[-283.09,-464.55],[-307.18,-464.55],[-307.18,-455.1],[-306.61,-451.12]]);
  boundary(art,[[-306.25,-450.04],[-306.25,-441.57]]);
  // The service road continues south through the west gate.
  boundary(art,[[-306.25,-441.57],[-303.19,-441.57]]);
  boundary(art,[[-301.8,-440.47],[-301.8,-439.92],[-290.24,-439.92],[-290.24,-437.55],[-281.71,-437.55],[-280.29,-441.52],[-279,-454.93]]);
  for(const [x,z] of [[-283.1,-461.4],[-282.87,-460.14],[-283.03,-458.46],[-281.96,-457.68],
    [-280.68,-453.26],[-280.71,-448.73],[-280.82,-446.61],[-280.88,-444.42]]){
    art.tree(x,z,1.39,'#477853',false,'canopy');
  }
  for(const z of [-457.18,-454.93]){
    art.box(-279.06,z,.31,.35,.83,art.floor(-279.06,z),stone);
    poleLight(art,-279.58,z,.96);
  }
}
