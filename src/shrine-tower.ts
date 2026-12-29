import type {MapPoint} from './transit-data';
import {compoundWall,shrub,gardenTree} from './alwal-scenery';
import type {Ring,SiteArt} from './site-model-kit';

// The courses and painted niches follow the axis of each sanctuary, even on
// short, skewed plots. The base diameter is also the vertical scale.
export function vimana(art:SiteArt,x:number,z:number,base:number,size:number,angle:number,paint:string,accent:string,tiers=3){
  const gold='#e5ab43',stone='#ffe0a6';
  const at=(u:number,v:number):[number,number]=>[
    x+size*(u*Math.cos(angle)+v*Math.sin(angle)),z+size*(v*Math.cos(angle)-u*Math.sin(angle))
  ];
  const band=(width:number,height:number,y:number,color:string)=>
    art.box(x,z,size*width,size*width,size*height,base+y*size,color,angle);
  for(let i=0;i<tiers;i++){
    const w=.94-i*.48/tiers,y=i*.205;
    band(w+.06,.05,y,accent);
    band(w,.036,y+.05,stone);
    band(w-.11,.12,y+.086,paint);
    for(const side of [-1,1]){
      for(const delta of [-1,0,1]){
        const [u,v]=at(delta*w*.28,side*(w-.10)/2);
        art.arch(u,v,base+size*(y+.084),size*.104,size*.118,angle+(side<0?Math.PI:0),delta?stone:accent,false);
      }
      for(const corner of [-1,1]){
        const p=at(corner*(w-.15)/2,side*(w-.15)/2);
        art.cylinder(...p,.043*size,.134*size,base+size*(y+.078),gold,6,.031*size);
      }
    }
  }
  const cap=tiers*.205;
  band(.56,.054,cap,stone);
  art.cylinder(x,z,.225*size,.078*size,base+(cap+.05)*size,accent,12,.195*size);
  art.dome(x,z,.253*size,.22*size,base+(cap+.122)*size,paint,false);
  art.cylinder(x,z,.059*size,.14*size,base+(cap+.33)*size,gold,8,.009*size);
}


// South gate on Village Main Road. The banyan shades the rear court.
export function* balaAnjaneya(art:SiteArt){
  const g=art.floor(759.93,-744.5)+.078;
  const white='#fff4dd',red='#b83b37',iron='#44434a';
  art.grade([[759.2,-743.82],[760.59,-743.82],[760.59,-746.25],[759.2,-746.25]],.074,'#c6aa92');
  const block=(x:number,z:number,w:number,d:number,h:number,y:number,c:string)=>art.box(x,z,w,d,h,g+y,c);
  for(const x of [759.23,760.56]){
    block(x,-745.03,.056,2.42,.31,-.045,white);
    for(let i=0;i<15;i++)block(x,-743.93-i*.156,.06,.065,.24,0,red);
    block(x,-745.03,.076,2.42,.034,.255,white);
  }
  block(759.895,-746.22,1.32,.065,.29,-.035,white);
  block(759.90,-744.88,1.14,.77,.51,-.035,white);
  for(const side of [-1,1]){
    const x=759.9+side*.34;
    block(x,-744.48,.23,.034,.19,.18,red);
    for(let i=-2;i<=2;i++)block(x+i*.044,-744.46,.014,.019,.19,.18,white);
    vimana(art,x,-744.97,g+.52,.36,0,'#ce4830','#ffc44c',2);
    block(759.9+side*.47,-743.86,.45,.09,.32,-.04,white);
    block(759.9+side*.28,-743.85,.095,.13,.47,0,white);
    block(759.9+side*.53,-744.07,.032,.032,.451,0,red);
  }
  block(759.9,-744.48,.35,.044,.39,0,'#503632');
  block(759.9,-744.86,1.23,.85,.049,.477,'#f2d2a8');
  block(759.9,-744.23,1.21,.59,.047,.43,'#888f95');
  block(759.9,-743.85,.77,.145,.076,.422,white);
  block(759.9,-743.85,.61,.13,.035,.499,'#ffb75d');
  art.arch(759.9,-743.83,g+.521,.26,.14,0,white,false);
  for(let i=-5;i<=5;i++)block(759.9+i*.045,-743.844,.014,.022,.28,0,iron);
  for(const y of [.04,.248])block(759.9,-743.844,.47,.023,.016,y,iron);
  block(759.9,-743.74,.54,.14,.048,-.04,'#cca594');
  yield;
  const x=759.99,z=-745.68;
  art.cylinder(x,z,.14,1.03,g,'#7f6049',9,.092);
  for(let i=0;i<11;i++){
    const a=i*2.4,u=Math.cos(a),v=Math.sin(a),h=g+1.04+.25*Math.sin(i*3.8);
    art.beam([x,g+.48,z],[x+.59*u,h,z+.55*v],.067,'#73563b',.061);
    art.beam([x+.42*u,g,z+.4*v],[x+.45*u,h-.16,z+.42*v],.018,'#957653',.018);
    art.rock(x+u*.59,z+v*.51,.56,.39,h,['#326e38','#588039','#28623e','#477630'][i%4],a,'canopy');
  }
  art.rock(x,z,.82,.43,g+1.31,'#49823b',.23,'canopy');
}

