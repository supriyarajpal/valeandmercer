import { Reveal } from '@/components/Reveal'
import EnquiryForm from '@/components/EnquiryForm'

// The city-page enquiry form, same shared sales field set, Web3Forms submission
// and spam protections as a development enquiry form (components/EnquiryForm).
// The "property" reference here is the city itself (title + slug) rather than a
// single development.

export default function CityEnquiry({ city, citySlug }: { city: string; citySlug: string }) {
  const area = `New Homes in ${city}`
  return (
    <section id="enquiry-form" style={{ background: 'var(--surface)', padding: 'var(--section-y) 0' }}>
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '0 var(--gutter)' }}>
        <Reveal y={24} amount={0.15}>
          <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Enquiry</p>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, color: 'var(--text)', fontSize: 'clamp(24px, 3.2vw, 38px)', lineHeight: 1.14, marginBottom: 24 }}>Register your interest</h2>
        </Reveal>
        <EnquiryForm variant="sales" propertyTitle={area} propertySlug={citySlug} />
      </div>
    </section>
  )
}
