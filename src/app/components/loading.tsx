import { useState, type CSSProperties, type ImgHTMLAttributes } from 'react'

import { useT } from '../../i18n'
import { isWide, photoSet, tiny } from '../../lib/photos'
import { cx } from '../lib/cx'

/** The two leaves from the SeedPro logo, unfolding in turn. Takes the text colour. */
export function LeafLoader({ className, label }: { className?: string; label?: string }) {
  return (
    <svg viewBox="604 18 270 236" fill="currentColor" className={cx('leaf-loader', className ?? 'size-5')} role={label ? 'status' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <path d="M705.8 192.0C700.6 191.4 691.7 187.7 687.3 184.4C671.9 172.9 660.1 157.1 655.0 141.2C654.4 139.3 653.6 136.8 653.2 135.5C652.8 134.3 652.3 132.3 652.2 131.0C652.0 129.8 651.7 128.5 651.5 128.2C651.2 127.8 651.0 126.3 650.0 115.8C649.8 113.3 649.4 109.9 649.1 108.2C648.8 106.6 648.3 103.8 648.1 102.0C644.9 82.3 637.1 64.6 625.8 51.5C622.2 47.4 622.2 46.4 625.7 45.9C626.5 45.7 628.7 45.3 630.5 44.9C635.0 44.0 666.2 44.0 673.5 44.9C681.1 45.9 688.6 47.3 696.5 49.4C699.1 50.1 701.7 50.7 702.2 50.9C702.8 51.0 703.7 51.3 704.2 51.5C704.8 51.7 706.5 52.3 708.0 52.7C709.5 53.2 711.2 53.9 711.8 54.2C712.3 54.5 713.9 55.2 715.2 55.7C719.0 57.1 731.2 63.8 735.8 66.9C741.7 71.0 752.0 81.4 752.0 83.3C752.0 85.8 744.0 97.5 737.1 105.2C735.2 107.4 729.7 115.2 727.7 118.8C724.7 124.0 719.7 136.6 718.8 141.2C718.6 142.1 718.2 144.3 717.8 146.2C716.6 151.5 715.9 163.0 716.4 168.5C717.1 176.0 716.7 176.0 710.6 168.5C706.8 163.8 696.0 147.4 692.9 141.7C690.5 137.2 689.9 137.4 689.9 142.6C689.9 149.1 693.4 155.9 703.5 169.3C704.7 170.9 706.4 173.2 707.2 174.3C708.1 175.5 711.3 179.7 714.3 183.7C718.7 189.4 719.8 191.1 719.3 191.5C718.4 192.2 709.7 192.5 705.8 192.0Z" />
      <path d="M777.4 230.5C770.9 229.5 763.7 224.4 760.5 218.4C756.0 210.0 755.4 197.7 758.7 180.5C761.9 164.1 762.6 160.9 764.3 155.6C766.4 149.0 766.4 148.8 763.0 151.2C755.5 156.7 753.2 163.6 749.5 191.0C746.3 215.1 746.6 214.2 742.4 210.6C736.7 205.7 733.0 200.4 729.5 191.8C726.8 185.2 725.4 167.2 726.7 156.7C728.9 139.6 735.5 123.5 745.5 110.5C746.5 109.2 749.2 105.7 751.5 102.7C755.7 97.3 760.3 91.2 761.2 89.6C761.5 89.1 762.4 87.7 763.3 86.5C765.7 83.0 769.4 76.1 772.5 69.4C773.8 66.3 778.3 52.8 778.7 50.5C778.9 49.5 779.2 47.6 779.5 46.2C779.8 44.9 780.2 41.3 780.5 38.3C781.1 31.7 781.6 31.0 784.0 32.6C785.0 33.2 786.3 34.0 787.0 34.3C790.6 36.0 813.8 58.5 820.1 66.5C827.8 76.3 831.4 81.5 836.1 89.7C838.8 94.4 841.0 98.5 841.0 98.8C841.0 99.0 841.6 100.5 842.4 102.0C850.2 117.2 854.3 136.5 853.0 152.4C852.5 158.8 849.5 172.6 848.5 173.7C848.2 174.0 848.0 174.6 848.0 175.0C848.0 176.8 841.6 189.9 838.7 194.2C832.3 203.5 823.7 213.0 817.5 217.4C813.7 220.0 805.6 225.0 805.1 225.0C804.9 225.0 803.6 225.5 802.2 226.2C794.0 230.1 785.3 231.6 777.4 230.5Z" />
    </svg>
  )
}

export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span aria-hidden className={cx('skeleton block rounded-[6px]', className)} style={style} />
}

/** Same shape as ProductCard, so nothing jumps when the products arrive. */
export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cx('flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface', className)}>
      <Skeleton className="aspect-[4/5] w-full rounded-none" />
      <div className="flex flex-col p-4">
        <Skeleton className="my-1 h-3.5 w-3/4" />
        <Skeleton className="mt-1.5 h-3 w-full" />
        <div className="mt-3 flex h-10 items-center justify-between">
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="round size-10 rounded-full" />
        </div>
      </div>
    </div>
  )
}

export function ProductCardSkeletons({ count, className }: { count: number; className?: string }) {
  const t = useT()
  return (
    <>
      <span className="sr-only" role="status">
        {t('Loading products')}
      </span>
      {Array.from({ length: count }, (_, i) => (
        <ProductCardSkeleton key={i} className={className} />
      ))}
    </>
  )
}

/**
 * A photo over a shimmer that shows until it has loaded. The photo is never
 * hidden, so on a slow connection it appears as it downloads. The parent must
 * be positioned. Upright photos fill the frame; square and wide ones (posters,
 * bags lying flat) stay whole, on a blurred copy of themselves.
 */
export function Photo({ className, src = '', sizes = '(min-width: 1024px) 310px, 50vw', ...rest }: Omit<ImgHTMLAttributes<HTMLImageElement>, 'style' | 'srcSet'>) {
  const [loaded, setLoaded] = useState(false)
  const [measured, setMeasured] = useState<boolean | null>(null)
  const wide = isWide(src) ?? measured
  const finish = (img: HTMLImageElement) => {
    setMeasured(img.naturalWidth > img.naturalHeight * 0.82)
    setLoaded(true)
  }
  return (
    <>
      {!loaded && <Skeleton className="absolute inset-0 rounded-none" />}
      {loaded && wide && <img src={tiny(src)} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-xl" />}
      <img
        {...rest}
        {...photoSet(src, sizes)}
        // A cached photo can finish before React attaches onLoad.
        ref={(img) => {
          if (img?.complete && img.naturalWidth > 0 && !loaded) finish(img)
        }}
        onLoad={(e) => finish(e.currentTarget)}
        onError={() => setLoaded(true)}
        className={cx('relative size-full transition-[scale] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]', wide ? 'object-contain' : 'object-cover', className)}
      />
    </>
  )
}
