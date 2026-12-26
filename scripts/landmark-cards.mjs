import {createCanvas,GlobalFonts,loadImage} from '@napi-rs/canvas';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {project} from '../src/geo.mjs';

const unpack=file=>JSON.parse(gunzipSync(readFileSync(file+'.json.gz')));

// Orthographic neighbourhoods use the map's own road, lake and building tiles.
// Limit the decoded tile cache so CI doesn't need the whole city in memory.
function neighbourhoods(g){
  const {water,parks,meta}=JSON.parse(readFileSync('public/data/region.json'));
  const sources=[['buildings',meta.tileSize]];
  for(const area of ['iit-hyderabad','reservoirs','ramoji']){
    const folder='extensions/'+area;
    const extension=unpack('public/data/'+folder+'/manifest');
    sources.push([folder,extension.tileSize]);
    water.push(...extension.water);
    parks.push(...extension.parks);
  }
  const grid=new Map();
  function put({p,k},kind){
    if(!p?.length)return;
    let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
    for(const [x,z] of p){
      x0=Math.min(x0,x); x1=Math.max(x1,x);
      z0=Math.min(z0,z); z1=Math.max(z1,z);
    }
    const item={p,kind,major:/primary|secondary|trunk|motorway/.test(k),x0,x1,z0,z1};
    for(let i=Math.floor(x0/100);i<=Math.floor(x1/100);i++){
      for(let j=Math.floor(z0/100);j<=Math.floor(z1/100);j++){
        const key=i+','+j;
        if(!grid.has(key))grid.set(key,[]);
        grid.get(key).push(item);
      }
    }
  }
  for(const park of parks)if(park.k!=='apron')put(park,'park');
  for(const lake of water)put(lake,'water');
  for(const road of JSON.parse(readFileSync('public/data/road-centerlines.json')))put(road,'road');
  const tiles=new Map();
  function tile(file){
    if(!tiles.has(file)){
      const {roads=[],buildings=[]}=existsSync(file+'.json.gz')?unpack(file):{};
      const blocks=buildings.map(({p,h,estimatedHeight})=>({
        p,h:h||estimatedHeight||.65,x:p[0][0],z:p[0][1],
      }));
      tiles.set(file,{blocks,roads});
      if(tiles.size>24)tiles.delete(tiles.keys().next().value);
    }
    return tiles.get(file);
  }
  const roofs=['#ccc3ae','#b4b6aa','#d8d1c4','#b9ae9a','#c7b9a5'];
  return (x,z)=>{
    const X=(u,v)=>600+(u-x)*14-(v-z)*6;
    const Y=(u,v)=>257+(v-z)*8.4+(u-x)*3.6;
    function trace(p,height=0){
      g.beginPath();
      for(const [u,v] of p)g.lineTo(X(u,v),Y(u,v)-height);
    }
    g.fillStyle='#c6c6b5';g.fillRect(0,0,1200,630);
    const features=new Set(),blocks=[];
    for(let i=Math.floor((x-60)/100);i<=Math.floor((x+60)/100);i++){
      for(let j=Math.floor((z-60)/100);j<=Math.floor((z+60)/100);j++){
        for(const f of grid.get(i+','+j)??[]){
          if(f.x0<x+60&&f.x1>x-60&&f.z0<z+60&&f.z1>z-60)features.add(f);
        }
      }
    }
    for(const [folder,size] of sources){
      for(let i=Math.floor((x-60)/size);i<=Math.floor((x+60)/size);i++){
        for(let j=Math.floor((z-60)/size);j<=Math.floor((z+60)/size);j++){
          const data=tile('public/data/'+folder+'/'+i+'_'+j);
          for(const road of data.roads)features.add({...road,kind:'road'});
          for(const b of data.blocks){
            const u=X(b.x,b.z),v=Y(b.x,b.z);
            if(u>-60&&u<1260&&v>-50&&v<700)blocks.push(b);
          }
        }
      }
    }
    g.lineJoin=g.lineCap='round';
    for(const {p,kind,major} of features){
      trace(p);
      if(kind==='road'){
        g.strokeStyle='#796f62';g.lineWidth=major?14:6;g.stroke();
        g.strokeStyle='#59615f';g.lineWidth=major?11:4;g.stroke();
      }else{
        g.fillStyle=kind==='water'?'#5386a9':'#79966b';g.fill();
      }
    }
    blocks.sort((a,b)=>Y(a.x,a.z)-Y(b.x,b.z));
    for(const {p,h,x:u,z:v} of blocks){
      const height=Math.min(h,10)*12;
      trace(p);g.fillStyle='#5e6159';g.fill();
      // Connect each roof to its footprint with a sunlit and a shaded face.
      for(let i=0;i<p.length;i++){
        const [a,b]=p[i],[c,d]=p[(i+1)%p.length];
        const l=X(a,b),r=X(c,d),m=Y(a,b),n=Y(c,d);
        g.beginPath();g.moveTo(l,m);g.lineTo(r,n);g.lineTo(r,n-height);g.lineTo(l,m-height);g.closePath();
        g.fillStyle=(r-l)*(m-n)>0?'#928d7c':'#5b6864';g.fill();
      }
      trace(p,height);g.fillStyle=roofs[Math.floor(Math.abs(u+v)*10)%roofs.length];g.fill();
      g.lineWidth=.8;g.strokeStyle='#fbf8e75a';g.stroke();
    }
    g.beginPath();g.arc(600,257,16,0,Math.PI*2);
    g.fillStyle='#b84d32';g.fill();g.lineWidth=5;g.strokeStyle='#fffdf4';g.stroke();
  };
}

