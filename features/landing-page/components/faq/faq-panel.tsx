"use client"

import { useLayoutEffect, useRef, useState } from "react"
import Link from "next/link"

import { routes } from "@/config/routes"
import { defaultFaqId, faqSets, type FaqAudience } from "@/features/landing-page/components/faq/faq-content"

/** FAQ sheet. Hovering a question lets its answer flow open. A tap does the same on touch. */

const purple = "#8658f6"
const ink = "#120a2e"

type Audience = FaqAudience

export function FaqPanel() {
  const [audience, setAudience] = useState<Audience>("brands")
  const [openId, setOpenId] = useState(defaultFaqId("brands"))
  // Tallest list with one answer open. Keeps the white card still on pill
  // changes and on hover, without painting both lists at once.
  const [listMinHeight, setListMinHeight] = useState<number>()
  const items = faqSets[audience]

  function showAudience(next: Audience) {
    setAudience(next)
    setOpenId(defaultFaqId(next))
  }

  return (
    <div className="grid items-stretch gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-12">
      <div className="flex h-full flex-col justify-between">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em]" style={{ color: purple }}>
            <span className="size-1.5 rounded-full" style={{ background: purple }} />
            FAQ
          </p>
          <h2
            className="mt-4 text-[clamp(2.1rem,3.5vw,3.25rem)] leading-[1.02] font-bold tracking-tight"
            style={{ color: ink }}
          >
            Frequently
            <br />
            Asked Questions
          </h2>
          <div className="mt-7 flex flex-wrap gap-2">
            <AudiencePill
              label="For Brands"
              selected={audience === "brands"}
              onSelect={() => showAudience("brands")}
            />
            <AudiencePill
              label="For Creators"
              selected={audience === "creators"}
              onSelect={() => showAudience("creators")}
            />
          </div>
        </div>

        <div className="mt-12 lg:mt-16">
          <h3 className="text-base font-bold" style={{ color: ink }}>
            Still have a question?
          </h3>
          <p className="mt-2 max-w-[18rem] text-[13px] leading-relaxed text-[#8a8698]">
            Our team is here to help. Get in touch and we&apos;ll get back to you soon.
          </p>
          <Link
            href={routes.getStarted}
            className="mt-5 inline-flex h-10 items-center rounded-full px-5 text-sm font-medium text-white"
            style={{ background: purple }}
          >
            Contact Us
          </Link>
        </div>
      </div>

      <div>
        <ul
          className="space-y-3"
          style={listMinHeight === undefined ? undefined : { minHeight: listMinHeight }}
          onPointerLeave={(event) => {
            const next = event.relatedTarget
            if (next instanceof Node && event.currentTarget.contains(next)) return
            setOpenId(defaultFaqId(audience))
          }}
        >
          {items.map((item) => (
            <FaqRow
              key={item.id}
              item={item}
              isOpen={openId === item.id}
              onHover={() => setOpenId(item.id)}
              onToggle={() => setOpenId((current) => (current === item.id ? "" : item.id))}
            />
          ))}
        </ul>
        <FaqListMeasure onHeight={setListMinHeight} />
      </div>
    </div>
  )
}

/** Off-screen copies of every list with each answer open, used only to read the tallest height. */
function FaqListMeasure({ onHeight }: { onHeight: (height: number) => void }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const lastHeight = useRef(0)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    function measure() {
      const lists = root?.querySelectorAll<HTMLElement>("[data-faq-measure]") ?? []
      let tallest = 0
      lists.forEach((list) => {
        if (list.offsetHeight > tallest) tallest = list.offsetHeight
      })
      const next = Math.ceil(tallest)
      if (next === 0 || next === lastHeight.current) return
      lastHeight.current = next
      onHeight(next)
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [onHeight])

  return (
    <div ref={rootRef} className="h-0 overflow-hidden" aria-hidden inert>
      {(Object.keys(faqSets) as Audience[]).map((key) =>
        faqSets[key].map((openItem) => (
          <ul key={`${key}-${openItem.id}`} data-faq-measure className="space-y-3">
            {faqSets[key].map((item) => (
              <FaqRow
                key={item.id}
                item={item}
                isOpen={item.id === openItem.id}
                onHover={() => undefined}
                onToggle={() => undefined}
              />
            ))}
          </ul>
        )),
      )}
    </div>
  )
}

function AudiencePill({
  label,
  selected,
  onSelect,
}: {
  label: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="h-10 rounded-full px-5 text-sm font-medium"
      style={
        selected
          ? { background: purple, color: "#ffffff" }
          : { background: "#ffffff", color: "#8d8a99", border: "1px solid #e4e3ea" }
      }
    >
      {label}
    </button>
  )
}

function FaqRow({
  item,
  isOpen,
  onHover,
  onToggle,
}: {
  item: (typeof faqSets)[FaqAudience][number]
  isOpen: boolean
  onHover: () => void
  onToggle: () => void
}) {
  return (
    <li
      className="rounded-[1.15rem] bg-[#f6f6f8] px-4 py-3.5 sm:px-5"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") onHover()
      }}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onPointerDown={(event) => {
          if (event.pointerType === "touch") onToggle()
        }}
        onClick={(event) => {
          if (event.detail === 0) onToggle()
        }}
        onFocus={onHover}
        className="flex w-full items-center gap-3 text-left"
      >
        <span className="w-7 shrink-0 text-sm text-[#a7a4b3]">{item.number}</span>
        <span className="flex-1 text-[15px] font-semibold" style={{ color: ink }}>
          {item.question}
        </span>
        <span className="w-4 text-center text-lg leading-none text-[#1c1633]" aria-hidden>
          {isOpen ? "−" : "+"}
        </span>
      </button>
      <div
        className="grid transition-[grid-template-rows] duration-500 ease-out motion-reduce:transition-none"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden" aria-hidden={isOpen ? undefined : true}>
          <p
            className="pt-2 pr-6 pl-10 text-[13px] leading-relaxed text-[#6f6b80] transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none"
            style={{
              opacity: isOpen ? 1 : 0,
              transform: isOpen ? "translateY(0)" : "translateY(-10px)",
            }}
          >
            {item.answer}
          </p>
        </div>
      </div>
    </li>
  )
}
