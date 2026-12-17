'use client'
import { useState } from 'react'
import { Reveal } from '@/components/Reveal'
import { submitToWeb3Forms } from '@/lib/web3forms'
import { useFormGuard } from '@/lib/formGuard'
import { trackEnquirySubmitted, type EnquiryFormType } from '@/lib/analytics'
import {
  SALES_BUDGET_BANDS,
  LETTINGS_BUDGET_BANDS,
  BEDROOM_OPTIONS,
  PURCHASE_TIMELINE_OPTIONS,
  TENANCY_LENGTH_OPTIONS,
  PREFERRED_TIME_OPTIONS,
  ADULTS_OPTIONS,
  CHILDREN_OPTIONS,
  isValidUkPhone,
  isValidEmail,
} from '@/lib/enquiryFormOptions'

// Shared enquiry form, field set driven entirely by `variant`:
//   'sales'    -, new-homes property pages (/buy/[slug]) and city pages (/new-homes/<city>)
//   'lettings' -, rental property pages (/property/[slug])
// Submission mechanics (Web3Forms, the honeypot/min-time/rate-limit guard, the
// consent checkbox + Privacy Notice link, and the lead email shape) are shared
// with every other form on the site; only the question set and labels differ.
//
// The property/development/city this enquiry is about travels as a hidden
// field (not just free text in the message), both in the Web3Forms payload and
// as a visually-hidden input in the DOM, and is folded into the email subject.

type Variant = 'sales' | 'lettings'

export type EnquiryFormProps = {
  variant: Variant
  /** Development/property title, or "New Homes in <City>" for city pages. */
  propertyTitle: string
  /** Development/property slug, or the city slug for city pages. */
  propertySlug: string
  heading?: string
}

type FormState = {
  name: string
  email: string
  phone: string
  preferredTime: string
  message: string
  // sales
  bedrooms: string
  budget: string
  timeline: string
  buyingFor: string
  depositAvailable: string
  mortgageInPrinciple: string
  // lettings
  moveInDate: string
  adults: string
  children: string
  tenancyLength: string
  pets: string
}

const INITIAL: FormState = {
  name: '', email: '', phone: '', preferredTime: PREFERRED_TIME_OPTIONS[3], message: '',
  bedrooms: BEDROOM_OPTIONS[1], budget: SALES_BUDGET_BANDS[0], timeline: PURCHASE_TIMELINE_OPTIONS[1],
  buyingFor: 'My own home', depositAvailable: 'Yes', mortgageInPrinciple: 'Yes',
  moveInDate: '', adults: ADULTS_OPTIONS[0], children: CHILDREN_OPTIONS[0],
  tenancyLength: TENANCY_LENGTH_OPTIONS[1], pets: 'No',
}

type Errors = Partial<Record<'name' | 'email' | 'phone', string>>

