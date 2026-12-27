import { districtGrounds } from './district-grounds';
import margins from './east-district-grounds.json';
import { facadeMark, roofEdge, walls, type Wall } from './hitec-facade';
import { yard, type Yard } from './heritage-district-kit';
import { gardenTree, shrub } from './alwal-scenery';
import type { Ring, SiteArt } from './site-model-kit';
import survey from './east-district-survey.json';
import { eastDistrict, type EastDistrictKey as Key } from './east-district-places';

// Front edge of clockwise outline, forecourt depth in map units, storeys.
const front={
  martVayupuri:[0,1.35,5],
  martKapra:[0,0.77,5],
  martBalajiNagar:[0,0.39,3],
  martMoosapet:[2,0.93,3],
  martSuchitra:[3,0.76,5],
  martNagaram:[0,0.97,3],
  martKukatpally:[0,0.41,5],
  martChandrayangutta:[0,0.56,6],
  martKothapet:[3,1.21,4],
  venkatadri:[1,1.51,1],
  jn:[0,1.07,2],
  mec:[1,2.38,5],
  bharath:[1,0.44,1],
  colours:[1,0.48,1],
  pariwaar:[1,0.56,1],
  vijaya:[1,0.71,4],
  sudhir:[1,0.312,4],
  skanda:[0,0.66,1],
  suresh:[8,1.42,1],
  narayana:[3,0.36,4],
  indra:[3,0.97,1],
  amberpet:[1,1.64,2],
  sridevi:[0,1.65,1],
  spar:[3,1.15,1],
  anns:[0,0.41,2],
  avinash:[1,1.06,5],
  festival:[4,0.77,1],
  siddhartha:[2,0.44,3],
  tapasya:[2,0.61,4],
  osmania:[2,0.77,1],
  kapra:[0,0.77,3],
  vision:[1,0.69,3],
  indus:[0,0.73,4],
  aurora:[1,1.01,4],
  swetha:[1,0.67,1],
  anr:[1,1.19,1],
  kmec:[3,0.86,2],
  pmr:[4,0.799,1],
  ayyappa:[0,0.67,1],
  ddbank:[0,0.43,2],
  dyr:[3,0.71,3],
  gyana:[0,0.54,4],
  shabari:[3,0.62,1],
  more:[0,0.56,1],
  saibaba:[0,0.42,1],
  pulse:[3,0.45,4],
  jarus:[0,0.81,3],
  mekala:[3,1.08,1],
  pai:[2,1.61,3],
} as const;
const cream='#faf4e4',silver='#c5cece',grey='#626569',blue='#214778',navy='#172e41',
  glass='#275369',gold='#ebb65d',wine='#922833',pink='#d97666',jade='#228382';
const cinema={
  venkatadri:['#295e8a',cream],
  indra:['#464250',gold],
  suresh:['#a5573e',cream],
  sridevi:['#525961','#ffde61'],
} as const;
const halls={
  osmania:['#40685d','#d6b98a'],
  swetha:['#85483a','#ffdd9d'],
  bharath:['#99304d','#f994ba'],
  colours:['#755e83','#e3b968'],
  pariwaar:['#418886','#b2dcc5'],
  festival:['#904d42','#ffdc90'],
} as const;

function skandagiri(art:SiteArt,q:Yard,y:number){
  // A pillared passage below the stepped gopuram. Keep the middle open.
  for(const s of [-1,1]){
    q.box(.322*s,0,.232,.48,.513,y,'#eac579');
    for(const x of [.234,.396])q.box(s*x,.247,.057,.082,.504,y,pink);
    q.box(s*.319,.23,.214,.13,.082,y+.048,'#e0ab63');
  }
  const colors=[pink,'#82b7cb','#f9db92',jade,'#8b70ac'];
  for(let j=0;j<6;j++){
    const width=1.052-.098*j,depth=.634-.052*j,h=y+.488+j*.193;
    q.box(0,0,width,depth,.036,h,'#c75d47');
    q.box(0,0,width-.033,depth-.029,.033,h+.036,cream);
    q.box(0,0,width-.116,depth-.091,.128,h+.066,colors[(j+1)%5]);
    for(const side of [-1,1])for(let a=-2;a<=2;a++){
      const u=a*(width-.235)/4;
      const [x,z]=q.at(u,side*(depth/2-.041));
      art.cylinder(x,z,.041,.084,h+.071,colors[(a+j+5)%5],6,.022);
      art.dome(x,z,.035,.041,h+.153,gold,false);
    }
  }
  q.box(0,0,.547,.307,.08,y+1.644,pink);
  for(let i=-3;i<=3;i++)art.dome(...q.at(i*.075,0),.042,.11,y+1.724,gold);
  for(const s of [-1,1]){
    const [x,z]=q.at(s*1.15,-.89);
    art.cylinder(x,z,.378,.163,y+.681,pink,8,.287);
    art.dome(x,z,.301,.28,y+.84,cream);
    art.cylinder(x,z,.037,.159,y+1.12,gold,8);
  }
  // The marquee projects in front of the two temple pillars. The striped
  // sunshade below it stays within the small paved entry court.
  const brass='#d69830',ivory='#fffaed',trim='#86501a';
  for(const s of [-1,1]){
    q.box(.946*s,.161,.077,.321,.428,y+.012,brass);
    q.box(.946*s,.33,.045,.022,.304,y+.017,ivory);
    q.box(.946*s,.315,.118,.093,.046,y+.453,gold);
    art.dome(...q.at(.946*s,.31),.037,.054,y+.498,brass);
  }
  q.box(0,.194,1.923,.263,.163,y+.318,trim);
  const marquee=walls(art,q.rectangle(0,.194,1.923,.263))[2];
  marquee.ledge(0,1,y+.309,y+.488,.021,brass);
  marquee.panel(.017,.983,y+.328,y+.469,ivory,'floodlit',.027);
  facadeMark(marquee,'SRI SUBRAHMANYA SWAMY DEVASTHANAM',.5,y+.398,1.783,.092,.036,'#925c0d',false);
  for(const h of [.313,.476])q.box(0,.349,1.964,.034,.011,y+h,gold);
  for(let i=0;i<23;i++){
    const a=(i-11.5)*.079,b=a+.079,tint=i%2?'#fbfbf5':'#2565ad';
    art.surface([q.point(a,.329,y+.311),q.point(a,.564,y+.263),
      q.point(b,.564,y+.263),q.point(b,.329,y+.311)],tint);
    q.box((a+b)/2,.564,.079,.012,.024,y+.239,tint);
  }
  art.glow(...q.at(0,.41),y+.146,1.24,3.1);
}

