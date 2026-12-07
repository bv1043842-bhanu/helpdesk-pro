const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

async function call(path, options = {}) {
  const token = sessionStorage.getItem('helpdesk_token');
  const response = await fetch(base + path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });
  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try { const body = await response.json(); message = body.error || Object.values(body).join(', ') || message; } catch {}
    if (response.status === 401 && !path.startsWith('/auth/')) {
      sessionStorage.removeItem('helpdesk_token');
      sessionStorage.removeItem('helpdesk_user');
      window.dispatchEvent(new Event('helpdesk:unauthorized'));
    }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

export const api = {
  register: data => call('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  login: data => call('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  list: () => call('/tickets'),
  stats: () => call('/tickets/stats'),
  create: data => call('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => call(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  status: (id, status) => call(`/tickets/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  remove: id => call(`/tickets/${id}`, { method: 'DELETE' })
};
