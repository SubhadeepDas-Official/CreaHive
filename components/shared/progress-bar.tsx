/** Counts remain readable without relying on colour or the bar alone. */
export function ProgressBar({
  label,
  value,
  total,
}: {
  label: string
  value: number
  total: number
}) {
  const maximum = Math.max(total, 1)
  const current = Math.max(0, Math.min(value, maximum))
  return (
    <div className="grid gap-1.5">
      <p className="flex justify-between gap-3 text-xs text-white/75">
        <span>{label}</span>
        <span>
          {value}/{total}
        </span>
      </p>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={current}
        className="h-3 overflow-hidden rounded-md border-[2px] border-black bg-zinc-200"
      >
        <div
          className="h-full bg-[#ffe14a]"
          style={{ width: `${(current / maximum) * 100}%` }}
        />
      </div>
    </div>
  )
}
