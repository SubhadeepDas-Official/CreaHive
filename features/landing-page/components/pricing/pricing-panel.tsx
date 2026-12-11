"use client"

import { useState } from "react"

import { PricingCard } from "@/features/landing-page/components/pricing/pricing-card"
import { PricingConsult } from "@/features/landing-page/components/pricing/pricing-consult"
import { pricingPlans } from "@/features/landing-page/components/pricing/pricing-content"

/** White pricing sheet. The switch picks monthly or annual campaign prices. */

export function PricingPanel() {
  const [isAnnual, setIsAnnual] = useState(false)

  return (
    <div>
      <header className="text-center">
        <span className="inline-flex items-center rounded-full bg-[#c026ff] px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-white">
          PRICING
        </span>
        <h2 className="mt-5 text-[clamp(1.55rem,2.6vw,2.65rem)] leading-tight font-bold tracking-tight text-[#111111]">
          Creator Collaboration Packages
        </h2>
        <p className="mx-auto mt-2 max-w-[38rem] text-[13px] leading-relaxed text-[#8a8a8a] sm:text-sm">
          Flexible bundles to find, collaborate, and run campaigns with the right creators.
        </p>
      </header>

      <BillingSwitch isAnnual={isAnnual} onToggle={() => setIsAnnual((current) => !current)} />

      <div className="mt-8 rounded-[1.6rem] bg-[#f3f3f3] p-3 sm:p-4">
        <div className="grid items-stretch gap-3 md:grid-cols-2">
          {pricingPlans.map((plan) => (
            <PricingCard key={plan.id} plan={plan} isAnnual={isAnnual} />
          ))}
        </div>
      </div>

      <PricingConsult />
    </div>
  )
}

function BillingSwitch({ isAnnual, onToggle }: { isAnnual: boolean; onToggle: () => void }) {
  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px] font-semibold tracking-[0.14em]">
      <span className={isAnnual ? "text-[#b0b0b0]" : "text-[#2a2a2a]"}>MONTHLY</span>
      <button
        type="button"
        role="switch"
        aria-checked={isAnnual}
        aria-label="Bill annually and save 10 percent"
        onClick={onToggle}
        className={`relative h-6 w-11 rounded-full ${isAnnual ? "bg-[linear-gradient(90deg,#4338ca,#6b21a8)]" : "bg-[#e7e7e7]"}`}
      >
        <span
          className="absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.18)] transition-transform duration-200"
          style={{ transform: isAnnual ? "translateX(20px)" : "translateX(0)" }}
        />
      </button>
      <span className={isAnnual ? "text-[#2a2a2a]" : "text-[#b0b0b0]"}>
        ANNUALLY (SAVE 10%)
      </span>
    </div>
  )
}
