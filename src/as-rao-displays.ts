import type { RaoShop } from './as-rao-places';
import type { SiteArt } from './site-model-kit';

type Box=(u:number,v:number,y:number,w:number,d:number,h:number,color:string,
  finish?:Parameters<SiteArt['box']>[8])=>void;
const ink='#27333c',ivory='#efe8d6',brass='#c39959',timber='#80573f';

// Both shop windows have independent runs, bounded by the door jamb and
// the side pier. Keep objects inside the recess, even in the narrowest units.
export function dressWindow(box:Box,shop:RaoShop,side:number,mid:number,width:number,step:number,trim:string){
  const [id,,kind,brand,paint]=shop;
  const shoe=id==='bata'||id==='walkway-shoes'||id==='woodland'||(id==='puma'&&side<0);
  const books=id==='universal-book-store';
  const sweet=brand==='Dadu’s'||(brand==='Pista House'&&side<0);
  const devices=id==='airtel-store'||(id==='samsung'&&side>0);
  const suits=id==='peter-england'||id==='raymond'||id==='indian-terrain';
  const sari=kind==='mall'||id==='suvidha-for-women'||id==='biba'||id==='manyavar-mohey';
  const count=Math.max(1,Math.min(7,Math.floor(width/(books?.31:shoe?.132:devices?.106:.19))));
  const pitch=width/count;
  // The opening ends under the soffit. The short Liberty Road unit has
  // less than half the headroom of the bigger showrooms.
  const scale=Math.min(1,(step*.65-.026)/.205);
  const part=(u:number,v:number,r:number,w:number,d:number,h:number,color:string)=>
    box(u,v,.026+r*scale,w,d,h*scale,color);
  const palette=sari?['#d49444','#a03c49','#46817d','#c47372']:
    suits?['#303b4c','#56656e','#d6d7d2','#6b4840']:[paint,'#829898','#e1b261','#ac5741'];
  const shelf=(r:number)=>part(mid,-.064,r,width,.074,.009,trim);
  if(kind==='bank'||kind==='clinic'){
    const atm=kind==='bank'&&side<0;
    if(atm){
      const w=Math.min(width*.8,.129);
      part(mid,-.069,0,w,.084,.184,'#ccd1c7');
      part(mid,-.023,.094,w*.78,.009,.067,ink);
      part(mid,-.017,.104,w*.64,.006,.046,'#618998');
      part(mid,-.012,.079,w*.81,.032,.011,'#879aa4');
      part(mid,-.024,.035,w*.57,.009,.011,ink);
      part(mid,-.067,.184,w,.086,.018,paint);
    }else{
      part(mid,-.065,0,width*.92,.068,.082,kind==='bank'?paint:'#a0b8b7');
      part(mid,-.062,.082,width*.96,.085,.011,ivory);
      for(let j=0;j<Math.min(3,count);j++){
        const u=mid+width*((j+.5)/Math.min(3,count)-.5);
        part(u,-.072,.093,.013,.013,.031,ink);
        part(u,-.072,.121,.065,.013,.042,'#474f53');
      }
    }
    return;
  }
  if(kind==='bakes'){
    // Counter with tiered mithai trays or a refrigerated pastry case.
    part(mid,-.065,0,width,.095,.061,sweet?'#995534':timber);
    part(mid,-.015,.048,width,.007,.008,brass);
    for(const r of [.062,.119,.176])shelf(r);
    const trays=Math.max(1,Math.min(9,Math.floor(width/.096))),w=width/trays;
    for(let j=0;j<trays;j++){
      const u=mid+((j+.5)/trays-.5)*width;
      for(let k=0;k<2;k++){
        const r=.072+k*.057;
        const filling=(sweet?['#e6ae45','#ebd39e','#c06035']:['#8e5342','#c28750','#9b5f36'])[(j+k)%3];
        part(u,-.059,r,w*.78,.053,.023,filling);
        if(!sweet)part(u,-.059,r+.023,w*.8,.055,.007,k?ivory:'#5f3529');
      }
    }
    for(const s of [-1,1])part(mid+s*(width/2-.006),-.023,.062,.009,.012,.123,brass);
    return;
  }
  if(shoe||books||id==='haryana-handloom'||id==='sleepwell-world'){
    for(let k=0;k<3;k++){
      const r=.009+k*.066;
      shelf(r);
      if(books){
        const n=Math.min(18,Math.floor(width/.04));
        for(let i=0;i<n;i++)part(mid+width*((i+.5)/n-.5),-.059,r+.009,width/n*.89,.047,
          .039+.006*((i+k)%3),palette[(i*3+k)%4]);
      }else for(let j=0;j<count;j++){
        const u=mid+pitch*(j-(count-1)/2),color=palette[(j+k)%4];
        if(shoe){
          part(u,-.054,r+.009,.082,.029,.009,ivory);
          part(u,-.054,r+.018,.075,.027,.017,color);
          part(u-side*.021,-.054,r+.035,.033,.025,.011,color);
        }else part(u,-.06,r+.009,pitch*.86,.058,.039,color);
      }
    }
    return;
  }
  if(id==='bantia-furniture'){
    part(mid,-.062,0,width*.86,.093,.045,timber);
    part(mid,-.101,.045,width*.86,.029,.081,'#b89073');
    for(const s of [-1,1]){
      part(mid+s*width*.385,-.055,.045,width*.092,.088,.054,'#b89073');
      part(mid+s*width*.17,-.053,.045,width*.325,.069,.025,'#d6bb9c');
    }
    return;
  }
  if(kind==='tech'||kind==='jewels')shelf(.061);
  for(let j=0;j<count;j++){
    const u=mid+(j-(count-1)/2)*pitch,color=palette[(j+(side<0?0:1))%4];
    if(kind==='tech'){
      const w=devices?.039:pitch*.88,h=devices?.071:.106;
      part(u,-.069,0,pitch*.91,.065,.061,'#c5c8bf');
      part(u,-.059,.07,.022,.016,.018,ink);
      part(u,-.059,.088,w,.016,h,ink);
      part(u,-.049,.096,w-.012,.006,h-.015,j%2?'#768fc3':'#48a09e');
    }else if(kind==='jewels'){
      const watch=id==='titan-world',w=watch?.038:.082;
      part(u,-.07,0,pitch*.94,.079,.061,trim);
      part(u,-.061,.07,w*.64,.043,.083,ink);
      part(u,-.061,.128,w,.045,.031,ink);
      part(u,-.036,.126,w*.87,.006,.02,brass);
      part(u,-.035,.114,.014,.009,.016,ivory);
    }else{
      const hem=sari?.014:.079;
      part(u,-.056,0,.077,.052,.009,trim);
      if(!sari)for(const s of [-1,1])part(u+s*.015,-.056,.009,.022,.027,.07,ink);
      part(u,-.056,hem,.066,.045,.151-hem,color);
      part(u,-.056,.137,.088,.043,.02,color);
      part(u,-.056,.157,.031,.029,.034,'#d0b393');
      if(suits){
        part(u,-.031,.099,.014,.008,.055,ivory);
        part(u,-.025,.107,.006,.005,.035,'#a54539');
      }else part(u,-.031,hem+.006,.066,.006,.009,sari?brass:ivory);
    }
  }
}

