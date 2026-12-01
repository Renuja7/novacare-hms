import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PlaceholderPage from './components/PlaceholderPage'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthProvider'
import { ToastProvider } from './context/ToastProvider'
import DashboardLayout from './layouts/DashboardLayout'
import PublicLayout from './layouts/PublicLayout'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DoctorDashboardPage from './pages/doctor/DoctorDashboardPage'
import PatientDashboardPage from './pages/patient/PatientDashboardPage'
import DoctorsPage from './pages/public/DoctorsPage'
import HomePage from './pages/public/HomePage'
import LegalPage from './pages/public/LegalPage'
import NotFoundPage from './pages/public/NotFoundPage'

/**
 * Routes (docs/PROJECT-SPEC.md, section 7). basename makes the app work under
 * /novacare-hms/ on GitHub Pages and at the root in development.
 */
export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ToastProvider>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="doctors" element={<DoctorsPage />} />
            <Route path="legal/:page" element={<LegalPage />} />
            <Route path="login" element={<LoginPage />} />
            <Route path="register" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={['PATIENT']} />}>
            <Route path="patient" element={<DashboardLayout />}>
              <Route index element={<PatientDashboardPage />} />
              <Route path="book" element={<PlaceholderPage title="Book an appointment" step="1.13" />} />
              <Route path="appointments" element={<PlaceholderPage title="My appointments" step="1.13" />} />
              <Route path="history" element={<PlaceholderPage title="Medical history" />} />
              <Route path="profile" element={<PlaceholderPage title="My profile" />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
            <Route path="doctor" element={<DashboardLayout />}>
              <Route index element={<DoctorDashboardPage />} />
              <Route path="appointments" element={<PlaceholderPage title="My appointments" step="1.16" />} />
              <Route path="appointments/:id" element={<PlaceholderPage title="Appointment details" step="1.16" />} />
              <Route path="schedule" element={<PlaceholderPage title="Schedule and leave days" step="1.16" />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="admin" element={<DashboardLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="appointments" element={<PlaceholderPage title="Appointments" step="1.14" />} />
              <Route path="doctors" element={<PlaceholderPage title="Doctors" step="1.15" />} />
              <Route path="departments" element={<PlaceholderPage title="Departments" step="1.15" />} />
              <Route path="patients" element={<PlaceholderPage title="Patients" step="1.15" />} />
              <Route path="messages" element={<PlaceholderPage title="Contact messages" step="1.15" />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
