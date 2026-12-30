import {cityPlazaRing} from './abids-footprints';
import {facadeMark, walls, roofEdge, type Wall} from './hitec-facade';
import {motorbike, yard} from './heritage-district-kit';
import type {SiteArt} from './site-model-kit';

const pearl='#f4e8cb', iron='#344148', glass='#254856', red='#a22532';

// Street View, April 2026. Read the elevation from left to right from
// the road regardless of the winding of the cadastral polygon.
export function abidsFront(face:Wall,index:number,base:number,h:number){
  const {art,length}=face;
  const t=(s:number)=>face.textDirection>0?s:1-s;
  const band=(a:number,b:number,y:number,z:number,color:string,out=.035)=>{
    face.ledge(Math.min(t(a),t(b)),Math.max(t(a),t(b)),base+y*h,base+z*h,out,color);
  };
  const sign=(s:string,x:number,y:number,w:number,height:number,color:string,out=.081)=>{
    facadeMark(face,s,t(x),base+y*h,length*w,h*height,out,color);
  };
  const shop=(a:number,b:number,paint:string,shutter=false)=>{
    band(a,b,.003,.225,shutter?'#807568':glass,.023);
    band(a,b,.216,.31,paint,.066);
    band(a,b,.306,.320,pearl,.085);
    if(!shutter&&index!==0&&index!==5&&index!==9){
      band(a+.003,b-.003,.182,.206,paint,.135);
      for(let j=0;j<6;j++){
        const x=a+(j+.15)*(b-a)/6;
        band(x,x+(b-a)*.057,.181,.207,pearl,.137);
      }
    }
    band(a,a+.012,.006,.308,iron,.061);
    if(shutter){
      for(let j=1;j<10;j++)band(a+.012,b,.021*j,.021*j+.005,'#514b48',.032);
    }else{
      for(const s of [.29,.68])band(a+(b-a)*s,a+(b-a)*s+.008,.012,.214,pearl,.036);
      band(a+.014,b-.01,.028,.073,'#b98660',.038);
      band(a+.014,b-.01,.201,.21,'#fff2ba',.041);
    }
  };
  band(0,1,.32,.993,'#d8c8a7',.018);
  if(index>2&&index!==5&&index!==12){
    const n=Math.max(2,Math.round(length/.28));
    for(let i=0;i<n;i++){
      band((i+.07)/n,(i+.93)/n,.779,.938,glass,.028);
      if(index!==9)band((i+.07)/n,(i+.93)/n,.413,.622,glass,.028);
    }
    band(0,1,.947,.968,pearl,.066);
  }
  // Stepped ivory and brass screens and the lower Nilufar/LJ wing.
  if(index===0){
    const gold='#d5b578';
    shop(0,.34,pearl);shop(.34,.66,gold);shop(.66,1,gold);
    band(0,.34,.31,.72,'#d4bd93',.056);
    band(.34,1,.31,1.046,gold,.064);
    band(0,.34,.72,.994,'#dfd5bb',.034);
    band(.35,1,.58,.707,pearl,.067);
    for(let j=0;j<6;j++)band(.375+j*.103,.434+j*.103,.589,.686,'#507270',.071);
    for(const [a,b,low,high] of [[.344,.995,.72,1.03],[.344,.995,.321,.565],[0,.333,.33,.707]]){
      const n=Math.round((b-a)*length/.026);
      for(let j=0;j<n;j++){
        const x=a+j*(b-a)/n;
        band(x,x+.004,low,high,'#e8d6a7',.077);
      }
      band(a,b,high,high+.022,pearl,.094);
      for(const x of [a,b-.014])band(x,x+.014,low,high,pearl,.092);
    }
    band(.396,.949,.791,.963,pearl,.094);
    sign('CHERMA’S',.672,.877,.48,.117,red,.109);
    band(.414,.928,.39,.525,pearl,.094);
    sign('చెర్మాస్',.55,.459,.196,.078,red,.109);
    sign('چرماز',.805,.459,.158,.077,red,.109);
    band(.013,.327,.428,.657,pearl,.094);
    sign('CHERMA’S',.17,.604,.292,.089,red,.107);
    sign('NILUFER  LJ',.17,.501,.292,.069,'#196542',.107);
    for(let j=0;j<3;j++)band(.34,.675,-.035+j*.027,-.008+j*.027,'#b6a58d',.166-j*.041);
  }else if(index===5){
    // A recessed arcade, patterned screens and projecting glass bow.
    shop(0,.19,iron,true);shop(.19,.382,pearl,true);shop(.382,.553,'#9b4941');
    shop(.553,.789,iron);shop(.789,1,'#563733');
    band(0,.19,.32,.74,'#413b38');band(.19,.382,.32,.82,'#c8b599');
    for(let i=0;i<10;i++)band(.20+i*.018,.205+i*.018,.38,.81,pearl,.049);
    sign('NISA',.095,.26,.149,.066,pearl);
    sign('NAZAKAT',.285,.35,.172,.055,'#422c24');
    band(.382,1,.322,.958,'#343f47');
    for(let i=0;i<5;i++)band(.39+i*.12,.493+i*.12,.353,.864,glass,.049);
    for(const x of [.385,.539,.785,.974])band(x,x+.021,.32,.929,'#bc7959',.065);
    for(let i=0;i<9;i++){
      const x=.552+i*.026;
      const relief=.072+.10*Math.sin((i+.5)*Math.PI/9);
      band(x,x+.026,.315,.933,'#496671',relief);
      band(x,x+.003,.315,.934,'#94a6a7',relief+.006);
      for(const y of [.49,.66,.826])band(x,x+.026,y,y+.007,iron,relief+.007);
    }
    band(.54,.799,.286,.308,'#ba5142',.18);
    band(.787,1,.927,.947,'#ae6845',.18);
    band(.541,.79,.31,.395,'#a4a397',.184);
    sign('SANALI MALL',.665,.354,.218,.046,'#962633',.201);
    band(.561,.773,.01,.236,'#1d242a',.048);
    for(const l of [.54,.60,.737,.797]){
      const a=face.point(t(l),base+h*.097,.241),b=face.point(t(l),base+h*.16,.118);
      art.beam(a,b,.011,iron);
      for(const q of [a,b])art.beam(q,[q[0],q[1]-.082,q[2]],.01,iron);
    }
    for(let i=0;i<6;i++){
      const low=.012+i*.014;
      for(const l of [.539,.736])band(l,l+.062,low,low+.014,'#c3ae92',.249-i*.026);
    }
    // A second sign over the lower hall behind the pair of stair rails.
    sign('SANALI',.668,.151,.102,.036,pearl,.079);
    band(.398,.539,.222,.296,'#f0d7ae',.103);
    sign('KUSUM',.47,.259,.122,.043,red,.113);
    sign('Heritage Collection',.898,.257,.192,.044,'#ffe4aa');
    for(const l of [.014,.213])for(let j=0;j<7;j++){
      const x=l+j*.023;
      band(x,x+.005,.373,.717,'#ddbf83',.059);
    }
  }else if(index===12){
    // Kakaji's full-width entrance sits beneath a rose portal and a
    // tall window. Leave the adjacent vendor pitch clear of the treads.
    band(0,1,0,.99,'#d4bfa2',.038);
    band(.067,.946,.03,.579,'#463233',.043);
    band(.182,.862,.038,.462,'#646264',.054);
    for(let i=0;i<12;i++)band(.183,.861,.044+i*.032,.048+i*.032,'#939190',.06);
    band(.198,.82,.711,.91,'#485360',.065);
    for(let i=0;i<6;i++)band(.2+i*.122,.209+i*.122,.71,.91,'#c7bdac',.072);
    band(.022,.109,.01,.686,'#972840',.135);
    band(.016,.986,.511,.685,'#aa3646',.132);
    sign('Kakaji',.247,.601,.365,.088,'#ffdb9a',.15);
    sign('WEDDING MALL',.696,.597,.463,.051,'#ffdea6',.15);
    for(let i=0;i<6;i++)sign('KAKAJI'[i],.065,.459-i*.073,.054,.054,pearl,.144);
    for(let i=0;i<7;i++)band(.19+i*.105,.219+i*.105,.486,.499,'#ffe6a0',.129);
    for(let i=0;i<4;i++)band(.138,.932,.006,.025+i*.017,'#b7a99a',.231-i*.038);
  }else if(index===9){
    shop(.01,.278,'#453d39');shop(.278,.585,pearl);shop(.585,.91,'#f3eee4');shop(.91,.999,red,true);
    band(0,1,.31,.76,'#ac9f88');
    band(0,1,.324,.395,pearl,.079);
    band(.02,.98,.407,.547,iron,.055);
    for(let i=0;i<16;i++)band(.026+i*.06,.035+i*.06,.402,.549,'#748180',.064);
    band(.01,.97,.553,.747,'#e2ddcb',.079);
    band(.005,.99,.744,.759,iron,.091);
    band(.01,.276,.216,.308,'#333635',.08);
    sign('VAN HEUSEN',.143,.266,.24,.069,pearl,.089);
    sign('Allen Solly',.433,.265,.249,.065,iron,.075);
    for(let i=0;i<24;i++)band(.588+i*.013,.592+i*.013,.216,.309,'#ccc4ba',.071);
    band(.583,.91,.296,.31,'#b61120',.076);
    sign('Bata',.749,.263,.254,.068,'#b61120',.082);
    for(const l of [.034,.298,.625,.803])for(let j=0;j<4;j++){
      const x=l+j*.023;
      band(x,x+.016,.077,.098,j%2?'#b34b34':'#f1c47c',.056);
    }
    sign('J&K Bank',.34,.659,.25,.151,iron,.088);
    sign('AHUJA',.818,.666,.174,.06,'#275180',.093);
    sign('MUSICAL MART',.818,.607,.156,.034,'#294864',.093);
  }else{
    const count=Math.max(1,Math.round(length/.67));
    const colors=['#925043','#355964','#b17c42','#556950','#743d51'];
    for(let i=0;i<count;i++)shop(i/count,(i+1)/count,colors[(index+i)%5],(index+i)%4===0);
    if(index===10){
      band(.54,1,.26,.76,'#324b2b',.076);
      sign('Swiss Castle',.77,.516,.393,.413,pearl,.092);
      band(.03,.52,.28,.498,'#8f3930',.074);
      sign('MODERN',.275,.39,.44,.076,pearl);
    }else if(index===2||index===1){
      for(let i=0;i<6;i++){
        const x=.015+i*.164;
        band(x,x+.126,.323,.946,'#4b5052',.04);
        band(x,x+.019,.323,.966,pearl,.087);
      }
      for(let i=0;i<4;i++)band(.005,.995,.32+i*.16,.346+i*.16,pearl,.10);
      if(index===2){
        band(.45,1,.31,.405,'#403431',.104);
        sign('VINEETH JEWELLERS',.725,.357,.502,.055,'#fff4cf',.118);
        sign('SHIV',.25,.26,.38,.069,pearl);
      }
    }else if(index===7){
      band(.019,.979,.33,.846,'#bdb19d',.053);
      sign('KUSUM',.5,.565,.78,.144,'#952d38');
    }
  }
  const [x,,z]=face.point(.5,base,.205);
  art.glow(x,z,base+.24,1.23,3.1);
}

