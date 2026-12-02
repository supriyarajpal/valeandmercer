// Shared "From" price display for new-homes (/buy) DISPLAY only. Every
// property shows exactly ONE headline price, "From £X", where X is the
// property's lowest stated figure rounded DOWN to the nearest £1,000; a
// per unit type breakdown ("1 bed from £449,500 · 2 bed from £600,000"), a
// range ("From £211,750 to £320,000"), or any other price text collapses to
// that single figure. Text with no "£" figure at all, or no price given,
// becomes "Register your interest". The stored data.json value is never
// touched, only this derived display string. Not used for /let, for fees, or
// for a property's own description/property-information text.

const PRICE_RE = /£\s?[\d,]+/g
const REGISTER_INTEREST = 'Register your interest'

export function roundPriceDownToThousand(amount: number): number {
  return Math.floor(amount / 1000) * 1000
}

export function formatRoundedPrice(amount: number): string {
  return '£' + roundPriceDownToThousand(amount).toLocaleString('en-GB')
}

export function getHeadlinePrice(input: string | undefined): string {
  if (!input) return REGISTER_INTEREST
  const matches = input.match(PRICE_RE)
  if (!matches) return REGISTER_INTEREST
  const amounts = matches
    .map(m => parseInt(m.replace(/[^\d]/g, ''), 10))
    .filter(n => Number.isFinite(n) && n > 0)
  if (amounts.length === 0) return REGISTER_INTEREST
  return `From ${formatRoundedPrice(Math.min(...amounts))}`
}