// Everything sits on the measured approach, never across its outer edge.
export function shopApproach(box:Box,shop:RaoShop,path:number,set:number,run:number,drop:number,gap:number){
  const [id,,kind]=shop;
  const top=-.037-drop,end=set+run;
  const rail=kind==='bank'||kind==='clinic'||kind==='mall'||id==='ks-bakers'||id==='tanishq';
  if(rail&&path>.61&&run>.16){
    for(const side of [-1,1]){
      const u=side*(path*.5-.029);
      for(const v of [set+.016,end-.016])box(u,v,top,.012,.012,.103+drop,'#626a68');
      box(u,set+run*.5,.066,.014,run,.012,'#b8b8aa');
    }
  }
  if(gap<.17)return;
  const beds=path>1.16&&gap>.47;
  const aisle=path-(beds?.412:.069);
  const rows=Math.ceil(gap/.195),columns=Math.max(2,Math.ceil(aisle/.243));
  for(let j=1;j<rows;j++)box(0,end+j*gap/rows,top,aisle,.005,.002,'#aa9f89');
  for(let j=1;j<columns;j++)box(aisle*(j/columns-.5),end+gap/2,top-.001,.005,gap,.0025,'#aa9f89');
  if(beds){
    for(const side of [-1,1]){
      const u=side*(path*.5-.099);
      box(u,end+gap*.45,top+.061,.187,gap*.78,.014,'#d2b99c');
      for(const j of [-1,1])box(u,end+gap*(.45+j*.119),top+.075,.126,.089,.081,'#507a47');
    }
  }
}

