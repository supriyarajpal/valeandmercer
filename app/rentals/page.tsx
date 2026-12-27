import type { Metadata } from 'next'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import LettingsListings from '@/components/LettingsListings'
import ArrowButton from '@/components/ArrowButton'

const SITE_URL = 'https://valeandmercer.co.uk'

export const metadata: Metadata = {
  title: 'Rental Properties',
  description: 'Rental properties to let from Vale & Mercer across Canary Wharf, the Isle of Dogs, Canning Town and the Royal Docks. Browse the flats currently available now.',
  alternates: { canonical: '/rentals' },
}

const breadcrumb = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
    { '@type': 'ListItem', position: 2, name: 'Rental Properties', item: SITE_URL + '/rentals' },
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
        {/* Compact dark hero. Deliberately short so the first row of listing
            cards is on the first screen (desktop and mobile). Top padding reads
            the navbar's published height (--nav-total-height) so it clears the
            fixed bar without over-reserving. The nav paints light-on-dark here
            because /rentals is in Navbar's darkHeroPages list. Plain h1 (not
            stacked HeroLine), which would concatenate words for SEO/screen
            readers. */}
        <section
          style={{
            background: '#28231C',
            position: 'relative',
            overflow: 'hidden',
            padding: 'calc(var(--nav-total-height, 84px) + clamp(18px, 3vw, 34px)) var(--gutter) clamp(26px, 4vw, 40px)',
          }}
        >
          {/* Hero photo via next/image: optimised, responsive and prioritised
              (it is the LCP element). sizes=100vw because it is full-bleed. */}
          <Image
            src="/images/marsh-wall-2bed-4050/29.jpeg"
            alt="Canary Wharf residential tower, one of the East London buildings Vale & Mercer lets"
            fill
            priority
            sizes="100vw"
            style={{ objectFit: 'cover', opacity: 0.4 }}
          />
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(40,35,28,0.72) 0%, rgba(40,35,28,0.58) 48%, rgba(40,35,28,0.82) 100%)' }} />

          <div style={{ position: 'relative', zIndex: 10, maxWidth: 1280, margin: '0 auto', width: '100%' }}>
            <div style={{ maxWidth: 640 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 'clamp(12px, 2vw, 18px)' }}>
                <div style={{ width: 32, height: 1, background: '#A0845C' }} />
                <span className="eyebrow" style={{ color: '#A0845C' }}>Lettings</span>
              </div>
              <h1 style={{ color: '#F2EFE9', marginBottom: 'clamp(10px, 1.6vw, 16px)', fontSize: 'clamp(28px, 4.6vw, 48px)', lineHeight: 1.1, textShadow: '0 4px 24px rgba(40,35,28,0.5)' }}>
                Rental properties{' '}
                <span style={{ color: '#A0845C', fontStyle: 'italic' }}>available now.</span>
              </h1>
              <p style={{ fontSize: 'clamp(14px, 1.6vw, 16px)', lineHeight: 1.75, color: 'rgba(242,239,233,0.94)', maxWidth: 460, textShadow: '0 2px 18px rgba(40,35,28,0.9)', margin: 0 }}>
                Homes to let across Canary Wharf, the Isle of Dogs, Canning Town and the Royal Docks.
              </p>
              <div style={{ marginTop: 'clamp(16px, 2.4vw, 24px)' }}>
                <ArrowButton href="/let" label="Landlord lettings" variant="outlined-light" />
              </div>
            </div>
          </div>
        </section>

        {/* The area-grouped grid of currently-available rentals. `tightTop`
            trims the gap above "Currently on the market" so the cards sit close
            under the shortened hero. */}
        <LettingsListings tightTop />
      </main>
      <Footer />
    </>
  )
}
