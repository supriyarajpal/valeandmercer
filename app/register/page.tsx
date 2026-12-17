'use client'
import { useState } from 'react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { Reveal, Stagger, StaggerItem } from '@/components/Reveal'
import { submitToWeb3Forms } from '@/lib/web3forms'
import { useFormGuard } from '@/lib/formGuard'

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', interest: 'Renting', budget: '', consent: false })
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'rate-limited'>('idle')
  const [consentError, setConsentError] = useState(false)
  const { honeypotField, precheck } = useFormGuard()

  const handleSubmit = async () => {
    if (!form.consent) {
      setConsentError(true)
      return
    }
    setConsentError(false)
    setStatus('sending')
    // Invisible anti-spam gate (honeypot + min-time + server-side rate limit)
    // runs before any lead is sent. A tripped bot gets a silent fake-success;
    // a rate-limited IP gets a generic notice. Genuine submits fall through.
    const verdict = await precheck('Property Alert Registration')
    if (verdict === 'spam') { setStatus('sent'); return }
    if (verdict === 'rate-limited') { setStatus('rate-limited'); return }
    // Client-side submission to Web3Forms (its free tier is browser-only).
    // The access key resolves via lib/web3forms, env var when set, public
    // fallback otherwise, so it never depends on a build-time Vercel var.
    const fullName = [form.firstName, form.lastName].filter(Boolean).join(' ').trim() || 'Unknown'
    try {
      const ok = await submitToWeb3Forms({
        subject: 'Property Alert Registration: ' + fullName,
        from_name: 'Vale and Mercer Website',
        replyto: form.email,
        'Form': 'Property Alert Registration',
        'Name': fullName,
        'Email': form.email,
        'Phone': form.phone,
        'Looking for': form.interest,
        'Budget': form.budget,
        'Consent given': 'Yes (given at submission)',
      })
      setStatus(ok ? 'sent' : 'error')
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Registration submission network error', err)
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

  const onFocus = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.borderColor = '#A0845C' }
  const onBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => { e.currentTarget.style.borderColor = 'var(--border-strong)' }

  return (
    <>
      <Navbar />
      <main style={{ background: 'var(--surface)', paddingTop: 160, paddingBottom: 'var(--section-y)' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 var(--gutter)' }}>
          <Reveal y={28} amount={0.2}>
            <p className="eyebrow" style={{ color: '#A0845C', marginBottom: 14 }}>Stay Informed</p>
          </Reveal>
          <Reveal y={28} delay={0.05} amount={0.2}>
            <h1 style={{ color: 'var(--text)', marginBottom: 18 }}>
              Be first to hear about <span style={{ color: '#A0845C', fontStyle: 'italic' }}>new listings</span>
            </h1>
          </Reveal>
          <Reveal y={20} delay={0.1} amount={0.2}>
            <p style={{ fontSize: 15, lineHeight: 2, color: 'var(--text-muted)', marginBottom: 56 }}>
              Tell us what you need and we will get in touch when something fits. No spam.
            </p>
          </Reveal>

          {status === 'sent' ? (
            <Reveal y={24}>
              <div style={{ position: 'relative' }}>
                {/* Gold/bronze blob backdrop so the cream glass panel has real
                    texture for backdrop-filter to blur (no-op over flat cream). */}
                <div aria-hidden style={{ position: 'absolute', inset: '-6%', zIndex: 0, pointerEvents: 'none', filter: 'blur(30px)', background: 'radial-gradient(38% 45% at 26% 30%, rgba(160,132,92,0.5), transparent 70%), radial-gradient(42% 45% at 80% 74%, rgba(122,96,62,0.42), transparent 72%), radial-gradient(40% 40% at 62% 18%, rgba(189,160,122,0.4), transparent 72%)' }} />
                <div className="glass-cream" style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '96px 32px', borderRadius: 'var(--radius-lg)' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 52, fontWeight: 300, color: 'var(--text)', marginBottom: 18 }}>Thank you</div>
                  <p style={{ fontSize: 15, lineHeight: 2, color: 'var(--text-muted)' }}>
                    We have your details. We will be in touch as soon as something suitable comes up.
                  </p>
                </div>
              </div>
            </Reveal>
          ) : (
            <Stagger as="div" stagger={0.07} amount={0.1} style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
              <StaggerItem>
                <div className="form-name-row">
                  <div>
                    <label style={lab}>First name</label>
                    <input type="text" autoComplete="given-name" style={inp} value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                  <div>
                    <label style={lab}>Last name</label>
                    <input type="text" autoComplete="family-name" style={inp} value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
                  </div>
                </div>
              </StaggerItem>
              <StaggerItem>
                <label style={lab}>Email address</label>
                <input type="email" inputMode="email" autoComplete="email" style={inp} value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
              </StaggerItem>
              <StaggerItem>
                <label style={lab}>Phone number</label>
                <input type="tel" inputMode="tel" autoComplete="tel" style={inp} value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
              </StaggerItem>
              <StaggerItem>
                <label style={lab}>I am looking for</label>
                <select style={{ ...inp, appearance: 'none' }} value={form.interest} onChange={e => setForm({ ...form, interest: e.target.value })} onFocus={onFocus} onBlur={onBlur}>
                  <option>Renting</option>
                  <option>Student Let</option>
                  <option>New Home</option>
                  <option>Both</option>
                </select>
              </StaggerItem>
              <StaggerItem>
                <label style={lab}>Budget</label>
                <input type="text" placeholder="e.g. £2,000 pcm" style={inp} value={form.budget} onChange={e => setForm({ ...form, budget: e.target.value })} onFocus={onFocus} onBlur={onBlur} />
              </StaggerItem>
              {status === 'error' && (
                <p style={{ fontSize: 13, color: '#c0392b' }}>Something went wrong. Please try again.</p>
              )}
              {status === 'rate-limited' && (
                <p style={{ fontSize: 13, color: '#c0392b' }}>Too many submissions. Please try again in a few minutes.</p>
              )}
              {honeypotField}
              <StaggerItem>
                <ConsentCheckbox
                  checked={form.consent}
                  onChange={next => {
                    setForm({ ...form, consent: next })
                    if (next) setConsentError(false)
                  }}
                  error={consentError}
                />
              </StaggerItem>
              <StaggerItem>
                <SubmitBtn status={status} onClick={handleSubmit} />
              </StaggerItem>
            </Stagger>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

function ConsentCheckbox({ checked, onChange, error }: { checked: boolean; onChange: (v: boolean) => void; error: boolean }) {
  return (
    <div>
      <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
        <input
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
          aria-invalid={error}
          aria-describedby={error ? 'consent-error-register' : undefined}
          style={{
            marginTop: 3,
            width: 16,
            height: 16,
            accentColor: '#A0845C',
            flexShrink: 0,
            cursor: 'pointer',
          }}
        />
        <span style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.8, letterSpacing: '0.01em' }}>
          I agree to Vale &amp; Mercer contacting me about this enquiry and, optionally, with property updates. Unsubscribe anytime.{' '}
          <a href="/privacy" className="link-underline" style={{ color: '#A0845C' }}>Privacy Notice</a>.
        </span>
      </label>
      {error && (
        <p id="consent-error-register" role="alert" style={{ fontSize: 12, color: '#c0392b', marginTop: 8, marginLeft: 28 }}>
          Please tick the box to consent before submitting.
        </p>
      )}
    </div>
  )
}

function SubmitBtn({ status, onClick }: { status: string; onClick: () => void }) {
  const disabled = status === 'sending'
  return (
    <button
      onClick={onClick}
      disabled={disabled}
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
        cursor: disabled ? 'wait' : 'pointer',
        overflow: 'hidden',
        transition: 'color var(--dur) var(--ease-apple), transform var(--dur) var(--ease-apple)',
        width: '100%',
      }}
      onMouseEnter={e => {
        const fill = e.currentTarget.querySelector<HTMLSpanElement>('[data-fill]')
        if (fill) fill.style.transform = 'translateX(0)'
      }}
      onMouseLeave={e => {
        const fill = e.currentTarget.querySelector<HTMLSpanElement>('[data-fill]')
        if (fill) fill.style.transform = 'translateX(-101%)'
      }}
    >
      <span data-fill aria-hidden style={{ position: 'absolute', inset: 0, background: '#A0845C', transform: 'translateX(-101%)', transition: 'transform 0.5s var(--ease-apple)', zIndex: 0 }} />
      <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 12 }}>
        {disabled ? 'Sending...' : 'Request Property Alerts'}
        {!disabled && <span aria-hidden>→</span>}
      </span>
    </button>
  )
}
