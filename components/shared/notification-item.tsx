/** One notification. Unread items get a neon dot. */

import Link from "next/link"
import { glassPanel } from "@/components/shared/glass"

export function NotificationItem({
  href,
  title,
  body,
  when,
  unread,
}: {
  href: string
  title: string
  body: string
  when: string
  unread: boolean
}) {
  return (
    <Link href={href} prefetch={true} className={`flex gap-3 px-4 py-3 ${glassPanel}`}>
      <span
        className={unread ? "mt-1 size-2.5 shrink-0 rounded-full bg-hive-lime" : "mt-1 size-2.5 shrink-0 rounded-full bg-white/25"}
        aria-hidden="true"
      />
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm text-white/70">{body}</span>
        <span className="mt-1 block text-xs text-white/50">{when}</span>
      </span>
    </Link>
  )
}
