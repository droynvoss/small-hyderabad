import { Color, MathUtils, Vector3, Vector4 } from 'three';
import type { solarLighting } from './hyderabad-time.mjs';
import { hussainSagarDaySurface } from './district-water-palettes';

export type SolarLighting = ReturnType<typeof solarLighting>;

const pigments={
  night:['#242d43','#c1d6ff','#aac1e0','#868498','#52647d','#2b4955'],
  day:['#e9edf0','#fff8ea','#f0f6ff','#d7caba','#fafbfd',hussainSagarDaySurface],
  dawn:['#e5cbd0','#ffd2a9','#e6d7e4','#8b8e9a','#f3d9cd','#8296a5'],
  dusk:['#e8c2a6','#ffb977','#ecd4ed','#98868e','#fbe1c0','#8c9da1'],
} as const;
const swatches=Object.fromEntries(Object.entries(pigments).map(([key,colors])=>[key,colors.map(color=>new Color(color))])) as
  Record<keyof typeof pigments,Color[]>;

export class SolarPaint {
  readonly background=new Color();
  readonly sun=new Color();
  readonly sky=new Color();
  readonly ground=new Color();
  readonly clouds=new Color();
  readonly water=new Color();
  readonly direction=new Vector3();
  // East, south, daylight and golden-light strength.
  readonly solar=new Vector4();
  power=0;
  ambient=0;
  exposure=1;
  shadow=0;
  altitude=0;

  set(sample:SolarLighting) {
    const {altitude,azimuth,daylight,warmth,dawn,dusk}=sample;
    const twilight=Math.max(warmth*.88,dawn*.82,dusk*.86);
    const colors=[this.background,this.sun,this.sky,this.ground,this.clouds,this.water];
    const horizon=dawn>dusk?swatches.dawn:swatches.dusk;
    colors.forEach((color,i)=>color.copy(swatches.night[i]).lerp(swatches.day[i],daylight).lerp(horizon[i],twilight));
    const angle=MathUtils.degToRad(azimuth);
    const east=Math.sin(angle),south=-Math.cos(angle);
    const elevation=MathUtils.degToRad(Math.max(3,altitude));
    this.direction.set(east*Math.cos(elevation),Math.sin(elevation),south*Math.cos(elevation));
    if(altitude < -4){
      const moon=1-MathUtils.smoothstep(altitude,-10,-4);
      this.direction.multiplyScalar(1-moon).addScaledVector(moonDirection,moon).normalize();
    }
    this.solar.set(east,south,daylight,warmth);
    const direct=MathUtils.smoothstep(altitude,-5,12);
    this.power=MathUtils.lerp(.57,2.16,direct)+twilight*.24;
    this.ambient=MathUtils.lerp(1.12,1.8,daylight)+twilight*.08;
    // Anchor neutral stone in daylight and keep unlit masonry readable at night.
    this.exposure=MathUtils.lerp(1.18,1.145,daylight)+twilight*.17;
    this.shadow=MathUtils.smoothstep(altitude,-4,7);
    this.altitude=altitude;
    return this;
  }

  blend(a:SolarPaint,b:SolarPaint,t:number) {
    this.background.lerpColors(a.background,b.background,t);
    this.sun.lerpColors(a.sun,b.sun,t);
    this.sky.lerpColors(a.sky,b.sky,t);
    this.ground.lerpColors(a.ground,b.ground,t);
    this.clouds.lerpColors(a.clouds,b.clouds,t);
    this.water.lerpColors(a.water,b.water,t);
    this.direction.lerpVectors(a.direction,b.direction,t).normalize();
    this.solar.lerpVectors(a.solar,b.solar,t);
    this.power=MathUtils.lerp(a.power,b.power,t);
    this.ambient=MathUtils.lerp(a.ambient,b.ambient,t);
    this.exposure=MathUtils.lerp(a.exposure,b.exposure,t);
    this.shadow=MathUtils.lerp(a.shadow,b.shadow,t);
    this.altitude=MathUtils.lerp(a.altitude,b.altitude,t);
  }
}
const moonDirection=new Vector3(-.52,.67,.37).normalize();
