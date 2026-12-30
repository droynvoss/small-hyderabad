import {facadeMark,roofEdge,walls} from './hitec-facade';
import {motorbike,yard,type Yard} from './heritage-district-kit';
import type {Ring,SiteArt} from './site-model-kit';

const ivory='#fff1cd',brass='#e6b045',iron='#293743',blue='#1665a0',lamp='#ffe69c';

// The two halls have different street axes and forecourts. All canopy and
// sign measurements below are relative to the public side of each auditorium.
function compound(art:SiteArt,lot:Ring,shell:Ring,front:number,opening:[number,number],konark:boolean){
  art.grade(lot,.025,konark?'#c9ab86':'#c5b8a8',[shell]);
  for(const [i,[x,z]] of lot.entries()){
    const [u,v]=lot[(i+1)%lot.length],dx=u-x,dz=v-z,turn=Math.atan2(dz,dx),length=Math.hypot(dx,dz);
    const q=yard(art,x,z,turn);
    for(const [start,end] of i===front?[[0,opening[0]],[opening[1],length]]:[[0,length]]){
      const count=Math.ceil((end-start)/.64);
      for(let j=0;j<count;j++){
        const w=(end-start)/count,t=start+w*(j+.5),y=q.grade(t,0);
        q.box(t,0,w,.044,.065,y,ivory);
        q.box(t-w/2,0,.052,.055,.203,y,konark?'#935439':blue);
        if(i!==front){q.box(t,0,w,.035,.093,y+.064,'#bfae97');continue;}
        q.box(t,0,w,.022,.019,y+.17,iron);
        for(let n=0;n<8;n++){
          const r=t+w*((n+.5)/8-.5);
          q.box(r,0,.012,.013,.133,y+.065,iron);
          if(konark)q.box(r,0,.016,.017,.02,y+.196,brass);
        }
      }
    }
    if(i===front)for(const t of opening){
      const y=q.grade(t,0);
      q.box(t,0,.095,.095,.26,y,ivory);
      q.box(t,0,.099,.098,.04,y+.26,lamp,'lamp');
    }
  }
}

function lobby(art:SiteArt,q:Yard,y:number,trim:string){
  for(let j=0;j<3;j++)q.box(0,.31-.05*j,2.73,.62-.1*j,.032,y+.025+j*.032,ivory);
  for(let i=-4;i<=4;i++){
    const u=i*.29;
    q.box(u,.043,.274,.072,.343,y+.12,'#193949','glass');
    q.box(u-.142,.095,.022,.046,.349,y+.12,trim);
    q.box(u,.092,.265,.019,.047,y+.382,'#dfa055','window-light');
    q.box(u,.107,.012,.02,.071,y+.218,ivory);
  }
  q.box(0,.274,2.95,.56,.079,y+.46,trim);
  q.box(0,.556,2.934,.013,.014,y+.469,lamp,'lamp');
  for(let i=-5;i<=5;i++)q.box(i*.255,.397,.052,.052,.013,y+.448,lamp,'lamp');
  for(const u of [-1.29,1.29])q.box(u,.438,.059,.057,.345,y+.118,trim);
  for(const side of [-1,1]){
    const u=side*.432;
    for(let i=0;i<4;i++){
      const v=.682+.202*i;
      q.box(u,v,.024,.024,.114,q.grade(u,v)+.026,iron);
    }
    q.box(u,.991,.016,.628,.016,q.grade(u,.991)+.134,trim);
    art.uplight(...q.at(side*1.21,.68),1.55,3.7);
  }
}

function ticketWindow(art:SiteArt,q:Yard,u:number,v:number,trim:string){
  const y=q.grade(u,v)+.024;
  q.box(u,v,.599,.303,.34,y,ivory);
  for(const x of [u-.133,u+.133]){
    q.box(x,v+.157,.211,.022,.121,y+.127,iron,'glass');
    q.box(x,v+.18,.231,.076,.021,y+.116,trim);
    for(let i=-2;i<=2;i++)q.box(x+i*.039,v+.176,.009,.009,.101,y+.137,brass);
  }
  q.box(u,v,.659,.418,.101,y+.266,trim);
  facadeMark(walls(art,q.rectangle(u,v,.659,.418))[2],'TICKETS',.5,y+.318,.44,.061,.009,ivory);
}

function roof(art:SiteArt,q:Yard,ring:Ring,y:number,trim:string){
  roofEdge(art,ring,y+.012,trim,.055);
  for(const u of [-.762,.762]){
    q.box(u,-2.28,1.367,2.81,.054,y,'#b4b4a9');
    for(let i=-4;i<=4;i++)q.box(u+i*.149,-2.28,.017,2.82,.014,y+.053,'#dcd6c9');
  }
  for(const u of [-.84,.84]){
    q.box(u,-.59,.621,.362,.128,y,'#989895');
    for(const t of [-.145,.145]){
      art.cylinder(...q.at(u+t,-.59),.122,.017,y+.128,iron,12);
      for(let i=-2;i<=2;i++)q.box(u+t+i*.036,-.59,.009,.18,.013,y+.145,'#afbdbd');
    }
  }
}

