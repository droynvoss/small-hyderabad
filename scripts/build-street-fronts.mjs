// Run node scripts/build-street-fronts.mjs after changing these illustrations.
// One tiny atlas, generated offline so there are no canvas/font costs on phones.
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync } from 'node:fs';

const atlas=createCanvas(512,768),c=atlas.getContext('2d');
function rect(x,y,w,h,fill){
  c.fillStyle=fill;c.fillRect(x,y,w,h);
}
function dot(x,y,r,fill){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();
}
function arch(x,y,w,h,fill){
  dot(x+w/2,y+w/2,w/2,fill);
  rect(x,y+w/2,w,h-w/2,fill);
}
function plant(x,y){
  rect(x-4,y-7,8,7,'#ae654a');rect(x-5,y-8,10,2,'#d1885b');
  for(const t of [-1,0,1]){
    dot(x+t*4,y-13+Math.abs(t)*3,4,'#425438');
    dot(x+t*4,y-14+Math.abs(t)*3,2,'#869458');
  }
}
const ivory='#fff1cf',shadow='#29353a',gold='#edb65e',stone='#cbbca6';
const homes=[
  ['#e4dbca','#685038'],['#cdc2ad','#613b2e'],['#d4cdc3','#494246'],
  ['#dfcbaf','#766754'],['#eac995','#2e605d']
];
function home(i){
  const [plaster,wood]=homes[i];
  rect(0,0,128,64,plaster);
  rect(0,0,128,5,stone);
  rect(0,6,128,4,'#948778');
  rect(0,56,128,8,'#968775');
  rect(3,60,122,4,'#d2c3ad');
  if(i===4){
    for(let x=8;x<120;x+=40){
      arch(x-3,9,38,48,ivory);arch(x,12,32,45,wood);
      arch(x+3,16,26,41,shadow);
      for(let y=29;y<57;y+=4)rect(x+4,y,24,2,wood);
    }
  }else{
    rect(6,12,45,46,shadow);rect(9,14,39,44,wood);
    for(let y=16;y<56;y+=5)rect(10,y,37,1,'#382d28');
    rect(42,31,1.5,14,gold);
    rect(58,12,63,39,ivory);rect(61,15,57,32,'#30434a');
    for(let x=66;x<116;x+=11){
      rect(x,15,6,30,'#445a60');
      rect(x+6,15,2,31,plaster);
    }
    if(i===1||i===3)for(let y=15;y<47;y+=6)rect(61,y,57,2,wood);
    rect(56,46,67,4,wood);
    if(i===2)for(let j=0;j<4;j++)rect(0,15+j*10,6,2,shadow);
  }
  for(const x of [54,112])plant(x,60);
}
const shops=[
  ['BOOKS','#73322e','books'],['STATIONERY','#1a5768','books'],['PUBLISHERS','#44542a','arches'],
  ['ACADEMY','#25519a','glass'],['SWEETS','#9d2532','sweets'],['EXAM PREP','#692f71','glass'],
  ['SOFTWARE','#153d73','glass'],['IT TRAINING','#a63929','glass'],['CODING','#215966','glass'],
  ['CAFE','#405443','cafe'],['STUDIO','#473439','glass'],['BAKERY','#8a4c39','cafe'],
  ['ELECTRONICS','#1c4575','glass'],['MOBILES','#286568','glass'],['FASHION','#913957','fabric'],
  ['WHOLESALE','#833d25','cartons'],['TRADERS','#245a5f','cartons'],['GODOWN','#454d5a','shutters'],
  ['BOUTIQUE','#49334b','fabric'],['GALLERY','#514235','glass'],['COUTURE','#383b3a','fabric'],
  ['BANGLES','#872e3a','arches'],['PEARLS','#13584e','arches'],['ATTAR','#54325b','arches']
];
function shop([text,colour,kind]){
  rect(0,0,128,64,stone);
  rect(4,17,120,44,shadow);rect(4,61,120,3,ivory);
  for(let x=7;x<=90;x+=39){
    rect(x,21,35,38,'#48616a');
    rect(x+5,21,6,38,'#587582');
    rect(x,22,35,2,ivory);
    if(kind==='arches'){
      rect(x-3,19,41,42,'#e2c48e');
      arch(x,20,35,40,ivory);arch(x+2,22,31,38,colour);
      arch(x+4,24,27,36,shadow);
      for(let j=0;j<4;j++)dot(x+9+j*6,48,2.3,gold);
    }else if(kind==='books'||kind==='fabric'){
      if(x===46)continue;
      for(let y=27;y<58;y+=10){
        rect(x,y+8,35,2,'#563926');
        for(let j=0;j<8;j++){
          const dye=[ivory,gold,'#9c4738','#416764','#b48265'][(x+y+j*3)%5];
          if(kind==='books')rect(x+j*4,y+j%3,3,8-j%3,dye);
          else rect(x+(j%2)*17,y+(j%4)*2,15,2,dye);
        }
      }
    }else if(kind==='cartons'||kind==='shutters'){
      rect(x,20,35,40,'#4c4940');
      for(let y=20;y<(kind==='shutters'?60:36);y+=3)rect(x,y,35,2,'#8a908f');
      if(kind==='cartons'&&x!==46)for(let j=0;j<5;j++){
        const a=x+1+j%3*11,b=52-Math.floor(j/3)*8;
        rect(a,b,10,7,'#b6854b');rect(a+4,b,2,7,stone);
      }
    }else if(kind==='cafe'){
      rect(x,45,35,12,'#684734');rect(x,43,35,3,gold);
      rect(x+17,20,1,11,shadow);dot(x+17,31,4,gold);
      plant(x+5,60);
    }else{
      rect(x+17,21,2,38,stone);
      rect(x,32,35,1.5,stone);rect(x,46,35,2.5,colour);
      if(kind==='sweets'&&x!==46){
        rect(x+4,25,27,30,colour);
        for(let j=0;j<3;j++){
          rect(x+5,32+j*8,25,2,ivory);
          for(let n=0;n<4;n++)dot(x+8+n*6,30+j*8,2.5,j===1?ivory:gold);
        }
      }
    }
  }
  rect(3,0,122,19,colour);rect(3,18,122,1,gold);
  rect(1,19,126,2,'#302932');
  if(kind==='sweets')for(let x=6;x<124;x+=6)dot(x,18,1.4,ivory);
  // Small enamel shop symbols, not names for unsurveyed businesses.
  if(!text){
    if(kind==='cafe'){
      rect(55,6,16,9,ivory);dot(72,10,4,ivory);dot(72,10,2,colour);
      rect(51,16,25,1.5,gold);
    }else if(kind==='sweets'){
      for(let j=-1;j<=1;j++)dot(64+7*j,10+Math.abs(j)*2,3.5,ivory);
    }else{
      rect(51,8,26,8,ivory);rect(54,6,20,8,gold);rect(63,5,2,10,colour);
    }
    return;
  }
  c.font=(kind==='arches'||kind==='cafe'?'bold 16px Georgia':'bold 16px Arial');
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=ivory;
  c.fillText(text,64,10,111);
}