// These are props for the existing book pitches. Keep the front of the mats
// exposed and the school gates, Sunday stalls and both walking lanes free.
function booksellerShade(art:SiteArt,z:number){
  const y=art.floor(120.41,z)+.098;
  for(const side of [-1,1]){
    const end=z+side*.299;
    art.box(120.54,end,.014,.014,.484,y,iron);
    art.beam([120.54,y+.324,end],[120.278,y+.44,end],.011,iron);
    art.beam([120.54,y+.481,end],[120.137,y+.416,end],.012,iron);
  }
  // The little blue tarpaulins sag between the brackets. A turned hem
  // and short, folded valance pick up sunlight along the street edge.
  for(let i=0;i<6;i++){
    const a=z+(i-3)*.105,b=a+.105;
    const drop=(j:number)=>y+.421-.021*Math.sin(j*Math.PI/6);
    const u=drop(i),v=drop(i+1);
    art.surface([[120.55,y+.489,a],[120.138,u,a],[120.138,v,b],[120.55,y+.489,b]],
      i%3===1?'#368bb3':'#287dab');
    art.surface([[120.138,u,a],[120.138,u-.027,a],[120.138,v-.027,b],[120.138,v,b]],'#1a5b83');
    art.beam([120.138,u-.027,a],[120.138,v-.027,b],.006,'#97c9ce');
  }
}

