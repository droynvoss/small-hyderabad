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
  ctx.save();
  switch (airline) {
    case 'Air India Express': {
      const orange = '#f45b27', teal = '#0396ab';
      base(orange);
      shape(orange, 'M0 151 H1250 Q1490 151 1640 0 H2048 V200 H0Z');
      shape(teal, 'M1090 200 Q1570 178 1700 0 H1780 Q1590 183 1090 200');
      shape('#982958', 'M1450 200 Q1680 137 1800 0 H1890 Q1760 152 1450 200');
      // Woven diamond motif, bounded by the two curved bands at the fin root.
      for (let y = 240; y <= 480; y += 48) {
        for (let x = 24; x <= 488; x += 48) {
          shape('#ffd08a', `M${x} ${y - 20} l20 20 -20 20 -20 -20Z`);
          shape('#a82855', `M${x} ${y - 12} l12 12 -12 12 -12 -12Z`);
        }
      }
      shape(teal, 'M0 512 Q160 266 512 257 V299 Q242 303 115 512Z');
      shape('#982958', 'M115 512 Q242 303 512 299 V342 Q286 349 194 512Z');
      title(280, 65, 652, 'bold 58px Arial', ['AIR INDIA ', orange], ['EXPRESS', teal]);
      break;
    }
    case 'Emirates': {
      const red = '#d51b30', gold = '#b48b44';
      base(white);
      shape(red, 'M510 200 L568 172 H1450 L1510 200Z M1460 163 Q1600 124 1640 0 H1890 Q1750 129 1460 163');
      shape('#009455', 'M0 220 H512 V279 Q304 284 95 512 H0Z');
      shape('#171921', 'M120 512 Q300 367 512 335 V406 Q345 410 212 512Z');
      shape(red, 'M0 512 V435 Q238 375 512 465 V512Z');
      title(277, 66, 453, 'bold 74px Georgia, serif', ['Emirates', gold]);
      title(754, 61, 192, 'bold 52px Arial', ['الإمارات', gold]);
      break;
    }
    case 'Qatar Airways': {
      const burgundy = '#680e39', grey = '#d7d7d9';
      base(grey, grey, grey);
      shape(white, 'M0 114 H1460 Q1800 114 2048 43 V200 H0Z');
      // Arabian oryx in profile with swept horns and negative-space cheek.
      shape(burgundy, 'M78 456 L205 360 Q239 318 299 330 L417 306 Q399 340 354 351 Q434 374 512 480 V512 H254 Q260 437 225 411 L128 470 Q93 489 78 456');
      shape(burgundy, 'M224 347 Q336 255 497 220 Q371 267 259 350Z M255 343 Q374 269 512 254 Q389 283 301 350Z');
      shape(grey, 'M157 446 L259 378 Q319 373 371 512 H338 Q288 423 252 403Z M204 381 L239 360 Q232 383 204 381');
      title(282, 65, 414, 'bold 69px Georgia, serif', ['QATAR', burgundy]);
      title(718, 61, 226, 'bold 49px Arial', ['القطرية', '#77757a']);
      break;
    }
    case 'Etihad Airways': {
      const sand = '#d7b675', bronze = '#ab7739', cream = '#f5efdf';
      base(sand, cream, cream);
      shape(sand, 'M1450 200 L1690 0 H2048 V200Z');
      shape('#e7d4ad', 'M1450 200 L1690 0 L1750 144Z M225 295 L375 220 L352 349Z M0 512 L186 395 L250 512Z');
      shape(bronze, 'M1690 0 H1880 L1750 144Z M225 295 L352 349 L186 395Z M375 220 H512 V299Z');
      shape('#936132', 'M1880 0 L2048 50 L1750 144Z M352 349 L512 299 V438Z M186 395 L352 349 L250 512Z');
      shape('#c69247', 'M375 220 L512 299 L352 349Z M352 349 L512 438 L394 512Z');
      shape('#f5deb1', 'M250 512 L352 349 L394 512Z M394 512 L512 438 V512Z');
      title(284, 67, 462, 'bold 66px Arial', ['ETIHAD', bronze]);
      title(774, 61, 181, 'bold 48px Arial', ['الاتحاد', bronze]);
      break;
    }
    case 'Singapore Airlines': {
      const navy = '#142c50', gold = '#e2aa39';
      base(navy);
      shape(gold, 'M0 104 L180 69 H1570 Q1750 69 1840 0 H2048 V42 Q1790 113 1570 113 H180Z');
      shape(navy, 'M0 104 L180 76 H1570 Q1750 76 1860 0 H2048 V35 Q1790 105 1570 105 H180Z');
      shape(gold, 'M141 452 L215 397 H272 L438 238 L365 398 Q342 451 270 451 H199 L233 425 H261 Q311 425 340 379 L377 315 L289 414 H216Z');
      shape(gold, 'M219 463 H283 Q344 463 377 400 L459 246 L409 408 Q382 484 297 484 H188Z');
      title(270, 59, 710, 'bold 49px Arial', ['SINGAPORE AIRLINES', navy]);
      break;
    }
    case 'IndiGo': {
      const blue = '#202080', sky = '#78bbea';
      base(blue, blue);
      shape(sky, 'M0 132 Q190 109 400 113 H1170 Q1490 113 1680 0 H2048 V200 H0Z');
      shape(blue, 'M0 137 Q190 121 400 130 H1170 Q1510 129 1760 0 H2048 V200 H0Z');
      shape(sky, 'M0 220 H360 Q282 400 57 512 H0Z');
      title(290, 68, 360, 'bold 76px Arial', ['IndiGo', blue]);
      title(199, 395, 300, 'bold 66px Arial', ['IndiGo', white]);
      break;
    }
    case 'Air India': {
      const red = '#c71538', gold = '#d8a554', plum = '#572040';
      base(red, red);
      shape(red, 'M1350 200 Q1580 146 1690 0 H2048 V200Z');
      shape(gold, 'M1360 200 Q1650 142 1755 0 H1800 Q1660 158 1360 200');
      shape(plum, 'M1450 200 Q1690 148 1800 0 H1930 Q1740 174 1450 200');
      shape(gold, 'M45 512 Q218 258 512 233 V282 Q263 278 96 512Z');
      shape(plum, 'M96 512 Q263 278 512 282 V390 Q310 338 251 512Z');
      shape(gold, 'M251 512 Q310 338 512 390 V414 Q351 355 279 512Z');
      title(302, 67, 520, 'bold 68px Arial', ['AIR INDIA', red]);
      break;
    }
    case 'Akasa Air': {
      const orange = '#ff621e', purple = '#502086';
      base(orange, orange);
      shape(orange, 'M0 145 Q645 197 1230 140 Q1550 115 1700 0 H2048 V200 H0Z');
      shape(purple, 'M0 143 Q790 190 1320 120 Q1560 86 1660 0 H1715 Q1600 104 1330 138 Q610 218 0 143');
      shape(purple, 'M0 512 Q225 442 356 220 H395 Q340 374 203 512Z');
      shape(white, 'M121 512 Q291 407 384 220 H426 Q374 398 512 460 V512 Q383 465 370 343 Q335 431 243 512Z');
      title(295, 67, 444, 'bold 69px Arial', ['Akasa ', orange], ['Air', purple]);
      break;
    }
    case 'Star Air': {
      const red = '#e92333', navy = '#143479';
      base(white);
      shape(navy, 'M0 512 L512 306 V512Z');
      shape(red, 'M0 512 L512 235 V287Z');
      shape(red, 'M326 242 L348 302 H422 L359 341 L381 399 L322 364 L256 405 L284 340 L233 302 H304Z');
      title(228, 468, 265, 'bold 20px Arial', ['SANJAY GHODAWAT GROUP', white]);
      title(305, 67, 440, 'italic bold 74px Arial', ['STAR', red], ['air', navy]);
      break;
    }
  }
  ctx.restore();
}
