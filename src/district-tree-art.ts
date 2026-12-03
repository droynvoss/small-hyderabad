import type { Point3, SiteArt } from './site-model-kit';

const canopyPaint=[
  ['#465d47','#607654','#6c825a','#809063'],
  ['#4a6547','#607b51','#718a57','#849764'],
  ['#486a4e','#658353','#789559','#9a9f64'],
  ['#716f4f','#85865a','#999061','#9c9b6c'],
];

function palm(art:SiteArt,x:number,z:number,y:number,h:number,seed:number,colors:string[][]) {
  const head:Point3=[x+h*.05,y+h,z-h*.013],base:Point3=[x,y,z];
  art.taperedRod(base,[x+h*.018,y+h*.52,z],h*.047,h*.029,'#928061',6);
  art.taperedRod([x+h*.018,y+h*.52,z],head,h*.030,h*.026,'#a18e6e',6);
  art.cylinder(head[0],head[2],h*.071,h*.109,y+h*.90,'#7f854b',7,h*.05);
  for(let j=0;j<9;j++){
    const a=j*Math.PI*2/9+seed*.193,dx=Math.cos(a),dz=Math.sin(a);
    const length=h*(.39+j%3*.028);
    const point=(t:number,v=0):Point3=>[
      head[0]+dx*length*t-dz*v,
      head[1]+h*(.24*t-.36*t*t)+t*(j%3)*.049*h,
      head[2]+dz*length*t+dx*v,
    ];
    const spread=h*(.088+j%2*.013);
    art.surface([head,point(.34,spread),point(.73,spread*.59),point(1),point(.65)],colors[2][j%4]);
    art.surface([head,point(.65),point(1),point(.73,-spread*.59),point(.34,-spread)],colors[2][(j+1)%3]);
  }
}

function deciduous(art:SiteArt,x:number,z:number,y:number,h:number,kind:number,seed:number,colors:string[][],compact:boolean){
  const broad=kind===0,low=kind===3;
  const brush=colors[kind];
  const stem=h*(low?.35:broad?.55:.71);
  art.cylinder(x,z,h*(low?.055:.056),stem,y,low?'#8c805e':'#74674c',7,h*.029);
  const turn=seed*2.39996;
  for(let n=0;n<(low||compact?3:5);n++){
    const a=turn+n*2.39996;
    const radius=h*(low?.14:broad?.25:.16);
    const dx=Math.cos(a)*radius,dz=Math.sin(a)*radius;
    const branchY=y+stem+h*(.02+n%3*.063);
    if(!compact&&!low&&n<3)art.taperedRod([x,y+stem*.51,z],[x+dx,branchY,z+dz],
      h*.024,h*.009,'#7e6f53',5);
    const size=h*(low?.182:broad?.30:.213);
    art.rock(x+dx,z+dz,size,h*(broad?.23:.29),branchY,brush[(n+seed)%3],a);
    if(!compact||n===1)art.rock(x+dx*.83,z+dz*.76,size*.68,h*(broad?.17:.24),branchY+h*.132,brush[1+(n+seed)%3],a+.6);
  }
  if(!low)art.rock(x,z,h*(broad?.31:.247),h*.245,y+h*(broad?.80:.94),brush[2+(seed%2)],turn);
}

const waterfront=canopyPaint.map(row=>row.map((tone,i)=>i<2?tone:'#78946a'));
const courtyard=canopyPaint.map(row=>row.map((tone,i)=>i===3?'#899667':tone));
const drySlope=canopyPaint.map(row=>row.map((tone,i)=>i===0?'#626e50':i===3?'#9b9967':tone));
const palettes={safilguda:canopyPaint,waterfront,oldCity:courtyard,raidurg:drySlope};
export function addDistrictTree(art:SiteArt,x:number,z:number,h:number,kind:number,seed:number,area:keyof typeof palettes='safilguda'){
  const y=art.floor(x,z);
  const colors=palettes[area];
  if(kind===2)palm(art,x,z,y,h,seed,colors);
  else deciduous(art,x,z,y,h,kind,seed,colors,area!=='safilguda');
}
