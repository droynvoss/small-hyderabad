import { Color, type BufferGeometry, type MeshLambertMaterial } from 'three';
import { applyReferenceLivery, type AirframePaintDimensions } from './branded-aircraft-paint.ts';
import type { AirframeSection } from './airframe-mesh';

type Livery = { iata?:string; airline: string; tail: string; belly: string; engine: string; accent: string; cut?: number; fin?:string };

// Operator-level artwork. Flight numbers and ADS-B identifiers share one entry.
function carrier(airline:string,iata:string,tail:string,accent:string,engine='#fafaf8'):Livery {
  return {airline,iata,tail,accent,engine,belly:'#f7f7f6'};
}

const LIVERIES: Readonly<Record<string, Livery>> = {
  AIC: carrier('Air India','AI','#c71538','#b28140', '#c71538'),
  AKJ: carrier('Akasa Air','QP','#ff6012','#512281', '#ff6012'),
  SEJ: carrier('SpiceJet','SG','#c90c37','#ffa52e', '#c90c37'),
  IGO: carrier('IndiGo','6E','#182f83','#71bceb', '#182f83'),
  AXB: carrier('Air India Express','IX','#ed4427','#13aeb8', '#ed4427'),
  GOA: carrier('FLY91','IC','#462785','#ee7233'),
  LLR: carrier('Alliance Air','9I','#da3025','#ffab1e'),
  SDG: carrier('Star Air','S5','#143479','#e92333'),
  UAE: carrier('Emirates','EK','#d51b30','#b48b44'),
  ETD: carrier('Etihad Airways','EY','#ab7739','#d7b675', '#f5efdf'),
  QTR: carrier('Qatar Airways','QR','#680e39','#d7d7d9', '#d7d7d9'),
  SIA: carrier('Singapore Airlines','SQ','#142c50','#e2aa39', '#fafaf8'),
  GFA: carrier('Gulf Air','GF','#ae853e','#112c48'),
  THA: carrier('Thai Airways','TG','#502575','#e5ae47', '#502575'),
  ETH: carrier('Ethiopian Airlines','ET','#158348','#f9cf30'),
  DLH: carrier('Lufthansa','LH','#071d42','#efbd31'),
  CPA: carrier('Cathay Pacific','CX','#00665e','#acd4d1'),
  JZR: carrier('Jazeera Airways','J9','#18429b','#39bee9'),
  KAC: carrier('Kuwait Airways','KU','#032e63','#76c6ed'),
  AXM: carrier('AirAsia','AK','#e81729','#ffffff', '#e81729'),
  MAS: carrier('Malaysia Airlines','MH','#123971','#e7223b'),
  KLM: carrier('KLM','KL','#04a0db','#003269', '#04a0db'),
  OMS: carrier('SalamAir','OV','#00a8c2','#9fce3e'),
  FAD: carrier('flyadeal','F3','#462465','#b7d72c'),
  KNE: carrier('flynas','XY','#00a9aa','#672985'),
  SVA: carrier('Saudia','SV','#0a7145','#b89860'),
  ALK: carrier('SriLankan Airlines','UL','#175ba5','#d62936'),
  NOK: carrier('Nok Air','DD','#ffcb12','#f17a25', '#ffcb12'),
  AIQ: carrier('Thai AirAsia','FD','#e81729','#ffffff', '#e81729'),
  FDB: carrier('flydubai','FZ','#009bdd','#ff8826'),
  ABY: carrier('Air Arabia','G9','#db1633','#8a949c'),
  BAW: carrier('British Airways','BA','#122955','#e82036', '#122955'),
  MFX: carrier('Centrum Air','C6','#253b9b','#ea2886'),
  HVN: carrier('Vietnam Airlines','VN','#00738b','#eab959', '#00738b'),
  VJC: carrier('VietJet Air','VJ','#e51b28','#ffce00', '#e51b28'),
  OMA: carrier('Oman Air','WY','#007880','#b59051'),
  THY: carrier('Turkish Airlines','TK','#d5132e','#1b3456'),
  GEC: carrier('Lufthansa Cargo','-','#071d42','#efbd31'),
  BOX: carrier('AeroLogic','3S','#f6c52d','#d92334'),
  BCS: carrier('DHL Express','QY','#ffcf00','#d40511','#ffcf00'),
  DHK: carrier('DHL Express','D0','#ffcf00','#d40511','#ffcf00'),
  HKC: carrier('Hong Kong Air Cargo','RH','#ce1938','#f7ae19'),
  BDA: carrier('Blue Dart Aviation','BZ','#153e85','#11a370', '#fafaf8'),
  FQA: carrier('Quikjet Cargo','QO','#264e72','#68c2c6'),
  // Preserved aircraft on the maintenance apron.
  JAI: {airline:'Jet Airways', tail:'#22335c', belly:'#e4e6dc', engine:'#f1efe4', accent:'#ddab36'},
  IAC: {airline:'Indian Airlines', tail:'#cd6432', belly:'#dfded1', engine:'#d57139', accent:'#b42b34'},
  KFR: {airline:'Kingfisher Airlines', tail:'#b72234', belly:'#efebe2', engine:'#c02d36', accent:'#e1ad50'},
};

