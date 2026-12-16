"use client"

import { useEffect, useRef, useState } from "react"
import { MONTH_LABELS } from "@/config/calendar"
import { formatPaise } from "@/lib/money"

/** Month line that fills the slot between the amount and the year or month list. */

const LEFT = 13
const RIGHT = 2
const TOP = 26
const BOTTOM = 18

export function MonthlyAmountChart({
  values,
  labels = MONTH_LABELS,
  activeIndex,
  ariaLabel = "Earnings by month",
  className = "h-28",
  currencyAxis = false,
}: {
  values: number[]
  labels?: readonly string[]
  activeIndex?: number
  ariaLabel?: string
  className?: string
  currencyAxis?: boolean
}) {
  const node = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    if (!currencyAxis || !node.current) return
    const element = node.current
    const measure = () => setWidth(element.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [currencyAxis])
  // Reserve a fixed amount-label column, and stagger month names in narrow cards.
  const left = currencyAxis ? Math.min(40, 5600 / (width || 440)) : LEFT
  const right = currencyAxis ? Math.max(RIGHT, 1200 / (width || 440)) : RIGHT
  const staggerLabels = currencyAxis && width > 0 && width < 360
  const parts = currencyAxis ? [0, ...ticks()] : ticks()
  const [hover, setHover] = useState<number | null>(null)
  const peak = values.reduce(
    (best, value, index) => (value > (values[best] ?? 0) ? index : best),
    0
  )
  const focus = hover ?? activeIndex ?? peak
  const top = axisTop(values)
  const points = plotPoints(values, top, left, right)
  const line = `M${points.map((point) => `${point.x},${point.y}`).join(" L")}`
  const floor = 100 - BOTTOM
  const focusPoint = points[focus]

  return (
    <div
      ref={node}
      className={`relative w-full text-white/55 ${className}`}
      onPointerMove={(event) =>
        setHover(nearestIndex(event.clientX, event.currentTarget, points))
      }
      onPointerLeave={() => setHover(null)}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        role="img"
        aria-label={ariaLabel}
      >
        {parts.map((part) => (
          <line
            key={part}
            x1={left}
            x2={100 - right}
            y1={tickY(part)}
            y2={tickY(part)}
            stroke="currentColor"
            strokeOpacity="0.2"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {points.map((point) => (
          <line
            key={`grid-${point.x}`}
            x1={point.x}
            x2={point.x}
            y1={TOP}
            y2={floor}
            stroke="currentColor"
            strokeOpacity="0.16"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <path
          d={`${line} L${points.at(-1)?.x ?? left},${floor} L${points[0]?.x ?? left},${floor} Z`}
          className="text-hive-lime"
          fill="currentColor"
          opacity="0.16"
        />
        <path
          d={line}
          className="text-hive-lime"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {parts.map((part) => (
        <span
          key={part}
          className="absolute -translate-y-1/2 text-[10px]"
          style={{ left: 0, top: `${tickY(part)}%` }}
        >
          {currencyAxis ? formatPaise(top * part) : compactRupees(top * part)}
        </span>
      ))}
      {points.map((point, index) => (
        <span
          key={`dot-${point.x}`}
          className={`absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-hive-lime ${index === focus ? "bg-hive-lime" : "bg-zinc-950"}`}
          style={{ left: `${point.x}%`, top: `${point.y}%` }}
        />
      ))}
      {points.map((point, index) => (
        <span
          key={labels[index]}
          className={`absolute -translate-x-1/2 text-[10px] ${index === focus ? "font-bold text-white underline" : ""}`}
          style={{
            left: `${point.x}%`,
            bottom: staggerLabels && index % 2 === 0 ? 18 : 0,
          }}
        >
          {labels[index]}
        </span>
      ))}
      {focusPoint ? <ChartTip point={focusPoint} /> : null}
    </div>
  )
}

function ChartTip({ point }: { point: PlotPoint }) {
  const shift =
    point.x < 22
      ? "translate(0, -120%)"
      : point.x > 78
        ? "translate(-100%, -120%)"
        : "translate(-50%, -120%)"
  return (
    <span
      className="dashboard-overlay pointer-events-none absolute flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold whitespace-nowrap text-white"
      style={{ left: `${point.x}%`, top: `${point.y}%`, transform: shift }}
    >
      <span className="grid size-3.5 place-items-center rounded-full bg-hive-lime text-zinc-950">
        ↑
      </span>
      {formatPaise(point.value)}
    </span>
  )
}

type PlotPoint = { x: number; y: number; value: number }

function ticks() {
  return [0.25, 0.5, 0.75, 1]
}

function tickY(part: number) {
  return TOP + (1 - part) * (100 - TOP - BOTTOM)
}

function plotPoints(
  values: number[],
  top: number,
  left: number,
  right: number
): PlotPoint[] {
  const width = 100 - left - right
  return values.map((value, index) => ({
    x:
      left +
      (values.length === 1 ? width / 2 : (index / (values.length - 1)) * width),
    y: tickY(value / top),
    value,
  }))
}

function nearestIndex(
  clientX: number,
  node: HTMLDivElement,
  points: PlotPoint[]
) {
  const rect = node.getBoundingClientRect()
  const x = ((clientX - rect.left) / rect.width) * 100
  return points.reduce(
    (best, point, index) =>
      Math.abs(point.x - x) < Math.abs((points[best]?.x ?? 0) - x)
        ? index
        : best,
    0
  )
}

function axisTop(values: number[]) {
  const rough = Math.max(...values, 1) * 1.25
  const steps = [25000, 50000, 100000, 250000, 500000]
  const step = steps.find((item) => rough / item <= 4) ?? 500000
  return Math.ceil(rough / step) * step
}

function compactRupees(paise: number) {
  const rupees = Math.round(paise / 100)
  if (rupees >= 1000) {
    const thousands = rupees / 1000
    const text = Number.isInteger(thousands)
      ? String(thousands)
      : thousands.toFixed(1)
    return `${text}k`
  }
  return String(rupees)
}
