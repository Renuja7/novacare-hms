import { ArrowRight, LayoutDashboard, Menu, Search, X } from 'lucide-react'
import { useEffect, useId, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Button from '../../../components/Button'
import { ARROW_CLASSES, buttonClasses } from '../../../components/buttonClasses'
import Logo from '../../../components/Logo'
import Modal from '../../../components/Modal'
import { useActiveSection } from '../../../hooks/useActiveSection'
import { useAuth } from '../../../hooks/useAuth'
import { useScrolled } from '../../../hooks/useScrolled'
import { cn } from '../../../utils/cn'
import { dashboardPathFor } from '../../../utils/roles'
import { scrollToSection } from '../../../utils/scroll'
import { CONTAINER, SECTIONS } from './layout'

const SECTION_IDS = SECTIONS.map((section) => section.id)

/** Search dialog: finds doctors by name or specialization. */
function SearchDialog({ open, onClose }) {
  const navigate = useNavigate()
  const inputId = useId()

  const handleSubmit = (event) => {
    event.preventDefault()
    const query = new FormData(event.currentTarget).get('q')?.toString().trim() ?? ''
    onClose()
    navigate({ pathname: '/doctors', search: query ? `?q=${encodeURIComponent(query)}` : '' })
  }

  return (
    <Modal open={open} onClose={onClose} title="Search doctors">
      <form onSubmit={handleSubmit} className="space-y-4">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          Doctor name or specialization
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-brand-700" aria-hidden="true" />
          <input
            id={inputId}
            name="q"
            type="search"
            autoFocus
            maxLength={100}
            placeholder="e.g. Silva or cardiologist"
            className="min-h-12 w-full rounded-full border border-line bg-white pl-12 pr-4 text-base focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <Button type="submit" fullWidth>
          Search
          <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
        </Button>
      </form>
    </Modal>
  )
}

/**
 * Sticky navbar: transparent at the top, white/80 + blur + border after scrolling.
 * Links scroll smoothly; an emerald dot marks the section in view.
 */
export default function Navbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const scrolled = useScrolled()
  const onHome = pathname === '/'
  const activeSection = useActiveSection(SECTION_IDS, onHome)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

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

  const bookButton = (
    <Link to="/patient/book" className={buttonClasses()}>
      Book an Appointment
      <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
    </Link>
  )

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b transition-colors duration-200',
        scrolled ? 'border-line bg-white/80 backdrop-blur-lg' : 'border-transparent bg-transparent',
      )}
    >
      <div className={cn(CONTAINER, 'flex h-20 items-center justify-between gap-4')}>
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
                    'relative inline-flex min-h-11 items-center px-4 font-medium transition-colors duration-200',
                    isActive(id) ? 'text-brand-900' : 'text-muted hover:text-ink',
                  )}
                >
                  {label}
                  <span
                    className={cn(
                      'absolute bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-brand-500 transition-opacity duration-200',
                      isActive(id) ? 'opacity-100' : 'opacity-0',
                    )}
                    aria-hidden="true"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search doctors"
            className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-white/70 text-ink transition-colors duration-200 hover:border-brand-200 hover:bg-brand-50"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <Link to={dashboardPathFor(user.role)} className={buttonClasses()}>
                <LayoutDashboard className="size-5" aria-hidden="true" />
                My dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="inline-flex min-h-11 items-center px-3 font-semibold text-ink hover:text-brand-700">
                  Log in
                </Link>
                {bookButton}
              </>
            )}
          </div>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-brand-50 lg:hidden"
          >
            <Menu className="size-6" aria-hidden="true" />
          </button>
        </div>
      </div>

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      {menuOpen && (
        <MobileMenu user={user} isActive={isActive} onNavigate={goToSection} onClose={() => setMenuOpen(false)} />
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
        className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-surface shadow-xl motion-safe:animate-slide-in-right"
      >
        <div className="flex h-20 items-center justify-between border-b border-line px-5">
          <Logo onClick={onClose} />
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close menu"
            className="inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-brand-50"
          >
            <X className="size-6" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main mobile" className="flex-1 overflow-y-auto px-5 py-5">
          <ul className="space-y-1">
            {SECTIONS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(event) => onNavigate(event, id)}
                  className={cn(
                    'flex min-h-14 items-center justify-between rounded-2xl px-4 text-lg font-semibold',
                    isActive(id) ? 'bg-brand-100 text-brand-900' : 'text-ink hover:bg-white',
                  )}
                >
                  {label}
                  {isActive(id) && <span className="size-2 rounded-full bg-brand-500" aria-hidden="true" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3 border-t border-line p-5">
          {user ? (
            <Link to={dashboardPathFor(user.role)} onClick={onClose} className={buttonClasses({ size: 'lg', fullWidth: true })}>
              <LayoutDashboard className="size-5" aria-hidden="true" />
              My dashboard
            </Link>
          ) : (
            <>
              <Link to="/patient/book" onClick={onClose} className={buttonClasses({ size: 'lg', fullWidth: true })}>
                Book an Appointment
                <ArrowRight className={ARROW_CLASSES} aria-hidden="true" />
              </Link>
              <Link
                to="/login"
                onClick={onClose}
                className={buttonClasses({ variant: 'secondary', size: 'lg', fullWidth: true })}
              >
                Log in
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
