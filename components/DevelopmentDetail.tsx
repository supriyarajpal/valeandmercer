'use client'
import { useState } from 'react'
import { Reveal } from '@/components/Reveal'
import DevelopmentHeroSlideshow from '@/components/DevelopmentHeroSlideshow'
import DevelopmentStory from '@/components/DevelopmentStory'
import DevelopmentGalleryButton from '@/components/DevelopmentGalleryButton'
import DevelopmentEnquiryActions from '@/components/DevelopmentEnquiryActions'
import { DevelopmentCard, type DevelopmentCardData } from '@/components/DevelopmentsListing'
import { submitToWeb3Forms } from '@/lib/web3forms'
import { useFormGuard } from '@/lib/formGuard'
import type { Development, SpecSection, LocationCta, FaqItem } from '@/lib/developments'
import type { DevelopmentAssets } from '@/lib/developmentAssets'
import { SUPPRESS_COMPLETION } from '@/lib/developmentDisplay'
import { getHeroSlideImages, getHeroStreetName, getHeroPricingLines } from '@/lib/developmentHeroData'
import { getHeadlinePrice } from '@/lib/price'

// Single-column development detail page. Enquiry is a full-width section in the
// main flow (no sticky side card). The page title is the address-based title
// (street, city · unit type) passed in from the server. Every surface reads
// from the theme tokens; the only dark elements are the deliberate brand
// accents (enquiry panel, pull-quote tile, CTA banner). The developer field is
// intentionally not rendered anywhere (value stays in data.json).

