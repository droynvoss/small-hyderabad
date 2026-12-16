// One draw per click. An unavailable transport category falls back to a landmark.
export function surpriseCategory(roll){
  if(roll<.74)return 'landmark';
  if(roll<.85)return 'aircraft';
  if(roll<.92)return 'rail';
  if(roll<.97)return 'metro';
  return 'bus';
}

// Start each deck with a handful of signature scenes. The larger pool is
// deliberately opt-in, so new search pins and transit stops can't dilute it.
export const highlights=[
  'charminar','golconda','mahindra-university','wonderla-hyderabad','airport',
  'secunderabad-sailing-club','hyderabad-race-club','taj-falaknuma-palace',
  'rail-secunderabad-junction','nehru-zoological-park','chowmahalla-palace',
  'kbr-national-park','bits-hyderabad','durgam-bridge','hyatt-hyderabad-gachibowli',
];
export const detailedScenes=[
  'qutb-shahi-tombs','salar-jung-museum','birla-mandir','inorbit-mall',
  'gvk-one-mall','nizamia-observatory','jubilee-hills-international-centre','hyatt-place-banjara-hills',
  'lamakaan','radisson-blu-plaza-banjara-hills','hare-krishna-golden-temple','state-gallery-of-art',
  'british-residency-koti','jubilee-hills-rock-garden','secunderabad-club','spanish-mosque',
  'telangana-high-court','khursheed-jah-devdi','monda-market','secunderabad-clock-tower',
  'saifabad-mint-museum','st-francis-college-for-women','osmania-university','iiit-hyderabad',
  'manuu','ikea-hyderabad','shilparamam-madhapur','shilpakala-vedika',
  'sarath-city-capital-mall','the-leela-hyderabad','park-hyatt-hyderabad','taj-krishna-hyderabad',
  'nvidia-hyderabad','infosys-gachibowli','ktm-banjara-hills','chenoy-trade-centre',
  'secretariat','buddha','begumpet-airport','deccan-birds-aviary','jalavihar',
  'iit-hyderabad','ramoji-film-city','university-of-hyderabad','hyderabad-public-school-begumpet',
  'bmw-kun-exclusive-jubilee-hills','porsche-centre-hyderabad','ducati-hyderabad',
  'itc-kohenur','paigah-tombs','public-gardens','microsoft-nanakramguda','waverock-sez',
  'gudimalkapur-flower-market','shri-jagannath-temple-banjara-hills','t-hub-2',
  'infosys-pocharam','sattva-knowledge-capital','capgemini-financial-district',
  'jayabheri-orange-county','sheraton-hyderabad-hotel','singapore-township-pocharam',
  'nirdpr-rajendranagar','incois-hyderabad','nalla-malla-reddy-engineering-college',
];

/** @param {string[]} values @param {()=>number} random */
function mix(values,random){
  for(let i=values.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [values[i],values[j]]=[values[j],values[i]];
  }
  return values;
}

/** @param {()=>number} [random] */
export function landmarkDeck(random=Math.random){
  const first=mix([...highlights],random).slice(0,5);
  const rest=new Set([...highlights,...detailedScenes]);
  for(const id of first)rest.delete(id);
  return first.concat(mix([...rest],random));
}
