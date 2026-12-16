"use client"

/** Dashboard greeting follows the viewer's local clock, including on tab return. */

import { useSyncExternalStore } from "react"
import { PageHeader } from "@/components/shared/page-header"

function localGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return "Good morning"
  if (hour < 17) return "Good afternoon"
  return "Good evening"
}

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 60_000)
  window.addEventListener("focus", onChange)
  return () => {
    window.clearInterval(timer)
    window.removeEventListener("focus", onChange)
  }
}

function serverGreeting() {
  return "Welcome"
}

export function DashboardGreeting({ name }: { name: string }) {
  const greeting = useSyncExternalStore(subscribe, localGreeting, serverGreeting)
  return <PageHeader title={`${greeting}, ${name}`} />
}
