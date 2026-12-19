"use client"

import { useEffect, useRef, useState, type ClipboardEvent, type KeyboardEvent } from "react"
import { AUTH_OTP_LENGTH } from "@/features/auth/constants"

/** Six single-digit boxes. Typing, paste, and autofill fill them in order. */

const boxClass =
  "h-12 w-9 shrink-0 rounded-xl border-[2.5px] border-black bg-white text-center text-xl text-zinc-950 shadow-[2px_2px_0_#111] outline-none sm:w-12"

/** Six digit boxes plus a hidden field named `name` with the joined code. */
export function OtpBoxes({ name, autoFocus }: { name: string; autoFocus?: boolean }) {
  const [digits, setDigits] = useState(() => emptyDigits())
  const refs = useRef<Array<HTMLInputElement | null>>([])

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])

  function focusAt(index: number) {
    refs.current[Math.max(0, Math.min(AUTH_OTP_LENGTH - 1, index))]?.focus()
  }

  function write(next: string[], cursor: number) {
    setDigits(next)
    focusAt(cursor)
  }

  return (
    <>
      <input type="hidden" name={name} value={digits.join("")} required minLength={AUTH_OTP_LENGTH} />
      <div className="flex justify-center gap-1.5 sm:gap-2">
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(node) => {
              refs.current[index] = node
            }}
            value={digit}
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            autoFocus={Boolean(autoFocus && index === 0)}
            aria-label={`Digit ${index + 1} of ${AUTH_OTP_LENGTH}`}
            maxLength={AUTH_OTP_LENGTH}
            className={boxClass}
            onChange={(event) => write(...nextDigits(digits, index, event.target.value))}
            onKeyDown={(event) => onOtpKey(event, digits, index, write, focusAt)}
            onPaste={(event) => onOtpPaste(event, write)}
            onFocus={(event) => event.currentTarget.select()}
          />
        ))}
      </div>
    </>
  )
}

function emptyDigits() {
  return Array.from({ length: AUTH_OTP_LENGTH }, () => "")
}

function nextDigits(current: string[], index: number, raw: string): [string[], number] {
  const cleaned = raw.replace(/\D/g, "")
  const next = [...current]
  if (!cleaned) {
    next[index] = ""
    return [next, index]
  }
  if (cleaned.length === 1 || (cleaned.length === 2 && current[index])) {
    next[index] = cleaned.slice(-1)
    return [next, index + 1]
  }
  const start = cleaned.length >= AUTH_OTP_LENGTH ? 0 : index
  const filled = start === 0 ? emptyDigits() : next
  const chunk = cleaned.slice(0, AUTH_OTP_LENGTH - start)
  chunk.split("").forEach((digit, offset) => {
    filled[start + offset] = digit
  })
  return [filled, start + chunk.length]
}

function onOtpKey(
  event: KeyboardEvent<HTMLInputElement>,
  digits: string[],
  index: number,
  write: (next: string[], cursor: number) => void,
  focusAt: (index: number) => void,
) {
  if (event.key === "Backspace" && !digits[index] && index > 0) {
    event.preventDefault()
    const next = [...digits]
    next[index - 1] = ""
    write(next, index - 1)
    return
  }
  if (event.key === "ArrowLeft") {
    event.preventDefault()
    focusAt(index - 1)
  }
  if (event.key === "ArrowRight") {
    event.preventDefault()
    focusAt(index + 1)
  }
}

function onOtpPaste(event: ClipboardEvent<HTMLInputElement>, write: (next: string[], cursor: number) => void) {
  const text = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, AUTH_OTP_LENGTH)
  if (!text) return
  event.preventDefault()
  const next = emptyDigits()
  text.split("").forEach((digit, offset) => {
    next[offset] = digit
  })
  write(next, text.length)
}