const cream='#e8e3ce';
const rect=(x:number,z:number,w:number,d:number,angle=0):Ring=>{
  const c=Math.cos(angle),s=Math.sin(angle);
  return [[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>[x+a*c+b*s,z-a*s+b*c]);
};

// Local offsets along and out of the front wall. Keep the plinth and
// boundary within each mapped plot, including the two adjoining shrines.
export function* neighbourhoodTemple(art:SiteArt,x:number,z:number,w:number,d:number,a:number,wall:string,paint:string,tiers:number){
  const at=(side:number,out:number):MapPoint=>[x+Math.cos(a)*side+Math.sin(a)*out,z-Math.sin(a)*side+Math.cos(a)*out];
  const y=art.floor(x,z),h=.43+(tiers-2)*.062,front=d*.12;
  const base=rect(x,z,w,d,a);
  art.grade(base,.036,'#d7c5a3');
  compoundWall(art,[at(.22,d/2),base[2],base[1],base[0],base[3],at(-.22,d/2)],.14,wall);
  const body=at(0,-d*.12),width=w*.77;
  art.box(...body,width,d*.48,h+.04,y-.034,wall,a);
  art.box(...body,width+.04,d*.48+.05,.046,y+.043,paint,a);
  art.box(...body,width+.06,d*.48+.06,.048,y+h,paint,a);
  art.box(...body,width+.08,d*.48+.07,.027,y+h+.047,cream,a);
  vimana(art,...body,y+h+.074,Math.min(.74,w*.52,d*.62),a,paint,'#d7963e',tiers);
  art.arch(...at(0,front+.008),y+.07,.31,.33,a,'#a36939',false);
  art.arch(...at(0,front+.014),y+.07,.235,.29,a,'#49302b',false);
  const porch=at(0,d*.235);
  art.box(...porch,width,.24*d,.044,y+h-.062,paint,a);
  for(const t of [-.435,-.197,.197,.435]){
    const p=at(t*width,d*.325);
    art.cylinder(...p,.029,h-.10,y+.05,'#f5d493',8);
    for(const level of [.056,h-.122])art.box(...p,.084,.084,.059,y+level,paint,a);
  }
  for(let i=0;i<3;i++)art.box(...at(0,d*(.31+.05*i)),.36,d*.064,.024,y+.081-.021*i,cream,a);
  if(w>1.2)for(const sign of [-1,1])shrub(art,...at(sign*w*.38,d*.415),.075,sign+9,true);
  art.glow(...porch,y+.315,1.1,2.1);
  if(w>1.2){
    const pole=at(-w*.29,d*.405),g=art.floor(...pole);
    art.cylinder(...pole,.016,.62,g+.04,'#b48a39',8,.012);
    art.dome(...pole,.026,.053,g+.66,'#ebaf37');
    art.cylinder(...pole,.053,.12,g+.05,'#ce9847',8);
  }
  if(d>1.25&&w>1.15){
    for(const sign of [-1,1])gardenTree(art,...at(sign*w*.36,d*.38),.55,sign+29,'flower');
  }
  if(w>2.5){
    for(const sign of [-1,1]){
      vimana(art,...at(sign*w*.29,-d*.12),y+h+.074,.52,a,'#d97c56','#f4c77e',2);
      gardenTree(art,...at(sign*w*.39,d*.19),.91,15+sign);
      for(const dx of [.11,.19,.27,.35]){
        const [u,v]=at(sign*w*dx,front+.008);
        art.arch(u,v,y+.12,.23,.32,a,'#9e5b3f',false);
      }
    }
  }
  yield;
}
