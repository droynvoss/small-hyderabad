import * as T from 'three';
import type { Building } from './region';
import { pointInPolygon } from './geo.mjs';
import { frame, type Ring } from './site-model-kit';
import roofSurvey from './safilguda-roof-colors.json';

const blue=new Set(roofSurvey.blue),clay=new Set(roofSurvey.clay);
const weathered=new T.Color('#9d9381'),metal=new T.Color('#7594a1');
const clayTile=new T.Color('#a5806c'),cement=new T.Color('#a8a297'),edge=new T.Color('#c7bca7');
const tankPaint=new T.Color('#565f59'),tankSide=new T.Color('#646961');

export function districtRoofColor(building:Building) {
  return building.id&&blue.has(building.id)?metal:building.id&&clay.has(building.id)?clayTile:undefined;
}

export function addDistrictRoofDetails(
  positions:number[],colors:number[],facades:number[],points:Ring,holeCount:number,
  top:number,roof:T.Color,seed:number,surveyColor:T.Color|undefined,
) {
  if(holeCount||points.length>13)return;
  const local=frame(points);
  if(local.w<.63||local.d<.46||local.w*local.d>11.7)return;
  const {w,d,at}=local;
  const face=(outline:Ring,heights:number[],tint:T.Color)=>{
    for(let i=2;i<outline.length;i++)for(const n of [0,i-1,i]){
      positions.push(outline[n][0],heights[n],outline[n][1]);
      colors.push(tint.r,tint.g,tint.b);
      facades.push(0,0,0,0);
    }
  };
  const panel=(u:number,v:number,width:number,depth:number)=>{
    const p=[at(u-width/2,v-depth/2),at(u-width/2,v+depth/2),at(u+width/2,v+depth/2),at(u+width/2,v-depth/2)];
    return p.every(([x,z])=>pointInPolygon(x,z,points))?p:undefined;
  };
  if(surveyColor===metal||surveyColor===clayTile){
    const ridge=panel(0,0,w*.89,d*.84);
    if(ridge){
      const a=at(-w*.445,0),b=at(w*.445,0),run=d*(surveyColor===metal?.14:.21);
      const low=top+.027,high=low+run;
      face([ridge[0],a,b,ridge[3]],[low,high,high,low],roof);
      face([a,ridge[1],ridge[2],b],[high,low,low,high],roof.clone().multiplyScalar(.82));
      face([ridge[1],a,ridge[0]],[low,high,low],weathered);
      face([ridge[3],b,ridge[2]],[low,high,low],weathered);
    }
    return;
  }
  if(w*d<.53||seed%7<2)return;
  if(points.length===4){
    const [x,z]=at(0,0);
    const inside=points.map(([a,b])=>[x+(a-x)*.91,z+(b-z)*.91] as [number,number]);
    const rim=points.map(([a,b])=>[x+(a-x)*.982,z+(b-z)*.982] as [number,number]);
    const lower=top+.005,higher=top+.045;
    const coping=roof.clone().lerp(edge,.59);
    for(let i=0;i<4;i++){
      const next=(i+1)%4;
      face([rim[i],rim[next],inside[next],inside[i]],[higher,higher,higher,higher],coping);
      face([inside[i],inside[next],inside[next],inside[i]],[lower,lower,higher,higher],weathered);
    }
  }
  const inset=panel(w*.24*(seed%2===0?1:-1),d*.18,Math.min(.39,w*.30),Math.min(.29,d*.48));
  if(!inset)return;
  const lower=top+.006,higher=top+.127+(seed%3)*.027;
  face(inset,[higher,higher,higher,higher],edge);
  for(let i=0;i<inset.length;i++){
    const a=inset[i],b=inset[(i+1)%inset.length];
    face([a,b,b,a],[lower,lower,higher,higher],i%2?cement:weathered);
  }
  if(seed%4===1&&w*d>1.10){
    const [x,z]=at(-w*.18,-d*.17);
    const radius=Math.min(.102,d*.14);
    const tank=Array.from({length:8},(_,i)=>[x+Math.cos(i*Math.PI/4)*radius,z-Math.sin(i*Math.PI/4)*radius] as [number,number]);
    if(tank.every(([a,b])=>pointInPolygon(a,b,points))){
      const tankCap=top+.137;
      face(tank,Array(8).fill(tankCap),tankPaint);
      for(let i=0;i<tank.length;i++){
        const a=tank[i],b=tank[(i+1)%tank.length];
        face([a,b,b,a],[lower,lower,tankCap,tankCap],i%2?tankPaint:tankSide);
      }
    }
  }
}
