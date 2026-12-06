const cycleSeconds=354;

export function fallbackRunwaySlots(cycle:number) {
  // Use a repeatable sequence so the animation resumes at the same point after a pause.
  const shift=(Math.imul(cycle+73,1103515245)>>>19)%9;
  return {duration:cycleSeconds,arrivals:[75+shift,202+shift/2],departure:138+shift*.7};
}

export function fallbackDeparture(elapsed:number,runwayLength:number) {
  const rollDuration=43,climbSeconds=elapsed-rollDuration;
  if(elapsed<0||climbSeconds>78)return;
  const progress=elapsed/rollDuration,rotation=.63*runwayLength;
  const distance=climbSeconds<=0?rotation*progress**1.60:rotation+climbSeconds*(rotation*1.60/rollDuration)+.031*climbSeconds**2;
  return {distance,lift:Math.max(0,climbSeconds)**1.23*.73,onRunway:climbSeconds<=0,
    pitch:climbSeconds>0?.14*Math.min(1,climbSeconds/6):0};
}