function bookTrolley(art:SiteArt){
  const x=120.42,z=137.9,y=art.floor(x,z)+.095;
  const paint='#26736a';
  art.box(x,z,.15,.252,.018,y+.075,paint);
  art.box(x,z-.043,.166,.018,.017,y+.039,iron);
  art.box(x,z-.043,.105,.022,.021,y+.055,iron);
  for(const side of [-1,1]){
    const u=x+side*.083;
    art.box(x+side*.068,z,.012,.252,.039,y+.093,paint);
    art.beam([x+side*.067,y+.084,z+.108],[x+side*.067,y+.176,z+.179],.012,iron);
    art.box(x+side*.056,z+.098,.014,.014,.075,y,iron);
    // Face-on tyres with inset steel hubs, built straight into the site batch.
    for(const [r,offset,tint] of [[.047,0,iron],[.031,.002,'#adad9d'],[.012,.004,paint]] as const){
      const disk=u+side*offset;
      art.surface(Array.from({length:10},(_,i):[number,number,number]=>{
        const a=i*Math.PI/5;
        return [disk,y+.047+r*Math.cos(a),z-.043+r*Math.sin(a)];
      }),tint);
    }
  }
  art.box(x,z+.179,.147,.014,.014,y+.17,'#946239');
  // Cross-tied bundles with faded paper edges and a magazine on top.
  for(const [i,v] of [-.062,.054].entries()){
    const h=i?.109:.074;
    art.box(x,z+v,.118,.101,h,y+.093,pearl);
    art.box(x,z+v,.119,.102,.006,y+.093+h,i?red:'#e4a93b');
    art.box(x,z+v,.121,.008,h+.009,y+.093,'#92674a');
    art.box(x,z+v,.008,.104,h+.01,y+.093,'#92674a');
  }
}

