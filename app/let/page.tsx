import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LettingsListings from '@/components/LettingsListings'
import RentReviewForm from '@/components/RentReviewForm'
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal'

const SITE_URL = 'https://valeandmercer.co.uk'

export const metadata: Metadata = {
  title: 'London Lettings',
  description: 'A free rent review from Vale & Mercer, letting and management across Canary Wharf, the Isle of Dogs, Canning Town and the Royal Docks. One call, a written figure, the comparables behind it.',
  alternates: { canonical: '/let' },
}

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name: 'London Lettings', item: SITE_URL + '/let' },
  ],
}

const CREDENTIALS = 'Member of the Property Redress Scheme. Client money protected by Propertymark. Supervised by HMRC for anti-money-laundering.'

const valueProps: { title: string; body: string }[] = [
  { title: 'One dedicated point of contact', body: 'The person who values your flat is the person who lets it and answers your call.' },
  { title: 'The rent that finds a tenant', body: 'We show you the lets we base it on. An asking rent set too high costs more in empty weeks than it gains.' },
  { title: 'Tenants referenced properly', body: 'Credit, income, employer and previous landlord, plus Right to Rent checks, before you are asked to decide.' },
  { title: 'The rules, handled', body: 'Certificates, deposit protection and the current tenancy rules tracked for you.' },
]

const fees: string[] = [
  "Tenant find: 7% of the first year's rent plus VAT (8.4% including VAT).",
  'Rent collection: tenant find, then 7% of monthly rent plus VAT (8.4% including VAT).',
  'Full management: tenant find, then 10% of monthly rent plus VAT (12% including VAT).',
]

const faqs: { q: string; a: string }[] = [
  { q: 'What if I already have an agent?', a: 'Tell us when your agreement ends and we will give you a second view of the rent now.' },
  { q: 'How long does a let take?', a: 'We tell you what similar flats nearby took, and why.' },
]

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(f => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
}

