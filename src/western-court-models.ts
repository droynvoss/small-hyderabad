import { cyberabadOffice, regentTower, casement, loggia, sarkHeights } from './western-elevations';
import { onRoof } from './roof-clearance';
import { court } from './residential-buildings';
import index from './western-court-index.json';
import type { WesternCourtKey } from './western-court-places';
import { frame, rectangularPad, type SiteArt, type Ring } from './site-model-kit';
import { perimeter, shuttleBay } from './campus-arrivals';
import { walls, facadeMark, poleLight, roofEdge } from './hitec-facade';
import plans from './western-court-plans.json';

type Block={terraces?:number[][];shape:Ring[];core:number[];face:number[];levels:number;h:number};
type Plan={drives?:Ring[][];walks?:Ring[][];beds?:Ring;gardens?:Ring[][];blocks:Block[];plots:Ring[][];paths:Ring[];walls:Ring[];trees:Ring;bays:number[][];
  sports:[string,number,number,number,number,number?][]};
const paints=['#eee1cc','#f6efde','#dfd7cc','#e3e0d4','#f5dec5'];
const trims=['#915537','#537276','#ac7341','#96554b','#73685f'];

function* block(art:SiteArt,b:Block,index:number,id:string,category:string){
  const [outer,...holes]=b.shape,[x,z,r]=b.core;
  const {low,high}=art.gradeRange(outer);
  const base=high+.062,top=base+b.h;
  const style=Math.floor(Math.abs(x*17+z*3))%5;
  const home=/Apartments|Villas/.test(category),bus=category.endsWith('Bus depot');
  const medical=/Hospital|Medical/.test(category);
  const audit=id==='sbi-nireekshan-bhavan',cmp=id==='sbi-cmp-operations-centre';
  const glass=/Bank|Office|Shopping/.test(category)&&!audit&&!cmp;
  const school=/[Ss]chool|college|institute/.test(category)&&!medical;
  const villa=category.endsWith('Villas'),tower=b.levels>7;
  const office=id==='sbi-administrative-office-cyberabad',regent=id==='auro-the-regent'&&tower;
  const wall=audit?'#f0e4cf':cmp?'#e7dcca':office?'#fff6e2':regent?'#ede2cb':id==='sark-heights-one'?'#fff1d5':id==='my-home-mangala'?'#fff4d9':id==='smr-vinay-iconia'?'#faf8eb':medical?'#f3f2e6':school?'#f3dec0':glass?'#bbc9ca':paints[style];
  const trim=audit?'#86755f':cmp?'#936549':id==='my-home-mangala'?'#c58474':id==='smr-vinay-iconia'?'#8e6449':id==='state-bank-institute-of-rural-development'?'#437287':medical?'#228590':school?'#ad613e':bus?'#9b4834':glass?'#1b5067':trims[style];
  art.prism(outer,low-.035,base-low+.035,'#92897a',wall,holes);
  art.prism(outer,base,b.h,wall,bus?'#9da6ab':'#d2cabb',holes);
  if(office){
    cyberabadOffice(art,outer,base,top,index);
    return;
  }
  if(regent){
    yield* regentTower(art,outer,base,top,b.levels);
    return;
  }
  if(id==='sark-heights-one'){
    sarkHeights(art,outer,base,top);
    return;
  }
  roofEdge(art,outer,top+.013,wall,villa?.031:.05);
  const sides=walls(art,outer);
  const frontality=(f:typeof sides[number])=>f.nx*b.face[0]+f.nz*b.face[1];
  const score=(f:typeof sides[number])=>frontality(f)*2+Math.min(f.length,2)*.12;
  const entrance=sides.filter(f=>f.length>.32).sort((a,b)=>score(b)-score(a))[0];
  const level=b.h/b.levels;
  const bank=id.startsWith('state-bank-')||id.startsWith('sbi-')&&!home;
  const institutional=medical||school||bank;
  for(const f of [...sides,...holes.flatMap(h=>walls(art,h,true))]){
    if(f.length<.205)continue;
    const front=f===entrance;
    const bays=Math.max(1,Math.round(f.length/(villa?.37:glass?.42:tower?.57:.45)));
    if(bus&&front){
      for(let j=0;j<bays;j++){
        const l=(j+.08)/bays,r=(j+.92)/bays;
        f.panel(l,r,base,top-.12,'#293e42');
        for(let rib=0;rib<4;rib++)f.panel(l,r,top-.22+rib*.027,top-.206+rib*.027,'#6d868a','metal',.02);
        f.ledge(l,r,top-.11,top-.071,.111,'#ad4a30');
      }
    }else{
      const width=f.length/bays;
      for(let j=0;j<bays;j++){
        const start=j/bays,end=(j+1)/bays,t=(start+end)*.5;
        const balcony=home&&b.levels>1&&(villa?front&&j===0:bays>=2&&(j===0||j===bays-1||j%4===1&&bays>5));
        const spine=tower&&bays>=3&&!balcony&&j%3===1;
        const accent=balcony||spine||institutional&&bays>3&&j%5===0;
        if(accent)f.panel(start+.015/bays,end-.015/bays,base,top,trim,'solid',.006);
        if(balcony){
          const depth=tower?.071:.046;
          for(const u of [start+.032/bays,end-.032/bays])
            f.ledge(u-.028/bays,u+.028/bays,base+level,top+.023,depth,wall);
          f.ledge(start,end,top-.019,top+.015,depth,wall);
        }
        if(glass&&j>0)f.ledge(start-.014/f.length,start+.014/f.length,base,top,.044,'#b3bcba');
        for(let i=0;i<b.levels;i++){
          const y=base+i*level;
          if(front&&!i&&Math.abs(t-.5)*f.length<Math.min(.37,f.length*.32)+width*.29)continue;
          if(balcony&&i>0){
            const a=start+.06/bays,c=end-.06/bays;
            if(tower||villa){
              f.panel(a,c,y+.015,y+level*.87,'#2e4b55','glass',.016);
              f.panel(t-.009/f.length,t+.009/f.length,y+.018,y+level*.88,'#d7dfd5','metal',.02);
              f.panel(a,c,y+.024,y+.094,'#799598','metal',tower?.069:.046);
              f.panel(a,c,y+.094,y+.107,'#344348','metal',tower?.07:.047);
              f.ledge(a,c,y,y+.026,tower?.072:.048,wall);
            }else loggia(f,a,c,y,level,.049,wall);
          }else if(glass){
            f.panel(start+.02/bays,end-.02/bays,y+.025,y+level-.026,i%3===0?'#28556b':'#34647b','glass',.017);
            f.panel(start,end,y+level*.69,y+level*.69+.012,'#b0bcb8','metal',.022);
          }else if(home&&!i&&b.levels>3){
            f.panel(start+.07/bays,end-.07/bays,y+.016,y+level*.82,'#434948');
            f.panel(start+.09/bays,end-.09/bays,y+.027,y+.062,'#888377','solid',.019);
          }else{
            const w=(institutional?.38:spine?.187:.284)/bays;
            const y0=y+level*(institutional?.226:.246);
            const h=level*(institutional?.56:.49);
            if(tower||villa)f.panel(t-w,t+w,y0,y0+h,'#355b6f','glass',.017);
            else casement(f,t-w,t+w,y0,h,institutional||front);
          }
        }
      }
      for(let i=0;i<b.levels;i++){
        const y=base+i*level;
        if(institutional||glass)f.ledge(0,1,y,y+.034,.035,glass?'#b6c2c3':wall);
        else if(i===1)f.ledge(0,1,y-.03,y,.04,wall);
      }
    }
    if(front&&!bus){
      const w=Math.min(.398,.346/f.length);
      f.panel(.5-w,.5+w,base,base+.265,'#203640','glass',.022);
      f.panel(.49,.51,base,base+.265,'#b9bab1','metal',.031);
      const depth=id==='slg-hospitals'?.316:institutional&&!index?.152:villa?.056:.087;
      f.ledge(.48-w,.52+w,base+.255,base+.289,depth,trim);
      for(const t of [.5-w,.5+w])f.ledge(t-.016,t+.016,base,base+.255,depth*.85,wall);
      if(id==='slg-hospitals'){
        f.ledge(.36,.64,base+.29,base+.452,depth,'#fcf7e8');
        for(const t of [.374,.626])f.ledge(t-.007,t+.007,base,base+.29,depth-.02,'#dbceba');
        facadeMark(f,'SLG HOSPITALS',.5,base+.37,Math.min(1.14,f.length*.48),.106,depth+.015,'#126586',false);
      }
    }
    if(front&&!index&&f.length>.8){
      const logo=bus?'TGSRTC':bank?'SBI':null;
      if(logo){
        const y=bus?top-.095:base+.415;
        f.ledge(.27,.73,y-.1,y+.1,.127,'#fffdf2');
        facadeMark(f,logo,.5,y,Math.min(.52,f.length*.425),.153,.144,'#104e8b',false,logo);
      }else if(medical){
        const y=top-.17;
        f.ledge(.5-.13/f.length,.5+.13/f.length,y-.12,y+.12,.05,'#fcfbf2');
        for(const [w,h] of [[.18,.05],[.05,.18]]){
          f.panel(.5-w/f.length/2,.5+w/f.length/2,y-h/2,y+h/2,'#26ae93','lamp',.059);
        }
      }
    }
    if((tower||institutional)&&f.length>1.8)yield;
  }
  // Keep rooftop equipment parallel to the principal wall. The core radius
  // bounds the entire assembly, including the parapet and both water tanks.
  const basis=frame(outer),rot=basis.angle;
  const roofAt=(du:number,dv:number):[number,number]=>[
    x+du*Math.cos(rot)+dv*Math.sin(rot),z-du*Math.sin(rot)+dv*Math.cos(rot),
  ];
  if((audit||cmp)&&!index){
    const w=audit?1.18:.86,d=audit?1.54:1.06;
    const u=audit?-1367.48:x,v=audit?-645.52:z;
    if(onRoof(outer,u,v,w,d,0,holes)){
      art.box(u,v,w,d,.073,top,'#988779');
      art.box(u,v,w-.09,d-.08,.038,top+.073,'#527482',0,'roof-glazing');
      for(let j=-2;j<=2;j++)art.box(u,v+d*j/6,w-.08,.019,.014,top+.111,'#b5b8b2');
    }
    for(const offset of [-1,1]){
      const a=u+offset*(audit?2.9:1.15);
      if(!onRoof(outer,a,v,.78,.58,0,holes))continue;
      art.box(a,v,.78,.58,.088,top,wall);
      for(const i of [-1,1])art.cylinder(a+i*.173,v,.123,.025,top+.088,'#4a5d61',10);
    }
  }else if(id==='state-bank-institute-of-rural-development'&&[0,2,3].includes(index)){
    // Roof openings at the lecture building and library have clear spans
    // between the solar arrays. The smaller twin courts have glazed tops.
    if(!index)for(const aperture of holes){
      art.prism(aperture,top-.055,.061,'#394f57','#407484');
      roofEdge(art,aperture,top+.031,'#dfebe2',.046);
    }
    for(let u=-basis.w/2+.46;u<basis.w/2-.3;u+=.825){
      for(let v=-basis.d/2+.21;v<basis.d/2;v+=.324){
        const at=basis.at(u,v);
        if(!onRoof(outer,...at,.805,.312,rot,holes))continue;
        art.box(...at,.742,.24,.043,top,'#385366',rot,'metal');
        art.box(...at,.014,.245,.006,top+.043,'#bcc4c3',rot);
      }
    }
  }else if(id==='slg-hospitals'){
    for(let k=-5;k<=5;k++){
      const c=basis.at(k*.95,0);
      if(!onRoof(outer,...c,.88,basis.d*.83,rot,holes))continue;
      if(Math.abs(k)<2)continue;
      art.box(...c,.85,basis.d*.81,.078,top,'#739197',rot,'metal');
      for(const u of [-.21,0,.21])art.box(...basis.at(k*.95+u,0),.025,basis.d*.81,.021,top+.078,'#c6d3ca',rot);
    }
  }else if(b.terraces?.length){
    for(const [a,c,turn,w,d] of b.terraces){
      art.box(a,c,w,d,.049,top,wall,turn);
      art.box(a,c,w-.1,d-.1,.015,top+.049,'#bbb9ac',turn);
      const u=a+.26*w*Math.cos(turn),v=c-.26*w*Math.sin(turn);
      art.box(u,v,w*.29,d*.63,.143,top+.064,wall,turn);
      art.box(u,v,w*.32,d*.66,.026,top+.207,'#e9e3ca',turn);
      art.box(a-.21*w*Math.cos(turn),c+.21*w*Math.sin(turn),w*.27,d*.47,.018,top+.064,'#465b60',turn,'roof-glazing');
    }
  }else if(!bus&&r>.23&&b.levels>=2){
    const w=Math.min(r*1.11,villa?.35:.68),h=Math.min(.238,w*.5);
    art.box(x,z,w,w*.63,h,top,wall,rot);
    art.box(x,z,w*1.067,w*.7,.025,top+h,'#eee9db',rot);
    if(!villa&&r>.38)for(const delta of [-.253,.253]){
      const at=roofAt(delta*w,0);
      art.cylinder(...at,w*.149,.106,top+h+.025,'#42555b',10);
      art.cylinder(...at,w*.112,.012,top+h+.131,'#354147',10);
    }
  }
}

