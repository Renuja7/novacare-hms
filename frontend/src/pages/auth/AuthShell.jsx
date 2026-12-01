import { CalendarCheck, Clock3, ShieldCheck, Stethoscope } from 'lucide-react'
import LogoMark from '../../components/LogoMark'

const BENEFITS = [
  { icon: CalendarCheck, text: 'Book with a specialist in under a minute' },
  { icon: Clock3, text: 'See real free time slots, no phone queues' },
  { icon: Stethoscope, text: 'Follow every appointment from your dashboard' },
  { icon: ShieldCheck, text: 'Your health data stays private and secure' },
]

/**
 * Layout for login and register: the form card on the left and a soft green
 * brand panel on the right (desktop only).
 */
export default function AuthShell({ title, subtitle, children }) {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-dot-grid opacity-50" aria-hidden="true" />
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-10 sm:py-14 md:px-8 lg:grid-cols-[1fr_1fr] lg:items-stretch lg:py-16">
        <div className="mx-auto w-full max-w-md lg:max-w-none">
          <div className="rounded-2xl border border-line/70 bg-white p-6 shadow-xl shadow-brand-900/5 sm:p-10">
            <h1 className="text-3xl tracking-tight">{title}</h1>
            {subtitle && <p className="mt-2 text-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
          </div>
        </div>

        <aside
          aria-label="Why patients use NovaCare"
          className="relative hidden overflow-hidden rounded-[2rem] border border-brand-200 bg-brand-100 p-10 lg:flex lg:flex-col lg:justify-between"
        >
          <div className="absolute -right-16 -top-16 size-64 rounded-full bg-brand-200/70 blur-3xl" aria-hidden="true" />
          <div className="absolute -bottom-20 -left-10 size-64 rounded-full bg-white/70 blur-3xl" aria-hidden="true" />

          <div className="relative">
            <LogoMark className="size-14" />
            <h2 className="mt-8 text-3xl tracking-tight text-brand-900">Care that fits your day</h2>
            <p className="mt-3 text-lg text-brand-900">
              One account for booking visits, following your appointments and keeping your history in one place.
            </p>
          </div>

          <ul className="relative mt-10 space-y-3">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <li
                key={text}
                className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/70 p-4 backdrop-blur"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-medium text-brand-900">{text}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  )
}
