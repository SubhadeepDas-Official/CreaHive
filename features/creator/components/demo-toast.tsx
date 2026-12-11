"use client"

import { createContext, useContext, useState } from "react"

/** A small notice. Demo buttons use it instead of saving. */

const ToastContext = createContext<(message: string) => void>(() => {})

export function DemoToastProvider({ children }: { children: React.ReactNode }) {
  const [message, setMessage] = useState("")

  function show(next: string) {
    setMessage(next)
    window.setTimeout(() => setMessage(""), 2800)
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
