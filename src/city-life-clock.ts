// Hyderabad observes UTC+05:30 throughout the year. Use civil time even
// when the user has selected a different sky or paused map motion.
export function neighbourhoodHours(now:number){
  const local=now+330*60_000;
  const hour=Math.floor(local/3_600_000)%24;
  const sunday=(Math.floor(local/86_400_000)+4)%7===0;
  return {
    books:sunday,
    practice:hour>=6&&hour<10||hour>=16&&hour<19,
    exercise:hour>=5&&hour<10||hour>=16&&hour<21,
    shopping:hour>=10&&hour<22,
    evening:hour>=17&&hour<22,
  };
}

const ramp=(x:number)=>{const t=Math.min(1,Math.max(0,x));return t*t*(3-2*t);};
export function parkingCycle(seconds:number){
  const t=seconds%32;
  // Drive onto the table, align, lift, slide into the rack. Retrieve in reverse order.
  const height=5*.34*(ramp((t-6)/6)-ramp((t-20)/6));
  const rack=ramp((t-12)/2)-ramp((t-18)/2);
  const rotation=Math.PI*.5*(ramp((t-4)/2)+ramp((t-26)/2));
  const drive=1.38*(1-ramp(t/4)+ramp((t-28)/4));
  return {height,rack,rotation,drive};
}
