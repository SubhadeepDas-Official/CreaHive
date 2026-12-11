"use client"

import { useLayoutEffect, useRef, type PointerEvent } from "react"

/**
 * Giant footer wordmark. The letters are stretched sideways until
 * they fill the window, without growing taller. A soft spotlight
 * follows the pointer and fades in slowly.
 */

const word =
  "w-full text-center text-[17.7vw] leading-[0.74] font-extrabold tracking-[-0.05em]"
const heightScale = 1.25

export function ClosingWordmark() {
  const rootRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    function fit() {
      const base = root?.querySelector("p")
      if (!(base instanceof HTMLElement) || !root) return
      root.style.setProperty("--stretch-x", "1")
      root.style.setProperty("--nudge-x", "0px")
      const range = document.createRange()
      range.selectNodeContents(base)
      const glyphs = range.getBoundingClientRect().width
      if (glyphs <= 0) return
      // Leave the same margin on both sides, then shift if the ink still sits off center.
      const gap = Math.max(8, root.clientWidth * 0.02)
      root.style.setProperty("--stretch-x", String((root.clientWidth - gap * 2) / glyphs))
      const ink = range.getBoundingClientRect()
      const box = root.getBoundingClientRect()
      const leftGap = ink.left - box.left
      const rightGap = box.right - ink.right
      root.style.setProperty("--nudge-x", `${(rightGap - leftGap) / 2}px`)
    }

    fit()
    window.addEventListener("resize", fit)
    return () => window.removeEventListener("resize", fit)
  }, [])

  function place(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const stretch = Number(event.currentTarget.style.getPropertyValue("--stretch-x")) || 1
    const nudge = Number.parseFloat(event.currentTarget.style.getPropertyValue("--nudge-x")) || 0
    const localX = event.clientX - box.left
    const localY = event.clientY - box.top
    // Stretch and the centering nudge are applied after the spotlight mask,
    // so the pointer is mapped back into the unstretched letter box.
    const layoutX = box.width / 2 + (localX - box.width / 2 - nudge) / stretch
    const layoutY = box.height + (localY - box.height) / heightScale
    event.currentTarget.style.setProperty("--spot-x", `${layoutX}px`)
    event.currentTarget.style.setProperty("--spot-y", `${layoutY}px`)
  }

  return (
    <div
      ref={rootRef}
      className="closing-wordmark relative z-0 -mt-8 w-full"
      onPointerEnter={place}
      onPointerMove={place}
    >
      <p className={word} aria-hidden>
        <Word />
      </p>
      <p className={`${word} wordmark-spot pointer-events-none absolute inset-0`} aria-hidden>
        <Word />
      </p>
      <style>{spotlight}</style>
    </div>
  )
}

function Word() {
  return (
    <>
      <span className="crea">Crea</span>
      <span className="hive">Hive</span>
    </>
  )
}

const spotlight = `
@property --spot-x {
  syntax: "<length>";
  inherits: true;
  initial-value: 50%;
}
@property --spot-y {
  syntax: "<length>";
  inherits: true;
  initial-value: 40%;
}
.closing-wordmark {
  --spot-x: 50%;
  --spot-y: 40%;
  --stretch-x: 1.3;
  --nudge-x: 0px;
}
.closing-wordmark p {
  transform: translateX(var(--nudge-x)) scaleX(var(--stretch-x)) scaleY(1.25);
  transform-origin: center bottom;
}
.closing-wordmark .crea { color: #d4c2f6; }
.closing-wordmark .hive { color: #efe6ff; }
.wordmark-spot {
  -webkit-mask-image: radial-gradient(circle 13vw at var(--spot-x) var(--spot-y), #000 0%, #000 28%, transparent 72%);
  mask-image: radial-gradient(circle 13vw at var(--spot-x) var(--spot-y), #000 0%, #000 28%, transparent 72%);
  opacity: 0;
  transition: opacity 0.9s ease, --spot-x 1.05s ease, --spot-y 1.05s ease;
}
.wordmark-spot .crea { color: #7c4fe0; }
.wordmark-spot .hive { color: #a888f0; }
.closing-wordmark:hover .wordmark-spot { opacity: 1; }
`
