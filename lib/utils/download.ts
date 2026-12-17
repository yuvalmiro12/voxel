/**
 * Trigger a browser download for a remote URL.
 * Fetches the file (handling CORS-safe URLs) and triggers a download anchor click.
 */
export async function downloadFile(url: string, filename: string): Promise<void> {
  try {
    // Fetch as blob
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();

    // Create download
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Cleanup
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (err) {
    // Fallback: just open the URL in a new tab
    window.open(url, '_blank');
    throw err;
  }
}

export function getDownloadFilename(
  modelName: string,
  format: string,
  opts?: {
    style?: string;
    customText?: string;
  }
): string {
  const safeName = modelName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 30);
  const suffix = opts?.customText
    ? `-${opts.customText.replace(/[^a-zA-Z0-9]+/g, '-').slice(0, 10)}`
    : '';
  return `${safeName}${suffix}.${format.toLowerCase()}`;
}