function street(art:SiteArt,k:Key,f:Wall,q:Yard,y:number,h:number){
  const w=f.length;
  const sill=(a:number,b:number,lo:number,hi:number,c:string,d=.046)=>f.ledge(a,b,y+lo,y+hi,d,c);
  const panes=(a:number,b:number,lo:number,hi:number,n:number,c=glass)=>{
    for(let i=0;i<n;i++){
      const u=a+(b-a)*(i+.036)/n,v=a+(b-a)*(i+.964)/n;
      f.panel(u,v,y+lo,y+hi,c,'glass',.029);
      f.panel(u,v,y+hi-(hi-lo)*.234,y+hi,silver,'metal',.038);
    }
  };
  if(k==='martVayupuri'||k==='martKapra'||k==='martBalajiNagar'||k==='martMoosapet'||k==='martSuchitra'||k==='martChandrayangutta'||k==='martNagaram'||k==='martKothapet'||k==='martKukatpally'){
    const suchitra=k==='martSuchitra',tower=k==='martChandrayangutta',nagaram=k==='martNagaram';
    const externalStair=k==='martBalajiNagar'||k==='martMoosapet';
    const door=externalStair?.395:suchitra?.41:k==='martKothapet'?.584:.5;
    const span=Math.min(.534/w,.232);
    const band=k==='martKapra'?.622:tower?.616:suchitra?.543:.521;
    const logoWidth=w*(externalStair?.576:k==='martVayupuri'?.682:tower?.653:k==='martKothapet'?.524:suchitra?.546:.58);
    const ink='#383b40',white='#fffdf2',base=band-.146;
    // A recessed glazed doorway and stainless railings sit below the continuous blue fascia.
    sill(.004,.996,.012,base,ink,.028);
    for(let j=0;j<8;j++){
      const t=.027+.119*j;
      f.panel(t,t+.112,y+.081,y+base-.013,'#335365','glass',.042);
      f.panel(t,t+.112,y+base-.059,y+base-.041,'#9eb8b7','metal',.045);
    }
    const l=door-span/2,r=door+span/2;
    f.panel(l,r,y+.078,y+base-.012,'#172e38','glass',.053);
    for(const t of [l,r])sill(t-.005,t+.005,.077,base,silver,.058);
    for(const t of [door-.012,door+.012])sill(t-.003,t+.003,.131,.214,white,.058);
    for(let i=0;i<4;i++)sill(l-.023,r+.023,i*.019,.019*(i+1),grey,.24-i*.045);
    for(const t of [l-.021,r+.021]){
      for(const [d,v] of [[.232,.024],[.093,.077]])art.beam(f.point(t,y+v,d),f.point(t,y+v+.086,d),.008,silver);
      art.beam(f.point(t,y+.11,.232),f.point(t,y+.163,.093),.008,silver);
    }
    sill(.003,.997,base-.014,base+.015,ink,.123);
    f.panel(l,r,y+base-.028,y+base-.016,'#f9d090','lamp',.092);
    const center=externalStair?.414:.5;
    sill(.002,externalStair?.828:.998,base+.016,band+.139,'#15499e',.074);
    const half=Math.min(logoWidth,.246*4.59)/w/2;
    const height=Math.min(.246,logoWidth/4.59);
    sill(center-half-.006,center+half+.006,band-height/2-.007,band+height/2+.007,white,.081);
    facadeMark(f,'VISHAL MEGA MART',center,y+band,logoWidth,height,.094,white);
    if(externalStair)facadeMark(f,'విశాల్',.761,y+band-.053,w*.094,.044,.086,white);
    else if(!nagaram&&k!=='martKukatpally'){
      facadeMark(f,'విశాల్',.857,y+band-.064,w*.094,.059,.086,white);
      facadeMark(f,'మెగా',.944,y+band-.041,w*.044,.027,.086,white);
      facadeMark(f,'మార్ట్',.944,y+band-.082,w*.053,.027,.086,white);
    }
    const low=band+.142;
    if(k==='martVayupuri'){
      panes(.023,.977,low,.952,7,'#647f8d');
      panes(.023,.977,.967,1.26,11,'#20364f');
      sill(.012,.988,1.278,1.945,'#5c5957',.047);
      sill(.06,.94,1.333,1.791,'#343333',.059);
      for(let j=0;j<34;j++)sill(.067+j*.0255,.076+j*.0255,1.342,1.786,'#a19d92',.066);
      sill(0,1,1.949,h-.012,ink,.026);
      for(const t of [.016,.321,.659,.971])sill(t,t+.01,1.95,h,silver,.057);
      sill(0,1,h,h+.016,white,.086);
      sill(.212,.623,.34,.368,'#bb433c',.221);
    }else if(k==='martKapra'){
      const sand='#c4965e';
      sill(.004,.996,low,h,sand,.017);
      for(let j=0;j<3;j++){
        const v=low+j*.335;
        for(const a of [.034,.765]){
          sill(a,a+.201,v+.022,v+.302,white,.046);
          sill(a-.031,a+.228,v+.308,v+.327,sand,.097);
          for(let r=1;r<=3;r++)sill(a,a+.201,v+r*.071,v+r*.071+.009,silver,.052);
        }
        for(const a of [.259,.637])panes(a,a+.104,v+.021,v+.275,2);
        sill(.389,.604,v+.005,v+.252,'#695542',.039);
        for(const rise of [.038,.079,.12])sill(.388,.606,v+rise,v+rise+.009,sand,.069);
      }
      for(const a of [.242,.362,.612,.746])sill(a,a+.016,low,h+.019,sand,.074);
      sill(.34,.651,h,h+.091,sand,.083);
    }else if(externalStair){
      const pride=k==='martBalajiNagar',frame=pride?'#58575c':'#c9cccb';
      for(let j=0;j<(pride?1:2);j++){
        const v=low+.055+j*.319;
        panes(.027,.802,v,v+.248,6,pride?'#455764':'#315465');
        sill(.002,.825,v+.25,v+.292,frame,.059);
      }
      for(const t of [.004,.805])sill(t,t+.021,.017,h,frame,.059);
      if(pride){
        sill(.002,.825,h-.269,h,frame,.052);
        facadeMark(f,'KARTHIK PRIDE',.411,y+h-.138,w*.552,.093,.068,white);
      }
      // Open steel fire stair on the right, with alternating flights.
      sill(.831,.996,.045,h,'#5c4e49',.057);
      for(let j=0;j<6;j++){
        const a=j%2?.982:.845,b=j%2?.845:.982,v=.077+j*.205;
        sill(.826,.996,v,v+.012,ink,.187);
        for(const dy of [.019,.087])art.beam(f.point(a,y+v+dy,.171),f.point(b,y+v+.205+dy,.171),.01,ink);
        for(let n=0;n<7;n++)sill(.837+n*.021,.858+n*.021,v+.026*(j%2?6-n:n),v+.026*(j%2?6-n:n)+.012,silver,.166);
      }
      const t=pride?.043:.616;
      sill(t,t+.171,.001,.153,'#131b25',.076);
      for(const edge of [t,t+.166])sill(edge,edge+.008,0,.077,silver,.239);
    }else if(suchitra){
      for(let j=0;j<3;j++){
        const v=low+j*.376;
        panes(.072,.991,v,v+.323,8,'#4d839e');
        sill(.021,.997,v+.323,v+.357,silver,.067);
      }
      for(let j=0;j<4;j++)sill(.017+j*.014,.024+j*.014,low,h,white,.071);
      sill(.038,.483,h-.053,h+.117,'#222e44',.078);
      facadeMark(f,'JAITHRA',.26,y+h+.059,.464,.061,.089,white);
      facadeMark(f,'CONVENTION',.26,y+h-.01,.402,.042,.089,white);
    }else if(tower){
      sill(.001,.999,low,low+.595,ink,.051);
      for(let j=0;j<17;j++)sill(.016+j*.058,.021+j*.058,low,low+.59,grey,.056);
      sill(.007,.993,low+.604,h,'#dfb083');
      for(let j=0;j<3;j++){
        const v=low+.66+j*.33;
        for(const t of [.146,.574]){
          sill(t,t+.273,v,v+.202,'#926e55',.055);
          sill(t+.009,t+.26,v+.009,v+.19,'#b89878',.065);
          sill(t,t+.273,v,v+.043,silver,.077);
        }
        f.panel(.458,.54,y+v,y+v+.189,glass,'glass',.056);
      }
      // Ramp rises toward the left-hand landing beside the entrance steps.
      for(let j=0;j<7;j++)sill(.09+j*.039,.129+j*.039,0,.076-j*.009,grey,.173);
      for(const t of [.09,.193,.36])sill(t,t+.006,.019,.149-(t-.09)*.235,silver,.179);
      for(const v of [.11,.148])art.beam(f.point(.09,y+v,.179),f.point(.36,y+v-.063,.179),.008,silver);
    }else{
      // Kothapet has three setback panels, while Kukatpally exposes its stair landings.
      const step=k==='martKothapet';
      sill(.005,.995,low,h-.005,nagaram?'#f7f6ed':'#d2d2ce');
      if(step)for(const t of [.033,.5,.742])sill(t,t+(t<.5?.465:.233),low,h-(t===.5?.111:.008),white,.051+t*.021);
      if(!nagaram)for(let j=0;j<4;j++){
        const v=low+j*(h-low)/4;
        sill(.005,.995,v,v+.037,'#a09e9b',.077);
        if(!step){
          sill(.075,.178,v,v+.211,ink,.082);
          for(const rise of [.036,.069,.101])sill(.075,.178,v+rise,v+rise+.008,white,.087);
        }
      }
      for(let j=1;j<12;j++)sill(j/12-.0015,j/12+.0015,low,h-.012,silver,.071);
    }
    art.glow(...q.at((door-.5)*w,.169),y+base-.05,.62,1.3);
    return;
  }
  if(k==='skanda'){
    for(const [l,r] of [[.015,.36],[.64,.985]]){
      sill(l,r,.27,.34,wine);
      sill(l,r,.583,.63,'#e3a84d');
      for(let i=0;i<6;i++){
        const t=l+(r-l)*(i+.5)/6;
        sill(t-.009,t+.009,.031,.579,cream,.065);
      }
    }
    f.panel(.435,.565,y+.03,y+.5,'#4a3833','glass',.042);
    skandagiri(art,q,y);
    return;
  }
  if(k==='ayyappa'||k==='saibaba'){
    const steps=k==='ayyappa'?7:3;
    const ochre='#db9e45',rosa='#da896e',limestone='#fff3cc';
    f.panel(.365,.635,y+.03,y+.421,navy,'glass',.016);
    for(const s of [-1,1]){
      const u=s*.317;
      q.box(u,.095,.099,.177,.438,y+.02,rosa);
      for(const a of [.036,.357,.419])q.box(u,.095,.142,.199,.038,y+a,limestone);
      for(const v of [.579,.861]){
        const c=v*s/w+.5;
        f.panel(c-.041,c+.041,y+.152,y+.341,glass,'glass',.031);
        sill(c-.051,c+.051,.342,.375,ochre,.068);
      }
      art.dome(...q.at(u,.098),.073,.116,y+.457,gold);
    }
    for(let j=0;j<steps;j++)q.box(0,.062+j*.058,.523,.064,.023*(steps-j),y+.017,ochre);
    q.box(0,.088,.571,.127,.087,y+.414,ochre);
    for(let i=0;i<12;i++){
      const p=(j:number)=>q.point(.238*Math.cos(j*Math.PI/12),.148,y+.499+.188*Math.sin(j*Math.PI/12));
      art.beam(p(i),p(i+1),.032,gold);
    }
    for(const hgt of [.057,.014])sill(.005,.995,h-hgt,h-hgt+.021,rosa,.061);
    if(k==='ayyappa'){
      // Paired granite elephant figures flank the gilded steps.
      for(const side of [-1,1]){
        const u=side*.479,c='#686868';
        q.box(u,.297,.209,.322,.065,y,limestone);
        q.box(u,.255,.146,.184,.122,y+.116,c);
        for(const sign of [-1,1]){
          for(const v of [.197,.314])q.box(u+sign*.042,v,.044,.047,.103,y+.065,c);
          q.box(u+sign*.073,.339,.043,.053,.085,y+.148,c);
        }
        art.dome(...q.at(u,.357),.074,.101,y+.163,c);
        art.beam(q.point(u,.411,y+.218),q.point(u,.442,y+.082),.033,c);
        q.box(u,.251,.15,.071,.013,y+.238,ochre);
      }
    }
    const roof=k==='ayyappa'?-.601:-.328;
    for(let j=0;j<3;j++){
      const side=.558-.107*j;
      q.box(0,roof,side*1.197,side,.047,y+h+.119*j,rosa);
      q.box(0,roof,side*1.17-.061,side-.063,.078,y+h+.119*j+.046,limestone);
    }
    art.dome(...q.at(0,roof),.174,.209,y+h+.358,gold);
    art.cylinder(...q.at(0,roof),.024,.099,y+h+.557,ochre,8,.012);
    return;
  }
  panes(.035,.965,.017,.31,Math.max(5,Math.round(w/.239)));
  const canopy=Math.min(.274,front[k][1]*.62);
  const extent=k==='kmec'?.084:k==='anr'?.148:.284;
  sill(.5-extent,.5+extent,.305,.356,grey,canopy);
  for(let i=-3;i<=3;i++)q.box(i*w*extent*.27,canopy-.012,.021,.019,.021,y+.297,'#ffda85','lamp');
  for(const x of [-1,1])q.box(x*.144,.058,.017,.042,.274,y+.016,silver);
  if(k==='pmr'){
    for(let floor=0;floor<2;floor++){
      const low=.373+floor*.481;
      panes(.02,.98,low,low+.45,13,floor===0?'#856951':'#356071');
      sill(.016,.984,low+.451,low+.472,silver,.055);
    }
    for(let j=0;j<=13;j++){
      const t=.02+.96*j/13;
      sill(t-.004,t+.004,.028,h-.037,cream,.083);
    }
    for(const s of [-1,1]){
      q.box(.859*s,.213,.047,.051,.304,y+.008,'#a4896d');
      for(let j=0;j<5;j++)q.box(s*(.211+j*.383),.034,.136,.024,.018,y+.761,'#ffcc8f','lamp');
    }
    return;
  }
  if(k==='dyr'){
    for(let j=0;j<2;j++){
      const v=.361+.498*j;
      for(let i=-1;i<=1;i++){
        const u=i*.593;
        const l=.5+(u-.177)/w,r=.5+(u+.177)/w;
        panes(l,r,v+.024,v+.306,2);
        for(let n=0;n<8;n++){
          const p=(m:number)=>q.point(u+.196*Math.cos(m*Math.PI/8),.067,y+v+.304+.11*Math.sin(m*Math.PI/8));
          art.beam(p(n),p(n+1),.026,pink);
        }
      }
      for(const u of [-.845,-.296,.296,.845])q.box(u,.063,.049,.092,.492,y+v,pink);
      sill(.004,.996,v+.421,v+.448,'#d8a37e',.074);
    }
    for(let i=-4;i<=4;i++)q.box(i*.064,.223,.012,.018,.126,y+.348,grey);
    q.box(0,.223,.529,.024,.014,y+.473,grey);
    return;
  }
  if(k==='more'||k==='pai'){
    const high=k==='pai';
    for(let j=0;j<(high?2:1);j++){
      const lo=.367+j*.446;
      panes(.043,.957,lo,lo+.375,high?6:4);
      sill(.029,.971,lo+.38,lo+.431,high?'#cf5d23':'#6b8747',.064);
    }
    for(const t of [.031,.97])sill(t-.019,t+.019,.017,h-.017,high?'#cc5826':'#c67846',.099);
    for(const s of [-1,1]){
      const u=w*.382*s;
      q.box(u,.079,.192,.127,.111,y+.024,grey);
      if(high){
        q.box(u,.078,.17,.019,.108,y+.139,navy);
        q.box(u,.089,.152,.008,.092,y+.148,'#8bcbcc');
      }else{
        for(let i=0;i<4;i++)art.dome(...q.at(u+.042*i-.063,.079),.024,.031,y+.137,i%2?gold:'#95b151');
      }
    }
    return;
  }
  if(k==='shabari'||k==='mekala'){
    panes(.019,.981,.392,h-.178,Math.ceil(w/.364),'#876956');
    for(let i=0;i<=8;i++){
      const t=.033+.934*i/8;
      sill(t-.008,t+.008,.025,h-.089,cream,.123);
      sill(t-.017,t+.017,h-.211,h-.173,gold,.131);
    }
    sill(.009,.991,h-.125,h-.073,'#cab18f',.151);
    return;
  }
  if(k==='jarus'||k==='pulse'||k==='ddbank'){
    const levels=front[k][2]-1;
    const rise=(h-.44)/levels;
    for(let j=0;j<levels;j++){
      const low=.373+j*rise;
      for(const [l,r] of [[.04,.41],[.59,.96]]){
        panes(l,r,low+.042,low+rise-.073,k==='jarus'?4:3);
        sill(l-.02,r+.02,low+rise-.052,low+rise-.029,k==='ddbank'?blue:grey,.069);
      }
      f.panel(.429,.571,y+low,y+low+rise,'#345664','glass',.021);
    }
    for(const t of [.424,.576]){
      sill(t-.012,t+.012,.354,h-.031,k==='jarus'?'#b3876b':cream,.109);
    }
    if(k==='jarus')for(let j=0;j<5;j++)q.box((j-2)*.068,.079,.021,.046,h-.464,y+.384,silver);
    return;
  }
  if(k in cinema){
    const [color,ink]=cinema[k as keyof typeof cinema];
    const top=h-(k==='indra'||k==='venkatadri'?.207:.124);
    sill(.006,.994,.36,h,color,.049);
    sill(.006,.994,h-.043,h+.011,ink,.058);
    if(k==='indra'){
      panes(.268,.732,.441,.853,7,navy);
      for(let i=-11;i<=11;i++){
        const x=i*w*.042,b=.695+.18*(i%6)**2/25;
        art.beam(q.point(x,.09,y+top-.018),q.point(x,.09,y+b),.007,'#964d38');
        for(let j=0;j<6;j++)q.box(x,.092,.014,.017,.021,y+b+.064*j,'#fcd476','lamp');
      }
    }
    if(k==='sridevi'||k==='suresh'){
      sill(.144,.856,.424,top-.051,silver,.056);
      for(let j=0;j<6;j++)f.panel(.151+j*.117,.261+j*.117,y+.43,y+top-.064,navy,'glass',.065);
      for(const t of [.081,.918])sill(t-.021,t+.021,.393,top,ink,.081);
    }else{
      // Poster cases with a lit trim and small abstract artwork.
      for(const t of (k==='indra'?[.138,.862]:[.24,.5,.76])){
        const u=k==='indra'?.091:.113;
        sill(t-u,t+u,.427,top-.056,cream,.079);
        f.panel(t-u+.009,t+u-.009,y+.445,y+top-.08,t===.5?wine:navy,'glass',.087);
        art.surface([[t-u+.009,.445],[t+.012,top-.313],[t+u-.009,.445]].map(([a,b])=>f.point(a,y+b,.095)),t<.5?gold:jade);
      }
    }
    return;
  }
  // The hall in Nacharam has deeply shaded bays, independent of the neighbouring SPAR store.
  if(k==='anr'){
    const bays=11;
    for(let i=0;i<bays;i++){
      const t=i/bays,u=(i+1)/bays;
      const portico=i>=4&&i<=6;
      panes(t+.008,u-.008,.365,portico?h-.26:h-.144,2,portico?'#9f755e':'#53707a');
      sill(t+.006,u-.006,.38,.438,cream,.073);
      sill(t+.006,u-.006,h-.419,h-.397,cream,.072);
      if(i>0)sill(t-.005,t+.005,.019,h-.098,cream,.124);
      if(!portico)for(const v of [.073,.105,.137])sill(t+.011,u-.011,h-v-.017,h-v,'#a48b73',.088);
    }
    for(const s of [-1,1]){
      q.box(s*.988,.149,.095,.318,h-.014,y+.013,'#ccae84');
      q.box(s*.988,.318,.061,.037,h-.13,y+.038,cream);
    }
    q.box(0,.207,2.136,.391,.089,y+h-.161,'#b48e5b');
    q.box(0,.29,2.16,.241,.046,y+h-.075,cream);
    for(let j=-3;j<=3;j++)q.box(j*.258,.355,.024,.032,.021,y+h-.179,'#ffd689','lamp');
    return;
  }
  if(k in halls){
    const [stone,trim]=halls[k as keyof typeof halls];
    const count=w>4?5:3;
    const span=w*.93/count;
    const top=h-.144;
    const rise=Math.min(.33,span*.32);
    // Recessed lights and curved fanlights sit inside the cornice.
    for(let j=0;j<count;j++){
      const u=(j-(count-1)/2)*span;
      const cx=.5+u/w;
      const left=cx-span*.428/w,right=cx+span*.428/w;
      panes(left,right,.359,top-rise,3,k==='swetha'?'#956952':'#506e7b');
      for(const s of [-1,1]){
        const v=u+s*span*.443;
        q.box(v,.091,.051,.153,top-rise-.29,y+.301,stone);
        q.box(v,.096,.088,.169,.046,y+top-rise-.042,trim);
      }
      for(let i=0;i<10;i++){
        const p=(m:number)=>q.point(u+span*.44*Math.cos(m*Math.PI/10),.148,y+top-rise+rise*Math.sin(m*Math.PI/10));
        art.beam(p(i),p(i+1),.029,trim,.036);
      }
      art.glow(...q.at(u,.152),y+top-.183,.45,1.76);
    }
    for(const z of [.024,.075])sill(.003,.997,h-z-.021,h-z,stone,.077);
    if(k==='bharath'){
      const fascia=walls(art,q.rectangle(0,.174,1.112,.109))[2];
      q.box(0,.174,1.112,.109,.102,y+h-.136,'#69223a');
      facadeMark(fascia,'BHARATH FUNCTION HALL',.5,y+h-.085,1.026,.068,.009,cream);
    }
    if(k==='swetha'||k==='bharath'){
      for(let i=-8;i<=8;i++){
        const base=.374+Math.abs(i%4)*.045;
        art.beam(q.point(i*w*.055,.184,y+h-.154),q.point(i*w*.055,.184,y+base),.006,grey);
        for(let j=0;j<6;j++)q.box(i*w*.055,.186,.019,.023,.023,y+base+.069*j,'#ffd67d','lamp');
      }
    }
    return;
  }
  if(k==='spar'){
    // Value Zone replaced SPAR. A stepped red sign tower frames the glazed entry.
    const red='#c41e32';
    panes(.021,.979,.357,.73,17,'#244051');
    sill(0,1,.735,h-.013,red,.055);
    for(let j=0;j<43;j++){
      const a=.012+.023*j;
      sill(a,a+.003,.74,h-.021,'#971b31',.069);
    }
    sill(.008,.244,.351,h+.079,'#ae1429',.096);
    sill(.01,.239,.435,.655,'#342334',.114);
    facadeMark(f,'BALAJI FAMILY DHABA',.124,y+.542,.882,.082,.127,'#ffdc81',false);
    sill(.266,.968,.356,.404,red,.192);
    for(let j=0;j<=9;j++){
      const a=.254+j*.081;
      sill(a,a+.011,.709,1.036,cream,.077);
    }
    sill(.247,.996,1.038,1.056,cream,.088);
    sill(.448,.802,1.077,h-.015,red,.095);
    facadeMark(f,'VALUE ZONE',.625,y+1.301,1.14,.414,.11,cream);
    return;
  }
  if(k==='kmec'||k==='aurora'){
    // White teaching blocks, with an inset portico and a small identifier.
    const kmec=k==='kmec',rise=(h-.454)/(kmec?1:3),columns=kmec?23:11;
    for(let row=0;row<(kmec?1:3);row++){
      const low=.401+row*rise;
      for(let j=0;j<columns;j++){
        const a=(j+.168)/columns,b=(j+.832)/columns;
        f.panel(a,b,y+low+.041,y+low+rise-.093,glass,'glass',.021);
        for(const t of [a+.24*(b-a),a+.5*(b-a),a+.76*(b-a)])
          f.panel(t-.007/w,t+.007/w,y+low+.042,y+low+rise-.094,silver,'metal',.029);
        sill(a-.008,b+.008,low+rise-.09,low+rise-.067,cream,.059);
      }
    }
    for(const s of [-1,1]){
      for(const u of [.47,.697])q.box(s*u,.199,.09,.119,.302,y+.023,kmec?wine:cream);
      if(!kmec)for(let j=0;j<3;j++)q.box(s*(1.146+j*.39),.097,.083,.207,.306,y+.018,cream);
    }
    if(!kmec)q.box(-1.06,-.478,.762,.511,.102,y+h,'#bd6747');
    q.box(0,.22,1.63,.339,.096,y+.313,cream);
    for(const u of [-.57,-.19,.19,.57])q.box(u,.388,.292,.021,.024,y+.324,'#fae7c4','lamp');
    return;
  }
  const school=k==='jn'||k==='mec'||k==='gyana',hospital=k==='vijaya',arch=k==='anns';
  const accent=k==='gyana'?'#775099':k==='indus'?wine:k==='vision'?jade:k==='mec'?'#f4c450':k==='jn'?pink:k==='narayana'?'#eeca4e':
    k==='sudhir'?wine:k==='tapasya'?grey:k==='avinash'?'#f38428':blue;
  const n=front[k][2]-1;
  for(let i=0;i<n;i++){
    const rise=(h-.431)/n,v=.354+i*rise;
    if(school){
      f.panel(.017,.983,y+v,y+v+rise-.015,'#4f5d5f','glass',.021);
      const bays=Math.ceil(w/.526);
      for(let j=0;j<=bays;j++){
        const t=.025+.95*j/bays;
        sill(t-.012,t+.012,v,v+rise,cream,.091);
      }
      sill(.006,.994,v,v+.079,accent,.099);
      sill(.008,.992,v+.092,v+.109,cream,.102);
    }else{
      panes(.026,.974,v+.053,v+rise-.056,Math.ceil(w/.325),hospital?'#226b8c':glass);
      sill(.013,.987,v+rise-.044,v+rise-.018,accent,.059);
      for(const t of [.017,.983])sill(t-.012,t+.012,v,v+rise,accent,.095);
    }
  }
  if(arch){
    const board='ST ANN’S P.G. COLLEGE FOR WOMEN';
    const len=Math.min(1.345,w*.71);
    q.box(0,canopy-.03,len,.069,.105,y+.315,blue);
    const fascia=walls(art,q.rectangle(0,canopy-.03,len,.069))[2];
    facadeMark(fascia,board,.5,y+.369,len-.082,.061,.013,cream,false);
  }
  if(arch||k==='jn'){
    for(const s of [-1,1]){
      art.cylinder(...q.at(s*.284,.17),.034,.281,y+.031,arch?cream:wine,9);
      q.box(s*.284,.17,.099,.093,.031,y+.277,cream);
    }
    sill(.004,.996,h-.053,h-.023,arch?'#d4c197':wine,.096);
  }
  if(hospital){
    for(const t of [.18,.224,.776,.82])sill(t-.008,t+.008,.362,h-.036,silver,.093);
  }
}

