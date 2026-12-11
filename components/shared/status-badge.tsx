/**
 * A small status pill.
 * Pass the label from campaign-status. This file stays free of feature imports.
 */

const tones = {
  lime: "bg-hive-lime text-zinc-950",
  amber: "bg-amber-300 text-amber-950",
  sky: "bg-sky-300 text-sky-950",
  teal: "bg-teal-300 text-teal-950",
  violet: "bg-violet-300 text-violet-950",
  emerald: "bg-emerald-300 text-emerald-950",
  rose: "bg-rose-300 text-rose-950",
  red: "bg-red-500 text-white",
  zinc: "bg-white/15 text-white",
}

export type BadgeTone = keyof typeof tones

export function StatusBadge({ label, tone = "zinc" }: { label: string; tone?: BadgeTone }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {label}
    </span>
  )
}
