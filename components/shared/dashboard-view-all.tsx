import Link from "next/link"

/** One consistent escape from a dashboard preview to the complete section. */
export function DashboardViewAll({
  href,
  label,
}: {
  href: string
  label: string
}) {
  return (
    <Link
      href={href}
      prefetch={true}
      className="mt-auto block pt-3 text-sm font-extrabold text-zinc-950 underline"
    >
      {label} →
    </Link>
  )
}
