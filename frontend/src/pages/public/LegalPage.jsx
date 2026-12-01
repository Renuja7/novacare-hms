import { Navigate, useParams } from 'react-router-dom'
import SectionHeading from '../../components/SectionHeading'

const PAGES = {
  privacy: {
    title: 'Privacy policy',
    paragraphs: [
      'NovaCare is a portfolio project. It is not a real hospital and does not provide medical services.',
      'In the live demo (Demo Mode) all data you enter, such as accounts and bookings, is stored only in your own browser (localStorage). Nothing is sent to a server. You can delete it at any time with the "Reset demo data" button.',
      'When the full Spring Boot backend runs locally, data is stored in the local MySQL database of the person running it. Passwords are always stored as BCrypt hashes.',
    ],
  },
  terms: {
    title: 'Terms of use',
    paragraphs: [
      'NovaCare is a demo application built for learning and for a developer portfolio. Do not use it to book real medical appointments.',
      'Doctors, departments, reviews and statistics shown on this site are sample content.',
      'The source code is available on GitHub under the MIT License.',
    ],
  },
}

export default function LegalPage() {
  const { page } = useParams()
  const content = PAGES[page]
  if (!content) return <Navigate to="/" replace />

  return (
    <section className="mx-auto w-full max-w-3xl px-5 py-16 md:px-8 lg:py-24">
      <SectionHeading eyebrow="Legal" title={content.title} />
      <div className="mt-8 space-y-4 rounded-3xl border border-line bg-white p-6 text-lg text-ink shadow-soft sm:p-10">
        {content.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  )
}
