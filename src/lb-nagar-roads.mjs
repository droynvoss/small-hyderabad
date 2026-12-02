const stretch=(a,b)=>[a.join(','),b.join(',')].sort().join(':');
const keyOf=p=>stretch(p[0],p.at(-1));

const survey=[
  // Each tuple follows the mapped travel direction.
  [[889.55,623.97],[898.48,635.59],.78],
  [[898.48,635.59],[909.95,647.36],.82],
  [[909.95,647.36],[930.76,662.44],.85],
  [[929.23,664.66],[897.06,638.46],.85],
  [[897.06,638.46],[888.63,627.18],.78],
  [[899.4,664.76],[910.07,653.77],.72,0],
  [[910.07,653.77],[914.79,648.37],.76,-1],
  [[914.79,648.37],[930.16,627.24],.72,0],
  [[931.16,627.97],[915.82,649.11],.72,0],
  [[915.82,649.11],[911.1,654.76],.76,-1],
  [[911.1,654.76],[900.35,665.64],.72,0],
];
const sections=new Map(survey.map(([a,b,width,underpass])=>[stretch(a,b),{a,width,underpass}]));
const ease=t=>{const p=Math.max(0,Math.min(1,t));return p*p*(3-2*p);};

export function alignLbNagarSection(road) {
  const match=sections.get(keyOf(road.p));
  if(!match)return undefined;
  const forward=road.p[0].join(',')===match.a.join(',');
  return {...road,pavement:match.width,oneway:forward?1:-1,
    ...(match.underpass===undefined?{}:{y:match.underpass,profile:'lb-nagar-underpass'})};
}

const middle=[912.98,651.34],heading=[.658,-.753];
export function lbNagarRoadDepth(x,z) {
  const along=(x-middle[0])*heading[0]+(z-middle[1])*heading[1];
  return -.383*(1-ease((Math.abs(along)-3.52)/6.95));
}
