import { westParcels,terrace,type WestParcel } from './lvpei-west-places';
import type { SiteArt,Point3 } from './site-model-kit';
import type { MapPoint } from './transit-data';

const cream='#f4eee0',slate='#33444e',jade='#265568',white='#fffaf1';
const colours:Record<string,string>={
  'ICICI BANK':'#9b381b','HDFC BANK':'#154d92','IDFC FIRST Bank':'#5f1518',
  'Indian Overseas Bank':'#235292',NEXA:'#1c2123','MARUTI SUZUKI':'#184786',
  BBLUNT:'#1a2125',TRENDS:'#193967','The Clay Pot':'#874835',
  Hyderi:'#694b38',Aakaaraa:'#493b3d',
};

// The street sign uses a red quotation mark with CCD on it. The square
// projecting sign reverses the same shape out of red, without the initials.
function coffeeDayMark(g:CanvasRenderingContext2D,ratio:number,blade=false){
  const scale=blade?.55:1;
  g.save();
  g.translate((ratio-.72*scale)/2,blade?.16:0);
  g.scale(scale,scale);
  g.fillStyle=blade?'#fff':'#bb0024';
  g.fill(new Path2D('M.06 0 H.66 Q.72 0 .72 .06 V.615 Q.72 .68 .66 .68 H.29 Q.37 .81 .66 .835 L.63 .986 Q.62 1 .59 1 Q0 .94 0 .51 V.06 Q0 0 .06 0 Z'));
  g.fillStyle='#fff';
  g.textAlign='center';
  if(blade){
    g.font='bold .143px Georgia, serif';
    g.fillText('CAFÉ COFFEE DAY',.36,1.27,ratio*1.58);
  }else{
    g.font='bold .32px Georgia, serif';
    g.fillText('CCD',.36,.577,.633);
  }
  g.restore();
}

