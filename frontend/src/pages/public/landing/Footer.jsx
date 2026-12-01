import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import HandNote from '../../../components/HandNote'
import Logo from '../../../components/Logo'
import { cn } from '../../../utils/cn'
import { CONTAINER } from './layout'

const CURRENT_YEAR = new Date().getFullYear()

const LINK_CLASS = 'inline-flex min-h-11 items-center text-ink hover:text-brand-700 hover:underline underline-offset-4'

const COLUMNS = [
  {
    title: 'Services',
    links: [
      { to: { pathname: '/', hash: '#services' }, label: 'Medical services' },
      { to: { pathname: '/', hash: '#doctors' }, label: 'Specialist doctors' },
      { to: '/doctors', label: 'Doctor directory' },
    ],
  },
  {
    title: 'Patients',
    links: [
      { to: '/patient/book', label: 'Book appointment' },
      { to: '/doctors', label: 'Find a doctor' },
      { to: '/register', label: 'Create an account' },
      { to: '/login', label: 'Log in' },
    ],
  },
  {
    title: 'Hospital',
    links: [
      { to: { pathname: '/', hash: '#facilities' }, label: 'Facilities' },
      { to: { pathname: '/', hash: '#contact' }, label: 'Contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/legal/privacy', label: 'Privacy policy' },
      { to: '/legal/terms', label: 'Terms of use' },
    ],
  },
]

/** GitHub mark (lucide no longer ships brand icons). */
function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
    </svg>
  )
}

const SOCIAL = [
  { href: 'https://github.com/Renuja7/novacare-hms', label: 'NovaCare source code on GitHub', icon: <GitHubIcon /> },
  { href: 'mailto:hello@novacare.dev', label: 'Email NovaCare', icon: <Mail className="size-5" aria-hidden="true" /> },
  { href: 'tel:+94112345678', label: 'Call NovaCare', icon: <Phone className="size-5" aria-hidden="true" /> },
]

export default function Footer() {
  return (
    <footer className="bg-brand-50">
      <div className={cn(CONTAINER, 'grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr_1fr]')}>
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-muted">
            Modern hospital care with online booking, trusted specialists and a calm patient experience.
          </p>
          <ul className="mt-6 flex gap-2">
            {SOCIAL.map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  aria-label={item.label}
                  target={item.href.startsWith('http') ? '_blank' : undefined}
                  rel={item.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="flex size-11 items-center justify-center rounded-full border border-brand-200 bg-white text-brand-700 transition-colors duration-200 hover:bg-brand-900 hover:text-white"
                >
                  {item.icon}
                </a>
              </li>
            ))}
          </ul>
          <HandNote className="mt-8">Healthier, happier you</HandNote>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h2 className="text-base font-bold text-brand-900">{column.title}</h2>
              <ul className="mt-3">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className={LINK_CLASS}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <h2 className="text-base font-bold text-brand-900">Contact</h2>
          <ul className="mt-4 space-y-3 text-ink">
            <li className="flex gap-2">
              <MapPin className="mt-1 size-4 shrink-0 text-brand-700" aria-hidden="true" />
              No. 25, Galle Road, Colombo 03
            </li>
            <li className="flex gap-2">
              <Phone className="mt-1 size-4 shrink-0 text-brand-700" aria-hidden="true" />
              +94 11 234 5678
            </li>
            <li className="flex gap-2">
              <Mail className="mt-1 size-4 shrink-0 text-brand-700" aria-hidden="true" />
              hello@novacare.dev
            </li>
            <li className="flex gap-2">
              <Clock className="mt-1 size-4 shrink-0 text-brand-700" aria-hidden="true" />
              Mon - Sat, 8 AM - 8 PM
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-200">
        <div className={cn(CONTAINER, 'flex flex-col gap-1 py-6 text-sm text-muted sm:flex-row sm:justify-between')}>
          <p>&copy; {CURRENT_YEAR} NovaCare. A portfolio project with demo data.</p>
          <p>Built with React, Spring Boot and MySQL.</p>
        </div>
      </div>
    </footer>
  )
}
