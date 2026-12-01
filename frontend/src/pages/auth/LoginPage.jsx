import { CircleAlert, LogIn } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { isDemoMode } from '../../api'
import Button from '../../components/Button'
import Input from '../../components/Input'
import PasswordInput from '../../components/PasswordInput'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { firstName } from '../../utils/format'
import { dashboardPathFor } from '../../utils/roles'
import { focusFirstError, validateLogin } from '../../utils/validation'
import AuthShell from './AuthShell'
import DemoLoginButtons from './DemoLoginButtons'

const FIELD_IDS = { email: 'login-email', password: 'login-password' }

export default function LoginPage() {
  const { user, login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [demoRole, setDemoRole] = useState(null)

  if (user) {
    return <Navigate to={dashboardPathFor(user.role)} replace />
  }

  /** After login: back to the page that asked for login, otherwise the role's dashboard. */
  const finishLogin = (loggedIn) => {
    showToast({ title: `Welcome back, ${firstName(loggedIn.fullName)}` })
    const from = location.state?.from
    const target = from ? `${from.pathname}${from.search ?? ''}` : dashboardPathFor(loggedIn.role)
    navigate(target, { replace: true })
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
    setGeneralError(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const clientErrors = validateLogin(form)
    setErrors(clientErrors)
    setGeneralError(null)
    if (Object.keys(clientErrors).length) {
      focusFirstError(clientErrors, FIELD_IDS)
      return
    }

    setSubmitting(true)
    try {
      finishLogin(await login(form.email.trim(), form.password))
    } catch (apiError) {
      const fieldErrors = apiError.fieldErrors ?? {}
      setErrors(fieldErrors)
      if (!Object.keys(fieldErrors).length) setGeneralError(apiError.message)
      setForm((current) => ({ ...current, password: '' }))
      setSubmitting(false)
    }
  }

  const handleDemoLogin = async (account) => {
    setDemoRole(account.role)
    setGeneralError(null)
    try {
      finishLogin(await login(account.email, account.password))
    } catch (apiError) {
      setGeneralError(apiError.message)
      setDemoRole(null)
    }
  }

  const busy = submitting || demoRole !== null

  return (
    <AuthShell title="Welcome back" subtitle="Log in to book and manage your appointments.">
      {generalError && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{generalError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Input
          id={FIELD_IDS.email}
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          required
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          className="[&_input]:min-h-12"
        />
        <PasswordInput
          id={FIELD_IDS.password}
          label="Password"
          name="password"
          autoComplete="current-password"
          required
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <Button type="submit" loading={submitting} disabled={busy} fullWidth className="min-h-12">
          {!submitting && <LogIn className="size-5" aria-hidden="true" />}
          {submitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-muted">
        New to NovaCare?{' '}
        <Link
          to="/register"
          state={location.state}
          className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
        >
          Create an account
        </Link>
      </p>

      {isDemoMode && (
        <div className="mt-6">
          <DemoLoginButtons onLogin={handleDemoLogin} loadingRole={demoRole} disabled={busy} />
        </div>
      )}
    </AuthShell>
  )
}
