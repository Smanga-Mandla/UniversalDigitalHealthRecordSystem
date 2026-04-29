import { useEffect, useMemo, useState } from 'react'
import {
  addLabResult,
  addMedication,
  addMedicalRecord,
  addVitals,
  checkAllergy,
  checkDrugInteractions,
  createAppointment,
  createPatient,
  createReferral,
  createUser,
  exportFhir,
  fetchAppointments,
  fetchAuditLogs,
  fetchConsents,
  fetchHealth,
  fetchLabResults,
  fetchMedications,
  fetchOverview,
  fetchPatientDetail,
  fetchPatients,
  fetchReferrals,
  fetchVitals,
  fetchUsers,
  loginRequest,
  queueSync,
  recordConsent,
  resetUserPassword,
  setupMfa,
  updateAppointmentStatus,
  updateMedicationStatus,
  updateReferralStatus,
  verifyMfa,
} from './api'
import './App.css'

const DEFAULT_FACILITIES = ['Mbombela District Clinic', 'Bushbuckridge CHC', 'Nelspruit Provincial Hospital']

const ROLE_TABS = {
  doctor: ['overview', 'search', 'register', 'records', 'clinical', 'appointments', 'referrals', 'reports'],
  nurse: ['overview', 'search', 'register', 'records', 'clinical', 'appointments', 'referrals', 'reports'],
  admin: ['overview', 'search', 'register', 'records', 'clinical', 'appointments', 'referrals', 'users', 'reports', 'sync', 'audit', 'health', 'security'],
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
  const [isOnline, setIsOnline] = useState(navigator.onLine)

  // Appointments
  const [appointments, setAppointments] = useState([])
  const [appointmentForm, setAppointmentForm] = useState({
    patientIdNumber: '', patientName: '', appointmentDate: '',
    appointmentTime: '', facilityName: DEFAULT_FACILITIES[0],
    department: 'General', reason: '',
  })

  // Referrals
  const [referrals, setReferrals] = useState([])
  const [referralForm, setReferralForm] = useState({
    patientIdNumber: '', patientName: '', fromFacility: DEFAULT_FACILITIES[0],
    toFacility: DEFAULT_FACILITIES[1], department: '', clinicalReason: '',
    referredBy: '', referralDate: '',
  })

  // Audit logs & health
  const [auditLogs, setAuditLogs] = useState([])
  const [healthStatus, setHealthStatus] = useState(null)

  // Drug-allergy alert
  const [allergyAlert, setAllergyAlert] = useState(null)

  // Clinical module
  const [vitals, setVitals] = useState([])
  const [labResults, setLabResults] = useState([])
  const [medications, setMedications] = useState([])
  const [consents, setConsents] = useState([])
  const [interactionAlerts, setInteractionAlerts] = useState([])

  const [vitalsForm, setVitalsForm] = useState({
    systolicBp: '',
    diastolicBp: '',
    pulse: '',
    temperature: '',
    weight: '',
    height: '',
    spO2: '',
  })
  const [labForm, setLabForm] = useState({
    testName: '',
    numericValue: '',
    unit: '',
    refRangeLow: '',
    refRangeHigh: '',
    notes: '',
  })
  const [medicationForm, setMedicationForm] = useState({
    drugName: '',
    dosage: '',
    frequency: '',
    startDate: '',
    endDate: '',
    prescribedBy: '',
  })
  const [consentForm, setConsentForm] = useState({
    consentType: 'TREATMENT',
    granted: true,
    notes: '',
  })
  const [interactionInput, setInteractionInput] = useState('')

  // Security and admin
  const [mfaSetupResult, setMfaSetupResult] = useState(null)
  const [mfaCode, setMfaCode] = useState('')
  const [passwordResetForm, setPasswordResetForm] = useState({ username: '', newPassword: '' })

  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
    mfaCode: '',
  })

  const [registrationForm, setRegistrationForm] = useState({
    idNumber: '',
    firstName: '',
    lastName: '',
    dob: '',
    sex: 'Female',
    nextOfKinName: '',
    nextOfKinPhone: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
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
      { id: 'clinical', label: 'Clinical Data' },
      { id: 'appointments', label: 'Appointments' },
      { id: 'referrals', label: 'Referrals' },
      { id: 'users', label: 'User Management' },
      { id: 'reports', label: 'Reports' },
      { id: 'sync', label: 'Cross-Facility Sync' },
      { id: 'audit', label: 'Audit Log' },
      { id: 'health', label: 'System Health' },
      { id: 'security', label: 'Security' },
    ],
    [],
  )

  const visibleTabs = useMemo(
    () => tabs.filter((tab) => panelAllowed(role, tab.id)),
    [tabs, role],
  )

  function showToast(message) {
    setToast(message)
    window.clearTimeout(window.__udhrToastTimer)
    window.__udhrToastTimer = window.setTimeout(() => setToast(''), 2800)
  }

  // Online/offline indicator
  useEffect(() => {
    const goOnline = () => setIsOnline(true)
    const goOffline = () => setIsOnline(false)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
    }
  }, [])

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
    if (!auth) return
    if (panelAllowed(role, activePanel)) return
    setActivePanel(visibleTabs[0]?.id ?? 'overview')
  }, [auth, role, activePanel, visibleTabs])

  useEffect(() => {
    if (!auth?.token || !selectedId) {
      setVitals([])
      setLabResults([])
      setMedications([])
      setConsents([])
      return
    }

    Promise.all([
      fetchVitals(selectedId, auth.token),
      fetchLabResults(selectedId, auth.token),
      fetchMedications(selectedId, auth.token),
      fetchConsents(selectedId, auth.token),
    ])
      .then(([vitalsData, labsData, medsData, consentData]) => {
        setVitals(vitalsData)
        setLabResults(labsData)
        setMedications(medsData)
        setConsents(consentData)
      })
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

  useEffect(() => {
    if (!auth?.token) return
    fetchAppointments(auth.token)
      .then(setAppointments)
      .catch((error) => showToast(error.message))
  }, [auth])

  useEffect(() => {
    if (!auth?.token) return
    fetchReferrals(auth.token)
      .then(setReferrals)
      .catch((error) => showToast(error.message))
  }, [auth])

  useEffect(() => {
    if (!auth?.token || !panelAllowed(role, 'audit')) return
    fetchAuditLogs(auth.token)
      .then(setAuditLogs)
      .catch((error) => showToast(error.message))
  }, [auth, role])

  useEffect(() => {
    if (!auth?.token || !panelAllowed(role, 'health')) return
    fetchHealth()
      .then(setHealthStatus)
      .catch(() => setHealthStatus({ status: 'DOWN' }))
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
          nextOfKinName: registrationForm.nextOfKinName || null,
          nextOfKinPhone: registrationForm.nextOfKinPhone || null,
          emergencyContactName: registrationForm.emergencyContactName || null,
          emergencyContactPhone: registrationForm.emergencyContactPhone || null,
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
        nextOfKinName: '',
        nextOfKinPhone: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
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

  async function handleBookAppointment(event) {
    event.preventDefault()
    if (!auth?.token) return
    setIsSubmitting(true)
    try {
      const appt = await createAppointment(appointmentForm, auth.token)
      setAppointments((prev) => [...prev, appt])
      setAppointmentForm({
        patientIdNumber: '', patientName: '', appointmentDate: '',
        appointmentTime: '', facilityName: facilities[0] ?? DEFAULT_FACILITIES[0],
        department: 'General', reason: '',
      })
      showToast('Appointment booked successfully')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleApptStatus(id, status) {
    if (!auth?.token) return
    try {
      const updated = await updateAppointmentStatus(id, status, auth.token)
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)))
      showToast(`Appointment marked as ${status}`)
    } catch (error) {
      showToast(error.message)
    }
  }

  async function handleCreateReferral(event) {
    event.preventDefault()
    if (!auth?.token) return
    setIsSubmitting(true)
    try {
      const ref = await createReferral(referralForm, auth.token)
      setReferrals((prev) => [ref, ...prev])
      setReferralForm({
        patientIdNumber: '', patientName: '', fromFacility: facilities[0] ?? DEFAULT_FACILITIES[0],
        toFacility: facilities[1] ?? DEFAULT_FACILITIES[1], department: '',
        clinicalReason: '', referredBy: '', referralDate: '',
      })
      showToast('Referral created successfully')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleReferralStatus(id, status) {
    if (!auth?.token) return
    try {
      const updated = await updateReferralStatus(id, status, null, auth.token)
      setReferrals((prev) => prev.map((r) => (r.id === id ? updated : r)))
      showToast(`Referral ${status.toLowerCase()}`)
    } catch (error) {
      showToast(error.message)
    }
  }

  async function handleAllergyCheck(prescription) {
    if (!auth?.token || !selectedId || !prescription) {
      setAllergyAlert(null)
      return
    }
    try {
      const result = await checkAllergy(selectedId, prescription, auth.token)
      setAllergyAlert(result)
    } catch {
      setAllergyAlert(null)
    }
  }

  async function handleFhirExport() {
    if (!auth?.token || !selectedId) return
    try {
      const data = await exportFhir(selectedId, auth.token)
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `fhir-patient-${selectedId}.json`
      a.click()
      URL.revokeObjectURL(url)
      showToast('FHIR export downloaded')
    } catch (error) {
      showToast(error.message)
    }
  }

  async function handleAddVitals(event) {
    event.preventDefault()
    if (!auth?.token || !selectedId) return
    setIsSubmitting(true)
    try {
      const payload = {
        patientIdNumber: selectedId,
        systolicBp: vitalsForm.systolicBp ? Number(vitalsForm.systolicBp) : null,
        diastolicBp: vitalsForm.diastolicBp ? Number(vitalsForm.diastolicBp) : null,
        pulse: vitalsForm.pulse ? Number(vitalsForm.pulse) : null,
        temperature: vitalsForm.temperature ? Number(vitalsForm.temperature) : null,
        weight: vitalsForm.weight ? Number(vitalsForm.weight) : null,
        height: vitalsForm.height ? Number(vitalsForm.height) : null,
        spO2: vitalsForm.spO2 ? Number(vitalsForm.spO2) : null,
      }
      await addVitals(payload, auth.token)
      setVitals(await fetchVitals(selectedId, auth.token))
      setVitalsForm({ systolicBp: '', diastolicBp: '', pulse: '', temperature: '', weight: '', height: '', spO2: '' })
      showToast('Vitals recorded')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleAddLabResult(event) {
    event.preventDefault()
    if (!auth?.token || !selectedId) return
    setIsSubmitting(true)
    try {
      const payload = {
        patientIdNumber: selectedId,
        testName: labForm.testName,
        numericValue: Number(labForm.numericValue),
        unit: labForm.unit || null,
        refRangeLow: labForm.refRangeLow ? Number(labForm.refRangeLow) : null,
        refRangeHigh: labForm.refRangeHigh ? Number(labForm.refRangeHigh) : null,
        notes: labForm.notes || null,
      }
      await addLabResult(payload, auth.token)
      setLabResults(await fetchLabResults(selectedId, auth.token))
      setLabForm({ testName: '', numericValue: '', unit: '', refRangeLow: '', refRangeHigh: '', notes: '' })
      showToast('Lab result saved')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleAddMedication(event) {
    event.preventDefault()
    if (!auth?.token || !selectedId) return
    setIsSubmitting(true)
    try {
      const payload = {
        patientIdNumber: selectedId,
        drugName: medicationForm.drugName,
        dosage: medicationForm.dosage || null,
        frequency: medicationForm.frequency || null,
        startDate: medicationForm.startDate || null,
        endDate: medicationForm.endDate || null,
        prescribedBy: medicationForm.prescribedBy,
      }
      await addMedication(payload, auth.token)
      setMedications(await fetchMedications(selectedId, auth.token))
      setMedicationForm({ drugName: '', dosage: '', frequency: '', startDate: '', endDate: '', prescribedBy: '' })
      showToast('Medication added')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleMedicationStatus(id, status) {
    if (!auth?.token || !selectedId) return
    try {
      await updateMedicationStatus(id, status, auth.token)
      setMedications(await fetchMedications(selectedId, auth.token))
      showToast(`Medication marked ${status.toLowerCase()}`)
    } catch (error) {
      showToast(error.message)
    }
  }

  async function handleRecordConsent(event) {
    event.preventDefault()
    if (!auth?.token || !selectedId) return
    setIsSubmitting(true)
    try {
      await recordConsent(
        {
          patientIdNumber: selectedId,
          consentType: consentForm.consentType,
          granted: consentForm.granted,
          notes: consentForm.notes || null,
        },
        auth.token,
      )
      setConsents(await fetchConsents(selectedId, auth.token))
      setConsentForm({ consentType: 'TREATMENT', granted: true, notes: '' })
      showToast('Consent recorded')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDrugInteractionCheck() {
    if (!auth?.token) return
    const drugs = splitCsv(interactionInput)
    if (drugs.length < 2) {
      showToast('Enter at least two medications')
      return
    }
    try {
      const result = await checkDrugInteractions(drugs, auth.token)
      setInteractionAlerts(result.interactions)
      if (!result.hasInteractions) {
        showToast('No known interactions in static safety list')
      }
    } catch (error) {
      showToast(error.message)
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault()
    if (!auth?.token) return
    setIsSubmitting(true)
    try {
      await resetUserPassword(passwordResetForm.username, passwordResetForm.newPassword, auth.token)
      setPasswordResetForm({ username: '', newPassword: '' })
      showToast('Password reset successfully')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleSetupMfa() {
    if (!auth?.token) return
    try {
      const data = await setupMfa(auth.token)
      setMfaSetupResult(data)
      showToast('MFA secret generated')
    } catch (error) {
      showToast(error.message)
    }
  }

  async function handleVerifyMfa(event) {
    event.preventDefault()
    if (!auth?.token) return
    setIsSubmitting(true)
    try {
      const session = await verifyMfa(mfaCode, auth.token)
      setAuth(session)
      setMfaCode('')
      showToast('MFA enabled on your account')
    } catch (error) {
      showToast(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  function handleLogout() {
    setAuth(null)
    setPatients([])
    setUsers([])
    setAppointments([])
    setReferrals([])
    setAuditLogs([])
    setHealthStatus(null)
    setAllergyAlert(null)
    setVitals([])
    setLabResults([])
    setMedications([])
    setConsents([])
    setInteractionAlerts([])
    setMfaSetupResult(null)
    setMfaCode('')
    setOverview(EMPTY_OVERVIEW)
    setSelectedId('')
    setSelectedPatient(null)
    setActivePanel('overview')
  }

  return (
    <div className={!auth ? 'app-shell app-shell--login' : 'app-shell'}>
      {!isOnline && (
        <div className="offline-banner">
          Offline — changes will sync when your connection is restored.
        </div>
      )}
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
              <label>
                MFA Code (if enabled)
                <input
                  value={loginForm.mfaCode}
                  onChange={(event) => setLoginForm((prev) => ({ ...prev, mfaCode: event.target.value }))}
                  placeholder="123456"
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
            {visibleTabs.map((tab) => (
              <button
                key={tab.id}
                className={`tab ${activePanel === tab.id ? 'active' : ''}`}
                onClick={() => setActivePanel(tab.id)}
                title={tab.label}
              >
                {tab.label}
              </button>
            ))}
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                      <div>
                        <p>
                          <strong>{selectedPatient.firstName} {selectedPatient.lastName}</strong> | {selectedPatient.sex} |
                          DOB: {selectedPatient.dob || 'Not provided'}
                        </p>
                        <p>Next of Kin: {selectedPatient.nextOfKinName || 'Not provided'} ({selectedPatient.nextOfKinPhone || 'N/A'})</p>
                        <p>Emergency Contact: {selectedPatient.emergencyContactName || 'Not provided'} ({selectedPatient.emergencyContactPhone || 'N/A'})</p>
                        <p>Allergies: {selectedPatient.allergies.join(', ') || 'None recorded'}</p>
                        <p>Chronic Conditions: {selectedPatient.chronicConditions.join(', ') || 'None recorded'}</p>
                      </div>
                      <button className="secondary-btn" onClick={handleFhirExport} style={{ whiteSpace: 'nowrap' }}>
                        Export FHIR
                      </button>
                    </div>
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
                  Next of Kin Name
                  <input
                    value={registrationForm.nextOfKinName}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, nextOfKinName: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Next of Kin Phone
                  <input
                    value={registrationForm.nextOfKinPhone}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, nextOfKinPhone: event.target.value }))
                    }
                    placeholder="e.g. 0821234567"
                  />
                </label>
                <label>
                  Emergency Contact Name
                  <input
                    value={registrationForm.emergencyContactName}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, emergencyContactName: event.target.value }))
                    }
                  />
                </label>
                <label>
                  Emergency Contact Phone
                  <input
                    value={registrationForm.emergencyContactPhone}
                    onChange={(event) =>
                      setRegistrationForm((prev) => ({ ...prev, emergencyContactPhone: event.target.value }))
                    }
                    placeholder="e.g. 0831234567"
                  />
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
                    onChange={(event) => {
                      const val = event.target.value
                      setRecordForm((prev) => ({ ...prev, prescription: val }))
                      handleAllergyCheck(val)
                    }}
                  />
                </label>
                {allergyAlert && (
                  <div className={allergyAlert.hasAlert ? 'allergy-alert allergy-alert--danger' : 'allergy-alert allergy-alert--safe'}>
                    {allergyAlert.message}
                  </div>
                )}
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

          {activePanel === 'clinical' && (
            <section className="grid-2">
              <article className="card">
                <h3>Vitals and Lab Capture</h3>
                <p>Selected patient: {selectedId || 'None selected'}</p>
                <form className="form-grid" onSubmit={handleAddVitals}>
                  <label>Systolic BP<input value={vitalsForm.systolicBp} onChange={(e) => setVitalsForm((p) => ({ ...p, systolicBp: e.target.value }))} /></label>
                  <label>Diastolic BP<input value={vitalsForm.diastolicBp} onChange={(e) => setVitalsForm((p) => ({ ...p, diastolicBp: e.target.value }))} /></label>
                  <label>Pulse<input value={vitalsForm.pulse} onChange={(e) => setVitalsForm((p) => ({ ...p, pulse: e.target.value }))} /></label>
                  <label>Temp (C)<input value={vitalsForm.temperature} onChange={(e) => setVitalsForm((p) => ({ ...p, temperature: e.target.value }))} /></label>
                  <label>Weight (kg)<input value={vitalsForm.weight} onChange={(e) => setVitalsForm((p) => ({ ...p, weight: e.target.value }))} /></label>
                  <label>SpO2<input value={vitalsForm.spO2} onChange={(e) => setVitalsForm((p) => ({ ...p, spO2: e.target.value }))} /></label>
                  <button className="secondary-btn" type="submit" disabled={!selectedId || isSubmitting}>Save Vitals</button>
                </form>

                <hr style={{ margin: '16px 0' }} />

                <form className="form-grid" onSubmit={handleAddLabResult}>
                  <label>Test Name<input value={labForm.testName} onChange={(e) => setLabForm((p) => ({ ...p, testName: e.target.value }))} /></label>
                  <label>Value<input value={labForm.numericValue} onChange={(e) => setLabForm((p) => ({ ...p, numericValue: e.target.value }))} /></label>
                  <label>Unit<input value={labForm.unit} onChange={(e) => setLabForm((p) => ({ ...p, unit: e.target.value }))} /></label>
                  <label>Range Low<input value={labForm.refRangeLow} onChange={(e) => setLabForm((p) => ({ ...p, refRangeLow: e.target.value }))} /></label>
                  <label>Range High<input value={labForm.refRangeHigh} onChange={(e) => setLabForm((p) => ({ ...p, refRangeHigh: e.target.value }))} /></label>
                  <label>Notes<input value={labForm.notes} onChange={(e) => setLabForm((p) => ({ ...p, notes: e.target.value }))} /></label>
                  <button className="secondary-btn" type="submit" disabled={!selectedId || isSubmitting}>Save Lab Result</button>
                </form>
              </article>

              <article className="card">
                <h3>Medication, Consent and Safety</h3>
                <form className="form-grid" onSubmit={handleAddMedication}>
                  <label>Drug Name<input value={medicationForm.drugName} onChange={(e) => setMedicationForm((p) => ({ ...p, drugName: e.target.value }))} /></label>
                  <label>Dosage<input value={medicationForm.dosage} onChange={(e) => setMedicationForm((p) => ({ ...p, dosage: e.target.value }))} /></label>
                  <label>Frequency<input value={medicationForm.frequency} onChange={(e) => setMedicationForm((p) => ({ ...p, frequency: e.target.value }))} /></label>
                  <label>Start Date<input type="date" value={medicationForm.startDate} onChange={(e) => setMedicationForm((p) => ({ ...p, startDate: e.target.value }))} /></label>
                  <label>End Date<input type="date" value={medicationForm.endDate} onChange={(e) => setMedicationForm((p) => ({ ...p, endDate: e.target.value }))} /></label>
                  <label>Prescribed By<input value={medicationForm.prescribedBy} onChange={(e) => setMedicationForm((p) => ({ ...p, prescribedBy: e.target.value }))} /></label>
                  <button className="secondary-btn" type="submit" disabled={!selectedId || isSubmitting}>Add Medication</button>
                </form>

                <hr style={{ margin: '16px 0' }} />

                <form className="form-grid" onSubmit={handleRecordConsent}>
                  <label>
                    Consent Type
                    <select value={consentForm.consentType} onChange={(e) => setConsentForm((p) => ({ ...p, consentType: e.target.value }))}>
                      <option value="TREATMENT">Treatment</option>
                      <option value="DATA_SHARING">Data sharing</option>
                      <option value="RESEARCH">Research</option>
                      <option value="PHOTOGRAPHY">Photography</option>
                      <option value="NEXT_OF_KIN_DISCLOSURE">Next of kin disclosure</option>
                    </select>
                  </label>
                  <label>
                    Decision
                    <select value={String(consentForm.granted)} onChange={(e) => setConsentForm((p) => ({ ...p, granted: e.target.value === 'true' }))}>
                      <option value="true">Granted</option>
                      <option value="false">Denied</option>
                    </select>
                  </label>
                  <label>Notes<input value={consentForm.notes} onChange={(e) => setConsentForm((p) => ({ ...p, notes: e.target.value }))} /></label>
                  <button className="secondary-btn" type="submit" disabled={!selectedId || isSubmitting}>Record Consent</button>
                </form>

                <hr style={{ margin: '16px 0' }} />

                <label>
                  Drug Interaction Check (comma separated)
                  <input value={interactionInput} onChange={(e) => setInteractionInput(e.target.value)} placeholder="warfarin, aspirin" />
                </label>
                <button className="secondary-btn" onClick={handleDrugInteractionCheck}>Check Interactions</button>
              </article>

              <article className="card">
                <h3>Recent Vitals and Labs</h3>
                <div className="list-panel compact">
                  {vitals.map((v) => (
                    <div key={v.id} className="list-item static">
                      <strong>{new Date(v.recordedAt).toLocaleString()}</strong>
                      <span>BP {v.systolicBp || '-'} / {v.diastolicBp || '-'} | Pulse {v.pulse || '-'} | SpO2 {v.spO2 || '-'}</span>
                    </div>
                  ))}
                </div>
                <div className="list-panel compact" style={{ marginTop: 10 }}>
                  {labResults.map((l) => (
                    <div key={l.id} className={`list-item static ${l.abnormal ? 'alert-danger' : ''}`}>
                      <strong>{l.testName}</strong>
                      <span>{l.numericValue} {l.unit || ''} {l.abnormal ? '(Abnormal)' : '(Normal)'}</span>
                    </div>
                  ))}
                </div>
              </article>

              <article className="card">
                <h3>Medication and Consent History</h3>
                <div className="list-panel compact">
                  {medications.map((m) => (
                    <div key={m.id} className="list-item static">
                      <strong>{m.drugName}</strong>
                      <span>{m.dosage || 'No dosage'} | {m.frequency || 'No frequency'} | {m.status}</span>
                      {m.status === 'ACTIVE' && (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="secondary-btn" onClick={() => handleMedicationStatus(m.id, 'DISCONTINUED')}>Discontinue</button>
                          <button className="secondary-btn" onClick={() => handleMedicationStatus(m.id, 'COMPLETED')}>Complete</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="list-panel compact" style={{ marginTop: 10 }}>
                  {consents.map((c) => (
                    <div key={c.id} className="list-item static">
                      <strong>{c.consentType}</strong>
                      <span>{c.granted ? 'Granted' : 'Denied'} by {c.clinician}</span>
                    </div>
                  ))}
                </div>
                {interactionAlerts.length > 0 && (
                  <div className="list-panel compact" style={{ marginTop: 10 }}>
                    {interactionAlerts.map((a, idx) => (
                      <div key={`${a.drug1}-${a.drug2}-${idx}`} className="list-item static alert-danger">
                        <strong>{a.severity}: {a.drug1} + {a.drug2}</strong>
                        <span>{a.description}</span>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            </section>
          )}

          {activePanel === 'security' && (
            <section className="grid-2">
              <article className="card">
                <h3>Multi-Factor Authentication</h3>
                <p>Protect your account with TOTP (Google Authenticator compatible).</p>
                <button className="primary-btn" onClick={handleSetupMfa}>Generate MFA Secret</button>
                {mfaSetupResult && (
                  <div className="list-panel compact" style={{ marginTop: 10 }}>
                    <div className="list-item static">
                      <strong>Secret</strong>
                      <span>{mfaSetupResult.secret}</span>
                    </div>
                    <div className="list-item static">
                      <strong>OTP URL</strong>
                      <small>{mfaSetupResult.qrCodeUrl || mfaSetupResult.otpauthUri}</small>
                    </div>
                  </div>
                )}
                <form className="form-grid" onSubmit={handleVerifyMfa} style={{ marginTop: 12 }}>
                  <label>
                    Enter Code From Authenticator
                    <input value={mfaCode} onChange={(e) => setMfaCode(e.target.value)} placeholder="123456" />
                  </label>
                  <button className="secondary-btn" type="submit" disabled={isSubmitting}>Verify and Enable MFA</button>
                </form>
              </article>
              <article className="card">
                <h3>Security Notes</h3>
                <ul className="report-list">
                  <li>JWT session auth is enabled for all users.</li>
                  <li>API rate limiting is active to mitigate abuse.</li>
                  <li>Use unique strong passwords for all staff accounts.</li>
                  <li>Admins can reset user passwords in User Management.</li>
                </ul>
              </article>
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
                <hr style={{ margin: '18px 0' }} />
                <h4>Reset User Password</h4>
                <form className="form-grid" onSubmit={handleResetPassword}>
                  <label>
                    Username
                    <input
                      value={passwordResetForm.username}
                      onChange={(event) => setPasswordResetForm((prev) => ({ ...prev, username: event.target.value }))}
                      placeholder="e.g. nurse.mokoena"
                    />
                  </label>
                  <label>
                    New Password
                    <input
                      type="password"
                      value={passwordResetForm.newPassword}
                      onChange={(event) => setPasswordResetForm((prev) => ({ ...prev, newPassword: event.target.value }))}
                    />
                  </label>
                  <button className="secondary-btn" type="submit" disabled={isSubmitting}>
                    {isSubmitting ? 'Applying...' : 'Reset Password'}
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
                      <small>MFA: {user.mfaEnabled ? 'Enabled' : 'Disabled'}</small>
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

          {activePanel === 'appointments' && (
            <section className="grid-2">
              <article className="card">
                <h3>Book Appointment</h3>
                <form className="form-grid" onSubmit={handleBookAppointment}>
                  <label>SA ID Number<input value={appointmentForm.patientIdNumber} onChange={(e) => setAppointmentForm((p) => ({ ...p, patientIdNumber: e.target.value }))} placeholder="13-digit ID" /></label>
                  <label>Patient Name<input value={appointmentForm.patientName} onChange={(e) => setAppointmentForm((p) => ({ ...p, patientName: e.target.value }))} /></label>
                  <label>Date<input type="date" value={appointmentForm.appointmentDate} onChange={(e) => setAppointmentForm((p) => ({ ...p, appointmentDate: e.target.value }))} /></label>
                  <label>Time<input type="time" value={appointmentForm.appointmentTime} onChange={(e) => setAppointmentForm((p) => ({ ...p, appointmentTime: e.target.value }))} /></label>
                  <label>Department<input value={appointmentForm.department} onChange={(e) => setAppointmentForm((p) => ({ ...p, department: e.target.value }))} /></label>
                  <label>Facility
                    <select value={appointmentForm.facilityName} onChange={(e) => setAppointmentForm((p) => ({ ...p, facilityName: e.target.value }))}>
                      {facilities.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </label>
                  <label style={{ gridColumn: '1/-1' }}>Reason<input value={appointmentForm.reason} onChange={(e) => setAppointmentForm((p) => ({ ...p, reason: e.target.value }))} /></label>
                  <button className="primary-btn" type="submit" disabled={isSubmitting} style={{ gridColumn: '1/-1' }}>
                    {isSubmitting ? 'Booking...' : 'Book Appointment'}
                  </button>
                </form>
              </article>
              <article className="card">
                <h3>Scheduled Appointments</h3>
                <div className="list-panel">
                  {appointments.length === 0 && <p>No appointments yet.</p>}
                  {appointments.map((appt) => (
                    <div key={appt.id} className="list-item static">
                      <strong>{appt.patientName}</strong>
                      <span>{appt.appointmentDate} {appt.appointmentTime} — {appt.department}</span>
                      <span>{appt.facilityName}</span>
                      <span className={`status-badge status-${appt.status.toLowerCase()}`}>{appt.status}</span>
                      {appt.status === 'SCHEDULED' && (
                        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                          <button className="secondary-btn" onClick={() => handleApptStatus(appt.id, 'COMPLETED')}>Complete</button>
                          <button className="secondary-btn" onClick={() => handleApptStatus(appt.id, 'CANCELLED')}>Cancel</button>
                          <button className="secondary-btn" onClick={() => handleApptStatus(appt.id, 'NO_SHOW')}>No-show</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            </section>
          )}

          {activePanel === 'referrals' && (
            <section className="grid-2">
              <article className="card">
                <h3>Create Referral</h3>
                <form className="form-grid" onSubmit={handleCreateReferral}>
                  <label>SA ID Number<input value={referralForm.patientIdNumber} onChange={(e) => setReferralForm((p) => ({ ...p, patientIdNumber: e.target.value }))} placeholder="13-digit ID" /></label>
                  <label>Patient Name<input value={referralForm.patientName} onChange={(e) => setReferralForm((p) => ({ ...p, patientName: e.target.value }))} /></label>
                  <label>From Facility
                    <select value={referralForm.fromFacility} onChange={(e) => setReferralForm((p) => ({ ...p, fromFacility: e.target.value }))}>
                      {facilities.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </label>
                  <label>To Facility
                    <select value={referralForm.toFacility} onChange={(e) => setReferralForm((p) => ({ ...p, toFacility: e.target.value }))}>
                      {facilities.map((f) => <option key={f}>{f}</option>)}
                    </select>
                  </label>
                  <label>Department<input value={referralForm.department} onChange={(e) => setReferralForm((p) => ({ ...p, department: e.target.value }))} placeholder="Cardiology, ICU…" /></label>
                  <label>Referred By<input value={referralForm.referredBy} onChange={(e) => setReferralForm((p) => ({ ...p, referredBy: e.target.value }))} placeholder="Dr. Maseko" /></label>
                  <label>Referral Date<input type="date" value={referralForm.referralDate} onChange={(e) => setReferralForm((p) => ({ ...p, referralDate: e.target.value }))} /></label>
                  <label style={{ gridColumn: '1/-1' }}>Clinical Reason<input value={referralForm.clinicalReason} onChange={(e) => setReferralForm((p) => ({ ...p, clinicalReason: e.target.value }))} placeholder="Specialist review required" /></label>
                  <button className="primary-btn" type="submit" disabled={isSubmitting} style={{ gridColumn: '1/-1' }}>
                    {isSubmitting ? 'Creating...' : 'Create Referral'}
                  </button>
                </form>
              </article>
              <article className="card">
                <h3>Active Referrals</h3>
                <div className="list-panel">
                  {referrals.length === 0 && <p>No referrals yet.</p>}
                  {referrals.map((ref) => (
                    <div key={ref.id} className="list-item static">
                      <strong>{ref.patientName}</strong>
                      <span>{ref.fromFacility} → {ref.toFacility} ({ref.department})</span>
                      <span>{ref.referralDate} | By: {ref.referredBy}</span>
                      <small>{ref.clinicalReason}</small>
                      <span className={`status-badge status-${ref.status.toLowerCase()}`}>{ref.status}</span>
                      {ref.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                          <button className="secondary-btn" onClick={() => handleReferralStatus(ref.id, 'ACCEPTED')}>Accept</button>
                          <button className="secondary-btn" onClick={() => handleReferralStatus(ref.id, 'COMPLETED')}>Complete</button>
                          <button className="secondary-btn" onClick={() => handleReferralStatus(ref.id, 'REJECTED')}>Reject</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </article>
            </section>
          )}

          {activePanel === 'audit' && (
            <section className="card">
              <h3>Audit Log</h3>
              <p>Full record of all system actions for POPIA compliance.</p>
              <div className="list-panel" style={{ maxHeight: 480 }}>
                {auditLogs.length === 0 && <p>No audit entries yet.</p>}
                {auditLogs.map((log) => (
                  <div key={log.id} className="list-item static">
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <strong>{log.action}</strong>
                      <small>{new Date(log.occurredAt).toLocaleString()}</small>
                    </div>
                    <span>By: {log.username}</span>
                    {log.detail && <small>{log.detail}</small>}
                    {log.patientIdNumber && <small>Patient ID: {log.patientIdNumber}</small>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {activePanel === 'health' && (
            <section className="grid-2">
              <article className="card">
                <h3>System Health</h3>
                {healthStatus ? (
                  <>
                    <p><span className={`status-badge status-${healthStatus.status === 'UP' ? 'scheduled' : 'cancelled'}`}>{healthStatus.status}</span></p>
                    <ul className="report-list">
                      <li>Version: {healthStatus.version ?? '—'}</li>
                      <li>Last checked: {healthStatus.timestamp ? new Date(healthStatus.timestamp).toLocaleString() : '—'}</li>
                    </ul>
                  </>
                ) : <p>Loading…</p>}
              </article>
              <article className="card">
                <h3>System Information</h3>
                <ul className="report-list">
                  <li>Authentication: JWT (HS256)</li>
                  <li>Database: PostgreSQL (NeonDB)</li>
                  <li>Encryption: TLS in transit</li>
                  <li>POPIA compliance: Role-based access + audit trails</li>
                  <li>Interoperability: FHIR R4 patient export available</li>
                </ul>
              </article>
            </section>
          )}
        </>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}

export default App