export function* konarkCinema(art:SiteArt,ring:Ring){
  const q=yard(art,632.725,413.265,-1.5405),y=q.grade(0,0),brown='#603629';
  const lot:Ring=[[627.94,411.42],[630.46,411.42],[630.46,410.28],[634.63,410.28],
    [634.63,414.318],[632.78,414.318],[632.75,414.851],[632.33,414.85],[627.94,414.408]];
  compound(art,lot,ring,3,[2.29,3.73],true);
  art.prism(ring,y-.096,1.436,'#b89b7d','#cbbdae');
  roof(art,q,ring,y+1.34,brown);
  yield;
  lobby(art,q,y,brown);
  q.box(0,.044,2.952,.126,.849,y+.54,brown);
  for(let i=-17;i<=17;i++)q.box(i*.083,.11,.022,.022,.769,y+.586,'#936335');
  q.box(0,.146,2.791,.072,.396,y+.827,'#f1d19a');
  const header=walls(art,q.rectangle(0,.146,2.791,.072))[2];
  facadeMark(header,'KONARK',.545,y+1.03,1.598,.273,.012,'#b91d20',false);
  facadeMark(header,'70mm',.139,y+.991,.475,.109,.014,'#a11b1e',false);
  facadeMark(header,'ASIAN CINEMAS',.884,y+1.038,.522,.232,.015,'#253273');
  for(const h of [.558,.794,1.248,1.367])q.box(0,.162,2.947,.086,.027,y+h,brass);
  for(let i=-8;i<=8;i++)q.box(.165*i,.164,.049,.055,.029,y+1.301,lamp,'lamp');
  const top=walls(art,q.rectangle(0,.052,2.88,.15))[2];
  facadeMark(top,'కోణార్క్',.5,y+.681,.891,.178,.012,ivory);
  for(let i=-3;i<=3;i++){
    q.box(.415*i,-.175,.036,.041,.62,y+1.34,iron);
    art.beam(q.point(.415*i,-.175,y+1.84),q.point(.415*i,-.576,y+1.34),.018,iron);
  }
  q.box(0,-.125,2.906,.071,.548,y+1.439,iron);
  facadeMark(walls(art,q.rectangle(0,-.125,2.906,.071))[2],'NOW SHOWING',.5,y+1.713,2.85,.5,.008,ivory,true,'TIVOLI PLAYBILLS');
  yield;
  ticketWindow(art,q,1.73,.595,brown);
  for(let i=0;i<11;i++)motorbike(art,q.at(.725+i*.165,1.369),q.turn+.21,[blue,'#b64934',iron][i%3],.028);
  for(const z of [410.63,411.03])art.tree(631.51,z,.784,'#568541',false,'canopy');
}

export function* venkatadriCinema(art:SiteArt,ring:Ring){
  const q=yard(art,620.425,409.91,Math.PI+.01347),y=q.grade(0,0);
  const lot:Ring=[[618.72,407.978],[622.951,408.027],[622.921,412.013],[622.473,412.024],
    [622.414,414.578],[622.091,414.875],[618.983,414.994],[618.698,414.364]];
  compound(art,lot,ring,0,[.914,2.518],false);
  art.prism(ring,y-.094,2.034,'#829fae','#bfc7c8');
  roof(art,q,ring,y+1.94,ivory);
  yield;
  for(const f of walls(art,ring)){
    if(f.length<.6||f.nz<-.96)continue;
    const n=Math.ceil(f.length/.562);
    for(let j=0;j<n;j++){
      f.ledge(j/n,(j+.083)/n,y+.05,y+1.92,.032,ivory);
      f.panel((j+.23)/n,(j+.87)/n,y+1.45,y+1.72,'#304a5d','glass');
      for(let i=0;i<4;i++)f.ledge((j+.23)/n,(j+.87)/n,y+1.46+i*.066,y+1.474+i*.066,.019,'#adc5cf');
    }
  }
  lobby(art,q,y,blue);
  q.box(0,.059,2.982,.162,1.477,y+.539,blue);
  for(let i=-13;i<=13;i++)q.box(.107*i,.158,.042,.052,.298,y+1.326,'#65a5cb');
  for(const side of [-1,1])for(let i=0;i<3;i++){
    const x=side*(1.219+i*.101);
    q.box(x,.171,.049,.139,1.45,y+.542,ivory);
    q.box(x,.242,.026,.015,1.31,y+.613,'#9cd2ed','lamp');
  }
  q.box(0,.159,2.305,.049,.267,y+1.648,'#0d3567');
  facadeMark(walls(art,q.rectangle(0,.159,2.305,.049))[2],'VENKATADRI',.5,y+1.783,2.14,.212,.015,ivory);
  for(const h of [1.616,1.963])q.box(0,.177,2.938,.143,.041,y+h,ivory);
  q.box(0,.211,2.919,.123,.611,y+.693,iron);
  facadeMark(walls(art,q.rectangle(0,.211,2.919,.123))[2],'NOW SHOWING',.5,y+.996,2.87,.505,.009,ivory,true,'TIVOLI PLAYBILLS');
  for(let i=-5;i<=5;i++)q.box(i*.25,.281,.08,.095,.026,y+1.313,lamp,'lamp');
  yield;
  ticketWindow(art,q,-1.943,.364,blue);
  for(let i=0;i<9;i++)motorbike(art,q.at(-.718-i*.166,1.014),q.turn-.31,[iron,'#a03622',blue][i%3],.03);
  for(const [u,color] of [[1.021,'#be4334'],[1.479,'#ffb63f']] as const){
    const v=1.334,b=q.grade(u,v)+.025;
    q.box(u,v,.254,.148,.122,b,color);
    q.box(u,v,.265,.165,.013,b+.122,ivory);
    art.cylinder(...q.at(u,v),.012,.311,b,iron,8);
    art.cylinder(...q.at(u,v),.187,.078,b+.301,color,10,.024);
  }
}
