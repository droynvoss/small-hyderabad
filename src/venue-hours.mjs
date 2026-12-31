// Local minutes, closing time exclusive. These are ordinary operating windows,
// not a live event calendar. Keep a venue with no schedule unaffected.
const sports=[330,1230]; // https://satg.telangana.gov.in/stadiums
const practice=[360,1080],indoor=[360,1320];
/** @type {Map<string,number[]>} */
const windows=new Map([
  ['wonderla-hyderabad',[660,1080]], // https://www.wonderla.com/rules/timings-and-calendar
  ['jalavihar',[660,1140]], // https://jalavihar.in/schedule.html
  ['escape-water-park',[660,1080]], // https://escapewaterpark.com/timings-ticket-price/
  ['ocean-park-gandipet',[600,1080]], // https://oceanparkhyderabad.com/site/services.html
  ['fnf-arena-janwada',[660,60]], // https://www.fnfarena.com/
  ['kartainment-rgia',[600,240]], // https://mecomotorsports.co.in/Kartainment
  // Published booking windows on Playo, including post-midnight bookings.
  ['rio-sports-arena',[360,1440]],
  ['the-league-financial-district',[360,60]],
  ['smash-and-co-pickleball',[360,1380]],
  ['gachibowli-stadium',sports],['gachibowli-indoor-stadium',sports],
  ['gachibowli-aquatic-complex',sports],['gachibowli-hockey-grounds',sports],
  ['sports-authority-telangana-gachibowli',sports],['lal-bahadur-shastri-stadium',sports],
  ['telangana-state-tennis-association',sports],
  // Representative local sessions where hours vary by booking or match.
  ['pjr-stadium-chandanagar',sports],['rajiv-gandhi-cricket-stadium',[540,1380]],
  ['gymkhana-grounds',practice],['hyderabad-race-club',practice],
  ['childrens-traffic-park-lb-nagar',[540,1080]],['padmarao-nagar-main-park',sports],
  ['suchitra-badminton-academy',indoor],
  ['galaxy-sports-arena',indoor],['iqbal-cricket-academy',practice],['bmr-cricket-academy',practice],
]);

/** @param {string} id @param {number} minute */
export function venuePhase(id,minute){
  const hours=windows.get(id);
  if(!hours)return undefined;
  const [from,to]=hours;
  const open=from<to?minute>=from&&minute<to:minute>=from||minute<to;
  if(!open)return 'closed';
  if(id==='wonderla-hyderabad'&&(minute<750||minute>=1050))return 'dry';
  return 'open';
}
