import { LogOut, Menu, MoreHorizontal, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import DemoBanner from '../components/DemoBanner'
import Logo from '../components/Logo'
import { useAuth } from '../hooks/useAuth'
import { cn } from '../utils/cn'
import { NAVIGATION } from '../utils/navigation'
import { ROLE_LABELS } from '../utils/roles'

/** Phones show at most 5 items in the bottom bar; the rest go into the "More" drawer. */
const BOTTOM_BAR_LIMIT = 5

function sideLinkClass({ isActive }) {
  return cn(
    'flex min-h-11 items-center gap-3 rounded-xl px-3 font-medium transition-colors duration-150',
    isActive ? 'bg-brand-100 text-brand-900' : 'text-muted hover:bg-brand-50 hover:text-ink',
  )
}

function SideNav({ items }) {
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={sideLinkClass}>
          <Icon className="size-5" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function UserBox({ user, onLogout }) {
  const initials = user.fullName
    .replace(/^Dr\.?\s+/i, '')
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="flex items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-900">
        {initials}
      </span>
      <div className="hidden min-w-0 sm:block">
        <p className="truncate text-sm font-semibold text-ink">{user.fullName}</p>
        <p className="text-sm text-muted">{ROLE_LABELS[user.role]}</p>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-muted hover:bg-brand-50 hover:text-ink"
      >
        <LogOut className="size-5" aria-hidden="true" />
        <span className="hidden sm:inline">Log out</span>
        <span className="sr-only sm:hidden">Log out</span>
      </button>
    </div>
  )
}

/**
 * Dashboard shell (docs/PROJECT-SPEC.md, section 7.1):
 * - phones (< 768px): top bar + bottom navigation bar
 * - tablets (768px+): top bar with a menu button that opens a drawer
 * - laptops (1024px+): fixed sidebar
 */
export default function DashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  // The drawer remembers the page it was opened on, so it closes by itself after navigating
  const [drawerOpenedOn, setDrawerOpenedOn] = useState(null)
  const drawerOpen = drawerOpenedOn === location.pathname
  const setDrawerOpen = (open) => setDrawerOpenedOn(open ? location.pathname : null)

  const items = NAVIGATION[user.role] ?? []
  const needsMore = items.length > BOTTOM_BAR_LIMIT
  const bottomItems = needsMore ? items.slice(0, BOTTOM_BAR_LIMIT - 1) : items
  const current = [...items]
    .sort((a, b) => b.to.length - a.to.length)
    .find((item) => (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)))

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-surface">
      <DemoBanner />

      {/* Laptop and up: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-white px-4 py-5 lg:flex">
        <Logo to="/" />
        <div className="mt-8 flex-1 overflow-y-auto">
          <SideNav items={items} />
        </div>
      </aside>

      {/* Tablet drawer (also used by the "More" button on phones) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-ink/40" aria-hidden="true" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white px-4 py-5 shadow-sm">
            <div className="flex items-center justify-between">
              <Logo to="/" />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="inline-flex size-11 items-center justify-center rounded-xl text-muted hover:bg-brand-50"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 flex-1 overflow-y-auto">
              <SideNav items={items} />
            </div>
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-line bg-white/80 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open menu"
                className="hidden size-11 items-center justify-center rounded-xl text-ink hover:bg-brand-50 md:inline-flex lg:hidden"
              >
                <Menu className="size-6" aria-hidden="true" />
              </button>
              <h1 className="truncate text-xl">{current?.label ?? 'Dashboard'}</h1>
            </div>
            <UserBox user={user} onLogout={handleLogout} />
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Phones: bottom navigation bar */}
      <nav
        aria-label="Dashboard mobile"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white md:hidden"
      >
        <ul className="flex">
          {bottomItems.map(({ to, label, short, icon: Icon, end }) => (
            <li key={to} className="flex-1">
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-16 flex-col items-center justify-center gap-1 text-sm font-medium',
                    isActive ? 'text-brand-700' : 'text-muted',
                  )
                }
              >
                <Icon className="size-5" aria-hidden="true" />
                <span aria-hidden="true">{short ?? label}</span>
                <span className="sr-only">{label}</span>
              </NavLink>
            </li>
          ))}
          {needsMore && (
            <li className="flex-1">
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="flex min-h-16 w-full flex-col items-center justify-center gap-1 text-sm font-medium text-muted"
              >
                <MoreHorizontal className="size-5" aria-hidden="true" />
                More
              </button>
            </li>
          )}
        </ul>
      </nav>
    </div>
  )
}
