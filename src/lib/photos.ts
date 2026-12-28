import { PHOTO_SIZES, PHOTO_WIDTHS } from '../data/photoSizes'

const small = (src: string, width: number) => src.replace('/images/', `/images/small/${width}/`).replace(/\.jpg$/, '.webp')

/** True for square and wide photos, false for upright ones, null when unknown. */
export function isWide(src: string | undefined): boolean | null {
  const size = src ? PHOTO_SIZES[src] : undefined
  return size ? size[0] > size[1] * 0.82 : null
}

/** The smallest copy, for blurred backdrops. */
export const tiny = (src: string | undefined) => (src && (PHOTO_SIZES[src]?.[0] ?? 0) > PHOTO_WIDTHS[0] ? small(src, PHOTO_WIDTHS[0]) : src)

/** Lets the browser download the smallest copy that is sharp at the size shown.
 * `sizes` is the width the photo takes on the page, as in the HTML attribute. */
export function photoSet(src: string, sizes: string): { src: string; srcSet?: string; sizes?: string } {
  const size = PHOTO_SIZES[src]
  if (!size) return { src }
  const copies = PHOTO_WIDTHS.filter((w) => w < size[0]).map((w) => `${small(src, w)} ${w}w`)
  return { src, srcSet: [...copies, `${src} ${size[0]}w`].join(', '), sizes }
}
