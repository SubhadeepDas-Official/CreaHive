/** One number on the dashboard. Lime and ink match the highlighted tiles in the reference layout. */

import { glassPanel } from "@/components/shared/glass"

const tones = {
  glass: glassPanel,
  lime: "rounded-[28px] bg-hive-lime text-zinc-950",
  ink: "rounded-[28px] border border-white/20 bg-zinc-950/75 text-white",
}

export function StatCard({
  label,
  value,
  hint,
  tone = "glass",
}: {
  label: string
  value: string
  hint?: string
  tone?: keyof typeof tones
}) {
  const valueClass = tone === "ink" ? "text-hive-lime" : ""
  return (
    <article className={`px-4 py-4 ${tones[tone]}`}>
      <p className="text-xs font-medium uppercase tracking-wide opacity-70">{label}</p>
      <p className={`mt-2 text-2xl font-semibold tracking-tight ${valueClass}`}>{value}</p>
      {hint ? <p className="mt-1 text-xs opacity-70">{hint}</p> : null}
    </article>
  )
}
