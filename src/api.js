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

export function setupMfa(token) {
  return apiRequest('/api/auth/mfa/setup', {
    method: 'POST',
    token,
  })
}

export function verifyMfa(code, token) {
  return apiRequest('/api/auth/mfa/verify', {
    method: 'POST',
    body: { code },
    token,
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

export function resetUserPassword(username, newPassword, token) {
  return apiRequest(`/api/users/${encodeURIComponent(username)}/reset-password`, {
    method: 'PATCH',
    body: { newPassword },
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

// ── Appointments ──────────────────────────────────────────────────────────────
export function fetchAppointments(token) {
  return apiRequest('/api/appointments', { token })
}

export function createAppointment(payload, token) {
  return apiRequest('/api/appointments', { method: 'POST', body: payload, token })
}

export function updateAppointmentStatus(id, status, token) {
  return apiRequest(`/api/appointments/${id}/status?status=${status}`, { method: 'PATCH', token })
}

// ── Referrals ─────────────────────────────────────────────────────────────────
export function fetchReferrals(token) {
  return apiRequest('/api/referrals', { token })
}

export function createReferral(payload, token) {
  return apiRequest('/api/referrals', { method: 'POST', body: payload, token })
}

export function updateReferralStatus(id, status, feedback, token) {
  const params = new URLSearchParams({ status })
  if (feedback) params.append('feedback', feedback)
  return apiRequest(`/api/referrals/${id}/status?${params}`, { method: 'PATCH', token })
}

// ── Clinical Safety ───────────────────────────────────────────────────────────
export function checkAllergy(patientIdNumber, prescription, token) {
  return apiRequest('/api/patients/allergy-check', {
    method: 'POST',
    body: { patientIdNumber, prescription },
    token,
  })
}

export function exportFhir(idNumber, token) {
  return apiRequest(`/api/patients/${encodeURIComponent(idNumber)}/fhir`, { token })
}

// ── Audit Logs ────────────────────────────────────────────────────────────────
export function fetchAuditLogs(token, limit = 100) {
  return apiRequest(`/api/audit-logs?limit=${limit}`, { token })
}

// ── System Health ─────────────────────────────────────────────────────────────
export function fetchHealth() {
  return apiRequest('/api/health')
}

// ── Clinical Data ─────────────────────────────────────────────────────────────
export function addVitals(payload, token) {
  return apiRequest('/api/clinical/vitals', {
    method: 'POST',
    body: payload,
    token,
  })
}

export function fetchVitals(patientIdNumber, token) {
  return apiRequest(`/api/clinical/vitals/${encodeURIComponent(patientIdNumber)}`, { token })
}

export function addLabResult(payload, token) {
  return apiRequest('/api/clinical/lab-results', {
    method: 'POST',
    body: payload,
    token,
  })
}

export function fetchLabResults(patientIdNumber, token) {
  return apiRequest(`/api/clinical/lab-results/${encodeURIComponent(patientIdNumber)}`, { token })
}

export function addMedication(payload, token) {
  return apiRequest('/api/clinical/medications', {
    method: 'POST',
    body: payload,
    token,
  })
}

export function fetchMedications(patientIdNumber, token) {
  return apiRequest(`/api/clinical/medications/${encodeURIComponent(patientIdNumber)}`, { token })
}

export function updateMedicationStatus(id, status, token) {
  return apiRequest(`/api/clinical/medications/${id}/status?status=${encodeURIComponent(status)}`, {
    method: 'PATCH',
    token,
  })
}

export function recordConsent(payload, token) {
  return apiRequest('/api/clinical/consents', {
    method: 'POST',
    body: payload,
    token,
  })
}

export function fetchConsents(patientIdNumber, token) {
  return apiRequest(`/api/clinical/consents/${encodeURIComponent(patientIdNumber)}`, { token })
}

export function checkDrugInteractions(drugNames, token) {
  return apiRequest('/api/clinical/drug-interactions', {
    method: 'POST',
    body: { drugNames },
    token,
  })
}

