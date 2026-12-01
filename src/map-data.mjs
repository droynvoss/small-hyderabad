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
