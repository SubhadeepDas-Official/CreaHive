import { ArrowUpRight } from "lucide-react"
import Link from "next/link"
import { BrandMark } from "@/features/landing-page/components/brand-mark"
import { PillLink } from "@/components/shared/pill-link"

/** Landing-page top bar. Labels and links come from the hero so this stays easy to read. */

type NavItem = {
  label: string
  href: string
  showPlus: boolean
}

export function Navbar({
  brand,
  items,
  startHref,
  startLabel,
}: {
  brand: string
  items: readonly NavItem[]
  startHref: string
  startLabel: string
}) {
  return (
    <header className="relative z-30 grid w-full grid-cols-2 items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-8 md:grid-cols-[auto_1fr_auto] md:py-[2.2vh]">
      <Link href="/" className="justify-self-start" aria-label={brand}>
        <BrandMark name={brand} />
      </Link>
      <div className="justify-self-end md:order-3">
        <PillLink href={startHref} tone="ink">
          {startLabel}
          <ArrowUpRight className="size-4" aria-hidden />
        </PillLink>
      </div>
      <nav
        aria-label="Primary"
        className="col-span-2 flex flex-wrap items-center justify-center gap-2 md:order-2 md:col-span-1 md:gap-3"
      >
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-black/[0.04] bg-white px-4 text-[15px] font-medium text-neutral-950 shadow-[0_8px_22px_rgba(30,20,40,0.05)] transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
          >
            {item.label}
            {item.showPlus ? <span aria-hidden>+</span> : null}
          </Link>
        ))}
      </nav>
    </header>
  )
}
