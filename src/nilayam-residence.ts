import { flutedColumn, yard } from './heritage-district-kit';
import { oval, type SiteArt } from './site-model-kit';

// The residence and garden avenue share one axis. Heights at the portico
// are relative to the terrace, while lamps and borders follow the slope.
export function* residence(art:SiteArt) {
  const q=yard(art,597.8,-1109.8,-.06),y=q.grade(0,0);
  const white='#f7f3e7',stone='#dfdaca',shadow='#b4aa98',rail='#284336',rose='#b93868';
  const block=(u:number,v:number,w:number,d:number,h:number)=>{
    q.box(u,v,w,d,h+.18,y-.18,white);
    q.box(u,v,w+.045,d+.045,.034,y+h-.102,stone);
    q.box(u,v,w+.08,d+.08,.035,y+h-.056,white);
    q.box(u,v,w-.06,d-.06,.008,y+h,shadow);
    for(const s of [-1,1]){
      q.box(u,v+s*(d/2-.02),w,.045,.102,y+h,white);
      q.box(u+s*(w/2-.02),v,.045,d-.1,.102,y+h,white);
      q.box(u,v+s*(d/2-.02),w+.022,.054,.016,y+h+.102,stone);
    }
  };
  block(0,-.45,7.64,3.04,.91);
  block(0,.22,2.47,1.73,1.17);
  for(const s of [-1,1]){
    block(s*4.24,-.48,.83,2.65,.78);
    for(let i=0;i<6;i++){
      const u=s*(.29+i*.602);
      q.box(u,1.094,.313,.034,.446,y+.08,'#584a3b','glass');
      for(const du of [-.169,0,.169])q.box(u+du,1.118,.021,.023,.472,y+.074,stone);
      for(const dy of [.28,.42,.54])q.box(u,1.124,.37,.028,.018,y+dy,white);
      q.box(u,-1.98,.298,.028,.378,y+.17,'#697574','glass');
    }
    for(let i=0;i<5;i++)q.box(s*4.661,-1.47+i*.49,.025,.238,.34,y+.135,'#716c5a','glass');
    q.box(s*2.55,1.32,2.63,.52,.106,y+.635,white);
    q.box(s*2.55,1.58,2.69,.044,.041,y+.72,stone);
    for(let i=0;i<=4;i++)flutedColumn(art,...q.at(s*(1.34+.606*i),1.50),y+.052,.588,.041,white);
  }
  q.box(0,1.321,7.74,.55,.079,y-.022,'#bd8372');
  // Segmented bow portico, with the columns on the same ellipse as its rim.
  const arc=(i:number)=>[1.313*Math.cos(i*Math.PI/16),1.08+.98*Math.sin(i*Math.PI/16)] as const;
  const bow=Array.from({length:17},(_,i)=>q.at(...arc(i)));
  art.prism(bow,y-.056,.12,'#ab8976','#bb7c6c');
  art.prism(bow,y+.698,.124,white,stone);
  for(let i=0;i<=16;i++){
    const [u,v]=arc(i);
    if(i%2===0&&i!==8)flutedColumn(art,...q.at(.939*u,1.08+(v-1.08)*.93),y+.061,.64,.057,white);
    if(i)for(const height of [.70,.816])art.beam(q.point(...arc(i-1),y+height),q.point(u,v,y+height),.035,white);
  }
  for(const s of [-1,1]){
    for(let i=0;i<11;i++){
      const u=s*(.81+.103*Math.sin(i*2.22)),v=1.91+.068*Math.cos(i*1.6);
      art.rock(...q.at(u,v),.14,.154,y+.15+i*.078,i>5&&i%3?rose:'#477138',i);
    }
    art.uplight(...q.at(s*1.74,1.8),1.24,3.6);
  }
  for(let i=0;i<3;i++)q.box(0,2.08+i*.086,1.04+i*.09,.088,.074-i*.016,y-.012,'#bd826c');
  yield;

  const path=(a:number,b:number,u:number,w:number,h:number,color:string)=>art.path([q.at(u,a),q.at(u,b)],w,h,color);
  path(2.30,11.94,0,1.17,.052,'#a37f6e');
  for(let i=0;i<15;i++)path(2.51+i*.62,2.81+i*.62,0,.022,.061,white);
  for(const side of [-1,1]){
    path(2.31,11.93,side*.54,.029,.062,white);
    const bed=(u:number,v:number,w:number,d:number,color:string)=>{
      q.box(side*u,v,w,d,.075,q.grade(side*u,v)+.039,color);
    };
    for(const [start,end] of [[2.85,7.53],[8.33,10.25]]){
      if(start>8&&side<0)continue; // Retain the southwest garden annex.
      const mid=(start+end)/2,len=end-start,wide=start<3?(side>0?2.35:3.1):2.14;
      art.grade(q.rectangle(side*(.92+wide/2),mid,wide,len),.048,'#8da94c');
      for(const s of [-1,1])bed(.92+wide/2,mid+s*(len/2-.08),wide,.13,'#476233');
      for(let i=0;i<12;i++){
        const v=start+(i+.5)*len/12;
        bed(1.09,v,.16,len/12,['#efb541','#b04945','#e69c55'][i%3]);
        bed(.925,v,.115,len/12,'#496934');
        bed(.92+wide-.06,v,.111,len/12,'#577536');
      }
      for(let i=0;i<3;i++){
        const v=start+(i+.5)*len/3,u=side*.805;
        art.cylinder(...q.at(u,v),.066,.079,q.grade(u,v)+.05,'#b36541',7,.091);
        art.rock(...q.at(u,v),.084,.091,q.grade(u,v)+.16,'#59763a',i);
      }
      const n=Math.ceil(len/.185);
      for(let i=0;i<=n;i++){
        const u=side*.874,v=start+len*i/n;
        q.box(u,v,.016,.016,.17,q.grade(u,v)+.055,rail);
        if(i){
          const a=v-len/n;
          art.beam(q.point(u,a,q.grade(u,a)+.219),q.point(u,v,q.grade(u,v)+.219),.018,rail);
        }
      }
    }
    for(const v of [2.82,5.29,7.48,10.24]){
      const u=side*.74,base=q.grade(u,v)+.054;
      art.profile(...q.at(u,v),base,[[.051,0],[.051,.09],[.022,.149],[.017,.49],[.06,.54]],rail,8);
      art.cylinder(...q.at(u,v),.047,.118,base+.54,'#ffe8ac',6,.073,'lamp');
      art.cylinder(...q.at(u,v),.088,.074,base+.658,rail,6,.013);
      art.lamp(...q.at(u,v),base+.60);
    }
    for(let i=0;i<3;i++){
      const v=3.76+i*1.38,u=side>0?2.19:-2.61;
      art.grade(oval(...q.at(u,v),.70,.327,16),.059,'#865536');
      for(let k=0;k<10;k++){
        const a=k*Math.PI/5,x=u+.55*Math.cos(a),z=v+.206*Math.sin(a);
        art.rock(...q.at(x,z),.129,.092,q.grade(x,z)+.10,['#efb84a',rose,'#f4ddbd'][i],a);
      }
      art.rock(...q.at(u,v),.204,.233,q.grade(u,v)+.126,'#496336',i);
    }
    for(let i=0;i<4;i++)art.tree(...q.at(side>0?4.98:-4.84,2.91+i*1.39),i%2?1.01:1.23,'#50703c',i%2===1);
    yield;
  }
  for(const [u,v] of [[-5.93,2.52],[-5.8,4.76],[-5.95,6.6],[-5.31,8.44],[-4.16,8.27],[-3.37,9.27],[-5.24,9.94]]){
    art.tree(...q.at(u,v),1.18,'#48663b',false,'canopy');
  }
}
