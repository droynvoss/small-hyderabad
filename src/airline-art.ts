import marks from './airline-wordmarks.json' with {type:'json'};

/** Side-view atlas. The mesh supplies the silhouette and glazing. */
export function drawAirlineArt(ctx: CanvasRenderingContext2D, airline: string, side: 1 | -1): void {
  const white = '#fafaf8';
  function rect(color: string, x: number, y: number, w: number, h: number) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }
  function base(fin: string, engine = white, body = white) {
    rect(body, 0, 0, 2048, 200);
    rect(fin, 0, 220, 512, 292);
    rect(engine, 600, 300, 150, 150);
  }
  function shape(color: string, path: string) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }
  // Outlines use a common 555-unit width. Flip the placement on the
  // starboard texture, leaving the individual letters legible on both sides.
  function mark(key:keyof typeof marks,x:number,y:number,w:number,h:number,color:string,split?:[number,string]){
    const [height,outline]=marks[key];
    ctx.save();
    ctx.translate(side===1?x:x+w,y);
    ctx.scale(side*w/555,h/Number(height));
    ctx.fillStyle=color;
    if(split){
      const stripe=ctx.createLinearGradient(0,0,555,0);
      stripe.addColorStop(split[0],color);
      stripe.addColorStop(split[0],split[1]);
      ctx.fillStyle=stripe;
    }
    ctx.fill(new Path2D(String(outline)),'evenodd');
    ctx.restore();
  }
  // Mirror each complete wordmark, including runs in different colours, in place.
  function title(x: number, baseline: number, width: number, font: string, ...runs: [string, string][]) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    const lengths = runs.map(([text]) => ctx.measureText(text).width);
    ctx.translate(side === 1 ? x : x + width, baseline);
    ctx.scale(side * width / lengths.reduce((a, b) => a + b), 1);
    runs.forEach(([text, color], i) => {
      ctx.fillStyle = color;
      ctx.fillText(text, 0, 0);
      ctx.translate(lengths[i], 0);
    });
    ctx.restore();
  }
  // Side view in a 2048 by 512 strip. Keep x=102, y=41 white for unpainted faces.
  function coat(engine=white,body=white){
    rect(body,0,0,2048,512);
    rect(engine,400,32,450,180);
    rect('#fff',0,0,204,96);
  }
  function dot(color:string,x:number,y:number,rx:number,ry=rx){
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    ctx.fill();
  }
  function tricolour(x:number,y:number){
    rect('#f48222',x,y,31,6);
    rect(white,x,y+6,31,6);
    rect('#168147',x,y+12,31,6);
    dot('#15277b',x+15,y+9,2.8);
  }
  // Main-deck door on the port side. Lower holds load from starboard.
  function freightDoors(wide:boolean|'a330'=false){
    const panel=(x:number,y:number,w:number,h:number)=>{
      ctx.strokeStyle='#818c97';
      ctx.lineWidth=3;
      ctx.strokeRect(x,y,w,h);
      for(let i=0;i<4;i++)rect('#5e6873',x+10+i*(w-26)/3,y+h-8,6,4);
      rect('#bec5cb',x+5,y-3,w-10,4);
    };
    if(side===1&&wide==='a330')panel(320,327,127,85);
    else if(side===1)panel(wide?1390:268,326,wide?130:165,wide?82:94);
    else{
      panel(545,426,95,32);
      panel(1360,426,90,32);
    }
  }
  function sweep(color:string,start=1480){
    shape(color,`M${start} 504 Q${start+210} 359 1860 0 H2048 V512Z`);
  }
  function name(text:string,color:string,width=510,font='bold 51px Arial'){
    title(283,367,width,font,[text,color]);
  }
  ctx.save();
  switch (airline) {
    case 'Stored Kingfisher ATR': {
      // VT-DKH on Knowledge City Road. The bird had been stripped from
      // the tail and engine roundels by the time it reached the plot.
      coat('#b95550','#dedbd0');
      shape('#b64549','M1450 0H2048V345Q1740 325 1450 314Z');
      shape('#912f38','M0 459Q575 437 1290 459L1640 478H0Z');
      shape('#c3b39e','M0 437Q320 455 770 439L1510 454L1540 464L0 472Z');
      for(const [x,y,rx,ry] of [[1850,220,74,64],[588,119,37,39]]){
        ctx.fillStyle='#d6d0bf';
        ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
      }
      mark('KFR',202,326,566,103,'#a12d40');
      rect('#cd833b',1440,339,34,6);rect(white,1440,345,34,6);rect('#548067',1440,351,34,6);
      title(1390,425,120,'bold 22px Arial',['VT-DKH','#824938']);
      title(1622,359,70,'bold 16px Arial',['ATR 72','#834d49']);
      // Fixed streaks under window seals, hinges and the exposed rudder seam.
      shape('#703926','M1983 119L1948 307L1935 313L1944 304Z');
      for(let i=0;i<85;i++){
        const x=195+(i*227)%1450,y=i%3?440:390;
        rect('rgba(127,70,36,.19)',x,y,1+i%4,4+i*17%29);
      }
      for(let i=0;i<580;i++)rect('rgba(136,110,76,.13)',(i*151)%2048,312+(i*73)%154,2+i%5,1+i%3);
      break;
    }
    case 'Airbus A380': {
      // MSN001 at India Aviation 2008. Both meshes sample one continuous
      // projection, including the dark sweep under the horizontal stabilizer.
      const navy='#172e61',grey='#545966';
      coat('#f4f5f7','#f7f8fb');
      shape(navy,'M1595 0H2048V512H1785L1555 382Q1586 352 1595 323Z');
      shape('#295792','M1700 0H2048V164 Q1940 256 1710 205Z');
      // The two sets of curved bands meet near the tip of the vertical fin.
      shape('#659ad1','M1770 88 Q1920 184 1972 0H1992 Q1940 198 1770 106Z');
      shape('#74add7','M1750 126 Q1950 232 2010 0H2030 Q1968 247 1750 144Z');
      shape('#6999c8','M1700 160 Q1952 287 2048 7V62 Q1945 301 1700 179Z');
      shape('#a4d8ed','M1925 0 Q1945 100 2048 108V127 Q1924 116 1904 0Z');
      shape('#95cbe7','M1869 0 Q1905 147 2048 141V162 Q1880 159 1846 0Z');
      shape('#83b5de','M1810 0 Q1850 184 2048 177V199 Q1830 198 1786 0Z');
      shape(white,'M2024 207L1849 355L2048 380V207Z');
      mark('A380',1744,238,185,46,white);
      mark('AIRBUS',side===1?382:542,388,302,34,'#69b3d6');
      mark('A380',side===1?698:382,391,146,27,navy);
      if(side===1){
        title(862,414,614,'27px Arial',['Greener. Cleaner. Quieter. Smarter.',grey]);
      }else{
        title(862,414,211,'27px Arial',['Bubbi Plane',grey]);
      }
      shape('#475463','M0 390 Q44 420 24 480 H0Z');
      for(const [i,color] of ['#194283',white,'#cf303f'].entries())rect(color,1368+12*i,348,12,21);
      title(1414,368,128,'bold 23px Arial',['F-WWOW',navy]);
      break;
    }
    case 'Boeing 777-9': {
      // N779XW at Wings India 2024. White crown, midnight belly, silver
      // pinstripes and the cyan diamond pattern behind the fin numerals.
      const navy='#102f65',blue='#2799d8';
      coat('#f3f5f7','#fafbfc');
      shape('#9edbf6','M0 411 Q321 334 817 396 C1220 452 1500 414 1770 320 H2048 V512 H0Z');
      shape(navy,'M0 416 Q321 342 817 402 C1220 458 1500 420 1770 326 H2048 V512 H0Z');
      for(let i=0;i<6;i++){
        const y=403+i*10;
        shape('#73bde0',`M665 ${y} Q985 ${y+55} 1490 ${y-2*i-2} Q979 ${y+61} 665 ${y}Z`);
      }
      shape(blue,'M1600 372 Q1690 355 1704 268 L1880 0 H2048 V300 Q1830 357 1600 372Z');
      for(let y=70;y<330;y+=12)for(let x=1800-(y-70)*.4;x<2014;x+=14){
        shape('#68c3ed',`M${x} ${y} l7 -4 -3 6 -7 4Z`);
      }
      title(1856,231,111,'bold 144px Arial',['9','#abdef4']);
      mark('B777',1817,246,127,27,white);
      mark('BOEING',276,394,295,51,white);
      mark('B777',151,410,44,9,white);
      title(1504,358,108,'bold 18px Arial',['N779XW',navy]);
      break;
    }
    case 'King Air':
    case 'Citation':
    case 'Executive': {
      const navy=airline==='Citation'?'#792a3c':airline==='King Air'?'#136560':'#17344f',gold='#cea76e';
      base(navy);
      shape(navy,'M163 121 Q835 110 1250 115 Q1600 121 1960 33 Q1740 146 1250 127 Z');
      shape(gold,'M362 128 Q1080 134 1320 133 L1510 129 Q1330 150 362 128');
      shape(gold,'M0 432 L512 301 L512 323 L0 438 Z');
      break;
    }
    case 'Legacy': {
      const stripe='#284664';
      base(stripe);
      shape(stripe,'M380 123 L410 116 H1510 L1110 123 Z');
      shape('#b99051','M440 131 L468 126 H1140 Z M510 113 L540 109 H1120 Z');
      shape('#deb579','M0 371 L58 359 L465 354 L65 367 Z M73 375 L80 370 L500 361 Z');
      break;
    }
    case 'Air India Express': {
      // One side elevation wraps from the belly up the vertical stabilizer.
      // Use a single representative textile pattern across the fleet.
      const orange='#ed4427',red='#cb2335',teal='#13aeb8';
      rect(white,0,0,2048,512);
      rect(orange,400,32,450,180);
      title(558,120,126,'italic bold 44px Arial',['AIX',white]);
      shape(orange,'M405 510 L476 458 Q502 436 537 436 H1210 Q1285 435 1345 510Z');
      ctx.save();
      ctx.clip(new Path2D('M1460 0 H2048 V339 L1710 315 L1480 273Z'));
      ctx.strokeStyle='#d3c5b9';
      ctx.lineWidth=2.4;
      for(let y=6;y<370;y+=44)for(let x=1430;x<2080;x+=44){
        ctx.save();
        ctx.translate(x,y);
        ctx.stroke(new Path2D('M0 -22 L22 0 L0 22 L-22 0Z M0 0 Q-20 -16 0 -12 Q20 -16 0 0 Q16 -20 12 0 Q16 20 0 0 Q20 16 0 12 Q-20 16 0 0 Q-16 20 -12 0 Q-16 -20 0 0Z'));
        ctx.restore();
      }
      ctx.restore();
      shape(teal,'M1660 512 L1755 282 L2048 180 V512Z');
      shape('#038695','M1755 282 L1810 307 L1710 512 H1660Z');
      shape(red,'M1710 512 L1840 207 L2048 126 V512Z');
      shape(orange,'M1840 207 L2048 126 V512 H1760 L1884 250Z');
      shape('#dbada0','M1767 512 L1879 246 L2048 177 V210 L1909 267 L1808 512Z');
      shape('#b57264','M1767 512 L1879 246 L1909 267 L1808 512Z');
      mark('AIC',290,318,286,20,red);
      mark('AXB',290,341,439,50,orange);
      break;
    }
    case 'Emirates': {
      const gold='#b98d44',red='#d51b30';
      coat();
      shape(red,'M390 512 L500 449 H1430 L1550 512Z M1420 463 Q1720 346 1780 246 Q1909 316 2048 269 V365 Q1890 305 1420 463Z');
      shape('#009455','M1690 298 Q1840 87 2048 0 V118 Q1830 146 1690 298Z');
      shape('#161722','M1706 307 Q1820 178 2048 174 V247 Q1846 203 1706 307Z');
      mark('UAE',248,317,468,58,gold);
      title(732,365,202,'bold 50px Arial',['الإمارات',gold]);
      title(530,126,180,'bold 57px Arial',['الإمارات',gold]);
      break;
    }
    case 'Qatar Airways': {
      const burgundy='#680e39',grey='#d7d7d9';
      coat(grey,grey);
      shape(white,'M0 404 H1460 Q1800 404 2048 346 V512 H0Z');
      shape(burgundy,'M1772 294 L1835 208 Q1861 180 1908 194 L1980 174 Q1967 198 1934 206 Q1996 242 2048 336 H1872 Q1872 277 1848 258 L1801 311Z M1845 202 Q1910 112 2048 74 Q1941 121 1869 204Z M1869 199 Q1950 138 2048 131 Q1950 158 1896 200Z');
      shape(grey,'M1811 294 L1870 230 Q1900 228 1969 343 H1938 Q1903 262 1865 251Z');
      dot(grey,1856,219,7,4);
      mark('QTR',266,324,403,58,burgundy);
      title(691,362,227,'bold 48px Arial',['القطرية','#77757a']);
      break;
    }
    case 'Etihad Airways': {
      const bronze='#ab7739';
      coat('#f5efdf','#f5efdf');
      sweep('#d7b675',1320);
      shape('#e7d4ad','M1350 480 L1670 300 L1570 441Z M1860 0 L1954 0 L1923 189 L1740 327Z');
      shape(bronze,'M1670 300 L1740 327 L1570 441Z M1923 189 L2048 128 L2048 270Z M1740 327 L1923 189 L1840 350Z');
      shape('#936132','M1570 441 L1740 327 L1840 350Z M1954 0 H2048 V128 L1923 189Z');
      shape('#c69247','M1840 350 L1923 189 L2048 270Z M1740 327 L1690 264 L1923 189Z');
      shape('#f5deb1','M1840 350 L2048 270 V395Z');
      mark('ETD',270,327,468,39,bronze);
      mark('ETDar',769,323,192,45,bronze);
      break;
    }
    case 'Singapore Airlines': {
      const navy='#142c50',gold='#e2aa39';
      coat();
      shape(gold,'M0 394 L180 367 H1580 Q1750 367 1820 302 L2048 275 V326 Q1790 402 1570 402 H180Z');
      shape(navy,'M0 394 L180 374 H1580 Q1750 374 1820 310 L2048 282 V319 Q1790 395 1570 395 H180Z');
      shape(navy,'M1680 349 L1870 0 H2048 V325Z');
      shape(gold,'M1798 270 L1844 229 H1880 L1980 103 L1932 226 Q1915 265 1865 265 H1826 L1851 248 Q1900 250 1914 217 L1940 167 L1884 239 H1848Z M1842 277 H1887 Q1926 275 1942 229 L1990 110 L1960 237 Q1949 294 1894 294 H1821Z');
      mark('SIA',280,327,723,34,navy);
      break;
    }
    case 'IndiGo': {
      const blue='#182f83', sky='#71bceb';
      rect(white,0,0,2048,512);
      rect(blue,400,32,450,180);
      title(490,107,226,'34px Arial',['goIndiGo.in',white]);
      shape(sky,'M0 508 Q440 349 1060 418 C1290 443 1490 508 1710 327 Q1860 189 2048 69 V127 Q1880 201 1724 344 C1520 518 1300 455 1060 432 Q450 362 105 512Z');
      shape(blue,'M120 512 Q485 352 1090 433 C1440 492 1515 474 1729 361 Q1900 215 2048 161 V512Z');
      mark('IGO',270,323,303,45,blue);
      ctx.save();
      ctx.translate(1921,141);
      ctx.rotate(-.82);
      mark('IGO',-77,-17,154,35,blue);
      ctx.restore();
      break;
    }
    case 'Air India': {
      const red='#dc052e',plum='#510d5b',gold='#bc8846';
      coat(red);
      tricolour(168,356);
      rect(gold,476,32,16,184);
      shape(gold,'M370 490 Q385 435 450 435 H1460 Q1512 435 1540 480 Q1508 443 1460 443 H450 Q405 443 370 490Z');
      shape(red,'M500 500 Q510 445 564 445 H1310 Q1370 445 1390 500Z');
      // The Vista frame crosses the tail cone and fin in one projection.
      shape(plum,'M1780 512 Q1750 378 1792 214 L1970 173 V512Z');
      shape(red,'M1824 512 L1900 143 L2048 90 V512Z');
      shape(gold,'M1821 512 Q1784 350 1860 180 L2048 121 V151 L1890 201 Q1828 367 1858 512Z');
      ctx.save();
      ctx.clip(new Path2D('M1890 202 L2048 153 V325 H1854Z'));
      ctx.strokeStyle='#b40932';
      ctx.lineWidth=3;
      for(let y=160;y<337;y+=46)for(let x=1850;x<2070;x+=44){
        ctx.beginPath();ctx.arc(x,y,31,0,Math.PI*2);ctx.stroke();
      }
      ctx.restore();
      mark('AIC',260,342,604,58,red);
      break;
    }
    case 'Akasa Air': {
      const orange='#ff610b',purple='#512183';
      coat(orange);
      title(478,124,266,'bold 35px Arial',['AkasaAir.com',white]);
      shape(purple,'M1090 490 Q1530 412 1750 239 L2048 0 V512Z');
      shape(orange,'M1240 496 Q1590 423 1774 234 L1969 0 H2048 V512Z');
      shape(purple,'M1880 137 Q1895 105 1910 105 H1942 Q1919 144 1979 219 L1972 253 Q1937 254 1880 137Z M1874 151 Q1893 220 1814 233 L1802 234Z');
      tricolour(1420,350);
      mark('AKJ',303,342,525,59,purple);
      break;
    }
    case 'SpiceJet': {
      const red='#c71037';
      coat(red);
      shape(red,'M88 478 Q1344 519 1650 288 L1895 0 H2048 V512 H92Z');
      for(let row=0;row<3;row++)for(let col=0;col<5;col++){
        const r=7+col*3.5;
        dot(row===0?'#ff8a2b':'#ffb133',1794+row*18+col*(21+col*4),212+row*32-col*(15-row*6)-col*col*(4-row*2),r*1.28,r*.92);
      }
      mark('SEJ',240,321,548,109,red);
      title(1170,418,164,'italic bold 24px Arial',['SpiceJet.com',red]);
      title(475,124,263,'italic bold 42px Arial',['SpiceJet.com',white]);
      tricolour(1310,349);
      break;
    }
    case 'Star Air':
      coat(white);
      shape('#173a80','M1600 414 L2048 215 V512Z');
      shape('#eb2037','M1600 410 L2048 128 V190Z');
      shape('#eb2037','M1900 128 L1914 162 H1951 L1921 184 L1931 217 L1898 198 L1866 219 L1878 182 L1846 162 H1885Z');
      // Keep the lower edge above the first saloon pane on both ERJ families.
      mark('SDG',284,311,385,39,'#e92333',[.65,'#303a91']);
      tricolour(1384,337);
      break;
    case 'FLY91':
      coat('#372771');
      sweep('#372771',1530);
      for(const sign of [1,-1]){
        ctx.save();ctx.translate(1900,213);ctx.scale(sign,1);
        shape('#f89933','M0 0 Q-12 -55 75 -89 Q90 -36 0 0Z');
        shape('#e85931','M0 6 Q66 -21 44 46 Q20 43 0 6Z');
        ctx.restore();
      }
      title(300,373,400,'bold 72px Arial',['FLY','#372771'],['91','#ef7527']);
      break;
    case 'Alliance Air':
      coat(white);
      shape('#c52533','M1520 440 L1900 0 H2048 V510Z');
      for(let i=0;i<8;i++){
        ctx.save();ctx.translate(1815,307);ctx.rotate(i*.20);
        shape('#ffa427','M0 0 L-15 -157 L5 -197Z');ctx.restore();
      }
      title(296,367,542,'italic bold 54px Arial',['Alliance Air','#c52232']);
      tricolour(218,364);
      break;
    case 'Gulf Air':
      coat('#c1a16a');
      sweep('#b89458',1520);
      shape(white,'M1680 359 Q1880 296 1848 176 L1925 181 L1894 201 Q1920 223 2028 142 Q1990 242 1895 260Z');
      shape('#142b46','M1740 374 Q1889 298 1916 255 Q1888 331 1740 374');
      name('GULF AIR','#162c50',414,'bold 53px Georgia');
      title(728,364,237,'bold 44px Arial',['طيران الخليج','#aa843e']);
      break;
    case 'Thai Airways':
      coat('#502575');
      shape('#e9af3d','M0 439 Q1240 467 1430 337 L1800 0 H2048 V510 H1540 Q1490 419 1390 427 Q880 478 0 439Z');
      shape('#bd2169','M30 443 Q1290 464 1440 342 L1810 0 H2048 V510 H1630 Q1520 414 1400 416 Q870 467 30 443Z');
      shape('#502575','M1070 435 Q1420 404 1505 318 L1850 0 H2048 V512 H1560 Q1520 406 1350 423Z');
      for(const [x,y] of [[1885,203],[1942,170],[1942,236]]){
        dot('#edb846',x,y,40,32);dot('#a82463',x,y,28,20);
      }
      mark('THA',275,320,306,46,'#502575');
      break;
    case 'Ethiopian Airlines':
      coat();
      shape('#d92228','M1540 450 L1920 0 H2048 V334 Q1820 316 1540 450');
      shape('#ffcd18','M1550 419 L1900 0 H2048 V214 Q1810 231 1550 419');
      shape('#197a49','M1560 393 L1890 0 H2048 V106 Q1860 128 1560 393');
      mark('ETH',276,321,505,51,'#ce2239');
      break;
    case 'Lufthansa Cargo':
    case 'Lufthansa':
      coat();
      if(airline==='Lufthansa Cargo')freightDoors(true);
      sweep('#071d42',1610);
      dot(white,1918,211,78,72);dot('#071d42',1918,211,71,65);
      shape(white,'M1850 211 L1875 202 L1912 218 L1945 174 L1983 182 Q1941 177 1929 215 L1971 236 L1914 225 L1873 209Z');
      mark('DLH',airline==='Lufthansa Cargo'&&side===-1?509:278,319,456,43,'#071d42');
      if(airline==='Lufthansa Cargo')title(side===1?748:278,362,217,'bold 52px Arial',['Cargo','#071d42']);
      break;
    case 'Cathay Pacific':
      coat();
      shape('#b4d5d0','M0 396 H2048 V422 H0Z');
      sweep('#00665e',1580);
      shape(white,'M1715 306 L1866 218 L1829 154 L1898 201 L2048 124 L1900 247 L1841 232Z');
      mark('CPA',282,317,616,36,'#17424a');
      break;
    case 'Jazeera Airways':
      coat('#1944a2');
      sweep('#18429b');
      shape('#36bee9','M1260 500 Q1660 442 1956 0 H2048 Q1883 379 1260 500Z');
      title(1864,252,128,'bold 94px Arial',['J',white]);
      mark('JZR',275,320,406,49,'#19429c',[.62,'#39a9e5']);
      break;
    case 'Kuwait Airways':
      coat();
      sweep('#76c6ed',1300);
      sweep('#175e9f',1500);
      sweep('#032e63',1650);
      shape(white,'M1740 294 Q1883 238 1842 138 L1914 198 L2022 146 L1917 244Z');
      name('KUWAIT AIRWAYS','#032e63',550,'bold 44px Arial');
      title(875,360,285,'bold 39px Arial',['الخطوط الجوية الكويتية','#032e63']);
      break;
    case 'AirAsia':
    case 'Thai AirAsia':
      coat('#e81729','#e81729');
      shape(white,'M0 482 Q1410 495 1745 315 L1450 512 H0Z');
      mark('AXM',279,316,708,86,white);
      title(993,402,298,'italic bold 100px Arial',['.com',white]);
      ctx.save();ctx.translate(1918,218);ctx.rotate(-.54);
      mark('AXM',-95,-33,187,45,white);ctx.restore();
      break;
    case 'Malaysia Airlines':
      coat();
      shape('#1a4382','M0 465 Q1500 453 1610 353 L1380 502 H470Z M1772 214 Q1875 165 1855 75 L2020 222 Q1886 180 1772 214Z');
      shape('#e32538','M1730 222 Q1851 299 1810 337 L2022 226 Q1884 252 1730 222Z M998 469 Q1390 404 1680 400 Q1550 437 998 469');
      name('malaysia','#123971',458,'italic bold 59px Arial');
      title(575,417,165,'italic 32px Arial',['airlines','#c92737']);
      break;
    case 'KLM':
      coat('#059dda','#04a4e2');
      shape('#003269','M0 400 Q896 432 1580 392 L2048 237 V512 H0Z');
      shape(white,'M0 407 Q896 439 1580 399 L1840 0 H2048 V512 H0Z');
      mark('KLM',1813,149,152,104,'#049ede');
      mark('KLM',299,314,196,64,white);
      break;
    case 'SalamAir':
      coat('#98c83d');
      sweep('#00a8c2');
      shape('#9fce3e','M1300 493 Q1780 400 1900 0 H2048 Q1740 489 1300 493');
      shape(white,'M1660 362 Q1910 273 2018 122 Q1910 324 1660 362');
      title(264,369,516,'bold 56px Arial',['Salam','#00a8c2'],['Air','#8cbf23']);
      break;
    case 'flyadeal':
      coat('#462465');
      sweep('#462465');
      shape('#b7d72c','M1670 323 L2024 113 L1935 221 L1985 223 L1778 302 L1887 225Z');
      mark('FAD',285,320,476,52,'#88b615',[.32,'#462465']);
      break;
    case 'flynas':
      coat('#00a9aa');
      sweep('#00a9aa',1420);
      shape('#672985','M1500 501 Q1810 333 1930 0 H2048 V116 Q1820 400 1500 501');
      title(1780,284,198,'bold 52px Arial',['ناس',white]);
      mark('KNE',285,320,381,54,'#672985',[.38,'#00a9aa']);
      break;
    case 'Saudia':
      coat('#0a7145');
      sweep('#0a7145');
      shape('#b89860','M1802 282 L1999 246 L1810 300 L1810 287 L2000 302 L1808 255 L1899 272 L1899 177 L1920 178 L1916 277Z');
      for(let j=-2;j<=2;j++){
        ctx.save();ctx.translate(1910,189);ctx.rotate(.67*j);
        shape('#cba46b','M0 0 Q-16 -35 0 -69 Q18 -34 0 0');ctx.restore();
      }
      mark('SVA',273,321,401,43,'#0a7145');
      mark('SVAar',708,320,293,45,'#0a7145');
      break;
    case 'SriLankan Airlines':
      coat();
      shape('#d62936','M1640 354 Q1820 290 1876 203 Q1887 137 2048 98 Q1977 189 1640 354');
      shape('#128a65','M1660 360 Q1950 241 2020 173 Q1998 275 1660 360');
      shape('#175ba5','M1610 378 L1995 259 Q1960 357 1610 378');
      name('SriLankan','#175ba5',525,'italic bold 59px Georgia');
      break;
    case 'Nok Air':
      coat('#ffcb12');
      shape('#ffcb12','M0 0 H2048 V512 H1210 Q1730 335 1460 304 H0Z M0 399 Q200 443 300 368 L207 486 H0Z');
      shape('#ee7721','M0 395 Q195 440 308 360 Q196 454 0 421Z M1320 480 Q1740 323 1650 150 Q1815 312 1320 480');
      dot(white,1907,198,82,70);dot('#31334b',1923,187,32);dot(white,1930,173,10);
      name('nokair','#393349',355,'bold 60px Arial');
      break;
    case 'flydubai':
      coat('#f58023');
      shape('#009bdd','M1600 460 Q1823 242 1750 0 H2048 V320Z');
      shape(white,'M1700 350 Q1790 265 2048 192 V228 Q1800 295 1700 350');
      shape('#ff8826','M1680 376 Q1819 294 2048 211 V335Z');
      mark('FDB',274,318,500,54,'#ff8826',[.28,'#009bdd']);
      break;
    case 'Air Arabia':
      coat('#db1633');
      sweep('#db1633',1610);
      shape(white,'M1724 304 Q1810 221 1898 226 Q1923 133 2048 97 Q1968 159 1916 265 Q1832 248 1724 304');
      mark('ABY',280,323,460,43,'#db1633');
      mark('ABYar',768,322,286,44,'#db1633');
      break;
    case 'British Airways':
      coat('#122955');
      shape('#122955','M0 408 Q1400 467 1690 358 L1900 220 L2048 316 V512 H0Z');
      shape('#e82036','M70 368 Q200 319 287 345 L191 349Z M1660 288 Q1850 110 2048 171 V237 Q1856 175 1660 288Z M1828 87 L2048 0 V52Z');
      shape('#122955','M1831 158 L2048 19 V141Z M1704 332 L2048 245 V302Z');
      mark('BAW',311,326,674,36,'#122955');
      break;
    case 'Centrum Air':
      coat('#253b9b');
      sweep('#253b9b',1350);
      shape('#ea2886','M1460 495 Q1720 438 2010 0 H2048 V152 Q1873 400 1460 495');
      title(293,369,534,'bold 56px Arial',['Centrum','#253b9b'],[' Air','#ea2886']);
      break;
    case 'Vietnam Airlines':
      coat('#00738b','#00738b');
      shape('#eab959','M0 440 Q1400 502 2048 320 L2048 344 Q1300 511 0 445');
      for(let j=-2;j<=2;j++){
        ctx.save();ctx.translate(1900,270);ctx.rotate(j*.56);
        shape('#efbc4e','M0 0 Q-47 -62 0 -135 Q41 -63 0 0');ctx.restore();
      }
      name('Vietnam Airlines',white,635,'50px Georgia');
      break;
    case 'VietJet Air':
      coat('#e51b28','#e51b28');
      shape('#ffce00','M0 415 Q1670 555 1970 0 H2048 Q1740 509 0 479Z');
      mark('VJC',287,316,597,56,white);
      ctx.save();ctx.translate(1900,219);ctx.rotate(-.85);
      title(-103,13,215,'italic bold 52px Arial',['VietJet',white]);ctx.restore();
      break;
    case 'Oman Air':
      coat();
      sweep('#007880');
      for(let i=0;i<4;i++){
        ctx.save();ctx.translate(i*18,i*31);
        shape('#cfa864','M1760 228 Q1840 165 2010 99 Q1948 164 1760 228');ctx.restore();
      }
      name('OMAN AIR','#006878',437,'bold 49px Georgia');
      title(751,361,224,'bold 46px Arial',['الطيران العماني','#ad8b56']);
      break;
    case 'Turkish Airlines':
      coat();
      sweep('#d5132e',1680);
      dot(white,1914,207,85,81);
      shape('#d5132e','M1848 245 Q1895 136 1948 146 Q1925 203 1962 216 L1987 206 L1852 258 L1911 228 Q1870 200 1848 245');
      name('TURKISH AIRLINES','#1b3456',655);
      break;
    case 'DHL Express': {
      const red='#d40511',yellow='#ffcf00';
      coat(yellow,yellow);
      freightDoors('a330');
      // Linked, forward-slanted letters with three parallel speed lines.
      function express(x:number,y:number,w:number,h:number){
        ctx.save();
        ctx.translate(side===1?x:x+w,y);
        ctx.scale(side*w/400,h/68);
        shape(red,'M75 0 H161 Q199 0 172 34 H116 L128 17 H63 Z M74 38 H166 Q149 68 120 68 H52 Z M200 0 H235 L211 34 H176 Z M249 0 H284 L260 34 H225 Z M173 38 H257 L236 68 H201 L211 53 H197 L187 68 H152 Z M299 0 H334 L310 34 H275 Z M272 38 H355 L334 68 H267 Q251 68 272 38');
        for(let i=0;i<3;i++){
          rect(red,0,39+i*11,65-i*8,6);
          rect(red,361-i*8,39+i*11,39+i*8,6);
        }
        ctx.restore();
      }
      express(435,326,744,85);
      express(1745,181,254,54);
      rect(red,1165,389,820,5);
      break;
    }
    case 'Hong Kong Air Cargo': {
      const red='#c91936',gold='#ffb721';
      coat();
      freightDoors('a330');
      title(454,367,646,'bold 51px Arial',['HONGKONG AIR CARGO',red]);
      title(457,399,232,'bold 29px sans-serif',['香港貨運航空',red]);
      sweep(red,1630);
      // Five curling bauhinia petals on the stabiliser.
      ctx.save();
      ctx.translate(1909,201);
      ctx.scale(.86,1);
      for(let i=0;i<5;i++){
        ctx.rotate(Math.PI*2/5);
        shape(gold,'M0 0 C-66 -10 -44 -85 7 -96 Q-11 -69 7 -50 C24 -28 18 -9 0 0');
        shape(red,'M0 0 Q-34 -26 -16 -63 Q-26 -29 0 0');
      }
      ctx.restore();
      break;
    }
    case 'AeroLogic':
      coat();
      freightDoors(true);
      sweep('#ffca0a',1720);
      for(let i=0;i<3;i++)rect('#da1133',1812+i*18,207+i*18,215-i*18,10);
      mark('BOX',265,338,595,66,'#555b62',[.48,'#ebaf09']);
      break;
    case 'Blue Dart Aviation': {
      const blue='#10377d',green='#009967';
      coat();
      freightDoors();
      tricolour(1508,352);
      // Paired arrow fins and slanted, tightly spaced capitals.
      shape(blue,'M2010 61 L1753 272 H1884 L2010 166Z');
      shape(green,'M1753 281 H1889 L2020 344 H1890Z');
      title(476,404,748,'italic 900 98px Arial Black, Arial',['BLUE DART',blue]);
      shape(green,'M463 414 H1221 L1197 424 H466Z');
      break;
    }
    case 'Quikjet Cargo':
      coat('#264e72');
      freightDoors();
      sweep('#264e72');
      shape('#68c2c6','M1290 490 L2048 124 V181Z');
      tricolour(1465,344);
      title(474,389,530,'italic bold 85px Arial',['Quik','#264e72'],['jet','#35a5af']);
      title(818,422,164,'bold 27px Arial',['C A R G O','#264e72']);
      break;
  }
  ctx.restore();
}

