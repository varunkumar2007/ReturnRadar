const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

/**
 * Fetches backend health status from /api/health.
 */
export async function fetchApiHealth() {
  const response = await fetch(`${API_BASE}/api/health`);
  if (!response.ok) {
    throw new Error(`Health check failed with status ${response.status}`);
  }
  return response.json();
}

/**
 * Fetches public lost/found reports from the backend.
 */
export async function fetchReports(type) {
  const query = type && type !== 'all' ? `?type=${encodeURIComponent(type)}` : '';
  const response = await fetch(`${API_BASE}/api/reports${query}`);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Failed to load submitted reports.');
  }
  return payload.reports || [];
}

/**
 * Submits a Lost or Found report (multipart/form-data) to /api/reports/lost or /api/reports/found.
 */
export async function submitReport(type, formData) {
  const endpoint = type === 'found' ? '/api/reports/found' : '/api/reports/lost';
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.error || 'Failed to submit report.');
    error.fields = payload.fields || {};
    throw error;
  }

  return payload;
}

/**
 * Fetches rule-based potential matches from /api/matches.
 */
export async function fetchMatches() {
  const response = await fetch(`${API_BASE}/api/matches`);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Failed to load potential matches.');
  }
  return payload;
}

/**
 * Triggers fresh rule-based matching calculation via POST /api/matches/calculate.
 */
export async function calculateMatches() {
  const response = await fetch(`${API_BASE}/api/matches/calculate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || 'Failed to calculate potential matches.');
  }
  return payload;
}
