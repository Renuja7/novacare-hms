import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { createDepartment, updateDepartment } from '../../../api'
import Button from '../../../components/Button'
import DepartmentIcon from '../../../components/DepartmentIcon'
import Input from '../../../components/Input'
import Modal from '../../../components/Modal'
import Textarea from '../../../components/Textarea'
import { cn } from '../../../utils/cn'
import { DEPARTMENT_ICON_NAMES } from '../../../utils/departmentIcons'

/** Create (department = null) or edit a department. */
export default function DepartmentFormModal({ department, onClose, onSaved }) {
  const editing = Boolean(department)
  const [form, setForm] = useState({
    name: department?.name ?? '',
    description: department?.description ?? '',
    icon: department?.icon ?? '',
  })
  const [errors, setErrors] = useState({})
  const [generalError, setGeneralError] = useState(null)
  const [saving, setSaving] = useState(false)

  const set = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.name.trim()) {
      setErrors({ name: 'Please enter a department name' })
      return
    }
    setSaving(true)
    setGeneralError(null)
    try {
      const payload = { name: form.name.trim(), description: form.description.trim() || null, icon: form.icon || null }
      const saved = editing ? await updateDepartment(department.id, payload) : await createDepartment(payload)
      onSaved(saved, editing ? 'Department updated' : 'Department created')
    } catch (apiError) {
      if (apiError.status === 409) setErrors({ name: apiError.message })
      else if (Object.keys(apiError.fieldErrors ?? {}).length) setErrors(apiError.fieldErrors)
      else setGeneralError(apiError.message)
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Edit department' : 'Add department'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="department-form" loading={saving}>
            {editing ? 'Save changes' : 'Create department'}
          </Button>
        </>
      }
    >
      <form id="department-form" onSubmit={handleSubmit} noValidate className="space-y-5">
        {generalError && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {generalError}
          </p>
        )}
        <Input label="Name" required maxLength={80} value={form.name} onChange={(event) => set('name', event.target.value)} error={errors.name} />
        <Textarea
          label="Description"
          rows={3}
          maxLength={2000}
          value={form.description}
          onChange={(event) => set('description', event.target.value)}
          error={errors.description}
          hint="Shown on the public website."
        />
        <fieldset>
          <legend className="text-sm font-medium text-ink">Icon</legend>
          <div role="radiogroup" aria-label="Department icon" className="mt-2 grid grid-cols-5 gap-2 sm:grid-cols-8">
            {DEPARTMENT_ICON_NAMES.map((name) => {
              const selected = form.icon === name
              return (
                <button
                  key={name}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={name.replace('-', ' ')}
                  title={name}
                  onClick={() => set('icon', selected ? '' : name)}
                  className={cn(
                    'flex size-11 items-center justify-center rounded-xl border transition-colors duration-200',
                    selected ? 'border-brand-700 bg-brand-100 text-brand-900 ring-2 ring-brand-700' : 'border-line bg-white text-brand-700 hover:bg-brand-50',
                  )}
                >
                  <DepartmentIcon name={name} className="size-5" />
                </button>
              )
            })}
          </div>
          {errors.icon && <p className="mt-1.5 text-sm text-red-700">{errors.icon}</p>}
        </fieldset>
      </form>
    </Modal>
  )
}