function court(art:SiteArt,k:Key,q:Yard,width:number,d:number){
  // Cinemas share their frontage with small neighbouring shops.
  const half=width*(k==='indra'?.303:.455);
  const w=2*half;
  const gate=Math.min(w*.45,d>1?.84:.47);
  const fence=k==='mec'?'#a4593b':k==='skanda'?'#bc764e':'#d6cdb8';
  art.grade(q.rectangle(0,d/2,w,d),.049,k in halls?'#dacbb6':'#bfbab4');
  const axis=k==='sudhir'?-.31:0;
  art.path([q.at(axis,.006),q.at(axis,d)],gate-.024,.057,k==='skanda'?'#d6ba91':'#e5d7bc');
  // The approach to PMR bends east to meet the end of the access lane.
  if(k==='pmr')art.path([q.at(0,d),[994.346,339.482],[994.554,339.39],[995.24,339.44]],.433,.056,'#e5d7bc');
  else if(k==='anns'){
    // At St Ann's the street bends diagonally past the gate. Splay the
    // apron to meet the near shoulder on both sides of the entrance.
    art.grade([q.at(-.212,d),q.at(.212,d),q.at(.212,d+1.072),q.at(-.212,d+.704)],.044,'#e5d7bc');
  }else {
    // Pave only the clear distance between these courts and their road shoulders.
    const approach:Partial<Record<Key,number>>={
      martVayupuri:0.666,
      martKapra:0.624,
      martBalajiNagar:0.173,
      martMoosapet:0.059,
      martSuchitra:0.115,
      martNagaram:0.253,
      martKukatpally:0.083,
      martChandrayangutta:0.255,
      martKothapet:0.362,
      venkatadri:.55,jn:.468,mec:.799,bharath:.057,colours:.083,pariwaar:.085,vijaya:1.73,
      skanda:.149,suresh:.17,narayana:.093,indra:.281,amberpet:.067,sridevi:.3,spar:.32,
      avinash:.153,festival:.24,siddhartha:2.215,tapasya:2.857,osmania:.201,
      kapra:.698,vision:.176,indus:.479,aurora:1.049,swetha:.202,anr:1.165,kmec:.105,
      ayyappa:.212,ddbank:.085,dyr:.175,gyana:.105,shabari:.068,more:.226,saibaba:.165,
      pulse:.082,jarus:.217,mekala:1.799,pai:.096,
    };
    const run=approach[k];
    const width=k==='siddhartha'||k==='tapasya'?.273:Math.min(.424,gate-.042);
    if(run)art.path([q.at(0,d),q.at(0,d+run)],width,.044,'#e5d7bc');
    if(k==='sudhir')art.path([q.at(axis,d),q.at(axis,d+1.442)],.206,.044,'#e5d7bc');
  }
  const seed=Math.round(width*161);
  for(const s of [-1,1]){
    const x=s*(half-.026);
    const base=q.grade(x,d/2)+.032;
    q.box(x,d/2,.042,d,.113,base,fence);
    q.box(x,d/2,.049,d,.014,base+.113,cream);
    if(d>.5){
      const run=half-gate/2;
      q.box(s*(half-run/2),d-.032,run,.042,.094,q.grade(x,d)+.04,fence);
      for(const u of [half-.029,gate/2+.022]){
        const v=d-.037,y=q.grade(u*s,v);
        q.box(u*s,v,.058,.068,.188,y+.035,fence);
        q.box(u*s,v,.067,.075,.024,y+.223,cream);
        q.box(u*s,v,.048,.05,.033,y+.247,'#ffdda6','lamp');
      }
    }
    const strip=Math.min(.251,w*.139);
    const u=s*(half-.061-strip/2);
    const depth=d>.51?d-.141:d-.061;
    art.grade(q.rectangle(u,depth/2+.032,strip,depth),.063,'#658549');
    for(let j=0;j<Math.floor(depth/.24);j++){
      shrub(art,...q.at(u,.146+j*.24),strip*.385,seed+j+s,true);
    }
    if(d>.59&&w>1.5&&!(k==='martSuchitra'&&s>0)&&k!=='martKapra'&&k!=='martMoosapet'&&k!=='martVayupuri'){
      gardenTree(art,...q.at(u,d-.229),k==='mec'?1.14:.763,seed+s,k==='mec'||k==='skanda'||k==='aurora'||k==='kmec'?'palm':'shade');
    }
  }
  if(d>.74){
    const car=w>1.97&&d>1.12,pitch=car?.257:.129;
    const n=Math.min(8,Math.floor((half-gate/2-.371)/pitch));
    const v=d-.15-(car?.208:.103);
    for(const s of [-1,1])for(let j=0;j<n;j++){
      const u=s*(gate/2+.046+pitch*(j+.5));
      art.path([q.at(u-s*pitch*.5,v-.208),q.at(u-s*pitch*.5,v+.208)],.012,.063,cream);
      art.parkVehicle(car?'car':'scooter',...q.at(u,v),q.turn+Math.PI/2,car?.413:.174,.073,[wine,grey,cream,blue][(j+seed+s)%4]);
    }
  }
  if(k==='mekala'){
    const v=d-.046;
    for(const side of [-1,1]){
      const u=(gate*.5+.052)*side,base=q.grade(u,v);
      q.box(u,v,.102,.103,.433,base+.041,'#c7a363');
      q.box(u,v,.129,.139,.047,base+.459,gold);
      art.dome(...q.at(u,v),.063,.127,base+.495,gold);
    }
    q.box(0,v,gate+.118,.078,.043,q.grade(0,v)+.417,cream);
  }
  if(k==='mec'||k==='amberpet'){
    const u=gate/2+.022,v=d-.037,y=q.grade(0,v);
    for(const s of [-1,1])q.box(u*s,v,.059,.07,.221,y+.243,fence);
    q.box(0,v,.118+2*u,.074,.121,y+.459,k==='mec'?'#933428':blue);
    facadeMark(walls(art,q.rectangle(0,v,.118+2*u,.074))[2],k==='mec'?'MATRUSRI ENGINEERING COLLEGE':'AMBERPET POLICE STATION',.5,y+.52,2*u,.047,.012,cream,false);
  }
  art.glow(...q.at(0,.138),q.grade(0,.138)+.22,1.37,2.37);
}

