// Shared client-side analytics event helper for enquiry form submissions.
//
// There was previously no per-submission event anywhere on the site, only the
// site-wide GA4/Meta Pixel PageView fired once in app/layout.tsx. This adds a
// single "generate_lead" event (the standard GA4 lead event name) plus the
// equivalent Meta Pixel "Lead" event, fired only after Web3Forms confirms the
// submission succeeded. Safe to call from anywhere; no-ops if the trackers
// have not loaded (e.g. consent not yet given, or running outside the browser).

export type EnquiryFormType =
  | 'New Homes Enquiry'
  | 'Lettings Enquiry'
  | 'New Homes Enquiry: City'
  | 'General Enquiry'
  | 'Valuation Request'

export function trackEnquirySubmitted(formType: EnquiryFormType, propertyRef: string) {
  if (typeof window === 'undefined') return
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
  w.gtag?.('event', 'generate_lead', {
    form_type: formType,
    property_ref: propertyRef,
  })
  w.fbq?.('track', 'Lead', {
    content_name: propertyRef,
    content_category: formType,
  })
}
