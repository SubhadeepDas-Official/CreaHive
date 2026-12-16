"use client"

import { THEME_STORAGE_KEY } from "@/config/dashboard-navigation"

/** Keep loaded navigation and streaming placeholders on the same saved theme. */
import { useSyncExternalStore } from "react"

const themeChanged = "creator-theme-changed"

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange)
  window.addEventListener(themeChanged, onChange)
  return () => {
    window.removeEventListener("storage", onChange)
    window.removeEventListener(themeChanged, onChange)
  }
}

function readTheme(): "light" | "dark" {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "light"
      ? "light"
      : "dark"
  } catch {
    return "dark"
  }
}

/** The auth fallback and loaded shell must read the same saved appearance. */
export function useDashboardTheme() {
  const theme = useSyncExternalStore(
    subscribe,
    readTheme,
    () => "dark" as const
  )
  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light"
    window.localStorage.setItem(THEME_STORAGE_KEY, next)
    window.dispatchEvent(new Event(themeChanged))
  }
  return {
    theme,
    toggleTheme,
    backdrop: theme === "light" ? "#f6f4f0" : "#000",
  }
}
