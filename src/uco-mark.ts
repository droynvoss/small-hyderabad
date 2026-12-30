// Blue octagonal bank emblem and the English lockup on the yellow fascia.
// Reference https://commons.wikimedia.org/wiki/File:UCO_Bank.jpg (UCO Bank).
export function ucoMark(g:CanvasRenderingContext2D,w:number){
  g.fillStyle='#ffed05';g.fillRect(0,0,w,1);
  g.fillStyle='#00609e';g.fillRect(0,.91,w,.09);
  g.save();
  g.translate(.16,.078);g.scale(.754,.754);
  g.fillStyle='#028dd5';g.beginPath();
  for(const [x,y] of [[0,.16],[.16,0],[.84,0],[1,.16],[1,.84],[.84,1],[.16,1],[0,.84]])g.lineTo(x,y);
  g.closePath();g.fill();
  g.fillStyle='white';g.beginPath();
  for(const [x,y] of [[.17,.83],[.17,.17],[.83,.17],[.83,.83],[.64,.83],[.64,.65],[.81,.5],[.5,.17],[.19,.5],[.36,.65],[.36,.83]])g.lineTo(x,y);
  g.closePath();g.fill();
  g.translate(.5,.5);g.rotate(Math.PI/4);g.fillRect(-.203,-.203,.406,.406);
  g.fillStyle='#028dd5';g.beginPath();g.arc(0,0,.145,0,Math.PI*2);g.fill();g.restore();
  g.font='900 .763px Arial';g.textAlign='center';g.fillText('UCO BANK',(1+w)/2,.727,w-1.15);
}
