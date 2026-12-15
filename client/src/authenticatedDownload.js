import { apiUrl } from './api.js';

export async function downloadProjectZip(sessionId, filename) {
  const getIdToken = window.siteVaultAuth?.getIdToken;
  if (!getIdToken) throw new Error('Please sign in with a verified email before downloading.');

  const idToken = await getIdToken();
  const response = await fetch(apiUrl(`/api/sessions/${encodeURIComponent(sessionId)}/download`), {
    headers: { Authorization: `Bearer ${idToken}` },
  });

  if (!response.ok) {
    let message = 'Download failed.';
    try {
      const data = await response.json();
      message = data.error || message;
    } catch {
      // Keep the generic message for non-JSON responses.
    }
    throw new Error(message);
  }

  const blobUrl = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = blobUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(blobUrl), 0);
}
