"use client"

/** Use the chart height as a payment-card minimum, allowing previews to grow without scrolling. */
import { useLayoutEffect, useRef, useState } from "react"
import { TotalSpentCard } from "@/features/brand/components/total-spent-card"
import { PendingPaymentsCard } from "@/features/brand/components/pending-payments-card"
import { brandYearlySpending } from "@/features/brand/spending"
import type { BrandData } from "@/features/brand/types"

export function BrandFinancialSummary({ data }: { data: BrandData }) {
  const chart = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number>()
  useLayoutEffect(() => {
    const element = chart.current
    if (!element) return
    const measure = () => setHeight(element.getBoundingClientRect().height)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <section
      className="grid items-start gap-3 lg:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]"
      aria-label="Spending and pending payments"
    >
      <div ref={chart} className="min-w-0">
        <TotalSpentCard
          years={brandYearlySpending(data)}
          caption={data.paymentsEnabled ? "Funded budgets including fees" : "Agreed creator pay"}
        />
      </div>
      <PendingPaymentsCard data={data} height={height} />
    </section>
  )
}
