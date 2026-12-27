import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LettingsListings from '@/components/LettingsListings'
import ArrowButton from '@/components/ArrowButton'

const SITE_URL = 'https://valeandmercer.co.uk'

export const metadata: Metadata = {
  title: 'Rental Properties',
  description: 'Rental properties to let from Vale & Mercer across Canary Wharf, the Isle of Dogs, Canning Town and the Royal Docks. Browse the flats currently available now.',
  alternates: { canonical: '/let/rentals' },
}

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name: 'London Lettings', item: SITE_URL + '/let' },
    { '@type': 'ListItem', position: 3, name: 'Rental Properties', item: SITE_URL + '/let/rentals' },
  ],
}

export default function RentalsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <Navbar />
      <main>
        {/* Hero. Plain h1 (matching the /let hero) rather than stacked HeroLine,
            which concatenates words without spaces for SEO and screen readers. */}
        <section style={{ background: '#28231C', position: 'relative', overflow: 'hidden', padding: '160px 20px 96px' }}>
          <img
            src="/images/marsh-wall-2bed-4050/29.jpeg"
            alt="Canary Wharf residential tower, one of the East London buildings Vale & Mercer lets"
            loading="eager"
            fetchPriority="high"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
          />
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(40,35,28,0.78) 0%, rgba(40,35,28,0.62) 45%, rgba(40,35,28,0.85) 100%)' }} />

          <div style={{ position: 'relative', zIndex: 10, maxWidth: 1280, margin: '0 auto', width: '100%' }}>
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
                <div style={{ width: 32, height: 1, background: '#A0845C' }} />
                <span className="eyebrow" style={{ color: '#A0845C' }}>Lettings</span>
              </div>
              <h1 style={{ color: '#F2EFE9', marginBottom: 24, fontSize: 'clamp(34px, 5vw, 62px)', lineHeight: 1.08, textShadow: '0 4px 24px rgba(40,35,28,0.5)' }}>
                Rental properties{' '}
                <span style={{ color: '#A0845C', fontStyle: 'italic' }}>available now.</span>
              </h1>
              <p style={{ fontSize: 16, lineHeight: 2, color: 'rgba(242,239,233,0.96)', maxWidth: 480, textShadow: '0 2px 18px rgba(40,35,28,0.9)' }}>
                Homes to let across Canary Wharf, the Isle of Dogs, Canning Town and the Royal Docks.
              </p>
              <div style={{ marginTop: 32 }}>
                <ArrowButton href="/let" label="Landlord lettings" variant="outlined-light" />
              </div>
            </div>
          </div>
        </section>

        {/* The area-grouped grid of currently-available rentals (moved here from
            /let, which is now the landlord overview). */}
        <LettingsListings />
      </main>
      <Footer />
    </>
  )
}
