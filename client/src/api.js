const API_BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function apiUrl(path) {
  if (typeof path !== 'string') {
    throw new TypeError('API path must be a string.');
  }
  if (path === '/api' || path.startsWith('/api/') || path.startsWith('/uploads/')) {
    return `${API_BASE_URL}${path}`;
  }
  return path;
}

export async function apiRequest(path, options = {}) {
  const response = await fetch(apiUrl(path), options);
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();
  if (!response.ok) {
    const message = typeof data === 'object' && data?.error
      ? data.error
      : typeof data === 'string' && data.trim()
        ? 'The API returned an unexpected response.'
        : 'The request could not be completed.';
    throw new Error(message);
  }
  return data;
}
