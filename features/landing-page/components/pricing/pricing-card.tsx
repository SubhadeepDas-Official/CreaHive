import Link from "next/link"

import { routes } from "@/config/routes"
import { campaignPrice, pricingPlans } from "@/features/landing-page/components/pricing/pricing-content"

/** One package card inside the pricing tray. */

type Plan = (typeof pricingPlans)[number]

export function PricingCard({ plan, isAnnual }: { plan: Plan; isAnnual: boolean }) {
  const isPopular = "popular" in plan && plan.popular

  return (
    <article
      className={
        isPopular
          ? "relative flex flex-col rounded-[1.35rem] border border-[#ececec] bg-white px-5 py-5 sm:px-6"
          : "flex flex-col px-3 py-3 sm:px-4 sm:py-4"
      }
    >
      {isPopular ? <PopularBadge /> : null}
      {plan.id === "starter" ? <StarterMark /> : <GrowthMark />}
      <h3 className="mt-4 text-lg font-bold tracking-tight text-[#161616]">{plan.name}</h3>
      <p className="mt-1 text-[13px] leading-snug text-[#8d8d8d]">{plan.summary}</p>
      <p className="mt-5 flex items-end gap-1.5 text-[#161616]">
        <span className="text-[1.85rem] leading-none font-bold tracking-tight">
          {campaignPrice(plan.monthlyRupees, isAnnual)}
        </span>
        <span className="pb-0.5 text-[13px] text-[#9a9a9a]">/Campaign</span>
      </p>
      <div className="mt-5 border-t border-[#e6e6e6] pt-4">
        <p className="text-[13px] font-semibold text-[#3a3a3a]">{plan.includedLabel}</p>
        <ul className="mt-3 space-y-2">
          {plan.items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-[13px] leading-snug text-[#4a4a4a]">
              <Check />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <Link
        href={routes.getStarted}
        className={`mx-auto mt-6 mb-1 inline-flex h-10 w-[88%] items-center justify-center rounded-full text-[13px] font-medium text-white ${isPopular ? "bg-[linear-gradient(90deg,#2563eb,#6d28d9)]" : "bg-[#111111]"}`}
      >
        {plan.cta}
      </Link>
    </article>
  )
}

function PopularBadge() {
  return (
    <span className="absolute top-4 right-4 inline-flex items-center justify-center rounded-full bg-[#bbfa05] px-2.5 py-1 text-center text-[11px] font-medium text-[#1c1c1c]">
      Most Popular
    </span>
  )
}

function StarterMark() {
  return (
    <span className="grid size-11 place-items-center rounded-[0.9rem] bg-[#1c1c1c]">
      <span className="size-4 rounded-full border-2 border-white" />
    </span>
  )
}

function GrowthMark() {
  return (
    <span className="grid size-11 place-items-center rounded-[0.9rem] bg-[#f7f7f7]">
      <span
        className="size-6 rounded-full blur-[0.4px]"
        style={{
          background:
            "radial-gradient(circle at 32% 30%, #ffffff 0%, #ffd0ee 34%, #9fd0ff 68%, #ffe7a3 100%)",
        }}
      />
    </span>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" className="mt-0.5 size-3.5 shrink-0" aria-hidden>
      <path
        d="M3.2 8.2 6.4 11.3 12.8 4.7"
        fill="none"
        stroke="#1c1c1c"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
