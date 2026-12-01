import { Link } from 'react-router-dom'
import LogoMark from './LogoMark'

export default function Logo({ to = '/', onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="group inline-flex min-h-11 items-center gap-2.5 rounded-xl"
      aria-label="NovaCare home"
    >
      <LogoMark className="size-10 transition-transform duration-200 motion-safe:group-hover:-rotate-6" />
      <span className="text-xl font-extrabold tracking-tight text-ink">
        Nova<span className="text-brand-700">Care</span>
      </span>
    </Link>
  )
}
