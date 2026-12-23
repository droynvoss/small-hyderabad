// An optional public mirror serves only immutable, content-addressed map data.
// Keep the manifest paths relative so changing hosts never invalidates the tiles.
export function mapOrigin(value) {
  const origin = value?.trim();
  if (!origin) return '';
  const url = new URL(origin);
  if (url.protocol !== 'https:' || url.origin + '/' !== url.href || url.username || url.password)
    throw new Error('MAP_ASSET_ORIGIN must be a bare public HTTPS origin');
  return url.origin;
}

export function createMapFetcher(origin, base) {
  const prefix = base + 'assets/map/';
  let unavailableUntil = 0;
  /** @param {string} url @param {RequestInit} options */
  return async function fetchMap(url, options) {
    if (origin && url.startsWith(prefix) && Date.now() >= unavailableUntil) {
      const signal = options.signal;
      try {
        const timeout = AbortSignal.timeout(5000);
        const response = await fetch(origin + '/' + url.slice(base.length), {
          ...options, credentials: 'same-origin', referrerPolicy: 'no-referrer',
          signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
        });
        if (response.status === 200 && !response.headers.get('content-type')?.includes('text/html')) {
          // Complete the transfer inside the timeout, including stalled bodies.
          const bytes = await response.arrayBuffer();
          if (bytes.byteLength) return new Response(bytes);
        } else {
          void response.body?.cancel().catch(() => {});
        }
      } catch (error) {
        // Panning away cancels work and must never start a fallback request.
        if (signal?.aborted) throw error;
      }
      signal?.throwIfAborted();
      // Avoid repeating a CORS error or timeout on every queued district.
      unavailableUntil = Date.now() + 60_000;
    }
    return fetch(url, options);
  };
}
