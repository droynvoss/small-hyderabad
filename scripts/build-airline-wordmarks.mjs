import {createCanvas, loadImage} from '@napi-rs/canvas';
import {readFileSync,writeFileSync} from 'node:fs';
// See docs/open-asset-audit.md for the source files and rebuild instructions.
const marks={};
// Douglas-Peucker simplification on closed pixel contours.
function simplify(p,eps){
 let a=p[0],z=p.at(-1),dx=z[0]-a[0],dy=z[1]-a[1],d=dx*dx+dy*dy;
 let max=eps**2,k=0;
 for(let i=1;i<p.length-1;i++){
  let x=p[i][0]-a[0],y=p[i][1]-a[1],t=d?Math.max(0,Math.min(1,(x*dx+y*dy)/d)):0;
  let e=(x-t*dx)**2+(y-t*dy)**2;
  if(e>max){k=i;max=e}
 }
 return k?[...simplify(p.slice(0,k+1),eps).slice(0,-1),...simplify(p.slice(k),eps)]:[a,z];
}
async function trace(label,file,select){
 let data=readFileSync('.cache/wordmarks/'+file);
 if(file.includes('1986'))data=Buffer.from(data.toString().replace('<svg ','<svg width="862" height="783" '));
 let pic=await loadImage(data);
 let w=1800,h=Math.round(w*pic.height/pic.width);
 if(file.endsWith('.svg')){
  let xml=data.toString().replace(/<svg[^>]*>/,m=>m.replace('<svg',m.includes('viewBox')?'<svg':'<svg viewBox="0 0 '+pic.width+' '+pic.height+'"').replace(/\s(?:width|height)="[^"]*"/g,'').replace('<svg','<svg width="'+w+'" height="'+h+'"'));
  pic=await loadImage(Buffer.from(xml))
 }
 const ctx=createCanvas(w,h).getContext('2d');
 ctx.drawImage(pic,0,0,w,h);
 let px=ctx.getImageData(0,0,w,h).data, step=w+2;
 let mask=new Uint8Array((h+2)*step),xmin=w,xmax=0,ymin=h,ymax=0;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let i=4*(y*w+x);
  if(px[i+3]<124||!select(x/w,y/h,px[i],px[i+1],px[i+2]))continue;
  mask[(y+1)*step+x+1]=1;
  xmin=Math.min(x,xmin);xmax=Math.max(x,xmax);ymin=Math.min(y,ymin);ymax=Math.max(y,ymax)
 }
 if(xmax<xmin)throw new Error('No lettering selected for '+file);
 // Follow exposed edges clockwise around each connected area. The renderer
 // uses even-odd fill so that counters in the letters stay transparent.
 let edges=new Map();
 for(let y=1;y<=h;y++)for(let x=1;x<=w;x++){
  let i=y*step+x;if(!mask[i])continue;
  if(!mask[i-step])edges.set(i,i+1);
  if(!mask[i+1])edges.set(i+1,i+1+step);
  if(!mask[i+step])edges.set(i+1+step,i+step);
  if(!mask[i-1])edges.set(i+step,i);
 }
 let out='',scale=555/(xmax+1-xmin);
 while(edges.size){
  let first=edges.keys().next().value,i=first,p=[];
  do{
   p.push([i%step-1-xmin,Math.floor(i/step)-1-ymin]);
   let next=edges.get(i);edges.delete(i);i=next;
  }while(i!==first&&edges.has(i))
  if(p.length<24)continue;
  let a=simplify([...p,p[0]],Math.max(1.25,.85/scale)).slice(0,-1);
  if(a.length>=3)out+='M'+a.map(([x,y])=>Math.round(x*scale)+' '+Math.round(y*scale)).join(' ')+'Z'
 }
 console.log(label,out.length);
 marks[label]=[Math.round((ymax+1-ymin)*scale),out];
}
// Select lettering by normalized source coordinates and RGB channels.
const dark=(x,y,r,g,b)=>Math.min(r,g,b)<175;
const all=()=>true;
await trace('AIC','Air India 2023.svg',(x,y,r,g,b)=>x<.91&&g<65);
await trace('AKJ','Akasa Air logo.svg',(x,y,r,g,b)=>b>120);
await trace('IGO','IndiGo Airlines logo.svg',all);
await trace('SEJ','SpiceJet Logo.gif',(x,y,r,g,b)=>x>.3&&b>140);
await trace('AXB','Air India Express logo.svg',(x,y)=>y>.28);
await trace('BAW','British Airways 1997 wordmark.svg',all);
await trace('CPA','Cathay Pacific Ltd. logo.svg',x=>x>.14);
await trace('UAE','Emirates logo.svg',(x,y)=>y>.718);
await trace('ETD','Etihad-airways-logo.svg',(x,y)=>y>.6);
await trace('ETDar','Etihad-airways-logo.svg',(x,y)=>y<.59);
await trace('KNE','Flynas Logo.svg',(x,y)=>y<.7);
await trace('DLH','Lufthansa wordmark.PNG',dark);
await trace('QTR','Qatar Airways logo.svg',(x,y)=>y<.696||x<.23);
await trace('SIA','Singapore Airlines Logo.svg',(x,y)=>y<.85);
await trace('THA','Thai Airways logo.svg',x=>x>.33);
await trace('AXM','AirAsia New Logo (2020).svg',all);
await trace('FDB','Fly Dubai logo 2010 05.svg',(x,y,r,g,b)=>r>180&&x<.95);
await trace('ABY','Air Arabia Logo.svg',(x,y)=>y<.48);
await trace('ABYar','Air Arabia Logo.svg',(x,y)=>y>.48);
await trace('SVA','Saudia wordmark logo.svg',(x,y)=>y>.568);
await trace('SVAar','Saudia wordmark logo.svg',(x,y)=>y<.568);
await trace('ETH','Ethiopian Airlines Logo.svg',(x,y,r,g,b)=>y<.806&&y>.41&&x<.79&&g<95&&x<.697+(y-.41)*.66);
await trace('SDG','Star Air India logo.png',dark);
await trace('JZR','Jazeera Airways logo.svg',(x,y)=>y>.43);
await trace('VJC','VietJet Air logo.svg',x=>x<.97);
await trace('FAD','Flyadeal Logo.svg',(x,y)=>x>.24&&y>.40);
await trace('BOX','Logo AeroLogic.svg',all);
await trace('KLM','KLM logo.svg',all);
await trace('KFR','Fly_kingfisher_logo_2011.png',(x,y,r,g,b)=>x>.38&&r>g+43&&r>b+33);
await trace('AIRBUS','Airbus 1986–2010 logo.svg',(_x,y)=>y>.76);
// Heavy display lettering on MSN001 before the Airbus rebrand.
marks.A380=[136,'M0 136L50 0H99L148 136H106L99 112H49L41 136ZM58 83H90L74 33Z'
 +'M154 42Q155 0 213 0Q270 0 270 37Q270 56 249 64Q274 69 274 95Q274 136 211 136Q152 136 151 90H190Q192 107 212 107Q233 107 233 93Q233 79 211 79H199V53H212Q230 53 230 41Q230 29 212 29Q195 29 194 42Z'
 +'M305 64Q287 57 287 36Q287 0 345 0Q403 0 403 36Q403 57 385 64Q408 72 408 94Q408 136 345 136Q282 136 282 94Q282 72 305 64Z'
 +'M326 41C326 22 364 22 364 41S326 60 326 41ZM323 92C323 70 367 70 367 92S323 114 323 92Z'
 +'M418 68Q418 0 486 0Q555 0 555 68Q555 136 486 136Q418 136 418 68ZM460 68C460 17 513 17 513 68S460 119 460 68Z'];
