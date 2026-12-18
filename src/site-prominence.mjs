/** @typedef {{id:string, span:number, radius:number, lift:number, fact:string, importance?:number, labelSpan?:number, labelRequiresModel?:boolean, detailSpan?:[number,number]}} Site */

// Match physical sites by ID and catalog entries by name. Ignore facts and
// aliases so markets with a biogas plant keep their normal prominence.
export function isWasteFacility(value) {
  return /\b(?:waste|wastewater|garbage|landfill|debris|recycling|sewage|dump(?:ing)?[ -]yard|treatment[ -]plant)\b/i.test(value);
}

/** @param {Site} site */
export function siteImportance(site) {
  if(isWasteFacility(site.id))return 0;
  if(site.importance!==undefined)return site.importance;
  if(!site.fact)return 0;
  const size=Math.max(site.radius,site.lift*1.5);
  return size>=26?3:size>=10?2:1;
}

/** @param {Site} site @param {number} distance @param {number} span @param {number} far @param {string} selected */
export function siteBuildPriority(site,distance,span,far,selected) {
  const size=Math.min(site.radius+site.lift,35);
  return (site.id===selected?1000:0)+(span<far?100:0)+siteImportance(site)*8+size*.04
    -Math.max(0,distance)/Math.max(16,span);
}

/** @param {Site} site */
export function siteLabelSpan(site) {
  if(isWasteFacility(site.id))return Math.min(site.labelSpan??36,36);
  const tier=Math.max(0,Math.min(5,Math.round(siteImportance(site))));
  const globalLimit=[120,210,360,670,1100,1700][tier];
  return Math.min(globalLimit,site.labelSpan??Math.max(82,site.span*2.7+site.radius*5+site.lift*4));
}

/** @param {Site} site */
export function siteDetailSpans(site) {
  // Keep the model fully visible before the pin fades in. Explicit focus
  // extends this range even for large sites like Jawaharnagar.
  if(isWasteFacility(site.id))return [38,74];
  if(site.detailSpan&&!site.labelRequiresModel)return site.detailSpan;
  const size=Math.max(site.radius,site.lift*1.5);
  const rank=siteImportance(site);
  const near=site.detailSpan?.[0]??Math.max(24,site.span*.94+size*.72+rank*5);
  const full=site.labelRequiresModel?Math.max(near,siteLabelSpan(site)):near;
  const far=site.detailSpan?.[1]??site.span*1.9+size*1.5+rank*18;
  return [full,Math.max(full+36,far)];
}

/** @param {number} span @param {number} aspect */
export function framedSiteSpan(span,aspect) {
  return Math.max(span,span*.77/aspect);
}

// Portrait framing can put even the selected model beyond its usual
// fade-out distance. Extend this one range without affecting neighbours.
/** @param {number} near @param {number} far @param {number} frame @returns {[number,number]} */
export function focusedDetailSpans(near,far,frame) {
  return [Math.max(near,frame),Math.max(far,frame*1.25)];
}

/** @param {{width:number,depth:number,height:number,profile:string}} office */
export function officeDetailSpans(office) {
  const size=Math.max(office.width,office.depth,office.height*1.5);
  const full=58+Math.min(64,size*3)+(office.profile==='thub'?18:0);
  return [full,full+Math.max(56,size*4)];
}

/** @param {number} span @param {number} initialSpan @param {number|undefined} labelSpan
 * @param {{x:number,y:number,z:number}} projected */
export function placeLeftView(span,initialSpan,labelSpan,projected) {
  return span>=Math.max(initialSpan*1.65,Math.min(labelSpan??0,initialSpan*2.8))
    ||Math.abs(projected.x)>1.055||Math.abs(projected.y)>1.055||Math.abs(projected.z)>1;
}

export function zoomTier(span) {
  return span>=1200?2:span>=300?1:0;
}

/** @param {{priority:boolean,regionRank?:number}} label */
export function labelOrder({priority,regionRank:rank=0},tier) {
  if(tier===2)return priority?rank*10:38+rank*5;
  if(tier===1)return priority?10+rank*12:13+rank*4;
  return priority?19+rank*10:rank;
}

export const overviewLandmarks=new Map([
  ['charminar',6200],
  ['hussain-sagar',6100],
  ['golconda',5900],
  ['durgam-bridge',5450],
  ['nehru-zoological-park',5120],
  ['kbr-national-park',4100],
  ['wonderla-hyderabad',4200],
  ['escape-water-park',1850],
  ['secretariat',4890],
  ['cyber-towers',4540],
  ['qutb-shahi-tombs',4270],
  ['birla-mandir',3950],
  ['salar-jung-museum',3700],
  ['taj-falaknuma-palace',3610],
]);
