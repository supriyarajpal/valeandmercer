// Unsplash's `?w=` query param is the only sizing pattern these stock
// photos use, so a srcset can be derived by swapping that one number, no
// CMS/CDN config needed. Returns undefined for any other source (local
// files, etc.), callers should fall back to the plain `src` with no
// srcset/sizes in that case.
export function unsplashSrcSet(src: string, widths: number[] = [800, 1200, 1600, 2000]): string | undefined {
  if (!/\?.*\bw=\d+/.test(src)) return undefined
  return widths.map(w => `${src.replace(/\bw=\d+/, `w=${w}`)} ${w}w`).join(', ')
}
