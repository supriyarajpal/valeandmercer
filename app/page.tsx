import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Hero from '@/components/Hero'
import NewHomesSection from '@/components/NewHomesSection'
import { getNewHomesCards } from '@/lib/newHomesSection'
import AreasWeCover from '@/components/AreasWeCover'
import BuyingSection from '@/components/BuyingSection'
import ValuationStrip from '@/components/ValuationStrip'
import AboutStrip from '@/components/AboutStrip'
import AccreditationsStrip from '@/components/AccreditationsStrip'
import ClientReviews from '@/components/ClientReviews'
import BlogSection from '@/components/BlogSection'
import GetInTouch from '@/components/GetInTouch'
import Footer from '@/components/Footer'

export const metadata: Metadata = {
  // `absolute` opts out of the root layout's "%s | Vale & Mercer" template.
  // Without it this already-branded title would render as
  // "Vale & Mercer | London Residential Property Agency | Vale & Mercer".
  title: { absolute: 'Vale & Mercer | London Residential Property Agency' },
  description: 'London lettings, sales and valuations from Vale & Mercer, an independent London estate agency for lettings, new homes and student lets.',
  alternates: { canonical: '/' },
}

// WebSite schema exposes a SearchAction to Google's rich results / sitelinks
// searchbox. Only real facts, no invented values.
const webSiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://valeandmercer.co.uk/#website',
  url: 'https://valeandmercer.co.uk',
  name: 'Vale & Mercer',
  publisher: { '@id': 'https://valeandmercer.co.uk/#organization' },
}

export default function Home() {
  const newHomesCards = getNewHomesCards()
  return (
    <main>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webSiteJsonLd) }}
      />
      <Navbar />
      <Hero />
      <NewHomesSection cards={newHomesCards} />
      <AreasWeCover />
      <BuyingSection />
      <ValuationStrip />
      <AboutStrip />
      <AccreditationsStrip />
      <ClientReviews />
      <BlogSection />
      <GetInTouch />
      <Footer />
    </main>
  )
}
