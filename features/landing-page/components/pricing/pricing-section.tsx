import { PricingPanel } from "@/features/landing-page/components/pricing/pricing-panel"

/** Ninth homepage section: collaboration packages from the design. */

export function PricingSection() {
  return (
    <section id="pricing" className="overflow-hidden bg-[#ddd6f6] py-16 sm:py-20">
      <div className="mx-auto w-[70vw] rounded-[2rem] border border-white/80 bg-white/25 px-4 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_rgba(80,70,120,0.06)] backdrop-blur-[1.08px] sm:rounded-[2.4rem] sm:px-8 sm:py-10 md:px-10 md:py-12">
        <PricingPanel />
      </div>
    </section>
  )
}
