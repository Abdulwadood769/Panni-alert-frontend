const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1').replace(/\/$/, '')
export function setTokens(accessToken, refreshToken) {
  if (accessToken) localStorage.setItem('pa-access-token', accessToken)
  if (refreshToken) localStorage.setItem('pa-refresh-token', refreshToken)
}
export function clearTokens() { localStorage.removeItem('pa-access-token'); localStorage.removeItem('pa-refresh-token') }
export async function apiRequest(path, options = {}, retried = false) {
  const token = localStorage.getItem('pa-access-token')
  const headers = { ...(options.body instanceof FormData ? {} : {'Content-Type':'application/json'}), ...(token ? {Authorization:`Bearer ${token}`} : {}), ...(options.headers || {}) }
  let response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (response.status === 401 && !retried && !['/auth/login','/auth/register','/auth/refresh'].includes(path)) {
    const refreshToken = localStorage.getItem('pa-refresh-token')
    if (refreshToken) {
      try {
        const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refreshToken})})
        const refreshPayload = await refreshResponse.json()
        if (!refreshResponse.ok || !refreshPayload.success) throw new Error('Session expired')
        setTokens(refreshPayload.data.accessToken, refreshPayload.data.refreshToken)
        return apiRequest(path, options, true)
      } catch { clearTokens() }
    }
  }
  const payload = await response.json().catch(() => ({}))
  if (!response.ok || payload.success === false) throw new Error(payload.message || `Request failed (${response.status})`)
  return payload.data ?? payload
}
export const api = {
  login: body => apiRequest('/auth/login',{method:'POST',body:JSON.stringify(body)}),
  register: body => apiRequest('/auth/register',{method:'POST',body:JSON.stringify(body)}),
  me: () => apiRequest('/auth/me'),
  logout: () => apiRequest('/auth/logout',{method:'POST'}),
  reports: (admin=false) => apiRequest(`${admin?'/admin/reports':'/reports/my'}?limit=100`),
  createReport: body => apiRequest('/reports',{method:'POST',body}),
  updateReportStatus: (id,status) => apiRequest(`/reports/${encodeURIComponent(id)}/status`,{method:'PATCH',body:JSON.stringify({status})}),
  mapReports: () => apiRequest('/reports/map'),
  tankers: () => apiRequest('/tankers/requests/my'),
  createTanker: body => apiRequest('/tankers/requests',{method:'POST',body:JSON.stringify(body)}),
  adminTankers: () => apiRequest('/admin/tankers'),
  updateTanker: (id,status) => apiRequest(`/admin/tankers/${encodeURIComponent(id)}/status`,{method:'PATCH',body:JSON.stringify({status})}),
  notifications: () => apiRequest('/notifications'),
  markRead: id => apiRequest(`/notifications/${id}/read`,{method:'PATCH'}),
  markAllRead: () => apiRequest('/notifications/read-all',{method:'PATCH'}),
  profile: () => apiRequest('/users/me'),
  updateProfile: body => apiRequest('/users/me',{method:'PATCH',body:JSON.stringify(body)}),
  users: () => apiRequest('/admin/users'),
  updateUserStatus: (id,accountStatus) => apiRequest(`/admin/users/${id}/status`,{method:'PATCH',body:JSON.stringify({accountStatus})}),
  dashboard: () => apiRequest('/admin/dashboard'),
  searchLocations: async q => { const value=await apiRequest(`/locations/search?q=${encodeURIComponent(q)}`); return (value.results||value).map(p=>({...p,name:p.placeName||p.name,formatted:p.formattedAddress||p.formatted,address:p.formattedAddress||p.address,lat:p.latitude??p.lat,lng:p.longitude??p.lng})) },
  reverseLocation: (lat,lng) => apiRequest(`/locations/reverse?lat=${lat}&lng=${lng}`),
  analyze: file => { const body=new FormData(); body.append('image',file); return apiRequest('/ai/analyze',{method:'POST',body}) }
}
