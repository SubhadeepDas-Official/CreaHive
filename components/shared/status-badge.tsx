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
  red: "bg-[#ff5a7a] text-zinc-950",
  zinc: "bg-white text-zinc-950",
}

export type BadgeTone = keyof typeof tones

export function StatusBadge({ label, tone = "zinc" }: { label: string; tone?: BadgeTone }) {
  return (
    <span className={`inline-flex rounded-md border-[2px] border-black px-2.5 py-1 text-xs font-extrabold shadow-[2px_2px_0_#111] ${tones[tone]}`}>
      {label}
    </span>
  )
}
