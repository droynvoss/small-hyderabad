import * as T from 'three';
import { atMarketStation, kamanLaneHeight, marketFootprintEdges, marketLaneHeight,
  pedestrianAprons, marketPlaza, marketPlazaHeight, marketRoutes, marketRouteStations, roadwayAt, routePaint } from './charminar-market-layout';
import { applyIllustratedMaterial } from './illustrated-material';
import { buffer, conformSurface, polygon } from './map-geometry';
import blockIndex from './old-city-block-index.json';
import landmarkIndex from './old-city-landmark-index.json';
import kamanInfill from './old-city-kaman-infill.json';
import type { Building } from './region';
import { applySiteCoverage, type SiteCoverage } from './site-detail-fade';
import type { Ring } from './site-model-kit';
import type { TerrainField } from './terrain';

const footprintIds=new Set([...blockIndex.slice(0,3).flatMap(block=>block.buildings),...landmarkIndex.farasha]
  .map(building=>building.id));

export function createMarketOverview(terrain:TerrainField,buildings:readonly Building[],detail:SiteCoverage) {
  const positions:number[]=[],colors:number[]=[];
  const floor=(x:number,z:number)=>terrain.sampleSurface(x,z);
  const grid={bounds:terrain.bounds,segments:terrain.surfaceSegments};
  const append=(ring:Ring,height:number,color:T.Color)=>{
    const flat:number[]=[];
    polygon(flat,ring,height);
    const vertices=conformSurface(flat,floor,grid);
    positions.push(...vertices);
    for(let index=0;index<vertices.length;index+=3)colors.push(color.r,color.g,color.b);
  };

  const plaza=new T.Color(routePaint.plaza);
  const passage=new T.Color(routePaint.bazaar);
  const roadway=new T.Color(routePaint.roadway);
  const approach=new T.Color(routePaint.kaman);
  const marketEdge=new T.Color(routePaint.bazaarEdge);
  const kamanEdge=new T.Color(routePaint.kerb);
  for(const apron of pedestrianAprons)append(apron,.13,plaza);
  append(marketPlaza,marketPlazaHeight,plaza);
  // The already loaded tile uses the same footprint IDs as the close artwork.
  const outlines=buildings.filter(({id})=>id&&footprintIds.has(id));
  const edges=marketFootprintEdges([...outlines,...kamanInfill]);
  if(outlines.length)for(const route of marketRoutes){
    const stations=marketRouteStations(route,edges);
    const height=route.market?marketLaneHeight:kamanLaneHeight;
    const edging=route.market?marketEdge:kamanEdge;
    for(let i=1;i<stations.length;i++){
      const a=stations[i-1],b=stations[i];
      const [aLeft,aRight]=a.width,[bLeft,bRight]=b.width;
      const road=!route.market&&roadwayAt((a.center[1]+b.center[1])/2);
      const core=route.market?passage:road?roadway:approach;
      const inner=route.market?.72:road?.80:.66;
      append([atMarketStation(a,-aLeft*inner),atMarketStation(b,-bLeft*inner),
        atMarketStation(b,bRight*inner),atMarketStation(a,aRight*inner)],height,core);
      append([atMarketStation(a,-aLeft),atMarketStation(b,-bLeft),
        atMarketStation(b,-bLeft*inner),atMarketStation(a,-aLeft*inner)],height,edging);
      append([atMarketStation(a,aRight*inner),atMarketStation(b,bRight*inner),
        atMarketStation(b,bRight),atMarketStation(a,aRight)],height,edging);
    }
  }

  const availability={value:0};
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide});
  applyIllustratedMaterial(material);
  // The detailed market writes the complementary pixels of the same mask.
  applySiteCoverage(material,detail,false,availability);
  const mesh=new T.Mesh(buffer(positions,colors),material);
  mesh.name='Charminar market overview';
  mesh.visible=false;

  return {
    mesh,
    update(span:number) {
      availability.value=1-T.MathUtils.smoothstep(span,280,420);
      mesh.visible=availability.value>detail.value;
    },
  };
}
