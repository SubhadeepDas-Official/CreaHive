"use client"

import { useEffect, useRef } from "react"
import { useDashboardTheme } from "@/components/layout/use-dashboard-theme"

// Requested settings, shared by both roles and their loading shells.
const speed = 30
const delay = 4200
const starWidth = 10
const starHeight = 1
const twinkleSeconds = 1
const density = 0.00015

type Star = { x: number; y: number; radius: number; phase: number }
type Meteor = { x: number; y: number; distance: number }

/** Decorative canvas stays behind the UI and never causes React renders per frame. */
export function DashboardStars() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { theme } = useDashboardTheme()

  useEffect(() => {
    const element = canvas.current
    if (theme !== "dark" || !element) return
    const context = element.getContext("2d")
    if (!context) return
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let stars: Star[] = []
    let meteor: Meteor | undefined
    let width = 0
    let height = 0
    let frame = 0
    let previous = 0
    let nextMeteor = performance.now() + delay

    function resize() {
      width = window.innerWidth
      height = window.innerHeight
      // Subpixel decorative stars need only CSS-pixel resolution. This avoids
      // repainting four times as many pixels behind every glass card on Retina.
      const ratio = 1
      element!.width = width * ratio
      element!.height = height * ratio
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      stars = Array.from(
        { length: Math.floor(width * height * density) },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 0.6 + 0.5,
          phase: Math.random() * Math.PI * 2,
        })
      )
      meteor = undefined
      paint(performance.now(), 0)
    }

    function paint(now: number, elapsed: number) {
      context!.clearRect(0, 0, width, height)
      context!.fillStyle = "#ffffff"
      for (const star of stars) {
        // All stars twinkle, with a one-second cycle and individual phases.
        context!.globalAlpha = motion.matches
          ? 0.6
          : 0.55 +
            Math.sin(
              (now / (twinkleSeconds * 1000)) * Math.PI * 2 + star.phase
            ) *
              0.35
        context!.beginPath()
        context!.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        context!.fill()
      }
      context!.globalAlpha = 1
      if (motion.matches) return
      if (now >= nextMeteor) {
        // Start along the top or left edge and travel diagonally across the sky.
        meteor =
          Math.random() > 0.5
            ? { x: Math.random() * width, y: 0, distance: 0 }
            : { x: 0, y: Math.random() * height * 0.5, distance: 0 }
        nextMeteor = now + delay
      }
      if (!meteor) return
      const travel = (speed * elapsed) / (1000 / 60)
      meteor.x += travel * Math.SQRT1_2
      meteor.y += travel * Math.SQRT1_2
      meteor.distance += travel
      const length = starWidth * (1 + meteor.distance / 100)
      context!.save()
      context!.translate(meteor.x, meteor.y)
      context!.rotate(Math.PI / 4)
      const trail = context!.createLinearGradient(-length, 0, 0, 0)
      trail.addColorStop(0, "rgba(255,255,255,0)")
      trail.addColorStop(1, "#ffffff")
      context!.fillStyle = trail
      context!.fillRect(-length, 0, length, starHeight)
      context!.restore()
      if (meteor.x > width + length || meteor.y > height + length)
        meteor = undefined
    }

    function animate(now: number) {
      // Cap rendering at 30fps; use elapsed time so travel speed stays consistent.
      if (now - previous >= 1000 / 30) {
        paint(now, previous ? Math.min(now - previous, 64) : 0)
        previous = now
      }
      frame = requestAnimationFrame(animate)
    }
    function resume() {
      cancelAnimationFrame(frame)
      previous = 0
      if (!document.hidden && !motion.matches)
        frame = requestAnimationFrame(animate)
      else paint(performance.now(), 0)
    }
    resize()
    resume()
    window.addEventListener("resize", resize)
    document.addEventListener("visibilitychange", resume)
    motion.addEventListener("change", resume)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
      document.removeEventListener("visibilitychange", resume)
      motion.removeEventListener("change", resume)
    }
  }, [theme])

  if (theme !== "dark") return null
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="dashboard-stars pointer-events-none fixed inset-0 -z-10 h-dvh w-full"
    />
  )
}
