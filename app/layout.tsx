import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'
import MotionProvider from '@/components/MotionProvider'
import './globals.css'

const SITE_URL = 'https://valeandmercer.co.uk'
// Meta (Facebook) Pixel ID. Not sensitive, handled like the Web3Forms key.
const META_PIXEL_ID = '1051400940780137'
// Google Analytics 4 Measurement ID. Single source of truth, referenced by
// both the gtag loader and the config call below so it's rotated in one place.
const GA4_ID = 'G-8G3390QJ82'
const OG_IMAGE = 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200&h=630&fit=crop&q=85'
const DESCRIPTION = 'London lettings, sales and property valuations. Independent London estate agency for residential lettings, new homes, and student lets. Personal service and honest advice from Vale & Mercer.'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Vale & Mercer | London Residential Property Agency',
    template: '%s | Vale & Mercer',
  },
  description: DESCRIPTION,
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: SITE_URL,
    siteName: 'Vale & Mercer',
    title: 'Vale & Mercer | London Residential Property Agency',
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: 'Vale & Mercer, London residential property agency' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vale & Mercer | London Residential Property Agency',
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  alternates: { canonical: SITE_URL },
  robots: { index: true, follow: true },
}

// One RealEstateAgent record for the whole site so every page carries
// the entity graph, Google prefers a single specific type over
// duplicated Organization + RealEstateAgent. Facts only: all fields
// below are verifiable from Footer / Companies House / Property Redress.
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': SITE_URL + '/#organization',
  name: 'Vale & Mercer Ltd',
  alternateName: 'Vale & Mercer',
  url: SITE_URL,
  logo: SITE_URL + '/icon.png',
  email: 'info@valeandmercer.co.uk',
  description: 'London residential property agency offering lettings, new homes, and student lets.',
  areaServed: { '@type': 'City', name: 'London' },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '124 City Road',
    addressLocality: 'London',
    postalCode: 'EC1V 2NX',
    addressCountry: 'GB',
  },
  identifier: [
    { '@type': 'PropertyValue', propertyID: 'CompanyNumber', value: '17212434' },
    { '@type': 'PropertyValue', propertyID: 'ICO', value: 'ZC155397' },
    { '@type': 'PropertyValue', propertyID: 'PropertyRedressScheme', value: 'PRS058796' },
  ],
  memberOf: { '@type': 'Organization', name: 'Property Redress Scheme', url: 'https://www.propertyredress.co.uk' },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Tag Manager */}
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-N2NRH27H');`,
          }}
        />
        {/* End Google Tag Manager */}
        {/* Google Tag Manager, Rex Reach retargeting (separate container). Loaded
            like the primary GTM above: a next/script with id "gtm-rex" and the
            beforeInteractive strategy, so it is injected into <head> server side
            and runs early on every route. It shares the one dataLayer (the
            `w[l]=w[l]||[]` guard reuses it, never re-inits), the standard way to
            run two GTM containers side by side. */}
        <Script
          id="gtm-rex"
          strategy="beforeInteractive"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-PVCS2CVP');`,
          }}
        />
        {/* End Google Tag Manager, Rex Reach */}
        {/* Theme bootstrap, runs synchronously BEFORE first paint so the
            correct light/dark palette is applied with no flash. Reads the
            saved choice, falling back to the OS preference. Kept as a tiny
            raw inline script (not next/script) precisely so it executes
            ahead of paint; ThemeToggle takes over interactively. */}
        <script
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.dataset.theme=t;}catch(e){}})();`,
          }}
        />
        {/* `afterInteractive` so a slow / blocked Cookiebot CDN (corp
            firewalls, strict ad blockers, restricted regions) can't hang
            page hydration. The consent banner still appears moments after
            paint, and `data-blockingmode="auto"` keeps tracker gating. */}
        <Script
          id="Cookiebot"
          src="https://consent.cookiebot.com/uc.js"
          data-cbid="83316c47-05e4-4cd6-b5bc-7126635c5cc5"
          data-blockingmode="auto"
          strategy="afterInteractive"
        />
        {/* Meta (Facebook) Pixel, `afterInteractive` so the tracker loads
            after hydration and never blocks initial paint. Fires a PageView
            on every route because it lives in the root layout. */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${META_PIXEL_ID}');
            fbq('track', 'PageView');
          `}
        </Script>
        {/* Google Analytics 4, same `afterInteractive` strategy as the Meta
            Pixel above so it loads after hydration without blocking paint. The
            gtag loader and the config call share GA4_ID; `gtag('config', …)`
            sends one page_view per load, and route changes are auto-tracked by
            GA4's enhanced measurement, so it fires once per page. */}
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
          strategy="afterInteractive"
        />
        <Script id="ga4-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA4_ID}');
          `}
        </Script>
        {/* Trustpilot widget bootstrap. Loaded once here with `lazyOnload` so it
            never blocks paint; the TrustpilotWidget component (in the footer)
            calls window.Trustpilot.loadFromElement once this has run. Like the
            Meta Pixel and GA4 scripts above, Cookiebot (data-blockingmode="auto")
            governs its consent gating. */}
        <Script
          src="https://widget.trustpilot.com/bootstrap/v5/tp.widget.bootstrap.min.js"
          strategy="lazyOnload"
        />
      </head>
      <body>
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-N2NRH27H"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}
        {/* Google Tag Manager, Rex Reach retargeting (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-PVCS2CVP"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {/* End Google Tag Manager, Rex Reach (noscript) */}
        {/* Meta Pixel fallback for browsers with JavaScript disabled. */}
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
            alt=""
          />
        </noscript>
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <MotionProvider>{children}</MotionProvider>
        <Analytics />
      </body>
    </html>
  )
}
