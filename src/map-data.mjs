export async function unpackGzip(response) {
  const data = await response.arrayBuffer();
  const header = new Uint8Array(data, 0, Math.min(2, data.byteLength));
  if (header[0] !== 0x1f || header[1] !== 0x8b) return new Response(data);
  return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip')));
}

export function elevationSamples(raw, width, height, encoding) {
  const size = width * height;
  if (raw.byteLength !== size * 2) throw new Error('Terrain grid size does not match metadata.');
  const samples = new Uint16Array(size);
  if (!encoding) {
    const view = new DataView(raw);
    for (let i = 0; i < size; i++) samples[i] = view.getUint16(i * 2, true);
    return samples;
  }
  if (encoding !== 'delta-gzip') throw new Error('Unsupported terrain grid encoding.');
  const bytes = new Uint8Array(raw);
  for (let row = 0; row < height; row++) {
    let left = 0, upperLeft = 0;
    for (let col = 0; col < width; col++) {
      const i = row * width + col;
      const up = row ? samples[i - width] : 0;
      const zigzag = bytes[i] | bytes[i + size] << 8;
      const delta = (zigzag >>> 1) ^ -(zigzag & 1);
      samples[i] = left + up - upperLeft + delta;
      left = samples[i];
      upperLeft = up;
    }
  }
  return samples;
}

// Production maps encode hundredth-unit paths as flat deltas.
// Source rings, holes and higher precision survey points are already usable.
function unpackPath(feature){
  const values=feature.p;
  if(typeof values[0]!=='number')return;
  const points=new Array(values.length/2);
  let x=0,z=0;
  for(let j=0;j<values.length;j+=2){
    x+=values[j];z+=values[j+1];
    points[j/2]=[x/100,z/100];
  }
  feature.p=points;
}

export function unpackPaths(features){
  for(const feature of features)unpackPath(feature);
  return features;
}

export function unpackDistrict(tile){
  // Decode directly into the renderer's rings. Full records, including old
  // tiles, do not change the previous compact ring's reference point.
  let firstX=0,firstZ=0;
  for(let i=0;i<tile.buildings.length;i++){
    const b=tile.buildings[i];
    if(!Array.isArray(b)){unpackPath(b);continue;}
    firstX+=b[2];firstZ+=b[3];
    let x=firstX,z=firstZ;
    const p=new Array(b.length/2);
    p[0]=[x/100,z/100];
    for(let j=4;j<b.length;j+=2){
      x+=b[j];z+=b[j+1];
      p[j/2-1]=[x/100,z/100];
    }
    p[p.length-1]=[firstX/100,firstZ/100];
    const building={s:b[0],p,h:0,k:'yes'};
    if(b[1])building.estimatedHeight=b[1];
    tile.buildings[i]=building;
  }
  unpackPaths(tile.roads);
  unpackPaths(tile.parks);
  return tile;
}

export function unpackRegion(region){
  for(const layer of [region.roads,region.water,region.rail,region.parks])unpackPaths(layer);
  return region;
}
