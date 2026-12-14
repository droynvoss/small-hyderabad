import type { StationBuilder } from './rail-station-models';

const white='#dfded3', steel='#a4aca9', frame='#4a575d', concrete='#b7b7aa';
const glassTones=['#607d87','#48626d','#536b76','#597b89','#425865','#728a90'];

function glazedFront(b:StationBuilder,face:number,start:number,end:number,y:number,rowCount:number,doors=false) {
  const bays=Math.ceil((end-start)/.36),width=(end-start)/bays;
  const top=y+.14+rowCount*.298;
  b.box(face+.049,(start+end)/2,.095,end-start,top-y,y,'#35494f');
  for(let i=0;i<bays;i++){
    const z=start+(i+.5)*width;
    for(let row=0;row<rowCount;row++){
      const low=y+.145+row*.298;
      const entry=doors&&row<2&&i>=Math.floor(bays*.24)&&i<Math.ceil(bays*.76);
      const color=entry?'#344c55':glassTones[(Math.floor(i/3)*2+i%3+row*3)%glassTones.length];
      b.glass(face-.017,z,.028,width-.019,.282,low,color);
      if(entry&&row===0)b.box(face-.035,z,.018,.05,.019,low+.153,'#bdbbb0');
    }
    b.box(face-.043,z-width/2,.048,.020,top-y,y,frame);
  }
  for(let row=0;row<=rowCount;row++)b.box(face-.044,(start+end)/2,.050,end-start,.020,y+.132+row*.298,frame);
  b.box(face-.005,(start+end)/2,.111,end-start,.105,y+.005,white);
  b.box(face-.025,(start+end)/2,.116,end-start,.085,top-.015,steel);
}

