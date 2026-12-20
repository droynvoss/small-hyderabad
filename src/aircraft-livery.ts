import { Color, type BufferGeometry, type MeshLambertMaterial } from 'three';
import { applyReferenceLivery, type AirframePaintDimensions } from './branded-aircraft-paint.ts';
import type { AirframeSection } from './airframe-mesh';

type Livery = { airline: string; tail: string; belly: string; engine: string; accent: string; cut?: number; fin?:string };

// Three-letter operator designators come from ICAO's December 2025 attribution table.
// Palettes describe the carrier, since an ADS-B callsign does not identify an airframe's exact paint scheme.
const LIVERIES: Readonly<Record<string, Livery>> = {
  IGO: {airline:'IndiGo', tail:'#22218c', belly:'#22218c', engine:'#25248c', accent:'#70b5e7',cut:-.06},
  AIC: {airline:'Air India', tail:'#c1213a', belly:'#f0ece5', engine:'#bb2736', accent:'#d7ad68',fin:'#57203f',cut:-.84},
  AXB: {airline:'Air India Express', tail:'#e75032', belly:'#ee632c', engine:'#e34e27', accent:'#269eaa',fin:'#a73863',cut:-.12},
  AKJ: {airline:'Akasa Air', tail:'#ee5b25', belly:'#e96232', engine:'#ee5b25', accent:'#492266'},
  UAE: {airline:'Emirates', tail:'#c64b49', belly:'#f4f0e3', engine:'#f4f0e3', accent:'#4b9368'},
  QTR: {airline:'Qatar Airways', tail:'#731d44', belly:'#e8e4e3', engine:'#e5e0df', accent:'#9a4565'},
  ETD: {airline:'Etihad Airways', tail:'#b18b55', belly:'#eee7d7', engine:'#e8e0cd', accent:'#d8ba82'},
  SIA: {airline:'Singapore Airlines', tail:'#25344d', belly:'#eee9da', engine:'#e0dfd5', accent:'#d2aa4d'},
  SDG: {airline:'Star Air', tail:'#143479', belly:'#fafaf8', engine:'#fafaf8', accent:'#e92333'},
  GFA: {airline:'Gulf Air', tail:'#b98f44', belly:'#eee9de', engine:'#c2a36b', accent:'#e3c98a'},
  THA: {airline:'Thai Airways', tail:'#4f286e', belly:'#f5ede7', engine:'#533276', accent:'#dfae50'},
  SEJ: {airline:'SpiceJet', tail:'#d92836', belly:'#f1eded', engine:'#cb2337', accent:'#f8cb60'},
  JAI: {airline:'Jet Airways', tail:'#22335c', belly:'#e4e6dc', engine:'#f1efe4', accent:'#ddab36'},
  IAC: {airline:'Indian Airlines', tail:'#cd6432', belly:'#dfded1', engine:'#d57139', accent:'#b42b34'},
  KFR: {airline:'Kingfisher Airlines', tail:'#b72234', belly:'#efebe2', engine:'#c02d36', accent:'#e1ad50'},
  BDA: {airline:'Blue Dart Aviation', tail:'#22538f', belly:'#e5e9ed', engine:'#28558b', accent:'#eabe55'},
  QAJ: {airline:'Quikjet Cargo', tail:'#264e72', belly:'#e9eeed', engine:'#3a5e7b', accent:'#68c2c6'},
};

const flightNumberPrefixes:Readonly<Record<string,string>>={
  '6E':'IGO',AI:'AIC',IX:'AXB',QP:'AKJ',EK:'UAE',QR:'QTR',EY:'ETD',SQ:'SIA',S5:'SDG',GF:'GFA',TG:'THA',SG:'SEJ',
};

const detailed=new Set(['IGO','AIC','AXB','AKJ','UAE','QTR','ETD','SIA','SDG'].map(code=>LIVERIES[code]));

export function airlineLivery(callsign: string | null | undefined) {
  const key=callsign?.trim().toUpperCase().replaceAll(' ','');
  const operator = key?.match(/^([A-Z]{3})(?=[A-Z]?\d|$)/)?.[1];
  const numberPrefix=key?.match(/^([A-Z0-9]{2})(?=\d)/)?.[1];
  return operator?LIVERIES[operator]:numberPrefix?LIVERIES[flightNumberPrefixes[numberPrefix]]:undefined;
}

/** Paint the airframe in local space so donor mesh base pigments do not define its livery. */
export function paintAircraft(geometry: BufferGeometry, callsign: string | null | undefined, material?:MeshLambertMaterial) {
  const livery = airlineLivery(callsign);
  const position = geometry.getAttribute('position');
  const colors = geometry.getAttribute('color');
  if (!livery || !colors) return;
  const shape=geometry.userData.airframe as AirframePaintDimensions|undefined;
  if(!shape)return;
  const sections=geometry.userData.sections as AirframeSection[]|undefined;
  if(sections&&material&&detailed.has(livery)&&applyReferenceLivery(geometry,material,livery.airline,shape,sections))return;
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
