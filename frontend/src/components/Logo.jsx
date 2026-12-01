import { Link } from 'react-router-dom'
import LogoMark from './LogoMark'

export default function Logo({ to = '/', onClick, light = false }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group inline-flex min-h-11 items-center gap-2.5 rounded-full"
      aria-label="NovaCare home"
    >
      <LogoMark className="size-10 transition-transform duration-200 motion-safe:group-hover:-rotate-6" />
      <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-brand-900'}`}>
        NovaCare
      </span>
    </Link>
  )
}
