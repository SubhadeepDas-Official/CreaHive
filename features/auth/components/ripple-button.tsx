"use client"

import { useEffect, useRef, useState, type ButtonHTMLAttributes, type LabelHTMLAttributes, type PointerEvent } from "react"
import { cn } from "@/lib/utils"

/** Click-origin ripple used by auth buttons and role chips. */

type Ripple = { id: number; x: number; y: number; size: number }

const RIPPLE_MS = 600

function rippleFromPointer(event: PointerEvent<HTMLElement>): Ripple | null {
  if (event.button !== 0) return null
  const node = event.currentTarget
  if (node instanceof HTMLButtonElement && node.disabled) return null
  const rect = node.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const radius = Math.max(
    Math.hypot(x, y),
    Math.hypot(rect.width - x, y),
    Math.hypot(x, rect.height - y),
    Math.hypot(rect.width - x, rect.height - y),
  )
  return { id: event.timeStamp + Math.random(), x, y, size: radius * 2 }
}

function RippleDot({ x, y, size }: Omit<Ripple, "id">) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const animation = node.animate(
      [
        { transform: "scale(0)", opacity: 0.32 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: RIPPLE_MS, easing: "ease-out", fill: "forwards" },
    )
    return () => animation.cancel()
  }, [x, y, size])

  return (
    <span
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute rounded-full bg-current"
      style={{
        left: x,
        top: y,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        transform: "scale(0)",
        opacity: 0.32,
      }}
    />
  )
}

function useRipples() {
  const [ripples, setRipples] = useState<Ripple[]>([])

  function start(event: PointerEvent<HTMLElement>) {
    const ripple = rippleFromPointer(event)
    if (!ripple) return
    setRipples((current) => [...current, ripple])
    window.setTimeout(() => {
      setRipples((current) => current.filter((item) => item.id !== ripple.id))
    }, RIPPLE_MS)
  }

  return {
    start,
    layer: ripples.map((ripple) => <RippleDot key={ripple.id} x={ripple.x} y={ripple.y} size={ripple.size} />),
  }
}

export function RippleButton({
  className,
  children,
  onPointerDown,
  disabled,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const { start, layer } = useRipples()
  return (
    <button
      {...props}
      disabled={disabled}
      className={cn("relative isolate cursor-pointer overflow-hidden disabled:cursor-not-allowed", className)}
      onPointerDown={(event) => {
        start(event)
        onPointerDown?.(event)
      }}
    >
      {children}
      {layer}
    </button>
  )
}

export function RippleLabel({ className, children, onPointerDown, ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  const { start, layer } = useRipples()
  return (
    <label
      {...props}
      className={cn("relative isolate cursor-pointer overflow-hidden", className)}
      onPointerDown={(event) => {
        start(event)
        onPointerDown?.(event)
      }}
    >
      {children}
      {layer}
    </label>
  )
}