export const mapCredits='© OpenStreetMap contributors  ·  Overture Maps  ·  Copernicus WorldDEM-30';
export const loadLakeView=()=>loadImage('public/place-previews/hussain-sagar.webp');

export function loadBrand(){
  if(!GlobalFonts.registerFromPath('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2','Inter'))
    throw new Error('Missing Inter font');
  return loadImage('public/mascot.svg');
}

// Both social card sizes use the same mascot and wordmark in 1200×630 coordinates.
async function branding(g){
  const mascot=await loadBrand();
  const paper=g.createLinearGradient(0,312,0,614);
  for(const [stop,alpha] of [[0,0],[.24,.15],[.54,.77],[.78,.97],[1,1]])
    paper.addColorStop(stop,'rgba(248,244,232,'+alpha+')');
  return ()=>{
    g.fillStyle=paper;g.fillRect(0,0,1200,630);
    g.drawImage(mascot,46,513,72,72);
    g.fillStyle='#26372f';g.font='bold 43px Inter';g.fillText('Small Hyderabad',129,565);
    const divider=129+g.measureText('Small Hyderabad').width+27;
    g.textAlign='right';g.font='11px Inter';
    g.fillText(mapCredits,1170,610);
    g.textAlign='left';
    return divider;
  };
}

function drawScene(g,picture){
  const scale=Math.max(1200/picture.width,630/picture.height);
  g.drawImage(picture,600-picture.width*scale/2,310-picture.height*scale/2,picture.width*scale,picture.height*scale);
}

export async function homeCard(){
  const canvas=createCanvas(2400,1260),g=canvas.getContext('2d');
  g.scale(2,2);
  const drawBrand=await branding(g);
  drawScene(g,await loadLakeView());
  // Soften the city at the edges of the wide lake view.
  const haze=g.createRadialGradient(620,238,290,620,238,655);
  haze.addColorStop(0,'rgba(248,244,232,0)');
  haze.addColorStop(1,'rgba(248,244,232,.72)');
  g.fillStyle=haze;g.fillRect(0,0,1200,630);
  drawBrand();
  return canvas.toBuffer('image/jpeg',82);
}

export async function cardRenderer(){
  const canvas=createCanvas(1200,630),g=canvas.getContext('2d');
  let map;
  const compact=createCanvas(800,420);
  const scaled=compact.getContext('2d');
  scaled.imageSmoothingQuality='high';
  const thumb=createCanvas(192,132);
  const drawBrand=await branding(g);
  return async (place,preview)=>{
    if(preview){
      const picture=await loadImage(preview);
      // Keep full resolution for crawlers, ship a small image for Featured.
      thumb.getContext('2d').drawImage(picture,0,0,192,132);
      writeFileSync('dist/place-previews/'+place.id+'.webp',thumb.toBuffer('image/webp',82));
      drawScene(g,picture);
    }else{
      map??=neighbourhoods(g);
      map(...project(place.lon,place.lat));
    }
    const divider=drawBrand();
    g.fillStyle='#acae9e';g.fillRect(divider,530,2,40);
    const left=divider+29,width=1145-left;
    g.fillStyle='#26372f';g.font='bold 38px Inter';
    if(g.measureText(place.name).width<=width)g.fillText(place.name,left,563);
    else{
      const words=place.name.split(' ');
      let split=1;
      for(let i=2;i<words.length;i++){
        if(Math.abs(words.slice(0,i).join(' ').length-place.name.length/2)<
           Math.abs(words.slice(0,split).join(' ').length-place.name.length/2))split=i;
      }
      g.font='bold 30px Inter';
      g.fillText(words.slice(0,split).join(' '),left,545,width);
      g.fillText(words.slice(split).join(' '),left,580,width);
    }
    // Preserve fine model detail on featured cards. Simpler neighbourhood
    // art uses the same aspect ratio and a smaller JPEG for link previews.
    const output=preview?canvas:compact;
    if(!preview)scaled.drawImage(canvas,0,0,compact.width,compact.height);
    return {bytes:output.toBuffer('image/jpeg',preview?77:65),width:output.width,height:output.height};
  };
}
