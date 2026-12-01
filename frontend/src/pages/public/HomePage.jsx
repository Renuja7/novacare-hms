import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getDoctorSlots, getPublicDepartments, getPublicDoctors } from '../../api'
import { useAsync } from '../../hooks/useAsync'
import { todayIso } from '../../utils/date'
import { scrollToSection } from '../../utils/scroll'
import Contact from './landing/Contact'
import CtaBand from './landing/CtaBand'
import Departments from './landing/Departments'
import FeaturedDoctors from './landing/FeaturedDoctors'
import Hero from './landing/Hero'
import HowItWorks from './landing/HowItWorks'
import QuickSearch from './landing/QuickSearch'
import Testimonials from './landing/Testimonials'
import WhyUs from './landing/WhyUs'

const FEATURED_DOCTORS = 6

/** First free slot today for each doctor: { [doctorId]: "10:20" | null } */
async function loadTodayAvailability(doctorIds) {
  const today = todayIso()
  const entries = await Promise.all(
    doctorIds.map((id) =>
      getDoctorSlots(id, today)
        .then((result) => [id, result.slots[0] ?? null])
        .catch(() => [id, null]),
    ),
  )
  return Object.fromEntries(entries)
}

export default function HomePage() {
  const { hash } = useLocation()
  const departments = useAsync(() => getPublicDepartments({ size: 20 }), [])
  const doctors = useAsync(() => getPublicDoctors({ size: FEATURED_DOCTORS }), [])

  const doctorIds = doctors.data?.content.map((doctor) => doctor.id) ?? []
  const availability = useAsync(
    () => (doctorIds.length ? loadTodayAvailability(doctorIds) : Promise.resolve({})),
    [doctorIds],
  )

  // Earliest free slot today across the featured doctors, for the hero card
  const nextSlot = availability.data
    ? Object.values(availability.data).filter(Boolean).sort()[0] ?? null
    : null

  // Links like /#contact (from other pages) scroll to the section
  useEffect(() => {
    if (hash) scrollToSection(hash.slice(1))
  }, [hash])

  return (
    <>
      <Hero
        doctorCount={doctors.data?.totalElements}
        departmentCount={departments.data?.totalElements}
        nextSlot={nextSlot}
      />
      <QuickSearch departments={departments.data?.content} />
      <Departments
        departments={departments.data?.content}
        loading={departments.loading}
        error={departments.error}
        onRetry={departments.reload}
      />
      <FeaturedDoctors
        doctors={doctors.data?.content}
        availability={doctors.data ? availability.data : undefined}
        loading={doctors.loading}
        error={doctors.error}
        onRetry={doctors.reload}
      />
      <HowItWorks />
      <WhyUs />
      <Testimonials />
      <Contact />
      <CtaBand />
    </>
  )
}