const flightNumberPrefixes=new Map(Object.values(LIVERIES).filter(l=>l.iata&&l.iata!=='-').map(l=>[l.iata!,l]));

export function airlineLivery(callsign: string | null | undefined) {
  const key=callsign?.trim().toUpperCase().replaceAll(' ','');
  const operator = key?.match(/^([A-Z]{3})(?=[A-Z]?\d|$)/)?.[1];
  const numberPrefix=key?.match(/^([A-Z0-9]{2})(?=\d)/)?.[1];
  return operator?LIVERIES[operator]:numberPrefix?flightNumberPrefixes.get(numberPrefix):undefined;
}

const freighters=new Set([LIVERIES.BCS,LIVERIES.DHK,LIVERIES.HKC,LIVERIES.BDA,LIVERIES.FQA,LIVERIES.BOX,LIVERIES.GEC]);
export function isFreighter(callsign:string|null|undefined){
  const carrier=airlineLivery(callsign);
  return !!carrier&&freighters.has(carrier);
}

// The same donor serves multiple type codes. Share its texture across
// variants and flights, including changes of callsign on an active track.
export function executivePaint(source:string|undefined){
  switch(source){
    case 'E35L':return 'Legacy';
    case 'C550':return 'Citation';
    case 'BE20':return 'King Air';
    case 'LJ45':case 'H25B':case 'CRJ2':return 'Executive';
  }
}

/** Paint the airframe in local space so donor mesh base pigments do not define its livery. */
export function paintAircraft(geometry: BufferGeometry, callsign: string | null | undefined, material?:MeshLambertMaterial) {
  if(geometry.userData.rotorcraft)return;
  const position = geometry.getAttribute('position');
  const colors = geometry.getAttribute('color');
  const shape=geometry.userData.airframe as AirframePaintDimensions|undefined;
  if(!shape||!colors)return;
  const sections=geometry.userData.sections as AirframeSection[]|undefined;
  const paint=executivePaint(geometry.userData.source);
  if(paint){
    if(sections&&material)applyReferenceLivery(geometry,material,paint,shape,sections);
    return;
  }
  const livery = airlineLivery(callsign);
  if(!livery)return;
  if(sections&&material&&livery.iata&&applyReferenceLivery(geometry,material,livery.airline,shape,sections,
    livery.airline==='Air India'?livery.accent:livery.tail))return;
  const {center,radius,half,span,highWing,engines}=shape;
  const whiteGlass=new Color('#42525b');
  const white = new Color('#f8f8f5'), belly = new Color(livery.belly), tail = new Color(livery.tail);
  const engine = new Color(livery.engine), accent = new Color(livery.accent), fin=new Color(livery.fin??livery.tail);
  if(sections){
    for(const {part,start,count} of sections){
      if(part!=='fin'&&part!=='engine'&&part!=='body')continue;
      for(let i=start;i<start+count;i++){
        const y=(position.getY(i)-center)/radius;
        const pigment=part==='fin'?tail:part==='engine'?engine:y<(livery.cut??-.64)?belly:white;
        colors.setXYZ(i,pigment.r,pigment.g,pigment.b);
      }
    }
    colors.needsUpdate=true;
    return;
  }
  const full=livery.cut!==undefined||['Jet Airways','Indian Airlines','Kingfisher Airlines'].includes(livery.airline);
  const actual = new Color(), painted = new Color();
  for (let i=0;i<colors.count;i++) {
    actual.setRGB(colors.getX(i),colors.getY(i),colors.getZ(i));
    const x=Math.abs(position.getX(i)),y=(position.getY(i)-center)/radius,z=position.getZ(i)/half;
    const exposedGlass=actual.r<.19&&actual.g<.25&&actual.b<.30&&y>.16&&y<.95&&z>-.82;
    const wheel=actual.r<.1&&actual.g<.12&&actual.b<.14;
    if(x<radius*.37&&z<-.49&&y>1.06){
      const stripe=y+(z+.62)*1.50;
      painted.copy(tail);
      if(livery.fin)painted.lerp(fin,Math.max(0,Math.min(1,(-z-.72)*10)));
      if(full)painted.lerp(accent,Math.min(1,Math.max(0,(stripe-2.38)*1.55)));
    }
    else if(full&&!wheel&&engines!=='single'&&x>span*.15&&x<span*(engines==='four'?.72:.47)&&z>-.38&&z<.41
      &&(highWing?y>.09&&y<.63:y<-.65&&y>-1.96))painted.copy(engine);
    else if(full&&x<radius*1.10&&y>-1.05&&y<1.08){
      if(exposedGlass)painted.copy(whiteGlass);
      else if(!wheel||y>-.70){
        const cut=(livery.cut??-.54)+Math.max(0,-z-.62)*1.4;
        painted.copy(white).lerp(belly,Math.max(0,Math.min(1,(cut-y)*4+.45)));
      }else continue;
    }else continue;
    colors.setXYZ(i,painted.r,painted.g,painted.b);
  }
  colors.needsUpdate = true;
}
