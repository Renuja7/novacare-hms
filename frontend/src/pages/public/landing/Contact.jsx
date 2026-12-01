import { Clock, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useState } from 'react'
import { submitContactMessage } from '../../../api'
import Button from '../../../components/Button'
import Input from '../../../components/Input'
import Reveal from '../../../components/Reveal'
import SectionHeading from '../../../components/SectionHeading'
import Textarea from '../../../components/Textarea'
import { useToast } from '../../../hooks/useToast'
import { cn } from '../../../utils/cn'
import { CARD, CONTAINER, SECTION_PADDING } from './layout'

const EMPTY_FORM = { name: '', email: '', subject: '', message: '' }

const INFO = [
  { icon: MapPin, label: 'Address', value: 'No. 25, Galle Road, Colombo 03, Sri Lanka' },
  { icon: Phone, label: 'Phone', value: '+94 11 234 5678', href: 'tel:+94112345678' },
  { icon: Mail, label: 'Email', value: 'hello@novacare.dev', href: 'mailto:hello@novacare.dev' },
  { icon: Clock, label: 'Opening hours', value: 'Mon - Sat, 8:00 AM - 8:00 PM' },
]

/** Quick checks in the browser; the API checks again with the same rules. */
function validate(form) {
  const errors = {}
  if (!form.name.trim()) errors.name = 'Please enter your name'
  if (!form.email.trim()) errors.email = 'Please enter your email'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Please enter a valid email'
  if (!form.subject.trim()) errors.subject = 'Please add a subject'
  if (!form.message.trim()) errors.message = 'Please write a message'
  return errors
}

export default function Contact() {
  const { showToast } = useToast()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const clientErrors = validate(form)
    setErrors(clientErrors)
    if (Object.keys(clientErrors).length) return

    setSending(true)
    try {
      await submitContactMessage(form)
      setForm(EMPTY_FORM)
      showToast({ title: 'Message sent', message: 'Thank you! Our team will reply soon.' })
    } catch (apiError) {
      setErrors(apiError.fieldErrors ?? {})
      if (!Object.keys(apiError.fieldErrors ?? {}).length) {
        showToast({ type: 'error', title: 'Could not send message', message: apiError.message })
      }
    } finally {
      setSending(false)
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className={cn('scroll-mt-24 bg-surface', SECTION_PADDING)}>
      <div className={CONTAINER}>
        <Reveal>
          <SectionHeading
            id="contact-title"
            eyebrow="Contact us"
            title="We are here to help"
            description="Questions about a visit or our services? Send a message and our team will reply soon."
          />
        </Reveal>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <Reveal>
            <form onSubmit={handleSubmit} noValidate className={cn(CARD, 'space-y-5 p-6 sm:p-8')}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input label="Your name" name="name" required autoComplete="name" maxLength={100}
                  value={form.name} onChange={handleChange} error={errors.name} />
                <Input label="Email" name="email" type="email" required autoComplete="email" maxLength={120}
                  value={form.email} onChange={handleChange} error={errors.email} />
              </div>
              <Input label="Subject" name="subject" required maxLength={150}
                value={form.subject} onChange={handleChange} error={errors.subject} />
              <Textarea label="Message" name="message" required maxLength={2000} rows={5}
                value={form.message} onChange={handleChange} error={errors.message}
                hint={`${form.message.length}/2000 characters`} />
              <Button type="submit" loading={sending} className="w-full sm:w-auto">
                {!sending && <Send className="size-5" aria-hidden="true" />}
                {sending ? 'Sending...' : 'Send message'}
              </Button>
            </form>
          </Reveal>

          <Reveal delay={120}>
            <aside aria-label="Hospital information" className={cn(CARD, 'h-full bg-white p-6 sm:p-8')}>
              <h3 className="text-xl">NovaCare Hospital</h3>
              <p className="mt-1 text-muted">Visit us or get in touch.</p>
              <ul className="mt-6 space-y-5">
                {INFO.map(({ icon: Icon, label, value, href }) => (
                  <li key={label} className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-muted">{label}</p>
                      {href ? (
                        <a href={href} className="inline-flex min-h-11 items-center font-medium text-ink hover:text-brand-700">
                          {value}
                        </a>
                      ) : (
                        <p className="font-medium text-ink">{value}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
