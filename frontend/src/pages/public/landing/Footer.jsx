import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from '../../../components/Logo'
import { cn } from '../../../utils/cn'
import { CONTAINER } from './layout'

const CURRENT_YEAR = new Date().getFullYear()

const LINK_CLASS = 'inline-flex min-h-11 items-center hover:text-brand-700 hover:underline underline-offset-4'

const COLUMNS = [
  {
    title: 'Patients',
    links: [
      { to: '/doctors', label: 'Find a doctor' },
      { to: '/patient/book', label: 'Book appointment' },
      { to: '/register', label: 'Create an account' },
    ],
  },
  {
    title: 'Hospital',
    links: [
      { to: { pathname: '/', hash: '#departments' }, label: 'Departments' },
      { to: { pathname: '/', hash: '#how-it-works' }, label: 'How it works' },
      { to: '/login', label: 'Staff log in' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="bg-brand-50 text-brand-900">
      <div className={cn(CONTAINER, 'grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.3fr]')}>
        <div>
          <Logo />
          <p className="mt-4 max-w-xs">
            Modern hospital care with online booking, trusted specialists and a calm patient experience.
          </p>
        </div>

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

        <div>
          <h2 className="text-base font-bold text-brand-900">Contact</h2>
          <ul className="mt-4 space-y-3">
            <li className="flex gap-2">
              <MapPin className="mt-1 size-4 shrink-0" aria-hidden="true" />
              No. 25, Galle Road, Colombo 03
            </li>
            <li className="flex gap-2">
              <Phone className="mt-1 size-4 shrink-0" aria-hidden="true" />
              <a href="tel:+94112345678" className="hover:underline">+94 11 234 5678</a>
            </li>
            <li className="flex gap-2">
              <Mail className="mt-1 size-4 shrink-0" aria-hidden="true" />
              <a href="mailto:hello@novacare.dev" className="hover:underline">hello@novacare.dev</a>
            </li>
            <li className="flex gap-2">
              <Clock className="mt-1 size-4 shrink-0" aria-hidden="true" />
              Mon - Sat, 8 AM - 8 PM
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-brand-200">
        <div className={cn(CONTAINER, 'flex flex-col gap-1 py-5 text-sm sm:flex-row sm:justify-between')}>
          <p>&copy; {CURRENT_YEAR} NovaCare HMS. A portfolio project with demo data.</p>
          <p>Built with React, Spring Boot and MySQL.</p>
        </div>
      </div>
    </footer>
  )
}