// Spare space below the two fuselage strips, clear of titles and nacelles.
// The cabin seal and windshield pillars filter with the paint at map scale.
export function drawGlazing(ctx:CanvasRenderingContext2D){
  ctx.save();
  function shade(...colors:string[]){
    const g=ctx.createLinearGradient(0,0,0,240);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  ctx.translate(1800,244);
  function oval(inset:number,paint:CanvasGradient|string){
    ctx.save();
    ctx.scale(1,2);
    ctx.beginPath();
    ctx.roundRect(inset,inset,120-inset*2,120-inset*2,50-inset);
    ctx.restore();
    ctx.fillStyle=paint;
    ctx.fill();
  }
  ctx.fillStyle='#fafaf8';
  ctx.fillRect(-10,-10,140,260);
  oval(4,shade('#718290','#b6c3cc','#eef2f2'));
  oval(9,'#182b38');
  oval(13,shade('#6490a7','#324e64','#172b3f','#203b52'));
  ctx.restore();
  ctx.save();
  ctx.translate(1296,756);
  ctx.fillStyle='#fafaf8';
  ctx.fillRect(-12,-12,744,264);
  ctx.fillStyle=shade('#638599','#35556c','#192e42','#233d53');
  ctx.strokeStyle='#697f8d';
  ctx.lineWidth=5;
  for(const path of [
    'M16 43 Q16 31 31 30 L337 16 Q349 16 348 29 L318 211 Q316 223 303 222 L30 195 Q16 193 16 180Z',
    'M370 28 Q372 16 385 16 L680 21 Q707 23 698 46 L639 190 Q632 205 617 206 L350 223 Q335 223 338 210Z',
  ]){
    const pane=new Path2D(path);
    ctx.fill(pane);
    ctx.stroke(pane);
  }
  ctx.restore();
}
