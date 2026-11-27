import { ButtonLink, Container, Reveal } from '../components/ui'

export function About() {
  return (
    <Container className="pt-10 sm:pt-16">
      <div className="max-w-3xl">
        <p className="text-[14px] text-muted">Our story</p>
        <h1 className="font-display mt-3 text-balance text-[48px] leading-[1] sm:text-[72px]">A fertilizer company that starts with a soil test</h1>
      </div>
      <Reveal className="image-frame mt-12 aspect-[16/9] rounded-[32px]">
        <img src="/images/lookbook.jpg" alt="Fertilizer granules in weathered hands over dark garden soil" className="size-full object-cover" />
      </Reveal>
      <div className="mt-16 grid gap-12 lg:grid-cols-[1fr_2fr]">
        <Reveal>
          <p className="font-display text-[32px] leading-[1.1]">We started in 1998 with a borrowed spreader and forty acres of tired clay.</p>
        </Reveal>
        <Reveal delay={0.1} className="flex flex-col gap-5 text-[17px] leading-relaxed text-muted">
          <p>
            SeedPro began because the sacks on the shelf told us almost nothing. A number in large type, a picture of a lawn, and no explanation of what it would do to the ground underneath. We thought a fertilizer company could be plainer than that.
          </p>
          <p>
            So we test. Each season we run the same crop at five rates on the trial ground, dig up the roots, and weigh what comes off. The blends we sell are the ones that beat plain compost by enough to justify the sack. Anything that does not is quietly dropped.
          </p>
          <p>
            Every pack carries the full analysis, the rate per square metre, and the date it was blended. If a formula changes, we say so on the label rather than in a press release. Unopened sacks come back within thirty days, and anything that fails to feed is refunded under our sixty-day guarantee.
          </p>
          <ButtonLink to="/shop" className="mt-2 self-start">
            Shop the range
          </ButtonLink>
        </Reveal>
      </div>
      <dl className="mt-20 grid gap-8 border-t border-line pt-10 sm:grid-cols-3">
        {[
          ['Years blending', '28'],
          ['Trial ground', '40 acres'],
          ['Sacks shipped a year', '120k'],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-[14px] text-muted">{label}</dt>
            <dd className="font-display mt-2 text-[48px] leading-none">{value}</dd>
          </div>
        ))}
      </dl>
    </Container>
  )
}
