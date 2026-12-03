import type {StationBuilder} from './rail-station-models';

type StationPlan={draw:(builder:StationBuilder)=>void;trackRange:[left:number,right:number,along:number];sign:string};
const steel='#647b82',blue='#7498ad',cream='#d0c6b1',glass='#687b80';

function* alongWall(start:number,end:number,interval:number){
  const n=Math.ceil((end-start)/interval);
  for(let i=0;i<n;i++)yield [start+(end-start)*i/n,start+(end-start)*(i+1)/n];
}

function wall(b:StationBuilder,x:number,start:number,end:number,height:number,paint:string){
  for(const [a,c] of alongWall(start,end,.73)){
    const y=b.ground(x,a),z=b.ground(x,c);
    b.beam([x,y+height*.48,a],[x,z+height*.48,c],height,paint,.11);
    b.beam([x,y+height*.96,a],[x,z+height*.96,c],.035,'#d3caad',.15);
    b.box(x,a,.16,.13,.076,b.ground(x,a)+height,'#bfb59e');
  }
}

function courtLights(b:StationBuilder,x:number,z:number){
  const y=b.ground(x,z);
  b.box(x,z,.035,.036,.58,y,steel);
  b.lamp(x,z,y+.56,.13,.081,'gold');
  b.lightCourt(x,z,y+.57,2.35,3.6);
}

function halt(b:StationBuilder,x:number,z:number,width:number,len:number,h:number,tone:string){
  const y=b.ground(x,z);
  b.box(x,z,width,len,h,y,cream);
  b.box(x,z,width+.095,len+.10,.065,y+h,tone);
  const n=Math.max(3,Math.floor(len/.33));
  for(let i=0;i<n;i++){
    const along=z+len*.80*((i+.5)/n-.5),side=x+width*.5;
    b.glass(side+.013,along,.023,.143,h*.3,y+h*.29,glass);
    b.box(side+.017,along,.053,.164,.026,y+h*.27,'#aa9a82');
    if(i%3===0)b.lamp(side+.036,along,y+h*.61,.07,.079,'gold');
  }
  b.box(x+width*.58,z,.25,.48,.051,y+h*.72,tone);
  b.glass(x+width*.507,z,.027,.30,h*.43,y+.018,'#4f5f61');
  b.lightCourt(x+width*.66,z,y+h*.52,2.4,4.0);
}

function safilguda(b:StationBuilder){
  const main=(z:number)=>z<-6?.047*(z+6):z>3?-.102*(z-3):.015*(z+6);
  const island=(z:number)=>z<0?.037*z:-.051*z;
  b.platform({offset:1.29,length:24,center:-1,width:1.08,roof:7.61,roofCenter:-1.55,tint:'#9dafb1',curve:main,painted:true});
  b.platform({offset:-.17,length:17.9,center:-1.5,width:.61,roof:3.46,roofCenter:-1.73,tint:blue,curve:island,painted:true});
  const y=b.ground(2.65,1.31);
  halt(b,2.65,1.31,1.49,1.97,.51,'#91aeb3');
  b.paving(2.14,-1.3,3.12,4.35,'#b0aa98',.026);
  b.paving(1.83,.28,2.53,2.76,'#bbb5a5',.04);
  for(let i=0;i<5;i++)b.box(2.65+i*.068,2.31,.078,.39,.045,y+.12-i*.020,cream);
  wall(b,1.93,-5.45,-1.48,.24,'#d1cab2');
  wall(b,1.99,2.71,4.62,.25,'#d1cab2');
  b.footbridge(-.49,1.53,6.84,.43,1.01,'#a6b6b6',true);
  b.nameboard(1.39,-7.53,b.ground(1.39,-7.53)+.26,1.45,-Math.PI/2);
  b.nameboard(-.39,6.61,b.ground(-.39,6.61)+.26,1.28,Math.PI/2);
  for(const z of [-5.25,-.91,3.31])courtLights(b,2.14,z);
}

