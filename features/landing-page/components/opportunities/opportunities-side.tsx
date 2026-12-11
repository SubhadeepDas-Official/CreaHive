"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Image from "next/image"
import { ArrowIcon, ChartLine, ClockIcon } from "@/features/landing-page/components/opportunities/opportunities-icons"

/** Right-hand stack of the opportunities bento: date, chart, budget, and apply. */

export function SideStack() {
  return (
    <div className="grid grid-cols-2 items-stretch gap-3">
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3 self-start rounded-full bg-[#e7ebe3] py-1.5 pr-4 pl-1.5">
          <span className="grid size-12 place-items-center rounded-full bg-neutral-950 text-[18px] font-bold text-white">
            19
          </span>
          <span className="text-[13px] leading-tight font-semibold text-neutral-950">
            Tue,
            <br />
            January
          </span>
        </div>
        <article className="relative min-h-[180px] flex-1 overflow-hidden rounded-[26px] bg-neutral-950 p-4 text-white">
          <p className="text-[15px] leading-tight font-semibold">
            Active
            <br />
            Campaigns
          </p>
          <span className="absolute bottom-[5.6rem] left-[52%] -translate-x-1/2 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-neutral-950">
            +40%
          </span>
          <ChartLine />
        </article>
      </div>
      <div className="flex flex-col gap-3">
        <article className="rounded-[24px] bg-[#c5cbb8] p-4">
          <div className="flex items-start gap-2 text-[12px] leading-tight text-neutral-800">
            <ClockIcon />
            <span>
              Avg. campaign
              <br />
              budget
            </span>
          </div>
          <p className="mt-3 text-[1.7rem] font-semibold tracking-[-0.03em] text-neutral-950">₹58,000</p>
        </article>
        <ApplyCard />
      </div>
    </div>
  )
}

const arrowSize = 56
const arrowRadius = arrowSize / 2
// Center sits inside the corner so most of the circle hangs outside the card.
const arrowCenter = 16
// One gap for the circle: to the card, to the chart on the left, and to the budget card above.
const aroundArrow = 16
const notchGap = aroundArrow
const notchRadius = arrowRadius + notchGap
// gap-3 is 12px. The circle already uses that up, so the card is inset until 16px remains.
const stackGap = 12
const arrowOverhang = arrowRadius - arrowCenter
const cardInset = aroundArrow - stackGap + arrowOverhang
const outerRadius = 28
// Rounds the two spots where the straight edges meet the circular cutout.
const cornerFillet = 16

/** Card outline: rounded rectangle, with a circular bite whose two joins are filleted. */
function applyCardPath(width: number, height: number) {
  const notch = notchRadius
  const fillet = cornerFillet
  const center = arrowCenter
  const along = center + Math.sqrt((notch + fillet) ** 2 - (fillet - center) ** 2)
  const reach = notch / (notch + fillet)
  const topOnCircle = {
    x: center + (along - center) * reach,
    y: center + (fillet - center) * reach,
  }
  const leftOnCircle = {
    x: center + (fillet - center) * reach,
    y: center + (along - center) * reach,
  }
  const n = (value: number) => value.toFixed(2)

  return [
    `M ${n(along)} 0`,
    `H ${n(width - outerRadius)}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 ${n(width)} ${outerRadius}`,
    `V ${n(height - outerRadius)}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 ${n(width - outerRadius)} ${n(height)}`,
    `H ${outerRadius}`,
    `A ${outerRadius} ${outerRadius} 0 0 1 0 ${n(height - outerRadius)}`,
    `V ${n(along)}`,
    `A ${fillet} ${fillet} 0 0 1 ${n(leftOnCircle.x)} ${n(leftOnCircle.y)}`,
    `A ${notch} ${notch} 0 0 0 ${n(topOnCircle.x)} ${n(topOnCircle.y)}`,
    `A ${fillet} ${fillet} 0 0 1 ${n(along)} 0`,
    "Z",
  ].join(" ")
}

/** Apply card. The corner is cut so the card edge sits just beside the arrow. */
function ApplyCard() {
  const shapeRef = useRef<HTMLDivElement>(null)
  const [shape, setShape] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const node = shapeRef.current
    if (!node) return
    const measure = () => setShape({ width: node.clientWidth, height: node.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const notch = `radial-gradient(circle at ${arrowCenter}px ${arrowCenter}px, transparent ${notchRadius}px, #000 ${notchRadius + 1}px)`
  const clip = shape.width > 0 ? `path('${applyCardPath(shape.width, shape.height)}')` : undefined

  return (
    <article
      className="relative min-h-[176px] flex-1"
      style={{ marginTop: cardInset, marginLeft: cardInset }}
    >
      <div
        ref={shapeRef}
        className="absolute inset-0 overflow-hidden rounded-[28px] bg-white"
        style={
          clip
            ? { clipPath: clip, WebkitClipPath: clip }
            : { maskImage: notch, WebkitMaskImage: notch }
        }
      >
        <div
          aria-hidden
          className="absolute right-0 bottom-0 h-[88%] w-[78%]"
          style={{
            background:
              "radial-gradient(circle at 72% 72%, #d8ff45 0%, #edff9a 32%, rgba(255,255,255,0) 68%)",
          }}
        />
        <Image
          src="/marketing/opportunities/apply.png"
          alt="Creator ready to apply"
          width={770}
          height={819}
          className="absolute right-[-8%] bottom-[-2%] h-[108%] w-[72%] object-contain object-right-bottom"
        />
      </div>
      <p className="absolute bottom-[12%] left-[7%] z-10 text-[clamp(1.35rem,1.6vw,1.85rem)] leading-[0.9] font-extrabold tracking-[-0.05em] text-neutral-950">
        Apply
        <br />
        Now
      </p>
      <span
        className="absolute z-10 grid size-14 place-items-center rounded-full bg-[#e4fb67] text-neutral-950"
        style={{ top: arrowCenter - arrowRadius, left: arrowCenter - arrowRadius }}
      >
        <ArrowIcon className="size-5" />
      </span>
    </article>
  )
}