export default function DevelopmentDetail({
  development,
  title,
  assets,
  similar,
  videoSrc,
  heroSlides,
  heroTitleLeft,
  heroPricingLines,
}: {
  development: Development
  title: string
  assets: DevelopmentAssets
  similar: DevelopmentCardData[]
  videoSrc?: string | null
  heroSlides?: string[]
  heroTitleLeft?: string
  heroPricingLines?: string[]
}) {
  const d = development
  const hasStation = !!(d.nearestStation && d.nearestStation.name)
  const hasLocation = !!(d.locationNotes || hasStation || d.locationCta)

  const slides = heroSlides && heroSlides.length > 0 ? heroSlides : getHeroSlideImages(d.slug, assets.images)
  const leftTitle = heroTitleLeft || getHeroStreetName(d.slug, d)
  const pricing = heroPricingLines && heroPricingLines.length > 0 ? heroPricingLines : getHeroPricingLines(d.slug, d)

  return (
    <main style={{ background: 'var(--surface)', paddingBottom: 'var(--section-y)' }}>
      {/* 1, Full-bleed hero slideshow: auto-advancing photos crossfading every ~4-5s
          on a continuous loop with two-sided overlay:
          Left: Street name (or city exception). Right: Starting prices / register interest. */}
      <DevelopmentHeroSlideshow
        images={slides}
        alt={title}
        titleLeft={leftTitle}
        pricingLines={pricing}
      />

      {/* 2, Gallery entry point: no inline preview or carousel in the page
          flow, just a "View gallery" button that opens the shared full-screen
          lightbox with every image. (The old inline single-image carousel with
          arrows / counter / blurred side backdrop was removed.) */}
      {assets.images.length > 0 && (
        <DevelopmentGalleryButton images={assets.images} name={title} />
      )}

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '0 var(--gutter)' }}>
        {/* 2, ENTRY POINT (below the hero): street-address title, price, badges */}
        <Reveal y={24} amount={0.2}>
          <header style={{ paddingTop: 'clamp(48px, 7vw, 88px)', maxWidth: 900 }}>
            <h1 style={{ color: 'var(--text)', fontSize: 'clamp(30px, 4.4vw, 50px)', lineHeight: 1.08, marginBottom: 20 }}>{title}</h1>
            {/* One headline price, "From £X" rounded down to the nearest £1,000,
                or "Register your interest"; no per unit type price band (see
                lib/price.ts). Always shown, so a property keeps one or the
                other even with no stated price. */}
            <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 'clamp(24px, 3.4vw, 36px)', color: 'var(--text)', letterSpacing: '-0.01em', marginBottom: 20 }}>{getHeadlinePrice(d.price)}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {d.tenure && <Badge tone="gold">{d.tenure}</Badge>}
              <Badge tone="outline">New Listing</Badge>
            </div>
          </header>
        </Reveal>

        {/* 3, Description: plain flowing text, no images mixed in. */}
        <DevelopmentStory headline={d.headline} text={d.description} />

        {/* 6, Collapsible property information (developer NOT rendered) */}
        <PropertyInformation development={d} />

        {/* 7, Quick links */}
        <QuickLinks />

        {/* 8, Share row */}
        <ShareRow name={title} slug={d.slug} />

        {/* 9, Enquiry: full-width section in the main flow (no side box) */}
        <EnquirySection name={title} price={d.price} />

        {/* 11, Highlighted features */}
        {d.highlightedFeatures && d.highlightedFeatures.length > 0 && (
          <Section eyebrow="Highlighted Features" title="What stands out">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 12 }}>
              {d.highlightedFeatures.map(f => (
                <li key={f} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', fontSize: 15, color: 'var(--text)', lineHeight: 1.75 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#A0845C', marginTop: 9, flexShrink: 0 }} />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* 11b, Development amenities (renders whenever data.json supplies them) */}
        {d.developmentAmenities && d.developmentAmenities.length > 0 && (
          <Section eyebrow="Amenities" title="Development amenities">
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
              {d.developmentAmenities.map(a => (
                <li key={a} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', fontSize: 15, color: 'var(--text)', lineHeight: 1.75 }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#A0845C', marginTop: 9, flexShrink: 0 }} />
                  <span>{a}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {/* 14, Location (multi-paragraph notes, nearest-station chip, enquiry CTA) */}
        {hasLocation && (
          <Section eyebrow="Location" title="Getting around">
            {d.locationNotes && splitParagraphs(d.locationNotes).map((para, i) => (
              <p key={i} style={{ fontSize: 15.5, lineHeight: 1.95, color: 'var(--text)', opacity: 0.85, marginBottom: 14 }}>{para}</p>
            ))}
            {hasStation && (
              <div style={{ marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 16, padding: '16px 22px', borderRadius: 'var(--radius-md)', background: 'var(--surface-2)', border: '0.5px solid var(--border)' }}>
                <StationIcon />
                <div>
                  <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 4 }}>Nearest station</div>
                  <div style={{ fontSize: 15, color: 'var(--text)' }}>
                    {d.nearestStation!.name}
                    {(d.nearestStation!.time || d.nearestStation!.distance) && <span style={{ color: '#A0845C' }}> · {d.nearestStation!.time || d.nearestStation!.distance}</span>}
                  </div>
                </div>
              </div>
            )}
            {d.locationCta && <LocationCtaBlock cta={d.locationCta} />}
          </Section>
        )}

        {/* 14b, Lifestyle */}
        {d.lifestyle && d.lifestyle.body && (
          <Section eyebrow="Lifestyle" title={d.lifestyle.heading}>
            {splitParagraphs(d.lifestyle.body).map((para, i) => (
              <p key={i} style={{ fontSize: 15.5, lineHeight: 1.95, color: 'var(--text)', opacity: 0.85, marginBottom: 16 }}>{para}</p>
            ))}
          </Section>
        )}

        {/* 15, Specification */}
        {d.specification && d.specification.length > 0 && (
          <Section eyebrow="Specification" title="Finish & fittings">
            <div style={{ display: 'grid', gap: 1, background: 'var(--border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
              {d.specification.map(sec => <SpecBlock key={sec.heading} section={sec} />)}
            </div>
          </Section>
        )}

        {/* 15b, Local property market / context */}
        {d.marketDetails && d.marketDetails.body && (
          <Section eyebrow="Market" title={d.marketDetails.heading}>
            {splitParagraphs(d.marketDetails.body).map((para, i) => (
              <p key={i} style={{ fontSize: 15.5, lineHeight: 1.95, color: 'var(--text)', opacity: 0.85, marginBottom: 16 }}>{para}</p>
            ))}
          </Section>
        )}

        {/* 15c, FAQs (stacked Q&A, matching the site's FAQ convention) */}
        {d.faqs && d.faqs.length > 0 && (
          <Section eyebrow="FAQs" title="Frequently asked questions">
            <FaqList faqs={d.faqs} />
          </Section>
        )}
      </div>

      {/* Floor plans removed site-wide: no floor-plan section, carousel, or tab
          on any /buy detail page. The `floorplans` data stays in data.json / the
          asset manifest for internal reference but is intentionally never rendered. */}

      {/* 13, Speak to our team banner */}
      <SpeakToTeam />

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '0 var(--gutter)' }}>
        {/* 16, Similar developments */}
        {similar.length > 0 && (
          <Section eyebrow="Similar" title="Other developments">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '48px 36px', alignItems: 'start' }}>
              {similar.map(s => <DevelopmentCard key={s.slug} dev={s} />)}
            </div>
          </Section>
        )}

        {/* 17, Enquiry form (Web3Forms) */}
        <EnquiryForm developmentName={title} slug={d.slug} />
      </div>
    </main>
  )
}

