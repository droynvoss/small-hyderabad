import type {SiteArt, Ring} from './site-model-kit';
import {edgeFacing,walls,facadeMark} from './hitec-facade';
import {pathY} from './durgam-promenade';

const cream='#efe6cd',granite='#917f69',lime='#dad7be',jade='#267256';
const southGate:[number,number]=[-812.02,-233.32]; // uphill bend on the mapped footpath

function maisamma(art:SiteArt){
  const x=-810.91,z=-232.17,y=art.floor(x,z)+.152;
  const pad:Ring=[[x-.51,z-.46],[x+.47,z-.46],[x+.47,z+.53],[x+.34,z+.71],[x-.51,z+.71]];
  art.grade(pad,.084,'#bfaa8b');
  art.path([southGate,[-811.67,-232.97],[-811.64,-231.8],[-811.44,-231.61],[x,z+.56]],.27,.108,'#d6bc95');
  art.box(x,z,.85,.88,.158,y-.158,granite);
  art.box(x,z,.87,.91,.041,y-.041,cream);
  for(let i=0;i<3;i++)art.box(x,z+.66-i*.076,.45,.085,.039+i*.022,y-.085,cream);
  art.box(x,z-.095,.63,.51,.43,y,'#91bc9e');
  art.box(x,z+.171,.57,.034,.418,y,jade);
  // Painted doorway, flower ropes, paired mouldings and fluted jambs.
  art.box(x,z+.198,.257,.025,.283,y,'#e4ad36');
  art.box(x,z+.213,.204,.012,.25,y,'#492330');
  art.box(x,z+.225,.112,.029,.012,y+.245,'#ffe7b1',0,'lamp');
  art.glow(x,z+.316,y+.257,.81,.95);
  art.arch(x,z+.216,y+.242,.23,.151,0,'#be4946');
  art.arch(x,z+.219,y+.259,.134,.095,0,'#ec9170');
  for(let i=-5;i<=5;i++){
    art.box(x+.021*i,z+.23,.022,.019,.032,y+.233+i*i*.00077,i%3?'#eca616':'#ac2924');
  }
  for(const side of [-1,1]){
    const a=x+side*.268;
    art.cylinder(a,z+.2,.029,.294,y,'#e9a54d',8);
    art.cylinder(a,z+.2,.032,.14,y+.284,'#405893',8);
    for(const dy of [.018,.25,.283,.405])art.cylinder(a,z+.2,.041,.027,y+dy,'#d37488',8);
    art.cylinder(a,z+.357,.038,.057,y,'#b25e3c',8,.049);
    art.dome(a,z+.357,.044,.067,y+.054,jade);
    art.box(x+side*.321,z-.099,.018,.5,.1,y,'#cb6251');
    for(let i=0;i<5;i++)art.box(x+side*.333,z-.3+.102*i,.009,.05,.099,y,cream);
  }
  art.box(x,z-.069,.709,.681,.041,y+.425,'#bd4836');
  art.box(x,z-.069,.674,.635,.025,y+.466,'#f0b353');
  art.box(x,z-.063,.476,.428,.066,y+.491,'#b84d62');
  for(let i=0;i<5;i++){
    art.box(x,z-.063,.5-.051*i,.45-.055*i,.029,y+.554+.027*i,i%2?'#c65037':'#dc7849');
  }
  art.arch(x,z+.169,y+.49,.122,.177,0,'#52477b');
  for(const u of [-.092,0,.092]){
    art.cylinder(x+u,z-.06,.021,.061,y+.686,'#ebb64d',8,.005,'gold');
  }
}

function oldArcade(art:SiteArt){
  // The open eastern elevation survives beside the later metal-roofed hall.
  const x=-812.57,z=-237.25,y=art.floor(x,z)+.121;
  art.box(x,z,.76,1.29,.279,y-.115,granite);
  art.box(x,z,.79,1.319,.049,y+.164,lime);
  art.box(x-.306,z,.113,1.27,.612,y+.213,lime);
  for(const dz of [-.392,0,.392]){
    art.arch(x-.245,z+dz,y+.213,.36,.505,Math.PI/2,'#aba995');
    art.arch(x-.239,z+dz,y+.213,.324,.475,Math.PI/2,'#cecbb5');
    art.arch(x-.231,z+dz,y+.27,.089,.163,Math.PI/2,'#676d64');
    art.arch(x+.384,z+dz,y-.043,.239,.19,Math.PI/2,'#565952');
  }
  for(const s of [-1,1]){
    const b=z+s*.59;
    art.box(x,b,.693,.083,.546,y+.213,lime);
    art.box(x-.111,b,.58,.143,.056,y+.759,cream);
    art.box(x-.185,b,.402,.116,.097,y+.811,lime);
    art.cylinder(x+.317,b,.061,.766,y+.185,cream,10,.046);
    for(const h of [.243,.694,.856,.94])art.cylinder(x+.317,b,.074,.033,y+h,lime,10);
    if(s===1)art.dome(x+.317,b,.066,.116,y+.973,cream);
    for(let j=0;j<4;j++)art.rock(x+.41+.073*j,b-s*.047*j,.077,.123,y-.017,'#988f7f',j);
  }
  for(let i=0;i<4;i++)art.box(x+.64-i*.073,z,.087,.35,.037+i*.034,y+.085,'#c2b6a2');
  art.box(x-.294,z,.17,1.181,.06,y+.781,cream);
  for(const dz of [-.195,.195]){
    art.box(x+.28,z+dz,.077,.07,.38,y+.212,lime);
    art.box(x+.28,z+dz,.09,.108,.039,y+.592,cream);
  }
}

