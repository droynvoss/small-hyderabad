import * as T from 'three';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';

type Corner=readonly [number,number,number];
export type FacadeSign={
  caption:string; logo?:string|null; backing?:string; tenantId?:string; color:string; lit:boolean;
  // The bottom-left, bottom-right and top-left corners as seen from outside.
  a:Corner; b:Corner; c:Corner;
  paintMark?:(g:CanvasRenderingContext2D,ratio:number)=>void;
};

function brightness(hex:string){
  const rgb=parseInt(hex.length===4?hex.slice(1).replace(/./g,'$&$&'):hex.slice(1),16);
  return .213*(rgb>>16)+.715*((rgb>>8)&255)+.072*(rgb&255);
}

// The source artwork is often the reverse lockup intended for a dark fascia.
// Re-ink only its white lettering on light walls, keeping coloured emblems.
const reverseInk:Record<string,string>={
  RATNADEEP:'#12397e','RATNADEEP SELECT':'#12397e',TATA:'#18479b',VOLKSWAGEN:'#102d5b',
  'STYLE UNION':'#262833','ICICI BANK':'#9b361b','DOMINOS PIZZA':'#006491',
  'HAMLEYS':'#bf1d26','GALLERIA PUNJAGUTTA':'#b41d24','NEXT PREMIA':'#2e285c','NEXT GALLERIA':'#183567',
  GREENPARK:'#126359','MY HOME':'#383c44',
};
const channelLetters=new Set([
  'DECATHLON','LIFESTYLE','CINEPOLIS','HARD ROCK CAFE','WESTIN','SHOPPERS STOP','TRIUMPH','MARUTI SUZUKI',
  'COCA COLA','HITACHI','D E SHAW & CO','BLUE TOKAI','THIRD WAVE','FABINDIA','LEONS','F3','AWFIS',
  'AIRTEL','SKECHERS','DUCATI','HONEYWELL','HYATT','TOSHIBA','TATA COMMUNICATIONS','CANON',
  'VAN HEUSEN','KOHLER','ESSENSUALS',
  'HETERO','AIZANT','ROYAL ENFIELD','INFOSYS','TECH MAHINDRA','H M','ORACLE',
]);
const blueLetters=new Set(['MAX','INOX','LULU MALL','NOVARTIS']);

// Operate on the rasterised atlas row once. Measure coverage inside the fitted
// artwork, since a square opaque badge may occupy only a sliver of a long sign.
function adaptInk(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,key:string,reverse?:string){
  // Stay clear of the white pips in the domino and the bank's italic i.
  const skip=reverse?Math.round(w*(key==='DOMINOS PIZZA'? .24 :key==='ICICI BANK'? .19 :0)):0;
  const row=g.getImageData(x+skip,y,w-skip,h),pixels=row.data;
  const blue=blueLetters.has(key);
  if(!reverse&&!blue){
    let ink=0,bright=0;
    for(let i=0;i<pixels.length;i+=4){
      const alpha=pixels[i+3];
      ink+=alpha;
      if(Math.min(pixels[i],pixels[i+1],pixels[i+2])>185)bright+=alpha;
    }
    if(ink>w*h*255*.76||bright>ink*.32)return;
  }
  const rgb=reverse?parseInt(reverse.slice(1),16):0xfff9ed;
  for(let i=0;i<pixels.length;i+=4){
    if(!pixels[i+3])continue;
    const r=pixels[i],b=pixels[i+2],green=pixels[i+1];
    if(reverse){
      if(Math.min(r,green,b)<185)continue;
    }else if(blue){
      if(b<=r||b<=green)continue;
    }else if(Math.max(r,green,b)>145||.213*r+.715*green+.072*b>118)continue;
    pixels[i]=rgb>>16;pixels[i+1]=(rgb>>8)&255;pixels[i+2]=rgb&255;
  }
  g.putImageData(row,x+skip,y);
}

function distance(a:Corner,b:Corner){
  return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
}

