/** One number on the dashboard. Lime and ink match the highlighted tiles in the reference layout. */

import { glassPanel, inkPanel } from "@/components/shared/glass"

const tones = {
  glass: glassPanel,
  lime: "rounded-[18px] border-[2.5px] border-black bg-[#7fd4ff] text-zinc-950 shadow-[5px_5px_0_#111]",
  ink: inkPanel,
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
