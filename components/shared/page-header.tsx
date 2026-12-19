/** Title row at the top of a creator screen. */

export function PageHeader({
  title,
  titleBadge,
  subtitle,
  action,
  hideHeading = false,
}: {
  title: string
  titleBadge?: React.ReactNode
  hideHeading?: boolean
  subtitle?: string
  action?: React.ReactNode
}) {
  const heading = <h1 className="text-2xl font-extrabold tracking-tight text-zinc-950">{title}</h1>
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className={hideHeading ? "sr-only" : undefined}>
        {titleBadge ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {heading}
            {titleBadge}
          </div>
        ) : heading}
        {subtitle ? <p className="mt-1 text-sm font-medium text-zinc-600">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}