function* build(art:SiteArt,plot:WestParcel):Generator<void>{
  const [id,,kind,brand,,,x,z,t,w,d,h]=plot;
  const c=Math.cos(t),s=Math.sin(t),court=terrace(kind,d),length=d-court;
  // Each bank has a separate stepped forecourt. A single apron across the
  // full 69 m frontage buried the upper bays and floated the lower ones.
  if(id==='bank-row'){
    const tenants=['SBI','IDFC FIRST Bank','HDFC BANK','Indian Overseas Bank'];
    const width=w/tenants.length;
    for(let i=0;i<tenants.length;i++){
      const u=(i+.5-tenants.length/2)*width;
      const branch:WestParcel=[...plot];
      branch[0]='bank-unit';
      branch[3]=tenants[i];
      branch[6]=x+u*c;
      branch[7]=z-u*s;
      branch[9]=width;
      yield* build(art,branch);
    }
    return;
  }
  const at=(u:number,v:number):MapPoint=>[x+u*c+(d/2-court+v)*s,z-u*s+(d/2-court+v)*c];
  const office=kind==='office',dealer=kind==='auto',cafe=kind==='cafe',clinic=kind==='care';
  // Include the full display recess when levelling the parking apron.
  const reveal=dealer?.557:office?.32:Math.min(.17,length*.28);
  const band=(from:number,to:number)=>art.gradeRange([
    at(-w/2,from),at(w/2,from),at(w/2,to),at(-w/2,to),
  ]);
  const landing=band(-reveal,court),rear=band(-length,-reveal);
  const y=Math.max(art.floor(...at(0,court*.5))+.064,landing.high+.057,rear.high-h+.26);
  const point=(u:number,v:number,r:number):Point3=>{const [a,b]=at(u,v);return [a,y+r,b]};
  const box=(u:number,v:number,r:number,width:number,depth:number,height:number,paint:string,
    finish:Parameters<SiteArt['box']>[8]='solid')=>art.box(...at(u,v),width,depth,height,y+r,paint,t,finish);
  function sign(text:string,u:number,r:number,width:number,height:number){
    const paint=colours[text]??white;
    box(u,.027,r,width+.024,.038,height,paint);
    (art.signs??=[]).push({caption:text,color:paint===white?'#194865':white,backing:paint,lit:true,
      a:point(u-width/2,.049,r+.007),b:point(u+width/2,.049,r+.007),c:point(u-width/2,.049,r+height-.007)});
  }
  const ccd=brand==='Café Coffee Day';
  const wall=ccd?'#deddd5':office?'#cbd1cf':clinic?'#ecebe0':cafe?'#d8b991':dealer?'#dbdfe0':'#d7cebd';
  const trim=ccd?'#252a2e':office?'#bd483c':clinic?'#37888d':cafe?'#7c4930':dealer?colours[brand]:slate;
  const apron=-.036,base=Math.min(landing.low,rear.low)-y-.08;
  const retail=dealer?.66:office?.48:.455;
  box(0,-reveal/2,base,w,reveal,-base,slate);
  box(0,court/2,base,w,court,apron-base,'#cfc4b2','ground');
  box(0,-(length+reveal)/2,base,w,length-reveal,h-base,wall,'architectural');
  box(0,-reveal+.006,.01,w-.05,.012,retail-.11,jade,'glass');
  box(0,-reveal/2,retail-.091,w,reveal,h-retail+.091,wall);
  for(const side of [-1,1]){
    box(side*(w/2-.018),-reveal/2,0,.036,reveal,retail-.091,trim);
    box(side*(w/2-.015),court/2,apron,.03,court,.083,wall);
    box(side*(w/2-.022),court-.021,apron,.044,.042,.141,slate);
    const pos=at(side*(w/2-.114),court*.64);
    art.cylinder(...pos,.065,.072,y+apron,'#b17854',8,.079);
    art.cylinder(...pos,.091,.133,y+.036,'#497541',8,.053);
  }

  const door=Math.min(.32,w*.25);
  for(let j=0;j<3;j++)box(0,.017+j*.034,apron,door+.086,.034,.036-.012*j,cream);
  for(const side of [-1,1]){
    box(side*door/2,-.013,0,.013,.023,.312,slate);
    box(side*door/4,-.016,.006,door*.46,.008,.289,'#548597','glass');
    box(side*.018,-.006,.081,.008,.012,.092,white);
    const center=side*(w+door)*.25,span=(w-door)*.5-.047;
    box(center,-.033,.005,span,.058,.021,slate);
    box(center,-.028,.297,span,.05,.013,'#ffe7ad','window-light');
    if(dealer){
      const p=at(center,-.274);
      art.parkVehicle('showroom-baleno',...p,-t+side*.27,.397,y-art.floor(...p)+.004);
      for(const k of [-1,1])box(center+k*span*.39,-.021,.026,.009,.014,.512,slate);
    }else if(cafe){
      box(center,-.074,0,span*.9,.088,.093,trim);
      box(center,-.074,.093,span*.93,.095,.014,cream);
      for(let k=0;k<4;k++)art.cylinder(...at(center+(k-1.5)*span*.18,-.065),.018,.034,y+.107,white,7);
    }else if(!office){
      const count=Math.max(2,Math.floor(span/.23));
      for(let j=0;j<count;j++){
        const q=center+span*((j+.5)/count-.5);
        box(q,-.079,.026,span/count*.78,.074,.068,trim);
        box(q,-.085,.094,span/count*.71,.02,.083,'#7c9da3','glass');
        if(j)box(q-span/count/2,-.012,.024,.009,.017,.27,slate);
      }
    }
  }
  box(0,.044,.316,Math.min(w-.06,clinic?.84:.454),clinic?.32:.174,.026,trim,'metal');
  if(ccd){
    const width=w*.968,badge=Math.min(.196,w*.148);
    if(id==='coffee-day'){
      const run=1.04,low=art.floor(...at(0,court+run))+.06;
      art.path([at(0,court),at(0,court+run)],.55,.063,'#dfc9ae');
      for(let j=0;j<6;j++){
        const across=court+(j+.5)*.076;
        const top=y+apron+(low-y-apron)*(j+1)/7;
        const floor=art.floor(...at(0,across));
        if(top>floor+.06)art.box(...at(0,across),.62,.077,top-floor, floor,'#efe2cc',t);
      }
    }
    box(0,.031,.358,width,.051,.184,'#141519');
    const blade=w*.47;
    box(blade,.029,.57,.017,.067,.082,trim);
    box(blade,.147,.556,.014,.201,.19,'#ac0220');
    const signs=art.signs??=[];
    signs.push({
      caption:'CCD',paintMark:coffeeDayMark,color:white,lit:true,
      a:point(-badge/2,.077,.309),b:point(badge/2,.077,.309),c:point(-badge/2,.077,.309+badge/.72),
    });
    for(const side of [-1,1]){
      const caption=side<0?'కేఫ్ కాఫీ డే':'CAFÉ COFFEE DAY';
      const start=side<0?-width*.465:width*.106,end=side<0?-width*.106:width*.465;
      signs.push({caption,color:white,lit:true,
        a:point(start,.061,.399),b:point(end,.061,.399),c:point(start,.061,.48),
        paintMark(g,ratio){
          g.font=side<0?'bold .85px "Nirmala UI", "Noto Sans Telugu", sans-serif':'bold .89px Georgia, serif';
          g.textAlign='center';
          g.fillText(caption,ratio/2,.798,ratio*.96);
        },
      });
      const u=blade+side*.009;
      signs.push({caption:'Café Coffee Day',color:white,lit:true,
        a:point(u,.147+side*.1,.557),b:point(u,.147-side*.1,.557),c:point(u,.147+side*.1,.745),
        paintMark:(g,ratio)=>coffeeDayMark(g,ratio,true),
      });
    }
  }else if(brand){
    const height=clinic ? .211 : dealer||brand==='IDFC FIRST Bank' ? .165 : .134;
    sign(brand,0,retail-.09,Math.min(w*.83,dealer?1.48:Math.max(.463,brand.length*.061)),height);
  }
  // Keep the teller kiosk and bollards on the opposite side from the
  // marked scooter bay. All fittings remain inside the frontage setback.
  if(kind==='bank'){
    const a=w*.276;
    box(a,.076,apron,.161,.112,.219,slate);
    box(a,.136,.029,.136,.013,.093,'#779daa','glass');
    box(a,.149,.019,.142,.039,.012,cream);
    box(a,.136,.145,.143,.014,.024,'#d4dddc','window-light');
    box(a,.089,.184,.189,.164,.019,colours[brand]??jade);
    for(const k of [-1,1])art.cylinder(...at(a+k*.103,.218),.013,.086,y+apron,slate,7);
  }
  if(!dealer&&!cafe&&!office&&w>1.33&&court>.32){
    const p=at(-w*.25,court*.62);
    for(const k of [-1,1])box(-w*.25+k*.079,court*.62,apron,.007,.227,.003,white);
    art.parkVehicle('scooter',...p,Math.PI/2-t,.185,y+apron-art.floor(...p));
  }
  yield;

  const top=retail+(clinic ? .138 : dealer||id==='bank-unit' ? .09 : .058),levels=Math.max(1,Math.round((h-top)/.37)),step=(h-top)/levels;
  const cols=office?10:Math.max(2,Math.round(w/(clinic?.34:.53)));
  for(let floor=0;floor<levels;floor++){
    const r=top+floor*step;
    for(let j=0;j<cols;j++){
      const u=w*((j+.5)/cols-.5);
      box(u,.007,r+.028,w/cols*(clinic?.79:.94),.015,step*.73,office?'#346679':jade,'glass');
      if(kind==='stay')box(u,.064,r,w/cols*.96,.13,.064,cream);
    }
    box(0,.017,r-.006,w,.041,.018,floor%2&&clinic?trim:cream);
    // Deep plots expose long side elevations from the angled street view.
    const runs=Math.min(7,Math.floor(length/.61));
    if(runs>1)for(const side of [-1,1])for(let j=0;j<runs;j++){
      const v=-(j+.5)*length/runs;
      box(side*(w*.5+.005),v,r+.047,.012,length/runs*(office?.89:.69),step*.55,jade,'glass');
    }
  }
  if(id==='red-cross'){
    const u=w*.5-.347;
    box(u,.028,.643,.205,.036,.205,white);
    box(u,.052,.714,.148,.014,.053,'#b32526');
    box(u,.052,.667,.053,.014,.148,'#b32526');
  }
  if(id==='ashoka-capitol'||id==='kitchen-design'){
    for(const side of [-1,1])for(let j=0;j<4;j++)
      box(side*(w/2-.033-.048*j),.031,.506,.018,.064,h-.506,'#967557');
  }
  if(id==='trends')sign('CULT FIT',0,h-.343,.541,.22);
  if(office){
    for(const side of [-1,1]){
      const u=side*w*.298;
      for(const k of [-1,1])box(u+k*.82,.062,.008,.103,.13,h,trim);
      box(u,.062,h-.12,1.54,.13,.164,trim);
      for(let k=0;k<5;k++){
        const a=side*(1.19+k*.42),p=at(a,.569);
        box(a-.187,.569,apron,.01,.55,.004,white);
        if(k!==1)art.parkVehicle('car',...p,Math.PI/2-t,.39,y+apron-art.floor(...p),[white,slate,'#925140'][k%3]);
      }
      for(let k=0;k<4;k++)art.tree(...at(side*(w/2-.38-k*.56),1.018),.639,k%2?'#345b38':'#437344');
      box(side*(w/2-.91),court-.017,apron,1.78,.034,.115,wall);
    }
    box(0,.153,.384,1.53,.52,.048,slate);
    for(const k of [-1,1])art.cylinder(...at(k*.71,.34),.048,.42,y+apron,slate,10);
  }
  if(cafe){
    for(const side of [-1,1]){
      const a=side*w*.286,v=court*.624;
      art.cylinder(...at(a,v),.016,.077,y+apron,slate,7);
      art.cylinder(...at(a,v),.073,.012,y+apron+.077,cream,10);
      for(const j of [-1,1]){
        box(a+j*.12,v,apron,.063,.065,.048,trim);
        box(a+j*.145,v,apron+.048,.012,.065,.057,trim);
      }
    }
  }
  if(dealer){
    for(const side of [-1,1]){
      const a=side*(w/2-.294);
      box(a,.072,.001,.098,.069,.114,slate);
      box(a,.072,.115,.114,.08,.012,white);
      box(a,.069,.127,.096,.012,.067,'#87a7b9','glass');
      box(a,.042,.495,.146,.078,.015,'#ffefd3','window-light');
    }
  }
  if(cafe&&!ccd)for(let k=-4;k<=4;k++)box(k*w*.098,.088,.334,w*.098,.193,.022,k%2?cream:trim);
  if(clinic&&court>.57)for(const k of [-1,1])art.tree(...at(k*(w/2-.242),.269),.462,'#466b3b');

  box(0,-length/2,h,w,length,.017,'#d4d0c3');
  for(const k of [-1,1]){
    box(k*(w/2-.012),-length/2,h+.017,.024,length,.048,wall);
    box(0,-length/2+k*(length/2-.012),h+.017,w-.048,.024,.048,wall);
  }
  box(-w*.23,-length*.65,h+.017,.34,.31,.195,wall);
  box(-w*.23,-length*.65,h+.212,.36,.33,.014,cream);
  const units=office?5:1;
  for(let j=0;j<units;j++){
    const u=w*.24-j*.36;
    box(u,-length*.49,h+.017,.276,.213,.078,'#8d9aa0');
    for(let k=-2;k<=2;k++)box(u+k*.046,-length*.49,h+.095,.022,.188,.008,slate);
  }
}

export const westRetailBuilders=Object.fromEntries(westParcels.map(plot=>
  ['lvpei-west:'+plot[0],(art:SiteArt)=>build(art,plot)]));
