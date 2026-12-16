/** Small, accessible CSS chart. Every bar also has a readable value. */
export function SimpleBarChart({
  title,
  items,
}: {
  title: string
  items: { label: string; value: number; display: string }[]
}) {
  const maximum = Math.max(...items.map((item) => item.value), 1)
  return (
    <figure className="grid gap-4">
      <figcaption className="font-semibold">{title}</figcaption>
      <ol className="grid gap-3">
        {items.map((item) => (
          <li
            key={item.label}
            className="grid grid-cols-[4rem_1fr] items-center gap-3 text-sm"
          >
            <span className="text-white/70">{item.label}</span>
            <div className="grid gap-1">
              <span className="text-right text-xs">{item.display}</span>
              <div className="h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-hive-lime"
                  style={{ width: `${(item.value / maximum) * 100}%` }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}
