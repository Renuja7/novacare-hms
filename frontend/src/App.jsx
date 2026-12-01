import { BrowserRouter, Route, Routes } from 'react-router-dom'
import PlaceholderPage from './components/PlaceholderPage'
import ProtectedRoute from './components/ProtectedRoute'
import { AuthProvider } from './context/AuthProvider'
import { ToastProvider } from './context/ToastProvider'
import DashboardLayout from './layouts/DashboardLayout'
import PublicLayout from './layouts/PublicLayout'
import AdminAppointmentsPage from './pages/admin/AdminAppointmentsPage'
import AdminDashboardPage from './pages/admin/AdminDashboardPage'
import AdminDepartmentsPage from './pages/admin/AdminDepartmentsPage'
import AdminDoctorsPage from './pages/admin/AdminDoctorsPage'
import AdminMessagesPage from './pages/admin/AdminMessagesPage'
import AdminPatientsPage from './pages/admin/AdminPatientsPage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import DoctorAppointmentDetailPage from './pages/doctor/DoctorAppointmentDetailPage'
import DoctorAppointmentsPage from './pages/doctor/DoctorAppointmentsPage'
import DoctorDashboardPage from './pages/doctor/DoctorDashboardPage'
import DoctorSchedulePage from './pages/doctor/DoctorSchedulePage'
import BookAppointmentPage from './pages/patient/BookAppointmentPage'
import MyAppointmentsPage from './pages/patient/MyAppointmentsPage'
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
              <Route path="book" element={<BookAppointmentPage />} />
              <Route path="appointments" element={<MyAppointmentsPage />} />
              <Route path="history" element={<PlaceholderPage title="Medical history" />} />
              <Route path="profile" element={<PlaceholderPage title="My profile" />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['DOCTOR']} />}>
            <Route path="doctor" element={<DashboardLayout />}>
              <Route index element={<DoctorDashboardPage />} />
              <Route path="appointments" element={<DoctorAppointmentsPage />} />
              <Route path="appointments/:id" element={<DoctorAppointmentDetailPage />} />
              <Route path="schedule" element={<DoctorSchedulePage />} />
            </Route>
          </Route>

          <Route element={<ProtectedRoute roles={['ADMIN']} />}>
            <Route path="admin" element={<DashboardLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="appointments" element={<AdminAppointmentsPage />} />
              <Route path="doctors" element={<AdminDoctorsPage />} />
              <Route path="departments" element={<AdminDepartmentsPage />} />
              <Route path="patients" element={<AdminPatientsPage />} />
              <Route path="messages" element={<AdminMessagesPage />} />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