// Upper-storey tiles. Deep reveals, sun screens and planter boxes all sit
// within the existing street elevation, even along tight property lines.
function balcony(i){
  const villa=i===29,flats=i===30;
  const plaster=villa?'#e8dbc7':flats?'#d1c5b2':'#d7ae78';
  rect(0,0,128,64,plaster);
  rect(0,5,128,5,'#997e65');
  rect(6,10,116,43,shadow);
  if(villa){
    for(let x=8;x<88;x+=26){
      rect(x,12,24,36,'#475f67');rect(x+3,12,8,32,'#6a8382');
      rect(x+20,12,2,32,'#bfb4a4');
    }
    for(let x=89;x<122;x+=5)rect(x,11,3,38,'#966941');
    rect(4,36,120,17,'#577d7e');rect(4,35,120,2,ivory);
    for(let x=13;x<120;x+=26)rect(x,37,1.8,15,stone);
    for(let x=81;x<115;x+=10)plant(x,50);
    rect(72,44,49,10,'#bd9676');
  }else{
    if(flats){
      for(let x=12;x<110;x+=54){
        rect(x,14,46,37,'#415965');rect(x+3,14,12,36,'#577784');
        rect(x+21,14,3,37,stone);rect(x,21,46,2,stone);
      }
      rect(60,10,7,42,plaster);
      rect(97,15,22,13,stone);dot(112,21,5,shadow);
      for(let y=18;y<26;y+=2)rect(100,y,6,1,shadow);
    }else{
      for(let x=3;x<122;x+=31){
        rect(x,9,30,43,plaster);
        arch(x+1,10,28,40,ivory);arch(x+3,12,24,39,'#2a5751');
        rect(x+14,18,2,30,shadow);
        for(let y=22;y<41;y+=4)rect(x+4,y,22,1.7,shadow);
      }
    }
    plant(20,50);plant(30,50);plant(101,50);
    const trim=flats?'#e8e0d9':'#f4d5a9';
    rect(3,34,122,3,trim);
    for(let x=6;x<124;x+=7)rect(x,36,flats?1.6:3,16,trim);
    rect(4,49,120,5,trim);
  }
  rect(0,53,128,3,ivory);rect(0,57,128,3,'#a28c77');
}

