const API_BASE = '/api';

/**
 * Custom API client wrapping fetch to automatically include the JWT Token
 * and handle 401 Token Expirations.
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('pms_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = {
    ...options,
    headers,
  };

  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  if (response.status === 401) {
    // Token has expired or is invalid - clear storage and trigger reload to force login
    localStorage.removeItem('pms_token');
    localStorage.removeItem('pms_user');
    window.location.reload();
    throw new Error('Session expired. Please log in again.');
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch (e) {
    data = text;
  }

  if (!response.ok) {
    const errorMessage = (data && data.message) || data || response.statusText;
    throw new Error(typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage));
  }

  return data;
}

export const api = {
  get: (endpoint, options) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options) => request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options) => request(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options) => request(endpoint, { ...options, method: 'DELETE' }),
};