/* ------------------------------------------------------------------ */
/* 9, Enquiry section (full-width, in the main flow)                  */
/* ------------------------------------------------------------------ */

function EnquirySection({ name, price }: { name: string; price?: string }) {
  return (
    <Reveal y={24} amount={0.15}>
      <section style={{ marginTop: 40, borderTop: '0.5px solid var(--border)', paddingTop: 42 }}>
        <div style={{ position: 'relative' }}>
          {/* Blurred gold/bronze/ink blob backdrop, clipped to this panel. */}
          <div aria-hidden style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none', overflow: 'hidden', borderRadius: 'var(--radius-lg)' }}>
            <div style={{ position: 'absolute', inset: '-15%', filter: 'blur(26px)', background: 'radial-gradient(40% 60% at 18% 20%, rgba(160,132,92,0.6), transparent 70%), radial-gradient(46% 70% at 90% 86%, rgba(122,96,62,0.55), transparent 72%), radial-gradient(50% 60% at 60% 50%, rgba(40,35,28,0.5), transparent 74%)' }} />
          </div>
          <div className="glass-strong vm-enquiry-panel" style={{ position: 'relative', zIndex: 1, color: '#F2EFE9', padding: 'clamp(28px, 4vw, 44px)', borderRadius: 'var(--radius-lg)', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 360px)', gap: 'clamp(24px, 4vw, 56px)', alignItems: 'center' }}>
            <div>
              <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 12 }}>Enquire</p>
              <div style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 'clamp(24px, 3vw, 34px)', letterSpacing: '-0.01em', marginBottom: 12 }}>Register your interest</div>
              <p style={{ fontSize: 14, lineHeight: 1.8, color: 'rgba(242,239,233,0.72)', maxWidth: 440 }}>
                Speak to us directly about availability and pricing, or use the enquiry form below.
              </p>
            </div>
            <div>
              <DevelopmentEnquiryActions name={name} price={price} />
            </div>
          </div>
        </div>
      </section>
      {/* Stack the panel's two columns on narrow screens. */}
      <style>{`@media (max-width: 720px){ .vm-enquiry-panel { grid-template-columns: 1fr !important; } }`}</style>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* 6, Collapsible property information (developer intentionally omitted) */
/* ------------------------------------------------------------------ */

