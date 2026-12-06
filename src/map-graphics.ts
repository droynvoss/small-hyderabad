export class MapGraphicsError extends Error {
  constructor(readonly detail?: string) {
    super('Could not create a WebGL 2 context.');
  }
}

export function createMapContext() {
  const presets: WebGLContextAttributes[] = [
    { antialias: true, powerPreference: 'high-performance' },
    { antialias: false, powerPreference: 'default' },
  ];
  let detail: string | undefined;

  for (const options of presets) {
    const canvas = document.createElement('canvas');
    function captureFailure(event: Event) {
      const message = (event as WebGLContextEvent).statusMessage?.trim();
      if (message) detail = message;
    }
    canvas.addEventListener('webglcontextcreationerror', captureFailure);
    try {
      const context = canvas.getContext('webgl2', options);
      if (context) return { canvas, context };
    } finally {
      canvas.removeEventListener('webglcontextcreationerror', captureFailure);
    }
  }
  throw new MapGraphicsError(detail);
}
