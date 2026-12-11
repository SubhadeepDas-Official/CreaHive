import { FaqPanel } from "@/features/landing-page/components/faq/faq-panel"

/** Tenth homepage section: the FAQ sheet from the design. */

export function FaqSection() {
  return (
    <section id="faq" className="bg-[#eff0f4] py-16 sm:py-20">
      <div className="mx-auto w-[80vw] rounded-[2rem] border border-white/80 bg-white/25 px-5 py-8 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_10px_30px_rgba(80,70,120,0.06)] backdrop-blur-[1.08px] sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        <FaqPanel />
      </div>
    </section>
  )
}
