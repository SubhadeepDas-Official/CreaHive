/** The steps of one creator's campaign. The current step is neon green. */

export function StatusTimeline({
  steps,
}: {
  steps: { id: string; label: string; state: "done" | "current" | "upcoming" }[]
}) {
  return (
    <ol className="flex gap-2 overflow-x-auto pb-1">
      {steps.map((step) => (
        <li
          key={step.id}
          className={
            step.state === "current"
              ? "shrink-0 rounded-2xl bg-hive-lime px-3 py-2 text-xs font-semibold text-zinc-950"
              : step.state === "done"
                ? "shrink-0 rounded-2xl border border-hive-lime/70 bg-white/10 px-3 py-2 text-xs font-medium text-hive-lime"
                : "shrink-0 rounded-2xl border border-white/20 bg-white/5 px-3 py-2 text-xs text-white/50"
          }
          aria-current={step.state === "current" ? "step" : undefined}
        >
          {step.label}
        </li>
      ))}
    </ol>
  )
}
