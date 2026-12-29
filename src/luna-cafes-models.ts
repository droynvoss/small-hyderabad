import { gardenTree } from './alwal-scenery';
import { facadeMark, roofEdge, walls } from './hitec-facade';
import type { Ring, SiteArt } from './site-model-kit';
import { lunaCafeSites, type LunaCafeKey } from './luna-cafes-places';

// Tile contours, public-facing edge, distance to road at each end, finish, sign.
const plans={
  'luna-cafes:spero':[[[-537.01,-236.51],[-538.14,-237.54],[-540.41,-235.05],[-539.28,-234.02]],0,.57,.65,'#fffaf0','#9acbdf','SPERO'],
  'luna-cafes:panifico':[[[-568.17,-239.37],[-569.7,-239.15],[-569.43,-237.23],[-567.89,-237.45]],1,1.01,.34,'#e8c49f','#a8593b','PANIFICO'],
  'luna-cafes:sage':[[[-563.54,-268.63],[-564.52,-269.46],[-565.14,-268.73],[-565,-268.6],[-565.19,-268.38],[-565.33,-268.5],[-565.68,-268.09],[-565.3,-267.77],[-565.63,-267.39],[-565.03,-266.88]],8,1.2,1.22,'#eee5d6','#375564','SAGE FARM CAFE'],
  'luna-cafes:ariko':[[[-557.14,-210.05],[-559.51,-208.26],[-558.98,-207.55],[-557.8,-208.43],[-557.48,-208],[-556.27,-208.9]],4,1.26,1.57,'#d7cbbc','#363c39','ARIKO'],
  'luna-cafes:vanlavino':[[[-581.82,-270.44],[-582.75,-271.15],[-583.69,-269.93],[-582.76,-269.21]],0,1.51,1.42,'#e5dfd3','#242124','VAN LAVINO'],
} satisfies Record<LunaCafeKey,[Ring,number,number,number,string,string,string]>;

