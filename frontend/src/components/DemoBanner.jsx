import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { isDemoMode, resetDemoData } from '../api'

/** Thin banner shown on every page in Demo Mode (GitHub Pages). */
export default function DemoBanner() {
  const [resetting, setResetting] = useState(false)

  if (!isDemoMode) return null

  const handleReset = async () => {
    setResetting(true)
    await resetDemoData()
    window.location.reload()
  }

  return (
    <div className="bg-brand-900 px-4 py-2 text-center text-sm text-brand-50">
      <span className="font-semibold">Demo Mode</span> - data is stored only in your browser. Run the full
      Spring Boot backend locally (see README).{' '}
      <button
        type="button"
        onClick={handleReset}
        disabled={resetting}
        className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold underline underline-offset-2 hover:bg-brand-700"
      >
        <RotateCcw className="size-3.5" aria-hidden="true" />
        {resetting ? 'Resetting...' : 'Reset demo data'}
      </button>
    </div>
  )
}