function* precinct(art:SiteArt,p:Plan,id:string,category:string){
  const bus=category.endsWith('Bus depot');
  for(const [shell,...holes] of p.plots)art.grade(shell,.017,bus?'#a6a39a':'#deceaf',holes);
  for(const [shell,...holes] of p.gardens??[])art.grade(shell,.027,'#8eae55',holes);
  for(const [shell,...holes] of p.drives??[])art.grade(shell,.035,'#938f87',holes);
  // The institute garden is a single draped surface with holes for the
  // planting beds. No ribbons run across each other or through the trees.
  for(const [edge,...holes] of p.walks??[])art.grade(edge,.046,'#e5bf8e',holes);
  for(const [x,z] of p.beds??[]){
    const y=art.floor(x,z);
    art.cylinder(x,z,.309,.045,y+.023,'#bc9262',16);
    art.cylinder(x,z,.276,.062,y+.065,'#5a8139',16);
    for(let i=0;i<9;i++){
      const a=i*Math.PI*2/9;
      art.cylinder(x+.198*Math.cos(a),z+.198*Math.sin(a),.048,.036,y+.117,i%2?'#ffb44b':'#df6463',6);
    }
  }
  for(const path of p.paths)art.path(path,.235,.041,'#aba695');
  yield* perimeter(art,p.walls);
  if(id==='chirec-gachibowli'){
    shuttleBay(art,-1409.3,-755.05,.284,3,true);
    shuttleBay(art,-1409.9,-753.21,.284,2,true);
  }
  if(id==='sbi-administrative-office-cyberabad'){
    // Masonry gate piers flank the existing service lane to the portico.
    for(const [x,z] of [[-1345.723,-627.138],[-1345.083,-627.924]]){
      const y=art.floor(x,z);
      art.box(x,z,.147,.171,.334,y,'#f5efdd',.878);
      art.box(x,z,.16,.185,.023,y+.334,'#dbd1bc',.878);
    }
  }
  for(const [kind,x,z,w,d,angle=0] of p.sports){
    const pad=rectangularPad(x,z,w,d,angle);
    if(kind==='pool'||kind==='field'){
      art.grade(pad,.049,'#eee1ca');
      art.grade(rectangularPad(x,z,w-.15,d-.15,angle),.062,kind==='pool'?'#38b8d0':'#72974a');
    }else if(kind==='tennis'||kind==='basketball')court(art,pad,kind,kind==='tennis'?'#437c81':'#637fad');
  }
  for(const [i,b] of p.blocks.entries()){yield* block(art,b,i,id,category);yield;}
  for(const [i,[x,z,a]] of p.bays.entries()){
    art.grade(rectangularPad(x,z,bus?.407:.27,bus?1.39:.54,a),.046,'#b1aea3');
    if(bus)art.parkBus(x,art.floor(x,z)+.061,z,a,i%3,.9,i);
    else art.parkVehicle('car',x,z,a,.42,.058);
  }
  for(const [i,[x,z]] of p.trees.entries()){
    if(i%14===9)poleLight(art,x,z,.58);
    else{
      if(!p.gardens)art.grade(rectangularPad(x,z,.31,.31),.036,'#96ad62');
      art.tree(x,z,(p.walks?.835:id==='sark-heights-one'?.78:.57)+(i*11%9)*.048,['#548037','#81a53d','#497b4b','#81923e'][i%4],i%9===3,'canopy');
    }
    if(i%9===8)yield;
  }
}

export const westernCourtBuilders=Object.fromEntries(index.map(({id:key,category})=>
  ['western-court:'+key,(art:SiteArt)=>precinct(art,plans[key as keyof typeof plans] as unknown as Plan,key,category)])) as
  Record<WesternCourtKey,(art:SiteArt)=>Generator<void>>;