export default function LetPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <Navbar />
      <main>
        {/* Hero, headline + sub-line on the left, the short rent-review form on
            the right ("the first screen"), with our professional credentials
            beside it. */}
        <section style={{ background: '#28231C', position: 'relative', overflow: 'hidden', padding: '160px 20px 96px' }}>
          <img
            src="/images/marsh-wall-2bed-4050/29.jpeg"
            alt="Canary Wharf residential tower, one of the East London buildings Vale & Mercer lets"
            loading="eager"
            fetchPriority="high"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
          />
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(40,35,28,0.78) 0%, rgba(40,35,28,0.62) 45%, rgba(40,35,28,0.85) 100%)' }} />

          <div style={{ position: 'relative', zIndex: 10, maxWidth: 1280, margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'clamp(40px, 5vw, 80px)', alignItems: 'center' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
                <div style={{ width: 32, height: 1, background: '#A0845C' }} />
                <span className="eyebrow" style={{ color: '#A0845C' }}>Lettings</span>
              </div>
              <h1 style={{ color: '#F2EFE9', marginBottom: 24, fontSize: 'clamp(34px, 5vw, 62px)', lineHeight: 1.08, textShadow: '0 4px 24px rgba(40,35,28,0.5)' }}>
                Is your rent right?{' '}
                <span style={{ color: '#A0845C', fontStyle: 'italic' }}>Find out what your flat would let for today.</span>
              </h1>
              <p style={{ fontSize: 16, lineHeight: 2, color: 'rgba(242,239,233,0.96)', maxWidth: 480, textShadow: '0 2px 18px rgba(40,35,28,0.9)' }}>
                Lettings and management across Canary Wharf, the Isle of Dogs, Canning Town and the Royal Docks.
              </p>
            </div>

            <div>
              <RentReviewForm instanceId="let-hero" />
              <p style={{ fontSize: 11, lineHeight: 1.85, color: 'rgba(242,239,233,0.78)', marginTop: 18, maxWidth: 420 }}>
                {CREDENTIALS}
              </p>
            </div>
          </div>
        </section>

        {/* Available-now grid of the currently-shown rentals (filtered to
            `visibleOnLet` listings). Kept so renters can still browse live
            stock on the lettings page. */}
        <LettingsListings />

        {/* Why landlords choose us, replaces the older service/referencing copy. */}
        <section style={{ background: 'var(--surface)', padding: 'var(--section-y) var(--gutter)' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <Reveal y={28} amount={0.2}>
              <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>For Landlords</p>
              <h2 style={{ color: 'var(--text)', marginBottom: 48, maxWidth: 640 }}>
                Let with people who <span style={{ color: '#A0845C', fontStyle: 'italic' }}>know your building</span>
              </h2>
            </Reveal>
            <Stagger as="div" stagger={0.1} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 1, background: 'var(--border-strong)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
              {valueProps.map(v => (
                <StaggerItem key={v.title} as="div">
                  <div style={{ background: 'var(--surface)', padding: '40px 28px', height: '100%' }}>
                    <div style={{ width: 22, height: 1, background: '#A0845C', marginBottom: 18 }} />
                    <h3 style={{ fontSize: 20, color: 'var(--text)', marginBottom: 12 }}>{v.title}</h3>
                    <p style={{ fontSize: 14, lineHeight: 1.95, color: 'var(--text-muted)', margin: 0 }}>{v.body}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* Fees, headline figures with the full breakdown on /fees. */}
        <section style={{ background: 'var(--surface)', padding: '0 var(--gutter) var(--section-y)' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto' }}>
            <Reveal y={28} amount={0.2}>
              <div style={{ maxWidth: 760 }}>
                <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Fees</p>
                <h2 style={{ color: 'var(--text)', marginBottom: 32 }}>
                  Clear <span style={{ color: '#A0845C', fontStyle: 'italic' }}>fees</span>
                </h2>
                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 28px', display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {fees.map(f => (
                    <li key={f} style={{ display: 'flex', gap: 14, fontSize: 15, lineHeight: 1.85, color: 'var(--text)' }}>
                      <span aria-hidden style={{ width: 16, height: 1, background: '#A0845C', flexShrink: 0, marginTop: 14 }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/fees" className="link-underline" style={{ fontSize: 12, letterSpacing: '0.04em', color: '#A0845C' }}>
                  See everything that is included <span aria-hidden>→</span>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ. */}
        <section style={{ background: 'var(--surface)', padding: '0 var(--gutter) var(--section-y)' }}>
          <div style={{ maxWidth: 760, margin: '0 auto' }}>
            <Reveal y={28} amount={0.2}>
              <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Questions</p>
              <h2 style={{ color: 'var(--text)', marginBottom: 40 }}>
                Good to <span style={{ color: '#A0845C', fontStyle: 'italic' }}>know</span>
              </h2>
            </Reveal>
            <Stagger as="div" stagger={0.1} style={{ display: 'flex', flexDirection: 'column' }}>
              {faqs.map(f => (
                <StaggerItem key={f.q} as="div">
                  <div style={{ borderTop: '0.5px solid var(--border)', padding: '26px 0' }}>
                    <h3 style={{ fontSize: 18, color: 'var(--text)', marginBottom: 10 }}>{f.q}</h3>
                    <p style={{ fontSize: 15, lineHeight: 1.9, color: 'var(--text-muted)', margin: 0 }}>{f.a}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        {/* Short form again at the foot of the page. */}
        <section style={{ background: '#28231C', padding: 'var(--section-y) var(--gutter)' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'clamp(40px, 5vw, 80px)', alignItems: 'center' }}>
            <div>
              <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Free Rent Review</p>
              <h2 style={{ color: '#F2EFE9', marginBottom: 20, maxWidth: 440 }}>
                One call, a <span style={{ color: '#A0845C', fontStyle: 'italic' }}>written figure</span>, the comparables behind it.
              </h2>
              <p style={{ fontSize: 11, lineHeight: 1.85, color: 'rgba(242,239,233,0.78)', maxWidth: 420 }}>
                {CREDENTIALS}
              </p>
            </div>
            <RentReviewForm instanceId="let-foot" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