function sellersSeat(art:SiteArt,z:number,width:number){
  const x=120.427,y=art.floor(x,z)+.094;
  for(const side of [-1,1]){
    const v=z+side*(width/2-.022);
    for(const dir of [-1,1]){
      art.beam([x+dir*.044,y,v],[x-dir*.043,y+.082,v+dir*.013],.011,iron);
    }
  }
  for(let i=-1;i<=1;i++)art.box(x+i*.033,z,.03,width,.013,y+.081,i?'#93512f':'#c47d44');
}


// The recessed centre stair divides the copper-framed bays. The upper
// restaurant is on the same frontage, above the salon and fabric shops.
function cityPlaza(art:SiteArt){
  const p=cityPlazaRing;
  const levels=p.map(q=>art.floor(...q)),y=Math.max(...levels)+.079;
  const bottom=Math.min(...levels)-.04;
  art.prism(p,bottom,y+1.62-bottom,'#c0ab92','#e2d2b6',[],'architectural');
  roofEdge(art,p,y+1.62,pearl,.047);
  const faces=walls(art,p);
  for(const edge of [faces[0],faces[2],faces[3]]){
    const count=Math.max(3,Math.floor(edge.length/.42));
    for(let j=0;j<4;j++){
      const h=y+j*.40;
      edge.ledge(0,1,h+.33,h+.369,.031,pearl);
      for(let i=0;i<count;i++){
        edge.panel((i+.21)/count,(i+.83)/count,h+.116,h+.31,glass,'glass',.014);
        if((i+j)%5===1)edge.panel((i+.21)/count,(i+.83)/count,h+.116,h+.31,'#ffe1a3','window-light',.018);
      }
    }
  }
  const face=faces[1],copper='#bb773f',cream='#fff4d8';
  const band=(l:number,r:number,lo:number,hi:number,out:number,color:string)=>
    face.ledge(1-r,1-l,y+lo,y+hi,out,color);
  const mark=(text:string,t:number,h:number,w:number,height:number,ink:string,out=.115)=>
    facadeMark(face,text,1-t,y+h,w,height,out,ink);
  band(0,1,.01,1.624,.012,'#292c31');
  for(const level of [.1,.49,.89,1.23]){
    band(.025,.975,level,level+.285,.027,glass);
    for(let i=1;i<12;i++)band(i/12-.004,i/12+.004,level,level+.285,.04,'#a79585');
    band(.01,.99,level+.286,level+.32,.063,pearl);
  }
  for(const x of [.01,.383,.578,.94])band(x,x+.037,.064,.934,.08,copper);
  for(const l of [.01,.578])band(l,l+.397,.898,.941,.082,copper);
  band(.39,.599,.09,1.24,.048,'#252833');
  for(const level of [.492,.89])for(let j=0;j<3;j++)
    band(.409,.59,level+j*.035,level+j*.035+.008,.093,'#95765d');
  for(let i=0;i<6;i++)band(.053,.569,.004,.026+i*.017,.242-i*.025,'#a39183');
  for(const t of [.056,.378,.565]){
    const point=(u:number,v:number)=>face.point(1-t,y+v,u);
    art.beam(point(.236,.113),point(.095,.214),.012,iron);
    for(const u of [.236,.095])art.beam(point(u,.02),point(u,u>.2?.113:.214),.011,iron);
  }
  band(.05,.379,.112,.332,.064,'#848587');
  for(let i=1;i<10;i++)band(.05,.379,.113+i*.021,.117+i*.021,.067,'#595b5e');
  band(.05,.379,.35,.771,.088,cream);
  for(let j=0;j<5;j++)band(.057,.37,.41+j*.07,.413+j*.07,.09,'#d7c6b2');
  band(.4,.593,.334,.423,.10,'#dfcbb2');
  mark('CITY PLAZA',.496,.378,.183,.026,iron);
  band(.617,.94,.341,.437,.104,'#972438');
  mark('Clovia',.778,.396,.261,.074,cream);
  band(.61,.98,.948,1.053,.107,iron);
  mark('essensuals',.795,.997,.324,.072,cream);
  band(.005,.716,1.207,1.326,.113,'#273337');
  // The crowned lockup needs a taller centre panel between the fins.
  band(.145,.575,1.207,1.518,.113,'#273337');
  mark('BARBEQUE NATION',.36,1.36,.40,.272,'#ff8035',.128);
  band(.726,1,1.209,1.62,.078,'#966945');
  mark('CITY',.865,1.475,.193,.063,cream);
  mark('PLAZA',.865,1.386,.217,.064,cream);
  for(let i=0;i<14;i++)band(i*.05,i*.05+.009,i>=3&&i<=11?1.52:1.335,1.615,.074,'#e8e2d4');
  const [x,,z]=face.point(.5,y,.29);
  art.glow(x,z,y+.27,1.4,3);
  art.grade([[117.25,140.16],[117.96,140.12],[117.975,141.145],[117.33,141.21]],.081,'#c2ab94');
  for(let j=0;j<6;j++)art.path([[117.55,140.23+j*.156],[117.945,140.186+j*.156]],.013,.085,'#e8d7c1');
}