await trace('BOEING','Boeing full logo.svg',all);
await trace('B777','Boeing 777 logo.svg',x=>x>.67);

// The descender on the y extends below the main baseline.
await trace('MAS','Malaysia_Airlines_Logo.svg',(x,y)=>x<.75&&(x<.481||y<.755));
await trace('MAS_SUB','Malaysia_Airlines_Logo.svg',(x,y)=>x>=.481&&x<.75&&y>=.755);
await trace('MAS_WAU','Malaysia_Airlines_Logo.svg',x=>x>=.75);

await trace('LLR','Alliance_Air_logo_2017.png',(x,y,r,g)=>x>.30&&y>.51&&y<.72&&g<145);
await trace('LLRhi','Alliance_Air_logo_2017.png',(x,y,r,g)=>x>.32&&y<.49&&g<145);
await trace('LLRfin','Alliance_Air_logo_2017.png',(x,y,r,g)=>x<(y<.50?.32:.30)&&g<145);
await trace('KAC','Kuwait_Airways_logo.svg',(x,y)=>x>.51&&y>.60);
await trace('KACar','Kuwait_Airways_logo.svg',(x,y)=>x>.51&&y<.58);
await trace('OMS','Salam_Air_Logo.svg',x=>x>.14);
await trace('ALK','SriLankan_Airlines_Logo.svg',(x,y)=>x>.26&&y>.27&&y<.79);
await trace('NOK','Nok_Air_logo.svg',x=>x>.32);
await trace('MFX','Centrum_Air_Logo.svg',(x,y)=>y<.32);
await trace('MFXfin','Centrum_Air_Logo.svg',(x,y)=>y>.34);
await trace('HVN','Vietnam_Airlines_logo_2015.svg',x=>x>.204);
await trace('HVNfin','Vietnam_Airlines_logo_2015.svg',x=>x<.204);
await trace('OMA','Oman_Air_logo.svg',(x,y)=>x<.69&&y>.65);
await trace('OMAar','Oman_Air_logo.svg',(x,y)=>x<.69&&y<.65);
await trace('OMAfin','Oman_Air_logo.svg',x=>x>.70);
await trace('THY','Turkish_Airlines_logo_2019_compact.svg',(x,y)=>x>.30&&y<.5);
await trace('THYsub','Turkish_Airlines_logo_2019_compact.svg',(x,y)=>x>.30&&y>.5);
await trace('THYfin','Turkish_Airlines_logo_2019_compact.svg',(x,y,r,g)=>x<.30&&g<80);
await trace('FQA','Quikjet_Airlines_logo.svg',(x,y)=>y<.70);
await trace('BDA','Blue_Dart_logo_transparent.png',all);

