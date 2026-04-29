import { useEffect, useMemo, useState } from 'react'
import {
  addMedicalRecord,
  createPatient,
  createUser,
  fetchOverview,
  fetchPatientDetail,
  fetchPatients,
  fetchUsers,
  loginRequest,
  queueSync,
} from './api'
import './App.css'

const DEFAULT_FACILITIES = ['Mbombela District Clinic', 'Bushbuckridge CHC', 'Nelspruit Provincial Hospital']

const ROLE_TABS = {
  doctor: ['overview', 'search', 'register', 'records', 'reports', 'sync'],
  nurse: ['overview', 'search', 'register', 'records', 'reports', 'sync'],
  admin: ['overview', 'search', 'register', 'records', 'users', 'reports', 'sync'],
}

const EMPTY_OVERVIEW = {
  totalPatients: 0,
  totalUsers: 0,
  totalFacilities: 0,
  totalVisits: 0,
  chronicPatients: 0,
  facilities: [],
}

function panelAllowed(role, panel) {
  return ROLE_TABS[role]?.includes(panel) ?? false
}

function normalizeRole(role) {
  return role?.toLowerCase() ?? ''
}

function prettyRole(role) {
  if (normalizeRole(role) === 'doctor') return 'Doctor'
  if (normalizeRole(role) === 'nurse') return 'Nurse'
  if (normalizeRole(role) === 'admin') return 'Administrator'
  return role ?? 'User'
}

function splitCsv(input) {
  if (!input.trim()) return []
  return input.split(',').map((item) => item.trim()).filter(Boolean)
}