function ramakistapuram(b:StationBuilder){
  const curve=(z:number)=>-.034*z;
  b.platform({offset:-.83,length:19.7,width:1.12,center:2.9,roof:2.35,roofCenter:-2.96,tint:blue,curve,painted:true});
  b.platform({offset:1.00,length:20.1,width:.84,center:2.73,roof:3.84,roofCenter:-2.41,tint:blue,curve,painted:true});
  const y=b.ground(.91,3.65)+.82;
  b.roof(.91,3.65,1.08,3.28,y,.135,'#6e97b4',4);
  for(const z of [2.28,3.84,4.91]){
    const base=b.ground(.91,z)+.26;
    b.box(.91,z,.055,.059,y-base,base,steel);
    b.lamp(.91,z,y-.026);
  }
  b.footbridge(-1.40,1.27,1.12,.45,1.00,'#7b9caf',true);
  wall(b,1.47,-3.51,-.2,.21,'#a79f90');
  wall(b,1.16,3.61,6.36,.23,'#a79f90');
  b.nameboard(1.13,-5.21,b.ground(1.13,-5.21)+.26,1.56,-Math.PI/2);
  b.nameboard(-1.18,8.51,b.ground(-1.18,8.51)+.26,1.56,Math.PI/2);
  courtLights(b,1.15,4.30);
  courtLights(b,-1.58,4.68);
}

function neredmet(b:StationBuilder){
  const curve=(z:number)=>z<-3?.119*(z+3):z>3?-.224*(z-3)-.20:-.095*(z+3)+.30;
  b.platform({offset:-.86,length:20.9,width:1.03,center:-.34,roof:3.82,roofCenter:2.28,tint:'#7d9fae',curve,painted:true});
  b.platform({offset:1.18,length:20.5,width:1.18,center:-.29,roof:3.75,roofCenter:2.81,tint:'#719bb4',curve,painted:true});
  b.footbridge(-.94,1.52,-1.63,.64,1.10,'#799eb2');
  const x=2.67,z=3.63,y=b.ground(x,z),len=2.46,w=1.21;
  b.box(x,z,w,len,1.04,y,'#dfd5bc');
  b.box(x,z,w+.063,len+.065,.095,y+1.035,'#668fbc');
  b.board(x+w*.5+.038,z,y+1.086,2.00,.111,Math.PI/2,false,'Neredmet');
  for(let n=0;n<6;n++){
    const a=z+len*.82*((n+.5)/6-.5);
    b.box(x+w*.5+.032,a,.051,.055,.89,y+.08,'#ded9c4');
    for(const h of [.25,.62])b.glass(x+w*.5+.036,a+.101,.021,.167,.145,y+h,glass);
  }
  b.box(x+w*.65,z-.66,.31,.49,.086,y+.52,'#ddd4bc');
  b.glass(x+w*.505,z-.66,.028,.303,.393,y+.08,'#506263');
  b.lamp(x+w*.63,z-.66,y+.49,.16,.074,'gold');
  b.paving(3.12,2.13,3.46,5.43,'#bcb3a0',.027);
  b.nameboard(1.28,-5.31,b.ground(1.28,-5.31)+.26,1.38,-Math.PI/2);
  b.nameboard(-1.33,5.44,b.ground(-1.33,5.44)+.26,1.43,Math.PI/2);
  for(const [a,c] of [[1.64,-4.72],[1.53,5.31],[3.31,3.44],[-1.23,.31]])courtLights(b,a,c);
}

export const neredmetRailLayouts:Record<string,StationPlan>={
  'rail-safilguda':{draw:safilguda,trackRange:[-2.1,.95,14],sign:'Safilguda'},
  'rail-ramakistapuram-gate':{draw:ramakistapuram,trackRange:[-.65,1.1,14],sign:'Ramakistapuram Gate'},
  'rail-neredmet':{draw:neredmet,trackRange:[-2.6,1.15,12.5],sign:'Neredmet'},
};