await trace('AXMscript','AirAsia_Logo.svg',(x,y,r,g)=>g>130);

await trace('UAEar','Emirates logo.svg',(x,y)=>y<.718);
await trace('AKJfin','Akasa Air logo.svg',x=>x<.23);
await trace('QTRfin','Qatar_Airways_Logo.svg',(x,y,r,g)=>x>.706&&g<60);
await trace('QTRar','Qatar_Airways_Logo.svg',(x,y,r,g)=>x>.45&&x<.70&&y>.755&&g<60);
await trace('SIAfin','Singapore_Airlines_Logo_2.svg',x=>x>.715);
await trace('DLHfin','Lufthansa_Logo_2018.svg',x=>x<.20);
await trace('GFA','Gulf_Air_Logo_2018.svg',(x,y)=>x>.315&&y>.625);
await trace('GFAfin','Gulf_Air_Logo_2018.svg',x=>x<.315);
await trace('GFAar','Gulf_Air_Logo_2018.svg',(x,y)=>y<.615&&x>.345);
await trace('SVAfin','Logo_of_Saudia.svg',(x,y)=>y<.58);
await trace('THAfin','Thai Airways logo.svg',x=>x<.33);

// The fuselage has a capital S where the web artwork uses a lowercase s.
const initial=/M47 21[^Z]*Z/;
if(!initial.test(marks.SEJ[1]))throw new Error('Check the SpiceJet source before adjusting the initial');
marks.SEJ[1]=marks.SEJ[1].replace(initial,
  'M77 5L68 25Q37 8 35 31C35 43 66 49 58 72Q47 108 0 97L8 77Q36 91 39 71C40 59 9 52 15 30Q24 -5 77 5Z');
writeFileSync('src/airline-wordmarks.json',JSON.stringify(marks,null,2)+'\n');