function southTerminal(b:StationBuilder) {
  const x=-17.66,z=-2.0,y=b.ground(x,z),front=-19.23,outer=-21.19;
  const west=-11.45,east=7.45,roof=y+2.79;
  const canopyCenter=(front+outer)/2,canopyDepth=front-outer;
  b.paving(-24.0,-12.35,-16.2,8.04,'#afb2ad',.13);
  for(let a=west+.22;a<east;a+=.45){
    b.paving(outer+.09,a,-19.18,a+.012,'#9f9f91',.137);
  }
  b.box(x+.18,z,2.65,18.83,2.62,y,'#bbbcaf');
  b.box(x,z,2.93,18.9,.088,y+.07,concrete);
  b.box(x,z,2.94,18.91,.115,y+2.61,white);
  glazedFront(b,front,west,-6.30,y,8);
  glazedFront(b,front+.235,-6.30,-1.21,y,8,true);
  glazedFront(b,front+.19,-1.21,3.20,y,8,true);
  glazedFront(b,front,3.20,east,y,8);
  for(const end of [west,east]){
    b.box(x-.11,end,2.98,.095,2.66,y,'#c2c4bd');
    for(const u of [-18.8,-17.92,-17.04]){
      b.box(u,end,.026,.113,2.49,y+.075,'#aaaea7');
    }
    b.box(-18.65,end,.6,.111,.55,y+.14,'#737f7f');
  }
  for(const at of [-8.87,4.70]){
    b.box(front-.034,at,.050,1.38,.32,y+1.51,'#6c7777');
    for(let k=0;k<9;k++)b.box(front-.064,at,.032,1.34,.012,y+1.53+k*.033,'#9c9f96');
  }

  for(const end of [-5.24,-.68,3.90,7.25]){
    const ground=b.ground(outer+.18,end)+.12;
    b.box(outer+.18,end,.176,.184,roof-ground,ground,'#d4d4c9');
    b.box(outer+.18,end,.31,.30,.072,ground,'#a6a89c');
    b.lamp(outer+.18,end,roof-.19,.10,.17,'gold');
  }
  for(const end of [west,-7.08,-3.62,.18,3.87,east]){
    b.box(canopyCenter,end,canopyDepth+.13,.115,.175,roof-.13,white);
    b.beam([outer,roof-.13,end],[front,roof+.063,end],.046,steel);
  }
  b.box(canopyCenter,-.29,canopyDepth+.12,15.42,.084,roof+.055,'#d4d6ce');
  b.box(outer,-.29,.147,15.55,.215,roof-.084,'#cabb9f');
  b.box(canopyCenter,7.44,canopyDepth+.12,.135,.199,roof-.082,'#c6b493');
  b.box(canopyCenter,-9.55,canopyDepth+.12,.082,.147,roof-.047,white);
  for(const edge of [outer,front-.065]){
    b.box(edge,-9.29,.070,4.34,.059,roof+.079,steel);
    for(let i=0;i<11;i++){
      const a=-11.43+i*.379;
      b.beam([edge,roof-.045,a],[edge,roof+.105,a+.379],.026,white);
      b.box(edge,a,.064,.028,.157,roof-.048,white);
    }
  }
  for(let a=west;a<east;a+=.405)b.box(canopyCenter,a,canopyDepth+.12,.037,.050,roof+.019,white);
  // The canopy has finished sheets at the entrance and exposed steel toward its west end.
  for(const at of [-18.98,-18.47,-17.76,-16.69])b.box(at,-9.02,.078,4.62,.061,y+2.746,white);
  for(let i=0;i<12;i++)b.box(-17.76,-11.29+i*.40,2.94,.041,.072,y+2.728,steel);
  b.box(-17.68,.28,2.83,13.98,.067,y+2.76,'#c7c9c2');
  for(const at of [-5.35,-3.79,1.27,4.23]){
    b.box(-17.32,at,1.36,.89,.29,y+2.828,'#a7aca6');
    for(const u of [-17.73,-16.9])b.box(u,at,.26,.65,.058,y+3.109,'#697675');
  }
  for(let i=0;i<12;i++){
    const a=-7.45+i*1.29;
    b.lamp(outer+.095,a,roof-.075,.086,1.12,i%4===0?'green':'gold');
    b.lamp(canopyCenter,a+.14,roof-.135,.64,.07,'gold');
  }
  b.board(front+.123,-4.01,y+.79,3.92,.213,-Math.PI/2);
  b.lamp(front+.108,-3.91,y+.91,.23,3.73);
  const arrivals=[-5.23,-2.79],departures=[.29,2.74];
  for(const [side,entrances] of [['Arrivals',arrivals],['Departures',departures]] as const){
    for(const entry of entrances){
      b.board(outer-.081,entry,roof-.279,1.13,.158,-Math.PI/2,false,side);
      b.paving(outer+.15,entry-.33,front-.15,entry+.33,'#bfc4bb',.143);
      b.paving(outer+.24,entry-.034,front-.15,entry+.034,'#c0a86c',.150);
      for(const z of [entry-.42,entry+.42]){
        const y=b.ground(outer-.26,z)+.13;
        b.box(outer-.26,z,.055,.055,.216,y,'#7d888b');
        b.box(outer-.26,z,.06,.06,.031,y+.154,'#c7a86d');
      }
    }
  }
  for(const [a,bay] of [[-8.1,-7.25],[4.5,5.34]]){
    const at=(a+bay)/2,x=outer+.28,base=b.ground(x,at)+.136;
    b.box(x,at,.178,bay-a,.068,base+.124,'#838672');
    for(const z of [a+.090,bay-.090])b.box(x,z,.073,.067,.122,base,'#8d9999');
    b.box(x+.074,at,.055,bay-a,.139,base+.164,'#97846a');
  }
  for(const at of [-6.1,-1.74,3.46,6.91]){
    b.lightCourt(canopyCenter,at,y+2.33,6.5,16.3);
    b.lamp(-19.40,at,y+.41,.098,.34);
  }
  for(let i=0;i<13;i++){
    const at=-11.44+i*1.42;
    const high=b.ground(-22.49,at);
    b.box(-22.49,at,.42,.71,.16,high+.13,i%3===1?'#d6d0ba':'#b3b3a7');
    if(i%3===0)b.box(-22.49,at,.40,.69,.056,high+.286,'#8b948b');
  }
  for(const at of [-9.30,-8.4,5.13,5.85]){
    const base=b.ground(-23.44,at)+.14;
    b.box(-23.44,at,.18,.40,.195,base,'#bd9b4f');
    b.box(-23.44,at,.158,.33,.091,base+.141,'#505e60');
    b.box(-23.44,at+.155,.145,.024,.058,base+.096,'#c2b691');
  }
  const corridor=7.9;
  b.box(-19.66,corridor,3.78,1.35,.097,y+.84,'#678291');
  for(const q of [-21.21,-19.30,-18.00])b.box(q,corridor,.07,.079,.828,y+.07,steel);
  b.lamp(-20.4,corridor,y+.82,.89,.08);
  b.lightCourt(-20.4,corridor,y+.74,4.8,10);
}

