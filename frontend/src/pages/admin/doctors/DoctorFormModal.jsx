import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { createDoctor, getAdminDepartments, updateDoctor } from '../../../api'
import Button from '../../../components/Button'
import Input from '../../../components/Input'
import Modal from '../../../components/Modal'
import PasswordInput from '../../../components/PasswordInput'
import Select from '../../../components/Select'
import Textarea from '../../../components/Textarea'
import { useAsync } from '../../../hooks/useAsync'
import { PASSWORD_RULES } from '../../../utils/validation'

/**
 * Create a doctor (also creates the DOCTOR user account with an initial password)
 * or edit doctor details. Email and password cannot be changed when editing.
 */
export default function DoctorFormModal({ doctor, onClose, onSaved }) {
  const editing = Boolean(doctor)
  const [form, setForm] = useState({
    fullName: doctor?.fullName ?? '',
    email: doctor?.email ?? '',
    password: '',
    phone: doctor?.phone ?? '',
    departmentId: doctor?.department.id ?? '',
    specialization: doctor?.specialization ?? '',
    qualifications: doctor?.qualifications ?? '',
    experienceYears: doctor?.experienceYears ?? '',
    consultationFee: doctor?.consultationFee ?? '',
    bio: doctor?.bio ?? '',
    photoUrl: doctor?.photoUrl ?? '',
  })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState(null)
  const [saving, setSaving] = useState(false)
  const departments = useAsync(() => getAdminDepartments({ active: true, size: 100 }), [])

  const set = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const validate = () => {
    const found = {}
    if (!form.fullName.trim()) found.fullName = 'Please enter the full name'
    if (!editing && !form.email.trim()) found.email = 'Please enter an email'
    if (!editing && !PASSWORD_RULES.every((rule) => rule.test(form.password))) {
      found.password = '8-72 characters with at least one letter and one number'
    }
    if (!form.departmentId) found.departmentId = 'Please choose a department'
    if (!form.specialization.trim()) found.specialization = 'Please enter the specialization'
    if (form.experienceYears === '') found.experienceYears = 'Please enter years of experience'
    if (form.consultationFee === '') found.consultationFee = 'Please enter the consultation fee'
    return found
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length) return

    setSaving(true)
    setGeneralError(null)
    const common = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim() || null,
      departmentId: Number(form.departmentId),
      specialization: form.specialization.trim(),
      qualifications: form.qualifications.trim() || null,
      experienceYears: Number(form.experienceYears),
      consultationFee: Number(form.consultationFee),
      bio: form.bio.trim() || null,
      photoUrl: form.photoUrl.trim() || null,
    }
    try {
      const saved = editing
        ? await updateDoctor(doctor.id, common)
        : await createDoctor({ ...common, email: form.email.trim(), password: form.password })
      onSaved(saved, editing ? 'Doctor updated' : 'Doctor created')
    } catch (apiError) {
      if (apiError.status === 409) setErrors({ email: apiError.message })
      else if (Object.keys(apiError.fieldErrors ?? {}).length) setErrors(apiError.fieldErrors)
      else setGeneralError(apiError.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? `Edit ${doctor.fullName}` : 'Add doctor'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="doctor-form" loading={saving}>
            {editing ? 'Save changes' : 'Create doctor'}
          </Button>
        </>
      }
    >
      <form id="doctor-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {generalError && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {generalError}
          </p>
        )}
        <Input label="Full name" required maxLength={100} placeholder="Dr. ..." value={form.fullName} onChange={set('fullName')} error={errors.fullName} />
        {!editing && (
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Email (login)" type="email" required maxLength={120} value={form.email} onChange={set('email')} error={errors.email} />
            <PasswordInput
              label="Initial password"
              required
              maxLength={72}
              autoComplete="new-password"
              value={form.password}
              onChange={set('password')}
              error={errors.password}
              hint="The doctor logs in with this password."
            />
          </div>
        )}
        {editing && <p className="rounded-xl bg-surface px-4 py-3 text-sm text-muted">Login email: {doctor.email} (cannot be changed)</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label="Department" required value={form.departmentId} onChange={set('departmentId')} error={errors.departmentId}>
            <option value="">Choose a department</option>
            {departments.data?.content.map((department) => (
              <option key={department.id} value={department.id}>
                {department.name}
              </option>
            ))}
          </Select>
          <Input label="Phone" type="tel" maxLength={20} value={form.phone} onChange={set('phone')} error={errors.phone} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Specialization" required maxLength={100} value={form.specialization} onChange={set('specialization')} error={errors.specialization} />
          <Input label="Qualifications" maxLength={255} placeholder="MBBS, MD" value={form.qualifications} onChange={set('qualifications')} error={errors.qualifications} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label="Experience (years)" type="number" min={0} max={70} required value={form.experienceYears} onChange={set('experienceYears')} error={errors.experienceYears} />
          <Input label="Consultation fee (LKR)" type="number" min={0} step="0.01" required value={form.consultationFee} onChange={set('consultationFee')} error={errors.consultationFee} />
        </div>
        <Textarea label="Short bio" rows={3} maxLength={2000} value={form.bio} onChange={set('bio')} error={errors.bio} />
        <Input label="Photo URL (optional)" type="url" maxLength={255} placeholder="https://..." value={form.photoUrl} onChange={set('photoUrl')} error={errors.photoUrl} />
      </form>
    </Modal>
  )
}
