import type { Road } from './region';

// Checked against World Imagery. Match both ends so that a later survey
// that reconnects a road on a new alignment takes precedence.
export function alignRailYardAccess(road:Road):Road[] {
  const {p,k}=road;
  if(road.y||p.length<2)return [road];
  const [x,z]=p[0],[u,v]=p[p.length-1];
  if(k==='residential'){
    // The two side streets end on opposite sides of the rail cutting.
    if(x===665.39&&z===-496.76&&u===635.19&&v===-509.19&&p.length===4)
      return [
        {...road,p:[p[0],p[1],[637.62,-508.41]]},
        {...road,p:[[635.96,-508.96],p[3]]},
      ];
    // Only the link spanning the ballast is absent. Both approaches are
    // separate tile roads and remain connected to their neighbourhoods.
    if(x===704.42&&z===-837.83&&u===702.62&&v===-834.24&&p.length===2)return [];
    // The dirt turnaround ends before the main line.
    if(x===1701.46&&z===-572.62&&u===1698.1&&v===-552.38&&p.length===5)
      return [{...road,p:p.slice(0,-1)}];
  }
  // Moula Ali. Keep the north spur crossing and the approach to the
  // sheds. The final diagonal runs down the fan of storage tracks.
  if(k==='service'&&x===907.4&&z===-442.34&&u===900.19&&v===-404.88&&p.length===7)
    return [{...road,p:p.slice(0,-1)}];
  return [road];
}