// The original Matrusri outline spans both sides of an internal lane.
function northWing(art:SiteArt){
  const block:Ring=[[451.63,518.18],[451.5,522.42],[456.45,522.42],[456.73,519.23],[454.53,518.18]];
  const y=art.floor(454,521);
  art.prism(block,y-.08,1.68,'#edbe52','#c9c3b4');
  roofEdge(art,block,y+1.632,cream,.055);
  for(const [i,f] of walls(art,block).entries()){
    for(let j=0;j<4;j++){
      const v=y+j*.387;
      if(i===1)f.ledge(.004,.996,v+.054,v+.119,.073,cream);
      const n=Math.ceil(f.length/.339);
      for(let m=0;m<n;m++)f.panel((m+.138)/n,(m+.862)/n,v+.151,v+.34,glass,'glass');
    }
  }
  art.grade([[451.56,522.42],[456.42,522.42],[456.42,523.088],[451.56,523.088]],.048,'#769456');
  art.path([[454,522.42],[454,523.5]],.442,.071,'#d9c8b8');
  for(const x of [451.92,452.71,455.28,456.07])gardenTree(art,x,522.795,.74,Math.round(x*42));
}

function* districtBuilding(art:SiteArt,k:Key){
  districtGrounds(art,margins[k]);
  yield;
  const [edge,d,levels]=front[k];
  const ring=survey[k] as Ring;
  const {center,footprintHeights:[h]}=eastDistrict[k];
  const y=art.floor(...center)+.052,base=Math.min(y,...ring.map(p=>art.floor(...p)))-.08;
  const paint=k==='gyana'?'#9469af':k==='mec'?'#f5cd64':k==='jn'?'#ef9985':k==='narayana'?'#ebcb76':k==='skanda'?'#e1b174':k in cinema?'#cfbfac':cream;
  art.prism(ring,base,h+y-base,paint,'#bcb6ab');
  roofEdge(art,ring,y+h+.028,paint,.048);
  const faces=walls(art,ring),f=faces[edge];
  for(const [i,g] of faces.entries()){
    if(i===edge||g.length<.27)continue;
    if(levels===1){
      const count=Math.ceil(g.length/.621);
      for(let j=0;j<count;j++){
        const t=(j+.5)/count;
        g.ledge(t-.026/count,t+.026/count,y+.034,y+h-.058,.029,k==='skanda'?wine:cream);
        g.panel(t-.19/count,t+.19/count,y+h-.31,y+h-.207,glass,'glass');
      }
      g.ledge(0,1,y+h-.098,y+h-.064,.033,k==='skanda'?cream:grey);
    }else{
      const count=Math.ceil(g.length/.432);
      for(let j=0;j<levels;j++){
        const v=y+(j+.239)*h/levels;
        for(let m=0;m<count;m++){
          const a=(m+.145)/count,b=(m+.855)/count;
          g.panel(a,b,v,v+.174,glass,'glass');
          g.panel(a,b,v+.132,v+.151,silver,'metal',.024);
        }
        g.ledge(.01,.99,v+.179,v+.199,.041,paint);
      }
    }
  }
  yield;
  const [x,,z]=f.point(.5,y);
  const q=yard(art,x,z,Math.atan2(-f.nx,f.nz));
  if(k!=='skanda'&&k!=='ayyappa'&&k!=='saibaba'){
    const v=k==='festival'?-.534:Math.min(-.283,-f.length*.125);
    q.box(0,v,.354,.219,.122,y+h,grey);
    for(let j=-2;j<=2;j++)q.box(j*.062,v,.041,.199,.021,y+h+.122,silver);
    if(levels>1&&k!=='siddhartha'&&k!=='jn'&&k!=='indus'){
      art.cylinder(...q.at(.343,v),.086,.148,y+h,navy,10);
      art.cylinder(...q.at(.343,v),.095,.016,y+h+.148,silver,10);
    }
  }
  street(art,k,f,q,y,h);
  yield;
  court(art,k,q,f.length,d);
  if(k==='mec'){
    yield;
    northWing(art);
  }
}

export const eastDistrictBuilders=Object.fromEntries((Object.keys(eastDistrict) as Key[]).map(k=>[
  `ecil-area:ed-${k}`,(art:SiteArt)=>districtBuilding(art,k),
]));
