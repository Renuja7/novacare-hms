import { ArrowRight, ShieldCheck, Stethoscope, UserRound } from 'lucide-react'
import { DEMO_ACCOUNTS } from '../../api'
import Spinner from '../../components/Spinner'
import { cn } from '../../utils/cn'

const DETAILS = {
  ADMIN: { icon: ShieldCheck, label: 'Admin', text: 'Assign doctors, manage the hospital' },
  DOCTOR: { icon: Stethoscope, label: 'Doctor', text: 'Today’s appointments, confirm visits' },
  PATIENT: { icon: UserRound, label: 'Patient', text: 'Book and follow appointments' },
}

/** One-click login with the public demo accounts (shown in Demo Mode only). */
export default function DemoLoginButtons({ onLogin, loadingRole, disabled }) {
  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
        <p className="text-sm font-semibold text-muted">Try a demo account</p>
        <span className="h-px flex-1 bg-line" aria-hidden="true" />
      </div>
      <ul className="mt-4 grid gap-3">
        {DEMO_ACCOUNTS.map((account) => {
          const { icon: Icon, label, text } = DETAILS[account.role]
          const loading = loadingRole === account.role
          return (
            <li key={account.role}>
              <button
                type="button"
                onClick={() => onLogin(account)}
                disabled={disabled}
                aria-label={`Log in as demo ${label}`}
                className={cn(
                  'group flex min-h-14 w-full items-center gap-3 rounded-xl border border-line/70 bg-white px-4 py-2 text-left',
                  'transition duration-150 hover:border-brand-200 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60',
                )}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-ink">{label}</span>
                  <span className="block truncate text-sm text-muted">{text}</span>
                </span>
                {loading ? (
                  <Spinner size="sm" label={`Logging in as ${label}`} />
                ) : (
                  <ArrowRight
                    className="size-5 text-brand-700 transition-transform duration-150 motion-safe:group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
