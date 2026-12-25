import type { Metadata } from 'next'
import PropertyGraph from '@/components/PropertyGraph'
import { buildGraphData } from '@/lib/graphData'

// Standalone full-screen page: no navbar, footer or sitemap entry (by design).
// The graph is built on the server from the same sources the /buy and /property
// pages use (lib/developments, lib/developmentDisplay, lib/properties), so a
// property change flows into the graph on the next build. Like those pages it
// is statically rendered (no revalidate), so ISR behaviour stays consistent.

export const metadata: Metadata = {
  title: 'Portfolio Map',
  description: 'An interactive 3D map of the Vale & Mercer portfolio: new homes by city and lettings.',
  alternates: { canonical: '/graph' },
  // Internal visualisation, kept out of search results (and out of the
  // sitemap). Not crawl-blocked in robots.txt so engines can see this
  // noindex if they reach the page via a link.
  robots: { index: false, follow: true },
}

export default function GraphPage() {
  const data = buildGraphData()
  return (
    <>
      <h1 style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>
        Vale & Mercer portfolio map
      </h1>
      <PropertyGraph data={data} />
    </>
  )
}
