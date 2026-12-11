"use client"

import { useState } from "react"
import type { PointerEvent } from "react"

/** Shared cursor tilt for landing cards. Touch and reduced-motion stay flat. */

const maxTilt = 12

export function usePointerTilt() {
  const [tilt, setTilt] = useState({ x: 0, y: 0, moving: false })

  function tiltTo(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse") return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const rect = event.currentTarget.getBoundingClientRect()
    const across = (event.clientX - rect.left) / rect.width - 0.5
    const down = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: down * maxTilt * 2, y: -across * maxTilt * 2, moving: true })
  }

  function resetTilt() {
    setTilt({ x: 0, y: 0, moving: false })
  }

  return {
    tiltTo,
    resetTilt,
    style: {
      transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
      transition: tilt.moving ? "transform 70ms linear" : "transform 450ms ease-out",
    },
  }
}