export default function EnquiryForm({ variant, propertyTitle, propertySlug, heading }: EnquiryFormProps) {
  const [form, setForm] = useState<FormState>(() => ({
    ...INITIAL,
    budget: variant === 'lettings' ? LETTINGS_BUDGET_BANDS[0] : SALES_BUDGET_BANDS[0],
  }))
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'rate-limited'>('idle')
  const [consentError, setConsentError] = useState(false)
  const [consent, setConsent] = useState(false)
  const [step, setStep] = useState<1 | 2>(1)
  const { honeypotField, precheck } = useFormGuard()

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm(f => ({ ...f, [key]: value }))

  function validateContact(): Errors {
    const next: Errors = {}
    if (!form.name.trim()) next.name = 'Please enter your name.'
    if (!isValidEmail(form.email)) next.email = 'Please enter a valid email address.'
    if (!isValidUkPhone(form.phone)) next.phone = 'Please enter a valid UK phone number.'
    return next
  }

  function goToStep2() {
    const next = validateContact()
    setErrors(next)
    if (Object.keys(next).length === 0) setStep(2)
  }

  async function handleSubmit() {
    const contactErrors = validateContact()
    setErrors(contactErrors)
    if (Object.keys(contactErrors).length > 0) { setStep(1); return }
    if (!consent) { setConsentError(true); return }
    setConsentError(false)
    setStatus('sending')

    const formTypeLabel: EnquiryFormType = variant === 'sales' ? 'New Homes Enquiry' : 'Lettings Enquiry'
    const verdict = await precheck(formTypeLabel)
    if (verdict === 'spam') { setStatus('sent'); return }
    if (verdict === 'rate-limited') { setStatus('rate-limited'); return }

    const fields: Record<string, unknown> = {
      subject: `${formTypeLabel}: ${propertyTitle} (Ref ${propertySlug})`,
      from_name: 'Vale and Mercer Website',
      replyto: form.email,
      'Form': formTypeLabel,
      'Property': propertyTitle,
      'Property reference': propertySlug,
      'Name': form.name,
      'Email': form.email,
      'Phone': form.phone,
      'Preferred time to be contacted': form.preferredTime,
    }

    if (variant === 'sales') {
      Object.assign(fields, {
        'Bedrooms required': form.bedrooms,
        'Budget': form.budget,
        'Purchase timeline': form.timeline,
        'Buying for': form.buyingFor,
        'Deposit available': form.depositAvailable,
        'Mortgage in principle available': form.mortgageInPrinciple,
      })
    } else {
      Object.assign(fields, {
        'Bedrooms needed': form.bedrooms,
        'Monthly budget': form.budget,
        'Preferred move in date': form.moveInDate || 'Not specified',
        'Number of adults': form.adults,
        'Number of children': form.children,
        'Tenancy length wanted': form.tenancyLength,
        'Pets': form.pets,
      })
    }

    fields['Message'] = form.message || 'None given'
    fields['Consent given'] = 'Yes (given at submission)'

    try {
      const ok = await submitToWeb3Forms(fields)
      setStatus(ok ? 'sent' : 'error')
      if (ok) trackEnquirySubmitted(formTypeLabel, `${propertyTitle} (${propertySlug})`)
    } catch (err) {
      console.error('Enquiry form network error', err)
      setStatus('error')
    }
  }

  const inp: React.CSSProperties = {
    background: 'transparent', border: 'none', borderBottom: '1px solid var(--border-strong)', color: 'var(--text)',
    fontSize: 15, padding: '14px 0', outline: 'none', width: '100%', fontFamily: 'var(--font-sans)',
    minHeight: 48, transition: 'border-color 0.4s var(--ease-out-soft)',
  }
  const selectInp: React.CSSProperties = { ...inp, appearance: 'none' as const, cursor: 'pointer' }
  const lab: React.CSSProperties = { fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 8, display: 'block' }
  const errorStyle: React.CSSProperties = { fontSize: 12, color: '#c0392b', marginTop: 6 }
  const onFocus = (e: React.FocusEvent<HTMLElement>) => { (e.currentTarget as HTMLElement).style.borderColor = '#A0845C' }
  const onBlur = (e: React.FocusEvent<HTMLElement>) => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border-strong)' }

  if (status === 'sent') {
    return (
      <Reveal y={20}>
        <div className="glass-cream" style={{ textAlign: 'center', padding: '64px 32px', borderRadius: 'var(--radius-lg)', maxWidth: 760 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 44, fontWeight: 300, color: 'var(--text)', marginBottom: 14 }}>Thank you</div>
          <p style={{ fontSize: 15, lineHeight: 1.9, color: 'var(--text-muted)' }}>We have your enquiry and will be in touch shortly.</p>
        </div>
      </Reveal>
    )
  }

  const budgetBands = variant === 'sales' ? SALES_BUDGET_BANDS : LETTINGS_BUDGET_BANDS

  return (
    <div className="vm-form" style={{ maxWidth: 720 }}>
      <style>{`
        .vm-ef-step { display: block; }
        @media (min-width: 721px) { .vm-ef-step { display: block !important; } }
        .vm-ef-step-nav { display: flex; }
        @media (min-width: 721px) { .vm-ef-step-nav { display: none !important; } }
        .vm-ef-step-2 { display: none; }
        @media (max-width: 720px) { .vm-ef-step-2[data-active="true"] { display: block; } }
        @media (max-width: 720px) { .vm-ef-step-2[data-active="false"] { display: none; } }
        .vm-ef-seg-option:focus-within { outline: 2px solid #A0845C; outline-offset: 2px; }
      `}</style>

      <input type="hidden" name="property_title" value={propertyTitle} readOnly />
      <input type="hidden" name="property_slug" value={propertySlug} readOnly />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
        {/* Step 1, contact details. Always visible at desktop width; on mobile
            only shown while step === 1 (see .vm-ef-step CSS above, forced
            visible again above 720px regardless of `step`). */}
        <div className="vm-ef-step">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div>
              <label style={lab}>Full name</label>
              <input type="text" autoComplete="name" style={inp} value={form.name} onChange={e => set('name', e.target.value)} onFocus={onFocus} onBlur={onBlur} aria-invalid={!!errors.name} />
              {errors.name && <p role="alert" style={errorStyle}>{errors.name}</p>}
            </div>
            <div>
              <label style={lab}>Email address</label>
              <input type="email" inputMode="email" autoComplete="email" style={inp} value={form.email} onChange={e => set('email', e.target.value)} onFocus={onFocus} onBlur={onBlur} aria-invalid={!!errors.email} />
              {errors.email && <p role="alert" style={errorStyle}>{errors.email}</p>}
            </div>
            <div>
              <label style={lab}>Phone number</label>
              <input type="tel" inputMode="tel" autoComplete="tel" style={inp} placeholder="07xxx xxx xxx" value={form.phone} onChange={e => set('phone', e.target.value)} onFocus={onFocus} onBlur={onBlur} aria-invalid={!!errors.phone} />
              {errors.phone && <p role="alert" style={errorStyle}>{errors.phone}</p>}
            </div>
            <div>
              <label style={lab}>Preferred time to be contacted</label>
              <select style={selectInp} value={form.preferredTime} onChange={e => set('preferredTime', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                {PREFERRED_TIME_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>

          <div className="vm-ef-step-nav" style={{ marginTop: 26 }}>
            <button type="button" onClick={goToStep2} className="btn-press" style={nextBtnStyle}>
              Continue <span aria-hidden>→</span>
            </button>
          </div>
        </div>

        {/* Step 2, property-specific questions. */}
        <div className="vm-ef-step vm-ef-step-2" data-active={step === 2}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div>
              <label style={lab}>{variant === 'sales' ? 'Bedrooms required' : 'Bedrooms needed'}</label>
              <select style={selectInp} value={form.bedrooms} onChange={e => set('bedrooms', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                {BEDROOM_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            <div>
              <label style={lab}>{variant === 'sales' ? 'Budget' : 'Monthly budget'}</label>
              <select style={selectInp} value={form.budget} onChange={e => set('budget', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                {budgetBands.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>

            {variant === 'sales' ? (
              <>
                <div>
                  <label style={lab}>Purchase timeline</label>
                  <select style={selectInp} value={form.timeline} onChange={e => set('timeline', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                    {PURCHASE_TIMELINE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <SegmentedField legend="Buying for" name="buyingFor" options={['My own home', 'Investment']} value={form.buyingFor} onChange={v => set('buyingFor', v)} />
                <SegmentedField legend="Deposit available" name="depositAvailable" options={['Yes', 'No']} value={form.depositAvailable} onChange={v => set('depositAvailable', v)} />
                <SegmentedField legend="Mortgage in principle available" name="mortgageInPrinciple" options={['Yes', 'No']} value={form.mortgageInPrinciple} onChange={v => set('mortgageInPrinciple', v)} />
              </>
            ) : (
              <>
                <div>
                  <label style={lab}>Preferred move in date</label>
                  <input type="date" style={inp} value={form.moveInDate} onChange={e => set('moveInDate', e.target.value)} onFocus={onFocus} onBlur={onBlur} />
                </div>
                <div className="form-name-row">
                  <div>
                    <label style={lab}>Number of adults</label>
                    <select style={selectInp} value={form.adults} onChange={e => set('adults', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                      {ADULTS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={lab}>Number of children</label>
                    <select style={selectInp} value={form.children} onChange={e => set('children', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                      {CHILDREN_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={lab}>Tenancy length wanted</label>
                  <select style={selectInp} value={form.tenancyLength} onChange={e => set('tenancyLength', e.target.value)} onFocus={onFocus} onBlur={onBlur}>
                    {TENANCY_LENGTH_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
                <SegmentedField legend="Pets" name="pets" options={['Yes', 'No']} value={form.pets} onChange={v => set('pets', v)} />
              </>
            )}

            <div>
              <label style={lab}>Message (optional)</label>
              <textarea rows={4} style={{ ...inp, resize: 'vertical' as const }} value={form.message} onChange={e => set('message', e.target.value)} onFocus={onFocus} onBlur={onBlur} />
            </div>

            {status === 'error' && <p style={{ fontSize: 13, color: '#c0392b' }}>Something went wrong. Please try again.</p>}
            {status === 'rate-limited' && <p style={{ fontSize: 13, color: '#c0392b' }}>Too many submissions. Please try again in a few minutes.</p>}
            {honeypotField}

            <div>
              <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
                <input type="checkbox" checked={consent} onChange={e => { setConsent(e.target.checked); if (e.target.checked) setConsentError(false) }} aria-invalid={consentError} style={{ marginTop: 3, width: 18, height: 18, accentColor: '#A0845C', flexShrink: 0, cursor: 'pointer' }} />
                <span className="vm-form-note" style={{ fontSize: 11, color: 'var(--text-muted)', lineHeight: 1.8, letterSpacing: '0.01em' }}>
                  I agree to Vale and Mercer contacting me about this enquiry and, optionally, with property updates. Unsubscribe anytime.{' '}
                  <a href="/privacy" className="link-underline" style={{ color: '#A0845C' }}>Privacy Notice</a>.
                </span>
              </label>
              {consentError && <p role="alert" style={{ fontSize: 12, color: '#c0392b', marginTop: 8, marginLeft: 30 }}>Please tick the box to consent before submitting.</p>}
            </div>

            <div style={{ display: 'flex', gap: 14 }}>
              <button type="button" onClick={() => setStep(1)} className="vm-ef-step-nav btn-press" style={backBtnStyle}>
                <span aria-hidden>←</span> Back
              </button>
              <button onClick={handleSubmit} disabled={status === 'sending'} className="btn-press" style={{ ...submitBtnStyle, cursor: status === 'sending' ? 'wait' : 'pointer' }}>
                <span style={{ position: 'relative', zIndex: 1, display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                  {status === 'sending' ? 'Sending...' : heading ? `Send ${heading}` : 'Send Enquiry'}
                  {status !== 'sending' && <span aria-hidden>{'→'}</span>}
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Segmented Yes/No (or two-way) control, native radios for free a11y */
/* ------------------------------------------------------------------ */

function SegmentedField({ legend, name, options, value, onChange }: {
  legend: string
  name: string
  options: [string, string]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
      <legend style={{ fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--text-faint)', marginBottom: 10, padding: 0 }}>{legend}</legend>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        {options.map(opt => {
          const active = value === opt
          return (
            <label
              key={opt}
              className="vm-ef-seg-option"
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                minHeight: 48, minWidth: 96, padding: '0 22px', borderRadius: 'var(--radius-pill)',
                fontSize: 13, letterSpacing: '0.02em', cursor: 'pointer',
                border: `1px solid ${active ? '#A0845C' : 'var(--border-strong)'}`,
                background: active ? '#A0845C' : 'transparent',
                color: active ? '#F2EFE9' : 'var(--text)',
                transition: 'background 0.25s var(--ease-out-soft), border-color 0.25s var(--ease-out-soft), color 0.25s var(--ease-out-soft)',
              }}
            >
              <input
                type="radio"
                name={name}
                value={opt}
                checked={active}
                onChange={() => onChange(opt)}
                style={{ position: 'absolute', opacity: 0, width: 1, height: 1, overflow: 'hidden' }}
              />
              {opt}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

const nextBtnStyle: React.CSSProperties = {
  position: 'relative', background: '#A0845C', color: '#F2EFE9', fontSize: 11, letterSpacing: '0.2em',
  textTransform: 'uppercase', padding: '18px 28px', border: 'none', borderRadius: 'var(--radius-pill)',
  cursor: 'pointer', width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 12,
  minHeight: 52,
}
const backBtnStyle: React.CSSProperties = {
  position: 'relative', background: 'transparent', color: 'var(--text)', fontSize: 11, letterSpacing: '0.2em',
  textTransform: 'uppercase', padding: '18px 22px', border: '1px solid var(--border-strong)', borderRadius: 'var(--radius-pill)',
  cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 52,
}
const submitBtnStyle: React.CSSProperties = {
  position: 'relative', background: '#34302B', color: '#F2EFE9', fontSize: 11, letterSpacing: '0.2em',
  textTransform: 'uppercase', padding: '18px 28px', border: 'none', borderRadius: 'var(--radius-pill)',
  overflow: 'hidden', flex: 1, minHeight: 52,
}
