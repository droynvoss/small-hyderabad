import { pointInPolygon, seededRandom } from './geo.mjs';
import type { Ring, SiteArt } from './site-model-kit';

// Tree cover traced independently of the airfield boundary. The runway
// verges and the open clearings between groves remain short grass.
const woods: readonly {outline:Ring;spacing:number;scale:number}[]=[
  {outline:[[-590,1836],[-563,1835],[-542,1844],[-543,1852],[-556,1857],[-567,1850],[-592,1852]],spacing:1.70,scale:1.09},
  {outline:[[-593,1861],[-563,1856],[-557,1857],[-552,1867],[-532,1872],[-545,1891],[-577,1888],[-588,1891],[-593,1881]],spacing:1.66,scale:1.05},
  {outline:[[-84.5,1869.6],[-47.0,1868.9],[-50.0,1881.4],[-58.1,1880.8],[-62.4,1896.4],[-83,1898]],spacing:1.83,scale:.90},
  {outline:[[-539,1833],[-469,1833],[-461,1838],[-461,1859],[-496,1861],[-505,1867],[-525,1868],[-538,1857]],spacing:1.7,scale:1.0},
  {outline:[[-542,1876],[-527,1877],[-527,1894],[-539,1894]],spacing:1.15,scale:.95},
  {outline:[[-540,1898],[-490,1898],[-490,1917],[-509,1920],[-534,1917]],spacing:1.5,scale:.9},
  {outline:[[-455,1837],[-437,1833],[-423,1834],[-417,1837],[-417,1850],[-423,1853],[-455,1852]],spacing:1.07,scale:1.19},
  {outline:[[-455,1813],[-434,1812],[-423,1822],[-425,1825],[-450,1825],[-456,1822]],spacing:1.7,scale:.97},
  {outline:[[-414,1783],[-332,1782],[-327,1790],[-370,1791],[-370,1800],[-388,1802],[-414,1797]],spacing:2.05,scale:.95},
  {outline:[[-388,1794],[-359,1793],[-357,1811],[-366,1818],[-379,1818],[-385,1813]],spacing:1.66,scale:.88},
  {outline:[[-297,1794],[-247,1793],[-247,1823],[-274,1823],[-292,1820],[-303,1809]],spacing:2.15,scale:.91},
  {outline:[[-336,1831],[-322,1831],[-319,1836],[-336,1837]],spacing:1.36,scale:.91},
  {outline:[[-331,1843],[-318,1843],[-318,1847],[-331,1847]],spacing:1.18,scale:.84},
  {outline:[[-314,1833],[-300,1831],[-291,1833],[-292,1840],[-299,1845],[-304,1854],[-310,1858],[-315,1858]],spacing:1.36,scale:.99},
  {outline:[[-289,1856],[-276,1854],[-256,1857],[-256,1868],[-270,1868],[-281,1867]],spacing:1.41,scale:.82},
  {outline:[[-128,1809],[-124.7,1809.8],[-123.5,1811.9],[-122.1,1814.7],[-120.7,1817.3],[-119.5,1820.2],[-118.5,1822.4],[-128,1826],[-135,1825],[-136,1816]],spacing:1.16,scale:1.08},
  {outline:[[-128,1790],[-126,1792],[-125.4,1799],[-127.3,1803],[-132,1806],[-135,1805],[-132.7,1793]],spacing:1.24,scale:1.01},
];

export const rgiaWoodlandOutlines=woods.map(({outline})=>outline);

const canopy=['#365f39','#426a40','#446b43','#557748','#587b47','#6c814f'];
const understory=['#3f663a','#4a7040','#5f7848','#738451'];

export function addAirportWoodland(art:SiteArt) {
  const random=seededRandom(712605);
  const pick=(colors:string[])=>colors[Math.floor(random()*colors.length)];
  for(const {outline,spacing,scale} of woods){
    const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
    const west=Math.min(...xs),east=Math.max(...xs),south=Math.max(...zs);
    for(let z=Math.min(...zs);z<south;z+=spacing)for(let x=west;x<east;x+=spacing){
      const u=x+random()*spacing,v=z+random()*spacing;
      if(random()<.12||!pointInPolygon(u,v,outline))continue;
      const height=(.56+.60*random())*scale,ground=art.floor(u,v);
      art.tree(u,v,height,pick(canopy),false,'canopy');
      art.rock(u+.15,v-.22,height*.46,height*.39,ground+height*.54,pick(canopy),random()*6,'canopy');
      const a=random()*Math.PI*2,dx=Math.cos(a)*.56,dz=Math.sin(a)*.56;
      if(pointInPolygon(u+dx,v+dz,outline))
        art.rock(u+dx,v+dz,.24+random()*.30,.14+random()*.16,art.floor(u+dx,v+dz)+.058,pick(understory),a,'canopy');
    }
  }
}