function PropertyInformation({ development }: { development: Development }) {
  const d = development
  const rows: Array<{ label: string; value: string }> = []
  // NOTE: `developer` is intentionally NOT rendered anywhere on /buy (per spec);
  // the value remains in data.json.
  // Completion hidden where the source documents disagree on the date.
  if (d.completion && !SUPPRESS_COMPLETION.has(d.slug)) rows.push({ label: 'Completion', value: String(d.completion) })
  if (d.totalUnits != null) rows.push({ label: 'Total units', value: String(d.totalUnits) })
  if (d.serviceCharge) rows.push({ label: 'Service charge', value: d.serviceCharge })
  if (d.groundRent) rows.push({ label: 'Ground rent', value: d.groundRent })
  if (d.reservationFee) rows.push({ label: 'Reservation fee', value: d.reservationFee })
  if (d.paymentStructure) rows.push({ label: 'Payment structure', value: d.paymentStructure })
  if (d.warranty) rows.push({ label: 'Warranty', value: d.warranty })

  const [open, setOpen] = useState(true)
  if (rows.length === 0) return null

  return (
    <Reveal y={24} amount={0.15}>
      <section style={{ marginTop: 40, borderTop: '0.5px solid var(--border)', paddingTop: 42 }}>
        <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, width: '100%', background: 'transparent', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left' }}>
          <span style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 'clamp(22px, 2.6vw, 30px)', color: 'var(--text)', letterSpacing: '-0.01em' }}>Property information</span>
          <span aria-hidden style={{ color: '#A0845C', fontSize: 14, flexShrink: 0, transform: open ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.35s var(--ease-out-soft)' }}>▾</span>
        </button>
        {open && (
          <div style={{ marginTop: 22 }}>
            {rows.map((row, i) => (
              <div key={row.label} style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 200px) minmax(0, 1fr)', gap: 20, padding: '15px 0', borderTop: i === 0 ? 'none' : '0.5px solid var(--border)', fontSize: 14.5 }}>
                <span style={{ color: '#7A7268', letterSpacing: '0.02em' }}>{row.label}</span>
                <span style={{ color: 'var(--text)', lineHeight: 1.7 }}>{row.value}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* 7, Quick links                                                     */
/* ------------------------------------------------------------------ */

function QuickLinks() {
  // Floor plans were removed site-wide, so the only quick link is the jump to
  // the enquiry form.
  const links: Array<{ label: string; onClick?: () => void; href?: string }> = [
    { label: 'Enquire', onClick: () => scrollToId('enquiry-form') },
  ]

  return (
    <Reveal y={16} amount={0.2}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 40 }}>
        {links.map(l => l.href ? (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" style={chipStyle} onMouseEnter={chipOn} onMouseLeave={chipOff}>{l.label}<span aria-hidden style={{ color: '#A0845C', marginLeft: 8 }}>→</span></a>
        ) : (
          <button key={l.label} type="button" onClick={l.onClick} style={{ ...chipStyle, cursor: 'pointer' }} onMouseEnter={chipOn} onMouseLeave={chipOff}>{l.label}<span aria-hidden style={{ color: '#A0845C', marginLeft: 8 }}>→</span></button>
        ))}
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* 8, Share row                                                       */
/* ------------------------------------------------------------------ */

function ShareRow({ name, slug }: { name: string; slug: string }) {
  const [copied, setCopied] = useState(false)
  const shareUrl = () => (typeof window !== 'undefined' ? window.location.href : `https://valeandmercer.co.uk/buy/${slug}`)

  const copy = async () => {
    try { await navigator.clipboard.writeText(shareUrl()); setCopied(true); setTimeout(() => setCopied(false), 1800) } catch { /* clipboard unavailable */ }
  }
  const nativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) { try { await navigator.share({ title: name, url: shareUrl() }) } catch { /* dismissed */ } }
    else copy()
  }

  return (
    <Reveal y={16} amount={0.2}>
      <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 28 }}>
        <span style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--text-faint)' }}>Share</span>
        <button type="button" onClick={copy} style={{ ...chipStyle, cursor: 'pointer' }} onMouseEnter={chipOn} onMouseLeave={chipOff}>{copied ? 'Link copied' : 'Copy link'}</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(`${name}, ${shareUrl()}`)}`} target="_blank" rel="noopener noreferrer" style={chipStyle} onMouseEnter={chipOn} onMouseLeave={chipOff}>WhatsApp</a>
        <a href={`mailto:?subject=${encodeURIComponent(name)}&body=${encodeURIComponent(shareUrl())}`} style={chipStyle} onMouseEnter={chipOn} onMouseLeave={chipOff}>Email</a>
        <button type="button" onClick={nativeShare} style={{ ...chipStyle, cursor: 'pointer' }} onMouseEnter={chipOn} onMouseLeave={chipOff}>Share…</button>
      </div>
    </Reveal>
  )
}

/* ------------------------------------------------------------------ */
/* 10, Read more / less                                               */
/* ------------------------------------------------------------------ */


/* ------------------------------------------------------------------ */
/* 13, Speak to our team banner (deliberate dark accent)              */
/* ------------------------------------------------------------------ */

function SpeakToTeam() {
  return (
    <section style={{ padding: 'clamp(24px, 4vw, 56px) var(--gutter)' }}>
      <div style={{ maxWidth: 1160, margin: '0 auto' }}>
        <Reveal y={20} amount={0.2}>
          <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-lg)', background: '#28231C', padding: 'clamp(36px, 6vw, 64px)', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 28 }}>
            <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(60% 120% at 90% 10%, rgba(160,132,92,0.35), transparent 60%)' }} />
            <div style={{ position: 'relative', maxWidth: 560 }}>
              <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Speak to our team</p>
              <h2 style={{ color: '#F2EFE9', fontSize: 'clamp(26px, 3.6vw, 40px)', lineHeight: 1.1 }}>
                Considering this <span style={{ color: '#A0845C', fontStyle: 'italic' }}>development?</span>
              </h2>
              <p style={{ fontSize: 14.5, lineHeight: 1.85, color: 'rgba(242,239,233,0.7)', marginTop: 16, maxWidth: 460 }}>
                We&rsquo;ll talk you through availability, pricing and the buying process, no pressure.
              </p>
            </div>
            <button type="button" onClick={() => scrollToId('enquiry-form')} className="btn-press" style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', gap: 12, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#28231C', background: '#A0845C', border: '1px solid #A0845C', padding: '15px 28px', borderRadius: 'var(--radius-pill)', cursor: 'pointer' }}>
              Enquire now <span aria-hidden>→</span>
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* 17, Enquiry form (Web3Forms)                                       */
/* ------------------------------------------------------------------ */

function EnquiryForm({ developmentName, slug }: { developmentName: string; slug: string }) {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', message: '', consent: false })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'rate-limited'>('idle')
  const [consentError, setConsentError] = useState(false)
  const { honeypotField, precheck } = useFormGuard()

  const handleSubmit = async () => {
    if (!form.consent) { setConsentError(true); return }
    setConsentError(false)
    setStatus('sending')
    // Invisible anti-spam gate (honeypot + min-time + server-side rate limit)
    // runs before any lead is sent. A tripped bot gets a silent fake-success;
    // a rate-limited IP gets a generic notice. Genuine submits fall through.
    const verdict = await precheck('New Homes Enquiry')
    if (verdict === 'spam') { setStatus('sent'); return }
    if (verdict === 'rate-limited') { setStatus('rate-limited'); return }
    const fullName = [form.firstName, form.lastName].filter(Boolean).join(' ').trim() || 'Unknown'
    try {
      const ok = await submitToWeb3Forms({
        subject: `New Homes Enquiry: ${developmentName}`,
        from_name: 'Vale and Mercer Website',
        replyto: form.email,
        'Form': 'New Homes Enquiry',
        'Development': developmentName,
        'Development slug': slug,
        'Name': fullName,
        'Email': form.email,
        'Phone': form.phone,
        'Message': form.message,
        'Consent given': 'Yes (given at submission)',
      })
      setStatus(ok ? 'sent' : 'error')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Development enquiry network error', err)
      setStatus('error')
    }
  }

  const inp: React.CSSProperties = { background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-strong)', color: 'var(--text)', fontSize: 15, padding: '12px 0', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)', transition: 'border-color 0.4s var(--ease-out-soft)' }
  const lab: React.CSSProperties = { fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8, display: 'block' }
  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => { e.currentTarget.style.borderColor = '#A0845C' }
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => { e.currentTarget.style.borderColor = 'var(--border-strong)' }

  return (
    <section id="enquiry-form" style={{ marginTop: 40, borderTop: '0.5px solid var(--border)', paddingTop: 42 }}>
      <Reveal y={24} amount={0.15}>
        <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Enquiry</p>
        <h2 style={{ color: 'var(--text)', fontSize: 'clamp(22px, 2.6vw, 30px)', lineHeight: 1.2, marginBottom: 24 }}>Register your interest</h2>
      </Reveal>

      {status === 'sent' ? (
        <Reveal y={20}>
          <div className="glass-cream" style={{ textAlign: 'center', padding: '64px 32px', borderRadius: 'var(--radius-lg)', maxWidth: 760 }}>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 44, fontWeight: 300, color: 'var(--text)', marginBottom: 14 }}>Thank you</div>
            <p style={{ fontSize: 15, lineHeight: 1.9, color: 'var(--text-muted)' }}>We have your enquiry and will be in touch shortly.</p>
          </div>
        </Reveal>
      ) : (
        <div style={{ maxWidth: 720, display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div className="form-name-row">
            <div>
              <label style={lab}>First name</label>
              <input type="text" style={inp} value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label style={lab}>Last name</label>
              <input type="text" style={inp} value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
            </div>
          </div>
          <div>
            <label style={lab}>Email address</label>
            <input type="email" style={inp} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
          </div>
          <div>
            <label style={lab}>Phone number</label>
            <input type="tel" style={inp} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
          </div>
          <div>
            <label style={lab}>Message</label>
            <textarea rows={4} style={{ ...inp, resize: 'vertical' }} value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
          </div>
          {status === 'error' && <p style={{ fontSize: 13, color: '#c0392b' }}>Something went wrong. Please try again.</p>}
          {status === 'rate-limited' && <p style={{ fontSize: 13, color: '#c0392b' }}>Too many submissions. Please try again in a few minutes.</p>}
          {honeypotField}
          <div>
            <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.consent} onChange={e => { setForm({ ...form, consent: e.target.checked }); if (e.target.checked) setConsentError(false) }} aria-invalid={consentError} style={{ marginTop: 3, width: 16, height: 16, accentColor: '#A0845C', flexShrink: 0, cursor: 'pointer' }} />
              <span style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.8, letterSpacing: '0.01em' }}>
                I agree to Vale and Mercer contacting me about this enquiry and, optionally, with property updates. Unsubscribe anytime.{' '}
                <a href="/privacy" className="link-underline" style={{ color: '#A0845C' }}>Privacy Notice</a>.
              </span>
            </label>
            {consentError && <p role="alert" style={{ fontSize: 12, color: '#c0392b', marginTop: 8, marginLeft: 28 }}>Please tick the box to consent before submitting.</p>}
          </div>
          <button onClick={handleSubmit} disabled={status === 'sending'} className="btn-press" style={{ position: 'relative', background: '#34302B', color: '#F2EFE9', fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', padding: '18px 28px', border: 'none', borderRadius: 'var(--radius-pill)', cursor: status === 'sending' ? 'wait' : 'pointer', overflow: 'hidden', width: '100%' }}>
            <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 12 }}>
              {status === 'sending' ? 'Sending...' : 'Send Enquiry'}
              {status !== 'sending' && <span aria-hidden>→</span>}
            </span>
          </button>
        </div>
      )}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Small shared pieces                                                 */
/* ------------------------------------------------------------------ */

function Section({ id, eyebrow, title, children }: { id?: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <Reveal y={24} amount={0.15}>
      <section id={id} style={{ marginTop: 40, borderTop: '0.5px solid var(--border)', paddingTop: 42 }}>
        <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>{eyebrow}</p>
        <h2 style={{ color: 'var(--text)', fontSize: 'clamp(22px, 2.6vw, 30px)', lineHeight: 1.2, marginBottom: 24, maxWidth: 720 }}>{title}</h2>
        {children}
      </section>
    </Reveal>
  )
}

function Badge({ children, tone }: { children: React.ReactNode; tone: 'gold' | 'outline' }) {
  const style = tone === 'gold'
    ? { background: '#A0845C', color: '#F2EFE9', border: '1px solid #A0845C' }
    : { background: 'transparent', color: 'var(--text)', border: '1px solid rgba(160,132,92,0.5)' }
  return (
    <span style={{ display: 'inline-block', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', padding: '7px 14px', borderRadius: 'var(--radius-pill)', ...style }}>{children}</span>
  )
}

function SpecBlock({ section }: { section: SpecSection }) {
  return (
    <div style={{ background: 'var(--surface-2)', padding: 'clamp(22px, 3vw, 32px)' }}>
      <h3 style={{ fontSize: 18, color: 'var(--text)', marginBottom: 16 }}>{section.heading}</h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 10 }}>
        {section.items.map(item => (
          <li key={item} style={{ display: 'flex', gap: 12, alignItems: 'flex-start', fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7 }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#A0845C', marginTop: 8, flexShrink: 0 }} />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const chipStyle: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase',
  color: 'var(--text)', background: 'var(--surface-2)', border: '0.5px solid var(--border)',
  padding: '10px 16px', borderRadius: 'var(--radius-pill)', textDecoration: 'none',
  transition: 'border-color var(--dur) var(--ease-apple), background var(--dur) var(--ease-apple)',
}
const chipOn = (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.style.borderColor = 'rgba(160,132,92,0.6)'; e.currentTarget.style.background = 'var(--surface-3)' }
const chipOff = (e: React.MouseEvent<HTMLElement>) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--surface-2)' }

function scrollToId(id: string) {
  if (typeof document === 'undefined') return
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function StationIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden fill="none" stroke="#A0845C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="4" width="12" height="12" rx="2" />
      <path d="M6 12h12M9 20l-2 1M15 20l2 1M9 16v2m6-2v2" />
    </svg>
  )
}

// Split prose on blank lines into trimmed paragraphs (single-paragraph copy
// returns a one-element array).
function splitParagraphs(text: string): string[] {
  return text.trim().split(/\n\s*\n/).map(p => p.trim()).filter(Boolean)
}

/* ------------------------------------------------------------------ */
/* Location enquiry CTA (phone/email prompt inside the Location block) */
/* ------------------------------------------------------------------ */

function LocationCtaBlock({ cta }: { cta: LocationCta }) {
  const telHref = `tel:${cta.phone.replace(/[^+\d]/g, '')}`
  const linkStyle: React.CSSProperties = { color: '#A0845C', fontWeight: 500 }
  return (
    <div style={{ marginTop: 24, padding: '20px 24px', borderRadius: 'var(--radius-md)', background: 'var(--surface-2)', borderLeft: '3px solid #A0845C' }}>
      <p style={{ fontSize: 15, lineHeight: 1.85, color: 'var(--text)', marginBottom: cta.closing ? 10 : 0 }}>
        {cta.lead}{' '}
        <a href={telHref} className="link-underline" style={linkStyle}>{cta.phone}</a>
        {' '}or sending a message to{' '}
        <a href={`mailto:${cta.email}`} className="link-underline" style={linkStyle}>{cta.email}</a>.
      </p>
      {cta.closing && <p style={{ fontSize: 15, lineHeight: 1.85, color: 'var(--text)', opacity: 0.85, marginBottom: 0 }}>{cta.closing}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* FAQs, stacked Q&A blocks                                           */
/* ------------------------------------------------------------------ */

function FaqList({ faqs }: { faqs: FaqItem[] }) {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {faqs.map((f, i) => (
        <div key={i} style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-md)', padding: '22px 24px', border: '0.5px solid var(--border)' }}>
          <h3 style={{ fontSize: 16.5, color: 'var(--text)', marginBottom: 8, fontWeight: 600, lineHeight: 1.4 }}>{f.q}</h3>
          <p style={{ fontSize: 14.5, lineHeight: 1.8, color: 'var(--text-muted)', marginBottom: 0 }}>{f.a}</p>
        </div>
      ))}
    </div>
  )
}
