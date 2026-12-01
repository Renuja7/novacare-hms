import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getDoctorSlots, getPublicDepartments, getPublicDoctors } from '../../api'
import { useAsync } from '../../hooks/useAsync'
import { toIsoDate } from '../../utils/date'
import { scrollToSection } from '../../utils/scroll'
import BookingBand from './landing/BookingBand'
import Contact from './landing/Contact'
import Doctors from './landing/Doctors'
import Emergency from './landing/Emergency'
import Facilities from './landing/Facilities'
import Hero from './landing/Hero'
import QuickBooking from './landing/QuickBooking'
import Services from './landing/Services'
import Testimonials from './landing/Testimonials'

const SEARCH_DAYS = 7

/**
 * The earliest free slot among the first doctors, today or in the next days.
 * Used by the hero's "Your next appointment" card.
 */
async function findNextAppointment(doctors) {
  for (let offset = 0; offset < SEARCH_DAYS; offset++) {
    const day = new Date()
    day.setDate(day.getDate() + offset)
    const date = toIsoDate(day)
    const results = await Promise.all(
      doctors.map((doctor) =>
        getDoctorSlots(doctor.id, date)
          .then((result) => ({ doctor, time: result.slots[0] }))
          .catch(() => ({ doctor, time: undefined })),
      ),
    )
    const first = results.filter((result) => result.time).sort((a, b) => a.time.localeCompare(b.time))[0]
    if (first) return { doctor: first.doctor, date, time: first.time }
  }
  return null
}

export default function HomePage() {
  const { hash } = useLocation()
  const departments = useAsync(() => getPublicDepartments({ size: 20 }), [])
  const featured = useAsync(() => getPublicDoctors({ size: 4 }), [])
  const featuredIds = featured.data?.content.map((doctor) => doctor.id) ?? null
  const next = useAsync(
    () => (featured.data?.content.length ? findNextAppointment(featured.data.content) : Promise.resolve(null)),
    [featuredIds],
  )

  // Links like /#contact (from other pages) scroll to the section
  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1))
  }, [hash])

  return (
    <>
      <Hero nextAppointment={next.data} />
      <QuickBooking departments={departments.data?.content} />
      <Services
        departments={departments.data?.content}
        loading={departments.loading}
        error={departments.error}
        onRetry={departments.reload}
      />
      <Doctors departments={departments.data?.content} />
      <BookingBand />
      <Facilities />
      <Testimonials />
      <Emergency />
      <Contact />
    </>
  )
}
