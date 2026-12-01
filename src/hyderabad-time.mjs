import { getPosition } from 'suncalc';

const HYDERABAD = {lat:17.385,lon:78.487,timeZone:'Asia/Kolkata'};

export const hyderabadClock = new Intl.DateTimeFormat('en-IN',{
  timeZone:HYDERABAD.timeZone,hour:'2-digit',minute:'2-digit',timeZoneName:'short',
});

/** @returns {'day'|'sunset'|'night'} */
export function hyderabadLight(date = new Date()) {
  const {altitude}=getPosition(date,HYDERABAD.lat,HYDERABAD.lon);
  if(altitude < -6)return 'night';
  return altitude < 5 ? 'sunset' : 'day';
}

