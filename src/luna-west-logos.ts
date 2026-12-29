// Wordmark and badge from https://granocoffee.in/images/icon.jpg
import grano from './logos/luna-west-grano.jpg?no-inline';
import granoBadge from './logos/luna-west-grano-badge.jpg?no-inline';
// Profile artwork from https://linktr.ee/daakcoffee
// https://ugc.production.linktr.ee/92339602-7ea2-424a-b932-732a199b6950_Daak-Logo.jpeg
import daak from './logos/luna-west-daak.jpg?no-inline';
// The Citadel's District brand artwork, split into emblem and name
// https://b.zmtcdn.com/data/brand_creatives/logos/202dc82dde0f80fe729391a1fa131d52_1791909859.png
import citadel from './logos/luna-west-citadel.jpg?no-inline';
import citadelBadge from './logos/luna-west-citadel-badge.jpg?no-inline';
// Signs isolated from the photographed lettering
// https://weddingguide.in/wp-content/uploads/2024/03/Fat-Pigeon-phone-number.jpg
import pigeon from './logos/luna-west-pigeon.png?no-inline';
// https://dineout-media-assets.swiggy.com/swiggy/image/upload/fl_lossy%2Cf_auto%2Cq_auto%2Cw_600%2Ch_468/v1653992751/pessekqjwiffsetkctkx.jpg
import kitchens from './logos/luna-west-kitchens.png?no-inline';

// The separate street fascia is set in capitals above the script badge.
// https://b.zmtcdn.com/data/pictures/6/21957106/9a5d3e9263574c3d42184bc6429c1a02.jpg
const daakFascia='data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="780" height="76"><text x="7" y="65" font-family="Times New Roman,serif" font-size="87" fill="#211e28" textLength="766" lengthAdjust="spacingAndGlyphs">DAAK COFFEE HOUSE</text></svg>');
export const lunaWestLogos:Record<string,string>={
  GRANO:grano,'GRANO BADGE':granoBadge,
  'DAAK COFFEE HOUSE':daakFascia,DAAK:daak,
  'FAT PIGEON':pigeon,'UNITED KITCHENS OF INDIA':kitchens,
  'THE CITADEL':citadel,'CITADEL EMBLEM':citadelBadge,
};
