// Shared option lists for components/EnquiryForm.tsx. Band ranges are derived
// from the real spread of stated prices/rents across the site's own data
// (see content/properties/*/data.json for sale prices, lib/properties.ts for
// rents), not arbitrary guesses.

export const SALES_BUDGET_BANDS = [
  'Under £300,000',
  '£300,000 to £500,000',
  '£500,000 to £750,000',
  '£750,000 to £1,000,000',
  '£1,000,000 to £1,500,000',
  'Over £1,500,000',
  'Not sure yet',
]

export const LETTINGS_BUDGET_BANDS = [
  'Under £2,500pcm',
  '£2,500 to £3,500pcm',
  '£3,500 to £4,500pcm',
  '£4,500 to £5,500pcm',
  'Over £5,500pcm',
  'Not sure yet',
]

export const BEDROOM_OPTIONS = ['Studio', '1 bed', '2 bed', '3 bed', '4+ beds']

export const PURCHASE_TIMELINE_OPTIONS = [
  'Immediately',
  'Within 3 months',
  '3 to 6 months',
  '6 to 12 months',
  'Just exploring',
]

export const TENANCY_LENGTH_OPTIONS = [
  '6 months',
  '12 months',
  '18 months',
  '24 months or more',
  'Not sure yet',
]

export const PREFERRED_TIME_OPTIONS = [
  'Morning (9am to 12pm)',
  'Afternoon (12pm to 5pm)',
  'Evening (5pm to 8pm)',
  'Anytime',
]

export const ADULTS_OPTIONS = ['1', '2', '3', '4+']
export const CHILDREN_OPTIONS = ['0', '1', '2', '3+']

// Accepts UK landline/mobile numbers in common written forms: optional +44 or
// 0 prefix, optional spaces, 9 to 11 digits after the prefix.
const UK_PHONE_RE = /^(?:\+44\s?|0)(?:\d\s?){9,10}$/

export function isValidUkPhone(value: string): boolean {
  const trimmed = value.trim()
  if (!trimmed) return false
  return UK_PHONE_RE.test(trimmed)
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}