// One local atlas per detailed site. Repeat signs on gates, towers and pylons
// share rows. The first frame and unavailable logos use typeset captions.
export function installSigns(group:T.Group,signs:FacadeSign[],coverage?:SiteCoverage,origin:Corner=[0,0,0]){
  if(typeof document==='undefined'||!signs.length)return;
  const rows=new Map<string,number>();
  const labels:{caption:string;logo:string|null;color:string;ratio:number;dark:boolean;paintMark?:FacadeSign["paintMark"]}[]=[];
  const slots=signs.map(({caption,logo=caption,color,backing,paintMark,a,b,c})=>{
    const ratio=distance(a,b)/distance(a,c);
    const dark=backing?brightness(backing)<151:brightness(color)>190;
    if(backing&&Math.abs(brightness(color)-brightness(backing))<76)color=dark?'#fff9ed':'#163350';
    const key=(paintMark?"vector:":"")+logo+'|'+caption+'|'+color+'|'+dark+'|'+ratio.toFixed(2);
    if(!rows.has(key)){
      rows.set(key,labels.length);
      labels.push({caption,logo,color,ratio,dark,paintMark});
    }
    return rows.get(key)!;
  });
  const canvas=document.createElement('canvas');
  // Tall film artwork shares the multiplex atlas with wide letters. Keep its
  // source proportions in texels so the mip filter preserves the printed title.
  const posters=labels.some(({logo})=>logo==='INTO THE DEEP'||logo==='THE ODYSSEY');
  const pitch=Math.min(posters?200:80,Math.max(16,Math.floor(2048/rows.size)));
  const height=pitch-8;
  const atlasWidth=Math.min(640,Math.ceil(height*Math.max(1,...labels.map(l=>l.ratio))));
  const rowWidth=(i:number)=>posters?Math.min(atlasWidth,Math.ceil(labels[i].ratio*height)):atlasWidth;
  canvas.width=atlasWidth+8;
  canvas.height=rows.size*pitch;
  const ctx=canvas.getContext('2d',{willReadFrequently:labels.some(label=>label.dark||label.logo==='GRILL-9'||!!reverseInk[label.logo??''])});
  if(!ctx)return;
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  const positions:number[]=[],uv:number[]=[],indices:number[]=[];
  for(const [i,{a,b,c}] of signs.entries()){
    const row=slots[i],v=1-(row*pitch+4)/canvas.height,h=height/canvas.height;
    const u=4/canvas.width,right=(4+rowWidth(row))/canvas.width;
    uv.push(u,v-h,right,v-h,u,v,right,v);
    const d:Corner=[b[0]+c[0]-a[0],b[1]+c[1]-a[1],b[2]+c[2]-a[2]];
    for(const p of [a,b,c,d])positions.push(p[0]-origin[0],p[1]-origin[1],p[2]-origin[2]);
    const n=i*4;
    indices.push(n,n+1,n+2,n+2,n+1,n+3);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // Keep lit letters and painted boards in one atlas and one draw call.
  const lighting=new Uint8Array(signs.length*4);
  signs.forEach(({lit},i)=>lighting.fill(lit?255:16,i*4,i*4+4));
  geometry.setAttribute('signLight',new T.BufferAttribute(lighting,1,true));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material=new T.MeshLambertMaterial({
    map,transparent:true,depthWrite:false,emissiveMap:map,emissive:'#fff9ee',emissiveIntensity:.16,
  });
  material.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader
      .replace('#include <common>','#include <common>\nattribute float signLight; varying float vSignLight;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvSignLight = signLight;');
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <common>','#include <common>\nvarying float vSignLight;')
      .replace('#include <emissivemap_fragment>','totalEmissiveRadiance *= vSignLight;\n#include <emissivemap_fragment>');
  };
  material.customProgramCacheKey=()=> 'lit-facade-letters';
  if(coverage)applySiteCoverage(material,coverage,true);
  const mesh=new T.Mesh(geometry,material);
  mesh.name='facade-signs';
  group.add(mesh);
  let disposed=false;
  material.addEventListener('dispose',()=>{disposed=true;map.dispose();});

  function paint(i:number,image?:HTMLImageElement){
    const {caption,color,ratio,logo,dark}=labels[i],width=rowWidth(i);
    const g=ctx!;
    g.save();
    g.translate(4,i*pitch+4);
    g.scale(width/ratio,height);
    g.clearRect(0,0,ratio,1);
    const mark=labels[i].paintMark;
    if(mark){
      g.fillStyle=color;
      mark(g,ratio);
    }else if(image){
      // Preserve the original aspect ratio and let the actual wall, fins or
      // fascia show through the transparent space between channel letters.
      // Use the printed area of marks delivered on a transparent canvas.
      const key=logo?.trim().toUpperCase()??'';
      const marquee=key==='INORBIT';
      const [sx,sy,sw,sh]=key==='RATNADEEP'&&ratio>6?[0,0,768,103]:
        logo==='DOMINOS PIZZA'?[3,15,228,55]:marquee?[0,0,768,211]:
        key==='SWISS CASTLE'?[165,0,170,170]:
        key==='DADU’S'?[17,64,531,249]:
        logo==='BROADWAY'?[73,352,935,375]:
        logo==='KIA'?[0,151,384,82]:logo==='COPART'?[0,124,400,152]:logo==='CMR'?[258,310,564,345]:logo==='RS BROTHERS'?[8,32,284,76]:
        logo==='GRILL-9'?[82,254,271,60]:logo==='GRILL-9 CHEF'?[71,28,296,329]:
        key==="VAC'S"?[96,57,371,211]:
        logo==='LE VANTAGE'?[55,76,77,32]:logo==='THEORY'?[0,177,606,134]:
        [0,0,image.naturalWidth,image.naturalHeight];
      const aspect=sw/sh;
      const w=Math.min(aspect,ratio),h=w/aspect;
      g.imageSmoothingQuality='high';
      if(logo==='BAJAJ ELECTRONICS'&&ratio>6){
        // The Lakdikapul sign puts the two rows of the same mark side by side.
        const scale=Math.min(.94,ratio/11.6),x=(ratio-11.6*scale)/2,top=(1-scale)/2;
        g.drawImage(image,18,48,376,109,x,top,3.45*scale,scale);
        g.drawImage(image,18,167,376,50,x+4.08*scale,top,7.52*scale,scale);
      }else g.drawImage(image,sx,sy,sw,sh,(ratio-w)/2,(1-h)/2,w,h);
      if(logo==='GRILL-9'){
        // Knock out the paper between the letters of the supplied red wordmark.
        const row=g.getImageData(4,i*pitch+4,width,height),px=row.data;
        for(let j=0;j<px.length;j+=4){
          px[j+3]*=Math.min(1,Math.max(0,(237-px[j+1])/193));
        }
        g.putImageData(row,4,i*pitch+4);
      }
      // Fine serif strokes disappear in the smaller mip levels. Widen
      // their ink in atlas space without changing the sign or its panel.
      if(logo==='D E SHAW & CO'||logo==='MARIGOLD'||logo==='GREENPARK'){
        for(const dx of [-.012,.012])g.drawImage(image,(ratio-w)/2+dx,(1-h)/2,w,h);
      }
      // Channel letters on dark fascia use the illuminated variant. Clip
      // compositing to this row so neighbouring brands retain their colour.
      if(dark&&channelLetters.has(key)){
        g.beginPath();
        g.rect(0,0,ratio,1);
        g.clip();
        g.globalCompositeOperation='source-in';
        g.fillStyle=logo==='HARD ROCK CAFE'?'#ffd171':logo==='AWFIS'?'#e8dced':'#fff9ed';
        g.fillRect(0,0,ratio,1);
      }else if(!marquee&&(dark||reverseInk[key])){
        const bw=Math.max(1,Math.round(width*w/ratio)),bh=Math.max(1,Math.round(height*h));
        adaptInk(g,4+Math.floor((width-bw)/2),i*pitch+4+Math.floor((height-bh)/2),bw,bh,key,dark?undefined:reverseInk[key]);
      }
    }else{
      g.font='bold 96px Arial, sans-serif';
      g.fillStyle=color;
      const metrics=g.measureText(caption);
      const h=metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent;
      // The fascia bounds are a maximum. Fit the glyphs in wall coordinates
      // before the atlas transform so long panels never stretch short names.
      const scale=Math.min(ratio/Math.max(1,metrics.width),.93/Math.max(1,h));
      g.translate(ratio/2,.5);
      g.scale(scale,scale);
      g.fillText(caption,-metrics.width/2,(metrics.actualBoundingBoxAscent-metrics.actualBoundingBoxDescent)/2);
    }
    g.restore();
    map.needsUpdate=true;
  }
  labels.forEach((_,i)=>paint(i));
  // A painted inscription must survive even a matching brand name.
  if(labels.every(label=>label.logo===null||label.paintMark))return;
  // Preview generation and distant placeholders never load the logo registry.
  void import('./facade-logos').then(({facadeLogos})=>{
    if(disposed)return;
    const byURL=new Map<string,number[]>();
    for(const [i,{logo}] of labels.entries()){
      if(logo===null||labels[i].paintMark)continue;
      const url=facadeLogos.get(logo.trim().toUpperCase());
      if(!url)continue;
      if(!byURL.has(url))byURL.set(url,[]);
      byURL.get(url)!.push(i);
    }
    for(const [url,indices] of byURL){
      const image=new Image();
      image.onload=()=>{
        if(!disposed&&image.naturalHeight&&image.naturalWidth)for(const i of indices)paint(i,image);
      };
      image.src=url;
    }
  }).catch(()=>{/* Keep the caption when the registry is offline. */});
}
