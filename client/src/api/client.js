const API_BASE = import.meta.env.VITE_API_URL || '';

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('stockpulse_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detailText = Array.isArray(data.details)
      ? data.details.map((d) => d.message).join(', ')
      : '';
    const message = detailText
      ? `${data.error}: ${detailText}`
      : data.error || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.details = data.details;
    throw err;
  }

  return data;
}