function prayerHall(art:SiteArt){
  const y=art.floor(-811.62,-235.52)+.176;
  const left=-813.24,right=-810.23,north=-236.46,south=-234.64;
  const x=(left+right)/2,z=(north+south)/2;
  art.box(x,z,3.03,1.84,.197,y-.197,'#ae9c7e');
  art.box(x,z,3.01,1.8,.021,y,cream);
  art.box(left+.05,z,.083,1.78,.439,y,'#c0beb0');
  for(const side of [-1,1]){
    const edge=z+side*.89;
    art.box(x,edge,2.96,.043,.11,y,lime);
    art.box(x,edge,2.96,.045,.058,y+.409,'#abb0a8');
    for(let i=0;i<=6;i++)art.cylinder(left+.07+i*.478,edge,.021,.488,y,cream,6);
    for(let j=1;j<7;j++){
      const a=left-.095+.476*j;
      art.box(a,edge-side*.13,.066,.069,.026,y+.418,'#f6ecd0',0,'lamp');
    }
    // Two pitched corrugated planes with seamed fascias.
    const end=z+side*.976;
    art.surface([[left-.07,y+.585,z],[right+.067,y+.585,z],
      [right+.067,y+.469,end],[left-.07,y+.469,end]],'#e0d9c2');
    art.box(x,end,3.152,.041,.038,y+.441,'#b5b8a9');
    for(let i=0;i<=14;i++){
      const a=left-.025+i*.219;
      art.beam([a,y+.584,z],[a,y+.47,end],.012,'#c9c7b6');
    }
    art.beam([right+.065,y+.585,z],[right+.065,y+.461,end],.032,'#f4ecd9');
    art.box(right-.045,z+side*.648,.052,.477,.373,y,'#cccdbd');
    art.box(right-.014,z+side*.65,.02,.42,.19,y+.128,'#73877e');
    for(let i=-2;i<=2;i++)art.box(right,z+side*.65+i*.08,.015,.014,.204,y+.12,cream);
    art.cylinder(right,z+side*.39,.026,.489,y,cream,8);
  }
  art.box(x,z,3.16,.058,.04,y+.573,'#f4ecd9');
  const sign:Ring=[[right-.016,z-.41],[right+.024,z-.41],[right+.024,z+.41],[right-.016,z+.41]];
  art.prism(sign,y+.351,.143,jade);
  art.box(right+.033,z,.025,.332,.012,y+.348,'#ffe6b8',0,'lamp');
  art.glow(right+.12,z,y+.316,1.14,1.23);
  facadeMark(edgeFacing(walls(art,sign),1,0),'MASJID-E-QUTUB SHAHI',.5,y+.422,.748,.105,.008,cream,true,null);
  for(let i=0;i<3;i++)art.box(right+.187-.075*i,z,.077,.758,.042+i*.027,y-.084,cream);
}

export function* bundSanctuaries(art:SiteArt){
  // Branches join the existing hillside path, keeping the rail on the lake side.
  art.path([[-809.92,-233.88],[-809.76,-234.16],[-809.63,-235.07],
    [-809.65,-235.57],[-809.25,-236.16]],.368,pathY,'#d3b996');
  art.path([[-809.65,-235.57],[-810.22,-235.55]],.72,.119,'#cdb394');
  art.path([[-803.67,-233.76],[-803.12,-234.06],[-802.73,-234.96]],.235,.128,'#d6bc95');
  art.path([[-810.01,-237.59],[-810.56,-237.44],[-811.18,-237.26],[-812.11,-237.25]],.34,.133,'#ccb18e');
  maisamma(art);
  yield;
  oldArcade(art);
  prayerHall(art);
  yield;
  for(const [u,v,r] of [[-814.88,-235.65,.52],[-815.53,-235.94,.69],[-814.21,-234.94,.38],
    [-811.42,-232.63,.16],[-810.45,-232.65,.186],[-812.08,-230,.48],[-814.8,-236.33,.4]]){
    art.rock(u,v,r,.67*r,art.floor(u,v),'#a69880',v);
  }
  for(const [u,v,h] of [[-815.52,-233.03,1.34],[-814.46,-234.31,1.42],[-816.22,-235.94,1.18],
    [-813.84,-231.2,1.52],[-813.83,-237.07,.84],[-812.91,-231.21,.82],[-810.06,-230.73,.77],
    [-813.63,-237.49,1.08],[-813.25,-238.13,.73],[-814.51,-236.67,1.42],
    [-815.4,-236.8,.89],[-815.92,-237.85,1.27],[-814.17,-235.52,1.23],[-815.3,-234.49,1.45],
    [-815.67,-233.81,1.08],[-816.1,-234.98,.85],[-815.25,-237.95,1.25],[-813.21,-232.08,1.27],
    [-812.29,-231.46,.97],[-811.47,-233.87,.73],[-810.58,-233.24,.54],[-811.54,-230.21,1.07],
    [-810.2,-234.22,.51],[-812.68,-234.23,.78],[-811.17,-236.81,.44],[-811.31,-237.97,.42]]){
    art.tree(u,v,h,h>1.1?'#336345':'#477c48');
  }
}
