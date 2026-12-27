import type { MetadataRoute } from 'next'
import { getLiveProperties } from '@/lib/properties'
import { developments } from '@/lib/developments'
import { developmentIsPublished } from '@/lib/developmentTitle'
import { CITY_PAGES } from '@/lib/cityPages'

const SITE_URL = 'https://valeandmercer.co.uk'

// If you add a new blog article (a new directory under /app/blog/<slug>),
// add it to BLOG_POSTS below with its real publication date. Sitemap
// lastModified is used by Google to gauge freshness, do not fake it.
const BLOG_POSTS: Array<{ slug: string; published: string }> = [
  { slug: 'renting-out-property-east-london-landlord-guide', published: '2026-09-03' },
  { slug: 'london-new-homes-e14-docklands-2026',            published: '2026-09-02' },
  { slug: 'choosing-new-build-home-canary-wharf-2026',      published: '2026-09-01' },
  { slug: 'guide-to-renting-near-canary-wharf',             published: '2026-09-02' },
  { slug: 'how-to-value-property-before-selling', published: '2026-08-27' },
  { slug: 'canary-wharf-high-rise-vs-riverside-rents-valuations', published: '2026-08-26' },
  { slug: 'sustainable-new-homes-canary-wharf-investment',  published: '2026-08-26' },
  { slug: 'sustainable-features-new-homes-uk-canary-wharf', published: '2026-08-26' },
  { slug: 'canary-wharf-rental-value',                      published: '2026-08-26' },
  { slug: 'property-for-sale-royal-docks',                  published: '2026-08-26' },
  { slug: 'tips-for-buying-flats-in-canary-wharf', published: '2026-08-20' },
  { slug: 'landlord-checklist-preparing-to-let', published: '2026-07-08' },
  { slug: 'local-guide-renting-canary-wharf',    published: '2026-07-08' },
  { slug: 'london-rental-market-2026',           published: '2026-07-08' },
  { slug: 'renters-rights-act-london-2026',      published: '2026-07-08' },
  { slug: 'london-property-market-2025',         published: '2025-05-01' },
  { slug: 'student-lettings-london-guide',       published: '2025-03-01' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL + '/',           lastModified: now, changeFrequency: 'weekly',  priority: 1.0 },
    { url: SITE_URL + '/about',      lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: SITE_URL + '/let',        lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: SITE_URL + '/let/rentals', lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
    { url: SITE_URL + '/sell',       lastModified: now, changeFrequency: 'weekly',  priority: 0.9 },
    { url: SITE_URL + '/buy',        lastModified: now, changeFrequency: 'weekly',  priority: 0.8 },
    { url: SITE_URL + '/valuations', lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: SITE_URL + '/instant-valuation', lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: SITE_URL + '/fees',       lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: SITE_URL + '/register',          lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: SITE_URL + '/sales', lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: SITE_URL + '/blog',       lastModified: now, changeFrequency: 'weekly',  priority: 0.7 },
    // Legal pages: list the CANONICAL routes that return 200. The short
    // /privacy, /cookies and /terms paths 301-redirect here (see
    // next.config.ts), and a sitemap should never list redirecting URLs.
    { url: SITE_URL + '/privacy-notice',        lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: SITE_URL + '/cookie-policy',         lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: SITE_URL + '/complaints',            lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
    { url: SITE_URL + '/website-terms-of-use',  lastModified: now, changeFrequency: 'yearly',  priority: 0.3 },
  ]

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map(({ slug, published }) => ({
    url: SITE_URL + '/blog/' + slug,
    lastModified: new Date(published),
    changeFrequency: 'yearly' as const,
    priority: 0.6,
  }))

  // Live property detail pages (draft records are noindex, so excluded).
  const propertyRoutes: MetadataRoute.Sitemap = getLiveProperties().map(p => ({
    url: SITE_URL + '/property/' + p.slug,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // New-homes development detail pages (/buy/<slug>), every published
  // development gets a page (only a nameless, addressless stub is excluded).
  const developmentRoutes: MetadataRoute.Sitemap = developments.filter(developmentIsPublished).map(d => ({
    url: SITE_URL + '/buy/' + d.slug,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  // New-homes city pages (/new-homes/<city>).
  const cityRoutes: MetadataRoute.Sitemap = CITY_PAGES.map(c => ({
    url: SITE_URL + '/new-homes/' + c.slug,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [...staticRoutes, ...cityRoutes, ...propertyRoutes, ...developmentRoutes, ...blogRoutes]
}
