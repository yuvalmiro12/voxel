/**
 * Capture the WebGL canvas as a PNG and trigger download.
 * Requires the canvas to have been initialized with `preserveDrawingBuffer: true`.
 */
export function captureSnapshot(canvasSelector = 'canvas', filename = 'pixel2plastic-snapshot.png'): boolean {
  const canvas = document.querySelector<HTMLCanvasElement>(canvasSelector);
  if (!canvas) return false;

  try {
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch (err) {
    console.error('Snapshot failed:', err);
    return false;
  }
}
