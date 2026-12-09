// Data for the home page's "New Homes" teaser section (see
// components/NewHomesSection.tsx). Server-only: reads lib/developments, which
// reads the filesystem at build time.
//
// To change which three developments appear on the home page, edit this list
// only. The price shown is the single rounded "From £X" headline computed
// here (see lib/price.ts), never the raw per unit type breakdown. The title
// is the development heading (street + city, or an editorial displayName);
// never a developer or development name.
import { developments } from './developments'
import { developmentHeading } from './developmentTitle'
import { getDevelopmentAssets, developmentHeroImage, developmentHasPhotos } from './developmentAssets'
import { getHeadlinePrice } from './price'

export const NEW_HOMES_SLUGS = [
  'cuba-street-london',
  'melton-road-nottingham',
  'goulden-street-manchester',
]

export type NewHomesCard = {
  slug: string
  /** Street + city heading, e.g. "Cuba Street, London". Never a developer name. */
  title: string
  /** City-only, for the card's small top-left pill, e.g. "London". */
  city: string
  /** Full locality line, e.g. "Ancoats, Manchester", for the small gold location line. */
  location: string
  /** "From £X" or "Register your interest" (see lib/price.ts). */
  price: string
  heroImage: string
  imageAlt: string
}

function cityOf(locality: string): string {
  return locality.split(',').map(s => s.trim()).filter(Boolean).pop() || locality
}

export function getNewHomesCards(): NewHomesCard[] {
  return NEW_HOMES_SLUGS
    .map(slug => developments.find(d => d.slug === slug))
    .filter((dev): dev is NonNullable<typeof dev> => dev != null)
    .map(dev => {
      const base = getDevelopmentAssets(dev.slug)
      const gallery = dev.gallery && dev.gallery.length > 0 ? dev.gallery : base.images
      const hasPhotos = gallery.length > 0 || developmentHasPhotos(dev.slug)
      const title = developmentHeading(dev)
      const locality = dev.locality || ''
      return {
        slug: dev.slug,
        title,
        city: cityOf(locality),
        location: locality,
        price: getHeadlinePrice(dev.price),
        heroImage: gallery[0] ?? developmentHeroImage(dev.slug),
        imageAlt: hasPhotos ? title : '',
      }
    })
}
