import { Color, type BufferGeometry } from 'three';

type Livery = { airline: string; tail: string; belly: string; engine: string; accent: string };

// Three-letter operator designators come from ICAO's December 2025 attribution table.
// Palettes describe the carrier, since an ADS-B callsign does not identify an airframe's exact paint scheme.
const LIVERIES: Readonly<Record<string, Livery>> = {
  IGO: {airline:'IndiGo', tail:'#22218c', belly:'#22218c', engine:'#25248c', accent:'#70b5e7'},
  AIC: {airline:'Air India', tail:'#c1213a', belly:'#f0ece5', engine:'#bb2736', accent:'#d7ad68'},
  AXB: {airline:'Air India Express', tail:'#e75032', belly:'#ee632c', engine:'#e34e27', accent:'#269eaa'},
  AKJ: {airline:'Akasa Air', tail:'#ee5b25', belly:'#e96232', engine:'#ee5b25', accent:'#492266'},
  UAE: {airline:'Emirates', tail:'#c64b49', belly:'#f4f0e3', engine:'#f4f0e3', accent:'#4b9368'},
  QTR: {airline:'Qatar Airways', tail:'#731d44', belly:'#e8e4e3', engine:'#e5e0df', accent:'#9a4565'},
  ETD: {airline:'Etihad Airways', tail:'#b18b55', belly:'#eee7d7', engine:'#e8e0cd', accent:'#d8ba82'},
  SIA: {airline:'Singapore Airlines', tail:'#25344d', belly:'#eee9da', engine:'#e0dfd5', accent:'#d2aa4d'},
  GFA: {airline:'Gulf Air', tail:'#b98f44', belly:'#eee9de', engine:'#c2a36b', accent:'#e3c98a'},
  THA: {airline:'Thai Airways', tail:'#4f286e', belly:'#f5ede7', engine:'#533276', accent:'#dfae50'},
  SEJ: {airline:'SpiceJet', tail:'#d92836', belly:'#f1eded', engine:'#cb2337', accent:'#f8cb60'},
};

export function airlineLivery(callsign: string | null | undefined) {
  const operator = callsign?.trim().toUpperCase().match(/^([A-Z]{3})(?=\d)/)?.[1];
  return operator ? LIVERIES[operator] : undefined;
}

function matches(actual: Color, expected: Color) {
  return Math.abs(actual.r-expected.r) < .001 && Math.abs(actual.g-expected.g) < .001 && Math.abs(actual.b-expected.b) < .001;
}

/** Paint the existing miniature model's baked white skin, tail panel and nacelles. */
export function paintAircraft(geometry: BufferGeometry, callsign: string | null | undefined) {
  const livery = airlineLivery(callsign);
  const position = geometry.getAttribute('position');
  const colors = geometry.getAttribute('color');
  if (!livery || !colors) return;
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox!;
  const height = bounds.max.y - bounds.min.y;
  const bellyLine: number = geometry.userData.bellyLine ?? bounds.min.y + height * .265;
  const fuselage = new Color('#f6f0df'), plainTail = new Color('#4e657c'), plainEngine = new Color('#b1c1b9');
  const white = new Color('#f8f8f5'), belly = new Color(livery.belly), tail = new Color(livery.tail);
  const engine = new Color(livery.engine), accent = new Color(livery.accent);
  const actual = new Color(), painted = new Color();
  for (let i=0;i<colors.count;i++) {
    actual.setRGB(colors.getX(i),colors.getY(i),colors.getZ(i));
    const y = (position.getY(i) - bounds.min.y) / height;
    if (matches(actual,plainTail)) painted.copy(y > .89 ? accent : tail);
    else if (matches(actual,plainEngine)) painted.copy(engine);
    else if (matches(actual,fuselage)) painted.copy(position.getY(i) < bellyLine ? belly : white);
    else continue;
    colors.setXYZ(i,painted.r,painted.g,painted.b);
  }
  colors.needsUpdate = true;
}
