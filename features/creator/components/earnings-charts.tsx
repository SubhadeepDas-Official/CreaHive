"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { IndianRupee, Wallet } from "lucide-react"
import { glassPanel } from "@/components/shared/glass"
import { EarningsChart } from "@/features/creator/components/earnings-chart"
import { formatPaise } from "@/lib/money"

/** Two home cards. The month list changes only the monthly card. The year list changes only the yearly total. */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const hiddenScrollbar = "overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"

export function EarningsCharts({
  years,
  monthPayouts,
  nowYear,
  nowMonth,
}: {
  years: { year: number; months: number[] }[]
  monthPayouts: { month: number; items: { brand: string; campaign: string; detail: string; netPaise: number }[] }[]
  nowYear: number
  nowMonth: number
}) {
  const sorted = [...years].sort((a, b) => b.year - a.year)
  const current = sorted.find((item) => item.year === nowYear) ?? sorted[0]
  const [year, setYear] = useState(current?.year ?? nowYear)
  const [monthIndex, setMonthIndex] = useState(Math.min(Math.max(nowMonth - 1, 0), 11))
  const selected = sorted.find((item) => item.year === year) ?? sorted[0]
  if (!current || !selected) return null

  const monthNet = current.months[monthIndex] ?? 0
  const priorYear = sorted.find((item) => item.year === current.year - 1)
  const earlierNet = monthIndex > 0 ? (current.months[monthIndex - 1] ?? 0) : (priorYear?.months[11] ?? 0)
  const monthChange = changeFrom(monthNet, earlierNet)
  const payouts = monthPayouts.find((item) => item.month === monthIndex + 1)?.items ?? []
  const yearNet = sum(selected.months)
  const prior = sorted.find((item) => item.year === selected.year - 1)
  const yearChange = changeFrom(yearNet, prior ? sum(prior.months) : 0)
  const monthLabel = monthIndex === nowMonth - 1 ? "Earned this month" : `Earned in ${MONTHS[monthIndex]}`

  return (
    <section className="grid gap-3">
      <h2 className="text-lg font-semibold">Earnings</h2>
      <div className="grid gap-3 lg:grid-cols-2">
        <ChartCard
          icon={<Wallet size={16} aria-hidden />}
          label={monthLabel}
          value={formatPaise(monthNet)}
          trend={`${monthChange.text} from last month`}
          up={monthChange.up}
          tone="glass"
          detail={<PayoutList items={payouts} />}
          menu={<ScrollMenu label="Month" items={monthItems()} value={String(monthIndex)} onChange={(id) => setMonthIndex(Number(id))} />}
        />
        <ChartCard
          icon={<IndianRupee size={16} aria-hidden />}
          label="Total earned"
          value={formatPaise(yearNet)}
          trend={prior ? `${yearChange.text} from last year` : `Paid in ${selected.year}`}
          up={yearChange.up}
          months={selected.months}
          tone="ink"
          menu={<ScrollMenu label="Year" items={sorted.map((item) => ({ id: String(item.year), label: String(item.year) }))} value={String(selected.year)} onChange={(id) => setYear(Number(id))} />}
        />
      </div>
    </section>
  )
}

function keepSelectedVisible(node: HTMLButtonElement | null) {
  const list = node?.parentElement
  if (!node || !list) return
  const top = node.offsetTop
  const bottom = top + node.offsetHeight
  if (top < list.scrollTop) list.scrollTop = top
  if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight
}

function monthItems() {
  return MONTHS.map((label, index) => ({ id: String(index), label }))
}

function ScrollMenu({
  label,
  items,
  value,
  onChange,
}: {
  label: string
  items: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
}) {
  return (
    <div role="listbox" aria-label={label} className={`grid h-full auto-rows-[20%] rounded-2xl border border-white/15 ${hiddenScrollbar}`}>
      {items.map((item) => {
        const selected = item.id === value
        return (
          <button
            key={item.id}
            type="button"
            role="option"
            aria-selected={selected}
            ref={selected ? keepSelectedVisible : undefined}
            onClick={() => onChange(item.id)}
            className={`flex items-center justify-center rounded-lg px-1 text-center text-xs font-semibold ${selected ? "bg-hive-lime text-zinc-950" : "text-white/70 hover:bg-white/10"}`}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}

function PayoutList({ items }: { items: { brand: string; campaign: string; detail: string; netPaise: number }[] }) {
  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-3">
      <h3 className="shrink-0 text-xs font-semibold uppercase tracking-wide text-white/70">Campaigns for this month</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-white/70">No payouts this month.</p>
      ) : (
        <ol className={`mt-2 min-h-0 flex-1 list-decimal space-y-3 pl-5 marker:font-semibold marker:text-hive-lime ${hiddenScrollbar}`}>
          {items.map((item) => (
            <li key={`${item.brand}-${item.campaign}`} className="text-sm">
              <span className="flex items-start justify-between gap-3">
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{item.campaign}</span>
                  <span className="block truncate text-xs text-white/70">{item.brand}</span>
                  <span className="block truncate text-xs text-white/55">{item.detail}</span>
                </span>
                <span className="shrink-0 font-semibold text-hive-lime">{formatPaise(item.netPaise)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function ChartCard({
  icon,
  label,
  value,
  trend,
  up,
  months,
  labels,
  activeIndex,
  tone,
  menu,
  detail,
}: {
  icon: ReactNode
  label: string
  value: string
  trend: string
  up: boolean
  months?: number[]
  labels?: string[]
  activeIndex?: number
  tone: "glass" | "ink"
  menu: ReactNode
  detail?: ReactNode
}) {
  const shell = tone === "ink" ? "rounded-[28px] border border-white/20 bg-zinc-950/75 text-white" : glassPanel
  const amount = tone === "ink" ? "text-hive-lime" : ""
  const textRef = useRef<HTMLDivElement>(null)
  const [textWidth, setTextWidth] = useState(0)
  useEffect(() => {
    const node = textRef.current
    if (!node) return
    const update = () => setTextWidth(node.offsetWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return (
    <article className={`relative flex items-center gap-3 p-4 ${shell}`}>
      <div ref={textRef} className="w-max max-w-[42%] shrink-0">
        <span className="grid size-8 place-items-center rounded-xl bg-hive-lime text-zinc-950">{icon}</span>
        <p className="mt-2 text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
        <p className={`mt-1 text-2xl font-semibold tracking-tight ${amount}`}>{value}</p>
        <p className={`mt-1 text-xs font-medium ${up ? "text-hive-lime" : "text-rose-400"}`}>{trend}</p>
      </div>
      {detail ? (
        <div className="min-w-0 flex-1" />
      ) : (
        <div className="min-w-0 flex-1 pr-20">
          <EarningsChart values={months ?? []} labels={labels} activeIndex={activeIndex} />
        </div>
      )}
      {detail ? (
        <div className="absolute top-[9.5%] right-[6.25rem] bottom-[9.5%] min-w-0" style={{ left: textWidth + 28 }}>
          {detail}
        </div>
      ) : null}
      <div className="absolute top-[5%] right-4 bottom-[5%] w-[4.5rem]">{menu}</div>
    </article>
  )
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0)
}

function changeFrom(current: number, previous: number) {
  if (previous <= 0) return { text: current > 0 ? "New" : "No change", up: current >= previous }
  const pct = Math.round(((current - previous) * 1000) / previous) / 10
  const sign = pct > 0 ? "+" : ""
  return { text: `${sign}${pct}%`, up: pct >= 0 }
}
