// Refresh GitHub artwork on demand. Keep the banner out of the web bundle.
import {createCanvas} from '@napi-rs/canvas';
import {writeFileSync} from 'node:fs';
import {loadBrand,loadLakeView,mapCredits} from './landmark-cards.mjs';

const canvas=createCanvas(1620,540);
const g=canvas.getContext('2d');
const [mascot,lake]=await Promise.all([loadBrand(),loadLakeView()]);
g.imageSmoothingQuality='high';
g.drawImage(lake,350,-134,1270,1270*lake.height/lake.width);

const paper=g.createLinearGradient(350,0,1000,0);
for(const [stop,alpha] of [[0,1],[.35,.96],[.53,.83],[.8,.22],[1,0]])
  paper.addColorStop(stop,'rgba(248,244,232,'+alpha+')');
g.fillStyle=paper;
g.fillRect(0,0,1620,540);

g.drawImage(mascot,67,205,130,130);
g.fillStyle='#26372f';
g.font='bold 62px Inter';
g.fillText('Small Hyderabad',215,292);

g.font='18px Inter';
const width=Math.ceil(g.measureText(mapCredits).width)+24;
g.beginPath();
g.roundRect(1588-width,484,width,34,9);
g.fillStyle='rgba(248,244,232,.94)';
g.fill();
g.textAlign='right';
g.fillStyle='#26372f';
g.fillText(mapCredits,1576,507);
writeFileSync('.github/readme-banner.jpg',canvas.toBuffer('image/jpeg',88));