// Five more street scenes. Keep the highlights chunky enough to read
// when a complete bay is little more than twenty pixels wide.
function pane(x,y,w,h,frame){
  rect(x-2,y-2,w+4,h+4,frame);
  rect(x,y,w,h,'#293b48');
  rect(x+2,y+3,w-4,h-4,'#436473');
  rect(x+3,y+3,w*.29,h-4,'#62818a');
  rect(x+w*.48,y,2,h,frame);
  rect(x,y+6,w,1.5,frame);
  rect(x,y,w,3,'rgba(20,28,39,.5)');
}
function screen(x,y,w,h){
  rect(x,y,w,h,'#b9704d');
  for(let a=x+3;a<x+w-3;a+=6)for(let b=y+3;b<y+h-2;b+=6){
    rect(a,b,4,3,'#613c38');rect(a,b+3,4,1,'#e9a467');
  }
}
function flowers(x,y,n){
  rect(x-5,y-7,n*7+5,9,'#9c5445');
  rect(x-6,y-9,n*7+7,3,'#db8758');
  for(let i=0;i<n;i++){
    const a=x+i*7,b=y-10-(i*11)%7;
    dot(a,b,6,'#405d47');dot(a+1,b-3,4,'#85a35d');
    if(i%3!==2)dot(a-2,b-1,2,i%3?'#f38276':'#ffcd77');
  }
}
// Grilled gates, brick breeze blocks, timber fins, low garden parapets.
function garden(i,upper){
  const plaster=['#efdfbd','#c7dad1','#f1e8d9'][i];
  const wood=['#385f62','#834535','#734834'][i];
  rect(0,0,128,64,plaster);
  rect(4,9,120,46,'#947d6d');
  rect(6,12,116,42,'#c4afa0');
  pane(11,15,32,36,ivory);
  pane(53,14,38,38,wood);
  if(i===2){
    for(let x=97;x<=120;x+=4)rect(x,7,2.8,49,wood);
  }else screen(96,11,24,45);
  if(upper){
    rect(6,33,116,2,ivory);
    for(let x=8;x<120;x+=8)rect(x,35,2,16,wood);
    rect(5,47,118,8,plaster);
    rect(5,46,118,2,ivory);
    if(i===2)flowers(64,53,7);else flowers(17,53,4+i*2);
  }else{
    rect(8,15,37,43,wood);
    for(let y=18;y<57;y+=5)rect(10,y,33,2,shadow);
    rect(37,27,2,15,gold);
    rect(47,39,77,17,plaster);rect(45,38,79,3,ivory);
    flowers(52,55,4);plant(109,55);
  }
  rect(0,56,128,8,'#a09387');rect(2,54,124,3,ivory);
  rect(0,6,128,6,'rgba(39,36,48,.25)');
  rect(0,2,128,5,plaster);
}
function gallery(i){
  // Abids: recessed teak shutters, pale stone arcade and stepped cornice.
  const plaster=['#edc486','#f3d2ae','#e4b496'][i];
  rect(0,0,128,64,plaster);
  rect(0,7,128,5,'#986853');
  for(let x=8;x<120;x+=38){
    if(i===1)pane(x+1,15,32,31,ivory);
    else{
      arch(x,11,34,38,ivory);arch(x+3,14,28,34,i?'#663931':'#294f53');
      for(let y=29;y<46;y+=4)rect(x+4,y,26,2,shadow);
      rect(x+16,15,2,32,stone);
    }
  }
  rect(4,36,120,3,ivory);
  for(let x=7;x<124;x+=7)rect(x,38,3,13,ivory);
  rect(0,49,128,5,ivory);
  rect(0,54,128,3,'#976751');
  rect(0,57,128,4,plaster);
  for(let x=7;x<120;x+=19)rect(x,55,5,5,ivory);
}
function storey(i){
  // Glass studios in the hills, shaded loggias along Fifth Avenue.
  const trim=i<2?'#b88257':'#ebe4cb';
  rect(0,0,128,64,i<2?'#e3d3c0':'#d2d6c6');
  rect(3,9,122,43,shadow);
  for(let x=9;x<117;x+=38)pane(x,14,34,35,trim);
  if(i===0||i===3)for(let x=6;x<40;x+=5)rect(x,8,3,44,'#a86f4b');
  if(i>1)screen(96,8,24,44);
  rect(4,39,120,12,'#486a6a');rect(4,37,120,2,ivory);
  for(let x=6;x<123;x+=19)rect(x,39,2,12,trim);
  flowers(i%2?9:60,54,7);
  rect(0,52,128,3,ivory);rect(0,55,128,4,'#85736b');
}

const avenue=[['','#326457','cafe'],['','#986348','sweets'],['','#56687b','books']];
for(let i=0;i<48;i++){
  c.save();c.translate((i%4)*128,Math.floor(i/4)*64);
  if(i<5)home(i);
  else if(i<29)shop(shops[i-5]);
  else if(i<32)balcony(i);
  else if(i<35)shop(avenue[i-32]);
  else if(i<41)garden((i-35)%3,i>=38);
  else if(i<44)gallery(i-41);
  else storey(i-44);
  c.restore();
}
writeFileSync(new URL('../src/street-fronts.webp',import.meta.url),atlas.toBuffer('image/webp',100));
