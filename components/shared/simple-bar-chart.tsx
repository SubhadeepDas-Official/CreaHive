/** Small, accessible CSS chart. Every bar also has a readable value. */
export function SimpleBarChart({
  title,
  items,
}: {
  title: string
  items: { label: string; value: number; display: string }[]
}) {
  const fills = ["#7c5cff", "#ff8a5c", "#19c3a3", "#ffe14a", "#ff5fa2", "#3aa0ff"]
  const maximum = Math.max(...items.map((item) => item.value), 1)
  return (
    <figure className="grid gap-4">
      <figcaption className="font-semibold">{title}</figcaption>
      <ol className="grid gap-3">
        {items.map((item, index) => (
          <li
            key={item.label}
            className="grid grid-cols-[4rem_1fr] items-center gap-3 text-sm"
          >
            <span className="font-semibold text-zinc-600">{item.label}</span>
            <div className="grid gap-1">
              <span className="text-right text-xs font-bold">{item.display}</span>
              <div className="h-3 overflow-hidden rounded-md border-[2px] border-black bg-white">
                <div
                  className="h-full"
                  style={{
                    width: `${(item.value / maximum) * 100}%`,
                    backgroundColor: fills[index % fills.length],
                  }}
                />
              </div>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  )
}
