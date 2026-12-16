"use client"

import { createContext, useContext, useEffect, useRef, useState } from "react"

/** A small notice. Demo buttons use it instead of saving. */

const ToastContext = createContext<(message: string) => void>(() => {})

export function DemoToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState("")

  const timer = useRef<number | null>(null)
  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    },
    []
  )

  function show(next: string) {
    if (timer.current !== null) window.clearTimeout(timer.current)
    setMessage(next)
    timer.current = window.setTimeout(() => setMessage(""), 2800)
  }

  return (
    <ToastContext.Provider value={show}>
      {children}
      {message ? (
        <p
          role="status"
          className="fixed bottom-24 left-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 rounded-full bg-hive-lime px-4 py-3 text-center text-sm font-semibold text-zinc-950 shadow-lg lg:bottom-6"
        >
          {message}
        </p>
      ) : null}
    </ToastContext.Provider>
  )
}

export function useDemoToast() {
  return useContext(ToastContext)
}
