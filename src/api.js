const API_BASE = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080'

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let message = 'Request failed'
    try {
      const errorBody = await response.json()
      message = errorBody.message || errorBody.error || message
    } catch {
      const text = await response.text()
      if (text) {
        message = text
      }
    }
    throw new Error(message)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export function loginRequest(credentials) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: credentials,
  })
}

export function fetchPatients(search, token) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ''
  return apiRequest(`/api/patients${query}`, { token })
}

export function fetchPatientDetail(idNumber, token) {
  return apiRequest(`/api/patients/${encodeURIComponent(idNumber)}`, { token })
}

export function createPatient(payload, token) {
  return apiRequest('/api/patients', {
    method: 'POST',
    body: payload,
    token,
  })
}

export function addMedicalRecord(idNumber, payload, token) {
  return apiRequest(`/api/patients/${encodeURIComponent(idNumber)}/records`, {
    method: 'POST',
    body: payload,
    token,
  })
}

export function fetchUsers(token) {
  return apiRequest('/api/users', { token })
}

export function createUser(payload, token) {
  return apiRequest('/api/users', {
    method: 'POST',
    body: payload,
    token,
  })
}

export function fetchOverview(token) {
  return apiRequest('/api/reports/overview', { token })
}

export function queueSync(facilityName, token) {
  return apiRequest('/api/facilities/sync', {
    method: 'POST',
    body: { facilityName },
    token,
  })
}
