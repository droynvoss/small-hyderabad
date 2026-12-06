export const pencilLinesEnabled=typeof location==='undefined'||new URLSearchParams(location.search).get('pencil')!=='0';

export const pencilBankColor=`
  float rip = .009*sin(p.x*7.1+p.y*5.7)+.004*sin(p.y*29.4);
  float contour = 1.0-smoothstep(.006,.012+bankPixel*.52,abs(bank-.032-rip));
  float graphiteGrain = .72+.28*sin(p.y*13.7-p.x*16.1);
  color *= 1.0 - contour * graphiteGrain * (.11+.30*daylight) * (1.0-smoothstep(.04,.16,bankPixel));
`;

