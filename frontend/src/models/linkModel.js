import { apiRequest } from './apiClient';

export const ENCODING_OPTIONS = [
  { value: 'Base62', label: 'Base62 (Default)' },
  { value: 'Base64', label: 'Base64 (URL-safe)' },
  { value: 'Base58', label: 'Base58' },
  { value: 'Base85', label: 'Base85' },
];

export async function sendHeartbeat() {
  return apiRequest('/api/heartbeat', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function createShortLink({ url, encodingTech }) {
  return apiRequest('/api/links', {
    method: 'POST',
    body: JSON.stringify({
      url: url.trim(),
      encoding_tech: encodingTech || 'Base62',
    }),
  });
}

export async function fetchTopLinks() {
  return apiRequest('/api/links/top', { method: 'GET' });
}

export async function fetchAllLinks({ q = '', tech = 'ALL' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (tech && tech !== 'ALL') params.set('tech', tech);
  const queryString = params.toString();
  return apiRequest(`/api/links${queryString ? `?${queryString}` : ''}`, {
    method: 'GET',
  });
}

export async function updateLink(linkId, { url, encodingTech }) {
  return apiRequest(`/api/links/${linkId}`, {
    method: 'PUT',
    body: JSON.stringify({
      url: url.trim(),
      encoding_tech: encodingTech,
    }),
  });
}

export async function deleteLink(linkId) {
  return apiRequest(`/api/links/${linkId}`, {
    method: 'DELETE',
  });
}

export async function resolveEncodedLink(encodedCode) {
  return apiRequest(`/api/redirect/${encodeURIComponent(encodedCode)}`, {
    method: 'GET',
  });
}
