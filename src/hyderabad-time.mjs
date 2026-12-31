import { getPosition, getTimes } from 'suncalc';

const HYDERABAD = {lat:17.385,lon:78.487,timeZone:'Asia/Kolkata',utcOffset:330};

export const hyderabadClock = new Intl.DateTimeFormat('en-IN',{
  timeZone:HYDERABAD.timeZone,hour:'2-digit',minute:'2-digit',hour12:true,
});

/** @returns {'day'|'sunset'|'night'} */
function lightMode(altitude) {
  if(altitude < -6)return 'night';
  return altitude < 5 ? 'sunset' : 'day';
}

export function hyderabadLight(date = new Date()) {
  return lightMode(getPosition(date,HYDERABAD.lat,HYDERABAD.lon).altitude);
}

function ease(start,end,value) {
  const t=Math.max(0,Math.min(1,(value-start)/(end-start)));
  return t*t*(3-2*t);
}

/** @param {'auto'|'day'|'sunset'|'night'} preference @param {Date|number} [now] */
export function solarLighting(preference,now=Date.now()) {
  const date=now instanceof Date?now:new Date(now);
  const {lat,lon,utcOffset}=HYDERABAD;
  const {sunrise,sunset,goldenHour,solarNoon,nadir}=getTimes(date,lat,lon,0,utcOffset);
  const evening=sunset&&goldenHour?new Date(+goldenHour+(+sunset-+goldenHour)*.68):sunset??solarNoon;
  // Show the miniature in raking early-afternoon light. At this latitude
  // the sun at solar noon can be directly overhead, erasing cast shadows.
  const time=preference==='day'?new Date(+solarNoon+135*60_000):preference==='sunset'?evening:preference==='night'?nadir:date;
  const {azimuth,altitude}=getPosition(time,lat,lon);
  const mode=preference==='auto'?lightMode(altitude):preference;
  const daylight=ease(-11,12,altitude);
  const warmth=ease(-6,-1,altitude)*(1-ease(4,28,altitude));
  const twilight=ease(-10,-2,altitude)*(1-ease(3,20,altitude));
  const morning=time<solarNoon;
  // Night previews the evening service even though its sky uses solar midnight.
  const minutes=(time.getUTCHours()*60+time.getUTCMinutes()+utcOffset)%1440;
  const lumbini=preference==='night'||(minutes>=9*60&&minutes<21*60);
  const sunUp=!!sunrise&&!!sunset&&time>=sunrise&&time<sunset;
  const boats={lumbini,sunUp,lights:lumbini&&!sunUp};
  // Preview evening venues at 9 pm. Auto always uses the actual local clock.
  const venueMinutes=preference==='night'?21*60:minutes;
  return {venueMinutes,boats,mode,azimuth,altitude,daylight,warmth,dawn:morning?twilight:0,dusk:morning?0:twilight,sunrise,sunset};
}
