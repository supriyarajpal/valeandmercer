'use client'
import { useState } from 'react'
import { submitToWeb3Forms } from '@/lib/web3forms'
import { useFormGuard } from '@/lib/formGuard'
import { trackEnquirySubmitted } from '@/lib/analytics'
import { isValidUkPhone } from '@/lib/enquiryFormOptions'

// Short landlord rent-review capture form used on /let, rendered twice (once in
// the hero, once at the foot of the page). Fields are deliberately minimal,
// first name, mobile number and property postcode, because the promise is a
// phone call back, not an online estimate.
//
// Submission mechanics mirror every other enquiry form on the site: Web3Forms
// client-side POST, the shared honeypot/min-time/rate-limit guard, the standard
// consent checkbox + Privacy Notice link, and a generate_lead analytics event
// on confirmed success.

export default function RentReviewForm({ instanceId }: { instanceId: string }) {
  const [form, setForm] = useState({ firstName: '', phone: '', postcode: '', consent: false })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'rate-limited'>('idle')
  const [consentError, setConsentError] = useState(false)
  const [fieldError, setFieldError] = useState('')
  const { honeypotField, precheck } = useFormGuard()

  const handleSubmit = async () => {
    const firstName = form.firstName.trim()
    const postcode = form.postcode.trim()
    if (!firstName || !postcode || !isValidUkPhone(form.phone)) {
      setFieldError('Please enter your first name, a valid UK mobile number and your postcode.')
      return
    }
    setFieldError('')
    if (!form.consent) {
      setConsentError(true)
      return
    }
    setConsentError(false)
    setStatus('sending')

    // Invisible anti-spam gate (honeypot + min-time + server-side rate limit)
    // runs before any lead is sent, exactly as the other site forms do.
    const verdict = await precheck('Lettings Enquiry')
    if (verdict === 'spam') { setStatus('sent'); return }
    if (verdict === 'rate-limited') { setStatus('rate-limited'); return }

    try {
      const ok = await submitToWeb3Forms({
        subject: 'Rent Review Request: ' + postcode,
        from_name: 'Vale & Mercer Website',
        'Form': 'Rent Review',
        'First name': firstName,
        'Mobile number': form.phone.trim(),
        'Property postcode': postcode,
        'Consent given': 'Yes (given at submission)',
      })
      setStatus(ok ? 'sent' : 'error')
      if (ok) trackEnquirySubmitted('Lettings Enquiry', 'Rent Review (' + postcode + ')')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Rent review submission network error', err)
      setStatus('error')
    }
  }

  const inp: React.CSSProperties = {
    background: 'transparent',
    border: 'none',
    borderBottom: '1px solid var(--border-strong)',
    color: 'var(--text)',
    fontSize: 15,
    padding: '12px 0',
    outline: 'none',
    width: '100%',
    fontFamily: 'var(--font-sans)',
    minHeight: 46,
    transition: 'border-color 0.4s var(--ease-out-soft)',
  }
  const lab: React.CSSProperties = {
    fontSize: 9,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: 'var(--text-faint)',
    marginBottom: 8,
    display: 'block',
  }
  const onFocus = (e: React.FocusEvent<HTMLInputElement>) => { e.currentTarget.style.borderColor = '#A0845C' }
  const onBlur = (e: React.FocusEvent<HTMLInputElement>) => { e.currentTarget.style.borderColor = 'var(--border-strong)' }

  return (
    <div
      className="vm-form"
      style={{
        background: '#F2EFE9',
        border: '1px solid var(--border-strong)',
        borderRadius: 'var(--radius-lg)',
        padding: 'clamp(28px, 4vw, 40px)',
        boxShadow: '0 24px 60px -32px rgba(40,35,28,0.45)',
      }}
    >
      {status === 'sent' ? (
        <div style={{ textAlign: 'center', padding: '28px 8px' }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 34, fontWeight: 300, color: 'var(--text)', marginBottom: 14 }}>Thank you</div>
          <p style={{ fontSize: 15, lineHeight: 1.9, color: 'var(--text-muted)' }}>
            We will call you today on the number you gave.
          </p>
        </div>
      ) : (
        <>
          <h2 style={{ fontSize: 'clamp(22px, 2.4vw, 28px)', color: 'var(--text)', marginBottom: 12, lineHeight: 1.2 }}>
            What would your flat let for today?
          </h2>
          <p style={{ fontSize: 14, lineHeight: 1.85, color: 'var(--text-muted)', marginBottom: 28 }}>
            A free rent review from a letting agent who knows your building. One call, a written figure, the comparables behind it.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <label htmlFor={instanceId + '-firstName'} style={lab}>First name</label>
              <input id={instanceId + '-firstName'} type="text" autoComplete="given-name" placeholder="James" style={inp} value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label htmlFor={instanceId + '-phone'} style={lab}>Mobile number</label>
              <input id={instanceId + '-phone'} type="tel" inputMode="tel" autoComplete="tel" placeholder="07xxx xxx xxx" style={inp} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
            </div>
            <div>
              <label htmlFor={instanceId + '-postcode'} style={lab}>Property postcode</label>
              <input id={instanceId + '-postcode'} type="text" autoComplete="postal-code" placeholder="E14 9XQ" style={inp} value={form.postcode} onChange={e => setForm({ ...form, postcode: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
            </div>

            {fieldError && <p role="alert" style={{ fontSize: 12, color: '#c0392b', lineHeight: 1.7 }}>{fieldError}</p>}
            {status === 'error' && <p style={{ fontSize: 12, color: '#c0392b' }}>Something went wrong. Please try again or call us directly.</p>}
            {status === 'rate-limited' && <p style={{ fontSize: 12, color: '#c0392b' }}>Too many submissions. Please try again in a few minutes.</p>}
            {honeypotField}

            <div>
              <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.consent}
                  onChange={e => { setForm({ ...form, consent: e.target.checked }); if (e.target.checked) setConsentError(false) }}
                  aria-invalid={consentError}
                  style={{ marginTop: 3, width: 16, height: 16, accentColor: '#A0845C', flexShrink: 0, cursor: 'pointer' }}
                />
                <span className="vm-form-note" style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.8, letterSpacing: '0.01em' }}>
                  I agree to Vale &amp; Mercer contacting me about this enquiry and, optionally, with property updates. Unsubscribe anytime.{' '}
                  <a href="/privacy" className="link-underline" style={{ color: '#A0845C' }}>Privacy Notice</a>.
                </span>
              </label>
              {consentError && <p role="alert" style={{ fontSize: 12, color: '#c0392b', marginTop: 8, marginLeft: 28 }}>Please tick the box to consent before submitting.</p>}
            </div>

            <button
              onClick={handleSubmit}
              disabled={status === 'sending'}
              className="btn-press"
              style={{
                position: 'relative',
                background: '#34302B',
                color: '#F2EFE9',
                fontSize: 11,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                padding: '18px 28px',
                border: 'none',
                borderRadius: 'var(--radius-pill)',
                cursor: status === 'sending' ? 'wait' : 'pointer',
                overflow: 'hidden',
                minHeight: 54,
              }}
            >
              <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
                {status === 'sending' ? 'Sending...' : 'Get my free rent review'}
                {status !== 'sending' && <span aria-hidden>→</span>}
              </span>
            </button>
            <p style={{ fontSize: 11, color: 'var(--text-faint)', lineHeight: 1.8, margin: 0 }}>
              No obligation and no chasing. We call you the same working day.
            </p>
          </div>
        </>
      )}
    </div>
  )
}