function northTerminal(b:StationBuilder) {
  const x=11.88,z=-10.38,y=b.ground(x,z),front=x+1.23,span=17.80;
  b.box(x,z,2.42,span,.83,y,'#b4b7ad');
  b.glass(front+.012,z,.055,span*.85,.46,y+.169,'#59717b');
  for(let i=0;i<23;i++)b.box(front+.043,z+(i-11)*.65,.041,.030,.53,y+.121,'#9da6a1');
  b.box(front+.13,z,.74,18.12,.09,y+.73,'#a9b8b9');
  b.board(front+.49,z+2.42,y+.773,4.12,.206,Math.PI/2);
  const cladded=9.1;
  for(let level=0;level<3;level++){
    const slab=y+.83+level*.46;
    b.box(x,z,2.44,span,.102,slab,white);
    b.box(x,z-cladded*.48,2.27,cladded*.93,.31,slab+.105,'#a6aca6');
    for(const wall of [x-1.20,x+1.21]){
      for(let i=0;i<14;i++){
        const bay=z-span*.47+(i+.5)*span*.94/14;
        b.box(wall,bay,.125,.132,.404,slab+.075,'#b4b7ad');
        if(bay<z+.18){
          b.glass(wall+(wall>x?.048:-.048),bay+.185,.022,.82,.228,slab+.137,'#4b626b');
          b.box(wall,bay+.26,.108,.85,.079,slab+.358,white);
        }
      }
    }
  }
  b.box(x,z-4.1,2.47,9.7,.14,y+2.21,'#ced0c6');
  for(const bay of [z+1.11,z+3.28,z+5.63,z+7.64]){
    for(const u of [x-1.17,x+1.19])b.box(u,bay,.183,.171,.32,y+2.20,concrete);
  }
  for(const at of [z-6,z-2.9,z+.2,z+3.2,z+6.7]){
    b.lamp(front+.32,at,y+.71,.14,.43);
    b.lightCourt(front+.43,at,y+.67,4.3,8.2);
  }
}

function airConcourse(b:StationBuilder) {
  const west=-21.05,east=-11.65,z=(west+east)/2;
  const posts=[-14.1,-9.35,-4.32,1.19,6.96,10.45];
  const deck=Math.max(...posts.map(x=>b.ground(x,z)))+1.72;
  for(const x of posts){
    for(const at of [west+.36,east-.38]){
      const y=b.ground(x,at);
      b.box(x,at,.181,.195,deck-y,y,concrete);
      b.box(x,at,.41,.343,.15,deck-.126,'#bfc1b5');
    }
  }
  for(const at of [west,east]){
    b.box(-1.85,at,24.77,.083,.089,deck+.21,white);
    b.box(-1.85,at,24.77,.086,.063,deck+.035,steel);
    for(let x=-14.01;x<10.46;x+=.56){
      b.beam([x,deck+.066,at],[Math.min(10.52,x+.56),deck+.25,at],.036,white);
      b.box(x,at,.033,.065,.172,deck+.062,white);
    }
  }
  b.box(2.60,z,15.88,9.34,.13,deck+.163,'#c8c6b8');
  b.box(-7.42,z-2.02,4.35,5.27,.089,deck+.173,'#c5c4b8');
  for(let x=-13.92;x< -5.17;x+=.50)b.box(x,z,.061,9.43,.091,deck+.168,white);
  for(let at=west+.41;at<east;at+=.557)b.box(-10.05,at,8.94,.042,.050,deck+.214,steel);
  for(let x=-3.1;x<10.1;x+=1.71){
    for(const at of [west+.64,east-.64]){
      b.box(x,at,.095,.115,.39,deck+.293,'#9ca7a5');
      b.box(x+.088,at,.028,.028,.12,deck+.63,'#817d6a');
    }
    b.box(x,z,.029,8.70,.013,deck+.299,'#b6b5a7');
  }
  for(const [x,at] of [[-3.3,-15.0],[2.52,-17.2],[6.1,-13.9],[7.80,-19.76]]){
    for(let i=0;i<4;i++)b.box(x,at+i*.064,.64,.112,.029,deck+.32+i*.027,'#92988c');
  }
  for(const x of [-5.1,-.7,4.2,8.68]){
    b.lamp(x,east-.145,deck-.065,.41,.113);
    b.lightCourt(x,east-.4,deck+.25,5.7,6.8);
  }
}

export function buildSecunderabadRedevelopment(b:StationBuilder) {
  southTerminal(b);
  northTerminal(b);
  airConcourse(b);
}
