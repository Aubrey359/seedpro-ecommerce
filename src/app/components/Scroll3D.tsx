import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'

// 3D scroll showcase. Each card is a slot — swap the `image` (and title/subtitle)
// for the real product photos later. The carousel rotates as the page scrolls.
const scenes = [
  { title: 'DAP Plus', subtitle: 'Planting fertilizer', image: '/images/hero.jpg' },
  { title: 'CAN', subtitle: 'Top dressing', image: '/images/crop-fertilizer.jpg' },
  { title: 'Urea', subtitle: 'Nitrogen boost', image: '/images/lookbook.jpg' },
  { title: 'Foliar Feed', subtitle: 'Leaf nutrition', image: '/images/foliar.jpg' },
  { title: 'Lime', subtitle: 'Soil correction', image: '/images/crop-fertilizer.jpg' },
]

export function Scroll3D() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  // One full rotation of the carousel across the scroll range.
  const rotation = useTransform(scrollYProgress, [0, 1], [0, 360])

  const radius = 420

  return (
    <section ref={ref} className="relative" style={{ height: '300vh' }}>
      <div
        className="sticky top-0 h-screen flex items-center justify-center overflow-hidden bg-canvas"
        style={{ perspective: '1300px' }}
      >
        <div
          className="relative w-full max-w-6xl h-[70vh]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {scenes.map((scene, i) => {
            const baseAngle = (360 / scenes.length) * i

            const cardRotateY = useTransform(rotation, (r) => baseAngle + r)

            const opacity = useTransform(rotation, (r) => {
              if (reduce) return 1
              const angle = ((baseAngle + r) % 360 + 360) % 360
              const dist = Math.min(angle, 360 - angle)
              return dist < 50 ? 1 : 0.28
            })

            const scale = useTransform(rotation, (r) => {
              if (reduce) return 1
              const angle = ((baseAngle + r) % 360 + 360) % 360
              const dist = Math.min(angle, 360 - angle)
              return dist < 50 ? 1.06 : 0.82
            })

            return (
              <motion.div
                key={i}
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  rotateY: reduce ? 0 : cardRotateY,
                  translateZ: reduce ? 0 : radius,
                  opacity,
                  scale,
                  transformStyle: 'preserve-3d',
                }}
              >
                <div className="w-[260px] h-[340px] rounded-[20px] overflow-hidden border border-line bg-surface shadow-soft flex flex-col">
                  <div className="relative flex-1 overflow-hidden">
                    <img
                      src={scene.image}
                      alt={scene.title}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                    {/* placeholder hint for future image swaps */}
                    <span className="absolute top-3 right-3 rounded-full bg-surface/80 px-2 py-0.5 text-[10px] text-muted backdrop-blur">
                      slot {i + 1}
                    </span>
                  </div>
                  <div className="p-4">
                    <p className="font-display text-[20px] leading-none">{scene.title}</p>
                    <p className="mt-1.5 text-[13px] text-muted">{scene.subtitle}</p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[12px] uppercase tracking-[0.2em] text-faint">
          Scroll to explore
        </div>
      </div>
    </section>
  )
}