// Dress the upper floor between the fascia and parapet, keeping all reveals
// behind the existing signs. Refer to the KS Bakers and Parivaar branch photos.
export function upperFront(box:Box,shop:RaoShop,base:number,top:number,level:number){
  const [id,,kind,brand,paint,,,,,w]=shop;
  const h=top-base;
  if(h<.09)return;
  if(id==='ks-bakers'){
    // Wrap the bright shopfront in a pale frame with a red right-hand return.
    for(const s of [-1,1])box(s*(w*.5-.081),.048,base,.112,.098,h,s<0?ivory:'#aa362f');
    box(0,.052,top-.027,w-.052,.111,.027,'#f5eddc');
    for(let i=0;i<4;i++)box(w*.5-.125+i*.03,.101,base,.011,.012,h,'#d9644b');
    for(const u of [-.24,0,.24])box(u,.026,base,.023,.055,h,'#423a37');
  }else if(id==='parivaar-restaurant'){
    // Amber light panels between narrow ribs on the dining floors.
    const bays=7,pitch=(w-.1)/bays;
    for(let i=0;i<bays;i++){
      const u=(i-3)*pitch;
      box(u,.024,base+.012,pitch-.017,.026,h-.024,'#984b31');
      box(u,.041,base+.022,pitch-.041,.009,h-.044,i%3===1?'#e58d57':'#f9b677','window-light');
      box(u-pitch/2,.031,base,.014,.061,h,ink);
    }
    box(0,.041,top-.022,w-.085,.082,.02,ink);
  }else if(id==='rs-brothers'||id==='cmr-fashion-mall'||id==='anutex-shopping-mall'){
    // Recessed central bays and stepped stone returns.
    const frame=id==='rs-brothers'?'#adadac':id==='cmr-fashion-mall'?'#9a7759':'#824657';
    for(const side of [-1,1]){
      box(side*w*.322,.04,base,.135,.086,h,frame);
      for(const k of [-1,1])box(side*w*.322+k*.053,.088,base,.012,.016,h,ivory);
    }
    box(0,.032,top-.038,w-.055,.074,.026,frame);
  }else if(kind==='bank'||kind==='clinic'){
    // Sun breaks on the projecting sills, avoiding the glazing and sign below.
    const count=Math.max(3,Math.round(w/(kind==='clinic'?.238:.375)));
    for(let i=1;i<count;i++)box((w-.078)*(i/count-.5),.03,base,.018,.068,h,'#deded0');
    box(0,.049,top-.017,w-.053,.107,.017,kind==='clinic'?'#bcc9c6':'#a7acb1');
  }else if(id==='bajaj-electronics'||id==='reliance-digital'||id==='samsung'){
    for(const s of [-1,1])box(s*(w/2-.061),.041,base,.059,.083,h,id==='samsung'?ink:paint);
    box(0,.051,top-.017,w-.092,.103,.017,ink);
  }else if(id==='tanishq'||id==='manyavar-mohey'||id==='biba'||brand==='Dadu’s'){
    // Deep battens at the edges of the glazed bay.
    for(const s of [-1,1])for(let k=0;k<4;k++){
      box(s*(w/2-.092-k*.03),.034,base,.013,.074,h,k%2?timber:brass);
    }
  }else if(level===1&&(kind==='grocery'||id==='universal-book-store'||id==='bantia-furniture')){
    const n=Math.ceil((w-.1)/.32);
    for(let i=0;i<n;i++){
      const u=(w-.1)*((i+.5)/n-.5);
      box(u,.043,top-.062,.016,.092,.061,ink);
    }
    box(0,.066,top-.019,w-.078,.134,.019,ivory);
  }
}
