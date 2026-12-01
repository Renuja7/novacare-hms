import { CalendarCheck, LayoutDashboard, LogIn, Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { buttonClasses } from '../../../components/buttonClasses'
import Logo from '../../../components/Logo'
import { useActiveSection } from '../../../hooks/useActiveSection'
import { useAuth } from '../../../hooks/useAuth'
import { useScrolled } from '../../../hooks/useScrolled'
import { cn } from '../../../utils/cn'
import { dashboardPathFor } from '../../../utils/roles'
import { scrollToSection } from '../../../utils/scroll'
import { CONTAINER, SECTIONS } from './layout'

const SECTION_IDS = SECTIONS.map((section) => section.id)

/**
 * Sticky navbar: transparent at the top, white + blur + border after scrolling.
 * Links scroll smoothly to landing sections and highlight the section in view.
 */
export default function Navbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const scrolled = useScrolled()
  const onHome = pathname === '/'
  const activeSection = useActiveSection(SECTION_IDS, onHome)
  const [menuOpen, setMenuOpen] = useState(false)

  const goToSection = (event, id) => {
    event.preventDefault()
    setMenuOpen(false)
    if (onHome && scrollToSection(id)) {
      window.history.replaceState(null, '', `#${id}`)
    } else {
      navigate({ pathname: '/', hash: `#${id}` })
    }
  }

  const isActive = (id) => onHome && activeSection === id

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-colors duration-200',
        scrolled || menuOpen ? 'border-line/70 bg-white/80 backdrop-blur-lg' : 'border-transparent bg-transparent',
      )}
    >
      <div className={cn(CONTAINER, 'flex h-18 items-center justify-between gap-4')}>
        <Logo onClick={(event) => (onHome ? goToSection(event, 'home') : undefined)} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => goToSection(event, id)}
                  aria-current={isActive(id) ? 'true' : undefined}
                  className={cn(
                    'inline-flex min-h-11 items-center rounded-xl px-4 font-medium transition-colors duration-150',
                    isActive(id) ? 'bg-brand-50 text-brand-800' : 'text-muted hover:bg-white/80 hover:text-ink',
                  )}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {user ? (
            <Link to={dashboardPathFor(user.role)} className={buttonClasses()}>
              <LayoutDashboard className="size-5" aria-hidden="true" />
              My dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className={buttonClasses({ variant: 'ghost' })}>
                Log in
              </Link>
              <Link to="/patient/book" className={buttonClasses({ className: 'shadow-md shadow-brand-600/20' })}>
                Book appointment
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-brand-50 lg:hidden"
        >
          <Menu className="size-6" aria-hidden="true" />
        </button>
      </div>

      {menuOpen && (
        <MobileMenu
          user={user}
          isActive={isActive}
          onNavigate={goToSection}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </header>
  )
}

/** Full-height slide-in menu for phones and tablets with large tap targets. */
function MobileMenu({ user, isActive, onNavigate, onClose }) {
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-ink/30 motion-safe:animate-fade-in" aria-hidden="true" onClick={onClose} />
      <div
        id="mobile-menu"
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-white shadow-xl motion-safe:animate-slide-in-right"
      >
        <div className="flex h-18 items-center justify-between border-b border-line/70 px-4">
          <Logo onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex size-11 items-center justify-center rounded-xl text-ink hover:bg-brand-50"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main mobile" className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="space-y-1">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => onNavigate(event, id)}
                  className={cn(
                    'flex min-h-14 items-center rounded-2xl px-4 text-lg font-semibold',
                    isActive(id) ? 'bg-brand-50 text-brand-800' : 'text-ink hover:bg-surface',
                  )}
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-line/70 p-4">
          {user ? (
            <Link to={dashboardPathFor(user.role)} onClick={onClose} className={buttonClasses({ fullWidth: true })}>
              <LayoutDashboard className="size-5" aria-hidden="true" />
              My dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/patient/book"
                onClick={onClose}
                className={buttonClasses({ fullWidth: true, className: 'min-h-12' })}
              >
                <CalendarCheck className="size-5" aria-hidden="true" />
                Book appointment
              </Link>
              <Link
                to="/login"
                onClick={onClose}
                className={buttonClasses({ variant: 'secondary', fullWidth: true, className: 'min-h-12' })}
              >
                <LogIn className="size-5" aria-hidden="true" />
                Log in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
