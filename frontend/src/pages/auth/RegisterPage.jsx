import { Check, CircleAlert, Info, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { isDemoMode } from '../../api'
import Button from '../../components/Button'
import Input from '../../components/Input'
import PasswordInput from '../../components/PasswordInput'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import { cn } from '../../utils/cn'
import { firstName } from '../../utils/format'
import { dashboardPathFor } from '../../utils/roles'
import { focusFirstError, PASSWORD_RULES, validateRegister } from '../../utils/validation'
import AuthShell from './AuthShell'

const EMPTY_FORM = { fullName: '', email: '', phone: '', password: '', confirmPassword: '' }

const FIELD_IDS = {
  fullName: 'register-full-name',
  email: 'register-email',
  phone: 'register-phone',
  password: 'register-password',
  confirmPassword: 'register-confirm-password',
}

/** Live checklist of the password rules. */
function PasswordChecklist({ password }) {
  return (
    <ul className="grid gap-1.5 sm:grid-cols-3" aria-label="Password requirements">
      {PASSWORD_RULES.map((rule) => {
        const passed = rule.test(password)
        return (
          <li key={rule.id} className={cn('flex items-center gap-1.5 text-sm', passed ? 'text-brand-800' : 'text-muted')}>
            <span
              className={cn(
                'flex size-5 shrink-0 items-center justify-center rounded-full',
                passed ? 'bg-brand-600 text-white' : 'border border-line',
              )}
              aria-hidden="true"
            >
              {passed && <Check className="size-3.5" />}
            </span>
            {rule.label}
            <span className="sr-only">{passed ? '(done)' : '(missing)'}</span>
          </li>
        )
      })}
    </ul>
  )
}

/** Patient self-registration. Doctor and admin accounts are created by an admin. */
export default function RegisterPage() {
  const { user, register } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return <Navigate to={dashboardPathFor(user.role)} replace />
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
    setGeneralError(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const clientErrors = validateRegister(form)
    setErrors(clientErrors)
    setGeneralError(null)
    if (Object.keys(clientErrors).length) {
      focusFirstError(clientErrors, FIELD_IDS)
      return
    }

    setSubmitting(true)
    try {
      const created = await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
      })
      showToast({ title: 'Account created', message: `Welcome to NovaCare, ${firstName(created.fullName)}!` })
      const from = location.state?.from
      navigate(from ? `${from.pathname}${from.search ?? ''}` : dashboardPathFor(created.role), { replace: true })
    } catch (apiError) {
      const fieldErrors = apiError.fieldErrors ?? {}
      if (apiError.status === 409) {
        // Email already registered: show it next to the email field
        setErrors({ email: apiError.message })
        focusFirstError({ email: true }, FIELD_IDS)
      } else if (Object.keys(fieldErrors).length) {
        setErrors(fieldErrors)
        focusFirstError(fieldErrors, FIELD_IDS)
      } else {
        setGeneralError(apiError.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="Book appointments and follow your visits in one place.">
      {isDemoMode && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-brand-900">
          <Info className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>Demo Mode: your account is saved only in this browser. Please do not use a real password.</p>
        </div>
      )}
      {generalError && (
        <div role="alert" className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>{generalError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <Input
          id={FIELD_IDS.fullName}
          label="Full name"
          name="fullName"
          autoComplete="name"
          placeholder="e.g. Nimal Perera"
          required
          maxLength={100}
          value={form.fullName}
          onChange={handleChange}
          error={errors.fullName}
          className="[&_input]:min-h-12"
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id={FIELD_IDS.email}
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            required
            maxLength={120}
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            className="[&_input]:min-h-12"
          />
          <Input
            id={FIELD_IDS.phone}
            label="Phone (optional)"
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            placeholder="077 123 4567"
            maxLength={20}
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
            className="[&_input]:min-h-12"
          />
        </div>
        <PasswordInput
          id={FIELD_IDS.password}
          label="Password"
          name="password"
          autoComplete="new-password"
          required
          maxLength={72}
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />
        <PasswordChecklist password={form.password} />
        <PasswordInput
          id={FIELD_IDS.confirmPassword}
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          required
          maxLength={72}
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
        />
        <Button type="submit" loading={submitting} fullWidth className="min-h-12">
          {!submitting && <UserPlus className="size-5" aria-hidden="true" />}
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          state={location.state}
          className="inline-flex min-h-11 items-center font-semibold text-brand-700 hover:underline"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  )
}
