"use client"

import { useLayoutEffect, useRef, useState } from "react"
import { DiscoverCard } from "@/features/landing-page/components/discover/discover-card"
import { discoverCreators } from "@/features/landing-page/components/discover/discover-content"

/** The same creator card, drawn once and scaled down toward the edges of the fan. */

const cardWidth = 300
const cardScale = { center: 1, inner: 0.84, outer: 0.7 } as const

/** Fan of five copies of one card. The middle card stays full size. */
export function DiscoverFan() {
  const listRef = useRef<HTMLUListElement>(null)
  const [cardHeight, setCardHeight] = useState(536)

  useLayoutEffect(() => {
    const card = listRef.current?.querySelector("article")
    if (!card) return
    const measure = () => setCardHeight(card.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(card)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="relative mt-8">
      <div className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible">
        <ul ref={listRef} className="relative mx-auto flex w-max items-end justify-center px-2 pt-8 pb-6">
          {discoverCreators.map((creator, index) => {
            const scale = cardScale[creator.rank]
            return (
              <li
                key={creator.id}
                className={index === 0 ? "relative" : "relative -ml-10"}
                style={{ width: cardWidth * scale, height: cardHeight * scale, zIndex: creator.stack }}
              >
                <div
                  className="absolute bottom-0 left-1/2"
                  style={{
                    width: cardWidth,
                    marginLeft: -cardWidth / 2,
                    transform: `scale(${scale}) rotate(${creator.tilt})`,
                    transformOrigin: "center bottom",
                  }}
                >
                  <DiscoverCard creator={creator} />
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}
