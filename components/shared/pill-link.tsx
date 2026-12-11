import type { ReactNode } from "react"
import Link from "next/link"
import { cn } from "cn"

/** Rounded pill used for the landing header and hero actions. */

const tones = {
  ink: "bg-neutral-950 text-white hover:bg-neutral-800",
  paper:
    "border border-black/[0.06] bg-white text-neutral-950 shadow-[0_8px_24px_rgba(30,20,40,0.06)] hover:bg-neutral-50",
} as const

export function PillLink({
  href,
  tone,
  children,
  className,
}: {
  href: string
  tone: keyof typeof tones
  children: ReactNode
  className?: string
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2",
        tones[tone],
        className,
      )}
    >
      {children}
    </Link>
  )
}
