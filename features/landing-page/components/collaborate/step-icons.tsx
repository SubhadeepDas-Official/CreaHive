import type { ReactNode } from "react"

/** Line icons on the collaborate notes. Each one matches a mark in the design. */

export type StepIconName =
  | "search"
  | "select"
  | "handshake"
  | "play"
  | "coins"
  | "megaphone"
  | "chart"
  | "join"

export function StepIcon({ name, className }: { name: StepIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "size-6 shrink-0 text-neutral-950"}
      aria-hidden
    >
      {paths[name]}
    </svg>
  )
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
}

const paths: Record<StepIconName, ReactNode> = {
  search: (
    <>
      <circle {...stroke} cx="10.5" cy="10.5" r="5.5" />
      <path {...stroke} d="m15 15 4 4" />
    </>
  ),
  select: (
    <>
      <circle {...stroke} cx="10" cy="8" r="3" />
      <path {...stroke} d="M5 18c.6-2.4 2.4-3.6 5-3.6 1.2 0 2.2.3 3 .8" />
      <path {...stroke} d="m14.5 14.5 1.6 1.6 3.2-3.4" />
    </>
  ),
  handshake: (
    <>
      <path {...stroke} d="M8 13 4.5 9.5 8 6l3 3" />
      <path {...stroke} d="m16 13 3.5-3.5L16 6l-3 3" />
      <path {...stroke} d="m9 12 2 2 2-2 2 2" />
    </>
  ),
  play: (
    <>
      <rect {...stroke} x="4" y="6" width="16" height="12" rx="3" />
      <path {...stroke} d="m10 9.5 5 2.5-5 2.5z" />
    </>
  ),
  coins: (
    <>
      <ellipse {...stroke} cx="12" cy="8" rx="5" ry="2.2" />
      <path {...stroke} d="M7 8v3.2c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2V8" />
      <path {...stroke} d="M7 11.2v3c0 1.2 2.2 2.2 5 2.2s5-1 5-2.2v-3" />
    </>
  ),
  megaphone: (
    <>
      <path {...stroke} d="M5 10v4l8 3V7L5 10z" />
      <path {...stroke} d="M13 9.5c1.4.6 2.2 1.6 2.2 2.5s-.8 1.9-2.2 2.5" />
      <path {...stroke} d="M8 14.2 9.2 18" />
    </>
  ),
  chart: (
    <>
      <path {...stroke} d="M5 19V5" />
      <path {...stroke} d="M5 19h14" />
      <path {...stroke} d="M8 15v-3M12 15V8M16 15v-5" />
    </>
  ),
  join: (
    <>
      <circle {...stroke} cx="10" cy="8" r="3" />
      <path {...stroke} d="M4.5 18c.7-2.6 2.6-3.8 5.5-3.8 1.4 0 2.6.3 3.5.9" />
      <path {...stroke} d="M17 11v5M14.5 13.5h5" />
    </>
  ),
}
