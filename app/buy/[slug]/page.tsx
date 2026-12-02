import fs from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import DevelopmentDetail from '@/components/DevelopmentDetail'
import type { DevelopmentCardData } from '@/components/DevelopmentsListing'
import { SUPPRESS_COMPLETION } from '@/lib/developmentDisplay'
import { developments, getDevelopmentBySlug } from '@/lib/developments'
import { getDevelopmentAssets, developmentHeroImage, developmentHasPhotos } from '@/lib/developmentAssets'
import { developmentIsPublished, developmentTitle, developmentHeading, developmentUnitTypes } from '@/lib/developmentTitle'
import { getHeroSlideImages, getHeroStreetName, getHeroPricingLines } from '@/lib/developmentHeroData'
import { getHeadlinePrice } from '@/lib/price'

const SITE_URL = 'https://valeandmercer.co.uk'

// Pre-render a detail page for every published development. Only a development
// with no title at all (no displayName, no address, no name) gets no page.
export function generateStaticParams() {
  return developments.filter(developmentIsPublished).map(d => ({ slug: d.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const dev = getDevelopmentBySlug(slug)
  if (!dev || !developmentIsPublished(dev)) return { title: 'Development not found' }

  const title = developmentTitle(dev)
  const where = dev.locality ? ` in ${dev.locality}` : ''
  // description/headline are prose, never a stated price (no property's data
  // states one there), so there is nothing to collapse to the single headline
  // price here; the on-page headline price itself uses getHeadlinePrice.
  const desc = (dev.description || dev.headline || `New homes${where} from Vale and Mercer.`).slice(0, 180)
  // Prefer the reordered data.json gallery lead image over the raw manifest
  // first image. Under the current photo-order convention the gallery leads with
  // an interior (a living space or bedroom), so the social-share card leads with
  // a room shot rather than, e.g., a bare exterior.
  const hero = dev.gallery?.[0] ?? developmentHeroImage(slug)

  return {
    title: `${title} · New Homes`,
    description: desc,
    alternates: { canonical: `/buy/${slug}` },
    openGraph: {
      title: `${title} | Vale and Mercer`,
      description: desc,
      url: `${SITE_URL}/buy/${slug}`,
      type: 'website',
      images: [{ url: SITE_URL + hero, alt: title }],
    },
  }
}

// Up to two "similar" developments (published only): prefer the same locality,
// then fill from the rest, preserving order.
function similarFor(slug: string, locality?: string): DevelopmentCardData[] {
  const others = developments.filter(d => d.slug !== slug && developmentIsPublished(d))
  const sameCity = locality ? others.filter(d => d.locality === locality) : []
  const rest = others.filter(d => !sameCity.includes(d))
  return [...sameCity, ...rest].slice(0, 2).map(d => {
    const base = getDevelopmentAssets(d.slug)
    const gallery = d.gallery && d.gallery.length > 0 ? d.gallery : base.images
    return {
      slug: d.slug,
      title: developmentHeading(d),
      unitSummary: developmentUnitTypes(d) ?? undefined,
      // One headline price only, computed here (server side) so the raw per
      // unit type breakdown is never serialised into this client card's props.
      price: getHeadlinePrice(d.price),
      // Prefer a published data.json gallery; fall back to the asset manifest.
      heroImage: gallery[0] ?? developmentHeroImage(d.slug),
      hasPhotos: gallery.length > 0 || developmentHasPhotos(d.slug),
      images: gallery,
    }
  })
}

export default async function DevelopmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const dev = getDevelopmentBySlug(slug)
  // Not published → no page (matches the exclusion from the listing grid).
  if (!dev || !developmentIsPublished(dev)) notFound()

  const title = developmentTitle(dev)
  // Brochure download was removed site-wide. The path stays recorded in the
  // asset manifest for internal reference, but is stripped here so it is neither
  // rendered nor shipped in the client hydration payload.
  //
  // Gallery images: a published data.json `gallery` (from publish-gallery.sh) is
  // authoritative when present; otherwise fall back to the asset manifest.
  const base = getDevelopmentAssets(slug)
  const images = dev.gallery && dev.gallery.length > 0 ? dev.gallery : base.images
  // Floor plans: a data.json `floorplans` array (multi-plan) is authoritative when
  // present; otherwise fall back to the single manifest plan (already an array).
  const floorplans = dev.floorplans && dev.floorplans.length > 0 ? dev.floorplans : base.floorplans
  const assets = { ...base, images, floorplans, brochure: null }
  const similar = similarFor(slug, dev.locality)

  // A property with a video (public/videos/<slug>.mp4) gets a full-bleed autoplay
  // video hero instead of the static image hero; everything below it (incl. the
  // scroll gallery) is unchanged. Presence is checked on disk at build time.
  const videoSrc = fs.existsSync(path.join(process.cwd(), 'public', 'videos', `${slug}.mp4`))
    ? `/videos/${slug}.mp4`
    : null

  // Build the prop handed to the client, stripping fields that must not appear
  // in the output (data.json itself is untouched):
  //   • `developer`: not rendered anywhere on /buy (per spec), so it's also
  //     kept out of the client hydration payload.
  //   • `unitMix`: a per unit type price table (e.g. "Studio" / "From
  //     £425,000", "1 bed" / "From £560,000"). Nothing renders it, but it is
  //     never shipped to the client either, for every property, so the raw
  //     per unit type prices it carries can't end up in the page's own HTML.
  //     data.json keeps the field; only this display payload omits it.
  //   • `price`: collapsed here to the single headline figure, so the raw per
  //     unit type breakdown is never serialised into the client payload either
  //     (not just hidden from the rendered text).
  const safeDev = {
    ...dev,
    developer: undefined,
    name: undefined,
    price: getHeadlinePrice(dev.price),
    unitMix: undefined,
    // Completion date is disputed across this development's documents: hide it
    // from the payload too (see SUPPRESS_COMPLETION for the conflicting values).
    ...(SUPPRESS_COMPLETION.has(slug) ? { completion: undefined } : {}),
  }

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: 'New Homes in London', item: SITE_URL + '/buy' },
      { '@type': 'ListItem', position: 3, name: title, item: `${SITE_URL}/buy/${slug}` },
    ],
  }

  const heroSlides = getHeroSlideImages(slug, assets.images)
  const heroTitleLeft = getHeroStreetName(slug, dev)
  const heroPricingLines = getHeroPricingLines(slug, dev)

  return (
    <>
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
      <Navbar />
      <DevelopmentDetail
        development={safeDev}
        title={title}
        assets={assets}
        similar={similar}
        videoSrc={videoSrc}
        heroSlides={heroSlides}
        heroTitleLeft={heroTitleLeft}
        heroPricingLines={heroPricingLines}
      />
      <Footer />
    </>
  )
}
