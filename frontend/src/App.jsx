import { CalendarCheck, HeartPulse, Search, Stethoscope } from 'lucide-react'

// Static class names so Tailwind can detect them at build time.
const BRAND_SWATCHES = [
  { token: 'brand-50', className: 'bg-brand-50' },
  { token: 'brand-100', className: 'bg-brand-100' },
  { token: 'brand-200', className: 'bg-brand-200' },
  { token: 'brand-300', className: 'bg-brand-300' },
  { token: 'brand-400', className: 'bg-brand-400' },
  { token: 'brand-500', className: 'bg-brand-500' },
  { token: 'brand-600', className: 'bg-brand-600' },
  { token: 'brand-700', className: 'bg-brand-700' },
  { token: 'brand-800', className: 'bg-brand-800' },
  { token: 'brand-900', className: 'bg-brand-900' },
]

const NEUTRAL_SWATCHES = [
  { token: 'white', className: 'bg-white' },
  { token: 'surface', className: 'bg-surface' },
  { token: 'line', className: 'bg-line' },
  { token: 'muted', className: 'bg-muted' },
  { token: 'ink', className: 'bg-ink' },
]

function Swatch({ token, className }) {
  return (
    <div className="flex flex-col gap-2">
      <div className={`h-14 rounded-xl border border-line ${className}`} />
      <span className="text-sm font-medium text-muted">{token}</span>
    </div>
  )
}

function App() {
  return (
    <div className="min-h-dvh bg-surface">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-4 sm:px-6">
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white">
            <HeartPulse className="size-6" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold">
            NovaCare <span className="text-brand-700">HMS</span>
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
        <section className="rounded-2xl bg-brand-50 p-6 sm:p-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-900">
            <Stethoscope className="size-4" aria-hidden="true" />
            Design system preview
          </span>
          <h1 className="mt-4 text-3xl text-brand-900 sm:text-5xl">NovaCare HMS</h1>
          <p className="mt-3 max-w-xl text-muted">
            Book doctor appointments online. Light green and white theme, Plus Jakarta Sans font,
            built mobile-first for every screen size.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 font-semibold text-white transition-colors duration-150 hover:bg-brand-700"
            >
              <CalendarCheck className="size-5" aria-hidden="true" />
              Book appointment
            </button>
            <button
              type="button"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-brand-600 bg-white px-5 font-semibold text-brand-700 transition-colors duration-150 hover:bg-brand-50"
            >
              <Search className="size-5" aria-hidden="true" />
              Find a doctor
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-xl">Brand colours</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {BRAND_SWATCHES.map((swatch) => (
              <Swatch key={swatch.token} {...swatch} />
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-white p-6 shadow-sm">
          <h2 className="text-xl">Neutrals</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
            {NEUTRAL_SWATCHES.map((swatch) => (
              <Swatch key={swatch.token} {...swatch} />
            ))}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