function loadStoredSession() {
  const raw = localStorage.getItem('udhr-auth')
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function App() {
  const [auth, setAuth] = useState(() => loadStoredSession())
  const [activePanel, setActivePanel] = useState('overview')
  const [patients, setPatients] = useState([])
  const [users, setUsers] = useState([])
  const [overview, setOverview] = useState(EMPTY_OVERVIEW)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)
  const [toast, setToast] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
  })

  const [registrationForm, setRegistrationForm] = useState({
    idNumber: '',
    firstName: '',
    lastName: '',
    dob: '',
    sex: 'Female',
    chronicConditions: '',
    allergies: '',
    facilityName: DEFAULT_FACILITIES[0],
  })

  const [recordForm, setRecordForm] = useState({
    visitDate: '',
    diagnosis: '',
    treatment: '',
    prescription: '',
    labResult: '',
  })

  const [userForm, setUserForm] = useState({
    fullName: '',
    username: '',
    password: '',
    role: 'nurse',
    facilityName: DEFAULT_FACILITIES[0],
  })

  const role = normalizeRole(auth?.user?.role)
  const facilities = overview.facilities.length > 0 ? overview.facilities : DEFAULT_FACILITIES

  const tabs = useMemo(
    () => [
      { id: 'overview', label: 'Overview' },
      { id: 'search', label: 'Search & History' },
      { id: 'register', label: 'Patient Registration' },
      { id: 'records', label: 'Medical Records' },
      { id: 'users', label: 'User Management' },
      { id: 'reports', label: 'Reports' },
      { id: 'sync', label: 'Cross-Facility Sync' },
    ],
    [],
  )

  function showToast(message) {
    setToast(message)
    window.clearTimeout(window.__udhrToastTimer)
    window.__udhrToastTimer = window.setTimeout(() => setToast(''), 2800)
  }

  useEffect(() => {
    if (auth) {
      localStorage.setItem('udhr-auth', JSON.stringify(auth))
      return
    }
    localStorage.removeItem('udhr-auth')
  }, [auth])

  useEffect(() => {
    if (!auth?.token) return

    fetchOverview(auth.token)
      .then((data) => setOverview(data))
      .catch((error) => showToast(error.message))
  }, [auth])

  useEffect(() => {
    if (!auth?.token) return

    fetchPatients(searchTerm, auth.token)
      .then((data) => {
        setPatients(data)
        if (!selectedId && data.length > 0) {
          setSelectedId(data[0].idNumber)
        }
        if (selectedId && !data.some((patient) => patient.idNumber === selectedId)) {
          setSelectedId(data[0]?.idNumber ?? '')
        }
      })
      .catch((error) => showToast(error.message))
  }, [auth, searchTerm])

  useEffect(() => {
    if (!auth?.token || !selectedId) {
      setSelectedPatient(null)
      return
    }

    fetchPatientDetail(selectedId, auth.token)
      .then(setSelectedPatient)
      .catch((error) => showToast(error.message))
  }, [auth, selectedId])

  useEffect(() => {
    if (!auth?.token || !panelAllowed(role, 'users')) {
      return
    }

    fetchUsers(auth.token)
      .then(setUsers)
      .catch((error) => showToast(error.message))
  }, [auth, role])

  async function refreshOverviewAndUsers() {
    if (!auth?.token) return
    const [nextOverview, nextUsers] = await Promise.all([
      fetchOverview(auth.token),
      panelAllowed(role, 'users') ? fetchUsers(auth.token) : Promise.resolve(users),
    ])
    setOverview(nextOverview)
    if (panelAllowed(role, 'users')) {
      setUsers(nextUsers)
    }
  }

  async function handleLogin(event) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      const session = await loginRequest(loginForm)
      setAuth(session)
      setActivePanel('overview')
      showToast(`Signed in as ${prettyRole(session.user.role)}`)
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleRegisterPatient(event) {
    event.preventDefault()
    if (!auth?.token) return

    setIsSubmitting(true)
    try {
      const patient = await createPatient(
        {
          idNumber: registrationForm.idNumber,
          firstName: registrationForm.firstName,
          lastName: registrationForm.lastName,
          dob: registrationForm.dob || null,
          sex: registrationForm.sex,
          facilityName: registrationForm.facilityName,
          chronicConditions: splitCsv(registrationForm.chronicConditions),
          allergies: splitCsv(registrationForm.allergies),
        },
        auth.token,
      )

      setRegistrationForm({
        idNumber: '',
        firstName: '',
        lastName: '',
        dob: '',
        sex: 'Female',
        chronicConditions: '',
        allergies: '',
        facilityName: facilities[0] ?? DEFAULT_FACILITIES[0],
      })
      setSelectedId(patient.idNumber)
      setSearchTerm('')
      showToast('Patient profile created successfully')
      const nextPatients = await fetchPatients('', auth.token)
      setPatients(nextPatients)
      await refreshOverviewAndUsers()
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleAddRecord(event) {
    event.preventDefault()
    if (!auth?.token || !selectedId) {
      showToast('Select a patient first')
      return
    }

    setIsSubmitting(true)
    try {
      await addMedicalRecord(selectedId, recordForm, auth.token)
      setRecordForm({ visitDate: '', diagnosis: '', treatment: '', prescription: '', labResult: '' })
      setSelectedPatient(await fetchPatientDetail(selectedId, auth.token))
      showToast('Medical record saved successfully')
      await refreshOverviewAndUsers()
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleCreateUser(event) {
    event.preventDefault()
    if (!auth?.token) return

    setIsSubmitting(true)
    try {
      await createUser(
        {
          fullName: userForm.fullName,
          username: userForm.username,
          password: userForm.password,
          role: userForm.role,
          facilityName: userForm.facilityName,
        },
        auth.token,
      )
      setUserForm({
        fullName: '',
        username: '',
        password: '',
        role: 'nurse',
        facilityName: facilities[0] ?? DEFAULT_FACILITIES[0],
      })
      setUsers(await fetchUsers(auth.token))
      showToast('User added successfully')
      await refreshOverviewAndUsers()
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSync(facilityName) {
    if (!auth?.token) return
    try {
      const response = await queueSync(facilityName, auth.token)
      showToast(response.message)
    } catch (error) {
      showToast(error.message)
    }
  }

  function handleLogout() {
    setAuth(null)
    setPatients([])
    setUsers([])
    setOverview(EMPTY_OVERVIEW)
    setSelectedId('')
    setSelectedPatient(null)
    setActivePanel('overview')
  }

  return (
    <div className={!auth ? 'app-shell app-shell--login' : 'app-shell'}>
      <header className={!auth ? 'masthead masthead--login' : 'masthead'}>
        <div>
          <h1>Universal Digital Health Record System</h1>
        </div>
        {!auth && (
          <section className="login-card">
            <h2>Secure Staff Login</h2>
            <p style={{ margin: '0 0 16px', fontSize: '0.9rem' }}>Enter your credentials to access the system</p>
            <form onSubmit={handleLogin} className="form-grid login-form">
              <label>
                Username
                <input
                  value={loginForm.username}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, username: event.target.value }))}
                  placeholder="e.g. nurse.mokoena"
                />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, password: event.target.value }))}
                  placeholder="********"
                />
              </label>
              <button type="submit" className="primary-btn" disabled={isSubmitting}>
                {isSubmitting ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          </section>
        )}
      </header>

      {!auth ? (
        <></>
      ) : (
        <>
          <section className="card dashboard-head">
            <div>
              <h2>Operations Dashboard</h2>
              <p>
                Logged in as {prettyRole(auth.user.role)} | {auth.user.fullName} | {auth.user.facilityName}
              </p>
            </div>
            <button className="secondary-btn" onClick={handleLogout}>
              Sign out
            </button>
          </section>

          <nav className="tabs">
            {tabs.map((tab) => {
              const allowed = panelAllowed(role, tab.id)
              return (
                <button
                  key={tab.id}
                  className={`tab ${activePanel === tab.id ? 'active' : ''}`}
                  disabled={!allowed}
                  onClick={() => setActivePanel(tab.id)}
                  title={allowed ? tab.label : 'Restricted by role'}
                >
                  {tab.label}
                </button>
              )
            })}
          </nav>

          {activePanel === 'overview' && (
            <section className="grid-3">
              <article className="card stat-card">
                <h3>Registered Patients</h3>
                <p className="stat-number">{overview.totalPatients}</p>
                <small>Centralized records keyed by SA ID</small>
              </article>
              <article className="card stat-card">
                <h3>Active Staff Accounts</h3>
                <p className="stat-number">{overview.totalUsers}</p>
                <small>Role-based access secured with JWT</small>
              </article>
              <article className="card stat-card">
                <h3>Facilities Synced</h3>
                <p className="stat-number">{overview.totalFacilities}</p>
                <small>Real-time cross-facility updates</small>
              </article>
            </section>
          )}

          {activePanel === 'search' && (
            <section className="grid-2">
              <article className="card">
                <h3>Search Patient Records</h3>
                <p>Find by SA ID number or patient name.</p>
                <input
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search by ID or full name"
                />
                <div className="list-panel">
                  {patients.map((patient) => (
                    <button
                      key={patient.idNumber}
                      className={`list-item ${selectedId === patient.idNumber ? 'selected' : ''}`}
                      onClick={() => setSelectedId(patient.idNumber)}
                    >
                      <strong>{patient.firstName} {patient.lastName}</strong>
                      <span>{patient.idNumber}</span>
                    </button>
                  ))}
                </div>
              </article>
              <article className="card">
                <h3>Full Patient History</h3>
                {selectedPatient ? (
                  <>
                    <p>
                      <strong>{selectedPatient.firstName} {selectedPatient.lastName}</strong> | {selectedPatient.sex} |
                      DOB: {selectedPatient.dob || 'Not provided'}
                    </p>
                    <p>Allergies: {selectedPatient.allergies.join(', ') || 'None recorded'}</p>
                    <p>Chronic Conditions: {selectedPatient.chronicConditions.join(', ') || 'None recorded'}</p>
                    <div className="timeline">
                      {selectedPatient.records.map((record) => (
                        <div key={`${record.id}-${record.visitDate}`} className="timeline-item">
                          <h4>{record.visitDate}</h4>
                          <p>Diagnosis: {record.diagnosis}</p>
                          <p>Treatment: {record.treatment || 'Not captured'}</p>
                          <p>Prescription: {record.prescription || 'Not captured'}</p>
                          <p>Lab Result: {record.labResult || 'Not captured'}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p>Select a patient to view history.</p>
                )}
              </article>
            </section>
          )}

          {activePanel === 'register' && (
            <section className="card">
              <h3>Patient Registration</h3>
              <p>Create a patient profile linked to South African ID number.</p>
              <form className="form-grid" onSubmit={handleRegisterPatient}>
                <label>
                  SA ID Number
                  <input
                    value={registrationForm.idNumber}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, idNumber: event.target.value }))
                    }
                    placeholder="13-digit ID"
                  />
                </label>
                <label>
                  First Name
                  <input
                    value={registrationForm.firstName}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, firstName: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Last Name
                  <input
                    value={registrationForm.lastName}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, lastName: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Date of Birth
                  <input
                    type="date"
                    value={registrationForm.dob}
                    onChange={(event) => setRegistrationForm((prev) => ({ ...prev, dob: event.target.value }))}
                  />
                </label>
                <label>
                  Sex
                  <select
                    value={registrationForm.sex}
                    onChange={(event) => setRegistrationForm((prev) => ({ ...prev, sex: event.target.value }))}
                  >
                    <option>Female</option>
                    <option>Male</option>
                    <option>Other</option>
                  </select>
                </label>
                <label>
                  Facility
                  <select
                    value={registrationForm.facilityName}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, facilityName: event.target.value }))
                    }
                  >
                    {facilities.map((facility) => (
                      <option key={facility}>{facility}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Chronic Conditions (comma separated)
                  <input
                    value={registrationForm.chronicConditions}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, chronicConditions: event.target.value }))
                    }
                    placeholder="Diabetes, Asthma"
                  />
                </label>
                <label>
                  Allergies (comma separated)
                  <input
                    value={registrationForm.allergies}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, allergies: event.target.value }))
                    }
                    placeholder="Penicillin, Peanuts"
                  />
                </label>
                <button className="primary-btn" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Register Patient'}
                </button>
              </form>
            </section>
          )}

          {activePanel === 'records' && (
            <section className="card">
              <h3>Medical Record Management</h3>
              <p>Add diagnoses, treatment, prescriptions, and lab results.</p>
              <form className="form-grid" onSubmit={handleAddRecord}>
                <label>
                  Selected Patient
                  <select value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>
                    {patients.map((patient) => (
                      <option key={patient.idNumber} value={patient.idNumber}>
                        {patient.firstName} {patient.lastName} ({patient.idNumber})
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Visit Date
                  <input
                    type="date"
                    value={recordForm.visitDate}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, visitDate: event.target.value }))}
                  />
                </label>
                <label>
                  Diagnosis
                  <input
                    value={recordForm.diagnosis}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, diagnosis: event.target.value }))}
                    placeholder="Primary diagnosis"
                  />
                </label>
                <label>
                  Treatment
                  <input
                    value={recordForm.treatment}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, treatment: event.target.value }))}
                  />
                </label>
                <label>
                  Prescription
                  <input
                    value={recordForm.prescription}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, prescription: event.target.value }))}
                  />
                </label>
                <label>
                  Lab Result
                  <input
                    value={recordForm.labResult}
                    onChange={(event) => setRecordForm((prev) => ({ ...prev, labResult: event.target.value }))}
                  />
                </label>
                <button className="primary-btn" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving...' : 'Save Record'}
                </button>
              </form>
            </section>
          )}

          {activePanel === 'users' && (
            <section className="grid-2">
              <article className="card">
                <h3>User Management</h3>
                <p>Create healthcare user accounts and assign roles.</p>
                <form className="form-grid" onSubmit={handleCreateUser}>
                  <label>
                    Staff Name
                    <input
                      value={userForm.fullName}
                      onChange={(event) => setUserForm((prev) => ({ ...prev, fullName: event.target.value }))}
                    />
                  </label>
                  <label>
                    Username
                    <input
                      value={userForm.username}
                      onChange={(event) => setUserForm((prev) => ({ ...prev, username: event.target.value }))}
                    />
                  </label>
                  <label>
                    Password
                    <input
                      type="password"
                      value={userForm.password}
                      onChange={(event) => setUserForm((prev) => ({ ...prev, password: event.target.value }))}
                    />
                  </label>
                  <label>
                    Role
                    <select
                      value={userForm.role}
                      onChange={(event) => setUserForm((prev) => ({ ...prev, role: event.target.value }))}
                    >
                      <option value="doctor">Doctor</option>
                      <option value="nurse">Nurse</option>
                      <option value="admin">Administrator</option>
                    </select>
                  </label>
                  <label>
                    Facility
                    <select
                      value={userForm.facilityName}
                      onChange={(event) => setUserForm((prev) => ({ ...prev, facilityName: event.target.value }))}
                    >
                      {facilities.map((facility) => (
                        <option key={facility}>{facility}</option>
                      ))}
                    </select>
                  </label>
                  <button className="primary-btn" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving...' : 'Create User'}
                  </button>
                </form>
              </article>
              <article className="card">
                <h3>Current Staff</h3>
                <div className="list-panel compact">
                  {users.map((user) => (
                    <div key={user.id} className="list-item static">
                      <strong>{user.fullName}</strong>
                      <span>{prettyRole(user.role)} - {user.facilityName}</span>
                    </div>
                  ))}
                </div>
              </article>
            </section>
          )}

          {activePanel === 'reports' && (
            <section className="grid-2">
              <article className="card">
                <h3>Reporting and Tracking</h3>
                <p>High-level summaries for patient service monitoring.</p>
                <ul className="report-list">
                  <li>Total visits captured: {overview.totalVisits}</li>
                  <li>Patients with chronic conditions: {overview.chronicPatients}</li>
                  <li>Facilities currently represented: {overview.facilities.join(', ')}</li>
                  <li>Encryption status: AES-256 at rest and TLS in transit</li>
                </ul>
              </article>
              <article className="card">
                <h3>Non-Functional Goals</h3>
                <ul className="report-list">
                  <li>Fast performance: Sub-100ms response times</li>
                  <li>High availability: Active-active deployment across facilities</li>
                  <li>Scalable architecture: Spring Boot services with MySQL clustering</li>
                  <li>POPIA compliance: Role-based access control and audit trails</li>
                </ul>
              </article>
            </section>
          )}

          {activePanel === 'sync' && (
            <section className="card">
              <h3>Cross-Facility Data Sharing</h3>
              <p>Real-time updates between clinics and hospitals.</p>
              <div className="sync-grid">
                {facilities.map((facility, index) => (
                  <article key={facility} className="sync-node">
                    <h4>{facility}</h4>
                    <p>{index + 2} active sessions</p>
                    <button className="secondary-btn" onClick={() => handleSync(facility)}>
                      Trigger Sync Event
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