function* build(art:SiteArt,key:LunaCafeKey,h:number){
  const [ring,side,left,right,paint,trim,caption]=plans[key];
  const faces=walls(art,ring),front=faces[side],len=front.length;
  const spero=caption==='SPERO',sage=caption==='SAGE FARM CAFE',ariko=caption==='ARIKO';
  const pan=caption==='PANIFICO',van=caption==='VAN LAVINO';
  const at=(t:number,d:number):Ring[number]=>{const [x,,z]=front.point(t,0,d);return [x,z]};
  const y=art.floor(...at(.5,0))+.082,top=y+h;
  const low=Math.min(...ring.map(([x,z])=>art.floor(x,z)))-.081;
  art.prism(ring,low,top-low,paint,'#c7bfb4');
  roofEdge(art,ring,top+.023,paint,.044);
  const step=van?.78:.54;
  for(const w of faces){
    const count=Math.max(1,Math.round(w.length/.46));
    if(w.length<.31)continue;
    const start=(w===front||ariko&&w===faces[2])?step:0;
    const floors=Math.max(1,Math.round((h-start)/.37)),level=(h-start)/floors;
    for(let i=0;i<floors;i++){
      const base=y+start+i*level;
      w.ledge(0,1,base,base+.026,.037,paint);
      for(let k=0;k<count;k++){
        const a=(k+.16)/count,b=(k+.84)/count;
        w.panel(a,b,base+.082,base+level-.054,'#48606a','glass',.015);
        w.ledge(a,b,base+.069,base+.087,.032,paint);
      }
    }
  }
  yield;
  const dark='#283138',tile=ariko?'#535458':sage?'#918575':'#d3c7b8';
  const gate=sage?.73:.5;
  const dist=(t:number)=>left+(right-left)*t;
  const l=van?.16:.018,r=.976;
  art.grade([at(l,0),at(r,0),at(r,dist(r)-.04),at(l,dist(l)-.04)],.069,tile);
  art.path([at(gate,0),at(gate,dist(gate)+.025)],.274,.077,tile);
  const pot=(t:number,d:number)=>{
    const [x,z]=at(t,d),floor=art.floor(x,z)+.074;
    art.cylinder(x,z,.052,.092,floor,'#a66349',9,.069);
    art.rock(x,z,.078,.108,floor+.086,'#537349',7,'canopy');
  };
  const table=(t:number,d:number)=>{
    const [x,z]=at(t,d),floor=art.floor(x,z)+.074;
    art.cylinder(x,z,.012,.08,floor,dark,7);
    art.cylinder(x,z,.094,.015,floor+.075,ariko?'#ded6c7':'#bd875b',12);
    for(const offset of [-.15,.15]){
      const p=at(t,d+offset);
      art.cylinder(...p,.023,.047,art.floor(...p)+.071,dark,6);
      art.cylinder(...p,.048,.014,art.floor(...p)+.116,'#b58861',9);
    }
  };
  if(!spero){
    const bays=pan?5:3;
    for(let j=0;j<bays;j++){
      const a=(j+.077)/bays,b=(j+.923)/bays;
      front.panel(a,b,y+.014,y+.363,'#354951','glass',.021);
      if(van)front.panel(a,b,y+.38,y+.568,'#334954','glass',.022);
      if(pan)front.ledge(a-.012,a+.014,y,y+.375,.046,trim);
    }
  }
  const door=.123/len;
  front.panel(gate-door,gate+door,y+.006,y+.29,spero?trim:dark,'glass',.037);
  for(const t of [gate-door,gate,gate+door])front.ledge(t-.007/len,t+.007/len,y,y+.302,.052,spero?trim:'#bba88a');
  for(const t of [gate-.021/len,gate+.021/len])front.ledge(t-.004,t+.004,y+.104,y+.181,.064,'#efc980');
  const signY=van?.666:.451;
  front.ledge(.015,.985,y+signY-.091,y+signY+.09,.047,sage?'#faf6ea':pan||spero?paint:trim);
  // Keep the horizontal Van Lavino inscription separate from the wreath.
  if(van){
    const dir=front.textDirection;
    facadeMark(front,caption,.5+.084*dir,y+signY,.769,.121,.055,'#e7bf69');
    facadeMark(front,'VL',.5-.335*dir,y+signY,.149,.15,.055,'#e7bf69',true,'VAN LAVINO CREST');
  }else{
    const width=pan?.716:spero?.36:sage?.239:.277;
    facadeMark(front,caption,.5,y+signY,width,.161,.055,sage?'#37563f':pan?'#741723':spero?'#975931':'#fff5db');
    if(spero)facadeMark(front,'S',.25,y+.188,.106,.106,.032,'#b99956',true,'SPERO CREST');
  }
  art.glow(...at(gate,.146),y+.28,.89,1.21);
  yield;
  if(spero||pan){
    for(const t of spero?[.5]:[.116,.309,.5,.691,.884]){
      for(let j=0;j<17;j++){
        const a=Math.PI*j/16,u=t+.133*Math.cos(a)/len,v=y+.266+.119*Math.sin(a);
        front.ledge(u-.016/len,u+.016/len,y+.266,v+.006,.041,spero?trim:'#835137');
        if(spero){
          const [x,,z]=front.point(u,0,.088);
          art.rock(x,z,.029,.032,v,j%3?'#edaebf':'#fff6ea',j,'canopy');
        }
      }
    }
    if(spero){
      for(const t of [.25,.75]){
        front.panel(t-.067,t+.067,y+.071,y+.311,'#61828c','glass');
        front.ledge(t-.08,t+.08,y+.056,y+.077,.081,trim);
        for(const dt of [-.063,.063])pot(t+dt,.22);
      }
    }else table(.21,.397);
  }
  if(sage){
    // Blue steel pergola above the shaded seating, with a clear aisle to the right.
    for(const t of [.043,.965])art.cylinder(...at(t,.926),.014,.351,y,trim,6);
    for(let i=0;i<7;i++){
      const t=.04+.153*i;
      front.ledge(t-.013,t+.013,y+.332,y+.353,.95,trim);
    }
    table(.285,.548);
  }
  if(ariko){
    const w=faces[2];
    for(let i=0;i<4;i++)w.panel(.016+i*.246,.247+i*.246,y+.019,y+.364,'#34454a','glass');
    w.ledge(0,1,y+.362,y+.392,.283,trim);
    table(.21,.49);table(.79,.674);
    gardenTree(art,...at(.166,.962),.81,21,'shade');
  }
  if(van){
    front.ledge(.012,.988,y+.354,y+.381,.069,trim);
    for(const t of [.218,.91]){
      for(const d of [.183,.542,.91])art.cylinder(...at(t,d),.009,.133,y,'#babdc1',6);
      front.ledge(t-.009,t+.009,y+.124,y+.14,.91,'#babdc1');
    }
    table(.757,1.079);
  }
  pot(l+.088,.173);pot(.897,.173);
}

export const lunaCafeBuilders=Object.fromEntries(lunaCafeSites.map(site=>[
  site.key,(art:SiteArt)=>build(art,site.key as LunaCafeKey,site.footprintHeights![0]),
]));
