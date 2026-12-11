import { BundleCard } from "@/features/landing-page/components/bundle/bundle-card"
import { bundles } from "@/features/landing-page/components/bundle/bundle-content"
import { LimeScribble } from "@/features/landing-page/components/hero/hero-marks"

/** Fifth homepage section: three creator package cards from the design. */

export function BundleSection() {
  return (
    <section id="bundles" className="bg-[#eef2fd] px-6 py-12 sm:px-10 md:py-14">
      <header className="mx-auto max-w-[40rem] text-center">
        <h2 className="inline-flex flex-col items-center gap-0 text-[clamp(2.1rem,4.2vw,3.35rem)] leading-none font-extrabold tracking-[-0.045em] text-neutral-950">
          <span>Creator</span>
          <span className="relative -mt-[0.28em] text-[1.35em] text-[#bbfa05]">
            Bundles
            <LimeScribble className="absolute -right-2 -bottom-7 h-9 w-[15.75rem] max-w-none" />
          </span>
        </h2>
        <p className="mt-10 text-[15px] text-[#6e729c] sm:text-base">
          pre-curated creator packages for any goal, budget, and industry
        </p>
      </header>

      <ul className="mx-auto mt-8 grid w-[80vw] grid-cols-1 gap-6 md:mt-10 md:grid-cols-3 md:gap-x-12">
        {bundles.map((bundle) => (
          <li key={bundle.id}>
            <BundleCard bundle={bundle} />
          </li>
        ))}
      </ul>
    </section>
  )
}