export function abidsWalk(art:SiteArt){
  cityPlaza(art);
  for(const z of [132.01,136.93])booksellerShade(art,z);
  bookTrolley(art);
  sellersSeat(art,132.51,.112);
  sellersSeat(art,137.64,.112);
  sellersSeat(art,139.27,.353);
  const paving='#c6ad8e';
  // Broad stone slabs along the school wall. Break at the side street
  // and leave the pedestrian aisles between sellers and the kerb clear.
  for(const [lo,hi] of [[129.75,133.19],[133.91,139.87]]){
    art.grade([[119.29,lo],[120.66,lo],[120.66,hi],[119.29,hi]],.089,paving);
    const n=Math.ceil((hi-lo)/.23);
    for(let i=0;i<n;i++){
      const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n;
      art.grade([[119.307,a],[119.41,a],[119.41,b],[119.307,b]],.094,i%2?'#c59646':iron);
      art.path([[119.41,a],[120.64,a]],.009,.092,'#947e6b');
    }
    for(const x of [119.45,119.71,119.95,120.22,120.46])art.path([[x,lo],[x,hi]],.008,.093,'#a08c77');
  }
  // The shallow tiled apron follows the angled Sanali elevation.
  art.grade([[117.736,131.705],[118.008,131.683],[118.065,134.12],[117.899,134.132]],.078,'#c6af94');
  for(let j=0;j<11;j++){
    const z=131.827+j*.21;
    art.path([[117.75+j*.015,z],[118.004+j*.005,z-.018]],.022,.083,j%2?'#a17a6a':'#dfc5a0');
  }
  // The opposite retail apron runs behind the book displays on the Bata side.
  art.grade([[117.025,136.39],[118.09,136.39],[118.09,139.09],[117.025,139.09]],.083,'#b4a18c');
  for(let i=0;i<12;i++)art.path([[117.035,136.44+i*.23],[118.09,136.44+i*.23]],.009,.086,'#786c5f');
  for(const [x,z] of [[117.29,136.81],[117.29,137.94],[117.29,138.92]])art.path([[x,z],[x+.76,z]],.01,.087,pearl);
  for(let i=0;i<4;i++)motorbike(art,[119.80+i*.046,128.22+i*.138],1.22,['#7a3c32',iron,'#495c75','#a5a196'][i],.096);
  for(const [x,z,height] of [[120.53,129.75,1.33],[120.5,132.91,1.62],[120.52,134.86,1.15],[120.57,137.42,1.41],
    [120.51,139.87,1.67],[120.49,141.88,1.57],[117.82,139.01,1.32]]){
    art.tree(x,z,height,z>137?'#4c7448':'#3e7046',false,'canopy');
    const y=art.floor(x,z),s=height*.21;
    // Irregular secondary crowns keep the trunks and readers visible.
    for(const side of [-1,1]){
      art.rock(x-s*.46,s*side+z,s,height*.32,y+height*(side===1?.52:.43),
        side===1?'#497636':'#345f42',z,'canopy');
    }
    art.cylinder(x,z,.097,.158,y-.038,iron,8);
    art.cylinder(x,z,.078,.015,y+.119,'#705038',8);
  }
  art.path([[120.63,136],[121.01,136]],.645,.093,paving);
  art.path([[120.66,131.06],[121.03,131.06]],.581,.095,paving);
  // The street-side return is a plaster wall with faded billposters.
  for(const [lo,hi] of [[129.86,130.46],[131.64,133.17],[133.88,135.46],[136.51,138.52]]){
    const wall=yard(art,120.67,(lo+hi)/2,-Math.PI/2),y=wall.grade(0,0);
    wall.box(0,0,hi-lo,.043,.364,y,'#a85140');
    wall.box(0,0,hi-lo,.062,.028,y+.362,'#ebdbab');
    for(let i=0;i<Math.floor((hi-lo)/.186);i++){
      const d=(hi-lo)*.5-.1-i*.186;
      wall.box(d,-.026,.16,.012,.175,y+.15,i%3===1?'#dbc06b':'#e1d4b9');
      wall.box(d,-.036,.14,.012,.034,y+.267,i%2?red:iron);
      for(let j=0;j<3;j++)wall.box(d,-.035,.122-j*.018,.012,.009,y+.177+.022*j,iron);
    }
  }
  // Western-facing masonry school portal, beyond the last stall.
  const q=yard(art,120.66,141,-Math.PI/2),y=q.grade(0,0);
  for(const side of [-1,1]){
    q.box(side*.455,0,.115,.146,.653,y-.012,'#635f56');
    q.box(side*.455,0,.158,.178,.047,y+.61,pearl);
    q.box(side*.455,0,.119,.131,.062,y+.657,iron);
    art.beam(q.point(side*.415,0,y+.558),q.point(0,0,y+.782),.04,pearl);
    for(let i=0;i<9;i++)q.box(side*(i+.48)*.044,0,.021,.03,.282,y+.033,iron);
  }
  q.box(0,0,.842,.107,.102,y+.435,iron);
  q.box(0,0,.934,.149,.033,y+.537,pearl);
  const gate=walls(art,q.rectangle(0,0,.842,.108)).find(face=>face.nx<-.98)!;
  facadeMark(gate,'ST. GEORGE’S GRAMMAR SCHOOL',.5,y+.49,.77,.064,.01,pearl);
  art.grade([[119.45,140.49],[122.67,140.49],[122.67,141.52],[119.45,141.52]],.069,'#bcaa93');
  const arch=yard(art,120.71,131.06,-Math.PI/2),base=arch.grade(0,0);
  for(const side of [-1,1]){
    arch.box(.463*side,0,.119,.172,.561,base,'#aa5043');
    arch.box(.463*side,0,.17,.205,.035,base+.548,pearl);
    for(let i=0;i<6;i++){
      const p=(j:number)=>arch.point(.473*side*Math.cos(j*Math.PI/12),0,base+.564+.17*Math.sin(j*Math.PI/12));
      art.beam(p(i),p(i+1),.053,pearl,.1);
    }
  }
  arch.box(0,0,.933,.149,.112,base+.446,iron);
}
