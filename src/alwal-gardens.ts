import { seededRandom } from './geo.mjs';
import { edgeFacing, poleLight, walls, word } from './hitec-facade';
import { oval, type Ring, type SiteArt } from './site-model-kit';
import { gardenTree, plantedBed, shrub, stoneWalk } from './alwal-scenery';

import { bolarumSurvey, masonryBoundary, woodedGround } from './bolarum-landscape';
import { nilayamGardenWalk } from './alwal-walks';

const mazeCenter=[607.07,-1125.27] as const;

export function* drawNilayamGardens(art:SiteArt){
  yield* masonryBoundary(art,bolarumSurvey.estateWalls,'estate');
  yield* woodedGround(art,bolarumSurvey.trees[1]);
  stoneWalk(art,nilayamGardenWalk,.49,true);
  const [x,z]=mazeCenter;
  const ground=art.floor(x,z);
  art.grade(oval(x,z,2.46,2.07,32),.032,'#a6a279');
  for(const [i,radius] of [2.29,1.79,1.29,.84].entries()){
    const start=(i*61+22)*Math.PI/180;
    const count=Math.ceil(radius*34);
    for(let j=0;j<count;j++){
      const a=start+2*Math.PI*j/count;
      if(j<3||j>count-3)continue;
      const u=x+radius*Math.cos(a),v=z+.83*radius*Math.sin(a),y=art.floor(u,v);
      art.rock(u,v,.136,.20,y+.044,i%2?'#637d50':'#769458',a);
    }
    yield;
  }
  art.cylinder(x,z,.47,.092,ground+.029,'#c9bca0',24);
  art.cylinder(x,z,.395,.018,ground+.119,'#779b9d',24);
  art.cylinder(x,z,.030,.16,ground+.128,'#b7c3b9',9,.019);
  art.uplight(x+.41,z,2.8,6);
  const [px,pz]=[595.93,-1101.91],base=art.floor(px,pz);
  art.cylinder(px,pz,.25,.124,base-.02,'#b4ad91',12);
  art.cylinder(px,pz,.047,3.66,base+.09,'#82775d',10,.021);
  art.cylinder(px,pz,.043,.097,base+3.73,'#d2b277',9,.018);
  const flag=['#c8794e','#e7e1c9','#668559'];
  for(const [i,color] of flag.entries()){
    const y=base+3.60-i*.09;
    art.surface([[px,y,pz],[px+.27,y-.012,pz+.025],[px+.59,y-.045,pz-.036],[px+.59,y-.139,pz-.036],[px+.27,y-.102,pz+.025],[px,y-.09,pz]],color);
  }
  art.uplight(px+.23,pz,4.4,7);
  const [wx,wz]=[591.9,-1116.73],by=art.floor(wx,wz);
  for(let i=0;i<6;i++){
    const inset=.20*i,w=2.38-inset,d=1.74-inset,y=by+.32-.052*i;
    art.box(wx,wz-d/2,w,.115,.063,y,'#bbaa8b');
    art.box(wx,wz+d/2,w,.115,.063,y,'#b0a186');
    art.box(wx-w/2,wz,.115,d,.063,y,'#ad9f83');
    art.box(wx+w/2,wz,.115,d,.063,y,'#bcae90');
  }
  art.box(wx,wz,1.31,.69,.028,by+.042,'#698783');
  const plaque:Ring=[[wx-.52,wz+.97],[wx+.52,wz+.97],[wx+.52,wz+1.09],[wx-.52,wz+1.09]];
  art.prism(plaque,by+.09,.23,'#b4a68d','#c7b79d');
  word(edgeFacing(walls(art,plaque),0,1),'JAI HIND',.5,by+.20,.021,'#5a5547');
  for(const [i,[u,v]] of [[604.4,-1114.1],[605.7,-1117.6],[608.15,-1121.7],[605.1,-1125.2],[607.92,-1127.5],[593.1,-1117.88],[592.87,-1115.6],[594.88,-1100.76]].entries()){
    gardenTree(art,u,v,.80+i%4*.17,189+i,i===4?'palm':i===5?'flower':'shade');
    if(i%2===1)poleLight(art,u+.41,v+.14,.52);
    yield;
  }
  const random=seededRandom(3987);
  for(const [x,z,w,d,rows,columns] of [[581.2,-1127.33,8.1,3.95,3,7],[587.31,-1135.59,8.7,6.4,4,7],[598.21,-1137.09,8.1,6.41,4,6],[588.48,-1098.16,7.15,5.2,4,6]]){
    for(let row=0;row<rows;row++){
      for(let column=0;column<columns;column++){
        const u=x+w*(column/(columns-1)-.5)+random()*.32;
        const v=z+d*(row/(rows-1)-.5)+random()*.36;
        if(random()>.18)gardenTree(art,u,v,.61+random()*.41,Math.floor(random()*211));
      }
      yield;
    }
  }
  plantedBed(art,604.58,-1113.81,.48,.69,63);
  plantedBed(art,608.45,-1123.42,.65,.4,54);
  for(const [i,[a,b]] of [[610.28,-1117.90],[610.59,-1118.16],[610.53,-1117.43],[610.87,-1117.52],[611.02,-1117.82]].entries()){
    art.rock(a,b,.20+i%2*.18,.15+i*.034,art.floor(a,b),'#a49b85',.8*i);
    shrub(art,a+.20,b+.13,.12,110+i,true);
  }
}
